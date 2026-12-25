import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Award,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Database,
  ExternalLink,
  FileText,
  FolderOpen,
  Globe,
  GraduationCap,
  HardDrive,
  Inbox,
  Info,
  Link2,
  MessageSquare,
  RefreshCw,
  ScrollText,
  Share2,
  Shield,
  Sparkles,
  Tags,
  TrendingUp,
  Trophy,
  Wallet,
  Wrench,
} from 'lucide-react';
import {
  ADMIN_PATH,
  formatBytes,
  getAchievements,
  getAllSocialPosts,
  getCompetitions,
  getCVSettings,
  getEducation,
  getExperiences,
  getProjectCategories,
  getProjects,
  getSupabaseUsage,
  supabase,
  type SupabaseUsageSummary,
} from '@/lib/supabase';
import { getLogs, type LogEntry } from '@/lib/logger';
import { computeRealAnalyticsMetrics, type AnalyticsSummary } from '@/lib/ga';
import { useMaintenance } from '@/hooks/useMaintenance';

interface LogLevelStats {
  total: number;
  info: number;
  success: number;
  warning: number;
  error: number;
}

interface DashboardStats {
  projects: number;
  featuredProjects: number;
  categories: number;
  achievements: number;
  experiences: number;
  competitions: number;
  education: number;
  guestbookTotal: number;
  guestbookUnreplied: number;
  contactTotal: number;
  contactUnread: number;
  socialPosts: number;
  socialLinkedIn: number;
  socialInstagram: number;
  hasCvEn: boolean;
  hasCvId: boolean;
}

function StatusDot({
  color = 'bg-emerald-500',
  pingColor = 'bg-emerald-400',
  ping = false,
  ring = false,
}: {
  color?: string;
  pingColor?: string;
  ping?: boolean;
  ring?: boolean;
}) {
  return (
    <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
      {ping && (
        <span
          className={`animate-ping absolute inline-flex h-full w-full rounded-full ${pingColor} opacity-75`}
        />
      )}
      <span
        className={`relative inline-flex rounded-full h-2 w-2 ${color} ${
          ring ? 'ring-2 ring-white/45' : ''
        }`}
      />
    </span>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    projects: 0,
    featuredProjects: 0,
    categories: 0,
    achievements: 0,
    experiences: 0,
    competitions: 0,
    education: 0,
    guestbookTotal: 0,
    guestbookUnreplied: 0,
    contactTotal: 0,
    contactUnread: 0,
    socialPosts: 0,
    socialLinkedIn: 0,
    socialInstagram: 0,
    hasCvEn: false,
    hasCvId: false,
  });
  const [recentLogs, setRecentLogs] = useState<LogEntry[]>([]);
  const [logStats, setLogStats] = useState<LogLevelStats>({
    total: 0,
    info: 0,
    success: 0,
    warning: 0,
    error: 0,
  });
  const [logSource, setLogSource] = useState<'database' | 'local'>('database');
  const [analyticsMetrics, setAnalyticsMetrics] = useState<AnalyticsSummary>(
    computeRealAnalyticsMetrics([], '7d')
  );
  const [loading, setLoading] = useState(true);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [usage, setUsage] = useState<SupabaseUsageSummary | null>(null);
  const [usageLoading, setUsageLoading] = useState(true);
  const { settings: maintenanceSettings, loading: maintenanceLoading } = useMaintenance();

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
        categoriesRes,
        achievementsRes,
        experiencesRes,
        competitionsRes,
        educationRes,
        logsRes,
        cvRes,
        socialRes,
        guestbookRes,
        contactRes,
      ] = await Promise.allSettled([
        getProjects(),
        getProjectCategories(),
        getAchievements(),
        getExperiences(),
        getCompetitions(),
        getEducation(),
        getLogs(),
        getCVSettings(),
        getAllSocialPosts(),
        supabase.from('guestbook').select('id, reply'),
        supabase.from('contact_messages').select('id, status'),
      ]);

      const projects = projectsRes.status === 'fulfilled' ? projectsRes.value : [];
      const categories = categoriesRes.status === 'fulfilled' ? categoriesRes.value : [];
      const achievements = achievementsRes.status === 'fulfilled' ? achievementsRes.value : [];
      const experiences = experiencesRes.status === 'fulfilled' ? experiencesRes.value : [];
      const competitions = competitionsRes.status === 'fulfilled' ? competitionsRes.value : [];
      const education = educationRes.status === 'fulfilled' ? educationRes.value : [];
      const logsResult =
        logsRes.status === 'fulfilled' ? logsRes.value : { logs: [], source: 'local' as const };
      const cvSettings = cvRes.status === 'fulfilled' ? cvRes.value : [];
      const socialPosts = socialRes.status === 'fulfilled' ? socialRes.value : [];
      const guestbookData =
        guestbookRes.status === 'fulfilled' && Array.isArray(guestbookRes.value.data)
          ? (guestbookRes.value.data as Array<{ id: string; reply?: string | null }>)
          : [];
      const contactData =
        contactRes.status === 'fulfilled' &&
        !contactRes.value.error &&
        Array.isArray(contactRes.value.data)
          ? (contactRes.value.data as Array<{ id: string; status?: string | null }>)
          : [];

      const realLogs = logsResult.logs || [];
      const unrepliedCount = guestbookData.filter((m) => !m.reply).length;
      const unreadContactCount = contactData.filter((m) => m.status !== 'replied').length;
      const cvEn = cvSettings.find((c) => c.id === 'cv_en')?.url;
      const cvId = cvSettings.find((c) => c.id === 'cv_id')?.url;

      const socialLinkedIn = socialPosts.filter((p) => p.platform === 'linkedin').length;
      const socialInstagram = socialPosts.filter((p) => p.platform === 'instagram').length;

      setStats({
        projects: projects.length,
        featuredProjects: projects.filter((p) => p.featured).length,
        categories: categories.length,
        achievements: achievements.length,
        experiences: experiences.length,
        competitions: competitions.length,
        education: education.length,
        guestbookTotal: guestbookData.length,
        guestbookUnreplied: unrepliedCount,
        contactTotal: contactData.length,
        contactUnread: unreadContactCount,
        socialPosts: socialPosts.length,
        socialLinkedIn,
        socialInstagram,
        hasCvEn: !!cvEn && cvEn.length > 5,
        hasCvId: !!cvId && cvId.length > 5,
      });

      const levelCounts: LogLevelStats = {
        total: realLogs.length,
        info: 0,
        success: 0,
        warning: 0,
        error: 0,
      };
      for (const entry of realLogs) {
        if (entry.level === 'SUCCESS') levelCounts.success += 1;
        else if (entry.level === 'WARNING') levelCounts.warning += 1;
        else if (entry.level === 'ERROR') levelCounts.error += 1;
        else levelCounts.info += 1;
      }

      setLogStats(levelCounts);
      setLogSource(logsResult.source);
      setRecentLogs(realLogs.slice(0, 5));
      setAnalyticsMetrics(computeRealAnalyticsMetrics(realLogs, '7d'));
      setLastSync(new Date());
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, [fetchUsageData]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const cvComplete = stats.hasCvEn && stats.hasCvId;
  const cvBadge = cvComplete
    ? 'EN & ID Lengkap'
    : stats.hasCvEn
      ? 'Hanya EN'
      : stats.hasCvId
        ? 'Hanya ID'
        : 'Belum Diisi';
  const cvCount = (stats.hasCvEn ? 1 : 0) + (stats.hasCvId ? 1 : 0);

  const kpiCards = [
    {
      label: 'Projects',
      value: stats.projects,
      icon: FolderOpen,
      color: 'card-violet',
      link: `/${ADMIN_PATH}/projects`,
      badge: `${stats.featuredProjects} Featured • ${stats.categories} Kat`,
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
      label: 'Experience',
      value: stats.experiences,
      icon: Briefcase,
      color: 'card-emerald',
      link: `/${ADMIN_PATH}/experience`,
      badge: 'Karir & Pengalaman',
      pillTone: 'stat-pill-emerald',
    },
    {
      label: 'Competitions',
      value: stats.competitions,
      icon: Award,
      color: 'card-indigo',
      link: `/${ADMIN_PATH}/competitions`,
      badge: 'Riwayat Kompetisi',
      pillTone: 'stat-pill-blue',
    },
    {
      label: 'Education',
      value: stats.education,
      icon: GraduationCap,
      color: 'card-cyan',
      link: `/${ADMIN_PATH}/education`,
      badge: 'Institusi Pendidikan',
      pillTone: 'stat-pill-cyan',
    },
    {
      label: 'Social Feed',
      value: stats.socialPosts,
      icon: Share2,
      color: 'card-indigo',
      link: `/${ADMIN_PATH}/social-feed`,
      badge: `${stats.socialLinkedIn} LI • ${stats.socialInstagram} IG`,
      pillTone: 'stat-pill-blue',
    },
    {
      label: 'Pesan Masuk',
      value: stats.contactTotal,
      icon: Inbox,
      color: 'card-violet',
      link: `/${ADMIN_PATH}/messages`,
      badge:
        stats.contactUnread > 0
          ? `${stats.contactUnread} Belum Dibalas`
          : 'Semua Dibalas',
      pillTone: stats.contactUnread > 0 ? 'stat-pill-amber' : 'stat-pill-emerald',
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
    {
      label: 'CV / Resume',
      value: `${cvCount}/2`,
      icon: FileText,
      color: cvComplete ? 'card-emerald' : 'card-amber',
      link: `/${ADMIN_PATH}/cv`,
      badge: cvBadge,
      pillTone: cvComplete ? 'stat-pill-emerald' : 'stat-pill-amber',
    },
  ];

  const quickActions = [
    { label: 'Projects', to: `/${ADMIN_PATH}/projects`, icon: FolderOpen, color: '#0ea5e9' },
    { label: 'Categories', to: `/${ADMIN_PATH}/categories`, icon: Tags, color: '#0284c7' },
    { label: 'Achievements', to: `/${ADMIN_PATH}/achievements`, icon: Trophy, color: '#f59e0b' },
    { label: 'Experience', to: `/${ADMIN_PATH}/experience`, icon: Briefcase, color: '#10b981' },
    { label: 'Competitions', to: `/${ADMIN_PATH}/competitions`, icon: Award, color: '#3b82f6' },
    { label: 'Education', to: `/${ADMIN_PATH}/education`, icon: GraduationCap, color: '#06b6d4' },
    { label: 'Social Feed', to: `/${ADMIN_PATH}/social-feed`, icon: Share2, color: '#f43f5e' },
    {
      label: 'Pesan Masuk',
      to: `/${ADMIN_PATH}/messages`,
      icon: Inbox,
      color: '#0284c7',
      alertBadge: stats.contactUnread,
    },
    {
      label: 'Guestbook',
      to: `/${ADMIN_PATH}/guestbook`,
      icon: MessageSquare,
      color: '#0891b2',
      alertBadge: stats.guestbookUnreplied,
    },
    { label: 'CV / Resume', to: `/${ADMIN_PATH}/cv`, icon: FileText, color: '#059669' },
    { label: 'Analytics', to: `/${ADMIN_PATH}/analytics`, icon: BarChart3, color: '#2563eb' },
    { label: 'Report Keuangan', to: `/${ADMIN_PATH}/finance`, icon: Wallet, color: '#0284c7' },
    {
      label: 'Website Logs',
      to: `/${ADMIN_PATH}/logs`,
      icon: ScrollText,
      color: '#0ea5e9',
      alertBadge: logStats.error,
      alertTone: 'bg-rose-500',
    },
    {
      label: 'Maintenance',
      to: `/${ADMIN_PATH}/maintenance`,
      icon: Wrench,
      color: '#d97706',
      dotActive: maintenanceSettings.is_enabled,
    },
  ];

  const totalContentRecords =
    stats.projects +
    stats.achievements +
    stats.experiences +
    stats.competitions +
    stats.education +
    stats.socialPosts +
    stats.contactTotal +
    stats.guestbookTotal +
    cvCount;

  const dbUsagePct = ((usage?.dbBytes ?? 0) / (usage?.dbLimitBytes || 1)) * 100;
  const storageUsagePct = ((usage?.storageBytes ?? 0) / (usage?.storageLimitBytes || 1)) * 100;
  const maxTableBytes = Math.max(1, ...(usage?.tables ?? []).map((t) => t.bytes));
  const maxBucketBytes = Math.max(1, ...(usage?.buckets ?? []).map((b) => b.bytes));

  const trendPoints = analyticsMetrics.trafficTrend.slice(-7);
  const maxTrendViews = Math.max(1, ...trendPoints.map((p) => p.pageviews));
  const topPages = analyticsMetrics.topPages.slice(0, 3);

  const isBioLocked = maintenanceSettings.is_enabled && maintenanceSettings.apply_to_bio;

  return (
    <div className="dashboard-page">
      {/* 1. Welcome Banner */}
      <div className="dashboard-banner">
        <div className="banner-content">
          <div className="banner-text w-full">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap mb-2.5 sm:mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10.5px] sm:text-xs font-bold bg-white/20 text-white border border-white/35 backdrop-blur-sm">
                <Sparkles size={11} className="shrink-0" />
                <span>Command Center • v2.0</span>
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10.5px] sm:text-xs font-bold border backdrop-blur-sm ${
                  logSource === 'database'
                    ? 'bg-emerald-400/25 text-white border-emerald-200/45'
                    : 'bg-amber-400/30 text-white border-amber-200/50'
                }`}
              >
                <StatusDot
                  color={logSource === 'database' ? 'bg-emerald-300' : 'bg-amber-300'}
                  pingColor={logSource === 'database' ? 'bg-emerald-200' : 'bg-amber-200'}
                  ping
                  ring
                />
                <span>{logSource === 'database' ? 'Supabase Live' : 'Local Cache'}</span>
              </span>
              <Link
                to={`/${ADMIN_PATH}/maintenance`}
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10.5px] sm:text-xs font-bold border transition-all hover:scale-[1.02] backdrop-blur-sm ${
                  maintenanceLoading
                    ? 'bg-white/15 text-white border-white/30'
                    : maintenanceSettings.is_enabled
                      ? 'bg-amber-400/30 text-white border-amber-200/50'
                      : 'bg-white/15 text-white border-white/30'
                }`}
              >
                <StatusDot
                  color={
                    maintenanceLoading
                      ? 'bg-slate-200'
                      : maintenanceSettings.is_enabled
                        ? 'bg-amber-300'
                        : 'bg-emerald-300'
                  }
                  pingColor="bg-amber-200"
                  ping={!maintenanceLoading && maintenanceSettings.is_enabled}
                  ring
                />
                <span>
                  {maintenanceLoading
                    ? 'Cek Status Web...'
                    : maintenanceSettings.is_enabled
                      ? 'Website: Mode Maintenance'
                      : 'Website: Jalan Normal'}
                </span>
              </Link>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10.5px] sm:text-xs font-bold bg-white/15 text-white border border-white/30 backdrop-blur-sm">
                <span>{loading ? '...' : totalContentRecords} Total Data</span>
              </span>
            </div>
            <h2 className="banner-title">{getGreeting()}, Rakha!</h2>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-white/15 text-white border border-white/25">
                DB: <strong>{usage ? formatBytes(usage.dbBytes) : '...'}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-white/15 text-white border border-white/25">
                Storage: <strong>{usage ? `${formatBytes(usage.storageBytes)} (${usage.totalFiles} file)` : '...'}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-white/15 text-white border border-white/25">
                Log: <strong>{logStats.total.toLocaleString('id-ID')}</strong>
                {logStats.error > 0 && (
                  <span className="px-1.5 py-0.5 rounded-md bg-rose-500/90 text-white text-[10px] font-extrabold">
                    {logStats.error} Err
                  </span>
                )}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 mt-3.5 sm:mt-4 w-full sm:w-auto">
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
              {lastSync && (
                <span className="text-[10.5px] sm:text-[11px] text-white/85 font-mono ml-0 sm:ml-1">
                  Sync: {lastSync.toLocaleTimeString('id-ID')}
                </span>
              )}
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

      {/* 2. KPI Indikator Utama (Seluruh 9 Modul Konten) */}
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
                  <span className="inline-block h-6 w-12 sm:h-7 sm:w-14 rounded-md bg-sky-100 animate-pulse align-middle" />
                ) : (
                  card.value
                )}
              </p>
              <TrendingUp size={15} className="stat-trend" />
            </div>
            <div className="stat-footer">
              <span className={`stat-pill ${card.pillTone || 'stat-pill-slate'}`}>
                {card.badge}
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* 3. Pusat Aksi Cepat Admin (Semua 14 Modul) */}
      <div className="analytics-card">
        <div className="analytics-card-title flex-wrap gap-2 !mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-[11px] bg-gradient-to-br from-sky-400 to-sky-600 text-white flex items-center justify-center shrink-0 shadow-[0_6px_14px_-4px_rgba(14,165,233,0.45)]">
              <Sparkles size={15} />
            </div>
            <span className="font-extrabold text-sm sm:text-base tracking-tight">
              Aksi Cepat Semua Modul
            </span>
          </div>
          <span className="text-[11px] text-slate-500 font-medium">
            14 halaman CMS dalam satu klik
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
          {quickActions.map((action) => (
            <Link
              key={action.label}
              to={action.to}
              className="bg-[#f7fbff] hover:bg-white rounded-2xl border border-[#dcebfa] p-3 hover:border-sky-400 hover:shadow-[0_12px_26px_-12px_rgba(14,165,233,0.3)] hover:-translate-y-0.5 transition-all flex flex-col items-center text-center relative group"
            >
              {action.alertBadge && action.alertBadge > 0 ? (
                <span
                  className={`absolute -top-1.5 -right-1.5 ${
                    action.alertTone || 'bg-amber-500'
                  } text-white text-[10px] font-extrabold min-w-5 h-5 px-1 rounded-full flex items-center justify-center shadow-sm ring-2 ring-white`}
                >
                  {action.alertBadge > 99 ? '99+' : action.alertBadge}
                </span>
              ) : null}
              {action.dotActive && (
                <span className="absolute top-2 right-2">
                  <StatusDot color="bg-amber-500" pingColor="bg-amber-400" ping />
                </span>
              )}
              <div
                className="w-9 h-9 rounded-[12px] flex items-center justify-center mb-1.5 transition-transform group-hover:scale-110 group-hover:-rotate-3"
                style={{ background: action.color + '18', color: action.color }}
              >
                <action.icon size={17} />
              </div>
              <span className="text-[11px] sm:text-xs font-bold text-slate-800 group-hover:text-sky-700 transition-colors line-clamp-1 leading-tight">
                {action.label}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* 4. Telemetri GA4 (dengan Grafik 7H & Top Pages) & Activity Logs */}
      <div className="analytics-grid-2">
        {/* Analytics Card Preview */}
        <div className="analytics-card flex flex-col justify-between">
          <div>
            <div className="analytics-card-title flex-wrap gap-2">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0 border border-sky-200/60">
                  <BarChart3 size={16} />
                </div>
                <span className="font-bold text-sm sm:text-base leading-snug">
                  Telemetri &amp; Lalu Lintas (7H)
                </span>
              </div>
              <Link
                to={`/${ADMIN_PATH}/analytics`}
                className="text-[11px] sm:text-xs bg-sky-50 text-sky-700 hover:bg-sky-500 hover:text-white border border-sky-200 font-bold inline-flex items-center gap-1 px-3 py-1.5 rounded-full shrink-0 whitespace-nowrap transition-colors"
              >
                Detail <ArrowRight size={12} />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
              <div className="bg-[#f7fbff] p-2.5 rounded-xl border border-[#dcebfa] min-w-0">
                <p className="text-[10.5px] font-semibold text-slate-500 mb-1 truncate">
                  Aktif (5m)
                </p>
                <div className="flex items-center gap-1.5">
                  <StatusDot color="bg-emerald-500" pingColor="bg-emerald-400" ping />
                  <span className="font-extrabold text-slate-900 text-base sm:text-lg tracking-tight">
                    {analyticsMetrics.activeUsersNow}
                  </span>
                </div>
              </div>
              <div className="bg-[#f7fbff] p-2.5 rounded-xl border border-[#dcebfa] min-w-0">
                <p className="text-[10.5px] font-semibold text-slate-500 mb-1 truncate">
                  Pageviews
                </p>
                <span className="font-extrabold text-slate-900 text-base sm:text-lg tracking-tight">
                  {analyticsMetrics.totalPageviews.toLocaleString('id-ID')}
                </span>
              </div>
              <div className="bg-[#f7fbff] p-2.5 rounded-xl border border-[#dcebfa] min-w-0">
                <p className="text-[10.5px] font-semibold text-slate-500 mb-1 truncate">
                  Visitors
                </p>
                <span className="font-extrabold text-slate-900 text-base sm:text-lg tracking-tight">
                  {analyticsMetrics.totalVisitors.toLocaleString('id-ID')}
                </span>
              </div>
              <div className="bg-[#f7fbff] p-2.5 rounded-xl border border-[#dcebfa] min-w-0">
                <p className="text-[10.5px] font-semibold text-slate-500 mb-1 truncate">
                  Bounce Rate
                </p>
                <span className="font-extrabold text-slate-900 text-base sm:text-lg tracking-tight">
                  {analyticsMetrics.bounceRate}
                </span>
              </div>
            </div>

            {/* Mini 7-Day Trend Bar Chart */}
            <div className="bg-[#f7fbff] border border-[#dcebfa] rounded-xl p-3 mb-3">
              <div className="flex items-center justify-between text-[10.5px] text-slate-500 mb-2">
                <span className="font-bold text-slate-700">Tren Kunjungan 7 Hari</span>
                <span className="font-mono">Avg: {analyticsMetrics.avgSessionDuration}</span>
              </div>
              {trendPoints.length === 0 ? (
                <p className="text-[11px] text-slate-400 text-center py-4 m-0">
                  Belum ada data tren kunjungan.
                </p>
              ) : (
                <div className="grid grid-cols-7 gap-1.5 items-end h-20 pt-2">
                  {trendPoints.map((point) => {
                    const heightPct =
                      point.pageviews > 0
                        ? Math.max(14, Math.round((point.pageviews / maxTrendViews) * 100))
                        : 6;
                    return (
                      <div
                        key={point.date}
                        className="flex flex-col items-center gap-1 h-full justify-end min-w-0 group"
                        title={`${point.date}: ${point.pageviews} pageviews • ${point.visitors} visitors`}
                      >
                        <div className="w-full flex-1 flex items-end justify-center">
                          <div
                            className={`w-full max-w-[26px] rounded-t-md transition-all duration-500 ${
                              point.pageviews > 0
                                ? 'bg-gradient-to-t from-sky-600 to-sky-300 group-hover:from-sky-500 group-hover:to-cyan-300'
                                : 'bg-slate-200'
                            }`}
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                        <span className="text-[9.5px] font-mono text-slate-400 truncate w-full text-center">
                          {point.date.split(' ')[0]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Top 3 Pages */}
            <div className="space-y-2">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 m-0">
                Top 3 Halaman Terpopuler
              </p>
              {topPages.length === 0 ? (
                <p className="text-xs text-slate-400 m-0 py-2">
                  Belum ada statistik halaman populer.
                </p>
              ) : (
                topPages.map((page) => (
                  <div key={page.path} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold text-slate-700 truncate">{page.path}</span>
                      <span className="font-mono font-bold text-sky-700 shrink-0">
                        {page.views} ({page.percentage}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-sky-100 rounded-full overflow-hidden">
                      <div
                        className="h-1.5 rounded-full bg-gradient-to-r from-sky-500 to-cyan-400"
                        style={{ width: `${Math.max(4, Math.min(100, page.percentage))}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-3 text-[11px] text-slate-600 bg-sky-50/70 border border-sky-200/70 p-2.5 rounded-xl flex items-center justify-between flex-wrap gap-2">
            <span className="flex items-center gap-1.5 font-medium">
              <StatusDot color="bg-emerald-500" pingColor="bg-emerald-400" ping />
              Status GA4: <strong className="text-emerald-700">Aktif &amp; Merekam</strong>
            </span>
            <span className="text-[10.5px] text-slate-500 font-mono">Sinkron: Manual</span>
          </div>
        </div>

        {/* Website Activity Logs + Level Breakdown */}
        <div className="analytics-card flex flex-col justify-between">
          <div>
            <div className="analytics-card-title flex-wrap gap-2">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0 border border-cyan-200/60">
                  <ScrollText size={16} />
                </div>
                <span className="font-bold text-sm sm:text-base leading-snug">
                  Aktivitas &amp; Breakdown Log
                </span>
              </div>
              <Link
                to={`/${ADMIN_PATH}/logs`}
                className="text-[11px] sm:text-xs bg-sky-50 text-sky-700 hover:bg-sky-500 hover:text-white border border-sky-200 font-bold inline-flex items-center gap-1 px-3 py-1.5 rounded-full shrink-0 whitespace-nowrap transition-colors"
              >
                Semua ({logStats.total.toLocaleString('id-ID')}) <ArrowRight size={12} />
              </Link>
            </div>

            {/* 4 Level Breakdown Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
              <div className="bg-sky-50/80 border border-sky-200/70 rounded-xl px-2.5 py-2 flex items-center justify-between gap-1.5 min-w-0">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-sky-700 uppercase">
                  <Info size={11} /> Info
                </span>
                <span className="font-extrabold text-sm text-sky-900 font-mono">
                  {logStats.info.toLocaleString('id-ID')}
                </span>
              </div>
              <div className="bg-emerald-50/80 border border-emerald-200/70 rounded-xl px-2.5 py-2 flex items-center justify-between gap-1.5 min-w-0">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 uppercase">
                  <CheckCircle2 size={11} /> OK
                </span>
                <span className="font-extrabold text-sm text-emerald-900 font-mono">
                  {logStats.success.toLocaleString('id-ID')}
                </span>
              </div>
              <div className="bg-amber-50/80 border border-amber-200/70 rounded-xl px-2.5 py-2 flex items-center justify-between gap-1.5 min-w-0">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 uppercase">
                  <AlertTriangle size={11} /> Warn
                </span>
                <span className="font-extrabold text-sm text-amber-900 font-mono">
                  {logStats.warning.toLocaleString('id-ID')}
                </span>
              </div>
              <div className="bg-rose-50/80 border border-rose-200/70 rounded-xl px-2.5 py-2 flex items-center justify-between gap-1.5 min-w-0">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 uppercase">
                  <AlertCircle size={11} /> Err
                </span>
                <span className="font-extrabold text-sm text-rose-900 font-mono">
                  {logStats.error.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl bg-sky-50/50 border border-sky-100 animate-pulse"
                  >
                    <div className="h-5 w-14 rounded-md bg-sky-100 shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3.5 w-3/4 rounded bg-sky-100" />
                      <div className="h-2.5 w-1/2 rounded bg-sky-50" />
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
                    className="flex items-start gap-2.5 text-xs p-2.5 rounded-xl bg-[#f7fbff] border border-[#dcebfa] hover:bg-white transition-colors"
                  >
                    <span
                      className={`px-2 py-0.5 rounded-md font-bold text-[10px] uppercase tracking-wide shrink-0 ${
                        log.level === 'SUCCESS'
                          ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                          : log.level === 'WARNING'
                            ? 'bg-amber-100 text-amber-700 border border-amber-200'
                            : log.level === 'ERROR'
                              ? 'bg-rose-100 text-rose-700 border border-rose-200'
                              : 'bg-sky-100 text-sky-700 border border-sky-200'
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

          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <StatusDot
                color={logSource === 'database' ? 'bg-emerald-500' : 'bg-amber-500'}
                ping={logSource === 'database'}
              />
              Sumber:{' '}
              <strong className={logSource === 'database' ? 'text-emerald-700' : 'text-amber-700'}>
                {logSource === 'database' ? 'Supabase Live' : 'Local Cache'}
              </strong>
            </span>
            <span className="text-[10.5px] font-mono text-slate-400">Unlimited Retention</span>
          </div>
        </div>
      </div>

      {/* 5. Kapasitas Database (SEMUA Tabel) & Cloud Storage (SEMUA Bucket) */}
      <div className="analytics-grid-2">
        {/* Database Usage Card */}
        <div className="analytics-card flex flex-col justify-between">
          <div>
            <div className="analytics-card-title flex-wrap gap-2">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200/60">
                  <Database size={16} />
                </div>
                <span className="font-bold text-sm sm:text-base leading-snug">
                  Semua Tabel Database (Postgres)
                </span>
              </div>
              <span className="text-[10.5px] sm:text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 shrink-0">
                {usage?.source === 'rpc' ? 'Postgres Exact' : 'Estimasi Data Tabel'}
              </span>
            </div>

            {usageLoading && !usage ? (
              <div className="space-y-3 py-2 animate-pulse">
                <div className="h-7 w-32 rounded-lg bg-sky-100" />
                <div className="h-2.5 w-full rounded-full bg-sky-50" />
                <div className="grid grid-cols-2 gap-2">
                  <div className="h-14 rounded-xl bg-sky-50" />
                  <div className="h-14 rounded-xl bg-sky-50" />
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
                    className="bg-gradient-to-r from-emerald-500 to-teal-400 h-2.5 rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(dbUsagePct, (usage?.dbBytes ?? 0) > 0 ? 1.5 : 0)
                      )}%`,
                    }}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(usage?.tables ?? []).length === 0 ? (
                    <p className="text-xs text-slate-400 col-span-2 py-4 text-center m-0">
                      Tidak ada statistik tabel tersedia.
                    </p>
                  ) : (
                    (usage?.tables ?? []).map((tbl) => {
                      const sharePct = Math.max(4, Math.round((tbl.bytes / maxTableBytes) * 100));
                      return (
                        <div
                          key={tbl.table}
                          className="bg-[#f7fbff] border border-[#dcebfa] rounded-xl px-3 py-2 min-w-0 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2 min-w-0">
                            <div className="min-w-0">
                              <p className="text-[11px] font-mono font-bold text-slate-800 truncate m-0">
                                {tbl.table}
                              </p>
                              <p className="text-[10px] text-slate-400 m-0">
                                {tbl.rows.toLocaleString('id-ID')} baris
                              </p>
                            </div>
                            <span className="text-[11px] font-bold text-emerald-700 shrink-0 font-mono">
                              {formatBytes(tbl.bytes)}
                            </span>
                          </div>
                          <div className="w-full h-1 bg-slate-200/70 rounded-full overflow-hidden">
                            <div
                              className="h-1 rounded-full bg-gradient-to-r from-emerald-500 to-sky-400"
                              style={{ width: `${sharePct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })
                  )}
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
              className="text-sky-600 hover:underline font-semibold inline-flex items-center gap-1"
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
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0 border border-sky-200/60">
                  <HardDrive size={16} />
                </div>
                <span className="font-bold text-sm sm:text-base leading-snug">
                  Semua Bucket Cloud Storage
                </span>
              </div>
              <span className="text-[10.5px] sm:text-[11px] font-bold text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded-full border border-sky-200 shrink-0">
                {usage?.totalFiles ?? 0} File Aktif
              </span>
            </div>

            {usageLoading && !usage ? (
              <div className="space-y-3 py-2 animate-pulse">
                <div className="h-7 w-32 rounded-lg bg-sky-100" />
                <div className="h-2.5 w-full rounded-full bg-sky-50" />
                <div className="grid grid-cols-2 gap-2">
                  <div className="h-14 rounded-xl bg-sky-50" />
                  <div className="h-14 rounded-xl bg-sky-50" />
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
                  <span className="text-xs font-mono font-bold text-sky-700">
                    {storageUsagePct.toFixed(3)}%
                  </span>
                </div>

                <div className="w-full bg-slate-100 rounded-full h-2.5 mb-3 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-sky-600 to-cyan-400 h-2.5 rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(storageUsagePct, (usage?.storageBytes ?? 0) > 0 ? 1.5 : 0)
                      )}%`,
                    }}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(usage?.buckets ?? []).length === 0 ? (
                    <p className="text-xs text-slate-400 col-span-2 py-4 text-center m-0">
                      Tidak ada bucket storage terdeteksi.
                    </p>
                  ) : (
                    (usage?.buckets ?? []).map((b) => {
                      const sharePct = Math.max(4, Math.round((b.bytes / maxBucketBytes) * 100));
                      return (
                        <div
                          key={b.bucket}
                          className="bg-[#f7fbff] border border-[#dcebfa] rounded-xl px-3 py-2 min-w-0 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2 min-w-0">
                            <div className="min-w-0">
                              <p className="text-[11px] font-mono font-bold text-slate-800 truncate m-0">
                                /{b.bucket}
                              </p>
                              <p className="text-[10px] text-slate-400 m-0">
                                {b.files.toLocaleString('id-ID')} file
                              </p>
                            </div>
                            <span className="text-[11px] font-bold text-sky-700 shrink-0 font-mono">
                              {formatBytes(b.bytes)}
                            </span>
                          </div>
                          <div className="w-full h-1 bg-slate-200/70 rounded-full overflow-hidden">
                            <div
                              className="h-1 rounded-full bg-gradient-to-r from-sky-500 to-cyan-400"
                              style={{ width: `${sharePct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })
                  )}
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

      {/* 6. Status Operasional Website & Arsitektur Layanan */}
      <div className="dashboard-info space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="section-title !mb-0">Status Website &amp; Arsitektur Layanan</h3>
          <Link
            to={`/${ADMIN_PATH}/maintenance`}
            className="text-[11px] sm:text-xs bg-sky-50 text-sky-700 hover:bg-sky-500 hover:text-white border border-sky-200 font-bold inline-flex items-center gap-1 px-3 py-1.5 rounded-full shrink-0 whitespace-nowrap transition-colors"
          >
            Kelola Maintenance <ArrowRight size={12} />
          </Link>
        </div>

        {/* Status Operasional Website Banner */}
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
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                      maintenanceSettings.is_enabled
                        ? 'bg-amber-200/80 text-amber-900'
                        : 'bg-emerald-200/70 text-emerald-900'
                    }`}
                  >
                    <StatusDot
                      color={maintenanceSettings.is_enabled ? 'bg-amber-600' : 'bg-emerald-600'}
                      pingColor={maintenanceSettings.is_enabled ? 'bg-amber-500' : 'bg-emerald-500'}
                      ping
                    />
                    {maintenanceSettings.is_enabled ? 'Maintenance Aktif' : 'Operasional Normal'}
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
                : 'bg-white hover:bg-sky-50 text-sky-700 border-sky-200'
            }`}
          >
            <Wrench size={13} />
            <span>{maintenanceSettings.is_enabled ? 'Matikan Maintenance' : 'Atur Maintenance'}</span>
          </Link>
        </div>

        {/* Status 6 Layanan & Domain */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
          <a
            href="https://mrakha.my.id"
            target="_blank"
            rel="noreferrer"
            className="bg-[#f7fbff] hover:bg-white p-3 sm:p-3.5 rounded-xl border border-[#dcebfa] flex items-center gap-2.5 sm:gap-3 min-w-0 transition-colors"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0 border border-sky-200/60">
              <Globe size={16} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-semibold uppercase m-0 truncate">
                Web Utama
              </p>
              <p className="text-[11px] sm:text-xs font-bold text-slate-900 flex items-center gap-1.5 m-0 truncate">
                <StatusDot
                  color={maintenanceSettings.is_enabled ? 'bg-amber-500' : 'bg-emerald-500'}
                  pingColor={maintenanceSettings.is_enabled ? 'bg-amber-400' : 'bg-emerald-400'}
                  ping
                />
                <span className="truncate">
                  mrakha.my.id • {maintenanceSettings.is_enabled ? 'Maintenance' : 'Online'}
                </span>
              </p>
            </div>
          </a>

          <a
            href="https://bio.mrakha.my.id"
            target="_blank"
            rel="noreferrer"
            className="bg-[#f7fbff] hover:bg-white p-3 sm:p-3.5 rounded-xl border border-[#dcebfa] flex items-center gap-2.5 sm:gap-3 min-w-0 transition-colors"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0 border border-cyan-200/60">
              <Link2 size={16} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-semibold uppercase m-0 truncate">
                Bio Link Hub
              </p>
              <p className="text-[11px] sm:text-xs font-bold text-slate-900 flex items-center gap-1.5 m-0 truncate">
                <StatusDot
                  color={isBioLocked ? 'bg-amber-500' : 'bg-emerald-500'}
                  pingColor={isBioLocked ? 'bg-amber-400' : 'bg-emerald-400'}
                  ping
                />
                <span className="truncate">
                  bio.mrakha.my.id • {isBioLocked ? 'Dikunci' : 'Online'}
                </span>
              </p>
            </div>
          </a>

          <div className="bg-[#f7fbff] p-3 sm:p-3.5 rounded-xl border border-[#dcebfa] flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200/60">
              <Database size={16} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-semibold uppercase m-0 truncate">
                Database
              </p>
              <p className="text-[11px] sm:text-xs font-bold text-slate-900 flex items-center gap-1.5 m-0 truncate">
                <StatusDot color="bg-emerald-500" pingColor="bg-emerald-400" ping />
                <span className="truncate">
                  {usage ? formatBytes(usage.dbBytes) : 'Supabase DB'}
                </span>
              </p>
            </div>
          </div>

          <div className="bg-[#f7fbff] p-3 sm:p-3.5 rounded-xl border border-[#dcebfa] flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-200/60">
              <HardDrive size={16} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-semibold uppercase m-0 truncate">
                Cloud Storage
              </p>
              <p className="text-[11px] sm:text-xs font-bold text-slate-900 flex items-center gap-1.5 m-0 truncate">
                <StatusDot color="bg-blue-500" />
                <span className="truncate">
                  {usage ? `${formatBytes(usage.storageBytes)} • ${usage.totalFiles} file` : 'CV & Assets'}
                </span>
              </p>
            </div>
          </div>

          <div className="bg-[#f7fbff] p-3 sm:p-3.5 rounded-xl border border-[#dcebfa] flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0 border border-sky-200/60">
              <Shield size={16} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-semibold uppercase m-0 truncate">
                Autentikasi
              </p>
              <p className="text-[11px] sm:text-xs font-bold text-slate-900 flex items-center gap-1.5 m-0 truncate">
                <StatusDot color="bg-sky-500" />
                <span className="truncate">PIN + JWT Active</span>
              </p>
            </div>
          </div>

          <div className="bg-[#f7fbff] p-3 sm:p-3.5 rounded-xl border border-[#dcebfa] flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0 border border-cyan-200/60">
              <Activity size={16} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-semibold uppercase m-0 truncate">
                Telemetri
              </p>
              <p className="text-[11px] sm:text-xs font-bold text-slate-900 flex items-center gap-1.5 m-0 truncate">
                <StatusDot
                  color={logStats.error > 0 ? 'bg-rose-500' : 'bg-cyan-500'}
                  pingColor="bg-rose-400"
                  ping={logStats.error > 0}
                />
                <span className="truncate">
                  GA4 + {logStats.total.toLocaleString('id-ID')} Logs
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
