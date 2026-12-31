import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Cloud,
  Copy,
  Cpu,
  Database,
  ExternalLink,
  FileSpreadsheet,
  Gauge,
  Globe,
  HardDrive,
  Layers,
  Loader2,
  Play,
  Radio,
  RefreshCw,
  Server,
  Settings2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wifi,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import { formatBytes } from '@/lib/supabase';
import {
  PERFORMANCE_LOGS_SQL,
  appendBenchmarkHistory,
  clearPerformanceLogsFromDB,
  collectBrowserPerformanceSnapshot,
  fetchCloudflareZoneMetrics,
  getBenchmarkHistory,
  getCloudflareProxyEndpoint,
  getRumAnalyticsFromDB,
  isMissingPerformanceTableError,
  probeCloudflareDomains,
  probeCloudflareTrace,
  recordManualPerformanceSample,
  runSupabasePerformanceBenchmark,
  setCloudflareProxyEndpoint,
  type BenchmarkHistoryPoint,
  type BrowserPerformanceSnapshot,
  type CloudflareDomainProbe,
  type CloudflareTraceInfo,
  type CloudflareZoneApiMetrics,
  type RumAnalyticsSummary,
  type SupabasePerformanceReport,
} from '@/lib/performanceMonitor';
import {
  AdminFilterSelect,
  AdminFilterTabs,
} from '@/components/admin/AdminFilterBar';
import {
  AdminCardsGridSkeleton,
  AdminTableSkeleton,
} from '@/components/skeletons/PageSkeletons';
import { Skeleton } from '@/components/ui/skeleton';

type PerfViewTab = 'overview' | 'cloudflare' | 'database' | 'rum';

export default function AdminPerformance() {
  const [activeTab, setActiveTab] = useState<PerfViewTab>('overview');
  const [rumRange, setRumRange] = useState<'24h' | '7d' | '30d'>('7d');
  const [autoMonitor, setAutoMonitor] = useState(false);

  const [loading, setLoading] = useState(true);
  const [benchmarking, setBenchmarking] = useState(false);
  const [recordingSample, setRecordingSample] = useState(false);
  const [clearingRum, setClearingRum] = useState(false);
  const [showCfConfig, setShowCfConfig] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const [cfEndpointInput, setCfEndpointInput] = useState<string>(() =>
    getCloudflareProxyEndpoint()
  );

  const [cfTrace, setCfTrace] = useState<CloudflareTraceInfo | null>(null);
  const [cfDomains, setCfDomains] = useState<CloudflareDomainProbe[]>([]);
  const [cfZoneApi, setCfZoneApi] = useState<CloudflareZoneApiMetrics | null>(null);
  const [browserSnap, setBrowserSnap] = useState<BrowserPerformanceSnapshot>(() =>
    collectBrowserPerformanceSnapshot()
  );
  const [dbReport, setDbReport] = useState<SupabasePerformanceReport | null>(null);
  const [rumSummary, setRumSummary] = useState<RumAnalyticsSummary>({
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
  });
  const [history, setHistory] = useState<BenchmarkHistoryPoint[]>(() =>
    getBenchmarkHistory()
  );
  const [lastMeasuredAt, setLastMeasuredAt] = useState<Date | null>(null);

  const loadRumData = useCallback(async (range: '24h' | '7d' | '30d') => {
    try {
      const rum = await getRumAnalyticsFromDB(range);
      setRumSummary(rum);
    } catch (err) {
      console.error('Error loading RUM performance logs:', err);
    }
  }, []);

  const executeFullBenchmark = useCallback(
    async (silent = false) => {
      if (!silent) setBenchmarking(true);
      try {
        const snap = collectBrowserPerformanceSnapshot();
        setBrowserSnap(snap);

        const [traceRes, domainsRes, zoneRes, supaRes] = await Promise.all([
          probeCloudflareTrace(),
          probeCloudflareDomains(),
          fetchCloudflareZoneMetrics(),
          runSupabasePerformanceBenchmark(),
        ]);

        setCfTrace(traceRes);
        setCfDomains(domainsRes);
        setCfZoneApi(zoneRes);
        setDbReport(supaRes);

        const now = new Date();
        setLastMeasuredAt(now);

        const nextHistory = appendBenchmarkHistory({
          time: now.toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }),
          timestamp: now.getTime(),
          cfEdgeMs: traceRes.edgeRttMs,
          dbRestMs: supaRes.restPingMs,
          storageMs: supaRes.storagePingMs,
          score: snap.score,
        });
        setHistory(nextHistory);

        await loadRumData(rumRange);

        if (!silent) {
          toast.success(
            `Benchmark selesai — Edge ${traceRes.edgeRttMs}ms • DB ${supaRes.restPingMs}ms`
          );
        }
      } catch (err) {
        if (!silent) {
          toast.error((err as Error).message || 'Gagal menjalankan benchmark performa.');
        }
      } finally {
        setLoading(false);
        setBenchmarking(false);
      }
    },
    [loadRumData, rumRange]
  );

  useEffect(() => {
    void executeFullBenchmark(true);
  }, [executeFullBenchmark]);

  useEffect(() => {
    void loadRumData(rumRange);
  }, [rumRange, loadRumData]);

  useEffect(() => {
    if (!autoMonitor) return;
    const timer = setInterval(() => {
      void executeFullBenchmark(true);
    }, 30000);
    return () => clearInterval(timer);
  }, [autoMonitor, executeFullBenchmark]);

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(PERFORMANCE_LOGS_SQL);
      setCopiedSql(true);
      toast.success('SQL tabel performance_logs berhasil disalin!');
      setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      toast.error('Gagal menyalin query SQL.');
    }
  };

  const handleRecordSample = async () => {
    setRecordingSample(true);
    try {
      await recordManualPerformanceSample(window.location.pathname);
      await loadRumData(rumRange);
      toast.success('Sampel performa live berhasil direkam ke Supabase DB!');
    } catch (err) {
      if (isMissingPerformanceTableError(err)) {
        setRumSummary((prev) => ({ ...prev, tableMissing: true }));
        toast.error('Tabel performance_logs belum dibuat di Supabase. Salin SQL di bawah terlebih dahulu.');
      } else {
        toast.error((err as Error).message || 'Gagal merekam sampel ke database.');
      }
    } finally {
      setRecordingSample(false);
    }
  };

  const handleClearRum = async () => {
    setClearingRum(true);
    try {
      await clearPerformanceLogsFromDB();
      await loadRumData(rumRange);
      toast.success('Riwayat sampel Web Vitals di database berhasil dibersihkan!');
    } catch (err) {
      toast.error((err as Error).message || 'Gagal menghapus data RUM.');
    } finally {
      setClearingRum(false);
    }
  };

  const handleSaveCfEndpoint = (e: React.FormEvent) => {
    e.preventDefault();
    setCloudflareProxyEndpoint(cfEndpointInput);
    toast.success('Endpoint Cloudflare Analytics berhasil disimpan!');
    void executeFullBenchmark(false);
  };

  const handleExportCsv = () => {
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const lines: string[] = [];

    lines.push('Kategori,Target / Tabel,Status,Latency (ms),Baris / Record,Ukuran');
    if (cfTrace) {
      lines.push(
        [
          esc('Cloudflare Edge Trace'),
          esc(cfTrace.coloLocation),
          esc(cfTrace.reachable ? 'ONLINE' : 'OFFLINE'),
          esc(cfTrace.edgeRttMs),
          esc(cfTrace.httpVersion),
          esc(cfTrace.tlsVersion),
        ].join(',')
      );
    }

    for (const d of cfDomains) {
      lines.push(
        [
          esc('Cloudflare Domain'),
          esc(d.domain),
          esc(d.status.toUpperCase()),
          esc(d.edgeHttpLatencyMs ?? d.dnsLatencyMs),
          esc(d.proxiedByCloudflare ? 'CF Anycast Proxy' : 'DNS Only'),
          esc(d.ipAddresses.join(' | ') || '-'),
        ].join(',')
      );
    }

    for (const t of dbReport?.tables ?? []) {
      lines.push(
        [
          esc('Supabase Postgres'),
          esc(t.table),
          esc(t.status.toUpperCase()),
          esc(t.latencyMs),
          esc(t.rows),
          esc(formatBytes(t.bytes)),
        ].join(',')
      );
    }

    const csv = '\uFEFF' + lines.join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `performance_audit_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Laporan performa Cloudflare & DB (.csv) berhasil diunduh!');
  };

  const displayScore =
    rumSummary.totalSamples > 0
      ? Math.round((browserSnap.score + rumSummary.avgScore) / 2)
      : browserSnap.score;

  const scoreLabel =
    displayScore >= 90 ? 'Optimal' : displayScore >= 70 ? 'Stabil' : 'Perlu Optimasi';

  const maxTableLatency = useMemo(
    () => Math.max(1, ...(dbReport?.tables ?? []).map((t) => t.latencyMs)),
    [dbReport?.tables]
  );

  const avgEdgeHistoryMs = useMemo(() => {
    if (!history.length) return cfTrace?.edgeRttMs ?? 0;
    return Math.round(history.reduce((s, h) => s + h.cfEdgeMs, 0) / history.length);
  }, [history, cfTrace?.edgeRttMs]);

  const avgDbHistoryMs = useMemo(() => {
    if (!history.length) return dbReport?.restPingMs ?? 0;
    return Math.round(history.reduce((s, h) => s + h.dbRestMs, 0) / history.length);
  }, [history, dbReport?.restPingMs]);

  const dbBytes = dbReport?.usage?.dbBytes ?? 0;
  const dbLimitBytes = dbReport?.usage?.dbLimitBytes ?? 500 * 1024 * 1024;
  const dbPct = (dbBytes / Math.max(1, dbLimitBytes)) * 100;

  const storageBytes = dbReport?.usage?.storageBytes ?? 0;
  const storageLimitBytes = dbReport?.usage?.storageLimitBytes ?? 1024 * 1024 * 1024;
  const storagePct = (storageBytes / Math.max(1, storageLimitBytes)) * 100;

  return (
    <div className="admin-section">
      {/* =======================================================
          1. TOP 4-CARD EXECUTIVE KPI BENTO ROW
         ======================================================= */}
      <div className="stats-grid">
        {/* Featured Accent Tile: Overall Performance Index */}
        <div className="stat-card stat-card-featured">
          <div className="stat-card-top">
            <p className="stat-label">Performance Index</p>
            <div className="stat-icon-wrap">
              <Gauge size={18} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value">
              {loading ? (
                <Skeleton className="h-7 w-24 rounded-lg bg-white/25 inline-block align-middle" />
              ) : (
                `${displayScore}/100`
              )}
            </p>
          </div>
          <div className="stat-footer">
            <span className="stat-pill">
              {scoreLabel} • LCP {browserSnap.lcpMs}ms
            </span>
          </div>
        </div>

        {/* Tile 2: Cloudflare Edge RTT */}
        <div className="stat-card">
          <div className="stat-card-top">
            <p className="stat-label">Cloudflare Edge RTT</p>
            <div className="stat-icon-wrap">
              <Cloud size={18} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value">
              {loading || !cfTrace ? (
                <Skeleton className="h-7 w-20 rounded-lg inline-block align-middle" />
              ) : (
                `${cfTrace.edgeRttMs} ms`
              )}
            </p>
          </div>
          <div className="stat-footer">
            <span className="stat-pill stat-pill-emerald truncate">
              PoP: {cfTrace?.colo || 'EDGE'} • {cfTrace?.tlsVersion || 'TLSv1.3'}
            </span>
          </div>
        </div>

        {/* Tile 3: Supabase Postgres Latency */}
        <div className="stat-card">
          <div className="stat-card-top">
            <p className="stat-label">Supabase DB Ping</p>
            <div className="stat-icon-wrap">
              <Database size={18} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value">
              {loading || !dbReport ? (
                <Skeleton className="h-7 w-20 rounded-lg inline-block align-middle" />
              ) : (
                `${dbReport.restPingMs} ms`
              )}
            </p>
          </div>
          <div className="stat-footer">
            <span
              className={`stat-pill ${
                dbReport?.overallStatus === 'healthy'
                  ? 'stat-pill-emerald'
                  : 'stat-pill-amber'
              }`}
            >
              Avg Tabel {dbReport?.avgTableQueryMs ?? 0}ms • Auth {dbReport?.authPingMs ?? 0}ms
            </span>
          </div>
        </div>

        {/* Tile 4: Edge Cache & Compression Efficiency */}
        <div className="stat-card">
          <div className="stat-card-top">
            <p className="stat-label">
              {cfZoneApi?.configured ? 'CF Cache Hit Ratio' : 'Efisiensi Cache & Aset'}
            </p>
            <div className="stat-icon-wrap">
              <Zap size={18} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value">
              {cfZoneApi?.configured
                ? `${cfZoneApi.cacheHitRatioPct}%`
                : `${browserSnap.cacheSavingsPct}%`}
            </p>
          </div>
          <div className="stat-footer">
            <span className="stat-pill">
              {cfZoneApi?.configured
                ? `${cfZoneApi.totalRequests.toLocaleString('id-ID')} req (24H)`
                : `${formatBytes(browserSnap.totalTransferBytes)} transfer (${browserSnap.totalResources} aset)`}
            </span>
          </div>
        </div>
      </div>

      {/* =======================================================
          2. UNIFIED COMMAND & BENCHMARK CONTROL CARD
         ======================================================= */}
      <div className="page-hero">
        <div className="page-hero-inner">
          <div className="page-hero-left">
            <div className="page-hero-meta">
              <span className="count-badge">
                {cfTrace?.coloLocation || 'Cloudflare Anycast'}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                  dbReport?.overallStatus === 'down'
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}
              >
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                DB {dbReport?.overallStatus === 'down' ? 'Gangguan' : 'Operational'}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#f7f8fa] text-zinc-700 border border-[#ebecef]">
                Storage Ping: {dbReport?.storagePingMs ?? 0}ms
              </span>
              {lastMeasuredAt && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-[#f7f8fa] text-zinc-500 border border-[#ebecef]">
                  Probe {lastMeasuredAt.toLocaleTimeString('id-ID')}
                </span>
              )}
            </div>
          </div>

          <div className="page-hero-actions">
            <button
              type="button"
              onClick={() => setAutoMonitor((prev) => !prev)}
              className={`btn-secondary ${
                autoMonitor ? '!bg-[#18181b] !text-white !border-[#18181b]' : ''
              }`}
              title="Jalankan probe otomatis setiap 30 detik"
            >
              <Radio size={14} className={autoMonitor ? 'animate-pulse' : ''} />
              <span>{autoMonitor ? 'Live 30s: ON' : 'Auto 30s'}</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="btn-secondary"
              disabled={loading}
            >
              <FileSpreadsheet size={15} className="text-emerald-600" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={() => void executeFullBenchmark(false)}
              disabled={benchmarking}
              className="btn-primary"
            >
              {benchmarking ? (
                <Loader2 size={15} className="spin" />
              ) : (
                <Play size={14} className="fill-current" />
              )}
              <span>{benchmarking ? 'Menguji...' : 'Jalankan Benchmark'}</span>
            </button>
          </div>
        </div>

        <div className="page-toolbar">
          <div className="admin-filter-row justify-between">
            <AdminFilterTabs
              activeId={activeTab}
              onChange={(id) => setActiveTab(id as PerfViewTab)}
              items={[
                { id: 'overview', label: 'Overview Eksekutif' },
                {
                  id: 'cloudflare',
                  label: 'Cloudflare Edge & DNS',
                  count: cfDomains.length || 3,
                },
                {
                  id: 'database',
                  label: 'Database & Tabel Profiler',
                  count: dbReport?.tables.length || 12,
                },
                {
                  id: 'rum',
                  label: 'Web Vitals Pengunjung (DB)',
                  count: rumSummary.tableMissing ? undefined : rumSummary.totalSamples,
                },
              ]}
            />

            <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
              <a
                href="https://dash.cloudflare.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f7f8fa] hover:bg-zinc-200/70 border border-[#ebecef] text-xs font-bold text-[#141417] no-underline transition-colors"
              >
                <Cloud size={13} style={{ color: 'var(--a-accent)' }} />
                <span>Cloudflare</span>
                <ArrowUpRight size={12} />
              </a>
              <a
                href="https://supabase.com/dashboard"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f7f8fa] hover:bg-zinc-200/70 border border-[#ebecef] text-xs font-bold text-[#141417] no-underline transition-colors"
              >
                <Database size={13} className="text-emerald-600" />
                <span>Supabase</span>
                <ArrowUpRight size={12} />
              </a>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <>
          <AdminCardsGridSkeleton count={2} columns="grid-cols-1 lg:grid-cols-2" />
          <AdminTableSkeleton rows={6} columns={6} />
        </>
      ) : (
        <>
          {/* =======================================================
              3. LIVE MULTI-LAYER LATENCY TREND + METALLIC CF EDGE CARD
             ======================================================= */}
          {(activeTab === 'overview' ||
            activeTab === 'cloudflare' ||
            activeTab === 'database') && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
              {/* Left 8 Cols: Live Latency Comparison Chart */}
              <div className="xl:col-span-8 analytics-card flex flex-col justify-between">
                <div>
                  <div className="analytics-card-title flex-wrap gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-full bg-[#f7f8fa] border border-[#ebecef] flex items-center justify-center text-[#141417]">
                        <Activity size={15} />
                      </span>
                      <span>
                        Histori Latensi Real-Time (Cloudflare Edge vs Postgres DB vs Storage)
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs font-semibold text-zinc-600 flex-wrap">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ background: 'var(--a-accent)' }}
                        />
                        CF Edge ({avgEdgeHistoryMs}ms)
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#18181b]" />
                        Postgres ({avgDbHistoryMs}ms)
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                        Storage ({dbReport?.storagePingMs ?? 0}ms)
                      </span>
                    </div>
                  </div>

                  <div className="h-[195px] sm:h-[230px] w-full bg-[#f7f8fa] rounded-[20px] sm:rounded-[22px] p-2.5 sm:p-3.5 border border-[#efeff2]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={history}
                        margin={{ top: 8, right: 12, left: -8, bottom: 2 }}
                      >
                        <defs>
                          <linearGradient id="perfCfGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--a-accent)" stopOpacity={0.32} />
                            <stop offset="95%" stopColor="var(--a-accent)" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="perfDbGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#18181b" stopOpacity={0.22} />
                            <stop offset="95%" stopColor="#18181b" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                        <XAxis
                          dataKey="time"
                          stroke="#9ca0ab"
                          fontSize={10.5}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          stroke="#9ca0ab"
                          fontSize={10.5}
                          tickLine={false}
                          axisLine={false}
                          width={42}
                          unit="ms"
                        />
                        <Tooltip
                          formatter={(val: number) => `${val} ms`}
                          contentStyle={{
                            background: '#18181b',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '14px',
                            fontSize: '12px',
                            fontWeight: 600,
                          }}
                          itemStyle={{ color: '#ffffff' }}
                          labelStyle={{ color: '#a1a1aa', marginBottom: 4 }}
                        />
                        <Area
                          type="monotone"
                          dataKey="cfEdgeMs"
                          name="Cloudflare Edge"
                          stroke="var(--a-accent)"
                          strokeWidth={2.5}
                          fill="url(#perfCfGrad)"
                        />
                        <Area
                          type="monotone"
                          dataKey="dbRestMs"
                          name="Postgres REST"
                          stroke="#18181b"
                          strokeWidth={2.25}
                          fill="url(#perfDbGrad)"
                        />
                        <Area
                          type="monotone"
                          dataKey="storageMs"
                          name="Supabase Storage"
                          stroke="#10b981"
                          strokeWidth={2}
                          fillOpacity={0}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Quick Endpoint Ping Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3.5">
                  <div className="rounded-2xl bg-[#f7f8fa] border border-[#efeff2] px-3.5 py-2.5">
                    <span className="text-[10.5px] font-semibold text-zinc-500 block">
                      CF Edge RTT
                    </span>
                    <span className="text-sm font-extrabold text-[#141417] font-mono">
                      {cfTrace?.edgeRttMs ?? 0} ms
                    </span>
                  </div>
                  <div className="rounded-2xl bg-[#f7f8fa] border border-[#efeff2] px-3.5 py-2.5">
                    <span className="text-[10.5px] font-semibold text-zinc-500 block">
                      Postgres Read
                    </span>
                    <span className="text-sm font-extrabold text-[#141417] font-mono">
                      {dbReport?.restPingMs ?? 0} ms
                    </span>
                  </div>
                  <div className="rounded-2xl bg-[#f7f8fa] border border-[#efeff2] px-3.5 py-2.5">
                    <span className="text-[10.5px] font-semibold text-zinc-500 block">
                      Supabase Auth
                    </span>
                    <span className="text-sm font-extrabold text-[#141417] font-mono">
                      {dbReport?.authPingMs ?? 0} ms
                    </span>
                  </div>
                  <div className="rounded-2xl bg-[#f7f8fa] border border-[#efeff2] px-3.5 py-2.5">
                    <span className="text-[10.5px] font-semibold text-zinc-500 block">
                      Tabel Terlambat
                    </span>
                    <span className="text-xs font-extrabold text-[#141417] font-mono truncate block">
                      {dbReport?.slowestTable
                        ? `${dbReport.slowestTable.table} (${dbReport.slowestTable.latencyMs}ms)`
                        : '—'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right 4 Cols: Matte Obsidian Metallic Cloudflare Edge Inspector */}
              <div className="xl:col-span-4 adm-metallic-dark rounded-[26px] p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-md">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 border border-white/15 text-xs font-bold text-white">
                      <Wifi size={13} className="rotate-90 text-emerald-400" />
                      {cfTrace?.reachable ? 'Cloudflare Edge Active' : 'Offline'}
                    </span>
                    <span className="text-[11px] font-mono text-zinc-400">
                      {cfTrace?.source === 'same-origin' ? '/cdn-cgi/trace' : '1.1.1.1 DoH'}
                    </span>
                  </div>

                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-zinc-400 m-0">
                      Data Center Nearest PoP
                    </p>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-[-0.03em] m-0 mt-1">
                      {cfTrace?.coloLocation || 'Cloudflare Edge'}
                    </h3>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-2xl bg-white/8 border border-white/10 p-3">
                      <span className="text-[10px] uppercase tracking-wider text-zinc-400 block">
                        Transport
                      </span>
                      <span className="text-xs font-extrabold text-white font-mono mt-0.5 block">
                        {cfTrace?.httpVersion || 'HTTP/2'}
                      </span>
                    </div>
                    <div className="rounded-2xl bg-white/8 border border-white/10 p-3">
                      <span className="text-[10px] uppercase tracking-wider text-zinc-400 block">
                        Encryption
                      </span>
                      <span className="text-xs font-extrabold text-emerald-300 font-mono mt-0.5 block">
                        {cfTrace?.tlsVersion || 'TLSv1.3'}
                      </span>
                    </div>
                    <div className="rounded-2xl bg-white/8 border border-white/10 p-3">
                      <span className="text-[10px] uppercase tracking-wider text-zinc-400 block">
                        Negara / Geo
                      </span>
                      <span className="text-xs font-extrabold text-white font-mono mt-0.5 block">
                        {cfTrace?.country || 'ID'} • WARP {cfTrace?.warp || 'off'}
                      </span>
                    </div>
                    <div className="rounded-2xl bg-white/8 border border-white/10 p-3">
                      <span className="text-[10px] uppercase tracking-wider text-zinc-400 block">
                        Cache Header
                      </span>
                      <span className="text-xs font-extrabold text-amber-300 font-mono mt-0.5 block">
                        {cfTrace?.cacheStatus || 'DYNAMIC'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/12 flex items-center justify-between gap-2 text-[11px] text-zinc-400 font-mono">
                  <span className="truncate">
                    Ray: {cfTrace?.cfRay || 'Anycast Edge Verified'}
                  </span>
                  <span className="text-white font-bold shrink-0">
                    {cfTrace?.edgeRttMs ?? 0} ms
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* =======================================================
              4. CLOUDFLARE MULTI-DOMAIN DNS & CORE WEB VITALS BENTO
             ======================================================= */}
          {(activeTab === 'overview' || activeTab === 'cloudflare') && (
            <div className="analytics-grid-2">
              {/* Card A: Cloudflare 3-Domain Anycast DNS & Edge Reachability + GraphQL API */}
              <div className="analytics-card flex flex-col justify-between gap-4">
                <div className="space-y-3.5">
                  <div className="analytics-card-title !mb-0 flex-wrap gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-full bg-[#f7f8fa] border border-[#ebecef] flex items-center justify-center text-[#141417]">
                        <Globe size={15} />
                      </span>
                      <span>Kesehatan Domain &amp; Cloudflare Anycast DNS</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowCfConfig((prev) => !prev)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#f7f8fa] hover:bg-[#18181b] text-zinc-700 hover:text-white border border-[#ebecef] text-[11px] font-bold cursor-pointer transition-colors"
                    >
                      <Settings2 size={12} />
                      <span>GraphQL API</span>
                    </button>
                  </div>

                  {/* 3 Ecosystem Domains Probe List */}
                  <div className="space-y-2.5">
                    {cfDomains.map((dom) => (
                      <div
                        key={dom.domain}
                        className="rounded-2xl bg-[#f7f8fa] border border-[#efeff2] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${
                                dom.status === 'online'
                                  ? 'bg-emerald-500'
                                  : dom.status === 'degraded'
                                    ? 'bg-amber-500'
                                    : 'bg-rose-500'
                              }`}
                            />
                            <a
                              href={dom.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs sm:text-[13px] font-extrabold text-[#141417] hover:underline font-mono no-underline"
                            >
                              {dom.domain}
                            </a>
                            {dom.proxiedByCloudflare && (
                              <span
                                className="px-2 py-0.5 rounded-full text-[10px] font-extrabold"
                                style={{
                                  background: 'var(--a-accent-soft)',
                                  color: 'var(--a-accent-deep)',
                                  border: '1px solid var(--a-accent-border)',
                                }}
                              >
                                CF Proxy Active
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-zinc-500 m-0 truncate">
                            {dom.label} • IP:{' '}
                            <span className="font-mono text-zinc-700">
                              {dom.ipAddresses.slice(0, 2).join(', ') || 'Resolving...'}
                            </span>
                            {dom.ttl ? ` (TTL ${dom.ttl}s)` : ''}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="px-2.5 py-1 rounded-xl bg-white border border-[#ebecef] text-center">
                            <span className="block text-[9.5px] uppercase text-zinc-400 font-bold">
                              DNS DoH
                            </span>
                            <span className="text-xs font-extrabold font-mono text-[#141417]">
                              {dom.dnsLatencyMs}ms
                            </span>
                          </div>
                          <div className="px-2.5 py-1 rounded-xl bg-white border border-[#ebecef] text-center">
                            <span className="block text-[9.5px] uppercase text-zinc-400 font-bold">
                              Edge HTTPS
                            </span>
                            <span className="text-xs font-extrabold font-mono text-emerald-600">
                              {dom.edgeHttpLatencyMs !== null
                                ? `${dom.edgeHttpLatencyMs}ms`
                                : '—'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Cloudflare Zone GraphQL Analytics (if configured or toggled) */}
                  {cfZoneApi?.configured && (
                    <div className="rounded-2xl bg-[#18181b] text-white p-4 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold flex items-center gap-1.5">
                          <Sparkles size={13} style={{ color: 'var(--a-accent)' }} />
                          Cloudflare Zone Analytics ({cfZoneApi.periodLabel})
                        </span>
                        <span className="font-mono text-emerald-400 font-bold">
                          Hit {cfZoneApi.cacheHitRatioPct}%
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                        <div className="bg-white/8 rounded-xl p-2.5">
                          <span className="text-[10px] text-zinc-400 block">Requests</span>
                          <strong className="font-mono">
                            {cfZoneApi.totalRequests.toLocaleString('id-ID')}
                          </strong>
                        </div>
                        <div className="bg-white/8 rounded-xl p-2.5">
                          <span className="text-[10px] text-zinc-400 block">Bandwidth</span>
                          <strong className="font-mono">
                            {formatBytes(cfZoneApi.totalBandwidthBytes)}
                          </strong>
                        </div>
                        <div className="bg-white/8 rounded-xl p-2.5">
                          <span className="text-[10px] text-zinc-400 block">Cached BW</span>
                          <strong className="font-mono text-emerald-300">
                            {formatBytes(cfZoneApi.cachedBandwidthBytes)}
                          </strong>
                        </div>
                        <div className="bg-white/8 rounded-xl p-2.5">
                          <span className="text-[10px] text-zinc-400 block">WAF Threats</span>
                          <strong className="font-mono text-amber-300">
                            {cfZoneApi.threatsBlocked}
                          </strong>
                        </div>
                      </div>
                    </div>
                  )}

                  {showCfConfig && (
                    <form
                      onSubmit={handleSaveCfEndpoint}
                      className="rounded-2xl bg-[#f7f8fa] border border-[#ebecef] p-4 space-y-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-[#141417]">
                          Integrasi Cloudflare GraphQL Proxy
                        </span>
                        <span className="text-[10.5px] font-mono text-zinc-500">
                          {cfZoneApi?.configured ? 'Connected' : 'Optional'}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-500 m-0 leading-relaxed">
                        Endpoint Pages Function{' '}
                        <code className="px-1.5 py-0.5 rounded bg-white border border-zinc-200 font-mono">
                          /api/cloudflare-metrics
                        </code>{' '}
                        otomatis aktif saat Anda mengisi secret{' '}
                        <strong>CF_API_TOKEN</strong> (Analytics:Read) &amp;{' '}
                        <strong>CF_ZONE_ID</strong> di Cloudflare Dashboard.
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={cfEndpointInput}
                          onChange={(e) => setCfEndpointInput(e.target.value)}
                          placeholder="/api/cloudflare-metrics"
                          className="form-input !py-2 !text-xs flex-1 !bg-white"
                        />
                        <button type="submit" className="btn-primary btn-sm">
                          Simpan
                        </button>
                      </div>
                    </form>
                  )}
                </div>

                <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-500">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <ShieldCheck size={13} className="text-emerald-600" />
                    Resolusi DNS diuji via Cloudflare 1.1.1.1 DoH
                  </span>
                  <span className="font-mono">Anycast CDN</span>
                </div>
              </div>

              {/* Card B: Browser Core Web Vitals & Asset Bundle Breakdown */}
              <div className="analytics-card flex flex-col justify-between gap-4">
                <div className="space-y-4">
                  <div className="analytics-card-title !mb-0">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-full bg-[#f7f8fa] border border-[#ebecef] flex items-center justify-center text-[#141417]">
                        <Cpu size={15} />
                      </span>
                      <span>Core Web Vitals &amp; Kompresi Aset Sesi Ini</span>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-zinc-500">
                      {browserSnap.protocol.toUpperCase()}
                    </span>
                  </div>

                  {/* 4 Web Vitals Mini Bento Tiles */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="rounded-2xl bg-[#f7f8fa] border border-[#efeff2] p-3">
                      <span className="text-[10.5px] font-bold text-zinc-500 block">
                        TTFB Edge
                      </span>
                      <span className="text-base font-extrabold text-[#141417] font-mono mt-0.5 block">
                        {browserSnap.ttfbMs}ms
                      </span>
                      <span
                        className={`text-[10px] font-bold ${
                          browserSnap.ttfbMs <= 300 ? 'text-emerald-600' : 'text-amber-600'
                        }`}
                      >
                        {browserSnap.ttfbMs <= 300 ? '● Cepat' : '● Sedang'}
                      </span>
                    </div>

                    <div className="rounded-2xl bg-[#f7f8fa] border border-[#efeff2] p-3">
                      <span className="text-[10.5px] font-bold text-zinc-500 block">
                        FCP Paint
                      </span>
                      <span className="text-base font-extrabold text-[#141417] font-mono mt-0.5 block">
                        {browserSnap.fcpMs}ms
                      </span>
                      <span
                        className={`text-[10px] font-bold ${
                          browserSnap.fcpMs <= 1500 ? 'text-emerald-600' : 'text-amber-600'
                        }`}
                      >
                        {browserSnap.fcpMs <= 1500 ? '● Optimal' : '● Sedang'}
                      </span>
                    </div>

                    <div className="rounded-2xl bg-[#f7f8fa] border border-[#efeff2] p-3">
                      <span className="text-[10.5px] font-bold text-zinc-500 block">
                        LCP Render
                      </span>
                      <span className="text-base font-extrabold text-[#141417] font-mono mt-0.5 block">
                        {browserSnap.lcpMs}ms
                      </span>
                      <span
                        className={`text-[10px] font-bold ${
                          browserSnap.lcpMs <= 2500 ? 'text-emerald-600' : 'text-amber-600'
                        }`}
                      >
                        {browserSnap.lcpMs <= 2500 ? '● Good' : '● Perlu Cek'}
                      </span>
                    </div>

                    <div className="rounded-2xl bg-[#f7f8fa] border border-[#efeff2] p-3">
                      <span className="text-[10.5px] font-bold text-zinc-500 block">
                        Layout Shift
                      </span>
                      <span className="text-base font-extrabold text-[#141417] font-mono mt-0.5 block">
                        {browserSnap.cls}
                      </span>
                      <span
                        className={`text-[10px] font-bold ${
                          browserSnap.cls <= 0.1 ? 'text-emerald-600' : 'text-amber-600'
                        }`}
                      >
                        {browserSnap.cls <= 0.1 ? '● Stabil' : '● Shift'}
                      </span>
                    </div>
                  </div>

                  {/* Asset Breakdown List */}
                  <div className="space-y-2">
                    {browserSnap.assetBreakdown.map((asset) => {
                      const sharePct =
                        browserSnap.totalDecodedBytes > 0
                          ? Math.round(
                              (asset.decodedBytes / browserSnap.totalDecodedBytes) * 100
                            )
                          : 0;
                      return (
                        <div
                          key={asset.type}
                          className="rounded-2xl bg-[#f7f8fa] border border-[#efeff2] px-3.5 py-2.5 space-y-1.5"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-[#141417]">
                              {asset.type}{' '}
                              <span className="text-zinc-400 font-normal">
                                ({asset.count} file • {asset.cachedCount} cache hit)
                              </span>
                            </span>
                            <span className="font-mono font-bold text-[#141417]">
                              {formatBytes(asset.transferBytes)}{' '}
                              <span className="text-zinc-400 font-normal">
                                / {asset.avgDurationMs}ms
                              </span>
                            </span>
                          </div>
                          <div className="w-full h-1.5 rounded-full adm-hatched-track overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#18181b]"
                              style={{ width: `${Math.max(asset.count > 0 ? 5 : 0, sharePct)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-500">
                  <span>
                    Decoded:{' '}
                    <strong className="text-[#141417]">
                      {formatBytes(browserSnap.totalDecodedBytes)}
                    </strong>{' '}
                    → Wire:{' '}
                    <strong className="text-emerald-600">
                      {formatBytes(browserSnap.totalTransferBytes)}
                    </strong>
                  </span>
                  <span className="font-mono">DOM {browserSnap.domLoadMs}ms</span>
                </div>
              </div>
            </div>
          )}

          {/* =======================================================
              5. SUPABASE DB & STORAGE 12-TABLE QUERY PROFILER
             ======================================================= */}
          {(activeTab === 'overview' || activeTab === 'database') && (
            <div className="space-y-5">
              {/* Storage & Postgres Quota Progress Bento Pair */}
              <div className="analytics-grid-2">
                <div className="analytics-card space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-[#141417] flex items-center gap-2">
                      <Database size={16} className="text-emerald-600" />
                      Kapasitas Postgres Database
                    </span>
                    <span className="text-xs font-mono font-bold text-zinc-600">
                      {dbPct.toFixed(3)}%
                    </span>
                  </div>
                  <div className="w-full h-3.5 rounded-full adm-hatched-track overflow-hidden p-[2px]">
                    <div
                      className="h-full rounded-full bg-[#18181b] transition-all duration-700"
                      style={{ width: `${Math.min(100, Math.max(dbBytes > 0 ? 8 : 2, dbPct))}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-zinc-500">
                    <span>
                      <strong className="text-[#141417]">{formatBytes(dbBytes)}</strong> dari{' '}
                      {formatBytes(dbLimitBytes)}
                    </span>
                    <span>
                      {(dbReport?.usage?.totalRows ?? 0).toLocaleString('id-ID')} total baris
                    </span>
                  </div>
                </div>

                <div className="analytics-card space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-[#141417] flex items-center gap-2">
                      <HardDrive size={16} style={{ color: 'var(--a-accent)' }} />
                      Kapasitas Cloud Storage Buckets
                    </span>
                    <span className="text-xs font-mono font-bold text-zinc-600">
                      {storagePct.toFixed(3)}%
                    </span>
                  </div>
                  <div className="w-full h-3.5 rounded-full adm-hatched-track overflow-hidden p-[2px]">
                    <div
                      className="h-full rounded-full adm-accent-fill transition-all duration-700"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(storageBytes > 0 ? 8 : 2, storagePct)
                        )}%`,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-zinc-500">
                    <span>
                      <strong className="text-[#141417]">{formatBytes(storageBytes)}</strong>{' '}
                      dari {formatBytes(storageLimitBytes)}
                    </span>
                    <span>{dbReport?.usage?.totalFiles ?? 0} file tersimpan</span>
                  </div>
                </div>
              </div>

              {/* 12-Table Query Latency Profiler (Mobile Cards + Desktop Table) */}
              <div className="md:hidden space-y-2.5">
                <div className="flex items-center justify-between gap-2 px-1">
                  <h3 className="text-sm font-extrabold text-[#141417] m-0">
                    Profiler Query Postgres ({dbReport?.tables.length ?? 0} Tabel)
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#ebecef] text-[11px] font-bold text-[#141417] font-mono">
                    Avg {dbReport?.avgTableQueryMs ?? 0}ms
                  </span>
                </div>

                {(dbReport?.tables ?? []).map((tbl) => {
                  const barPct = Math.max(
                    6,
                    Math.round((tbl.latencyMs / maxTableLatency) * 100)
                  );
                  const dotClass =
                    tbl.status === 'fast'
                      ? 'bg-emerald-500'
                      : tbl.status === 'moderate'
                        ? 'bg-amber-500'
                        : tbl.status === 'slow'
                          ? 'bg-rose-500'
                          : 'bg-zinc-400';
                  const textClass =
                    tbl.status === 'fast'
                      ? 'text-emerald-600'
                      : tbl.status === 'moderate'
                        ? 'text-amber-600'
                        : tbl.status === 'slow'
                          ? 'text-rose-600'
                          : 'text-zinc-500';
                  const statusLabel =
                    tbl.status === 'fast'
                      ? 'Fast'
                      : tbl.status === 'moderate'
                        ? 'Moderate'
                        : tbl.status === 'slow'
                          ? 'Slow'
                          : 'Missing';

                  return (
                    <div
                      key={tbl.table}
                      className="admin-mobile-card space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-7 h-7 rounded-full bg-[#f7f8fa] border border-[#ebecef] flex items-center justify-center text-[#141417] shrink-0">
                            <Server size={13} />
                          </span>
                          <span className="font-mono text-xs font-bold text-[#141417] truncate">
                            {tbl.table}
                          </span>
                        </div>
                        <span className="font-mono text-xs font-extrabold text-[#141417] shrink-0">
                          {tbl.latencyMs} ms
                        </span>
                      </div>

                      <div className="w-full h-1.5 rounded-full adm-hatched-track overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            tbl.status === 'slow'
                              ? 'bg-rose-500'
                              : tbl.status === 'moderate'
                                ? 'adm-accent-fill'
                                : 'bg-[#18181b]'
                          }`}
                          style={{ width: `${barPct}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-zinc-500">
                        <span>
                          {tbl.rows.toLocaleString('id-ID')} baris • {formatBytes(tbl.bytes)}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 font-bold ${textClass}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
                          {statusLabel}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="table-wrap hidden md:block">
                <div className="flex items-center justify-between gap-2 px-3 pt-2 pb-3 flex-wrap">
                  <div>
                    <h3 className="text-base font-extrabold text-[#141417] m-0">
                      Profiler Latensi Query Tabel Postgres ({dbReport?.tables.length ?? 0} Tabel)
                    </h3>
                    <p className="text-xs text-zinc-500 m-0 mt-0.5">
                      Diurutkan dari waktu eksekusi tertinggi untuk mendeteksi bottleneck query database
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#f7f8fa] border border-[#ebecef] text-xs font-bold text-[#141417] font-mono">
                    Avg: {dbReport?.avgTableQueryMs ?? 0} ms
                  </span>
                </div>

                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Tabel Postgres</th>
                      <th>Jumlah Baris</th>
                      <th>Ukuran Data</th>
                      <th>Rata-rata / Baris</th>
                      <th>Query Latency</th>
                      <th style={{ width: '22%' }}>Proporsi Waktu</th>
                      <th>Kesehatan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(dbReport?.tables ?? []).map((tbl) => {
                      const barPct = Math.max(
                        6,
                        Math.round((tbl.latencyMs / maxTableLatency) * 100)
                      );
                      const dotClass =
                        tbl.status === 'fast'
                          ? 'bg-emerald-500'
                          : tbl.status === 'moderate'
                            ? 'bg-amber-500'
                            : tbl.status === 'slow'
                              ? 'bg-rose-500'
                              : 'bg-zinc-400';
                      const textClass =
                        tbl.status === 'fast'
                          ? 'text-emerald-600'
                          : tbl.status === 'moderate'
                            ? 'text-amber-600'
                            : tbl.status === 'slow'
                              ? 'text-rose-600'
                              : 'text-zinc-500';
                      const statusLabel =
                        tbl.status === 'fast'
                          ? 'Fast'
                          : tbl.status === 'moderate'
                            ? 'Moderate'
                            : tbl.status === 'slow'
                              ? 'Slow'
                              : 'Not Created';

                      return (
                        <tr key={tbl.table}>
                          <td>
                            <div className="flex items-center gap-2.5">
                              <span className="w-7 h-7 rounded-full bg-[#f7f8fa] border border-[#ebecef] flex items-center justify-center text-[#141417] shrink-0">
                                <Server size={13} />
                              </span>
                              <span className="font-mono text-xs font-bold text-[#141417]">
                                public.{tbl.table}
                              </span>
                            </div>
                          </td>
                          <td className="font-mono text-xs font-semibold text-zinc-700">
                            {tbl.rows.toLocaleString('id-ID')}
                          </td>
                          <td className="font-mono text-xs font-semibold text-zinc-700">
                            {formatBytes(tbl.bytes)}
                          </td>
                          <td className="font-mono text-xs text-zinc-500">
                            {tbl.avgRowBytes > 0 ? formatBytes(tbl.avgRowBytes) : '—'}
                          </td>
                          <td className="font-mono text-xs font-extrabold text-[#141417]">
                            {tbl.latencyMs} ms
                          </td>
                          <td>
                            <div className="w-full h-2 rounded-full adm-hatched-track overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  tbl.status === 'slow'
                                    ? 'bg-rose-500'
                                    : tbl.status === 'moderate'
                                      ? 'adm-accent-fill'
                                      : 'bg-[#18181b]'
                                }`}
                                style={{ width: `${barPct}%` }}
                              />
                            </div>
                          </td>
                          <td>
                            <span
                              className={`inline-flex items-center gap-1.5 text-xs font-bold ${textClass}`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
                              {statusLabel}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =======================================================
              6. REAL USER MONITORING (RUM) WEB VITALS IN SUPABASE DB
             ======================================================= */}
          {(activeTab === 'overview' || activeTab === 'rum') && (
            <div className="analytics-card space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-full bg-[#f7f8fa] border border-[#ebecef] flex items-center justify-center text-[#141417] shrink-0">
                    <Layers size={16} />
                  </span>
                  <div>
                    <h3 className="text-base font-extrabold text-[#141417] m-0">
                      Real User Web Vitals &amp; Edge PoP Telemetry (Database)
                    </h3>
                    <p className="text-xs text-zinc-500 m-0">
                      Rekaman otomatis TTFB, FCP, LCP, CLS &amp; lokasi Cloudflare PoP pengunjung asli di Supabase
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
                  <div className="flex-1 sm:flex-initial min-w-[140px]">
                    <AdminFilterSelect
                      value={rumRange}
                      onChange={(v) => setRumRange(v as '24h' | '7d' | '30d')}
                      ariaLabel="Rentang waktu sampel Web Vitals"
                      options={[
                        { value: '24h', label: '24 Jam Terakhir' },
                        { value: '7d', label: '7 Hari Terakhir' },
                        { value: '30d', label: '30 Hari Terakhir' },
                      ]}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleRecordSample()}
                    disabled={recordingSample}
                    className="btn-secondary"
                    title="Kirim sampel performa browser & Cloudflare saat ini ke tabel performance_logs"
                  >
                    {recordingSample ? (
                      <Loader2 size={14} className="spin" />
                    ) : (
                      <RefreshCw size={14} />
                    )}
                    <span>Rekam Sampel Tes</span>
                  </button>

                  {!rumSummary.tableMissing && rumSummary.totalSamples > 0 && (
                    <button
                      type="button"
                      onClick={() => void handleClearRum()}
                      disabled={clearingRum}
                      className="btn-danger btn-sm"
                    >
                      <Trash2 size={13} />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
              </div>

              {rumSummary.tableMissing ? (
                <div className="rounded-2xl bg-[#f7f8fa] border border-[#ebecef] p-5 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center shrink-0">
                      <AlertTriangle size={19} />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-extrabold text-[#141417] m-0">
                        Aktifkan Tabel Penyimpanan Web Vitals Pengunjung (performance_logs)
                      </h4>
                      <p className="text-xs text-zinc-600 m-0 leading-relaxed">
                        Salin &amp; jalankan SQL berikut sekali saja di{' '}
                        <strong>Supabase SQL Editor</strong> agar setiap kunjungan ke{' '}
                        <code>mrakha.my.id</code> otomatis mencatat metrik Cloudflare PoP, TTFB, FCP, LCP, dan CLS ke database.
                      </p>
                    </div>
                  </div>

                  <div className="relative rounded-2xl bg-[#18181b] p-4 text-zinc-200">
                    <button
                      type="button"
                      onClick={() => void handleCopySql()}
                      className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-white/12 hover:bg-white/20 border border-white/15 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      {copiedSql ? <Check size={13} /> : <Copy size={13} />}
                      <span>{copiedSql ? 'Tersalin' : 'Salin SQL'}</span>
                    </button>
                    <pre className="text-[11px] font-mono text-zinc-300 overflow-x-auto whitespace-pre-wrap leading-relaxed pr-28 max-h-56">
                      {PERFORMANCE_LOGS_SQL}
                    </pre>
                  </div>
                </div>
              ) : rumSummary.totalSamples === 0 ? (
                <div className="rounded-2xl bg-[#f7f8fa] border border-[#ebecef] p-8 text-center space-y-3">
                  <CheckCircle2 size={28} className="mx-auto text-emerald-500" />
                  <div>
                    <p className="text-sm font-extrabold text-[#141417] m-0">
                      Tabel performance_logs Siap Merekam!
                    </p>
                    <p className="text-xs text-zinc-500 m-0 mt-1 max-w-md mx-auto">
                      Belum ada sampel pada rentang waktu ini. Klik tombol{' '}
                      <strong>&ldquo;Rekam Sampel Tes&rdquo;</strong> di kanan atas untuk menguji pipeline telemetri database sekarang.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* P50 & P95 Core Web Vitals Summary Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="rounded-2xl bg-[#f7f8fa] border border-[#efeff2] p-4">
                      <span className="text-xs font-semibold text-zinc-500">
                        Rata-rata Skor ({rumSummary.totalSamples} sesi)
                      </span>
                      <p className="text-2xl font-extrabold text-[#141417] m-0 mt-1 tabular-nums">
                        {rumSummary.avgScore}/100
                      </p>
                      <span className="text-[11px] font-bold text-emerald-600">
                        CLS Avg: {rumSummary.avgCls}
                      </span>
                    </div>

                    <div className="rounded-2xl bg-[#f7f8fa] border border-[#efeff2] p-4">
                      <span className="text-xs font-semibold text-zinc-500">
                        Edge TTFB (P50 / P95)
                      </span>
                      <p className="text-2xl font-extrabold text-[#141417] m-0 mt-1 font-mono">
                        {rumSummary.p50TtfbMs}ms
                      </p>
                      <span className="text-[11px] font-mono text-zinc-500">
                        P95: {rumSummary.p95TtfbMs} ms
                      </span>
                    </div>

                    <div className="rounded-2xl bg-[#f7f8fa] border border-[#efeff2] p-4">
                      <span className="text-xs font-semibold text-zinc-500">
                        First Paint FCP (P50 / P95)
                      </span>
                      <p className="text-2xl font-extrabold text-[#141417] m-0 mt-1 font-mono">
                        {rumSummary.p50FcpMs}ms
                      </p>
                      <span className="text-[11px] font-mono text-zinc-500">
                        P95: {rumSummary.p95FcpMs} ms
                      </span>
                    </div>

                    <div className="rounded-2xl bg-[#f7f8fa] border border-[#efeff2] p-4">
                      <span className="text-xs font-semibold text-zinc-500">
                        Largest Paint LCP (P50 / P95)
                      </span>
                      <p className="text-2xl font-extrabold text-[#141417] m-0 mt-1 font-mono">
                        {rumSummary.p50LcpMs}ms
                      </p>
                      <span className="text-[11px] font-mono text-zinc-500">
                        P95: {rumSummary.p95LcpMs} ms
                      </span>
                    </div>
                  </div>

                  {/* Distribution by Cloudflare Edge PoP & Per-Route Performance */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="rounded-2xl bg-[#f7f8fa] border border-[#efeff2] p-4 space-y-3">
                      <span className="text-xs font-extrabold text-[#141417] block">
                        Distribusi Cloudflare Edge PoP Pengunjung
                      </span>
                      <div className="space-y-2.5">
                        {rumSummary.coloDistribution.map((c) => (
                          <div key={c.colo} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-[#141417]">{c.location}</span>
                              <span className="font-mono text-zinc-600 font-semibold">
                                {c.count} sesi ({c.pct}%) • {c.avgTtfbMs}ms
                              </span>
                            </div>
                            <div className="w-full h-2 rounded-full adm-hatched-track overflow-hidden">
                              <div
                                className="h-full rounded-full adm-accent-fill"
                                style={{ width: `${Math.max(6, c.pct)}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[#f7f8fa] border border-[#efeff2] p-4 space-y-3">
                      <span className="text-xs font-extrabold text-[#141417] block">
                        Kecepatan Halaman Berdasarkan Route Publik
                      </span>
                      <div className="space-y-2">
                        {rumSummary.routeBreakdown.slice(0, 6).map((rt) => (
                          <div
                            key={rt.path}
                            className="bg-white rounded-xl border border-[#ebecef] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
                          >
                            <div className="min-w-0">
                              <span className="font-mono font-bold text-[#141417] truncate block">
                                {rt.path}
                              </span>
                              <span className="text-[10.5px] text-zinc-400">
                                {rt.count} sampel
                              </span>
                            </div>
                            <div className="flex items-center gap-2 sm:gap-3 shrink-0 font-mono text-[11px] sm:text-xs">
                              <span className="text-zinc-500">TTFB {rt.avgTtfbMs}ms</span>
                              <span className="font-bold text-[#141417]">
                                LCP {rt.avgLcpMs}ms
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[11px]">
                                {rt.avgScore}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
