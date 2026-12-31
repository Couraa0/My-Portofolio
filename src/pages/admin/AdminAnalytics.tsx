import { useState, useEffect, useCallback } from 'react';
import {
  BarChart3,
  Users,
  Eye,
  Clock,
  ExternalLink,
  Save,
  CheckCircle2,
  TrendingUp,
  Activity,
  Layers,
  Settings,
  RefreshCw,
  Smartphone,
  Globe2,
  Calendar,
} from 'lucide-react';
import { AdminFilterSelect } from '@/components/admin/AdminFilterBar';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  getGAMeasurementId,
  setGAMeasurementId,
  computeRealAnalyticsMetrics,
  type AnalyticsSummary,
} from '@/lib/ga';
import { Skeleton } from '@/components/ui/skeleton';
import { getLogs, type LogEntry } from '@/lib/logger';
import { toast } from 'sonner';

export default function AdminAnalytics() {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('7d');
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [metrics, setMetrics] = useState<AnalyticsSummary>(computeRealAnalyticsMetrics([], '7d'));
  const [gaId, setGaId] = useState<string>(getGAMeasurementId());
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [lastSync, setLastSync] = useState<Date>(new Date());
  const [loading, setLoading] = useState(true);

  // Fetch real logs and recompute metrics
  const refreshAnalyticsData = useCallback(async () => {
    try {
      const { logs: realLogs } = await getLogs();
      setLogs(realLogs);
      setMetrics(computeRealAnalyticsMetrics(realLogs, timeRange));
      setLastSync(new Date());
    } catch (err) {
      console.error('Error computing analytics:', err);
    } finally {
      setLoading(false);
    }
  }, [timeRange]);

  // Auto-refresh analytics every 60 seconds
  useEffect(() => {
    refreshAnalyticsData();

    const interval = setInterval(() => {
      refreshAnalyticsData();
    }, 60000);

    return () => clearInterval(interval);
  }, [refreshAnalyticsData]);

  const handleSaveGaId = (e: React.FormEvent) => {
    e.preventDefault();
    setGAMeasurementId(gaId);
    setSavedSuccess(true);
    toast.success('Google Analytics Measurement ID berhasil diperbarui!');
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="admin-section">
      {/* KPI Cards Grid (Top Summary Row) */}
      <div className="stats-grid">
        {/* Realtime Active */}
        <div className="stat-card card-cyan">
          <div className="stat-card-top">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="stat-label">Aktif (5m)</span>
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            </div>
            <div className="stat-icon-wrap">
              <Activity size={18} className="spin" style={{ animationDuration: '3s' }} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value">
              {loading ? (
                <Skeleton className="h-7 w-16 rounded-lg inline-block align-middle" />
              ) : (
                metrics.activeUsersNow
              )}
            </p>
            <TrendingUp size={15} className="stat-trend" />
          </div>
          <div className="stat-footer">
            <span className="stat-pill stat-pill-emerald">Realtime</span>
          </div>
        </div>

        {/* Total Pageviews */}
        <div className="stat-card card-violet">
          <div className="stat-card-top">
            <p className="stat-label">Total Pageviews</p>
            <div className="stat-icon-wrap">
              <Eye size={18} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value">
              {loading ? (
                <Skeleton className="h-7 w-20 rounded-lg inline-block align-middle" />
              ) : (
                metrics.totalPageviews.toLocaleString('id-ID')
              )}
            </p>
            <TrendingUp size={15} className="stat-trend" />
          </div>
          <div className="stat-footer">
            <span className="stat-pill stat-pill-blue">Kunjungan</span>
          </div>
        </div>

        {/* Unique Visitors */}
        <div className="stat-card card-indigo">
          <div className="stat-card-top">
            <p className="stat-label">Pengunjung Unik</p>
            <div className="stat-icon-wrap">
              <Users size={18} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value">
              {loading ? (
                <Skeleton className="h-7 w-20 rounded-lg inline-block align-middle" />
              ) : (
                metrics.totalVisitors.toLocaleString('id-ID')
              )}
            </p>
            <TrendingUp size={15} className="stat-trend" />
          </div>
          <div className="stat-footer">
            <span className="stat-pill stat-pill-cyan">Sesi Unik</span>
          </div>
        </div>

        {/* Avg Session Duration */}
        <div className="stat-card card-amber">
          <div className="stat-card-top">
            <p className="stat-label">Durasi Sesi</p>
            <div className="stat-icon-wrap">
              <Clock size={18} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value">
              {loading ? (
                <Skeleton className="h-7 w-16 rounded-lg inline-block align-middle" />
              ) : (
                metrics.avgSessionDuration
              )}
            </p>
            <TrendingUp size={15} className="stat-trend" />
          </div>
          <div className="stat-footer">
            <span className="stat-pill stat-pill-amber">Rata-rata</span>
          </div>
        </div>
      </div>

      {/* Interactive Control Bar (below KPI Summary) */}
      <div className="page-hero">
        <div className="page-hero-inner">
          <div className="page-hero-left">
            <div className="page-hero-meta">
              <span className="count-badge">
                Rentang: {timeRange === '7d' ? '7 Hari' : timeRange === '30d' ? '30 Hari' : '90 Hari'}
              </span>
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border"
                style={{ backgroundColor: '#ecfdf5', borderColor: '#a7f3d0', color: '#047857' }}
              >
                <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                Auto-Sync (60s)
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#f7f8fa] text-zinc-700 border border-[#ebecef]">
                Bounce: {metrics.bounceRate}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-[#f7f8fa] text-zinc-500 border border-[#ebecef]">
                Sync {lastSync.toLocaleTimeString('id-ID')}
              </span>
            </div>
          </div>
          <div className="page-hero-actions">
            <button
              onClick={refreshAnalyticsData}
              className="btn-secondary"
              title="Refresh / Muat Ulang Data Analytics"
              disabled={loading}
            >
              <RefreshCw size={16} className={loading ? 'spin' : ''} />
              Refresh
            </button>
            <AdminFilterSelect
              icon={<Calendar size={14} />}
              value={timeRange}
              onChange={(v) => setTimeRange(v as '7d' | '30d' | '90d')}
              ariaLabel="Rentang waktu statistik"
              options={[
                { value: '7d', label: '7 Hari Terakhir' },
                { value: '30d', label: '30 Hari Terakhir' },
                { value: '90d', label: '90 Hari Terakhir' },
              ]}
            />
            <a
              href="https://analytics.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
              title="Buka Console Google Analytics Resmi"
            >
              <ExternalLink size={16} />
              <span>Console GA</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Traffic Trend Chart */}
      <div className="analytics-card">
        <div className="analytics-card-title">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-full bg-[#f7f8fa] border border-[#ebecef] flex items-center justify-center text-[#141417] shrink-0">
              <BarChart3 size={16} />
            </span>
            <span className="truncate">Tren Lalu Lintas Pengunjung ({timeRange === '7d' ? '7 Hari' : timeRange === '30d' ? '30 Hari' : '90 Hari'})</span>
          </div>
          <div className="flex items-center gap-3 sm:gap-4 text-xs font-semibold flex-wrap">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: 'var(--a-accent)' }}></span>
              Pageviews Real
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full inline-block bg-[#18181b]"></span>
              Pengunjung Unik
            </span>
          </div>
        </div>

        <div className="analytics-chart-scroll">
          <div
            style={{
              width: '100%',
              minWidth: timeRange === '90d' ? '1500px' : timeRange === '30d' ? '860px' : '540px',
              height: 'clamp(235px, 38vw, 320px)',
            }}
          >
            {loading ? (
              <Skeleton className="w-full h-full rounded-[18px]" />
            ) : (
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <AreaChart data={metrics.trafficTrend} margin={{ top: 10, right: 16, left: -4, bottom: 6 }}>
                  <defs>
                    <linearGradient id="colorPageviews" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--a-accent)" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="var(--a-accent)" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#18181b" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#18181b" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#efeff2" vertical={false} />
                  <XAxis
                    dataKey="date"
                    stroke="#9ca0ab"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    interval="preserveStartEnd"
                    minTickGap={16}
                    tickMargin={6}
                  />
                  <YAxis
                    stroke="#9ca0ab"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    width={38}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: '#18181b',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '16px',
                      boxShadow: '0 12px 28px rgba(0,0,0,0.22)',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                    itemStyle={{ color: '#ffffff' }}
                    labelStyle={{ color: '#a1a1aa', marginBottom: 4 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="pageviews"
                    name="Pageviews"
                    stroke="var(--a-accent)"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorPageviews)"
                  />
                  <Area
                    type="monotone"
                    dataKey="visitors"
                    name="Pengunjung Unik"
                    stroke="#18181b"
                    strokeWidth={2.25}
                    fillOpacity={1}
                    fill="url(#colorVisitors)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Grid: Top Pages, Traffic Sources & Devices */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Top Pages */}
        <div className="analytics-card lg:col-span-1">
          <div className="analytics-card-title">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-[#f7f8fa] border border-[#ebecef] flex items-center justify-center text-[#141417]">
                <Layers size={15} />
              </span>
              <span>Halaman Terpopuler</span>
            </div>
            <span className="text-xs text-zinc-400 font-normal">Kunjungan</span>
          </div>

          <div className="flex flex-col gap-3.5">
            {metrics.topPages.map((page, index) => (
              <div key={page.path} className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center text-xs font-medium">
                  <span className="truncate max-w-[200px] text-zinc-800 flex items-center gap-1.5" title={page.title}>
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#18181b] text-white text-[10px] font-extrabold shrink-0">
                      {index + 1}
                    </span>
                    <span className="truncate font-semibold">{page.path}</span>
                  </span>
                  <span className="text-zinc-800 font-bold tabular-nums">{page.views.toLocaleString()} ({page.percentage}%)</span>
                </div>
                <div className="w-full adm-hatched-track rounded-full h-2.5 overflow-hidden p-[1.5px]">
                  <div
                    className="adm-accent-fill h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(6, page.percentage)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Traffic Sources */}
        <div className="analytics-card lg:col-span-1">
          <div className="analytics-card-title">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-[#f7f8fa] border border-[#ebecef] flex items-center justify-center text-[#141417]">
                <Globe2 size={15} />
              </span>
              <span>Sumber Lalu Lintas</span>
            </div>
          </div>

          <div className="flex items-center justify-center py-1" style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={metrics.trafficSources}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="count"
                  nameKey="source"
                >
                  {metrics.trafficSources.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-col gap-2 mt-1">
            {metrics.trafficSources.map((src) => (
              <div key={src.source} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: src.color }} />
                  <span className="truncate text-slate-700 font-medium">{src.source}</span>
                </div>
                <span className="font-bold text-slate-800">{src.percentage}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Device Breakdown */}
        <div className="analytics-card lg:col-span-1">
          <div className="analytics-card-title">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-[#f7f8fa] border border-[#ebecef] flex items-center justify-center text-[#141417]">
                <Smartphone size={15} />
              </span>
              <span>Tipe Perangkat</span>
            </div>
          </div>

          <div className="flex items-center justify-center py-1" style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={metrics.deviceBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="count"
                  nameKey="device"
                >
                  {metrics.deviceBreakdown.map((entry, index) => (
                    <Cell key={`cell-dev-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-col gap-2 mt-1">
            {metrics.deviceBreakdown.map((dev) => (
              <div key={dev.device} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: dev.color }} />
                  <span className="truncate text-slate-700 font-medium">{dev.device}</span>
                </div>
                <span className="font-bold text-slate-800">{dev.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* GA Configuration Box */}
      <div className="analytics-card">
        <div className="analytics-card-title">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-[#f7f8fa] border border-[#ebecef] flex items-center justify-center text-[#141417]">
              <Settings size={15} />
            </span>
            <span>Pengaturan Google Analytics (GA4 Tag ID)</span>
          </div>
        </div>

        <form onSubmit={handleSaveGaId} className="analytics-config-box">
          <p className="text-sm text-slate-600 margin-0">
            Masukkan <strong>Google Analytics 4 Measurement ID</strong> (contoh: <code>G-XXXXXXXXXX</code>) untuk menyambungkan tag pelacak resmi Google Analytics secara otomatis.
          </p>
          <div className="analytics-config-row">
            <div className="input-wrap flex-1">
              <input
                type="text"
                className="form-input"
                placeholder="Contoh: G-XXXXXXXXXX"
                value={gaId}
                onChange={(e) => setGaId(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="btn-primary"
              title={savedSuccess ? 'Tersimpan!' : 'Simpan ID Google Analytics'}
              aria-label="Simpan ID GA"
            >
              {savedSuccess ? <CheckCircle2 size={16} /> : <Save size={16} />}
              <span>{savedSuccess ? 'Tersimpan' : 'Simpan ID'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
