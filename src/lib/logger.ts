import { supabase } from './supabase';

export type LogCategory = 'SYSTEM' | 'VISITOR' | 'FORM' | 'SECURITY';
export type LogLevel = 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
export type LogTimeRange = '7D' | '14D' | '30D' | '90D' | '1Y' | 'ALL';
export type LogDeleteScope = '7D' | '14D' | '30D' | '90D' | 'ALL';
export type LogDeleteMode = 'LAST_DAYS' | 'OLDER_THAN';

export interface LogEntry {
  id?: string;
  category: LogCategory;
  level: LogLevel;
  action: string;
  details?: string;
  page_url?: string;
  user_agent?: string;
  ip_address?: string;
  created_at: string;
}

export interface GetLogsResult {
  logs: LogEntry[];
  source: 'database' | 'local';
  totalCount: number;
}

const LOCAL_STORAGE_KEY = 'portfolio_website_logs';
const SUPABASE_BATCH_SIZE = 1000;
const ERROR_LOG_DEDUPE_MS = 60 * 1000; // 1 minute cooldown for identical ERROR logs
const MAX_ERROR_LOGS_PER_MINUTE = 15; // Circuit breaker against runaway error loops
const IP_CACHE_RETRY_MS = 5 * 60 * 1000;

let cachedClientIP: string | null = null;
let clientIPFailedAt = 0;
let clientIPPromise: Promise<string> | null = null;
const recentErrorLogs = new Map<string, number>();
let errorLogWindowStart = 0;
let errorLogWindowCount = 0;

const isLocalDevelopment = (): boolean => {
  if (import.meta.env.DEV) return true;
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.endsWith('.local')
  );
};

/**
 * Helper to calculate cutoff date for filtering or purging logs
 */
export const getCutoffDate = (range: LogTimeRange): Date | null => {
  if (range === 'ALL') return null;
  const now = new Date();
  if (range === '7D') {
    now.setDate(now.getDate() - 7);
  } else if (range === '14D') {
    now.setDate(now.getDate() - 14);
  } else if (range === '30D') {
    now.setDate(now.getDate() - 30);
  } else if (range === '90D') {
    now.setDate(now.getDate() - 90);
  } else if (range === '1Y') {
    now.setFullYear(now.getFullYear() - 1);
  }
  return now;
};

const SESSION_IP_CACHE_KEY = 'rakha_client_ip_v1';

/**
 * Dynamically fetch real public IP address of the client (cached across session)
 */
export const fetchClientIP = async (): Promise<string> => {
  if (cachedClientIP) return cachedClientIP;
  try {
    if (typeof sessionStorage !== 'undefined') {
      const storedIp = sessionStorage.getItem(SESSION_IP_CACHE_KEY);
      if (storedIp) {
        cachedClientIP = storedIp;
        return storedIp;
      }
    }
  } catch {
    // Ignore sessionStorage privacy restrictions
  }
  if (clientIPFailedAt && Date.now() - clientIPFailedAt < IP_CACHE_RETRY_MS) {
    return '127.0.0.1';
  }
  if (clientIPPromise) return clientIPPromise;

  clientIPPromise = (async () => {
    try {
      const res = await fetch('https://api.ipify.org?format=json');
      if (res.ok) {
        const data = await res.json();
        if (data && data.ip) {
          cachedClientIP = data.ip;
          try {
            if (typeof sessionStorage !== 'undefined') {
              sessionStorage.setItem(SESSION_IP_CACHE_KEY, data.ip as string);
            }
          } catch {
            // Ignore storage errors
          }
          return data.ip as string;
        }
      }
    } catch {
      // Fallback to localhost / client browser
    } finally {
      clientIPPromise = null;
    }
    clientIPFailedAt = Date.now();
    return '127.0.0.1';
  })();

  return clientIPPromise;
};

// Helper to get cached local logs
const getLocalLogs = (): LogEntry[] => {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Error reading local logs:', e);
    return [];
  }
};

// Helper to save local logs (unlimited until browser storage quota is reached)
const saveLocalLogs = (logs: LogEntry[]) => {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(logs));
  } catch {
    // Trim oldest entries only if browser localStorage quota is exceeded
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(logs.slice(0, 500)));
    } catch (e) {
      console.error('Error saving local logs:', e);
    }
  }
};

/**
 * Log a new website or system activity with real client IP & metadata
 */
export const logActivity = async (entry: {
  category: LogCategory;
  level?: LogLevel;
  action: string;
  details?: string;
  page_url?: string;
  ip_address?: string;
}): Promise<LogEntry> => {
  const level = entry.level || 'INFO';
  const pageUrl = entry.page_url || (typeof window !== 'undefined' ? window.location.pathname : '/');

  // Skip recording logs during local development to keep Supabase logs clean
  if (isLocalDevelopment()) {
    return {
      id: 'log_dev_' + Date.now(),
      category: entry.category,
      level,
      action: entry.action,
      details: entry.details,
      page_url: pageUrl,
      created_at: new Date().toISOString(),
    };
  }

  // Deduplicate & rate-limit ERROR logs to prevent database spam loops
  if (level === 'ERROR') {
    const now = Date.now();
    if (now - errorLogWindowStart > 60 * 1000) {
      errorLogWindowStart = now;
      errorLogWindowCount = 0;
    }
    const fingerprint = `${entry.category}:${entry.action.slice(0, 100)}:${pageUrl}`;
    const lastLoggedAt = recentErrorLogs.get(fingerprint);
    if (
      (lastLoggedAt && now - lastLoggedAt < ERROR_LOG_DEDUPE_MS) ||
      errorLogWindowCount >= MAX_ERROR_LOGS_PER_MINUTE
    ) {
      return {
        id: 'log_suppressed_' + now,
        category: entry.category,
        level,
        action: entry.action,
        details: entry.details,
        page_url: pageUrl,
        created_at: new Date(now).toISOString(),
      };
    }
    recentErrorLogs.set(fingerprint, now);
    errorLogWindowCount += 1;
    // Keep map bounded
    if (recentErrorLogs.size > 100) {
      const oldestKey = recentErrorLogs.keys().next().value;
      if (oldestKey) recentErrorLogs.delete(oldestKey);
    }
  }

  const referrer = typeof document !== 'undefined' && document.referrer ? document.referrer : 'Direct';
  const detailStr = entry.details
    ? `${entry.details} | Referrer: ${referrer}`
    : `Referrer: ${referrer}`;

  const clientIP = entry.ip_address || (await fetchClientIP());

  const newLog: LogEntry = {
    id: 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
    category: entry.category,
    level,
    action: entry.action,
    details: detailStr,
    page_url: pageUrl,
    user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown',
    ip_address: clientIP,
    created_at: new Date().toISOString(),
  };

  // Always save to LocalStorage for immediate real-time availability
  const currentLocal = getLocalLogs();
  saveLocalLogs([newLog, ...currentLocal]);

  // Write to Supabase website_logs table without .select().single()
  // (avoids unnecessary PostgREST row serialization & public RLS 42501 SELECT errors)
  try {
    await supabase.from('website_logs').insert([
      {
        category: newLog.category,
        level: newLog.level,
        action: newLog.action,
        details: newLog.details,
        page_url: newLog.page_url,
        user_agent: newLog.user_agent,
        ip_address: newLog.ip_address,
        created_at: newLog.created_at,
      },
    ]);
  } catch {
    // Supabase table insertion notice; fallback to local storage
  }

  return newLog;
};

/**
 * Retrieve ALL real logs without the default 1,000-row Supabase cap using batched pagination.
 */
export const getLogs = async (options?: {
  category?: LogCategory | 'ALL';
  level?: LogLevel | 'ALL';
  timeRange?: LogTimeRange;
  search?: string;
  limit?: number;
}): Promise<GetLogsResult> => {
  let logs: LogEntry[] = [];
  let source: 'database' | 'local' = 'local';
  let totalCount = 0;

  const cutoff = getCutoffDate(options?.timeRange || 'ALL');
  const explicitLimit = options?.limit;

  // Paginate through Supabase website_logs in batches of 1000 so total rows are never capped at 1000
  try {
    const collected: LogEntry[] = [];
    let from = 0;

    while (true) {
      const to = explicitLimit
        ? Math.min(from + SUPABASE_BATCH_SIZE - 1, explicitLimit - 1)
        : from + SUPABASE_BATCH_SIZE - 1;

      let query = supabase
        .from('website_logs')
        .select('*', from === 0 ? { count: 'exact' } : undefined)
        .order('created_at', { ascending: false })
        .range(from, to);

      if (cutoff) {
        query = query.gte('created_at', cutoff.toISOString());
      }

      if (options?.category && options.category !== 'ALL') {
        query = query.eq('category', options.category);
      }

      if (options?.level && options.level !== 'ALL') {
        query = query.eq('level', options.level);
      }

      const { data, error, count } = await query;

      if (error || !data) {
        if (from === 0) {
          logs = getLocalLogs();
          source = 'local';
          totalCount = logs.length;
        } else {
          logs = collected;
        }
        break;
      }

      source = 'database';
      if (from === 0 && typeof count === 'number') {
        totalCount = count;
      }

      collected.push(...data);

      if (explicitLimit && collected.length >= explicitLimit) {
        logs = collected.slice(0, explicitLimit);
        break;
      }

      if (data.length < SUPABASE_BATCH_SIZE) {
        logs = collected;
        break;
      }

      from += SUPABASE_BATCH_SIZE;
    }

    if (source === 'database' && totalCount < logs.length) {
      totalCount = logs.length;
    }
  } catch {
    logs = getLocalLogs();
    source = 'local';
    totalCount = logs.length;
  }

  // Filter in memory for local storage fallback or search query
  let filtered = [...logs];

  if (source === 'local') {
    if (cutoff) {
      filtered = filtered.filter((l) => new Date(l.created_at) >= cutoff);
    }

    if (options?.category && options.category !== 'ALL') {
      filtered = filtered.filter((l) => l.category === options.category);
    }

    if (options?.level && options.level !== 'ALL') {
      filtered = filtered.filter((l) => l.level === options.level);
    }

    totalCount = filtered.length;
  }

  if (options?.search && options.search.trim() !== '') {
    const queryStr = options.search.toLowerCase();
    filtered = filtered.filter(
      (l) =>
        l.action.toLowerCase().includes(queryStr) ||
        (l.details && l.details.toLowerCase().includes(queryStr)) ||
        (l.page_url && l.page_url.toLowerCase().includes(queryStr)) ||
        (l.ip_address && l.ip_address.toLowerCase().includes(queryStr))
    );
    totalCount = filtered.length;
  }

  if (explicitLimit) {
    filtered = filtered.slice(0, explicitLimit);
  }

  return { logs: filtered, source, totalCount };
};

/**
 * Delete a single log entry by ID from both Supabase DB and LocalStorage
 */
export const deleteLogEntry = async (id: string): Promise<void> => {
  const current = getLocalLogs();
  const updated = current.filter((l) => l.id !== id);
  saveLocalLogs(updated);

  try {
    const { error } = await supabase.from('website_logs').delete().eq('id', id);
    if (error) {
      console.error('Error deleting log from Supabase DB:', error);
    }
  } catch (e) {
    console.error('Failed to delete log from Supabase DB:', e);
  }
};

/**
 * Clear all stored logs from both Supabase database and LocalStorage
 */
export const clearLogs = async (): Promise<void> => {
  localStorage.removeItem(LOCAL_STORAGE_KEY);

  try {
    const { error } = await supabase
      .from('website_logs')
      .delete()
      .gte('created_at', '1970-01-01T00:00:00Z');
    if (error) {
      console.warn('First delete attempt failed, trying fallback neq condition:', error);
      await supabase
        .from('website_logs')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000');
    }
  } catch (e) {
    console.warn('Could not clear Supabase website_logs table:', e);
  }
};

/**
 * Delete logs matching a time scope (7D, 14D, 30D, 90D, or ALL) in either LAST_DAYS or OLDER_THAN mode.
 */
export const deleteLogsByScope = async (
  scope: LogDeleteScope,
  mode: LogDeleteMode = 'LAST_DAYS'
): Promise<{ deletedCount: number }> => {
  if (scope === 'ALL') {
    const prevLocalCount = getLocalLogs().length;
    await clearLogs();
    return { deletedCount: prevLocalCount };
  }

  const cutoff = getCutoffDate(scope);
  if (!cutoff) {
    await clearLogs();
    return { deletedCount: 0 };
  }

  const cutoffMs = cutoff.getTime();
  const cutoffIso = cutoff.toISOString();

  // 1. Update LocalStorage immediately
  const currentLocal = getLocalLogs();
  const remainingLocal = currentLocal.filter((entry) => {
    const ts = new Date(entry.created_at).getTime();
    return mode === 'LAST_DAYS' ? ts < cutoffMs : ts >= cutoffMs;
  });
  const localDeleted = Math.max(0, currentLocal.length - remainingLocal.length);
  saveLocalLogs(remainingLocal);

  // 2. Delete matching rows from Supabase website_logs
  try {
    const baseDelete = supabase.from('website_logs').delete({ count: 'exact' });
    const { count, error } =
      mode === 'LAST_DAYS'
        ? await baseDelete.gte('created_at', cutoffIso)
        : await baseDelete.lt('created_at', cutoffIso);

    if (error) {
      throw error;
    }

    return { deletedCount: typeof count === 'number' ? count : localDeleted };
  } catch (e) {
    console.error('Failed to purge scoped logs from Supabase DB:', e);
    throw e;
  }
};

/**
 * Get aggregate statistics of logs
 */
export const getLogStats = (logs: LogEntry[]) => {
  const total = logs.length;
  const systemCount = logs.filter((l) => l.category === 'SYSTEM').length;
  const visitorCount = logs.filter((l) => l.category === 'VISITOR').length;
  const formCount = logs.filter((l) => l.category === 'FORM').length;
  const securityCount = logs.filter((l) => l.category === 'SECURITY').length;
  const errorCount = logs.filter((l) => l.level === 'ERROR' || l.level === 'WARNING').length;

  return {
    total,
    systemCount,
    visitorCount,
    formCount,
    securityCount,
    errorCount,
  };
};
