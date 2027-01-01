import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  Delete,
  Eye,
  EyeOff,
  Fingerprint,
  Lock,
  LogOut,
  MailCheck,
  Radio,
  RotateCcw,
  ScanEye,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Unlock,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { getAdminPinStatus, recordAdminPinAttempt } from '@/lib/alerts';
import { fetchClientIP, logActivity } from '@/lib/logger';
import {
  ADMIN_PIN_SESSION_KEY,
  markAdminPinVerifiedInSession,
} from '@/lib/adminSession';

const EXPECTED_PIN_HASH = (import.meta.env.VITE_ADMIN_PIN_HASH || '')
  .trim()
  .toLowerCase();
const ENV_ADMIN_PIN = (import.meta.env.VITE_ADMIN_PIN || '').trim();

const PIN_LENGTH = 6;
export { ADMIN_PIN_SESSION_KEY };

export type PinEscalationStage = 'safe' | 'warn1' | 'alarm2' | 'lock3' | 'unlocked';

function sha256Fallback(ascii: string): string {
  const rightRotate = (value: number, amount: number) =>
    (value >>> amount) | (value << (32 - amount));

  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let result = '';

  const words: number[] = [];
  const asciiBitLength = ascii.length * 8;

  const hash: number[] = [];
  const k: number[] = [];
  let primeCounter = 0;

  const isComposite: Record<number, number> = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) {
        isComposite[i] = candidate;
      }
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
    }
  }

  ascii += '\x80';
  while ((ascii.length % 64) - 56) ascii += '\x00';
  for (let i = 0; i < ascii.length; i++) {
    const j = ascii.charCodeAt(i);
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;

  for (let j = 0; j < words.length;) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);

    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15];
      const w2 = w[i - 2];

      const a = hash[0];
      const e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
              (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
              w[i - 7] +
              (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
            0);

      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));

      hash.unshift((temp1 + temp2) | 0);
      hash[4] = (hash[4] + temp1) | 0;
      hash.pop();
    }

    for (let i = 0; i < 8; i++) {
      hash[i] = (hash[i] + oldHash[i]) | 0;
    }
  }

  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

async function hashPin(pin: string): Promise<string> {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.subtle) {
    const data = new TextEncoder().encode(pin);
    const buffer = await globalThis.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return sha256Fallback(pin);
}

async function verifyAdminPin(pin: string): Promise<boolean> {
  try {
    const { data, error } = await supabase.rpc('verify_admin_pin', { pin_input: pin });
    if (!error && typeof data === 'boolean') {
      return data;
    }
  } catch {
    // Fallback cleanly to env verification when RPC is not defined
  }

  if (EXPECTED_PIN_HASH) {
    const digest = await hashPin(pin);
    return digest === EXPECTED_PIN_HASH;
  }

  if (ENV_ADMIN_PIN) {
    return pin === ENV_ADMIN_PIN;
  }

  return false;
}

function getShortDeviceLabel(): string {
  if (typeof navigator === 'undefined') return 'Unknown Device';
  const ua = navigator.userAgent;
  const os = /Android/i.test(ua)
    ? 'Android'
    : /iPhone|iPad/i.test(ua)
      ? 'iOS'
      : /Windows/i.test(ua)
        ? 'Windows'
        : /Mac/i.test(ua)
          ? 'macOS'
          : 'Linux';
  const browser = /Edg/i.test(ua)
    ? 'Edge'
    : /Chrome/i.test(ua)
      ? 'Chrome'
      : /Safari/i.test(ua)
        ? 'Safari'
        : /Firefox/i.test(ua)
          ? 'Firefox'
          : 'Browser';
  return `${os} • ${browser}`;
}

type PinSoundKind = 'warn1' | 'alarm2' | 'lock3' | 'unlock';

function playSynthesizedPinSound(ctx: AudioContext, kind: PinSoundKind): () => void {
  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.value = kind === 'lock3' ? 0.42 : kind === 'alarm2' ? 0.3 : 0.24;
  master.connect(ctx.destination);

  let disposed = false;
  let loopInterval: ReturnType<typeof setInterval> | null = null;
  const activeNodes: Array<{ stop?: () => void; disconnect?: () => void }> = [];

  const registerNode = (node: { stop?: () => void; disconnect?: () => void }) => {
    activeNodes.push(node);
    return node;
  };

  if (kind === 'warn1') {
    // 1x Salah: Descending playful wrong buzzer ("Tet-tot!") + persistent repeating warning beep
    const playWarnBurst = (startAt: number) => {
      if (disposed) return;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(340, startAt);
      osc.frequency.exponentialRampToValueAtTime(195, startAt + 0.32);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1200;

      g.gain.setValueAtTime(0.001, startAt);
      g.gain.linearRampToValueAtTime(0.9, startAt + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, startAt + 0.35);

      osc.connect(filter).connect(g).connect(master);
      osc.start(startAt);
      osc.stop(startAt + 0.37);
      registerNode(osc);
    };

    playWarnBurst(now);
    loopInterval = setInterval(() => {
      if (disposed) return;
      if (ctx.state === 'suspended') void ctx.resume();
      playWarnBurst(ctx.currentTime + 0.01);
    }, 2200);
  } else if (kind === 'alarm2') {
    // 2x Salah: Urgent triple security alarm chirp ("TIT-TIT-TIT!") looping continuously
    const playAlarmBurst = (baseAt: number) => {
      if (disposed) return;
      [0, 0.21, 0.42].forEach((offset) => {
        const start = baseAt + offset;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(880, start);
        osc.frequency.setValueAtTime(640, start + 0.075);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 2100;

        g.gain.setValueAtTime(0.001, start);
        g.gain.linearRampToValueAtTime(0.85, start + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, start + 0.17);

        osc.connect(filter).connect(g).connect(master);
        osc.start(start);
        osc.stop(start + 0.18);
        registerNode(osc);
      });
    };

    playAlarmBurst(now);
    loopInterval = setInterval(() => {
      if (disposed) return;
      if (ctx.state === 'suspended') void ctx.resume();
      playAlarmBurst(ctx.currentTime + 0.01);
    }, 1150);
  } else if (kind === 'lock3') {
    // 3x Salah (LOCKDOWN 24h): Camera Shutter + Continuous Infinite LFO Police Siren + Looping Heavy Klaxon!
    // 1. Camera Shutter Snapshot Burst
    const shutterLen = Math.floor(ctx.sampleRate * 0.14);
    const noiseBuffer = ctx.createBuffer(1, shutterLen, ctx.sampleRate);
    const channel = noiseBuffer.getChannelData(0);
    for (let i = 0; i < shutterLen; i++) {
      channel[i] = (Math.random() * 2 - 1) * Math.exp(-i / (shutterLen * 0.25));
    }

    [0, 0.085].forEach((offset) => {
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 1700;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.95, now + offset);
      ng.gain.exponentialRampToValueAtTime(0.01, now + offset + 0.07);
      noise.connect(hp).connect(ng).connect(master);
      noise.start(now + offset);
      registerNode(noise);
    });

    // 2. Infinite Wailing Police Siren driven by LFO (never stops or clips until page exit/unlock)
    const sirenStart = now + 0.16;
    const siren = ctx.createOscillator();
    const sirenHarmonic = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoDepthMain = ctx.createGain();
    const lfoDepthHarmonic = ctx.createGain();
    const sirenGain = ctx.createGain();

    siren.type = 'sawtooth';
    siren.frequency.setValueAtTime(950, sirenStart);

    sirenHarmonic.type = 'triangle';
    sirenHarmonic.frequency.setValueAtTime(1425, sirenStart);

    lfo.type = 'triangle';
    lfo.frequency.setValueAtTime(1.75, sirenStart);
    lfoDepthMain.gain.value = 320; // sweeps 630Hz <-> 1270Hz continuously
    lfoDepthHarmonic.gain.value = 480; // sweeps 945Hz <-> 1905Hz continuously

    lfo.connect(lfoDepthMain).connect(siren.frequency);
    lfo.connect(lfoDepthHarmonic).connect(sirenHarmonic.frequency);

    const sirenFilter = ctx.createBiquadFilter();
    sirenFilter.type = 'bandpass';
    sirenFilter.frequency.value = 1120;
    sirenFilter.Q.value = 1.0;

    sirenGain.gain.setValueAtTime(0.001, sirenStart);
    sirenGain.gain.linearRampToValueAtTime(0.82, sirenStart + 0.08);

    siren.connect(sirenFilter);
    sirenHarmonic.connect(sirenFilter);
    sirenFilter.connect(sirenGain).connect(master);

    siren.start(sirenStart);
    sirenHarmonic.start(sirenStart);
    lfo.start(sirenStart);
    registerNode(siren);
    registerNode(sirenHarmonic);
    registerNode(lfo);

    // 3. Looping Heavy Low Security Klaxon Pulses
    let pulseIdx = 0;
    const playKlaxonPulse = (hitAt: number) => {
      if (disposed) return;
      const klaxon = ctx.createOscillator();
      const kFilter = ctx.createBiquadFilter();
      const kg = ctx.createGain();
      klaxon.type = 'sawtooth';
      klaxon.frequency.setValueAtTime(pulseIdx % 2 === 0 ? 155 : 195, hitAt);
      pulseIdx += 1;
      kFilter.type = 'lowpass';
      kFilter.frequency.value = 520;
      kg.gain.setValueAtTime(0.001, hitAt);
      kg.gain.linearRampToValueAtTime(0.65, hitAt + 0.03);
      kg.gain.exponentialRampToValueAtTime(0.001, hitAt + 0.36);
      klaxon.connect(kFilter).connect(kg).connect(master);
      klaxon.start(hitAt);
      klaxon.stop(hitAt + 0.38);
      registerNode(klaxon);
    };

    playKlaxonPulse(sirenStart);
    loopInterval = setInterval(() => {
      if (disposed) return;
      if (ctx.state === 'suspended') void ctx.resume();
      playKlaxonPulse(ctx.currentTime + 0.01);
    }, 480);
  } else {
    // Unlocked chime (bright ascending 3 notes)
    [523.25, 659.25, 1046.5].forEach((freq, idx) => {
      const start = now + idx * 0.075;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(0.7, start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
      osc.connect(g).connect(master);
      osc.start(start);
      osc.stop(start + 0.27);
      registerNode(osc);
    });
  }

  return () => {
    disposed = true;
    if (loopInterval) clearInterval(loopInterval);
    activeNodes.forEach((node) => {
      try {
        node.stop?.();
      } catch {
        // Ignore already stopped
      }
      try {
        node.disconnect?.();
      } catch {
        // Ignore
      }
    });
    try {
      master.disconnect();
    } catch {
      // Ignore
    }
  };
}

function ThiefCaughtIllustration({
  stage,
  isTyping,
  bubbleText,
}: {
  stage: PinEscalationStage;
  isTyping: boolean;
  bubbleText: string;
}) {
  const isUnlocked = stage === 'unlocked';
  const isWarn1 = stage === 'warn1';
  const isAlarm2 = stage === 'alarm2';
  const isLock3 = stage === 'lock3';
  const isCaught = isWarn1 || isAlarm2 || isLock3;

  return (
    <div
      className={`relative w-full rounded-[22px] border px-3.5 pt-10 pb-3 overflow-hidden shadow-inner transition-colors duration-300 ${isUnlocked
          ? 'border-emerald-400/60 bg-gradient-to-b from-emerald-950 via-slate-900 to-slate-900'
          : isLock3
            ? 'border-red-500 bg-gradient-to-b from-black via-red-950 to-slate-950'
            : isAlarm2
              ? 'border-red-500/80 bg-gradient-to-b from-red-950 via-rose-950/95 to-slate-950'
              : isWarn1
                ? 'border-amber-400/70 bg-gradient-to-b from-amber-950 via-slate-900 to-slate-950'
                : 'border-border/60 bg-gradient-to-b from-[#18181b] via-[#18181b] to-[#27272a]'
        }`}
    >
      {/* Top CCTV Status Strip */}
      <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between text-[10px] font-mono z-20">
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-bold border ${isUnlocked
              ? 'bg-emerald-500/25 text-emerald-200 border-emerald-400/40'
              : isLock3
                ? 'bg-red-600 text-white border-red-200 shadow-sm shadow-red-600/60'
                : isAlarm2
                  ? 'bg-red-600/90 text-white border-red-300'
                  : isWarn1
                    ? 'bg-amber-500/90 text-slate-950 border-amber-200'
                    : 'bg-white/10 text-slate-200 border-white/15'
            }`}
        >
          <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
            {!isUnlocked && (
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-80 ${
                  isCaught ? 'bg-white' : 'bg-rose-400'
                }`}
              />
            )}
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${
                isUnlocked ? 'bg-emerald-400' : isCaught ? 'bg-white' : 'bg-rose-500'
              }`}
            />
          </span>
          <span>
            {isUnlocked
              ? 'VERIFIED • CLEAR'
              : isLock3
                ? 'LOCKDOWN • KEPERGOK!'
                : isAlarm2
                  ? 'SIRINE AKTIF • AWAS!'
                  : isWarn1
                    ? 'WASPADA • KENA SENTER'
                    : 'REC • CCTV-01'}
          </span>
        </span>
        <span
          className={`inline-flex items-center gap-1 text-[10px] ${isLock3 || isAlarm2
              ? 'text-red-200 font-bold'
              : isWarn1
                ? 'text-amber-200 font-bold'
                : 'text-slate-400'
            }`}
        >
          <Camera size={11} />
          <span className="hidden sm:inline">CAM // GATE</span>
        </span>
      </div>

      {/* Stage 2: Red Siren Strobe; Stage 3: Dual Red + Blue Police Strobe */}
      {(isAlarm2 || isLock3) && (
        <>
          <motion.div
            animate={{ opacity: [0.2, 0.65, 0.2] }}
            transition={{ duration: isLock3 ? 0.35 : 0.6, repeat: Infinity }}
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 18% 20%, rgba(239,68,68,0.65), transparent 48%)',
            }}
          />
          {isLock3 && (
            <motion.div
              animate={{ opacity: [0.65, 0.15, 0.65] }}
              transition={{ duration: 0.35, repeat: Infinity }}
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle at 82% 20%, rgba(59,130,246,0.58), transparent 48%)',
              }}
            />
          )}
        </>
      )}

      {/* Corner Icons flanking scene */}
      <div
        className={`absolute left-3 bottom-3 hidden sm:flex items-center justify-center w-7 h-7 rounded-lg border z-10 ${isLock3 || isAlarm2
            ? 'bg-red-500/20 border-red-400/40 text-red-200 animate-pulse'
            : isWarn1
              ? 'bg-amber-500/20 border-amber-400/40 text-amber-200'
              : 'bg-white/5 border-white/10 text-slate-400'
          }`}
      >
        <ScanEye size={14} />
      </div>
      <div
        className={`absolute right-3 bottom-3 hidden sm:flex items-center justify-center w-7 h-7 rounded-lg border z-10 ${isLock3 || isAlarm2
            ? 'bg-red-500/20 border-red-400/40 text-red-200 animate-bounce'
            : isWarn1
              ? 'bg-amber-500/20 border-amber-400/40 text-amber-200'
              : 'bg-white/5 border-white/10 text-slate-400'
          }`}
      >
        <Siren size={14} />
      </div>

      {/* Speech Bubble */}
      <motion.div
        key={bubbleText}
        initial={{ opacity: 0, y: 4, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.22 }}
        className={`relative z-20 mx-auto max-w-[94%] mb-1.5 px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold text-center shadow-md border ${isUnlocked
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
            : isLock3 || isAlarm2
              ? 'bg-red-50 text-red-800 border-red-300'
              : isWarn1
                ? 'bg-amber-50 text-amber-900 border-amber-300'
                : 'bg-white text-slate-800 border-slate-200'
          }`}
      >
        {bubbleText}
      </motion.div>

      {/* SVG Scene */}
      <div className="relative flex items-center justify-center lg:py-4">
        <svg
          viewBox="0 0 280 140"
          className="w-full max-w-[230px] sm:max-w-[250px] lg:max-w-[340px] h-[94px] sm:h-[112px] lg:h-[172px] select-none"
          aria-label="Ilustrasi keamanan CCTV gerbang admin"
        >
          <defs>
            <linearGradient id="spotlightBeam" x1="0%" y1="0%" x2="50%" y2="100%">
              <stop
                offset="0%"
                stopColor={
                  isLock3 || isAlarm2
                    ? '#fca5a5'
                    : isWarn1
                      ? '#fde047'
                      : isUnlocked
                        ? '#34d399'
                        : '#93c5fd'
                }
                stopOpacity={isCaught ? '0.45' : '0.24'}
              />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          <ellipse cx="140" cy="128" rx="76" ry="8" fill="rgba(0,0,0,0.48)" />
          <polygon points="36,24 220,132 62,132" fill="url(#spotlightBeam)" />

          {/* CCTV Camera */}
          <g transform="translate(14, 12) rotate(22)">
            <rect x="0" y="0" width="30" height="14" rx="4" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
            <rect x="28" y="2" width="7" height="10" rx="2" fill="#334155" />
            <circle
              cx="8"
              cy="7"
              r="2.5"
              fill={isLock3 || isAlarm2 ? '#ef4444' : isWarn1 ? '#f59e0b' : '#38bdf8'}
            />
          </g>

          {/* Alarm Beacon Dome */}
          <g transform="translate(230, 12)">
            <rect x="2" y="13" width="22" height="5" rx="2" fill="#475569" />
            <path
              d="M5 13 C5 3, 21 3, 21 13 Z"
              fill={
                isLock3 || isAlarm2
                  ? '#ef4444'
                  : isWarn1
                    ? '#f59e0b'
                    : isUnlocked
                      ? '#10b981'
                      : '#64748b'
              }
            />
            {isCaught && (
              <>
                <line x1="13" y1="-2" x2="13" y2="2" stroke={isWarn1 ? '#fde047' : '#fca5a5'} strokeWidth="2" strokeLinecap="round" />
                <line x1="-1" y1="7" x2="3" y2="8" stroke={isWarn1 ? '#fde047' : '#fca5a5'} strokeWidth="2" strokeLinecap="round" />
                <line x1="23" y1="8" x2="27" y2="7" stroke={isWarn1 ? '#fde047' : '#fca5a5'} strokeWidth="2" strokeLinecap="round" />
              </>
            )}
          </g>

          {/* Bandit Character */}
          <motion.g
            animate={
              isLock3 || isAlarm2
                ? { x: [0, -3, 3, -2, 2, 0], y: [0, -2, 0] }
                : isWarn1
                  ? { y: [0, -2, 0] }
                  : isUnlocked
                    ? { y: [0, -3, 0] }
                    : { y: [0, 1.5, 0] }
            }
            transition={{
              duration: isLock3 || isAlarm2 ? 0.35 : isWarn1 ? 0.8 : 2.2,
              repeat: Infinity,
              repeatType: 'mirror',
            }}
          >
            {/* Striped Burglar Shirt */}
            <path d="M98 128 C98 100, 182 100, 182 128 Z" fill="#1e293b" />
            <path d="M104 114 H176" stroke="#f8fafc" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
            <path d="M100 123 H180" stroke="#f8fafc" strokeWidth="4" strokeLinecap="round" opacity="0.85" />

            {/* Arms */}
            {isAlarm2 || isLock3 ? (
              <>
                <path d="M102 110 C82 95, 76 74, 82 58" fill="none" stroke="#1e293b" strokeWidth="10" strokeLinecap="round" />
                <circle cx="82" cy="56" r="6" fill="#fed7aa" />
                <path d="M178 110 C198 95, 204 74, 198 58" fill="none" stroke="#1e293b" strokeWidth="10" strokeLinecap="round" />
                <circle cx="198" cy="56" r="6" fill="#fed7aa" />
              </>
            ) : isWarn1 ? (
              /* Caught in flashlight: one hand shielding eyes, one nervous */
              <>
                <path d="M102 110 C88 98, 92 78, 108 68" fill="none" stroke="#1e293b" strokeWidth="9.5" strokeLinecap="round" />
                <circle cx="109" cy="67" r="5.5" fill="#fed7aa" />
                <path d="M178 112 C192 104, 195 92, 186 86" fill="none" stroke="#1e293b" strokeWidth="9.5" strokeLinecap="round" />
                <circle cx="185" cy="85" r="5.5" fill="#fed7aa" />
              </>
            ) : isUnlocked ? (
              <>
                <path d="M104 112 C90 116, 86 124, 92 128" fill="none" stroke="#1e293b" strokeWidth="9" strokeLinecap="round" />
                <path d="M176 108 C194 96, 188 68, 174 58" fill="none" stroke="#1e293b" strokeWidth="9" strokeLinecap="round" />
                <circle cx="172" cy="58" r="6" fill="#fed7aa" />
              </>
            ) : (
              <>
                <path d="M103 112 C92 104, 92 94, 102 90" fill="none" stroke="#1e293b" strokeWidth="9" strokeLinecap="round" />
                <circle cx="104" cy="90" r="5.5" fill="#fed7aa" />
                <path d="M177 112 C192 106, 196 96, 188 90" fill="none" stroke="#1e293b" strokeWidth="9" strokeLinecap="round" />
                <circle cx="200" cy="112" r="14" fill="#92400e" />
                <path d="M194 99 L206 99 L203 104 L197 104 Z" fill="#b45309" />
                <text x="200" y="116" textAnchor="middle" fontSize="11" fill="#fde68a" fontWeight="bold">$</text>
              </>
            )}

            {/* Head */}
            <rect x="132" y="88" width="16" height="12" rx="4" fill="#fdba74" />
            <circle cx="140" cy="68" r="27" fill="#fed7aa" stroke="#ea580c" strokeOpacity="0.2" strokeWidth="1" />

            {/* Beanie Hat */}
            <path d="M113 60 C113 34, 167 34, 167 60 Z" fill="#0f172a" />
            <rect x="110" y="54" width="60" height="10" rx="5" fill="#1e293b" />
            <circle cx="140" cy="36" r="5" fill="#0f172a" />

            {/* Mask */}
            <rect
              x="114"
              y="59"
              width="52"
              height="19"
              rx="9"
              fill={isUnlocked ? 'rgba(15,23,42,0.22)' : '#0f172a'}
            />

            {/* Eyes */}
            <circle cx="129" cy="68.5" r={isCaught ? '6' : '4.5'} fill="#ffffff" />
            <circle cx="151" cy="68.5" r={isCaught ? '6' : '4.5'} fill="#ffffff" />
            {isCaught ? (
              <>
                <circle cx="129" cy="68.5" r="2" fill="#0f172a" />
                <circle cx="151" cy="68.5" r="2" fill="#0f172a" />
              </>
            ) : isTyping ? (
              <>
                <circle cx="129" cy="70.5" r="2.2" fill="#0f172a" />
                <circle cx="151" cy="70.5" r="2.2" fill="#0f172a" />
              </>
            ) : (
              <>
                <circle cx="130.5" cy="68.5" r="2.2" fill="#0f172a" />
                <circle cx="152.5" cy="68.5" r="2.2" fill="#0f172a" />
              </>
            )}

            {/* Mouth */}
            {isAlarm2 || isLock3 ? (
              <ellipse cx="140" cy="84" rx="5.5" ry="6.5" fill="#7f1d1d" />
            ) : isWarn1 ? (
              <path d="M133 85 Q140 81 147 85" fill="none" stroke="#9a3412" strokeWidth="2.4" strokeLinecap="round" />
            ) : isUnlocked ? (
              <path d="M132 82 Q140 89 148 82" fill="none" stroke="#9a3412" strokeWidth="2.5" strokeLinecap="round" />
            ) : (
              <path d="M133 84 Q141 86 147 81" fill="none" stroke="#9a3412" strokeWidth="2.3" strokeLinecap="round" />
            )}

            {/* Sweat drops */}
            {isCaught && (
              <>
                <motion.path
                  animate={{ y: [0, 6, 0], opacity: [0.95, 0.3, 0.95] }}
                  transition={{ duration: 0.85, repeat: Infinity }}
                  d="M170 56 C170 56 175 63 175 66 A5 5 0 1 1 165 66 C165 63 170 56 170 56 Z"
                  fill="#38bdf8"
                />
                {(isAlarm2 || isLock3) && (
                  <motion.path
                    animate={{ y: [0, 5, 0], opacity: [0.9, 0.25, 0.9] }}
                    transition={{ duration: 1.0, repeat: Infinity, delay: 0.3 }}
                    d="M108 60 C108 60 112 65 112 68 A4 4 0 1 1 104 68 C104 65 108 60 108 60 Z"
                    fill="#38bdf8"
                  />
                )}
              </>
            )}

            {/* Alert marks */}
            {isCaught && (
              <g fill="#fde047" fontWeight="900" fontSize="16">
                <text x="176" y="42">!</text>
                {(isAlarm2 || isLock3) && <text x="184" y="46" fontSize="13">!</text>}
              </g>
            )}
          </motion.g>

          {/* Stage 3 LOCKED: Prison Iron Bars slam down! */}
          {isLock3 && (
            <motion.g
              initial={{ y: -110 }}
              animate={{ y: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            >
              {[88, 114, 140, 166, 192].map((x) => (
                <rect
                  key={x}
                  x={x}
                  y="14"
                  width="5"
                  height="118"
                  rx="2.5"
                  fill="#94a3b8"
                  stroke="#334155"
                  strokeWidth="1"
                  opacity="0.92"
                />
              ))}
              <rect x="76" y="16" width="128" height="7" rx="3" fill="#475569" />
              <rect x="76" y="126" width="128" height="7" rx="3" fill="#475569" />
            </motion.g>
          )}
        </svg>
      </div>
    </div>
  );
}

export default function AdminPinGate({
  onUnlock,
  onStageChange,
  onSwitchEmail,
}: {
  onUnlock: () => void;
  onStageChange?: (stage: PinEscalationStage) => void;
  onSwitchEmail?: () => void;
}) {
  // Hydrate initial fail count & lock timer from persistent localStorage so page refresh NEVER resets!
  const [initialStatus] = useState(() => getAdminPinStatus());

  const [digits, setDigits] = useState<string[]>(Array(PIN_LENGTH).fill(''));
  const [showPin, setShowPin] = useState(false);
  const [checking, setChecking] = useState(false);
  const [wrongCount, setWrongCount] = useState<number>(initialStatus.failedCount);
  const [shakeKey, setShakeKey] = useState(0);
  const [lockSeconds, setLockSeconds] = useState<number>(initialStatus.lockSecondsLeft);
  const [unlocked, setUnlocked] = useState(false);
  const [clientIp, setClientIp] = useState<string>('Mendeteksi...');
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(pointer: coarse)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(pointer: coarse)');
    const sync = () => setIsTouchDevice(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const stopActiveSoundRef = useRef<(() => void) | null>(null);
  const activeAudioKindRef = useRef<PinSoundKind | null>(null);
  const isLocked = lockSeconds > 0;
  const modAttempt = wrongCount === 0 ? 0 : wrongCount % 3 === 0 ? 3 : wrongCount % 3;

  // Prepare / unlock AudioContext synchronously inside user gesture (always active, cannot be muted)
  const ensureAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new Ctx();
      }
      if (audioCtxRef.current.state === 'suspended') {
        void audioCtxRef.current.resume();
      }
      return audioCtxRef.current;
    } catch {
      return null;
    }
  }, []);

  const triggerStageAudio = useCallback(
    (kind: PinSoundKind, existingCtx?: AudioContext | null, forceRestart = false) => {
      const ctx = existingCtx || ensureAudioContext();
      if (!ctx) return;

      if (
        !forceRestart &&
        kind !== 'unlock' &&
        activeAudioKindRef.current === kind &&
        stopActiveSoundRef.current
      ) {
        if (ctx.state === 'suspended') {
          void ctx.resume();
        }
        return;
      }

      stopActiveSoundRef.current?.();
      activeAudioKindRef.current = kind;
      stopActiveSoundRef.current = playSynthesizedPinSound(ctx, kind);

      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        if (kind === 'lock3') {
          navigator.vibrate?.([140, 60, 140, 60, 320]);
        } else if (kind === 'alarm2') {
          navigator.vibrate?.([90, 50, 90]);
        } else if (kind === 'warn1') {
          navigator.vibrate?.(70);
        }
      }
    },
    [ensureAudioContext]
  );

  useEffect(() => {
    return () => {
      stopActiveSoundRef.current?.();
      stopActiveSoundRef.current = null;
      activeAudioKindRef.current = null;
    };
  }, []);

  // Distinct visual stage calculation
  let stage: PinEscalationStage = 'safe';
  if (unlocked) stage = 'unlocked';
  else if (isLocked) stage = 'lock3';
  else if (modAttempt === 1) stage = 'warn1';
  else if (modAttempt === 2) stage = 'alarm2';
  else if (wrongCount >= 3) stage = 'alarm2'; // After unlock expires, keep heightened red alert until unlocked!

  // Keep continuous alarm active across refreshes, tab refocus, and repeated user interactions
  useEffect(() => {
    if (stage !== 'warn1' && stage !== 'alarm2' && stage !== 'lock3') {
      return;
    }

    const alertKind: PinSoundKind = stage;
    triggerStageAudio(alertKind);

    const wakeAudio = () => {
      const ctx = ensureAudioContext();
      if (ctx) {
        triggerStageAudio(alertKind, ctx);
      }
    };

    const handleVisibility = () => {
      if (!document.hidden) {
        wakeAudio();
      }
    };

    window.addEventListener('pointerdown', wakeAudio, { capture: true });
    window.addEventListener('touchstart', wakeAudio, { capture: true });
    window.addEventListener('keydown', wakeAudio, { capture: true });
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('pointerdown', wakeAudio, { capture: true });
      window.removeEventListener('touchstart', wakeAudio, { capture: true });
      window.removeEventListener('keydown', wakeAudio, { capture: true });
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [stage, ensureAudioContext, triggerStageAudio]);

  useEffect(() => {
    onStageChange?.(stage);
  }, [stage, onStageChange]);

  useEffect(() => {
    return () => onStageChange?.('safe');
  }, [onStageChange]);

  useEffect(() => {
    if (!isLocked && !unlocked && !isTouchDevice) {
      inputRefs.current[0]?.focus();
    }
  }, [isLocked, unlocked, isTouchDevice]);

  useEffect(() => {
    void fetchClientIP().then((ip) => setClientIp(ip));
  }, []);

  useEffect(() => {
    if (!isLocked) return;
    const t = setInterval(() => {
      const latest = getAdminPinStatus();
      if (latest.lockSecondsLeft <= 0) {
        setLockSeconds(0);
        setWrongCount(latest.failedCount);
        clearInterval(t);
      }
    }, 5000);
    return () => clearInterval(t);
  }, [isLocked]);

  const pinValue = digits.join('');

  const getBubbleText = () => {
    if (stage === 'unlocked') {
      return 'Eh ternyata Bos Rakha beneran... Maaf lancang Bos! 🫡✨';
    }
    if (stage === 'lock3') {
      return `KECIDUK PENJARA CCTV! IP (${clientIp}) udah dilaporin ke email Rakha 😭🚓`;
    }
    if (stage === 'alarm2') {
      return 'AMPUN BANG! Jangan pencet lagi, sirine merah makin keras!! 💦🚨';
    }
    if (stage === 'warn1') {
      return 'Waduh ketahuan! Senternya langsung nyala cuk 😳🔦';
    }
    if (pinValue.length > 0) {
      return 'Hmm... nyoba nebak PIN ya? Mata CCTV ngeliatin loh 👀';
    }
    return 'Psst... cuma lewat doang kok bang, gak maling beneran 🤫';
  };

  const getHeadline = () => {
    if (stage === 'unlocked') return 'Gerbang Terbuka! Silakan Masuk Bos 🫡';
    if (stage === 'lock3') return 'LOCKDOWN TOTAL! MALING KEPERGOK! 🚨';
    if (stage === 'alarm2') return 'AWAS! SIRINE ALARM MENYALA! 🚨';
    if (stage === 'warn1') return 'Eits, Salah Tuh! Nebak Doang Ya Bang? 😏';
    return 'Eits! Mau Ngapain Bang? 👀';
  };

  const submitPin = async (candidate: string) => {
    if (candidate.length < PIN_LENGTH || checking || isLocked || unlocked) return;
    const unlockedAudioCtx = ensureAudioContext();
    setChecking(true);

    try {
      const ok = await verifyAdminPin(candidate);
      if (ok) {
        triggerStageAudio('unlock', unlockedAudioCtx);
        setUnlocked(true);
        setWrongCount(0);
        setLockSeconds(0);
        markAdminPinVerifiedInSession();
        void recordAdminPinAttempt(true);
        logActivity({
          category: 'SECURITY',
          level: 'SUCCESS',
          action: 'Gerbang PIN Admin Terbuka',
          details: 'Verifikasi PIN gerbang keamanan berhasil',
          page_url: window.location.pathname,
        });
        setTimeout(() => onUnlock(), 550);
      } else {
        const res = await recordAdminPinAttempt(false);
        const failMod = res.failedCount % 3;
        if (res.lockSecondsLeft > 0 || failMod === 0) {
          triggerStageAudio('lock3', unlockedAudioCtx);
        } else if (failMod === 2) {
          triggerStageAudio('alarm2', unlockedAudioCtx);
        } else {
          triggerStageAudio('warn1', unlockedAudioCtx);
        }

        setWrongCount(res.failedCount);
        setShakeKey((k) => k + 1);
        setDigits(Array(PIN_LENGTH).fill(''));
        if (res.lockSecondsLeft > 0) {
          setLockSeconds(res.lockSecondsLeft);
        } else {
          setTimeout(() => inputRefs.current[0]?.focus(), 40);
        }
      }
    } finally {
      setChecking(false);
    }
  };

  const handleDigitChange = (idx: number, raw: string) => {
    ensureAudioContext();
    if (isLocked || unlocked || checking) return;
    const clean = raw.replace(/\D/g, '');
    if (!clean) {
      const next = [...digits];
      next[idx] = '';
      setDigits(next);
      return;
    }

    if (clean.length > 1) {
      const sliced = clean.slice(0, PIN_LENGTH).split('');
      const next = Array(PIN_LENGTH)
        .fill('')
        .map((_, i) => sliced[i] || '');
      setDigits(next);
      const focusIdx = Math.min(sliced.length, PIN_LENGTH - 1);
      inputRefs.current[focusIdx]?.focus();
      if (next.every((d) => d !== '')) {
        void submitPin(next.join(''));
      }
      return;
    }

    const next = [...digits];
    next[idx] = clean;
    setDigits(next);

    if (idx < PIN_LENGTH - 1) {
      inputRefs.current[idx + 1]?.focus();
    }

    if (next.every((d) => d !== '')) {
      void submitPin(next.join(''));
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (digits[idx]) {
        const next = [...digits];
        next[idx] = '';
        setDigits(next);
      } else if (idx > 0) {
        const next = [...digits];
        next[idx - 1] = '';
        setDigits(next);
        inputRefs.current[idx - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowRight' && idx < PIN_LENGTH - 1) {
      inputRefs.current[idx + 1]?.focus();
    } else if (e.key === 'Enter' && pinValue.length === PIN_LENGTH) {
      void submitPin(pinValue);
    }
  };

  const handleNumpadPress = (num: string) => {
    ensureAudioContext();
    if (isLocked || unlocked || checking) return;
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.(10);
    }
    const emptyIdx = digits.findIndex((d) => d === '');
    if (emptyIdx === -1) return;
    const next = [...digits];
    next[emptyIdx] = num;
    setDigits(next);
    if (next.every((d) => d !== '')) {
      void submitPin(next.join(''));
    }
  };

  const handleNumpadBackspace = () => {
    ensureAudioContext();
    if (isLocked || unlocked || checking) return;
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.(8);
    }
    let lastIdx = -1;
    for (let i = digits.length - 1; i >= 0; i--) {
      if (digits[i] !== '') {
        lastIdx = i;
        break;
      }
    }
    if (lastIdx === -1) return;
    const next = [...digits];
    next[lastIdx] = '';
    setDigits(next);
  };

  const handleNumpadClear = () => {
    ensureAudioContext();
    if (isLocked || unlocked || checking) return;
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.(12);
    }
    setDigits(Array(PIN_LENGTH).fill(''));
  };

  const cardSurfaceClass =
    stage === 'unlocked'
      ? 'bg-card border-2 border-emerald-400 shadow-2xl shadow-emerald-500/20 text-foreground'
      : stage === 'lock3'
        ? 'bg-gradient-to-b from-slate-950 via-red-950/95 to-slate-950 border-2 border-red-500 shadow-2xl shadow-red-600/50 text-white'
        : stage === 'alarm2'
          ? 'bg-gradient-to-b from-red-50 via-rose-50/95 to-white border-2 border-red-500 shadow-2xl shadow-red-600/30 text-slate-900'
          : stage === 'warn1'
            ? 'bg-gradient-to-b from-amber-50 via-orange-50/90 to-white border-2 border-amber-400 shadow-2xl shadow-amber-500/20 text-slate-900'
            : 'bg-card border border-border shadow-[0_24px_64px_-20px_rgba(15,23,42,0.14)] dark:shadow-[0_28px_72px_-18px_rgba(0,0,0,0.72)] text-foreground';

  return (
    <div className="w-full max-w-[440px] lg:max-w-[920px] mx-auto relative z-10 px-0.5 sm:px-0">
      {/* Decorative Floating Side Icons around card on tablet only (desktop uses wide dual Bento) */}
      <div
        className={`hidden md:flex lg:hidden absolute -left-14 top-16 w-10 h-10 rounded-2xl border shadow-md items-center justify-center animate-bounce pointer-events-none ${stage === 'lock3' || stage === 'alarm2'
            ? 'bg-red-600 border-red-400 text-white'
            : stage === 'warn1'
              ? 'bg-amber-100 border-amber-300 text-amber-700'
              : 'bg-card border-border text-[var(--p-accent)]'
          }`}
      >
        {stage === 'lock3' ? <Siren size={18} /> : <Fingerprint size={18} />}
      </div>
      <div
        className={`hidden md:flex lg:hidden absolute -right-14 top-24 w-10 h-10 rounded-2xl border shadow-md items-center justify-center pointer-events-none ${stage === 'lock3' || stage === 'alarm2'
            ? 'bg-red-950 border-red-500 text-red-300 animate-pulse'
            : 'bg-card border-border text-foreground'
          }`}
      >
        <ScanEye size={18} />
      </div>
      <div
        className={`hidden md:flex lg:hidden absolute -left-12 bottom-20 w-9 h-9 rounded-xl border shadow-md items-center justify-center pointer-events-none ${stage === 'lock3' || stage === 'alarm2'
            ? 'bg-red-950 border-red-500 text-red-300'
            : 'bg-card border-border text-rose-500'
          }`}
      >
        <Radio size={16} />
      </div>
      <div
        className={`hidden md:flex lg:hidden absolute -right-12 bottom-24 w-9 h-9 rounded-xl border shadow-md items-center justify-center pointer-events-none ${stage === 'lock3'
            ? 'bg-red-600 border-red-400 text-white'
            : 'bg-card border-border text-emerald-500'
          }`}
      >
        <ShieldCheck size={16} />
      </div>

      <motion.div
        key={shakeKey}
        animate={
          shakeKey > 0 && !unlocked
            ? { x: [0, -11, 11, -8, 8, -4, 4, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.42 }}
        className={`rounded-[32px] backdrop-blur-xl p-4 sm:p-5 space-y-3 sm:space-y-3.5 lg:p-0 lg:space-y-0 lg:grid lg:grid-cols-[1.06fr_0.94fr] lg:overflow-hidden transition-all duration-300 ${cardSurfaceClass}`}
      >
        {/* ── LEFT COLUMN: Mobile Top + Desktop Visual Showcase Panel ── */}
        <div
          className={`space-y-3 sm:space-y-3.5 lg:space-y-5 lg:p-9 lg:flex lg:flex-col lg:justify-between relative ${
            stage === 'lock3'
              ? 'lg:border-r lg:border-red-500/30'
              : stage === 'alarm2'
                ? 'lg:border-r lg:border-red-200'
                : stage === 'warn1'
                  ? 'lg:border-r lg:border-amber-200'
                  : 'lg:bg-secondary/60 lg:border-r lg:border-border'
          }`}
        >
          {/* Mobile-only Switch Account Action (desktop renders inside right panel) */}
          {stage !== 'lock3' && onSwitchEmail && (
            <div className="flex lg:hidden items-center justify-end">
              <button
                type="button"
                onClick={onSwitchEmail}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold border transition-colors cursor-pointer shrink-0 ${
                  stage === 'alarm2'
                    ? 'border-red-300 text-red-700 hover:bg-red-100'
                    : stage === 'warn1'
                      ? 'border-amber-300 text-amber-900 hover:bg-amber-100'
                      : 'border-border bg-secondary text-muted-foreground hover:text-foreground'
                }`}
                title="Keluar & ganti akun"
              >
                <LogOut size={11} />
                <span>Ganti Akun</span>
              </button>
            </div>
          )}
        {/* Top Escalation Banner: 1x Amber, 2x Red Siren, 3x Full Police Lockdown */}
        {stage === 'warn1' && (
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-amber-500 text-slate-950 shadow-sm">
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle size={15} className="shrink-0" />
              <span className="text-[11px] font-extrabold uppercase tracking-wider truncate">
                Peringatan Awal • Percobaan Mencurigakan
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-black/15 text-[10px] font-mono font-extrabold shrink-0">
              1/3
            </span>
          </div>
        )}

        {stage === 'alarm2' && (
          <motion.div
            animate={{ opacity: [0.85, 1, 0.85] }}
            transition={{ duration: 0.55, repeat: Infinity }}
            className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-gradient-to-r from-red-600 via-rose-600 to-red-600 text-white shadow-md shadow-red-500/35"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Siren size={16} className="shrink-0 animate-bounce" />
              <span className="text-[11px] font-extrabold uppercase tracking-wider truncate">
                {wrongCount >= 3
                  ? `Awas! Total Gagal ${wrongCount}x • Jangan Salah Lagi`
                  : 'Alarm Menyala • Kesempatan Terakhir!'}
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-mono font-extrabold shrink-0">
              {modAttempt || 2}/3
            </span>
          </motion.div>
        )}

        {stage === 'lock3' && (
          <motion.div
            animate={{ opacity: [0.82, 1, 0.82] }}
            transition={{ duration: 0.4, repeat: Infinity }}
            className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-gradient-to-r from-red-600 via-rose-600 to-blue-600 text-white shadow-lg shadow-red-600/40 border border-white/20"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Siren size={16} className="shrink-0 animate-bounce" />
              <span className="text-[11px] font-extrabold uppercase tracking-wider truncate">
                LOCKDOWN DARURAT • EMAIL TERKIRIM!
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-black/40 text-[10px] font-mono font-extrabold shrink-0">
              {wrongCount}x FAIL
            </span>
          </motion.div>
        )}

        {/* Illustration */}
        <ThiefCaughtIllustration
          stage={stage}
          isTyping={pinValue.length > 0}
          bubbleText={getBubbleText()}
        />

        {/* Mini Security Telemetry Chips */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          <div
            className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-full border text-[10.5px] font-bold transition-colors ${stage === 'lock3'
                ? 'bg-red-950/90 border-red-500/60 text-red-200'
                : stage === 'alarm2'
                  ? 'bg-red-100/90 border-red-300 text-red-700'
                  : stage === 'warn1'
                    ? 'bg-amber-100/90 border-amber-300 text-amber-800'
                    : 'bg-secondary border-border text-muted-foreground'
              }`}
          >
            <Camera size={12} className="shrink-0" />
            <span className="truncate">
              {stage === 'lock3' ? 'Foto Siap' : stage === 'alarm2' || stage === 'warn1' ? 'Terekam' : 'CCTV Aktif'}
            </span>
          </div>
          <div
            className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-full border text-[10.5px] font-bold transition-colors ${stage === 'lock3'
                ? 'bg-red-950/90 border-red-500/60 text-red-200'
                : stage === 'alarm2'
                  ? 'bg-red-100/90 border-red-300 text-red-700'
                  : stage === 'warn1'
                    ? 'bg-amber-100/90 border-amber-300 text-amber-800'
                    : 'bg-secondary border-border text-foreground'
              }`}
          >
            <Fingerprint size={12} className="shrink-0" style={stage === 'safe' || stage === 'unlocked' ? { color: 'var(--p-accent)' } : undefined} />
            <span className="truncate">
              {stage === 'lock3' || stage === 'alarm2' ? 'IP Terlacak' : 'Anti-Iseng'}
            </span>
          </div>
          <div
            className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-full border text-[10.5px] font-bold transition-colors ${stage === 'lock3'
                ? 'bg-red-600 border-red-400 text-white'
                : stage === 'alarm2'
                  ? 'bg-red-100/90 border-red-300 text-red-700'
                  : stage === 'warn1'
                    ? 'bg-amber-100/90 border-amber-300 text-amber-800'
                    : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-600 dark:text-emerald-400'
              }`}
          >
            <MailCheck size={12} className="shrink-0" />
            <span className="truncate">
              {stage === 'lock3' ? 'Email Terkirim!' : stage === 'alarm2' ? 'Siap Lapor' : 'Auto-Lapor'}
            </span>
          </div>
        </div>

        {/* Headline */}
        <div className="text-center space-y-1.5">
          {stage === 'safe' || stage === 'unlocked' ? (
            <>
              <h1 className="font-heading text-lg sm:text-xl font-extrabold leading-snug text-foreground m-0">
                {getHeadline()}
              </h1>
              <p className="text-xs sm:text-[13px] leading-relaxed text-muted-foreground max-w-sm mx-auto m-0">
                {unlocked
                  ? 'Akses disetujui. Mengalihkan ke dashboard admin...'
                  : 'Masukkan kode PIN untuk melanjutkan ke dashboard admin.'}
              </p>
            </>
          ) : (
            <h1
              className={`text-lg sm:text-xl font-extrabold leading-snug ${stage === 'lock3'
                  ? 'text-red-300'
                  : stage === 'alarm2'
                    ? 'text-red-700'
                    : 'text-amber-800'
                }`}
            >
              {getHeadline()}
            </h1>
          )}
        </div>

        {/* Stage 1 Alert Card (Amber) */}
        {stage === 'warn1' && (
          <div className="rounded-2xl bg-amber-100/80 border border-amber-300 p-3 text-left space-y-2 shadow-sm">
            <div className="flex items-start gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center shrink-0 mt-0.5">
                <AlertTriangle size={15} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-extrabold text-amber-950 leading-snug">
                  PIN Salah! (Percobaan ke-{wrongCount})
                </p>
                <p className="text-[11.5px] font-medium text-amber-900 leading-relaxed mt-0.5">
                  Ngaku aja cuma ngarang angka kan? 2x salah lagi alarm nyala penuh &amp; gerbang otomatis ke-lock!
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-amber-300/60 text-[10.5px] font-bold text-amber-900">
              <span>Level Ancaman:</span>
              <div className="flex items-center gap-1.5">
                <span className="w-5 h-2 rounded-full bg-amber-500" />
                <span className="w-5 h-2 rounded-full bg-amber-200" />
                <span className="w-5 h-2 rounded-full bg-amber-200" />
              </div>
            </div>
          </div>
        )}

        {/* Stage 2 Alert Card (Intense Red Alarm) */}
        {stage === 'alarm2' && (
          <div className="rounded-2xl bg-red-100/95 border border-red-400 p-3 text-left space-y-2 shadow-sm">
            <div className="flex items-start gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-red-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                <ShieldAlert size={15} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-extrabold text-red-950 leading-snug">
                  Peringatan Terakhir! (Total Salah: {wrongCount}x)
                </p>
                <p className="text-[11.5px] font-semibold text-red-800 leading-relaxed mt-0.5">
                  Masih nekat nebak juga Bang?! 1x salah lagi akses langsung TERKUNCI + data IP &amp; browser kamu dikirim ke email Rakha!
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-red-300/70 text-[10.5px] font-bold text-red-800">
              <span>Status Pelanggaran:</span>
              <div className="flex items-center gap-1.5">
                <span className="w-5 h-2 rounded-full bg-red-600" />
                <span className="w-5 h-2 rounded-full bg-red-600" />
                <span className="w-5 h-2 rounded-full bg-red-200" />
              </div>
            </div>
          </div>
        )}
        </div>

        {/* ── RIGHT COLUMN: Desktop PIN & Numpad Control Panel ── */}
        <div
          className={`space-y-3 lg:space-y-5 lg:p-9 lg:flex lg:flex-col lg:justify-between ${
            stage === 'lock3'
              ? ''
              : stage === 'alarm2' || stage === 'warn1'
                ? ''
                : 'lg:bg-card'
          }`}
        >
          {/* Desktop-only top header row */}
          <div className="hidden lg:flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border border-border bg-secondary"
              >
                <Lock
                  size={16}
                  style={stage === 'safe' || stage === 'unlocked' ? { color: 'var(--p-accent)' } : undefined}
                  className={
                    stage === 'lock3'
                      ? 'text-red-300'
                      : stage === 'alarm2'
                        ? 'text-red-600'
                        : stage === 'warn1'
                          ? 'text-amber-600'
                          : ''
                  }
                />
              </div>
              <div className="min-w-0">
                <p
                  className={`font-heading text-sm font-extrabold m-0 leading-tight truncate ${
                    stage === 'lock3'
                      ? 'text-red-100'
                      : stage === 'alarm2'
                        ? 'text-red-950'
                        : stage === 'warn1'
                          ? 'text-amber-950'
                          : 'text-foreground'
                  }`}
                >
                  {stage === 'lock3' ? 'Akses Dibekukan' : 'Masukkan PIN'}
                </p>
                <p
                  className={`text-[11px] m-0 truncate ${
                    stage === 'lock3'
                      ? 'text-red-300/80'
                      : stage === 'alarm2'
                        ? 'text-red-700'
                        : stage === 'warn1'
                          ? 'text-amber-800'
                          : 'text-muted-foreground'
                  }`}
                >
                  {stage === 'lock3'
                    ? 'Sistem mengunci akses otomatis'
                    : 'Ketik lewat keyboard atau klik numpad'}
                </p>
              </div>
            </div>

            {stage !== 'lock3' && onSwitchEmail && (
              <button
                type="button"
                onClick={onSwitchEmail}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-bold border transition-colors cursor-pointer shrink-0 ${
                  stage === 'alarm2'
                    ? 'border-red-300 text-red-700 hover:bg-red-100'
                    : stage === 'warn1'
                      ? 'border-amber-300 text-amber-900 hover:bg-amber-100'
                      : 'border-border bg-secondary text-muted-foreground hover:text-foreground'
                }`}
                title="Keluar & ganti akun"
              >
                <LogOut size={12} />
                <span>Ganti Akun</span>
              </button>
            )}
          </div>

          {/* Stage 3 LOCKED: Panic Intruder Snapshot + Opaque Lockdown Status (No visible timer) */}
        {stage === 'lock3' ? (
          <div className="space-y-3">
            <div className="rounded-2xl bg-black/50 border border-red-500/60 p-3.5 space-y-2.5 shadow-inner">
              <div className="flex items-center justify-between gap-2 border-b border-red-500/30 pb-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-red-300">
                  <Siren size={14} className="text-red-400 animate-bounce" />
                  <span>Bukti Penyusupan Tersimpan</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-red-600/40 border border-red-400/50 text-[10px] font-mono font-bold text-red-100">
                  LOG #{wrongCount}X
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                <div className="rounded-xl bg-red-950/60 border border-red-500/30 p-2">
                  <p className="text-[9.5px] text-red-300/80 uppercase">IP Address</p>
                  <p className="font-bold text-white truncate mt-0.5">{clientIp}</p>
                </div>
                <div className="rounded-xl bg-red-950/60 border border-red-500/30 p-2">
                  <p className="text-[9.5px] text-red-300/80 uppercase">Perangkat</p>
                  <p className="font-bold text-white truncate mt-0.5">{getShortDeviceLabel()}</p>
                </div>
              </div>

              <p className="text-[11.5px] text-red-100/90 leading-relaxed">
                Laporan percobaan masuk tanpa izin beserta detail IP kamu sudah dikirim ke email{' '}
                <strong className="text-white">Muhammad Rakha Syamputra</strong>. Akses gerbang kamu sekarang dibekukan otomatis oleh sistem! 🚓
              </p>
            </div>

            <div className="rounded-2xl bg-gradient-to-r from-red-700 via-red-600 to-rose-700 border border-red-400/70 p-3.5 flex items-center justify-between gap-3 shadow-lg shadow-red-600/30">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-black/30 flex items-center justify-center shrink-0 text-white">
                  <Lock size={19} className="animate-pulse" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-red-100">
                    Gerbang Dibekukan Sistem
                  </p>
                  <p className="text-xs text-white/90 leading-snug">
                    Refresh halaman tidak akan membuka akses kembali.
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-black/45 border border-white/20 font-mono text-[11px] font-black tracking-wider text-red-100 shrink-0">
                BLOCKED
              </span>
            </div>
          </div>
        ) : (
          /* 6-Digit Tactile PIN Slots + Mobile-First Custom Numpad */
          <div className="space-y-3 pt-0.5">
            <div className="flex items-center justify-between px-0.5">
              <span
                className={`text-[11px] font-bold inline-flex items-center gap-1.5 ${stage === 'alarm2'
                    ? 'text-red-700'
                    : stage === 'warn1'
                      ? 'text-amber-800'
                      : 'text-foreground'
                  }`}
              >
                <Lock
                  size={12}
                  style={stage === 'safe' || stage === 'unlocked' ? { color: 'var(--p-accent)' } : undefined}
                  className={
                    stage === 'alarm2'
                      ? 'text-red-600'
                      : stage === 'warn1'
                        ? 'text-amber-600'
                        : ''
                  }
                />
                <span>
                  {checking
                    ? 'Memverifikasi PIN...'
                    : unlocked
                      ? 'PIN Terverifikasi!'
                      : 'Masukkan 6 Digit PIN'}
                </span>
              </span>
              <button
                type="button"
                onClick={() => setShowPin((s) => !s)}
                className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full transition-colors cursor-pointer ${stage === 'alarm2'
                    ? 'text-red-700 hover:bg-red-100'
                    : stage === 'warn1'
                      ? 'text-amber-800 hover:bg-amber-100'
                      : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                  }`}
              >
                {showPin ? <EyeOff size={12} /> : <Eye size={12} />}
                <span>{showPin ? 'Sembunyikan' : 'Intip'}</span>
              </button>
            </div>

            {/* 6 Visual Squircle PIN Slots (keyboard + paste on desktop, readOnly on touch mobile) */}
            <div
              className="grid grid-cols-6 gap-2 sm:gap-2.5"
              onPaste={(e) => {
                e.preventDefault();
                const pasted = e.clipboardData.getData('text');
                handleDigitChange(0, pasted);
              }}
            >
              {digits.map((digit, idx) => {
                const isFilled = digit !== '';
                const isActiveSlot =
                  !unlocked &&
                  !checking &&
                  (digits.findIndex((d) => d === '') === idx);

                return (
                  <div
                    key={idx}
                    className={`relative h-12 sm:h-[52px] lg:h-[58px] rounded-2xl border-2 flex items-center justify-center transition-all duration-150 ${unlocked
                        ? 'bg-emerald-500/12 border-emerald-400'
                        : stage === 'alarm2'
                          ? isFilled
                            ? 'bg-white border-red-500 shadow-sm shadow-red-500/20'
                            : isActiveSlot
                              ? 'bg-white border-red-400 ring-4 ring-red-500/15'
                              : 'bg-white/80 border-red-200'
                          : stage === 'warn1'
                            ? isFilled
                              ? 'bg-white border-amber-500 shadow-sm shadow-amber-500/20'
                              : isActiveSlot
                                ? 'bg-white border-amber-400 ring-4 ring-amber-500/15'
                                : 'bg-white/80 border-amber-200'
                            : isFilled
                              ? 'bg-card border-[var(--p-accent)] shadow-sm'
                              : isActiveSlot
                                ? 'bg-card border-[var(--p-accent)]/60 ring-4 ring-[var(--p-accent-tint)]'
                                : 'bg-secondary border-border'
                      }`}
                  >
                    {/* Visual dot or digit */}
                    {isFilled && (
                      <motion.span
                        initial={{ scale: 0.4, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 520, damping: 26 }}
                        className="pointer-events-none select-none flex items-center justify-center"
                      >
                        {showPin ? (
                          <span
                            className={`font-mono text-lg sm:text-xl font-extrabold ${unlocked
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : stage === 'alarm2'
                                  ? 'text-red-700'
                                  : stage === 'warn1'
                                    ? 'text-amber-800'
                                    : 'text-foreground'
                              }`}
                          >
                            {digit}
                          </span>
                        ) : (
                          <span
                            className={`w-3 h-3 rounded-full ${unlocked
                                ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.55)]'
                                : stage === 'alarm2'
                                  ? 'bg-red-600 shadow-[0_0_10px_rgba(220,38,38,0.45)]'
                                  : stage === 'warn1'
                                    ? 'bg-amber-600 shadow-[0_0_10px_rgba(217,119,6,0.4)]'
                                    : ''
                              }`}
                            style={
                              stage === 'safe'
                                ? {
                                    backgroundColor: 'var(--p-accent)',
                                    boxShadow: '0 0 10px var(--p-accent-glow)',
                                  }
                                : undefined
                            }
                          />
                        )}
                      </motion.span>
                    )}

                    {/* Transparent input for desktop typing / paste; disabled native keyboard on touch devices */}
                    <input
                      ref={(el) => {
                        inputRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode={isTouchDevice ? 'none' : 'numeric'}
                      readOnly={isTouchDevice}
                      pattern="[0-9]*"
                      autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                      maxLength={6}
                      disabled={unlocked || checking}
                      value={digit}
                      onChange={(e) => handleDigitChange(idx, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(idx, e)}
                      onFocus={(e) => {
                        if (isTouchDevice) e.currentTarget.blur();
                        else e.currentTarget.select();
                      }}
                      aria-label={`Digit PIN ke-${idx + 1}`}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>
                );
              })}
            </div>

            {/* Inline Status Pill while checking / unlocked */}
            {(checking || unlocked) && (
              <div
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-full text-xs font-bold border ${unlocked
                    ? 'bg-emerald-500/12 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                    : 'bg-secondary border-border text-foreground'
                  }`}
              >
                {checking ? (
                  <>
                    <span
                      className="w-3.5 h-3.5 rounded-full border-2 border-t-transparent animate-spin"
                      style={{ borderColor: 'var(--p-accent)', borderTopColor: 'transparent' }}
                    />
                    <span>Memverifikasi PIN...</span>
                  </>
                ) : (
                  <>
                    <Unlock size={14} />
                    <span>Akses Terbuka!</span>
                  </>
                )}
              </div>
            )}

            {/* Mobile-First Banking-Style Tactile Numpad */}
            <div
              className="grid grid-cols-3 gap-2 pt-1 select-none"
              role="group"
              aria-label="Numpad input PIN"
            >
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                <button
                  key={num}
                  type="button"
                  disabled={checking || unlocked || isLocked}
                  onClick={() => handleNumpadPress(num)}
                  className={`h-14 sm:h-12 lg:h-[56px] rounded-2xl border font-heading text-xl sm:text-lg lg:text-xl font-extrabold flex items-center justify-center transition-all duration-100 cursor-pointer active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed touch-manipulation ${
                    stage === 'alarm2'
                      ? 'bg-white hover:bg-red-50 active:bg-red-100 border-red-200 text-red-950 shadow-sm'
                      : stage === 'warn1'
                        ? 'bg-white hover:bg-amber-50 active:bg-amber-100 border-amber-200 text-amber-950 shadow-sm'
                        : 'bg-secondary hover:bg-card active:bg-muted border-border text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.03)]'
                  }`}
                >
                  {num}
                </button>
              ))}

              {/* Bottom-left: Clear All */}
              <button
                type="button"
                disabled={checking || unlocked || isLocked || pinValue.length === 0}
                onClick={handleNumpadClear}
                aria-label="Hapus semua digit PIN"
                className={`h-14 sm:h-12 lg:h-[56px] rounded-2xl border flex items-center justify-center gap-1 text-xs font-bold transition-all duration-100 cursor-pointer active:scale-95 disabled:opacity-35 disabled:cursor-not-allowed touch-manipulation ${
                  stage === 'alarm2'
                    ? 'bg-red-100/70 hover:bg-red-100 border-red-200 text-red-700'
                    : stage === 'warn1'
                      ? 'bg-amber-100/70 hover:bg-amber-100 border-amber-200 text-amber-800'
                      : 'bg-card hover:bg-secondary border-border text-muted-foreground hover:text-foreground'
                }`}
              >
                <RotateCcw size={15} />
                <span className="hidden sm:inline">Reset</span>
              </button>

              {/* Bottom-center: 0 */}
              <button
                type="button"
                disabled={checking || unlocked || isLocked}
                onClick={() => handleNumpadPress('0')}
                className={`h-14 sm:h-12 lg:h-[56px] rounded-2xl border font-heading text-xl sm:text-lg lg:text-xl font-extrabold flex items-center justify-center transition-all duration-100 cursor-pointer active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed touch-manipulation ${
                  stage === 'alarm2'
                    ? 'bg-white hover:bg-red-50 active:bg-red-100 border-red-200 text-red-950 shadow-sm'
                    : stage === 'warn1'
                      ? 'bg-white hover:bg-amber-50 active:bg-amber-100 border-amber-200 text-amber-950 shadow-sm'
                      : 'bg-secondary hover:bg-card active:bg-muted border-border text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.03)]'
                }`}
              >
                0
              </button>

              {/* Bottom-right: Backspace */}
              <button
                type="button"
                disabled={checking || unlocked || isLocked || pinValue.length === 0}
                onClick={handleNumpadBackspace}
                aria-label="Hapus satu digit PIN"
                className={`h-14 sm:h-12 lg:h-[56px] rounded-2xl border flex items-center justify-center transition-all duration-100 cursor-pointer active:scale-95 disabled:opacity-35 disabled:cursor-not-allowed touch-manipulation ${
                  stage === 'alarm2'
                    ? 'bg-red-100/70 hover:bg-red-100 border-red-200 text-red-700'
                    : stage === 'warn1'
                      ? 'bg-amber-100/70 hover:bg-amber-100 border-amber-200 text-amber-800'
                      : 'bg-card hover:bg-secondary border-border text-foreground'
                }`}
              >
                <Delete size={19} />
              </button>
            </div>
          </div>
        )}

        {/* Footer Back Link */}
        <div
          className={`pt-2.5 border-t flex items-center justify-between gap-2 text-[11px] ${stage === 'lock3'
              ? 'border-red-500/30'
              : stage === 'alarm2'
                ? 'border-red-200'
                : stage === 'warn1'
                  ? 'border-amber-200'
                  : 'border-border'
            }`}
        >
          <Link
            to="/"
            className={`inline-flex items-center gap-1.5 font-semibold transition-colors ${stage === 'lock3'
                ? 'text-red-200 hover:text-white'
                : stage === 'alarm2'
                  ? 'text-red-700 hover:text-red-900'
                  : stage === 'warn1'
                    ? 'text-amber-800 hover:text-amber-950'
                    : 'text-muted-foreground hover:text-foreground'
              }`}
          >
            <ArrowLeft size={13} />
            <span>Kembali ke Portofolio</span>
          </Link>
          {wrongCount > 0 ? (
            <span
              className={`inline-flex items-center gap-1 font-mono font-extrabold shrink-0 ${stage === 'lock3'
                  ? 'text-red-300'
                  : stage === 'alarm2'
                    ? 'text-red-600'
                    : 'text-amber-700'
                }`}
            >
              <ShieldAlert size={12} />
              Salah {wrongCount}x
            </span>
          ) : (
            <span className="text-[10px] font-mono text-muted-foreground">
              © {new Date().getFullYear()} Rakha
            </span>
          )}
        </div>
        </div>
      </motion.div>
    </div>
  );
}
