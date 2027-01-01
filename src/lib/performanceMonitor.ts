import { supabase, SUPABASE_FREE_DB_LIMIT_BYTES, SUPABASE_FREE_STORAGE_LIMIT_BYTES, getSupabaseUsage, type SupabaseUsageSummary } from './supabase';

// ===================== CLOUDFLARE COLO DIRECTORY =====================

export const CF_COLO_LOCATIONS: Record<string, string> = {
  CGK: 'Jakarta, Indonesia',
  SUB: 'Surabaya, Indonesia',
  DPS: 'Denpasar, Indonesia',
  JOG: 'Yogyakarta, Indonesia',
  MES: 'Medan, Indonesia',
  SIN: 'Singapore, SG',
  KUL: 'Kuala Lumpur, Malaysia',
  BKK: 'Bangkok, Thailand',
  MNL: 'Manila, Philippines',
  SGN: 'Ho Chi Minh City, Vietnam',
  HKG: 'Hong Kong, HK',
  TPE: 'Taipei, Taiwan',
  NRT: 'Tokyo, Japan',
  KIX: 'Osaka, Japan',
  ICN: 'Seoul, South Korea',
  SYD: 'Sydney, Australia',
  MEL: 'Melbourne, Australia',
  BOM: 'Mumbai, India',
  LAX: 'Los Angeles, US',
  SJC: 'San Jose, US',
  SEA: 'Seattle, US',
  IAD: 'Ashburn, US',
  EWR: 'Newark, US',
  LHR: 'London, UK',
  FRA: 'Frankfurt, Germany',
  AMS: 'Amsterdam, Netherlands',
  CDG: 'Paris, France',
};

export function resolveColoCity(colo?: string | null): string {
  if (!colo) return 'Local / Direct';
  const upper = colo.trim().toUpperCase();
  if (upper === 'LOCAL' || upper === 'DEV') return 'Local Dev Environment';
  return CF_COLO_LOCATIONS[upper] ? `${upper} — ${CF_COLO_LOCATIONS[upper]}` : `${upper} — Cloudflare Edge`;
}

// ===================== TYPES =====================

export interface CloudflareTraceInfo {
  reachable: boolean;
  source: 'same-origin' | 'remote-zone' | 'doh-fallback';
  colo: string;
  coloLocation: string;
  httpVersion: string;
  tlsVersion: string;
  clientIp: string;
  country: string;
  warp: string;
  cfRay: string | null;
  cacheStatus: string | null;
  edgeRttMs: number;
  measuredAt: string;
}

export interface CloudflareDomainProbe {
  domain: string;
  label: string;
  url: string;
  dnsResolved: boolean;
  dnsLatencyMs: number;
  edgeHttpLatencyMs: number | null;
  proxiedByCloudflare: boolean;
  ipAddresses: string[];
  ttl: number | null;
  status: 'online' | 'degraded' | 'unreachable';
}

export interface CloudflareZoneApiMetrics {
  configured: boolean;
  periodLabel: string;
  totalRequests: number;
  cachedRequests: number;
  cacheHitRatioPct: number;
  totalBandwidthBytes: number;
  cachedBandwidthBytes: number;
  threatsBlocked: number;
  uniqueVisitors: number;
  errorMessage?: string;
}

export interface BrowserAssetBreakdown {
  type: 'JS' | 'CSS' | 'Image' | 'Font' | 'API/Other';
  count: number;
  transferBytes: number;
  decodedBytes: number;
  cachedCount: number;
  avgDurationMs: number;
}

export interface BrowserPerformanceSnapshot {
  score: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  ttfbMs: number;
  fcpMs: number;
  lcpMs: number;
  domInteractiveMs: number;
  domLoadMs: number;
  cls: number;
  protocol: string;
  totalResources: number;
  totalTransferBytes: number;
  totalDecodedBytes: number;
  cachedResources: number;
  cacheSavingsPct: number;
  assetBreakdown: BrowserAssetBreakdown[];
}

export interface TablePerformanceProfile {
  table: string;
  rows: number;
  bytes: number;
  avgRowBytes: number;
  latencyMs: number;
  status: 'fast' | 'moderate' | 'slow' | 'missing';
}

export interface SupabasePerformanceReport {
  overallStatus: 'healthy' | 'degraded' | 'down';
  restPingMs: number;
  authPingMs: number;
  storagePingMs: number;
  avgTableQueryMs: number;
  slowestTable: TablePerformanceProfile | null;
  tables: TablePerformanceProfile[];
  usage: SupabaseUsageSummary | null;
  measuredAt: string;
}

export interface BenchmarkHistoryPoint {
  time: string;
  timestamp: number;
  cfEdgeMs: number;
  dbRestMs: number;
  storageMs: number;
  score: number;
}

export interface PerformanceLogRecord {
  id?: string;
  path: string;
  ttfb_ms: number;
  fcp_ms: number;
  lcp_ms: number;
  dom_load_ms: number;
  cls: number;
  score: number;
  cf_colo?: string | null;
  protocol?: string | null;
  device_type?: string | null;
  connection_type?: string | null;
  created_at?: string;
}

export interface RumAnalyticsSummary {
  tableMissing: boolean;
  totalSamples: number;
  avgScore: number;
  p50TtfbMs: number;
  p95TtfbMs: number;
  p50FcpMs: number;
  p95FcpMs: number;
  p50LcpMs: number;
  p95LcpMs: number;
  avgCls: number;
  coloDistribution: { colo: string; location: string; count: number; pct: number; avgTtfbMs: number }[];
  routeBreakdown: { path: string; count: number; avgLcpMs: number; avgTtfbMs: number; avgScore: number }[];
  recentSamples: PerformanceLogRecord[];
}

// ===================== SQL SCHEMA FOR SUPABASE RUM TABLE =====================

export const PERFORMANCE_LOGS_SQL = `CREATE TABLE IF NOT EXISTS public.performance_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  path TEXT NOT NULL DEFAULT '/',
  ttfb_ms INTEGER NOT NULL DEFAULT 0,
  fcp_ms INTEGER NOT NULL DEFAULT 0,
  lcp_ms INTEGER NOT NULL DEFAULT 0,
  dom_load_ms INTEGER NOT NULL DEFAULT 0,
  cls NUMERIC(6,4) NOT NULL DEFAULT 0,
  score INTEGER NOT NULL DEFAULT 100,
  cf_colo TEXT,
  protocol TEXT,
  device_type TEXT,
  connection_type TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_performance_logs_created_at
  ON public.performance_logs (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_performance_logs_path
  ON public.performance_logs (path);

ALTER TABLE public.performance_logs ENABLE ROW LEVEL SECURITY;

-- Pengunjung publik boleh mengirim sampel Web Vitals secara anonim
CREATE POLICY "Public insert performance logs"
  ON public.performance_logs FOR INSERT
  WITH CHECK (true);

-- Hanya Admin (authenticated) yang bisa membaca & menghapus data telemetri performa
CREATE POLICY "Auth select performance logs"
  ON public.performance_logs FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Auth delete performance logs"
  ON public.performance_logs FOR DELETE TO authenticated
  USING (true);`;

// ===================== SCORING & PERCENTILE HELPERS =====================

export function computeWebVitalsScore(metrics: {
  ttfbMs: number;
  fcpMs: number;
  lcpMs: number;
  domLoadMs: number;
  cls: number;
}): { score: number; rating: 'good' | 'needs-improvement' | 'poor' } {
  const scoreMetric = (val: number, good: number, poor: number): number => {
    if (!Number.isFinite(val) || val <= 0) return 96;
    if (val <= good) return 100 - Math.round((val / Math.max(1, good)) * 10);
    if (val >= poor) return Math.max(25, 50 - Math.round(((val - poor) / Math.max(1, poor)) * 25));
    const ratio = (val - good) / Math.max(1, poor - good);
    return Math.round(90 - ratio * 40);
  };

  const ttfbScore = scoreMetric(metrics.ttfbMs, 250, 1000);
  const fcpScore = scoreMetric(metrics.fcpMs, 1200, 3000);
  const lcpScore = scoreMetric(metrics.lcpMs || metrics.fcpMs, 2200, 4000);
  const loadScore = scoreMetric(metrics.domLoadMs, 2000, 5000);
  const clsScore =
    metrics.cls <= 0.1
      ? 100
      : metrics.cls >= 0.25
        ? 45
        : Math.round(90 - ((metrics.cls - 0.1) / 0.15) * 40);

  const weighted = Math.round(
    ttfbScore * 0.22 +
      fcpScore * 0.23 +
      lcpScore * 0.3 +
      loadScore * 0.1 +
      clsScore * 0.15
  );

  const clamped = Math.max(1, Math.min(100, weighted));
  const rating = clamped >= 88 ? 'good' : clamped >= 65 ? 'needs-improvement' : 'poor';
  return { score: clamped, rating };
}

export function computePercentile(values: number[], percentile: number): number {
  if (!values.length) return 0;
  const sorted = [...values].filter((n) => Number.isFinite(n) && n >= 0).sort((a, b) => a - b);
  if (!sorted.length) return 0;
  const idx = Math.min(
    sorted.length - 1,
    Math.max(0, Math.ceil((percentile / 100) * sorted.length) - 1)
  );
  return Math.round(sorted[idx]);
}

export function parseCloudflareTraceText(text: string): Record<string, string> {
  const map: Record<string, string> = {};
  if (!text || text.includes('<!doctype') || text.includes('<html')) {
    return map;
  }
  for (const rawLine of text.split('\n')) {
    const line = rawLine.trim();
    const eqIdx = line.indexOf('=');
    if (eqIdx > 0) {
      const k = line.slice(0, eqIdx).trim();
      const v = line.slice(eqIdx + 1).trim();
      if (k && v) map[k] = v;
    }
  }
  return map;
}

/**
 * Checks whether an IPv4 address belongs to known Cloudflare Anycast proxy ranges.
 */
export function isCloudflareProxyIp(ip: string): boolean {
  const prefixes = [
    '104.16.',
    '104.17.',
    '104.18.',
    '104.19.',
    '104.20.',
    '104.21.',
    '104.22.',
    '104.24.',
    '104.25.',
    '104.26.',
    '104.27.',
    '172.64.',
    '172.65.',
    '172.66.',
    '172.67.',
    '172.68.',
    '172.69.',
    '172.70.',
    '172.71.',
    '162.159.',
    '188.114.',
    '198.41.',
  ];
  return prefixes.some((p) => ip.startsWith(p));
}

// ===================== 1. CLOUDFLARE EDGE TRACE & DOH PROBES =====================

const ECOSYSTEM_DOMAINS = [
  { domain: 'mrakha.my.id', label: 'Web Utama Portofolio', url: 'https://mrakha.my.id' },
  { domain: 'bio.mrakha.my.id', label: 'Bio Link Hub', url: 'https://bio.mrakha.my.id' },
  { domain: 'finance.mrakha.my.id', label: 'Finance Web App', url: 'https://finance.mrakha.my.id' },
] as const;

export async function probeCloudflareTrace(): Promise<CloudflareTraceInfo> {
  const measuredAt = new Date().toISOString();

  // 1. Try same-origin /cdn-cgi/trace first (works natively on mrakha.my.id Cloudflare Edge)
  try {
    const t0 = performance.now();
    const res = await fetch(`/cdn-cgi/trace?_t=${Date.now()}`, { cache: 'no-store' });
    const rtt = Math.max(1, Math.round(performance.now() - t0));
    if (res.ok) {
      const text = await res.text();
      const parsed = parseCloudflareTraceText(text);
      if (parsed.colo) {
        return {
          reachable: true,
          source: 'same-origin',
          colo: parsed.colo,
          coloLocation: resolveColoCity(parsed.colo),
          httpVersion: parsed.http || 'http/2',
          tlsVersion: parsed.tls || 'TLSv1.3',
          clientIp: parsed.ip || 'Detected',
          country: parsed.loc || 'ID',
          warp: parsed.warp || 'off',
          cfRay: res.headers.get('cf-ray'),
          cacheStatus: res.headers.get('cf-cache-status'),
          edgeRttMs: rtt,
          measuredAt,
        };
      }
    }
  } catch {
    // Continue to remote Cloudflare probe
  }

  // 2. Fallback when running on localhost dev: probe Cloudflare DNS-over-HTTPS edge RTT
  try {
    const t0 = performance.now();
    const res = await fetch(
      'https://cloudflare-dns.com/dns-query?name=mrakha.my.id&type=A',
      {
        headers: { accept: 'application/dns-json' },
        cache: 'no-store',
      }
    );
    const rtt = Math.max(1, Math.round(performance.now() - t0));
    const cfRay = res.headers.get('cf-ray');
    // cf-ray format is "<ray_id>-<COLO>", e.g. "8fa123456789abcd-CGK"
    const rayColo = cfRay && cfRay.includes('-') ? cfRay.split('-').pop() || '' : '';
    const colo = rayColo || 'EDGE';

    return {
      reachable: res.ok,
      source: 'doh-fallback',
      colo,
      coloLocation: rayColo ? resolveColoCity(rayColo) : 'Cloudflare 1.1.1.1 Anycast Edge',
      httpVersion: 'HTTP/2 · DoH',
      tlsVersion: 'TLSv1.3',
      clientIp: 'Local Dev Client',
      country: 'ID',
      warp: 'off',
      cfRay,
      cacheStatus: 'DYNAMIC',
      edgeRttMs: rtt,
      measuredAt,
    };
  } catch {
    return {
      reachable: false,
      source: 'doh-fallback',
      colo: 'OFFLINE',
      coloLocation: 'Tidak Terhubung',
      httpVersion: '-',
      tlsVersion: '-',
      clientIp: '-',
      country: '-',
      warp: 'off',
      cfRay: null,
      cacheStatus: null,
      edgeRttMs: 0,
      measuredAt,
    };
  }
}

interface DohJsonResponse {
  Status?: number;
  Answer?: Array<{ name: string; type: number; TTL: number; data: string }>;
}

export async function probeCloudflareDomains(): Promise<CloudflareDomainProbe[]> {
  return Promise.all(
    ECOSYSTEM_DOMAINS.map(async (item): Promise<CloudflareDomainProbe> => {
      let dnsResolved = false;
      let dnsLatencyMs = 0;
      let ipAddresses: string[] = [];
      let ttl: number | null = null;

      try {
        const t0 = performance.now();
        const dnsRes = await fetch(
          `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(item.domain)}&type=A`,
          {
            headers: { accept: 'application/dns-json' },
            cache: 'no-store',
          }
        );
        dnsLatencyMs = Math.max(1, Math.round(performance.now() - t0));
        if (dnsRes.ok) {
          const json = (await dnsRes.json()) as DohJsonResponse;
          const answers = (json.Answer || []).filter((a) => a.type === 1);
          ipAddresses = answers.map((a) => a.data);
          ttl = answers[0]?.TTL ?? null;
          dnsResolved = json.Status === 0 && ipAddresses.length > 0;
        }
      } catch {
        dnsResolved = false;
      }

      let edgeHttpLatencyMs: number | null = null;
      try {
        const t1 = performance.now();
        await fetch(`${item.url}/favicon.ico?_ping=${Date.now()}`, {
          method: 'GET',
          mode: 'no-cors',
          cache: 'no-store',
        });
        edgeHttpLatencyMs = Math.max(1, Math.round(performance.now() - t1));
      } catch {
        edgeHttpLatencyMs = null;
      }

      const proxiedByCloudflare = ipAddresses.some(isCloudflareProxyIp);
      const status: CloudflareDomainProbe['status'] =
        dnsResolved && edgeHttpLatencyMs !== null
          ? edgeHttpLatencyMs > 1200
            ? 'degraded'
            : 'online'
          : dnsResolved
            ? 'degraded'
            : 'unreachable';

      return {
        domain: item.domain,
        label: item.label,
        url: item.url,
        dnsResolved,
        dnsLatencyMs,
        edgeHttpLatencyMs,
        proxiedByCloudflare,
        ipAddresses,
        ttl,
        status,
      };
    })
  );
}

const CF_PROXY_STORAGE_KEY = 'admin_cf_analytics_endpoint';

export function getCloudflareProxyEndpoint(): string {
  try {
    return localStorage.getItem(CF_PROXY_STORAGE_KEY) || '/api/cloudflare-metrics';
  } catch {
    return '/api/cloudflare-metrics';
  }
}

export function setCloudflareProxyEndpoint(url: string): void {
  try {
    if (url.trim()) localStorage.setItem(CF_PROXY_STORAGE_KEY, url.trim());
    else localStorage.removeItem(CF_PROXY_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export async function fetchCloudflareZoneMetrics(): Promise<CloudflareZoneApiMetrics> {
  const endpoint = getCloudflareProxyEndpoint();
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      return {
        configured: false,
        periodLabel: '24 Jam Terakhir',
        totalRequests: 0,
        cachedRequests: 0,
        cacheHitRatioPct: 0,
        totalBandwidthBytes: 0,
        cachedBandwidthBytes: 0,
        threatsBlocked: 0,
        uniqueVisitors: 0,
        errorMessage: 'Sesi admin diperlukan untuk membaca metrik Cloudflare.',
      };
    }

    const res = await fetch(endpoint, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      cache: 'no-store',
    });
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) {
      let errorMessage: string | undefined;
      if (contentType.includes('application/json')) {
        try {
          const errBody = (await res.json()) as { errorMessage?: string; error?: string };
          errorMessage = errBody.errorMessage || errBody.error;
        } catch {
          // ignore
        }
      }
      return {
        configured: false,
        periodLabel: '24 Jam Terakhir',
        totalRequests: 0,
        cachedRequests: 0,
        cacheHitRatioPct: 0,
        totalBandwidthBytes: 0,
        cachedBandwidthBytes: 0,
        threatsBlocked: 0,
        uniqueVisitors: 0,
        errorMessage,
      };
    }

    const data = (await res.json()) as Partial<CloudflareZoneApiMetrics>;
    if (!data.configured) {
      return {
        configured: false,
        periodLabel: data.periodLabel || '24 Jam Terakhir',
        totalRequests: 0,
        cachedRequests: 0,
        cacheHitRatioPct: 0,
        totalBandwidthBytes: 0,
        cachedBandwidthBytes: 0,
        threatsBlocked: 0,
        uniqueVisitors: 0,
        errorMessage: data.errorMessage,
      };
    }

    return {
      configured: true,
      periodLabel: data.periodLabel || '24 Jam Terakhir',
      totalRequests: Number(data.totalRequests) || 0,
      cachedRequests: Number(data.cachedRequests) || 0,
      cacheHitRatioPct: Number(data.cacheHitRatioPct) || 0,
      totalBandwidthBytes: Number(data.totalBandwidthBytes) || 0,
      cachedBandwidthBytes: Number(data.cachedBandwidthBytes) || 0,
      threatsBlocked: Number(data.threatsBlocked) || 0,
      uniqueVisitors: Number(data.uniqueVisitors) || 0,
    };
  } catch {
    return {
      configured: false,
      periodLabel: '24 Jam Terakhir',
      totalRequests: 0,
      cachedRequests: 0,
      cacheHitRatioPct: 0,
      totalBandwidthBytes: 0,
      cachedBandwidthBytes: 0,
      threatsBlocked: 0,
      uniqueVisitors: 0,
    };
  }
}

// ===================== 2. BROWSER & ASSET TIMING SNAPSHOT =====================

export function collectBrowserPerformanceSnapshot(): BrowserPerformanceSnapshot {
  if (typeof window === 'undefined' || typeof performance === 'undefined') {
    return {
      score: 98,
      rating: 'good',
      ttfbMs: 0,
      fcpMs: 0,
      lcpMs: 0,
      domInteractiveMs: 0,
      domLoadMs: 0,
      cls: 0,
      protocol: 'h2',
      totalResources: 0,
      totalTransferBytes: 0,
      totalDecodedBytes: 0,
      cachedResources: 0,
      cacheSavingsPct: 0,
      assetBreakdown: [],
    };
  }

  const navEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  const nav = navEntries[0];

  const ttfbMs = nav ? Math.max(0, Math.round(nav.responseStart - nav.requestStart)) : 0;
  const domInteractiveMs = nav ? Math.max(0, Math.round(nav.domInteractive - nav.startTime)) : 0;
  const domLoadMs = nav
    ? Math.max(
        domInteractiveMs,
        Math.round((nav.loadEventEnd > 0 ? nav.loadEventEnd : nav.domComplete) - nav.startTime)
      )
    : 0;
  const protocol = nav?.nextHopProtocol || 'h2';

  const paintEntries = performance.getEntriesByType('paint');
  const fcpEntry = paintEntries.find((e) => e.name === 'first-contentful-paint');
  const fcpMs = fcpEntry ? Math.max(1, Math.round(fcpEntry.startTime)) : domInteractiveMs;

  const lcpEntries = performance.getEntriesByType('largest-contentful-paint');
  const lastLcp = lcpEntries[lcpEntries.length - 1];
  const lcpMs = lastLcp ? Math.max(fcpMs, Math.round(lastLcp.startTime)) : fcpMs;

  const layoutShifts = performance.getEntriesByType('layout-shift') as Array<
    PerformanceEntry & { value?: number; hadRecentInput?: boolean }
  >;
  const cls = Number(
    layoutShifts
      .filter((s) => !s.hadRecentInput)
      .reduce((acc, s) => acc + (s.value || 0), 0)
      .toFixed(4)
  );

  // Resource breakdown
  const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
  const buckets: Record<
    BrowserAssetBreakdown['type'],
    { count: number; transferBytes: number; decodedBytes: number; cachedCount: number; durationSum: number }
  > = {
    JS: { count: 0, transferBytes: 0, decodedBytes: 0, cachedCount: 0, durationSum: 0 },
    CSS: { count: 0, transferBytes: 0, decodedBytes: 0, cachedCount: 0, durationSum: 0 },
    Image: { count: 0, transferBytes: 0, decodedBytes: 0, cachedCount: 0, durationSum: 0 },
    Font: { count: 0, transferBytes: 0, decodedBytes: 0, cachedCount: 0, durationSum: 0 },
    'API/Other': { count: 0, transferBytes: 0, decodedBytes: 0, cachedCount: 0, durationSum: 0 },
  };

  let totalTransferBytes = nav?.transferSize ?? 0;
  let totalDecodedBytes = nav?.decodedBodySize ?? 0;
  let cachedResources = 0;

  for (const r of resources) {
    const name = r.name.toLowerCase();
    let kind: BrowserAssetBreakdown['type'] = 'API/Other';
    if (r.initiatorType === 'script' || /\.m?js(\?|$)/.test(name)) kind = 'JS';
    else if (r.initiatorType === 'css' || /\.css(\?|$)/.test(name)) kind = 'CSS';
    else if (
      r.initiatorType === 'img' ||
      /\.(webp|png|jpe?g|gif|svg|avif|ico)(\?|$)/.test(name)
    ) {
      kind = 'Image';
    } else if (/\.(woff2?|ttf|otf)(\?|$)/.test(name) || name.includes('fonts.gstatic')) {
      kind = 'Font';
    }

    const transfer = r.transferSize || 0;
    const decoded = r.decodedBodySize || 0;
    const isCached = transfer === 0 && decoded > 0;

    buckets[kind].count += 1;
    buckets[kind].transferBytes += transfer;
    buckets[kind].decodedBytes += decoded;
    buckets[kind].durationSum += Math.max(0, r.duration || 0);
    if (isCached) {
      buckets[kind].cachedCount += 1;
      cachedResources += 1;
    }

    totalTransferBytes += transfer;
    totalDecodedBytes += decoded;
  }

  const assetBreakdown: BrowserAssetBreakdown[] = (
    Object.keys(buckets) as BrowserAssetBreakdown['type'][]
  ).map((type) => {
    const b = buckets[type];
    return {
      type,
      count: b.count,
      transferBytes: b.transferBytes,
      decodedBytes: b.decodedBytes,
      cachedCount: b.cachedCount,
      avgDurationMs: b.count > 0 ? Math.round(b.durationSum / b.count) : 0,
    };
  });

  const cacheSavingsPct =
    totalDecodedBytes > 0
      ? Math.max(
          0,
          Math.min(
            99,
            Math.round(((totalDecodedBytes - totalTransferBytes) / totalDecodedBytes) * 100)
          )
        )
      : 0;

  const { score, rating } = computeWebVitalsScore({
    ttfbMs,
    fcpMs,
    lcpMs,
    domLoadMs,
    cls,
  });

  return {
    score,
    rating,
    ttfbMs,
    fcpMs,
    lcpMs,
    domInteractiveMs,
    domLoadMs,
    cls,
    protocol,
    totalResources: resources.length,
    totalTransferBytes,
    totalDecodedBytes,
    cachedResources,
    cacheSavingsPct,
    assetBreakdown,
  };
}

// ===================== 3. SUPABASE DB & STORAGE LATENCY PROFILER =====================

const BENCHMARK_TABLES = [
  'projects',
  'project_categories',
  'achievements',
  'experiences',
  'competitions',
  'education',
  'cv_settings',
  'social_posts',
  'guestbook',
  'contact_messages',
  'website_logs',
  'maintenance_settings',
] as const;

const HISTORY_STORAGE_KEY = 'admin_perf_benchmark_history_v1';

export function getBenchmarkHistory(): BenchmarkHistoryPoint[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendBenchmarkHistory(point: BenchmarkHistoryPoint): BenchmarkHistoryPoint[] {
  const prev = getBenchmarkHistory();
  const next = [...prev, point].slice(-20);
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota issues
  }
  return next;
}

export async function runSupabasePerformanceBenchmark(): Promise<SupabasePerformanceReport> {
  // 1. Measure core endpoint pings sequentially for clean isolated latency numbers
  let restPingMs = 0;
  let restOk = false;
  try {
    const t0 = performance.now();
    const { error } = await supabase.from('projects').select('id').limit(1);
    restPingMs = Math.max(1, Math.round(performance.now() - t0));
    restOk = !error;
  } catch {
    restPingMs = 0;
  }

  let authPingMs = 0;
  try {
    const t1 = performance.now();
    await supabase.auth.getSession();
    authPingMs = Math.max(1, Math.round(performance.now() - t1));
  } catch {
    authPingMs = 0;
  }

  let storagePingMs = 0;
  try {
    const t2 = performance.now();
    await supabase.storage.from('projects').list('', { limit: 1 });
    storagePingMs = Math.max(1, Math.round(performance.now() - t2));
  } catch {
    storagePingMs = 0;
  }

  // 2. Fetch full table & storage byte sizes + run individual table query latency profiling
  const [usageRes, tableLatencies] = await Promise.all([
    getSupabaseUsage().catch(() => null),
    Promise.all(
      BENCHMARK_TABLES.map(async (table) => {
        const start = performance.now();
        try {
          const { count, error } = await supabase
            .from(table)
            .select('*', { count: 'exact', head: true });
          const latencyMs = Math.max(1, Math.round(performance.now() - start));
          if (error) {
            return { table, latencyMs, rows: 0, missing: true };
          }
          return {
            table,
            latencyMs,
            rows: typeof count === 'number' ? count : 0,
            missing: false,
          };
        } catch {
          return {
            table,
            latencyMs: Math.max(1, Math.round(performance.now() - start)),
            rows: 0,
            missing: true,
          };
        }
      })
    ),
  ]);

  const usageMap = new Map<string, { rows: number; bytes: number }>(
    (usageRes?.tables ?? []).map((t) => [t.table, { rows: t.rows, bytes: t.bytes }])
  );

  const tables: TablePerformanceProfile[] = tableLatencies.map((item) => {
    const usageInfo = usageMap.get(item.table);
    const rows = usageInfo?.rows ?? item.rows;
    const bytes = usageInfo?.bytes ?? 0;
    const avgRowBytes = rows > 0 ? Math.round(bytes / rows) : 0;
    const status: TablePerformanceProfile['status'] = item.missing
      ? 'missing'
      : item.latencyMs <= 180
        ? 'fast'
        : item.latencyMs <= 450
          ? 'moderate'
          : 'slow';

    return {
      table: item.table,
      rows,
      bytes,
      avgRowBytes,
      latencyMs: item.latencyMs,
      status,
    };
  });

  const activeTables = tables.filter((t) => t.status !== 'missing');
  const avgTableQueryMs =
    activeTables.length > 0
      ? Math.round(activeTables.reduce((s, t) => s + t.latencyMs, 0) / activeTables.length)
      : restPingMs;

  const slowestTable =
    activeTables.length > 0
      ? [...activeTables].sort((a, b) => b.latencyMs - a.latencyMs)[0]
      : null;

  const overallStatus: SupabasePerformanceReport['overallStatus'] = !restOk
    ? 'down'
    : restPingMs > 650 || avgTableQueryMs > 650
      ? 'degraded'
      : 'healthy';

  return {
    overallStatus,
    restPingMs,
    authPingMs,
    storagePingMs,
    avgTableQueryMs,
    slowestTable,
    tables: tables.sort((a, b) => b.latencyMs - a.latencyMs),
    usage: usageRes
      ? usageRes
      : {
          dbBytes: 0,
          dbLimitBytes: SUPABASE_FREE_DB_LIMIT_BYTES,
          totalRows: 0,
          tables: [],
          storageBytes: 0,
          storageLimitBytes: SUPABASE_FREE_STORAGE_LIMIT_BYTES,
          totalFiles: 0,
          buckets: [],
          source: 'client',
          measuredAt: new Date().toISOString(),
        },
    measuredAt: new Date().toISOString(),
  };
}

// ===================== 4. REAL USER MONITORING (RUM) IN SUPABASE DB =====================

const recordedPathsThisSession = new Set<string>();

function isLocalHost(): boolean {
  if (import.meta.env.DEV) return true;
  if (typeof window === 'undefined') return true;
  const h = window.location.hostname.toLowerCase();
  return h === 'localhost' || h === '127.0.0.1' || h === '0.0.0.0' || h.endsWith('.local');
}

export function schedulePublicWebVitalsCapture(path: string): void {
  if (typeof window === 'undefined' || isLocalHost()) return;
  if (recordedPathsThisSession.has(path)) return;
  recordedPathsThisSession.add(path);

  const sendSample = async () => {
    try {
      const snap = collectBrowserPerformanceSnapshot();
      let colo: string | null = null;
      try {
        const traceRes = await fetch('/cdn-cgi/trace', { cache: 'force-cache' });
        if (traceRes.ok) {
          const parsed = parseCloudflareTraceText(await traceRes.text());
          colo = parsed.colo || null;
        }
      } catch {
        colo = null;
      }

      const ua = navigator.userAgent || '';
      const deviceType = /iPad|Tablet/i.test(ua)
        ? 'Tablet'
        : /Mobile|Android|iPhone/i.test(ua)
          ? 'Mobile'
          : 'Desktop';

      const navConn = (
        navigator as Navigator & { connection?: { effectiveType?: string } }
      ).connection;
      const connectionType = navConn?.effectiveType || 'broadband';

      await supabase.from('performance_logs').insert([
        {
          path,
          ttfb_ms: snap.ttfbMs,
          fcp_ms: snap.fcpMs,
          lcp_ms: snap.lcpMs,
          dom_load_ms: snap.domLoadMs,
          cls: snap.cls,
          score: snap.score,
          cf_colo: colo,
          protocol: snap.protocol,
          device_type: deviceType,
          connection_type: connectionType,
        },
      ]);
    } catch {
      // Silent fail if performance_logs table has not been created yet
    }
  };

  setTimeout(() => {
    if ('requestIdleCallback' in window) {
      (
        window as Window & {
          requestIdleCallback: (cb: () => void) => number;
        }
      ).requestIdleCallback(() => void sendSample());
    } else {
      void sendSample();
    }
  }, 2600);
}

export function isMissingPerformanceTableError(err: unknown): boolean {
  const e = err as { code?: string; message?: string } | null;
  if (!e) return false;
  const msg = (e.message || '').toLowerCase();
  return (
    e.code === '42P01' ||
    e.code === 'PGRST205' ||
    msg.includes('performance_logs') ||
    msg.includes('does not exist')
  );
}

export async function getRumAnalyticsFromDB(
  range: '24h' | '7d' | '30d' = '7d'
): Promise<RumAnalyticsSummary> {
  const hours = range === '24h' ? 24 : range === '7d' ? 24 * 7 : 24 * 30;
  const cutoffIso = new Date(Date.now() - hours * 3600 * 1000).toISOString();

  const { data, error } = await supabase
    .from('performance_logs')
    .select('*')
    .gte('created_at', cutoffIso)
    .order('created_at', { ascending: false })
    .limit(1000);

  if (error) {
    if (isMissingPerformanceTableError(error)) {
      return {
        tableMissing: true,
        totalSamples: 0,
        avgScore: 0,
        p50TtfbMs: 0,
        p95TtfbMs: 0,
        p50FcpMs: 0,
        p95FcpMs: 0,
        p50LcpMs: 0,
        p95LcpMs: 0,
        avgCls: 0,
        coloDistribution: [],
        routeBreakdown: [],
        recentSamples: [],
      };
    }
    throw error;
  }

  const rows = (data || []) as PerformanceLogRecord[];
  if (rows.length === 0) {
    return {
      tableMissing: false,
      totalSamples: 0,
      avgScore: 100,
      p50TtfbMs: 0,
      p95TtfbMs: 0,
      p50FcpMs: 0,
      p95FcpMs: 0,
      p50LcpMs: 0,
      p95LcpMs: 0,
      avgCls: 0,
      coloDistribution: [],
      routeBreakdown: [],
      recentSamples: [],
    };
  }

  const ttfbs = rows.map((r) => Number(r.ttfb_ms) || 0);
  const fcps = rows.map((r) => Number(r.fcp_ms) || 0);
  const lcps = rows.map((r) => Number(r.lcp_ms) || 0);
  const avgScore = Math.round(
    rows.reduce((s, r) => s + (Number(r.score) || 0), 0) / rows.length
  );
  const avgCls = Number(
    (rows.reduce((s, r) => s + (Number(r.cls) || 0), 0) / rows.length).toFixed(4)
  );

  // Colo breakdown
  const coloMap = new Map<string, { count: number; ttfbSum: number }>();
  for (const r of rows) {
    const code = (r.cf_colo || 'DIRECT').toUpperCase();
    const cur = coloMap.get(code) || { count: 0, ttfbSum: 0 };
    cur.count += 1;
    cur.ttfbSum += Number(r.ttfb_ms) || 0;
    coloMap.set(code, cur);
  }

  const coloDistribution = Array.from(coloMap.entries())
    .map(([colo, info]) => ({
      colo,
      location: colo === 'DIRECT' ? 'Direct / Non-CF' : resolveColoCity(colo),
      count: info.count,
      pct: Math.round((info.count / rows.length) * 100),
      avgTtfbMs: Math.round(info.ttfbSum / info.count),
    }))
    .sort((a, b) => b.count - a.count);

  // Route breakdown
  const routeMap = new Map<
    string,
    { count: number; lcpSum: number; ttfbSum: number; scoreSum: number }
  >();
  for (const r of rows) {
    const p = r.path || '/';
    const cur = routeMap.get(p) || { count: 0, lcpSum: 0, ttfbSum: 0, scoreSum: 0 };
    cur.count += 1;
    cur.lcpSum += Number(r.lcp_ms) || 0;
    cur.ttfbSum += Number(r.ttfb_ms) || 0;
    cur.scoreSum += Number(r.score) || 0;
    routeMap.set(p, cur);
  }

  const routeBreakdown = Array.from(routeMap.entries())
    .map(([path, info]) => ({
      path,
      count: info.count,
      avgLcpMs: Math.round(info.lcpSum / info.count),
      avgTtfbMs: Math.round(info.ttfbSum / info.count),
      avgScore: Math.round(info.scoreSum / info.count),
    }))
    .sort((a, b) => b.count - a.count);

  return {
    tableMissing: false,
    totalSamples: rows.length,
    avgScore,
    p50TtfbMs: computePercentile(ttfbs, 50),
    p95TtfbMs: computePercentile(ttfbs, 95),
    p50FcpMs: computePercentile(fcps, 50),
    p95FcpMs: computePercentile(fcps, 95),
    p50LcpMs: computePercentile(lcps, 50),
    p95LcpMs: computePercentile(lcps, 95),
    avgCls,
    coloDistribution,
    routeBreakdown,
    recentSamples: rows.slice(0, 20),
  };
}

export async function recordManualPerformanceSample(
  customPath = '/'
): Promise<PerformanceLogRecord> {
  const snap = collectBrowserPerformanceSnapshot();
  const trace = await probeCloudflareTrace();
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const deviceType = /iPad|Tablet/i.test(ua)
    ? 'Tablet'
    : /Mobile|Android|iPhone/i.test(ua)
      ? 'Mobile'
      : 'Desktop';
  const navConn =
    typeof navigator !== 'undefined'
      ? (navigator as Navigator & { connection?: { effectiveType?: string } }).connection
      : undefined;

  const payload = {
    path: customPath,
    ttfb_ms: snap.ttfbMs || trace.edgeRttMs,
    fcp_ms: snap.fcpMs,
    lcp_ms: snap.lcpMs,
    dom_load_ms: snap.domLoadMs,
    cls: snap.cls,
    score: snap.score,
    cf_colo: trace.colo,
    protocol: snap.protocol || trace.httpVersion,
    device_type: deviceType,
    connection_type: navConn?.effectiveType || 'broadband',
  };

  const { data, error } = await supabase
    .from('performance_logs')
    .insert([payload])
    .select()
    .single();
  if (error) throw error;
  return data as PerformanceLogRecord;
}

export async function clearPerformanceLogsFromDB(): Promise<void> {
  const { error } = await supabase
    .from('performance_logs')
    .delete()
    .gte('created_at', '1970-01-01T00:00:00Z');
  if (error) throw error;
}
