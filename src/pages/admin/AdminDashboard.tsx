import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Briefcase,
  Check,
  CheckCircle2,
  Database,
  ExternalLink,
  FileText,
  FolderOpen,
  Globe,
  HardDrive,
  MessageSquare,
  RefreshCw,
  ScrollText,
  Share2,
  Shield,
  Sparkles,
  StickyNote,
  TrendingUp,
  Trophy,
  Wrench,
} from 'lucide-react';
import {
  ADMIN_PATH,
  formatBytes,
  getAchievements,
  getAllSocialPosts,
  getCompetitions,
  getCVSettings,
  getExperiences,
  getProjects,
  getSupabaseUsage,
  supabase,
  type SupabaseUsageSummary,
} from '@/lib/supabase';
import { getLogs, type LogEntry } from '@/lib/logger';
import { computeRealAnalyticsMetrics, type AnalyticsSummary } from '@/lib/ga';
import { useMaintenance } from '@/hooks/useMaintenance';

interface DashboardStats {
  projects: number;
  achievements: number;
  experiences: number;
  competitions: number;
  guestbookTotal: number;
  guestbookUnreplied: number;
  socialPosts: number;
  hasCvEn: boolean;
  hasCvId: boolean;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    projects: 0,
    achievements: 0,
    experiences: 0,
    competitions: 0,
    guestbookTotal: 0,
    guestbookUnreplied: 0,
    socialPosts: 0,
    hasCvEn: false,
    hasCvId: false,
  });
  const [recentLogs, setRecentLogs] = useState<LogEntry[]>([]);
  const [analyticsMetrics, setAnalyticsMetrics] = useState<AnalyticsSummary>(
    computeRealAnalyticsMetrics([], '7d')
  );
  const [loading, setLoading] = useState(true);
  const [usage, setUsage] = useState<SupabaseUsageSummary | null>(null);
  const [usageLoading, setUsageLoading] = useState(true);
  const { settings: maintenanceSettings, loading: maintenanceLoading } = useMaintenance();

  const [scratchpad, setScratchpad] = useState<string>(() => {
    return localStorage.getItem('admin_scratchpad_notes') || '';
  });
  const [scratchpadSaved, setScratchpadSaved] = useState(false);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 4 && hour < 11) return 'Selamat Pagi';
    if (hour >= 11 && hour < 15) return 'Selamat Siang';
    if (hour >= 15 && hour < 18) return 'Selamat Sore';
    return 'Selamat Malam';
  };

  const fetchUsageData = useCallback(async () => {
    setUsageLoading(true);
    try {
      const summary = await getSupabaseUsage();
      setUsage(summary);
    } catch (err) {
      console.error('Error measuring Supabase usage:', err);
    } finally {
      setUsageLoading(false);
    }
  }, []);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    void fetchUsageData();
    try {
      const [
        projectsRes,
        achievementsRes,
        experiencesRes,
        competitionsRes,
        logsRes,
        cvRes,
        socialRes,
        guestbookRes,
      ] = await Promise.allSettled([
        getProjects(),
        getAchievements(),
        getExperiences(),
        getCompetitions(),
        getLogs(),
        getCVSettings(),
        getAllSocialPosts(),
        supabase.from('guestbook').select('id, reply'),
      ]);

      const projects = projectsRes.status === 'fulfilled' ? projectsRes.value : [];
      const achievements = achievementsRes.status === 'fulfilled' ? achievementsRes.value : [];
      const experiences = experiencesRes.status === 'fulfilled' ? experiencesRes.value : [];
      const competitions = competitionsRes.status === 'fulfilled' ? competitionsRes.value : [];
      const logsResult =
        logsRes.status === 'fulfilled' ? logsRes.value : { logs: [], source: 'local' as const };
      const cvSettings = cvRes.status === 'fulfilled' ? cvRes.value : [];
      const socialPosts = socialRes.status === 'fulfilled' ? socialRes.value : [];
      const guestbookData =
        guestbookRes.status === 'fulfilled' && Array.isArray(guestbookRes.value.data)
          ? (guestbookRes.value.data as Array<{ id: string; reply?: string | null }>)
          : [];

      const realLogs = logsResult.logs || [];
      const unrepliedCount = guestbookData.filter((m) => !m.reply).length;

      const cvEn = cvSettings.find((c) => c.id === 'cv_en')?.url;
      const cvId = cvSettings.find((c) => c.id === 'cv_id')?.url;

      setStats({
        projects: projects.length,
        achievements: achievements.length,
        experiences: experiences.length,
        competitions: competitions.length,
        guestbookTotal: guestbookData.length,
        guestbookUnreplied: unrepliedCount,
        socialPosts: socialPosts.length,
        hasCvEn: !!cvEn && cvEn.length > 5,
        hasCvId: !!cvId && cvId.length > 5,
      });

      setRecentLogs(realLogs.slice(0, 4));
      setAnalyticsMetrics(computeRealAnalyticsMetrics(realLogs, '7d'));
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, [fetchUsageData]);

  useEffect(() => {
    fetchDashboardData();

    const interval = setInterval(() => {
      fetchDashboardData();
    }, 60000);

    return () => clearInterval(interval);
  }, [fetchDashboardData]);

  const handleScratchpadChange = (val: string) => {
    setScratchpad(val);
    localStorage.setItem('admin_scratchpad_notes', val);
    setScratchpadSaved(true);
    setTimeout(() => setScratchpadSaved(false), 2000);
  };

  const kpiCards = [
    {
      label: 'Projects',
      value: stats.projects,
      icon: FolderOpen,
      color: 'card-violet',
      link: `/${ADMIN_PATH}/projects`,
      badge: 'Portofolio Utama',
      pillTone: 'stat-pill-blue',
    },
    {
      label: 'Achievements',
      value: stats.achievements,
      icon: Trophy,
      color: 'card-amber',
      link: `/${ADMIN_PATH}/achievements`,
      badge: 'Penghargaan & Sertifikat',
      pillTone: 'stat-pill-amber',
    },
    {
      label: 'Karir & Lomba',
      value: stats.experiences + stats.competitions,
      icon: Briefcase,
      color: 'card-emerald',
      link: `/${ADMIN_PATH}/experience`,
      badge: `${stats.experiences} Karir • ${stats.competitions} Lomba`,
      pillTone: 'stat-pill-emerald',
    },
    {
      label: 'Guestbook',
      value: stats.guestbookTotal,
      icon: MessageSquare,
      color: 'card-cyan',
      link: `/${ADMIN_PATH}/guestbook`,
      badge:
        stats.guestbookUnreplied > 0
          ? `${stats.guestbookUnreplied} Belum Dibalas`
          : 'Semua Dibalas',
      pillTone: stats.guestbookUnreplied > 0 ? 'stat-pill-amber' : 'stat-pill-emerald',
    },
  ];

  const quickActions = [
    { label: 'Kelola Projects', to: `/${ADMIN_PATH}/projects`, icon: FolderOpen, color: '#2563eb' },
    {
      label: 'Balas Guestbook',
      to: `/${ADMIN_PATH}/guestbook`,
      icon: MessageSquare,
      color: '#0ea5e9',
      alertBadge: stats.guestbookUnreplied,
    },
    { label: 'Social Feed', to: `/${ADMIN_PATH}/social-feed`, icon: Share2, color: '#f43f5e' },
    { label: 'Tautan CV', to: `/${ADMIN_PATH}/cv`, icon: FileText, color: '#10b981' },
    { label: 'Mode Maintenance', to: `/${ADMIN_PATH}/maintenance`, icon: Wrench, color: '#d97706' },
    { label: 'Analytics GA4', to: `/${ADMIN_PATH}/analytics`, icon: BarChart3, color: '#6366f1' },
  ];

  const dbUsagePct = ((usage?.dbBytes ?? 0) / (usage?.dbLimitBytes || 1)) * 100;
  const storageUsagePct = ((usage?.storageBytes ?? 0) / (usage?.storageLimitBytes || 1)) * 100;

  return (
    <div className="dashboard-page">
      {/* 1. Welcome Banner */}
      <div className="dashboard-banner">
        <div className="banner-content">
          <div className="banner-text w-full">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap mb-2.5 sm:mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10.5px] sm:text-xs font-bold bg-blue-500/10 text-blue-600 border border-blue-500/20">
                <Sparkles size={11} className="animate-pulse shrink-0" />
                <span>Command Center • v2.0</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10.5px] sm:text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                <span>Supabase Live</span>
              </span>
              <Link
                to={`/${ADMIN_PATH}/maintenance`}
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10.5px] sm:text-xs font-bold border transition-opacity hover:opacity-90 ${
                  maintenanceLoading
                    ? 'bg-slate-100 text-slate-600 border-slate-200'
                    : maintenanceSettings.is_enabled
                      ? 'bg-amber-50 text-amber-800 border-amber-300'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    maintenanceLoading
                      ? 'bg-slate-400'
                      : maintenanceSettings.is_enabled
                        ? 'bg-amber-500 animate-ping'
                        : 'bg-emerald-500'
                  }`}
                />
                <span>
                  {maintenanceLoading
                    ? 'Cek Status Web...'
                    : maintenanceSettings.is_enabled
                      ? 'Website: Mode Maintenance'
                      : 'Website: Jalan Normal'}
                </span>
              </Link>
            </div>
            <h2 className="banner-title">{getGreeting()}, Rakha! 👋</h2>
            <p className="banner-subtitle">
              Pusat kendali portofolio — pantau metrik konten, trafik pengunjung, kapasitas database &amp; storage, serta aktivitas sistem secara real-time.
            </p>
            <div className="grid grid-cols-2 sm:flex items-center gap-2 sm:gap-2.5 mt-3.5 sm:mt-4 w-full sm:w-auto">
              <a
                href="/"
                target="_blank"
                rel="noreferrer"
                className="btn-primary text-[11px] sm:text-xs !py-2 !px-3 sm:!px-3.5 inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <ExternalLink size={13} className="shrink-0" />
                <span>Lihat Portofolio</span>
              </a>
              <button
                type="button"
                onClick={fetchDashboardData}
                className="btn-secondary text-[11px] sm:text-xs !py-2 !px-3 sm:!px-3.5 inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                disabled={loading}
              >
                <RefreshCw size={13} className={`shrink-0 ${loading ? 'spin' : ''}`} />
                <span>Sinkron Data</span>
              </button>
            </div>
          </div>
          <div className="relative hidden md:flex items-center justify-center shrink-0">
            <img
              src="/Coura - Idea.webp"
              alt="Coura Mascot"
              className="w-28 h-auto drop-shadow-md select-none pointer-events-none hover:rotate-6 transition-transform"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <Activity size={72} className="banner-icon absolute opacity-20 -z-10" />
          </div>
        </div>
      </div>

      {/* 2. KPI Indikator Utama */}
      <div className="stats-grid">
        {kpiCards.map((card) => (
          <Link key={card.label} to={card.link} className={`stat-card ${card.color}`}>
            <div className="stat-card-top">
              <p className="stat-label">{card.label}</p>
              <div className="stat-icon-wrap">
                <card.icon size={19} />
              </div>
            </div>
            <div className="stat-value-row">
              <p className="stat-value">
                {loading ? (
                  <span className="inline-block h-6 w-12 sm:h-7 sm:w-14 rounded-md bg-slate-200 animate-pulse align-middle" />
                ) : (
                  card.value
                )}
              </p>
              <TrendingUp size={15} className="stat-trend" />
            </div>
            {card.badge && (
              <div className="stat-footer">
                <span className={`stat-pill ${card.pillTone || 'stat-pill-slate'}`}>
                  {card.badge}
                </span>
              </div>
            )}
          </Link>
        ))}
      </div>

      {/* 3. Pusat Aksi Cepat Admin (langsung di bawah KPI Indikator) */}
      <div className="analytics-card">
        <div className="analytics-card-title flex-wrap gap-2 !mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Sparkles size={15} />
            </div>
            <span className="font-bold text-sm sm:text-base">Aksi Cepat Admin</span>
          </div>
          <span className="text-[11px] text-slate-400 font-medium">
            Navigasi pintas ke modul pengelolaan
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
          {quickActions.map((action) => (
            <Link
              key={action.label}
              to={action.to}
              className="bg-slate-50/80 hover:bg-white rounded-xl border border-slate-200/80 p-3 hover:border-blue-400 hover:shadow-sm transition-all flex flex-col items-center text-center relative group"
            >
              {action.alertBadge && action.alertBadge > 0 ? (
                <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center shadow-sm">
                  {action.alertBadge}
                </span>
              ) : null}
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center mb-1.5 transition-transform group-hover:scale-110"
                style={{ background: action.color + '15', color: action.color }}
              >
                <action.icon size={17} />
              </div>
              <span className="text-[11px] sm:text-xs font-bold text-slate-800 line-clamp-1 leading-tight">
                {action.label}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* 4. Telemetri GA4 & Aktivitas Terbaru Website */}
      <div className="analytics-grid-2">
        {/* Analytics Card Preview */}
        <div className="analytics-card flex flex-col justify-between">
          <div>
            <div className="analytics-card-title flex-wrap gap-2">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <BarChart3 size={16} />
                </div>
                <span className="font-bold text-sm sm:text-base leading-snug">
                  Telemetri &amp; Lalu Lintas (GA4)
                </span>
              </div>
              <Link
                to={`/${ADMIN_PATH}/analytics`}
                className="text-[11px] sm:text-xs text-blue-600 font-bold hover:underline inline-flex items-center gap-1 bg-blue-50 px-2.5 py-1 rounded-lg shrink-0 whitespace-nowrap"
              >
                Detail <ArrowRight size={12} />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mb-3">
              <div className="bg-slate-50/80 p-3 sm:p-3.5 rounded-xl border border-slate-200/60 min-w-0">
                <p className="text-[11px] sm:text-xs font-semibold text-slate-500 mb-1 truncate">
                  Aktif (5m)
                </p>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="relative flex h-2.5 w-2.5 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                  </span>
                  <span className="font-extrabold text-slate-900 text-lg sm:text-xl tracking-tight">
                    {analyticsMetrics.activeUsersNow}
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-emerald-600 font-bold">Live</span>
                </div>
              </div>
              <div className="bg-slate-50/80 p-3 sm:p-3.5 rounded-xl border border-slate-200/60 min-w-0">
                <p className="text-[11px] sm:text-xs font-semibold text-slate-500 mb-1 truncate">
                  Pageviews (7H)
                </p>
                <span className="font-extrabold text-slate-900 text-lg sm:text-xl tracking-tight">
                  {analyticsMetrics.totalPageviews.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mb-3">
              <div className="bg-slate-50/60 px-3 py-2 rounded-xl border border-slate-200/60 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">Social Feed</span>
                <span className="font-bold text-slate-800">{stats.socialPosts} Post</span>
              </div>
              <div className="bg-slate-50/60 px-3 py-2 rounded-xl border border-slate-200/60 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">CV EN / ID</span>
                <span
                  className={`font-bold ${
                    stats.hasCvEn && stats.hasCvId ? 'text-emerald-600' : 'text-amber-600'
                  }`}
                >
                  {stats.hasCvEn && stats.hasCvId ? 'Lengkap' : 'Sebagian'}
                </span>
              </div>
            </div>
          </div>

          <div className="text-[11px] sm:text-xs text-slate-600 bg-blue-50/60 border border-blue-100 p-2.5 sm:p-3 rounded-xl flex items-center justify-between flex-wrap gap-2">
            <span className="flex items-center gap-1.5 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block shrink-0" />
              Status GA4: <strong className="text-emerald-700">Aktif &amp; Merekam</strong>
            </span>
            <span className="text-[10.5px] sm:text-[11px] text-slate-400 font-mono">Sync: Tiap 60s</span>
          </div>
        </div>

        {/* Website Activity Logs Stream */}
        <div className="analytics-card flex flex-col justify-between">
          <div>
            <div className="analytics-card-title flex-wrap gap-2">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0">
                  <ScrollText size={16} />
                </div>
                <span className="font-bold text-sm sm:text-base leading-snug">
                  Aktivitas Terbaru Website
                </span>
              </div>
              <Link
                to={`/${ADMIN_PATH}/logs`}
                className="text-[11px] sm:text-xs text-blue-600 font-bold hover:underline inline-flex items-center gap-1 bg-blue-50 px-2.5 py-1 rounded-lg shrink-0 whitespace-nowrap"
              >
                Semua Log <ArrowRight size={12} />
              </Link>
            </div>

            <div className="flex flex-col gap-2">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 animate-pulse"
                  >
                    <div className="h-5 w-14 rounded-md bg-slate-200 shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3.5 w-3/4 rounded bg-slate-200" />
                      <div className="h-2.5 w-1/2 rounded bg-slate-100" />
                    </div>
                  </div>
                ))
              ) : recentLogs.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">
                  Belum ada aktivitas yang dicatat.
                </p>
              ) : (
                recentLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-start gap-2.5 text-xs p-2.5 rounded-xl bg-slate-50/90 border border-slate-200/60 hover:bg-slate-100/80 transition-colors"
                  >
                    <span
                      className={`px-2 py-0.5 rounded-md font-bold text-[10px] uppercase tracking-wide shrink-0 ${
                        log.level === 'SUCCESS'
                          ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                          : log.level === 'WARNING'
                          ? 'bg-amber-100 text-amber-700 border border-amber-200'
                          : log.level === 'ERROR'
                          ? 'bg-rose-100 text-rose-700 border border-rose-200'
                          : 'bg-blue-100 text-blue-700 border border-blue-200'
                      }`}
                    >
                      {log.level}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-800 m-0 truncate">{log.action}</p>
                      <p className="text-slate-400 m-0 text-[11px] truncate">
                        {new Date(log.created_at).toLocaleTimeString('id-ID')} •{' '}
                        {log.page_url || '/'}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 5. Kapasitas Database & Cloud Storage (Supabase) */}
      <div className="analytics-grid-2">
        {/* Database Usage Card */}
        <div className="analytics-card flex flex-col justify-between">
          <div>
            <div className="analytics-card-title flex-wrap gap-2">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Database size={16} />
                </div>
                <span className="font-bold text-sm sm:text-base leading-snug">
                  Kapasitas Database (Postgres)
                </span>
              </div>
              <span className="text-[10.5px] sm:text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 shrink-0">
                {usage?.source === 'rpc' ? 'Postgres Exact' : 'Estimasi Data Tabel'}
              </span>
            </div>

            {usageLoading && !usage ? (
              <div className="space-y-3 py-2 animate-pulse">
                <div className="h-7 w-32 rounded-lg bg-slate-200" />
                <div className="h-2.5 w-full rounded-full bg-slate-100" />
                <div className="grid grid-cols-2 gap-2">
                  <div className="h-12 rounded-xl bg-slate-100" />
                  <div className="h-12 rounded-xl bg-slate-100" />
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-baseline justify-between gap-2 mb-2 flex-wrap">
                  <div className="flex items-baseline gap-2">
                    <span className="font-extrabold text-slate-900 text-2xl tracking-tight">
                      {formatBytes(usage?.dbBytes ?? 0)}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      / {formatBytes(usage?.dbLimitBytes ?? 500 * 1024 * 1024)}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold text-emerald-700">
                    {dbUsagePct.toFixed(3)}%
                  </span>
                </div>

                <div className="w-full bg-slate-100 rounded-full h-2.5 mb-3 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-emerald-500 to-teal-500 h-2.5 rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(dbUsagePct, (usage?.dbBytes ?? 0) > 0 ? 1.5 : 0)
                      )}%`,
                    }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {(usage?.tables ?? []).slice(0, 4).map((tbl) => (
                    <div
                      key={tbl.table}
                      className="bg-slate-50/90 border border-slate-200/70 rounded-xl px-3 py-2 flex items-center justify-between gap-2 min-w-0"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-mono font-bold text-slate-700 truncate m-0">
                          {tbl.table}
                        </p>
                        <p className="text-[10px] text-slate-400 m-0">
                          {tbl.rows.toLocaleString('id-ID')} baris
                        </p>
                      </div>
                      <span className="text-[11px] font-bold text-slate-800 shrink-0">
                        {formatBytes(tbl.bytes)}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 gap-2 flex-wrap">
            <span>
              Total{' '}
              <strong className="text-slate-700">
                {(usage?.totalRows ?? 0).toLocaleString('id-ID')}
              </strong>{' '}
              baris di <strong className="text-slate-700">{usage?.tables.length ?? 0}</strong> tabel
            </span>
            <button
              type="button"
              onClick={fetchUsageData}
              disabled={usageLoading}
              className="text-blue-600 hover:underline font-semibold inline-flex items-center gap-1"
            >
              <RefreshCw size={11} className={usageLoading ? 'spin' : ''} />
              Hitung Ulang
            </button>
          </div>
        </div>

        {/* Cloud Storage Usage Card */}
        <div className="analytics-card flex flex-col justify-between">
          <div>
            <div className="analytics-card-title flex-wrap gap-2">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <HardDrive size={16} />
                </div>
                <span className="font-bold text-sm sm:text-base leading-snug">
                  Kapasitas Cloud Storage
                </span>
              </div>
              <span className="text-[10.5px] sm:text-[11px] font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200 shrink-0">
                {usage?.totalFiles ?? 0} File Aktif
              </span>
            </div>

            {usageLoading && !usage ? (
              <div className="space-y-3 py-2 animate-pulse">
                <div className="h-7 w-32 rounded-lg bg-slate-200" />
                <div className="h-2.5 w-full rounded-full bg-slate-100" />
                <div className="grid grid-cols-3 gap-2">
                  <div className="h-12 rounded-xl bg-slate-100" />
                  <div className="h-12 rounded-xl bg-slate-100" />
                  <div className="h-12 rounded-xl bg-slate-100" />
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-baseline justify-between gap-2 mb-2 flex-wrap">
                  <div className="flex items-baseline gap-2">
                    <span className="font-extrabold text-slate-900 text-2xl tracking-tight">
                      {formatBytes(usage?.storageBytes ?? 0)}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      / {formatBytes(usage?.storageLimitBytes ?? 1024 * 1024 * 1024)}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold text-blue-700">
                    {storageUsagePct.toFixed(3)}%
                  </span>
                </div>

                <div className="w-full bg-slate-100 rounded-full h-2.5 mb-3 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-blue-600 to-sky-400 h-2.5 rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(storageUsagePct, (usage?.storageBytes ?? 0) > 0 ? 1.5 : 0)
                      )}%`,
                    }}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(usage?.buckets ?? []).map((b) => (
                    <div
                      key={b.bucket}
                      className="bg-slate-50/90 border border-slate-200/70 rounded-xl px-3 py-2 flex items-center justify-between gap-2 min-w-0"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-mono font-bold text-slate-700 truncate m-0">
                          /{b.bucket}
                        </p>
                        <p className="text-[10px] text-slate-400 m-0">{b.files} file</p>
                      </div>
                      <span className="text-[11px] font-bold text-slate-800 shrink-0">
                        {formatBytes(b.bytes)}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 gap-2 flex-wrap">
            <span>
              Total terpakai:{' '}
              <strong className="text-slate-700">
                {formatBytes((usage?.dbBytes ?? 0) + (usage?.storageBytes ?? 0))}
              </strong>{' '}
              (DB + Storage)
            </span>
            <span className="font-mono text-[10.5px] text-slate-400">
              {usage?.measuredAt
                ? `Update ${new Date(usage.measuredAt).toLocaleTimeString('id-ID')}`
                : 'Memindai...'}
            </span>
          </div>
        </div>
      </div>

      {/* 6. Admin Quick Scratchpad */}
      <div className="analytics-card flex flex-col justify-between">
        <div>
          <div className="analytics-card-title flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <StickyNote size={17} />
              </div>
              <span className="font-bold text-sm sm:text-base">Admin Quick Scratchpad</span>
            </div>
            <div className="flex items-center gap-2">
              {scratchpadSaved && (
                <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1 animate-pulse">
                  <Check size={12} /> Tersimpan
                </span>
              )}
              <span className="text-[11px] text-slate-400 font-mono">
                {scratchpad.length} karakter
              </span>
            </div>
          </div>

          <textarea
            value={scratchpad}
            onChange={(e) => handleScratchpadChange(e.target.value)}
            placeholder="Catatan cepat admin (tersimpan otomatis di browser lokal)&#10;• Tambahkan screenshot project terbaru&#10;• Balas pesan guestbook yang masuk&#10;• Perbarui link sertifikat"
            className="form-textarea min-h-[110px] text-xs font-sans text-slate-800 leading-relaxed bg-amber-50/20 border-amber-200/80 focus:border-amber-400 focus:bg-white"
          />
        </div>

        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 gap-2">
          <span>Tersimpan lokal di perangkat Anda.</span>
          {scratchpad && (
            <button
              type="button"
              onClick={() => handleScratchpadChange('')}
              className="text-rose-600 hover:text-rose-800 font-bold underline"
            >
              Hapus Catatan
            </button>
          )}
        </div>
      </div>

      {/* 7. Status Operasional Website & Arsitektur Layanan */}
      <div className="dashboard-info space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="section-title !mb-0">Status Website &amp; Arsitektur Layanan</h3>
          <Link
            to={`/${ADMIN_PATH}/maintenance`}
            className="text-[11px] sm:text-xs text-blue-600 font-bold hover:underline inline-flex items-center gap-1 bg-blue-50 px-2.5 py-1 rounded-lg shrink-0 whitespace-nowrap"
          >
            Kelola Maintenance <ArrowRight size={12} />
          </Link>
        </div>

        {/* Status Operasional Website Banner (Normal vs Maintenance) */}
        <div
          className={`p-3.5 sm:p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            maintenanceLoading
              ? 'bg-slate-50 border-slate-200'
              : maintenanceSettings.is_enabled
                ? 'bg-amber-50/80 border-amber-300'
                : 'bg-emerald-50/70 border-emerald-200'
          }`}
        >
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                maintenanceLoading
                  ? 'bg-slate-200 text-slate-600'
                  : maintenanceSettings.is_enabled
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {maintenanceSettings.is_enabled ? <Wrench size={19} /> : <Globe size={19} />}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-xs sm:text-sm font-extrabold text-slate-900 m-0">
                  {maintenanceLoading
                    ? 'Memeriksa Status Website...'
                    : maintenanceSettings.is_enabled
                      ? 'Website Sedang Dalam Mode Maintenance'
                      : 'Website Berjalan Normal (Online)'}
                </p>
                {!maintenanceLoading && (
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                      maintenanceSettings.is_enabled
                        ? 'bg-amber-200/80 text-amber-900'
                        : 'bg-emerald-200/70 text-emerald-900'
                    }`}
                  >
                    {maintenanceSettings.is_enabled ? (
                      <>
                        <Wrench size={10} /> Maintenance Aktif
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={10} /> Operasional Normal
                      </>
                    )}
                  </span>
                )}
              </div>
              <p className="text-[11px] sm:text-xs text-slate-600 m-0 mt-0.5">
                {maintenanceLoading
                  ? 'Menghubungkan ke konfigurasi status sistem...'
                  : maintenanceSettings.is_enabled
                    ? `Pengunjung publik dialihkan ke halaman perbaikan (${
                        maintenanceSettings.apply_to_bio
                          ? 'Web Portofolio & Bio Hub dikunci'
                          : 'Hanya Web Portofolio dikunci, Bio Hub tetap online'
                      }).`
                    : 'Seluruh halaman publik portofolio (mrakha.my.id) dan Bio Hub (bio.mrakha.my.id) dapat diakses normal oleh pengunjung.'}
              </p>
            </div>
          </div>

          <Link
            to={`/${ADMIN_PATH}/maintenance`}
            className={`text-[11px] sm:text-xs font-bold px-3.5 py-2 rounded-xl border transition-all inline-flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap ${
              maintenanceSettings.is_enabled
                ? 'bg-amber-600 hover:bg-amber-700 text-white border-amber-700'
                : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200'
            }`}
          >
            <Wrench size={13} />
            <span>{maintenanceSettings.is_enabled ? 'Matikan Maintenance' : 'Atur Maintenance'}</span>
          </Link>
        </div>

        {/* Status Arsitektur Cloud (4 Tile Sejajar) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          <div className="bg-slate-50/80 p-3 sm:p-3.5 rounded-xl border border-slate-200/80 flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Database size={16} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-semibold uppercase m-0 truncate">
                Database
              </p>
              <p className="text-[11px] sm:text-xs font-bold text-slate-900 flex items-center gap-1.5 m-0 truncate">
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <span className="truncate">
                  {usage ? formatBytes(usage.dbBytes) : 'Supabase DB'}
                </span>
              </p>
            </div>
          </div>

          <div className="bg-slate-50/80 p-3 sm:p-3.5 rounded-xl border border-slate-200/80 flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <HardDrive size={16} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-semibold uppercase m-0 truncate">
                Cloud Storage
              </p>
              <p className="text-[11px] sm:text-xs font-bold text-slate-900 flex items-center gap-1.5 m-0 truncate">
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-blue-500 shrink-0" />
                <span className="truncate">
                  {usage ? formatBytes(usage.storageBytes) : 'CV & Assets'}
                </span>
              </p>
            </div>
          </div>

          <div className="bg-slate-50/80 p-3 sm:p-3.5 rounded-xl border border-slate-200/80 flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Shield size={16} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-semibold uppercase m-0 truncate">
                Autentikasi
              </p>
              <p className="text-[11px] sm:text-xs font-bold text-slate-900 flex items-center gap-1.5 m-0 truncate">
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-indigo-500 shrink-0" />
                <span className="truncate">JWT Active</span>
              </p>
            </div>
          </div>

          <div className="bg-slate-50/80 p-3 sm:p-3.5 rounded-xl border border-slate-200/80 flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0">
              <Activity size={16} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-semibold uppercase m-0 truncate">
                Telemetri
              </p>
              <p className="text-[11px] sm:text-xs font-bold text-slate-900 flex items-center gap-1.5 m-0 truncate">
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-cyan-500 shrink-0" />
                <span className="truncate">GA4 + Logs</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
