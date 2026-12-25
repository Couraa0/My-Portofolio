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
            <div className="stat-icon-wrap" style={{ background: 'rgba(14, 165, 233, 0.1)', color: '#0ea5e9' }}>
              <Activity size={19} className="spin" style={{ animationDuration: '3s' }} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value">
              {loading ? (
                <Skeleton className="h-7 w-16 bg-slate-200 inline-block align-middle" />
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
            <div className="stat-icon-wrap" style={{ background: 'rgba(37, 99, 235, 0.1)', color: '#2563eb' }}>
              <Eye size={19} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value">
              {loading ? <Skeleton className="h-7 w-20 bg-slate-200" /> : metrics.totalPageviews.toLocaleString('id-ID')}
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
            <div className="stat-icon-wrap" style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1' }}>
              <Users size={19} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value">
              {loading ? <Skeleton className="h-7 w-20 bg-slate-200" /> : metrics.totalVisitors.toLocaleString('id-ID')}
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
            <div className="stat-icon-wrap" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#d97706' }}>
              <Clock size={19} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value">
              {loading ? <Skeleton className="h-7 w-16 bg-slate-200" /> : metrics.avgSessionDuration}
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
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200">
                Bounce: {metrics.bounceRate}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-slate-50 text-slate-600 border border-slate-200">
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
          <div className="flex items-center gap-2 min-w-0">
            <BarChart3 size={20} className="text-blue-600 shrink-0" />
            <span className="truncate">Tren Lalu Lintas Pengunjung ({timeRange === '7d' ? '7 Hari' : timeRange === '30d' ? '30 Hari' : '90 Hari'})</span>
          </div>
          <div className="flex items-center gap-3 sm:gap-4 text-xs font-semibold flex-wrap">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full inline-block shadow-sm" style={{ backgroundColor: '#2563eb' }}></span>
              Pageviews Real
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full inline-block shadow-sm" style={{ backgroundColor: '#0ea5e9' }}></span>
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
              <Skeleton className="w-full h-full rounded-xl bg-slate-100" />
            ) : (
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <AreaChart data={metrics.trafficTrend} margin={{ top: 10, right: 16, left: -4, bottom: 6 }}>
                  <defs>
                    <linearGradient id="colorPageviews" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis
                    dataKey="date"
                    stroke="#94a3b8"
                    fontSize={11}
                    tickLine={false}
                    interval="preserveStartEnd"
                    minTickGap={16}
                    tickMargin={6}
                  />
                  <YAxis
                    stroke="#94a3b8"
                    fontSize={11}
                    tickLine={false}
                    width={38}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="pageviews"
                    name="Pageviews"
                    stroke="#2563eb"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorPageviews)"
                  />
                  <Area
                    type="monotone"
                    dataKey="visitors"
                    name="Pengunjung Unik"
                    stroke="#0ea5e9"
                    strokeWidth={2.5}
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
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Pages */}
        <div className="analytics-card lg:col-span-1">
          <div className="analytics-card-title">
            <div className="flex items-center gap-2">
              <Layers size={18} className="text-blue-600" />
              <span>Halaman Terpopuler</span>
            </div>
            <span className="text-xs text-slate-400 font-normal">Kunjungan</span>
          </div>

          <div className="flex flex-col gap-3.5">
            {metrics.topPages.map((page, index) => (
              <div key={page.path} className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center text-xs font-medium">
                  <span className="truncate max-w-[200px] text-slate-800" title={page.title}>
                    <span className="text-blue-600 font-bold mr-1.5">#{index + 1}</span>
                    {page.path}
                  </span>
                  <span className="text-slate-700 font-bold">{page.views.toLocaleString()} ({page.percentage}%)</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-500 shadow-sm"
                    style={{ width: `${page.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Traffic Sources */}
        <div className="analytics-card lg:col-span-1">
          <div className="analytics-card-title">
            <div className="flex items-center gap-2">
              <Globe2 size={18} className="text-cyan-500" />
              <span>Sumber Lalu Lintas (Referrer)</span>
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
            <div className="flex items-center gap-2">
              <Smartphone size={18} className="text-emerald-500" />
              <span>Tipe Perangkat (Devices)</span>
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
          <div className="flex items-center gap-2">
            <Settings size={18} className="text-emerald-600" />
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
