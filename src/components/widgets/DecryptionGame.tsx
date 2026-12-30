import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  Terminal,
  ShieldAlert,
  CheckCircle,
  RefreshCw,
  Volume2,
  VolumeX,
  ShieldCheck,
  HelpCircle,
  X,
} from "lucide-react";
import AnimatedSection from "@/components/common/AnimatedSection";
import SectionHeader from "@/components/common/SectionHeader";
import { toast } from "sonner";
import { useCVLink } from "@/hooks/useCVLink";

class SoundSynth {
  private ctx: AudioContext | null = null;
  public muted: boolean = false;

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  playClick() {
    if (this.muted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.type = "sine";
      osc.frequency.setValueAtTime(800, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.03);
      gain.gain.setValueAtTime(0.02, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.03);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.03);
    } catch {
      // ignore audio error
    }
  }

  playHover() {
    if (this.muted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.type = "sine";
      osc.frequency.setValueAtTime(1500, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.005, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.01);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.01);
    } catch {
      // ignore
    }
  }

  playDudRemoved() {
    if (this.muted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.type = "triangle";
      osc.frequency.setValueAtTime(400, this.ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(600, this.ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.15);
    } catch {
      // ignore
    }
  }

  playTriesReset() {
    if (this.muted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.type = "sine";
      osc.frequency.setValueAtTime(600, this.ctx.currentTime);
      osc.frequency.setValueAtTime(900, this.ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.25);
    } catch {
      // ignore
    }
  }

  playError() {
    if (this.muted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(110, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.35);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.35);
    } catch {
      // ignore
    }
  }

  playSuccess() {
    if (this.muted) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.04, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.3);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.3);
      });
    } catch {
      // ignore
    }
  }
}

const synth = new SoundSynth();

const WORD_LIST = [
  "PROJECT",
  "CONSOLE",
  "REACTOR",
  "ROUTING",
  "COMPILE",
  "NETWORK",
  "STORAGE",
  "REPORTS",
  "RESTORE",
  "BACKUPS",
  "GATEWAY",
  "DOCKERS",
];

const SYMBOLS = "!@#$%&*()_+-=/?^~|;:.#";

interface GridChar {
  char: string;
  type: "noise" | "word" | "bracket";
  id: string;
  value: string;
}

export default function DecryptionGame() {
  const { t, i18n } = useTranslation();
  const { cvLink } = useCVLink();
  const isIndonesian = i18n.language?.startsWith("id");
  const [muted, setMuted] = useState(false);
  const [words, setWords] = useState<string[]>([]);
  const [secretWord, setSecretWord] = useState("");
  const [tries, setTries] = useState(4);
  const [logs, setLogs] = useState<string[]>([]);
  const [gameState, setGameState] = useState<"playing" | "won" | "lost">("playing");
  const [gridChars, setGridChars] = useState<GridChar[]>([]);
  const [hoveredTokenId, setHoveredTokenId] = useState<string | null>(null);
  const [hoveredValue, setHoveredValue] = useState<string | null>(null);
  const [usedBracketIds, setUsedBracketIds] = useState<Set<string>>(new Set());
  const [removedWordIds, setRemovedWordIds] = useState<Set<string>>(new Set());
  const [showHelp, setShowHelp] = useState(false);

  const logContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    synth.muted = muted;
  }, [muted]);

  useEffect(() => {
    const container = logContainerRef.current;
    if (container) {
      const scrollToBottom = () => {
        container.scrollTop = container.scrollHeight;
      };
      scrollToBottom();
      const timer1 = setTimeout(scrollToBottom, 50);
      const timer2 = setTimeout(scrollToBottom, 150);
      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
      };
    }
  }, [logs]);

  const initGame = () => {
    const shuffled = [...WORD_LIST].sort(() => 0.5 - Math.random());
    const selectedWords = shuffled.slice(0, 8);
    const chosenSecret = selectedWords[Math.floor(Math.random() * selectedWords.length)];

    setWords(selectedWords);
    setSecretWord(chosenSecret);
    setTries(4);
    setGameState("playing");
    setUsedBracketIds(new Set());
    setRemovedWordIds(new Set());
    setLogs([
      "COURA STUDIO (TM) SECURITY SANDBOX V2.4",
      "SYSSTATUS: ONLINE [READY]",
      "---------------------------------------------",
      "GUESS THE 7-LETTER PASSCODE OR USE BRACKETS.",
      "---------------------------------------------",
    ]);

    const totalSize = 384;
    const grid: (GridChar | null)[] = Array(totalSize).fill(null);

    selectedWords.forEach((word) => {
      let placed = false;
      const wordId = `word-${word}`;

      while (!placed) {
        const startIdx = Math.floor(Math.random() * (totalSize - 10));
        let fits = true;
        for (let j = 0; j < word.length; j++) {
          const idx = startIdx + j;
          if (grid[idx] !== null) fits = false;
          if (Math.floor(idx / 12) !== Math.floor(startIdx / 12)) fits = false;
        }
        if (fits) {
          for (let j = 0; j < word.length; j++) {
            grid[startIdx + j] = {
              char: word[j],
              type: "word",
              id: wordId,
              value: word,
            };
          }
          placed = true;
        }
      }
    });

    const bracketTypes = [
      ["[", "]"],
      ["(", ")"],
      ["<", ">"],
      ["{", "}"],
    ];

    for (let b = 0; b < 6; b++) {
      let placed = false;
      const bracketId = `bracket-${b}`;
      const brPair = bracketTypes[Math.floor(Math.random() * bracketTypes.length)];
      const bracketLen = Math.floor(Math.random() * 3) + 3;

      while (!placed) {
        const startIdx = Math.floor(Math.random() * (totalSize - 10));
        let fits = true;
        for (let j = 0; j < bracketLen; j++) {
          const idx = startIdx + j;
          if (grid[idx] !== null) fits = false;
          if (Math.floor(idx / 12) !== Math.floor(startIdx / 12)) fits = false;
        }

        if (fits) {
          let val = brPair[0];
          for (let j = 1; j < bracketLen - 1; j++) {
            val += SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
          }
          val += brPair[1];

          for (let j = 0; j < bracketLen; j++) {
            grid[startIdx + j] = {
              char: val[j],
              type: "bracket",
              id: bracketId,
              value: val,
            };
          }
          placed = true;
        }
      }
    }

    const finalGrid: GridChar[] = grid.map((cell, idx) => {
      if (cell !== null) return cell;
      const rSym = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
      return {
        char: rSym,
        type: "noise",
        id: `noise-${idx}`,
        value: rSym,
      };
    });

    setGridChars(finalGrid);
  };

  useEffect(() => {
    initGame();
  }, []);

  const handleTokenClick = (item: GridChar) => {
    if (gameState !== "playing") return;

    if (item.type === "word") {
      if (removedWordIds.has(item.id)) return;
      synth.playClick();
      const guessedWord = item.value;

      let likeness = 0;
      for (let i = 0; i < guessedWord.length; i++) {
        if (guessedWord[i] === secretWord[i]) likeness++;
      }

      if (guessedWord === secretWord) {
        synth.playSuccess();
        setGameState("won");
        toast.success(isIndonesian ? "Akses Diberikan!" : "Access Granted!", {
          description: isIndonesian
            ? "Uplink berhasil diamankan."
            : "Uplink successfully secured.",
        });
        setLogs((prev) => [
          ...prev,
          `> Guess: ${guessedWord}`,
          `> Access Granted. Code: [RAKHA_SEC_1337]`,
          `> Tap below to open the classified dossier / CV.`,
        ]);
      } else {
        const remainingTries = tries - 1;
        setTries(remainingTries);
        synth.playError();

        toast.error(
          isIndonesian
            ? `Akses Ditolak! Kesamaan: ${likeness}/${secretWord.length}`
            : `Access Denied! Likeness: ${likeness}/${secretWord.length}`,
          {
            description: isIndonesian
              ? `Tersisa ${remainingTries} kesempatan menebak.`
              : `${remainingTries} attempts remaining.`,
          }
        );

        setLogs((prev) => [
          ...prev,
          `> Guess: ${guessedWord} — Denied`,
          `> Likeness: ${likeness}/${secretWord.length} (${remainingTries} left)`,
        ]);

        if (remainingTries <= 0) {
          setGameState("lost");
          toast.error(isIndonesian ? "Sistem Terkunci!" : "Console Locked!", {
            description: isIndonesian
              ? "Reboot sistem diperlukan."
              : "System reboot required.",
          });
          setLogs((prev) => [
            ...prev,
            `> ERROR: Lockout initiated. Reboot required.`,
          ]);
        }
      }
    } else if (item.type === "bracket") {
      if (usedBracketIds.has(item.id)) return;
      setUsedBracketIds((prev) => new Set([...prev, item.id]));

      const rand = Math.random();
      if (rand > 0.5 || tries === 4) {
        const remainingDuds = words.filter(
          (w) => w !== secretWord && !removedWordIds.has(`word-${w}`)
        );

        if (remainingDuds.length > 0) {
          synth.playDudRemoved();
          const targetDud =
            remainingDuds[Math.floor(Math.random() * remainingDuds.length)];
          const targetDudId = `word-${targetDud}`;

          setRemovedWordIds((prev) => new Set([...prev, targetDudId]));
          toast.success(isIndonesian ? "Script Dijalankan" : "Script Executed", {
            description: isIndonesian
              ? `Kata salah "${targetDud}" telah disingkirkan.`
              : `Incorrect option "${targetDud}" removed.`,
          });
          setLogs((prev) => [
            ...prev,
            `> Bracket script: Dud "${targetDud}" removed.`,
          ]);
          setGridChars((prevChars) =>
            prevChars.map((c) => (c.id === targetDudId ? { ...c, char: "." } : c))
          );
          return;
        }
      }

      synth.playTriesReset();
      setTries(4);
      toast.success(isIndonesian ? "Script Dijalankan" : "Script Executed", {
        description: isIndonesian
          ? "Sisa kesempatan menebak dipulihkan kembali ke 4."
          : "Attempts reset to maximum capacity.",
      });
      setLogs((prev) => [...prev, `> Bracket script: Attempts restored to 4.`]);
    }
  };

  const handleTokenHover = (item: GridChar | null) => {
    if (!item || item.type === "noise") {
      setHoveredTokenId(null);
      setHoveredValue(null);
      return;
    }
    if (item.type === "bracket" && usedBracketIds.has(item.id)) return;
    if (item.type === "word" && removedWordIds.has(item.id)) return;

    synth.playHover();
    setHoveredTokenId(item.id);
    setHoveredValue(item.value);
  };

  const renderRow = (colStartIdx: number, rowIdx: number) => {
    const start = colStartIdx + rowIdx * 12;
    const end = start + 12;
    const rowChars = gridChars.slice(start, end);
    const address = (0xf3a4 + colStartIdx + rowIdx * 12).toString(16).toUpperCase();

    return (
      <div className="flex items-center font-mono text-xs tracking-wider leading-none select-none py-1 sm:py-0.5">
        <span className="text-zinc-500 mr-2 sm:mr-3 font-semibold text-[11px]">
          0x{address}
        </span>
        <div className="flex gap-0.5 sm:gap-1">
          {rowChars.map((charObj, charIdx) => {
            const isHovered = hoveredTokenId === charObj.id;
            const isDudRemoved =
              charObj.type === "word" && removedWordIds.has(charObj.id);
            const isBracketUsed =
              charObj.type === "bracket" && usedBracketIds.has(charObj.id);

            let colorClass = "text-emerald-400";
            if (isHovered) {
              colorClass = "bg-emerald-400 text-zinc-950 font-extrabold";
            } else if (isDudRemoved) {
              colorClass = "text-zinc-700";
            } else if (isBracketUsed) {
              colorClass = "text-zinc-600";
            }

            return (
              <span
                key={charIdx}
                onClick={() => handleTokenClick(charObj)}
                onMouseEnter={() => handleTokenHover(charObj)}
                className={`cursor-pointer transition-colors duration-100 px-1 py-1 sm:px-0.5 sm:py-0.5 rounded ${colorClass}`}
              >
                {charObj.char}
              </span>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <section className="py-5 sm:py-12 bg-background relative z-10 text-left">
      <div className="container mx-auto px-3.5 sm:px-6 max-w-6xl">
        <SectionHeader
          icon={<Terminal size={18} />}
          title={t("Terminal Uplink") || "Cyber Decryptor"}
          subtitle={
            t("Terminal Subtitle") ||
            "Interactive passcode puzzle — match letter positions or trigger bracket scripts to unlock Rakha's dossier."
          }
          mascotSrc="/Coura - Hmm.webp"
          mascotAlt="Coura mascot thinking"
          className="mb-4 sm:mb-6"
        />

        {/* Executive Studio Bento Frame Wrapping Obsidian Terminal */}
        <AnimatedSection delay={0.06}>
          <div className="studio-bento-card p-3 sm:p-6 space-y-3 sm:space-y-4 relative overflow-hidden">
            {/* Clean Studio Top Bar */}
            <div className="flex items-center justify-between gap-2 pb-2.5 sm:pb-3 border-b border-border flex-nowrap">
              <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
                <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-secondary border border-border text-[11px] sm:text-xs font-bold text-foreground truncate">
                  <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                  <span className="truncate">Sandbox</span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                  {isIndonesian ? "Sisa Kesempatan:" : "Attempts:"}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <span
                      key={i}
                      className={`h-2 sm:h-2.5 w-3.5 sm:w-5 rounded-full transition-colors ${
                        i < tries ? "studio-accent-fill" : "bg-muted"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowHelp(!showHelp)}
                  className="inline-flex items-center gap-1 px-2.5 sm:px-3 h-7 sm:h-8 rounded-full bg-secondary hover:bg-[var(--p-obsidian)] text-foreground hover:text-[var(--p-obsidian-on)] border border-border text-[11px] sm:text-xs font-bold transition-colors cursor-pointer"
                  title="How to Play / Cara Bermain"
                >
                  <HelpCircle size={12} />
                  <span>{isIndonesian ? "Panduan" : "Guide"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMuted(!muted)}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-secondary hover:bg-[var(--p-obsidian)] text-foreground hover:text-[var(--p-obsidian-on)] border border-border flex items-center justify-center transition-colors cursor-pointer"
                  title={muted ? "Unmute sounds" : "Mute sounds"}
                >
                  {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
                </button>
                <button
                  type="button"
                  onClick={initGame}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-secondary hover:bg-[var(--p-obsidian)] text-foreground hover:text-[var(--p-obsidian-on)] border border-border flex items-center justify-center transition-colors cursor-pointer"
                  title="Reset Puzzle"
                >
                  <RefreshCw size={13} />
                </button>
              </div>
            </div>

            {/* Inner Matte Obsidian Console Viewport */}
            <div className="terminal-theme relative rounded-[16px] sm:rounded-[22px] bg-[#141417] border border-zinc-800 p-3 sm:p-5 text-emerald-400 font-mono overflow-hidden">
              {/* Help Overlay Manual */}
              <AnimatePresence>
                {showHelp && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-[#141417]/97 backdrop-blur-md z-30 p-5 sm:p-6 flex flex-col justify-between rounded-[22px]"
                  >
                    <div className="flex-grow overflow-y-auto pr-1 space-y-4">
                      <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
                        <h3 className="font-heading text-sm sm:text-base font-extrabold text-white flex items-center gap-2 m-0">
                          <Terminal size={16} className="text-emerald-400" />
                          <span>
                            {isIndonesian
                              ? "Panduan Dekripsi Passcode"
                              : "Passcode Decryption Guide"}
                          </span>
                        </h3>
                        <button
                          type="button"
                          onClick={() => setShowHelp(false)}
                          className="w-7 h-7 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white flex items-center justify-center cursor-pointer"
                        >
                          <X size={14} />
                        </button>
                      </div>

                      <div className="grid sm:grid-cols-3 gap-3 text-xs font-sans">
                        <div className="p-3.5 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-1.5">
                          <span className="text-emerald-400 font-extrabold block">
                            1. {isIndonesian ? "Skor Kesamaan" : "Likeness Score"}
                          </span>
                          <p className="text-zinc-300 leading-relaxed m-0">
                            {isIndonesian
                              ? "Tebakan salah menampilkan jumlah huruf pada posisi yang tepat sama dengan passcode rahasia (mis. 2/7)."
                              : "Wrong guesses reveal how many letters match the secret passcode in the exact same position (e.g., 2/7)."}
                          </p>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-1.5">
                          <span className="text-emerald-400 font-extrabold block">
                            2. {isIndonesian ? "Pasangan Kurung" : "Bracket Tricks"}
                          </span>
                          <p className="text-zinc-300 leading-relaxed m-0">
                            {isIndonesian
                              ? "Klik pasangan tanda kurung sebaris seperti [...], (...), <...>, {...} untuk menghapus kata salah atau memulihkan nyawa."
                              : "Click matching inline brackets like [...], (...), <...>, {...} to remove a dud word or restore all 4 attempts."}
                          </p>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-1.5">
                          <span className="text-emerald-400 font-extrabold block">
                            3. {isIndonesian ? "4 Kesempatan" : "4 Attempts"}
                          </span>
                          <p className="text-zinc-300 leading-relaxed m-0">
                            {isIndonesian
                              ? "Tebak passcode dalam 4 percobaan untuk membuka akses cepat ke dokumen CV / Resume Rakha."
                              : "Crack the passcode within 4 attempts to unlock instant access to Rakha's Resume dossier."}
                          </p>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowHelp(false)}
                      className="w-full mt-4 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-sans font-extrabold text-xs transition-colors cursor-pointer"
                    >
                      {isIndonesian ? "Mulai Bermain" : "Start Playing"}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-5 relative z-10 items-stretch">
                {/* Memory Grid (Capped Scroll Height on Mobile so 32 hex rows stay compact) */}
                <div className="lg:col-span-7 flex flex-col justify-between gap-2.5 sm:gap-3 select-none min-w-0">
                  {gridChars.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-5 bg-zinc-950/90 border border-zinc-800/90 p-2.5 sm:p-4 rounded-[14px] sm:rounded-[18px] max-h-[212px] sm:max-h-none overflow-y-auto overflow-x-auto terminal-log-container">
                      <div className="flex flex-col gap-0.5 min-w-[230px] sm:min-w-0">
                        {Array.from({ length: 16 }).map((_, idx) => (
                          <div key={idx}>{renderRow(0, idx)}</div>
                        ))}
                      </div>
                      <div className="flex flex-col gap-0.5 min-w-[230px] sm:min-w-0">
                        {Array.from({ length: 16 }).map((_, idx) => (
                          <div key={idx}>{renderRow(192, idx)}</div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="h-8 sm:h-9 flex items-center text-[10.5px] sm:text-[11.5px] text-emerald-300/80 bg-zinc-900/90 px-3 sm:px-3.5 rounded-full border border-zinc-800 truncate">
                    {hoveredValue ? (
                      <span className="truncate">&gt; SELECT TOKEN: &quot;{hoveredValue}&quot;</span>
                    ) : (
                      <span className="text-zinc-400 truncate">&gt; TAP ANY WORD OR BRACKET</span>
                    )}
                  </div>
                </div>

                {/* Console Output — Stretches Symmetrically with Memory Grid on Desktop */}
                <div className="lg:col-span-5 flex flex-col justify-between gap-2.5 sm:gap-3 h-full min-w-0">
                  <div
                    ref={logContainerRef}
                    className="h-[155px] sm:h-[205px] lg:h-auto lg:flex-1 lg:min-h-[240px] flex flex-col gap-1.5 overflow-y-auto terminal-log-container bg-zinc-950/90 p-3 sm:p-4 rounded-[14px] sm:rounded-[18px] border border-zinc-800/90"
                  >
                    {logs.map((log, i) => (
                      <div
                        key={i}
                        className={`text-[11.5px] leading-relaxed break-words text-left ${
                          log.includes("Access Granted")
                            ? "text-emerald-400 font-extrabold"
                            : log.includes("ERROR") || log.includes("Denied")
                              ? "text-rose-400 font-bold"
                              : "text-zinc-300"
                        }`}
                      >
                        {log}
                      </div>
                    ))}
                  </div>

                  <div className="shrink-0">
                    {gameState === "playing" && (
                      <div className="h-9 px-4 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center gap-2 text-[11.5px] font-bold text-emerald-400">
                        <Terminal size={14} className="animate-pulse shrink-0" />
                        <span className="truncate">FIREWALL ACTIVE · DECRYPT KEY</span>
                      </div>
                    )}

                    {gameState === "won" && (
                      <div className="space-y-2.5">
                        <div className="py-2.5 px-4 bg-emerald-500/15 border border-emerald-500/35 rounded-full flex items-center justify-center gap-2 text-emerald-300 text-xs font-bold">
                          <ShieldCheck size={17} />
                          <span>UPLINK SECURED</span>
                        </div>
                        <a
                          href={cvLink}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-full text-xs font-sans font-extrabold bg-emerald-500 hover:bg-emerald-400 text-zinc-950 transition-colors"
                        >
                          <CheckCircle size={14} />
                          <span>
                            {t("Access Classified Dossier") || "Access Classified Dossier / CV"}
                          </span>
                        </a>
                      </div>
                    )}

                    {gameState === "lost" && (
                      <div className="space-y-2.5">
                        <div className="py-2.5 px-4 bg-rose-500/15 border border-rose-500/35 rounded-full flex items-center justify-center gap-2 text-rose-300 text-xs font-bold">
                          <ShieldAlert size={17} />
                          <span>CONSOLE LOCKOUT</span>
                        </div>
                        <button
                          type="button"
                          onClick={initGame}
                          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-full text-xs font-sans font-extrabold bg-white hover:bg-zinc-200 text-zinc-950 transition-colors cursor-pointer"
                        >
                          <RefreshCw size={14} />
                          <span>Reboot &amp; Try Again</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
}
