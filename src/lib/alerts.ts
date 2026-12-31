import { EMAILJS_CONFIG } from './emailjs';
import { fetchClientIP, logActivity } from './logger';

const FAILED_LOGIN_STORAGE_KEY = 'admin_failed_login_tracker';
const FAILED_PIN_STORAGE_KEY = 'admin_failed_pin_tracker';
const FAILED_LOGIN_WINDOW_MS = 30 * 60 * 1000; // 30 minutes
const ALERT_THROTTLE_PREFIX = 'portfolio_alert_throttle_';
const ALERT_HOURLY_STORAGE_KEY = 'portfolio_alert_hourly_count';
const ERROR_ALERT_COOLDOWN_MS = 10 * 60 * 1000; // 10 minutes per unique error
const MAX_ERROR_ALERTS_PER_HOUR = 6;

export type AlertSeverity = 'CRITICAL' | 'HIGH' | 'WARNING';

interface FailedLoginTracker {
  count: number;
  firstAttemptAt: number;
  lastAttemptAt: number;
  lastEmail?: string;
  lockedUntil?: number;
}

export interface AdminPinStatus {
  failedCount: number;
  lockSecondsLeft: number;
}

const PIN_TRACKER_WINDOW_MS = 24 * 60 * 60 * 1000; // Persist failed PIN counter & lockdown for 24h unless unlocked

export function getAdminPinStatus(): AdminPinStatus {
  const raw = getSafeStorage(FAILED_PIN_STORAGE_KEY);
  if (!raw) return { failedCount: 0, lockSecondsLeft: 0 };
  try {
    const parsed: FailedLoginTracker = JSON.parse(raw);
    const now = Date.now();
    if (
      (parsed.lockedUntil && now >= parsed.lockedUntil) ||
      now - parsed.lastAttemptAt > PIN_TRACKER_WINDOW_MS
    ) {
      removeSafeStorage(FAILED_PIN_STORAGE_KEY);
      return { failedCount: 0, lockSecondsLeft: 0 };
    }
    const remainingMs = parsed.lockedUntil ? parsed.lockedUntil - now : 0;
    const lockSecondsLeft = remainingMs > 0 ? Math.ceil(remainingMs / 1000) : 0;
    return {
      failedCount: Math.max(0, parsed.count || 0),
      lockSecondsLeft,
    };
  } catch {
    return { failedCount: 0, lockSecondsLeft: 0 };
  }
}

interface HourlyAlertTracker {
  windowStart: number;
  count: number;
}

let monitoringInitialized = false;

function formatWibTime(date = new Date()): string {
  try {
    return date.toLocaleString('id-ID', {
      timeZone: 'Asia/Jakarta',
      dateStyle: 'full',
      timeStyle: 'medium',
    }) + ' WIB';
  } catch {
    return date.toISOString();
  }
}

function getSafeStorage(key: string): string | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function setSafeStorage(key: string, value: string): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage quota/privacy mode errors
  }
}

function removeSafeStorage(key: string): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage errors
  }
}

function isThrottled(fingerprint: string, cooldownMs: number): boolean {
  const key = ALERT_THROTTLE_PREFIX + fingerprint;
  const raw = getSafeStorage(key);
  if (!raw) return false;
  const lastSent = parseInt(raw, 10);
  return !Number.isNaN(lastSent) && Date.now() - lastSent < cooldownMs;
}

function markThrottle(fingerprint: string): void {
  setSafeStorage(ALERT_THROTTLE_PREFIX + fingerprint, String(Date.now()));
}

function canSendHourlyErrorAlert(): boolean {
  const now = Date.now();
  const raw = getSafeStorage(ALERT_HOURLY_STORAGE_KEY);
  if (!raw) {
    setSafeStorage(ALERT_HOURLY_STORAGE_KEY, JSON.stringify({ windowStart: now, count: 1 }));
    return true;
  }
  try {
    const parsed: HourlyAlertTracker = JSON.parse(raw);
    if (now - parsed.windowStart > 60 * 60 * 1000) {
      setSafeStorage(ALERT_HOURLY_STORAGE_KEY, JSON.stringify({ windowStart: now, count: 1 }));
      return true;
    }
    if (parsed.count >= MAX_ERROR_ALERTS_PER_HOUR) {
      return false;
    }
    setSafeStorage(
      ALERT_HOURLY_STORAGE_KEY,
      JSON.stringify({ windowStart: parsed.windowStart, count: parsed.count + 1 })
    );
    return true;
  } catch {
    setSafeStorage(ALERT_HOURLY_STORAGE_KEY, JSON.stringify({ windowStart: now, count: 1 }));
    return true;
  }
}

/**
 * Send automated alert email via configured EmailJS service to site owner.
 */
export async function sendAlertEmail(params: {
  subject: string;
  severity: AlertSeverity;
  headline: string;
  summary: string;
  fingerprint: string;
  cooldownMs?: number;
  bypassHourlyCap?: boolean;
}): Promise<boolean> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return false;
  }

  const cooldown = params.cooldownMs ?? ERROR_ALERT_COOLDOWN_MS;
  if (isThrottled(params.fingerprint, cooldown)) {
    return false;
  }

  if (!params.bypassHourlyCap && !canSendHourlyErrorAlert()) {
    return false;
  }

  markThrottle(params.fingerprint);

  const clientIP = await fetchClientIP().catch(() => 'Unknown');
  const pageUrl = typeof window !== 'undefined' ? window.location.href : 'Unknown';
  const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown';
  const timestamp = formatWibTime();

  const body = [
    `[${params.severity}] ${params.headline}`,
    '',
    params.summary,
    '',
    '--- Detail Sistem ---',
    `Waktu      : ${timestamp}`,
    `Halaman    : ${pageUrl}`,
    `IP Client  : ${clientIP}`,
    `User Agent : ${userAgent}`,
  ].join('\n');

  try {
    const { default: emailjs } = await import('@emailjs/browser');
    await emailjs.send(
      EMAILJS_CONFIG.serviceId,
      EMAILJS_CONFIG.alertTemplateId || EMAILJS_CONFIG.templateId,
      {
        from_name: 'Portfolio Watchdog System',
        to_name: 'Muhammad Rakha Syamputra',
        user_name: 'Portfolio Security & Monitor',
        name: 'Portfolio Watchdog System',
        from_email: 'noreply@mrakha.my.id',
        user_email: 'noreply@mrakha.my.id',
        email: 'noreply@mrakha.my.id',
        reply_to: 'muhammadrakhasyamputra@gmail.com',
        subject: params.subject,
        message: body,
      },
      {
        publicKey: EMAILJS_CONFIG.publicKey,
      }
    );
    return true;
  } catch (mailError) {
    console.error('Failed to send watchdog alert email:', mailError);
    return false;
  }
}

/**
 * Tracks admin login attempts and dispatches a security alert email when
 * 3 consecutive failed attempts occur (and every 3 failed attempts thereafter).
 */
export async function recordAdminLoginAttempt(
  success: boolean,
  email: string,
  reason?: string
): Promise<{ failedCount: number; alertTriggered: boolean }> {
  if (success) {
    removeSafeStorage(FAILED_LOGIN_STORAGE_KEY);
    return { failedCount: 0, alertTriggered: false };
  }

  const now = Date.now();
  let tracker: FailedLoginTracker = {
    count: 0,
    firstAttemptAt: now,
    lastAttemptAt: now,
  };

  const raw = getSafeStorage(FAILED_LOGIN_STORAGE_KEY);
  if (raw) {
    try {
      const parsed: FailedLoginTracker = JSON.parse(raw);
      if (now - parsed.firstAttemptAt <= FAILED_LOGIN_WINDOW_MS) {
        tracker = parsed;
      }
    } catch {
      // Reset malformed tracker
    }
  }

  tracker.count += 1;
  tracker.lastAttemptAt = now;
  tracker.lastEmail = email;
  setSafeStorage(FAILED_LOGIN_STORAGE_KEY, JSON.stringify(tracker));

  const shouldAlert = tracker.count >= 3 && tracker.count % 3 === 0;
  if (!shouldAlert) {
    return { failedCount: tracker.count, alertTriggered: false };
  }

  const alertSent = await sendAlertEmail({
    subject: `[SECURITY ALERT] ${tracker.count}x Percobaan Gagal Login Admin`,
    severity: 'HIGH',
    headline: `Terdeteksi ${tracker.count}x Percobaan Login Admin Gagal`,
    summary: [
      `Email dicoba   : ${email || '(kosong)'}`,
      `Jumlah gagal   : ${tracker.count} kali dalam 30 menit terakhir`,
      `Alasan ditolak : ${reason || 'Password/Kredensial salah'}`,
    ].join('\n'),
    fingerprint: `admin_failed_login_${tracker.count}`,
    cooldownMs: 2 * 60 * 1000,
    bypassHourlyCap: true,
  });

  void logActivity({
    category: 'SECURITY',
    level: 'ERROR',
    action: `Security Alert: ${tracker.count}x Gagal Login Admin`,
    details: `Email: ${email} | Email alert terkirim: ${alertSent ? 'Ya' : 'Tidak'} | Alasan: ${reason || 'Kredensial salah'}`,
    page_url: typeof window !== 'undefined' ? window.location.pathname : '/',
  });

  return { failedCount: tracker.count, alertTriggered: alertSent };
}

/**
 * Tracks wrong admin gate PIN attempts and triggers a security email + log alert
 * on every 3rd failed PIN attempt.
 */
export async function recordAdminPinAttempt(
  success: boolean
): Promise<{ failedCount: number; alertTriggered: boolean; lockSecondsLeft: number }> {
  if (success) {
    removeSafeStorage(FAILED_PIN_STORAGE_KEY);
    return { failedCount: 0, alertTriggered: false, lockSecondsLeft: 0 };
  }

  const now = Date.now();
  let tracker: FailedLoginTracker = {
    count: 0,
    firstAttemptAt: now,
    lastAttemptAt: now,
  };

  const raw = getSafeStorage(FAILED_PIN_STORAGE_KEY);
  if (raw) {
    try {
      const parsed: FailedLoginTracker = JSON.parse(raw);
      if (now - parsed.lastAttemptAt <= PIN_TRACKER_WINDOW_MS) {
        tracker = parsed;
      }
    } catch {
      // Reset malformed tracker
    }
  }

  tracker.count += 1;
  tracker.lastAttemptAt = now;

  const isLockMilestone = tracker.count >= 3;
  let lockSecondsLeft = 0;

  if (isLockMilestone) {
    // 24-hour lockdown on 3rd failed PIN attempt
    const lockDurationSec = 24 * 60 * 60;
    tracker.lockedUntil = now + lockDurationSec * 1000;
    lockSecondsLeft = lockDurationSec;
  }

  setSafeStorage(FAILED_PIN_STORAGE_KEY, JSON.stringify(tracker));

  if (!isLockMilestone) {
    return { failedCount: tracker.count, alertTriggered: false, lockSecondsLeft: 0 };
  }

  const alertSent = await sendAlertEmail({
    subject: `[SECURITY ALERT] ${tracker.count}x Salah Input PIN Gerbang Admin`,
    severity: 'HIGH',
    headline: `Ada Orang Iseng Salah Input PIN Gerbang Admin ${tracker.count}x`,
    summary: [
      `Jumlah percobaan salah : ${tracker.count} kali`,
      `Status gerbang         : AUTO LOCKDOWN 24 jam & terekam kamera CCTV gate`,
    ].join('\n'),
    fingerprint: `admin_failed_pin_${tracker.count}`,
    cooldownMs: 60 * 1000,
    bypassHourlyCap: true,
  });

  void logActivity({
    category: 'SECURITY',
    level: 'ERROR',
    action: `Security Alert: ${tracker.count}x Salah PIN Admin (Locked 24h)`,
    details: `Percobaan menebak PIN gerbang admin gagal ${tracker.count}x | Alert email: ${alertSent ? 'Terkirim' : 'Gagal/Throttle'}`,
    page_url: typeof window !== 'undefined' ? window.location.pathname : '/',
  });

  return { failedCount: tracker.count, alertTriggered: alertSent, lockSecondsLeft };
}

function extractErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message || err.name;
  if (typeof err === 'string') return err;
  if (err && typeof err === 'object') {
    const obj = err as { message?: unknown; error_description?: unknown; status?: unknown };
    if (typeof obj.message === 'string') return obj.message;
    if (typeof obj.error_description === 'string') return obj.error_description;
  }
  return 'Unknown runtime/service error';
}

let isHandlingGlobalError = false;
let globalErrorLogCount = 0;
const MAX_GLOBAL_ERROR_LOGS_PER_SESSION = 10;
const GLOBAL_ERROR_DEDUPE_MS = 5 * 60 * 1000; // 5 minutes per unique error
const recentGlobalErrors = new Map<string, number>();

function isIgnorableNoise(message: string, source = ''): boolean {
  const lower = message.toLowerCase();
  const srcLower = source.toLowerCase();
  return (
    !lower ||
    lower === 'script error.' ||
    lower === 'script error' ||
    lower.includes('resizeobserver loop') ||
    lower.includes('aborterror') ||
    lower.includes('the user aborted a request') ||
    lower.includes('loading chunk') ||
    lower.includes('failed to fetch dynamically imported module') ||
    lower.includes('non-error promise rejection') ||
    lower.includes('networkerror when attempting to fetch resource') ||
    lower.includes('load failed') ||
    lower.includes('ipify') ||
    lower.includes('google-analytics') ||
    lower.includes('googletagmanager') ||
    srcLower.startsWith('chrome-extension://') ||
    srcLower.startsWith('moz-extension://') ||
    srcLower.startsWith('safari-extension://') ||
    srcLower.includes('extension://')
  );
}

function shouldLogGlobalError(fingerprint: string): boolean {
  if (globalErrorLogCount >= MAX_GLOBAL_ERROR_LOGS_PER_SESSION) return false;
  const now = Date.now();
  const lastAt = recentGlobalErrors.get(fingerprint);
  if (lastAt && now - lastAt < GLOBAL_ERROR_DEDUPE_MS) {
    return false;
  }
  recentGlobalErrors.set(fingerprint, now);
  globalErrorLogCount += 1;
  return true;
}

/**
 * Error email alerts are intentionally disabled to prevent email spam.
 * Security alerts (3x failed login / 3x wrong admin PIN) remain active.
 */
export async function reportWebsiteError(
  _source: string,
  _error: unknown,
  _extra?: string
): Promise<boolean> {
  return false;
}

/**
 * Registers global browser error and unhandled promise rejection listeners once.
 * Strictly deduplicated, noise-filtered, recursion-guarded, and capped per session
 * to prevent runaway ERROR log floods in Supabase website_logs.
 */
export function initGlobalErrorMonitoring(): void {
  if (typeof window === 'undefined' || monitoringInitialized) return;
  monitoringInitialized = true;

  window.addEventListener('error', (event) => {
    if (isHandlingGlobalError) return;
    const filename = event.filename || '';
    const msg = event.message || extractErrorMessage(event.error);
    if (isIgnorableNoise(msg, filename)) return;

    const fingerprint = `win:${msg.slice(0, 120)}:${filename}`;
    if (!shouldLogGlobalError(fingerprint)) return;

    isHandlingGlobalError = true;
    try {
      void logActivity({
        category: 'SYSTEM',
        level: 'ERROR',
        action: `Uncaught JS Error: ${msg.slice(0, 120)}`,
        details: `${filename || 'unknown'}:${event.lineno || 0}:${event.colno || 0}`,
        page_url: window.location.pathname,
      }).catch(() => {});
    } finally {
      isHandlingGlobalError = false;
    }
  });

  window.addEventListener('unhandledrejection', (event) => {
    if (isHandlingGlobalError) return;
    const msg = extractErrorMessage(event.reason);
    const stack =
      event.reason instanceof Error && event.reason.stack ? event.reason.stack : '';
    if (isIgnorableNoise(msg, stack)) return;

    const fingerprint = `rej:${msg.slice(0, 120)}`;
    if (!shouldLogGlobalError(fingerprint)) return;

    isHandlingGlobalError = true;
    try {
      void logActivity({
        category: 'SYSTEM',
        level: 'ERROR',
        action: `Unhandled Promise Rejection: ${msg.slice(0, 120)}`,
        details: msg.slice(0, 400),
        page_url: window.location.pathname,
      }).catch(() => {});
    } finally {
      isHandlingGlobalError = false;
    }
  });
}
