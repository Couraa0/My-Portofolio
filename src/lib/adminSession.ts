export const ADMIN_PIN_SESSION_KEY = 'admin_pin_verified';
export const ADMIN_EMAIL_TRUST_KEY = 'admin_email_trusted_until';
export const ADMIN_AUTHENTICATED_KEY = 'admin_authenticated';
export const ADMIN_EMAIL_KEY = 'admin_email';

/** 3 hari (72 jam) sebelum admin diminta verifikasi email & password kembali. */
export const ADMIN_EMAIL_TRUST_DURATION_MS = 3 * 24 * 60 * 60 * 1000;

interface StoredEmailTrust {
  email: string;
  trustedAt: number;
  expiresAt: number;
}

export interface AdminEmailTrustStatus {
  valid: boolean;
  email: string;
  trustedAt: number;
  expiresAt: number;
  remainingMs: number;
}

function readLocal(key: string): string | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function writeLocal(key: string, value: string): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage quota/privacy errors
  }
}

function removeLocal(key: string): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage errors
  }
}

function readSession(key: string): string | null {
  try {
    return typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function writeSession(key: string, value: string): void {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage errors
  }
}

function removeSession(key: string): void {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(key);
    }
  } catch {
    // Ignore storage errors
  }
}

export function markAdminEmailTrusted(email: string, now = Date.now()): AdminEmailTrustStatus {
  const cleanEmail = (email || '').trim();
  const payload: StoredEmailTrust = {
    email: cleanEmail,
    trustedAt: now,
    expiresAt: now + ADMIN_EMAIL_TRUST_DURATION_MS,
  };
  writeLocal(ADMIN_EMAIL_TRUST_KEY, JSON.stringify(payload));
  writeLocal(ADMIN_AUTHENTICATED_KEY, 'true');
  if (cleanEmail) {
    writeLocal(ADMIN_EMAIL_KEY, cleanEmail);
  }
  return {
    valid: true,
    email: cleanEmail,
    trustedAt: payload.trustedAt,
    expiresAt: payload.expiresAt,
    remainingMs: ADMIN_EMAIL_TRUST_DURATION_MS,
  };
}

export function getAdminEmailTrust(now = Date.now()): AdminEmailTrustStatus {
  const empty: AdminEmailTrustStatus = {
    valid: false,
    email: '',
    trustedAt: 0,
    expiresAt: 0,
    remainingMs: 0,
  };

  const raw = readLocal(ADMIN_EMAIL_TRUST_KEY);
  if (!raw) return empty;

  try {
    const parsed = JSON.parse(raw) as Partial<StoredEmailTrust>;
    const expiresAt = typeof parsed.expiresAt === 'number' ? parsed.expiresAt : 0;
    const trustedAt = typeof parsed.trustedAt === 'number' ? parsed.trustedAt : 0;
    const email = typeof parsed.email === 'string' ? parsed.email : '';

    if (!expiresAt || now >= expiresAt || trustedAt > now + 60_000) {
      clearAdminEmailTrust();
      return empty;
    }

    return {
      valid: true,
      email: email || readLocal(ADMIN_EMAIL_KEY) || '',
      trustedAt,
      expiresAt,
      remainingMs: expiresAt - now,
    };
  } catch {
    clearAdminEmailTrust();
    return empty;
  }
}

export function clearAdminEmailTrust(): void {
  removeLocal(ADMIN_EMAIL_TRUST_KEY);
  removeLocal(ADMIN_AUTHENTICATED_KEY);
  removeLocal(ADMIN_EMAIL_KEY);
}

export function isAdminPinVerifiedInSession(): boolean {
  return readSession(ADMIN_PIN_SESSION_KEY) === 'true';
}

export function markAdminPinVerifiedInSession(): void {
  writeSession(ADMIN_PIN_SESSION_KEY, 'true');
}

export function clearAdminPinSession(): void {
  removeSession(ADMIN_PIN_SESSION_KEY);
}

export function formatRemainingTrust(remainingMs: number): string {
  if (remainingMs <= 0) return 'Kedaluwarsa';
  const totalMinutes = Math.max(1, Math.ceil(remainingMs / 60_000));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return hours > 0 ? `${days} hari ${hours} jam` : `${days} hari`;
  }
  if (hours > 0) {
    return minutes > 0 ? `${hours} jam ${minutes} mnt` : `${hours} jam`;
  }
  return `${minutes} menit`;
}
