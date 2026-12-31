import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  Award,
  BarChart3,
  Briefcase,
  Check,
  Database,
  ExternalLink,
  FileText,
  FolderOpen,
  Gauge,
  Globe,
  GraduationCap,
  HardDrive,
  Inbox,
  Link2,
  MessageSquare,
  MoreHorizontal,
  Plus,
  RefreshCw,
  ScrollText,
  Search,
  Share2,
  Sparkles,
  Tags,
  Trophy,
  Wallet,
  Wifi,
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
import { Skeleton } from '@/components/ui/skeleton';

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

type ActivityPanelTab = 'logs' | 'modules' | 'storage';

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
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);
  const [activityTab, setActivityTab] = useState<ActivityPanelTab>('logs');
  const [activitySearch, setActivitySearch] = useState('');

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
      setRecentLogs(realLogs.slice(0, 12));
      setAnalyticsMetrics(computeRealAnalyticsMetrics(realLogs, '7d'));
      setLastSync(new Date());
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, [fetchUsageData]);

  useEffect(() => {
    void fetchDashboardData();
  }, [fetchDashboardData]);

  const cvComplete = stats.hasCvEn && stats.hasCvId;
  const cvBadge = cvComplete
    ? 'EN & ID Aktif'
    : stats.hasCvEn
      ? 'Hanya EN'
      : stats.hasCvId
        ? 'Hanya ID'
        : 'Belum Diisi';
  const cvCount = (stats.hasCvEn ? 1 : 0) + (stats.hasCvId ? 1 : 0);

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

  const pendingInbox = stats.contactUnread + stats.guestbookUnreplied;

  const dbBytes = usage?.dbBytes ?? 0;
  const storageBytes = usage?.storageBytes ?? 0;
  const totalCloudBytes = dbBytes + storageBytes;
  const totalCloudLimitBytes =
    (usage?.dbLimitBytes ?? 500 * 1024 * 1024) +
    (usage?.storageLimitBytes ?? 1024 * 1024 * 1024);
  const totalCloudPct = (totalCloudBytes / Math.max(1, totalCloudLimitBytes)) * 100;

  const trendPoints = analyticsMetrics.trafficTrend.slice(-7);
  const maxTrendViews = Math.max(1, ...trendPoints.map((p) => p.pageviews));
  const peakBarIdx = useMemo(() => {
    let bestIdx = trendPoints.length - 1;
    let bestVal = -1;
    trendPoints.forEach((pt, idx) => {
      if (pt.pageviews >= bestVal) {
        bestVal = pt.pageviews;
        bestIdx = idx;
      }
    });
    return bestIdx;
  }, [trendPoints]);

  const isBioLocked = maintenanceSettings.is_enabled && maintenanceSettings.apply_to_bio;

  const moduleDirectory = useMemo(
    () => [
      {
        code: 'MOD_01',
        label: 'Projects',
        category: 'Konten Portofolio',
        metric: `${stats.projects} item (${stats.featuredProjects} featured)`,
        status: 'Active',
        tone: 'emerald' as const,
        to: `/${ADMIN_PATH}/projects`,
        icon: FolderOpen,
      },
      {
        code: 'MOD_02',
        label: 'Categories',
        category: 'Taksonomi Project',
        metric: `${stats.categories} kategori`,
        status: 'Active',
        tone: 'emerald' as const,
        to: `/${ADMIN_PATH}/categories`,
        icon: Tags,
      },
      {
        code: 'MOD_03',
        label: 'Achievements',
        category: 'Sertifikasi & Award',
        metric: `${stats.achievements} sertifikat`,
        status: 'Active',
        tone: 'emerald' as const,
        to: `/${ADMIN_PATH}/achievements`,
        icon: Trophy,
      },
      {
        code: 'MOD_04',
        label: 'Experience',
        category: 'Karier Profesional',
        metric: `${stats.experiences} posisi`,
        status: 'Active',
        tone: 'emerald' as const,
        to: `/${ADMIN_PATH}/experience`,
        icon: Briefcase,
      },
      {
        code: 'MOD_05',
        label: 'Competitions',
        category: 'Rekam Kompetisi',
        metric: `${stats.competitions} lomba`,
        status: 'Active',
        tone: 'emerald' as const,
        to: `/${ADMIN_PATH}/competitions`,
        icon: Award,
      },
      {
        code: 'MOD_06',
        label: 'Education',
        category: 'Institusi Akademik',
        metric: `${stats.education} institusi`,
        status: 'Active',
        tone: 'emerald' as const,
        to: `/${ADMIN_PATH}/education`,
        icon: GraduationCap,
      },
      {
        code: 'MOD_07',
        label: 'Pesan Masuk',
        category: 'Formulir Kontak',
        metric: `${stats.contactTotal} pesan`,
        status: stats.contactUnread > 0 ? `${stats.contactUnread} Pending` : 'Clear',
        tone: stats.contactUnread > 0 ? ('amber' as const) : ('emerald' as const),
        to: `/${ADMIN_PATH}/messages`,
        icon: Inbox,
      },
      {
        code: 'MOD_08',
        label: 'Guestbook',
        category: 'Buku Tamu Publik',
        metric: `${stats.guestbookTotal} testimoni`,
        status: stats.guestbookUnreplied > 0 ? `${stats.guestbookUnreplied} Pending` : 'Clear',
        tone: stats.guestbookUnreplied > 0 ? ('amber' as const) : ('emerald' as const),
        to: `/${ADMIN_PATH}/guestbook`,
        icon: MessageSquare,
      },
      {
        code: 'MOD_09',
        label: 'Social Feed',
        category: 'Embed LinkedIn & IG',
        metric: `${stats.socialPosts} post (${stats.socialLinkedIn} LI · ${stats.socialInstagram} IG)`,
        status: 'Active',
        tone: 'emerald' as const,
        to: `/${ADMIN_PATH}/social-feed`,
        icon: Share2,
      },
      {
        code: 'MOD_10',
        label: 'CV / Resume',
        category: 'Dokumen PDF EN & ID',
        metric: `${cvCount}/2 dokumen`,
        status: cvBadge,
        tone: cvComplete ? ('emerald' as const) : ('amber' as const),
        to: `/${ADMIN_PATH}/cv`,
        icon: FileText,
      },
      {
        code: 'MOD_11',
        label: 'Google Analytics',
        category: 'Telemetri Pengunjung',
        metric: `${analyticsMetrics.totalPageviews} views (7H)`,
        status: 'Recording',
        tone: 'emerald' as const,
        to: `/${ADMIN_PATH}/analytics`,
        icon: BarChart3,
      },
      {
        code: 'MOD_12',
        label: 'Report Keuangan',
        category: 'Integrasi App Finance',
        metric: 'Cashflow & Wallets',
        status: 'Synced',
        tone: 'emerald' as const,
        to: `/${ADMIN_PATH}/finance`,
        icon: Wallet,
      },
      {
        code: 'MOD_13',
        label: 'Website Logs',
        category: 'Audit & Security Trail',
        metric: `${logStats.total.toLocaleString('id-ID')} catatan`,
        status: logStats.error > 0 ? `${logStats.error} Error` : 'Healthy',
        tone: logStats.error > 0 ? ('rose' as const) : ('emerald' as const),
        to: `/${ADMIN_PATH}/logs`,
        icon: ScrollText,
      },
      {
        code: 'MOD_14',
        label: 'Maintenance',
        category: 'Gerbang Akses Publik',
        metric: maintenanceSettings.is_enabled ? 'Mode Perbaikan' : 'Website Normal',
        status: maintenanceSettings.is_enabled ? 'Locked' : 'Online',
        tone: maintenanceSettings.is_enabled ? ('amber' as const) : ('emerald' as const),
        to: `/${ADMIN_PATH}/maintenance`,
        icon: Wrench,
      },
      {
        code: 'MOD_15',
        label: 'Web Performance',
        category: 'Cloudflare Edge & DB Profiler',
        metric: 'Edge RTT · DoH · Web Vitals',
        status: 'Monitoring',
        tone: 'emerald' as const,
        to: `/${ADMIN_PATH}/performance`,
        icon: Gauge,
      },
    ],
    [
      stats,
      cvCount,
      cvBadge,
      cvComplete,
      analyticsMetrics.totalPageviews,
      logStats.total,
      logStats.error,
      maintenanceSettings.is_enabled,
    ]
  );

  const filteredLogs = useMemo(() => {
    const q = activitySearch.trim().toLowerCase();
    if (!q) return recentLogs.slice(0, 6);
    return recentLogs
      .filter(
        (l) =>
          (l.action || '').toLowerCase().includes(q) ||
          (l.category || '').toLowerCase().includes(q) ||
          (l.page_url || '').toLowerCase().includes(q) ||
          (l.details || '').toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [recentLogs, activitySearch]);

  const filteredModules = useMemo(() => {
    const q = activitySearch.trim().toLowerCase();
    if (!q) return moduleDirectory;
    return moduleDirectory.filter(
      (m) =>
        m.label.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.code.toLowerCase().includes(q)
    );
  }, [moduleDirectory, activitySearch]);

  const quickDockShortcuts = [
    { label: 'Performance', to: `/${ADMIN_PATH}/performance`, icon: Gauge },
    { label: 'Projects', to: `/${ADMIN_PATH}/projects`, icon: FolderOpen },
    { label: 'Achievements', to: `/${ADMIN_PATH}/achievements`, icon: Trophy },
    { label: 'Experience', to: `/${ADMIN_PATH}/experience`, icon: Briefcase },
    { label: 'Competitions', to: `/${ADMIN_PATH}/competitions`, icon: Award },
    { label: 'Finance', to: `/${ADMIN_PATH}/finance`, icon: Wallet },
    { label: 'CV / PDF', to: `/${ADMIN_PATH}/cv`, icon: FileText },
  ];

  const maxTableBytes = Math.max(1, ...(usage?.tables ?? []).map((t) => t.bytes));
  const maxBucketBytes = Math.max(1, ...(usage?.buckets ?? []).map((b) => b.bytes));

  return (
    <div className="dashboard-page">
      {/* =======================================================
          EDITORIAL GREETING BAR (Finexy × Monetra Signature)
         ======================================================= */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 pt-0.5 pb-0.5">
        <div>
          <h1 className="font-extrabold text-[22px] sm:text-[32px] tracking-[-0.035em] text-[#141417] leading-tight m-0">
            {getGreeting()}, Rakha
          </h1>
          <p className="text-xs sm:text-sm text-[#63666f] m-0 mt-1 leading-relaxed">
            Pantau progres konten portofolio, telemetri pengunjung, dan status sistem secara real-time.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap w-full md:w-auto">
          <Link
            to={`/${ADMIN_PATH}/maintenance`}
            className="inline-flex items-center justify-center gap-2 h-[38px] sm:h-10 px-3.5 rounded-full bg-white border border-[#ebecef] text-xs font-bold text-[#141417] no-underline shadow-2xs hover:border-zinc-300 transition-colors flex-1 sm:flex-initial"
          >
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                maintenanceLoading
                  ? 'bg-zinc-300'
                  : maintenanceSettings.is_enabled
                    ? 'bg-amber-500 animate-pulse'
                    : 'bg-emerald-500'
              }`}
            />
            <span className="truncate">
              {maintenanceLoading
                ? 'Cek Status...'
                : maintenanceSettings.is_enabled
                  ? 'Maintenance'
                  : logSource === 'database'
                    ? 'Supabase Live'
                    : 'Local Cache'}
            </span>
          </Link>

          <button
            type="button"
            onClick={fetchDashboardData}
            disabled={loading}
            className="btn-secondary !bg-white"
            title={
              lastSync
                ? `Terakhir sinkron: ${lastSync.toLocaleTimeString('id-ID')}`
                : 'Sinkronisasi ulang data'
            }
          >
            <RefreshCw size={14} className={loading ? 'spin' : ''} />
            <span>Sinkron</span>
          </button>

          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="btn-primary"
          >
            <span>Lihat Web</span>
            <ExternalLink size={14} />
          </a>
        </div>
      </div>

      {/* =======================================================
          ROW 1: 3-COLUMN FINEXY HERO BENTO GRID
         ======================================================= */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* 1. LEFT HERO CARD: Total Portfolio Assets + Dual Pill CTAs + Nested Sub-Wallets */}
        <div className="xl:col-span-4 adm-bento-card p-4 sm:p-6 flex flex-col justify-between gap-4 sm:gap-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-semibold text-[#63666f]">
                Total Koleksi Konten
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f7f8fa] border border-[#ebecef] text-[11px] font-bold text-[#141417]">
                <Sparkles size={11} style={{ color: 'var(--a-accent)' }} />
                CMS V3.0
              </span>
            </div>

            <div className="mt-2 flex items-baseline gap-2.5">
              <p className="font-extrabold text-[34px] sm:text-[38px] tracking-[-0.045em] text-[#141417] leading-none m-0 tabular-nums">
                {loading ? (
                  <Skeleton className="h-9 w-24 rounded-xl inline-block align-middle" />
                ) : (
                  totalContentRecords.toLocaleString('id-ID')
                )}
              </p>
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Record
              </span>
            </div>

            <div className="mt-2.5 flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 font-bold">
                ↑ {stats.featuredProjects} Featured
              </span>
              <span className="text-[#63666f] font-medium">
                aktif di {stats.categories} kategori
              </span>
            </div>

            {/* Dual Signature Pill Actions (Finexy Transfer / Request style) */}
            <div className="grid grid-cols-2 gap-2.5 mt-5">
              <Link
                to={`/${ADMIN_PATH}/projects`}
                className="h-11 rounded-full bg-[#18181b] hover:bg-[#27272a] text-white text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-2 no-underline shadow-[0_10px_22px_-8px_rgba(24,24,27,0.45)] transition-all hover:-translate-y-0.5"
              >
                <Plus size={15} />
                <span>Kelola Project</span>
              </Link>
              <Link
                to={`/${ADMIN_PATH}/messages`}
                className="h-11 rounded-full bg-[#f4f5f7] hover:bg-[#eceef2] text-[#141417] text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-2 no-underline border border-[#ebecef] transition-all hover:-translate-y-0.5"
              >
                <Inbox size={15} />
                <span>Inbox</span>
                {pendingInbox > 0 && (
                  <span
                    className="px-1.5 py-0.5 rounded-full text-[10px] font-extrabold leading-none"
                    style={{
                      background: 'var(--a-accent)',
                      color: 'var(--a-accent-on)',
                    }}
                  >
                    {pendingInbox}
                  </span>
                )}
              </Link>
            </div>
          </div>

          {/* Nested Mini-Cards Strip (Finexy "Wallets | Total 6 wallets" pattern) */}
          <div className="adm-bento-inner p-2.5 sm:p-3.5 space-y-2.5 sm:space-y-3">
            <div className="flex items-center justify-between text-xs px-0.5">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-[#141417]">Modul Utama</span>
                <span className="text-zinc-300">|</span>
                <span className="text-[#63666f] font-medium">9 modul konten</span>
              </div>
              <Link
                to={`/${ADMIN_PATH}/categories`}
                className="text-[11px] font-bold text-zinc-500 hover:text-zinc-900 no-underline"
              >
                Semua →
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
              <Link
                to={`/${ADMIN_PATH}/projects`}
                className="bg-white rounded-2xl p-2.5 sm:p-3 border border-[#ebecef] hover:border-zinc-300 transition-all no-underline flex flex-col justify-between gap-1.5 sm:gap-2 group min-w-0"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-zinc-700">
                    <FolderOpen size={13} style={{ color: 'var(--a-accent)' }} />
                    Proj
                  </span>
                  <MoreHorizontal size={13} className="text-zinc-300 group-hover:text-zinc-600" />
                </div>
                <div>
                  <p className="text-base font-extrabold text-[#141417] m-0 tabular-nums">
                    {loading ? <Skeleton className="h-5 w-8 rounded-md my-0.5" /> : stats.projects}
                  </p>
                  <p className="text-[10px] text-zinc-400 m-0 truncate">
                    {stats.featuredProjects} unggulan
                  </p>
                </div>
                <span className="text-[10px] font-bold text-emerald-600">Active</span>
              </Link>

              <Link
                to={`/${ADMIN_PATH}/achievements`}
                className="bg-white rounded-2xl p-2.5 sm:p-3 border border-[#ebecef] hover:border-zinc-300 transition-all no-underline flex flex-col justify-between gap-1.5 sm:gap-2 group min-w-0"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-zinc-700">
                    <Trophy size={13} className="text-amber-500" />
                    Cert
                  </span>
                  <MoreHorizontal size={13} className="text-zinc-300 group-hover:text-zinc-600" />
                </div>
                <div>
                  <p className="text-base font-extrabold text-[#141417] m-0 tabular-nums">
                    {loading ? (
                      <Skeleton className="h-5 w-8 rounded-md my-0.5" />
                    ) : (
                      stats.achievements + stats.competitions
                    )}
                  </p>
                  <p className="text-[10px] text-zinc-400 m-0 truncate">
                    {stats.competitions} lomba
                  </p>
                </div>
                <span className="text-[10px] font-bold text-emerald-600">Active</span>
              </Link>

              <Link
                to={`/${ADMIN_PATH}/experience`}
                className="bg-white rounded-2xl p-2.5 sm:p-3 border border-[#ebecef] hover:border-zinc-300 transition-all no-underline flex flex-col justify-between gap-1.5 sm:gap-2 group min-w-0"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-zinc-700">
                    <Briefcase size={13} className="text-emerald-600" />
                    Karir
                  </span>
                  <MoreHorizontal size={13} className="text-zinc-300 group-hover:text-zinc-600" />
                </div>
                <div>
                  <p className="text-base font-extrabold text-[#141417] m-0 tabular-nums">
                    {loading ? (
                      <Skeleton className="h-5 w-8 rounded-md my-0.5" />
                    ) : (
                      stats.experiences + stats.education
                    )}
                  </p>
                  <p className="text-[10px] text-zinc-400 m-0 truncate">
                    {stats.education} institusi
                  </p>
                </div>
                <span className="text-[10px] font-bold text-emerald-600">Active</span>
              </Link>
            </div>
          </div>
        </div>

        {/* 2. CENTER CARD: Signature 2×2 Metric Bento Grid (1 Vibrant Accent Hero + 3 Soft Tiles) */}
        <div className="xl:col-span-4 adm-bento-card p-2.5 sm:p-3.5 grid grid-cols-2 gap-2.5 sm:gap-3">
          {/* Tile 1: Vibrant Accent Hero Tile (Finexy Coral / Volt Lime) */}
          <Link
            to={`/${ADMIN_PATH}/analytics`}
            className="adm-accent-hero-tile rounded-[20px] sm:rounded-[22px] p-3.5 sm:p-5 flex flex-col justify-between min-h-[132px] sm:min-h-[154px] no-underline transition-transform hover:-translate-y-0.5 min-w-0"
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11.5px] sm:text-[13px] font-semibold opacity-90 truncate">
                Total Pageviews
              </span>
              <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/20 border border-white/30 flex items-center justify-center shrink-0">
                <BarChart3 size={14} />
              </span>
            </div>

            <div className="my-1.5 sm:my-2">
              <p className="font-extrabold text-[23px] sm:text-[32px] tracking-[-0.04em] leading-none m-0 tabular-nums">
                {loading ? (
                  <Skeleton className="h-8 w-20 rounded-xl bg-white/25 inline-block align-middle" />
                ) : (
                  analyticsMetrics.totalPageviews.toLocaleString('id-ID')
                )}
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-[10.5px] sm:text-[11px] font-bold">
              <span className="px-2 py-0.5 rounded-full bg-white/20 shrink-0">
                ↑ {analyticsMetrics.activeUsersNow} Aktif
              </span>
              <span className="opacity-85 truncate">7 hari</span>
            </div>
          </Link>

          {/* Tile 2: Pengunjung Unik */}
          <Link
            to={`/${ADMIN_PATH}/analytics`}
            className="bg-[#f7f8fa] hover:bg-[#f1f3f6] border border-[#efeff2] rounded-[20px] sm:rounded-[22px] p-3.5 sm:p-5 flex flex-col justify-between min-h-[132px] sm:min-h-[154px] no-underline transition-all hover:-translate-y-0.5 min-w-0"
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11.5px] sm:text-[13px] font-semibold text-[#141417] truncate">
                Unique Visitors
              </span>
              <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white border border-[#ebecef] text-[#141417] flex items-center justify-center shrink-0 shadow-2xs">
                <Globe size={14} />
              </span>
            </div>

            <div className="my-1.5 sm:my-2">
              <p className="font-extrabold text-[23px] sm:text-[32px] tracking-[-0.04em] text-[#141417] leading-none m-0 tabular-nums">
                {loading ? (
                  <Skeleton className="h-8 w-16 rounded-xl inline-block align-middle" />
                ) : (
                  analyticsMetrics.totalVisitors.toLocaleString('id-ID')
                )}
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-[10.5px] sm:text-[11px]">
              <span className="font-bold text-emerald-600 shrink-0">
                {analyticsMetrics.avgSessionDuration}
              </span>
              <span className="text-zinc-400 truncate">rata-rata</span>
            </div>
          </Link>

          {/* Tile 3: Inbox & Guestbook */}
          <Link
            to={`/${ADMIN_PATH}/messages`}
            className="bg-[#f7f8fa] hover:bg-[#f1f3f6] border border-[#efeff2] rounded-[20px] sm:rounded-[22px] p-3.5 sm:p-5 flex flex-col justify-between min-h-[132px] sm:min-h-[154px] no-underline transition-all hover:-translate-y-0.5 min-w-0"
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11.5px] sm:text-[13px] font-semibold text-[#141417] truncate">
                Interaksi Masuk
              </span>
              <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white border border-[#ebecef] text-[#141417] flex items-center justify-center shrink-0 shadow-2xs">
                <MessageSquare size={14} />
              </span>
            </div>

            <div className="my-1.5 sm:my-2">
              <p className="font-extrabold text-[23px] sm:text-[32px] tracking-[-0.04em] text-[#141417] leading-none m-0 tabular-nums">
                {loading ? (
                  <Skeleton className="h-8 w-14 rounded-xl inline-block align-middle" />
                ) : (
                  (stats.contactTotal + stats.guestbookTotal).toLocaleString('id-ID')
                )}
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-[10.5px] sm:text-[11px]">
              {pendingInbox > 0 ? (
                <span className="font-bold text-amber-600 truncate">
                  ● {pendingInbox} menunggu
                </span>
              ) : (
                <span className="font-bold text-emerald-600 truncate">
                  ↑ 100% terbalas
                </span>
              )}
            </div>
          </Link>

          {/* Tile 4: Social Feed & CV */}
          <Link
            to={`/${ADMIN_PATH}/social-feed`}
            className="bg-[#f7f8fa] hover:bg-[#f1f3f6] border border-[#efeff2] rounded-[20px] sm:rounded-[22px] p-3.5 sm:p-5 flex flex-col justify-between min-h-[132px] sm:min-h-[154px] no-underline transition-all hover:-translate-y-0.5 min-w-0"
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11.5px] sm:text-[13px] font-semibold text-[#141417] truncate">
                Social &amp; CV
              </span>
              <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white border border-[#ebecef] text-[#141417] flex items-center justify-center shrink-0 shadow-2xs">
                <Share2 size={14} />
              </span>
            </div>

            <div className="my-1.5 sm:my-2">
              <p className="font-extrabold text-[23px] sm:text-[32px] tracking-[-0.04em] text-[#141417] leading-none m-0 tabular-nums">
                {loading ? (
                  <Skeleton className="h-8 w-12 rounded-xl inline-block align-middle" />
                ) : (
                  stats.socialPosts
                )}
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-[10.5px] sm:text-[11px]">
              <span
                className={`font-bold shrink-0 ${
                  cvComplete ? 'text-emerald-600' : 'text-amber-600'
                }`}
              >
                CV {cvCount}/2
              </span>
              <span className="text-zinc-400 truncate">• {cvBadge}</span>
            </div>
          </Link>
        </div>

        {/* 3. RIGHT CARD: Finexy Striped Dual-Tone Bar Chart + Monetra Floating Tooltip */}
        <div className="xl:col-span-4 adm-bento-card p-4 sm:p-6 flex flex-col justify-between gap-3.5 sm:gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-[#141417] tracking-[-0.02em] m-0">
                Trafik Pengunjung
              </h2>
              <p className="text-xs text-[#63666f] m-0 mt-0.5">
                Perbandingan pageviews &amp; sesi unik 7 hari terakhir
              </p>
            </div>
            <Link
              to={`/${ADMIN_PATH}/analytics`}
              className="w-8 h-8 rounded-full bg-[#f7f8fa] hover:bg-[#18181b] text-[#141417] hover:text-white border border-[#ebecef] flex items-center justify-center transition-colors shrink-0 no-underline"
              title="Buka Detail Google Analytics"
            >
              <ArrowUpRight size={15} />
            </Link>
          </div>

          <div className="adm-bento-inner p-4 flex-1 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#141417]">Pageviews vs Visitors</span>
              <div className="flex items-center gap-3 text-[11px] font-semibold text-[#63666f]">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block"
                    style={{ background: 'var(--a-accent)' }}
                  />
                  Views
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#18181b] inline-block" />
                  Unik
                </span>
              </div>
            </div>

            {/* Striped Accent + Matte Obsidian Capsule Bar Chart */}
            {trendPoints.length === 0 ? (
              <div className="h-44 flex items-center justify-center text-xs text-zinc-400">
                Belum ada data trafik 7 hari terakhir.
              </div>
            ) : (
              <div className="relative pt-7">
                {/* Subtle horizontal dashed guide lines */}
                <div className="absolute inset-x-0 top-7 bottom-6 flex flex-col justify-between pointer-events-none">
                  <div className="border-b border-dashed border-zinc-200/80" />
                  <div className="border-b border-dashed border-zinc-200/80" />
                  <div className="border-b border-dashed border-zinc-200/80" />
                </div>

                <div className="relative z-10 grid grid-cols-7 gap-2 items-end h-44">
                  {trendPoints.map((point, idx) => {
                    const totalPct =
                      point.pageviews > 0
                        ? Math.max(24, Math.round((point.pageviews / maxTrendViews) * 100))
                        : 12;
                    const visitorRatio =
                      point.pageviews > 0
                        ? Math.min(0.72, Math.max(0.28, point.visitors / point.pageviews))
                        : 0.45;
                    const showTooltip =
                      hoveredBarIdx !== null ? hoveredBarIdx === idx : idx === peakBarIdx;

                    return (
                      <div
                        key={point.date}
                        className="flex flex-col items-center h-full justify-end gap-1.5 min-w-0 cursor-pointer"
                        onMouseEnter={() => setHoveredBarIdx(idx)}
                        onMouseLeave={() => setHoveredBarIdx(null)}
                      >
                        <div className="relative w-full flex-1 flex flex-col items-center justify-end">
                          {showTooltip && (
                            <div className="absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#18181b] text-white text-[10px] font-extrabold whitespace-nowrap shadow-md z-20">
                              {point.pageviews}v
                            </div>
                          )}

                          <div
                            className="w-full max-w-[30px] flex flex-col gap-[3px] transition-all duration-300"
                            style={{ height: `${totalPct}%` }}
                          >
                            {/* Top Striped Accent Capsule */}
                            <div
                              className="w-full rounded-[8px] adm-striped-accent transition-opacity"
                              style={{
                                flex: `${Math.max(1, 1 - visitorRatio)} 1 0%`,
                                opacity: point.pageviews > 0 ? 1 : 0.3,
                              }}
                            />
                            {/* Bottom Matte Obsidian Capsule */}
                            <div
                              className="w-full rounded-[8px] bg-[#18181b] transition-opacity"
                              style={{
                                flex: `${Math.max(0.45, visitorRatio)} 1 0%`,
                                opacity: point.visitors > 0 ? 1 : 0.2,
                              }}
                            />
                          </div>
                        </div>

                        <span
                          className={`text-[10.5px] font-semibold truncate w-full text-center ${
                            showTooltip ? 'text-[#141417] font-extrabold' : 'text-zinc-400'
                          }`}
                        >
                          {point.date.split(' ')[0]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =======================================================
          ROW 2: LEFT STACK (QUOTA + METALLIC CARDS) & RIGHT ACTIVITY TABLE
         ======================================================= */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT STACK (4 cols) */}
        <div className="xl:col-span-4 flex flex-col gap-5">
          {/* Card A: Diagonal-Hatched Cloud Capacity Progress (Finexy "Monthly Spending Limit") */}
          <div className="adm-bento-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[15px] font-extrabold text-[#141417] tracking-[-0.02em] m-0">
                Kapasitas Cloud &amp; Database
              </h3>
              <div className="flex items-center gap-1.5">
                <Link
                  to={`/${ADMIN_PATH}/performance`}
                  className="px-2.5 py-1 rounded-full bg-[#f7f8fa] hover:bg-[#18181b] text-[#141417] hover:text-white border border-[#ebecef] text-[10.5px] font-bold no-underline transition-colors"
                >
                  Performance ↗
                </Link>
                <button
                  type="button"
                  onClick={fetchUsageData}
                  disabled={usageLoading}
                  className="w-7 h-7 rounded-full bg-[#f7f8fa] hover:bg-zinc-200/70 border border-[#ebecef] flex items-center justify-center text-zinc-600 cursor-pointer transition-colors"
                  title="Hitung ulang pemakaian database & storage"
                >
                  <RefreshCw size={12} className={usageLoading ? 'spin' : ''} />
                </button>
              </div>
            </div>

            {/* Diagonal-Hatched Track + Vibrant Accent Fill */}
            <div className="w-full h-3.5 rounded-full adm-hatched-track overflow-hidden p-[2px]">
              <div
                className="h-full rounded-full adm-accent-fill transition-all duration-700"
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(totalCloudBytes > 0 ? 14 : 4, totalCloudPct)
                  )}%`,
                }}
              />
            </div>

            <div className="flex items-center justify-between text-xs">
              <span>
                <strong className="text-[#141417] font-extrabold">
                  {usage ? formatBytes(totalCloudBytes) : '...'}
                </strong>{' '}
                <span className="text-zinc-400">terpakai dari</span>
              </span>
              <span className="font-bold text-[#63666f]">
                {formatBytes(totalCloudLimitBytes)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="rounded-2xl bg-[#f7f8fa] border border-[#efeff2] px-3 py-2.5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-500">
                  <Database size={12} className="text-emerald-600" />
                  <span>Postgres DB</span>
                </div>
                <p className="text-xs font-extrabold text-[#141417] m-0 mt-1">
                  {usage ? formatBytes(dbBytes) : '...'}
                </p>
                <p className="text-[10px] text-zinc-400 m-0">
                  {(usage?.totalRows ?? 0).toLocaleString('id-ID')} baris
                </p>
              </div>

              <div className="rounded-2xl bg-[#f7f8fa] border border-[#efeff2] px-3 py-2.5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-500">
                  <HardDrive size={12} style={{ color: 'var(--a-accent)' }} />
                  <span>Cloud Storage</span>
                </div>
                <p className="text-xs font-extrabold text-[#141417] m-0 mt-1">
                  {usage ? formatBytes(storageBytes) : '...'}
                </p>
                <p className="text-[10px] text-zinc-400 m-0">
                  {usage?.totalFiles ?? 0} file aktif
                </p>
              </div>
            </div>
          </div>

          {/* Card B: Metallic System & Domain Cards (Finexy "My Cards" + Monetra Quick Dock) */}
          <div className="adm-bento-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-[#f7f8fa] border border-[#ebecef] flex items-center justify-center text-[#141417]">
                  <Globe size={15} />
                </span>
                <h3 className="text-[15px] font-extrabold text-[#141417] tracking-[-0.02em] m-0">
                  Domain &amp; Layanan
                </h3>
              </div>
              <Link
                to={`/${ADMIN_PATH}/maintenance`}
                className="px-3 py-1.5 rounded-full bg-[#f7f8fa] hover:bg-[#18181b] text-[#141417] hover:text-white border border-[#ebecef] text-[11px] font-bold no-underline transition-colors"
              >
                {maintenanceSettings.is_enabled ? 'Matikan Lock' : '+ Maintenance'}
              </Link>
            </div>

            {/* Dual Visual Metallic Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Card 1: Matte Obsidian Metallic Card */}
              <a
                href="https://mrakha.my.id"
                target="_blank"
                rel="noreferrer"
                className="adm-metallic-dark rounded-[22px] p-4 min-h-[148px] flex flex-col justify-between no-underline group transition-transform hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Wifi size={14} className="rotate-90 text-zinc-400" />
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        maintenanceSettings.is_enabled
                          ? 'bg-amber-400/20 text-amber-300'
                          : 'bg-white/15 text-white'
                      }`}
                    >
                      {maintenanceSettings.is_enabled ? 'Maintenance' : 'Active'}
                    </span>
                  </div>
                  {/* Overlapping dual circles (Finexy card emblem nod) */}
                  <div className="flex items-center -space-x-1.5">
                    <span className="w-4 h-4 rounded-full bg-rose-500/90 inline-block" />
                    <span className="w-4 h-4 rounded-full bg-amber-400/90 inline-block" />
                  </div>
                </div>

                <div>
                  <p className="text-[10px] text-zinc-400 uppercase tracking-wider m-0">
                    Web Portofolio
                  </p>
                  <div className="flex items-end justify-between gap-2 mt-1">
                    <p className="text-xs font-bold text-white font-mono m-0 truncate">
                      mrakha.my.id
                    </p>
                    <span className="text-[10px] font-mono text-zinc-300 shrink-0">
                      SSL • RLS
                    </span>
                  </div>
                </div>
              </a>

              {/* Card 2: Vibrant Accent Metallic Card */}
              <a
                href="https://bio.mrakha.my.id"
                target="_blank"
                rel="noreferrer"
                className="adm-metallic-accent rounded-[22px] p-4 min-h-[148px] flex flex-col justify-between no-underline group transition-transform hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Link2 size={14} className="opacity-80" />
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/25">
                      {isBioLocked ? 'Locked' : 'Active'}
                    </span>
                  </div>
                  <Sparkles size={16} className="opacity-80" />
                </div>

                <div>
                  <p className="text-[10px] uppercase tracking-wider opacity-80 m-0">
                    Bio Link Hub
                  </p>
                  <div className="flex items-end justify-between gap-2 mt-1">
                    <p className="text-xs font-bold font-mono m-0 truncate">
                      bio.mrakha.my.id
                    </p>
                    <ArrowUpRight size={14} className="shrink-0 opacity-85" />
                  </div>
                </div>
              </a>
            </div>

            {/* Quick Jump Strip (Monetra "Quick send" circular dock style) */}
            <div className="pt-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                  Akses Cepat Modul
                </span>
                <span className="text-[11px] text-zinc-400">15 modul</span>
              </div>
              <div className="flex items-center justify-between gap-1.5 overflow-x-auto pb-1">
                {quickDockShortcuts.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    title={item.label}
                    className="flex flex-col items-center gap-1 min-w-[44px] no-underline group"
                  >
                    <span className="w-10 h-10 rounded-full bg-[#f7f8fa] group-hover:bg-[#18181b] border border-[#ebecef] group-hover:border-[#18181b] text-[#141417] group-hover:text-white flex items-center justify-center transition-all">
                      <item.icon size={15} />
                    </span>
                    <span className="text-[10px] font-semibold text-zinc-500 group-hover:text-zinc-900 truncate max-w-[52px]">
                      {item.label.split(' ')[0]}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT WIDE BENTO CARD (8 cols): Finexy "Recent Activities" Table + All Modules & Storage */}
        <div className="xl:col-span-8 adm-bento-card p-4 sm:p-6">
          {/* Header & Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
              <h2 className="text-base sm:text-lg font-extrabold text-[#141417] tracking-[-0.025em] m-0">
                {activityTab === 'logs'
                  ? 'Aktivitas Terbaru'
                  : activityTab === 'modules'
                    ? 'Direktori 15 Modul CMS'
                    : 'Tabel Postgres & Bucket'}
              </h2>

              <div className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 rounded-full bg-[#f4f5f7] border border-[#ebecef] w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setActivityTab('logs')}
                  className={`px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-full text-[11px] font-bold border-0 cursor-pointer transition-all text-center truncate ${
                    activityTab === 'logs'
                      ? 'bg-[#18181b] text-white shadow-2xs'
                      : 'bg-transparent text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  Log ({logStats.total})
                </button>
                <button
                  type="button"
                  onClick={() => setActivityTab('modules')}
                  className={`px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-full text-[11px] font-bold border-0 cursor-pointer transition-all text-center truncate ${
                    activityTab === 'modules'
                      ? 'bg-[#18181b] text-white shadow-2xs'
                      : 'bg-transparent text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  Modul (15)
                </button>
                <button
                  type="button"
                  onClick={() => setActivityTab('storage')}
                  className={`px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-full text-[11px] font-bold border-0 cursor-pointer transition-all text-center truncate ${
                    activityTab === 'storage'
                      ? 'bg-[#18181b] text-white shadow-2xs'
                      : 'bg-transparent text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  DB &amp; Bucket
                </button>
              </div>
            </div>

            {activityTab !== 'storage' && (
              <div className="flex items-center gap-2 w-full md:w-auto">
                <div className="relative flex-1 sm:w-[210px]">
                  <Search
                    size={14}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
                  />
                  <input
                    type="text"
                    value={activitySearch}
                    onChange={(e) => setActivitySearch(e.target.value)}
                    placeholder={
                      activityTab === 'logs' ? 'Cari aktivitas...' : 'Cari modul...'
                    }
                    className="w-full h-9 pl-9 pr-3 rounded-full bg-[#f7f8fa] border border-[#ebecef] text-xs font-medium text-[#141417] placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:border-zinc-900 transition-colors"
                  />
                </div>

                <Link
                  to={`/${ADMIN_PATH}/logs`}
                  className="h-9 px-3.5 rounded-full bg-[#f7f8fa] hover:bg-[#18181b] text-[#141417] hover:text-white border border-[#ebecef] text-xs font-bold inline-flex items-center gap-1.5 no-underline transition-colors shrink-0"
                >
                  <span>Semua Log</span>
                  <ArrowUpRight size={13} />
                </Link>
              </div>
            )}
          </div>

          {/* TAB 1: FINEXY-STYLE RECENT ACTIVITIES (Mobile Cards + Desktop Table) */}
          {activityTab === 'logs' && (
            <>
              {/* Mobile Activity Cards (< md) */}
              <div className="md:hidden space-y-2.5">
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="rounded-2xl bg-[#f7f8fa] border border-[#efeff2] p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-1">
                          <Skeleton className="w-7 h-7 rounded-full shrink-0" />
                          <Skeleton className="h-3.5 w-3/4 rounded-md" />
                        </div>
                        <Skeleton className="h-4 w-16 rounded-full shrink-0" />
                      </div>
                      <div className="flex items-center justify-between pl-9">
                        <Skeleton className="h-3 w-20 rounded-md" />
                        <Skeleton className="h-3 w-24 rounded-md" />
                      </div>
                    </div>
                  ))
                ) : filteredLogs.length === 0 ? (
                  <p className="py-10 text-center text-xs text-zinc-400 m-0">
                    Belum ada catatan aktivitas yang sesuai.
                  </p>
                ) : (
                  filteredLogs.map((log, idx) => {
                    const dotColor =
                      log.level === 'SUCCESS'
                        ? 'bg-emerald-500'
                        : log.level === 'WARNING'
                          ? 'bg-amber-500'
                          : log.level === 'ERROR'
                            ? 'bg-rose-500'
                            : 'bg-sky-500';
                    const statusText =
                      log.level === 'SUCCESS'
                        ? 'Completed'
                        : log.level === 'WARNING'
                          ? 'Warning'
                          : log.level === 'ERROR'
                            ? 'Alert'
                            : 'Recorded';
                    const statusTextColor =
                      log.level === 'SUCCESS'
                        ? 'text-emerald-600'
                        : log.level === 'WARNING'
                          ? 'text-amber-600'
                          : log.level === 'ERROR'
                            ? 'text-rose-600'
                            : 'text-zinc-600';

                    return (
                      <Link
                        key={log.id || idx}
                        to={`/${ADMIN_PATH}/logs`}
                        className="block rounded-2xl bg-[#f7f8fa] hover:bg-zinc-100/80 border border-[#efeff2] p-3 no-underline transition-colors space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-7 h-7 rounded-full bg-white border border-[#ebecef] flex items-center justify-center text-[#141417] shrink-0">
                              <Activity size={13} />
                            </span>
                            <span className="text-xs font-bold text-[#141417] line-clamp-1">
                              {log.action}
                            </span>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-bold shrink-0 ${statusTextColor}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                            {statusText}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-400 pl-9">
                          <span className="font-mono truncate">
                            {log.page_url || '/'}
                          </span>
                          <span className="shrink-0">
                            {new Date(log.created_at).toLocaleString('id-ID', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                      </Link>
                    );
                  })
                )}
              </div>

              {/* Desktop Table (>= md) */}
              <div className="hidden md:block overflow-x-auto -mx-1 px-1">
                <table className="w-full min-w-[640px] border-collapse">
                <thead>
                  <tr className="bg-[#f7f8fa] text-[#71717a] text-xs font-semibold">
                    <th className="py-3 pl-3.5 pr-2 text-left rounded-l-xl w-9">
                      <span className="w-4 h-4 rounded-[5px] border border-zinc-300 inline-block align-middle" />
                    </th>
                    <th className="py-3 px-3 text-left">Log ID</th>
                    <th className="py-3 px-3 text-left">Aktivitas</th>
                    <th className="py-3 px-3 text-left">Target</th>
                    <th className="py-3 px-3 text-left">Status</th>
                    <th className="py-3 px-3 text-left">Waktu</th>
                    <th className="py-3 pl-2 pr-3.5 text-right rounded-r-xl w-10" />
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i} className="border-b border-zinc-100">
                        <td className="py-3.5 pl-3.5 pr-2">
                          <Skeleton className="w-4 h-4 rounded-[5px]" />
                        </td>
                        <td className="py-3.5 px-3">
                          <Skeleton className="h-4 w-20 rounded-md" />
                        </td>
                        <td className="py-3.5 px-3">
                          <Skeleton className="h-4 w-44 rounded-md" />
                        </td>
                        <td className="py-3.5 px-3">
                          <Skeleton className="h-4 w-24 rounded-md" />
                        </td>
                        <td className="py-3.5 px-3">
                          <Skeleton className="h-5 w-20 rounded-full" />
                        </td>
                        <td className="py-3.5 px-3">
                          <Skeleton className="h-4 w-28 rounded-md" />
                        </td>
                        <td className="py-3.5 pl-2 pr-3.5 text-right">
                          <Skeleton className="h-4 w-6 rounded-md ml-auto" />
                        </td>
                      </tr>
                    ))
                  ) : filteredLogs.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="py-12 text-center text-xs text-zinc-400"
                      >
                        Belum ada catatan aktivitas yang sesuai.
                      </td>
                    </tr>
                  ) : (
                    filteredLogs.map((log, idx) => {
                      const isHighlighted = idx === 0 || log.level === 'ERROR';
                      const dotColor =
                        log.level === 'SUCCESS'
                          ? 'bg-emerald-500'
                          : log.level === 'WARNING'
                            ? 'bg-amber-500'
                            : log.level === 'ERROR'
                              ? 'bg-rose-500'
                              : 'bg-sky-500';
                      const statusText =
                        log.level === 'SUCCESS'
                          ? 'Completed'
                          : log.level === 'WARNING'
                            ? 'Warning'
                            : log.level === 'ERROR'
                              ? 'Alert'
                              : 'Recorded';
                      const statusTextColor =
                        log.level === 'SUCCESS'
                          ? 'text-emerald-600'
                          : log.level === 'WARNING'
                            ? 'text-amber-600'
                            : log.level === 'ERROR'
                              ? 'text-rose-600'
                              : 'text-zinc-700';

                      return (
                        <tr
                          key={log.id || idx}
                          className={`border-b border-zinc-100 last:border-b-0 transition-colors ${
                            isHighlighted ? 'bg-[#fafafb]' : 'hover:bg-[#fafafb]'
                          }`}
                        >
                          <td className="py-3.5 pl-3.5 pr-2">
                            {isHighlighted ? (
                              <span className="w-4 h-4 rounded-[5px] bg-[#18181b] text-white inline-flex items-center justify-center">
                                <Check size={11} strokeWidth={3} />
                              </span>
                            ) : (
                              <span className="w-4 h-4 rounded-[5px] border border-zinc-300 inline-block" />
                            )}
                          </td>
                          <td className="py-3.5 px-3 text-xs font-mono font-semibold text-zinc-500 whitespace-nowrap">
                            LOG_{(log.id || String(idx + 1)).slice(0, 6).toUpperCase()}
                          </td>
                          <td className="py-3.5 px-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-7 h-7 rounded-full bg-[#f4f5f7] border border-[#ebecef] flex items-center justify-center text-[#141417] shrink-0">
                                <Activity size={13} />
                              </span>
                              <span className="text-xs font-bold text-[#141417] truncate max-w-[230px]">
                                {log.action}
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-3 text-xs font-mono text-zinc-500 whitespace-nowrap">
                            <span className="truncate block max-w-[120px]">
                              {log.page_url || '/'}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 text-xs font-bold ${statusTextColor}`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                              {statusText}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 text-xs text-zinc-500 whitespace-nowrap">
                            {new Date(log.created_at).toLocaleString('id-ID', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </td>
                          <td className="py-3.5 pl-2 pr-3.5 text-right">
                            <Link
                              to={`/${ADMIN_PATH}/logs`}
                              className="inline-flex items-center justify-center w-7 h-7 rounded-full hover:bg-zinc-100 text-zinc-400 hover:text-zinc-900 no-underline"
                              title="Buka detail log"
                            >
                              <MoreHorizontal size={15} />
                            </Link>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
              </div>
            </>
          )}

          {/* TAB 2: ALL 15 CMS MODULES DIRECTORY (Mobile Cards + Desktop Table) */}
          {activityTab === 'modules' && (
            <>
              {/* Mobile Module Cards (< md) */}
              <div className="md:hidden space-y-2.5">
                {filteredModules.map((mod) => {
                  const dotClass =
                    mod.tone === 'emerald'
                      ? 'bg-emerald-500'
                      : mod.tone === 'amber'
                        ? 'bg-amber-500'
                        : 'bg-rose-500';
                  const textClass =
                    mod.tone === 'emerald'
                      ? 'text-emerald-600'
                      : mod.tone === 'amber'
                        ? 'text-amber-600'
                        : 'text-rose-600';

                  return (
                    <Link
                      key={mod.code}
                      to={mod.to}
                      className="flex items-center justify-between gap-3 rounded-2xl bg-[#f7f8fa] hover:bg-zinc-100/80 border border-[#efeff2] p-3 no-underline transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-9 h-9 rounded-full bg-white border border-[#ebecef] flex items-center justify-center text-[#141417] shrink-0">
                          <mod.icon size={15} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#141417] m-0 truncate">
                            {mod.label}
                          </p>
                          <p className="text-[11px] text-zinc-500 m-0 truncate">
                            {mod.metric}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-bold ${textClass}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
                          {mod.status}
                        </span>
                        <ArrowUpRight size={14} className="text-zinc-400" />
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* Desktop Table (>= md) */}
              <div className="hidden md:block overflow-x-auto -mx-1 px-1">
                <table className="w-full min-w-[620px] border-collapse">
                <thead>
                  <tr className="bg-[#f7f8fa] text-[#71717a] text-xs font-semibold">
                    <th className="py-3 pl-4 pr-3 text-left rounded-l-xl">ID</th>
                    <th className="py-3 px-3 text-left">Modul CMS</th>
                    <th className="py-3 px-3 text-left">Data Tercatat</th>
                    <th className="py-3 px-3 text-left">Status</th>
                    <th className="py-3 pl-3 pr-4 text-right rounded-r-xl">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredModules.map((mod) => {
                    const dotClass =
                      mod.tone === 'emerald'
                        ? 'bg-emerald-500'
                        : mod.tone === 'amber'
                          ? 'bg-amber-500'
                          : 'bg-rose-500';
                    const textClass =
                      mod.tone === 'emerald'
                        ? 'text-emerald-600'
                        : mod.tone === 'amber'
                          ? 'text-amber-600'
                          : 'text-rose-600';
                    return (
                      <tr
                        key={mod.code}
                        className="border-b border-zinc-100 last:border-b-0 hover:bg-[#fafafb] transition-colors"
                      >
                        <td className="py-3 pl-4 pr-3 text-xs font-mono font-semibold text-zinc-400">
                          {mod.code}
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2.5">
                            <span className="w-8 h-8 rounded-full bg-[#f4f5f7] border border-[#ebecef] flex items-center justify-center text-[#141417] shrink-0">
                              <mod.icon size={14} />
                            </span>
                            <div>
                              <p className="text-xs font-bold text-[#141417] m-0">
                                {mod.label}
                              </p>
                              <p className="text-[11px] text-zinc-400 m-0">
                                {mod.category}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-xs font-semibold text-zinc-700">
                          {mod.metric}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-bold ${textClass}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
                            {mod.status}
                          </span>
                        </td>
                        <td className="py-3 pl-3 pr-4 text-right">
                          <Link
                            to={mod.to}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#f4f5f7] hover:bg-[#18181b] text-[#141417] hover:text-white text-[11px] font-bold no-underline transition-colors"
                          >
                            <span>Kelola</span>
                            <ArrowUpRight size={12} />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              </div>
            </>
          )}

          {/* TAB 3: POSTGRES TABLES & CLOUD STORAGE BUCKETS */}
          {activityTab === 'storage' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div className="adm-bento-inner p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#141417] flex items-center gap-1.5">
                    <Database size={14} className="text-emerald-600" />
                    Tabel Postgres ({usage?.tables.length ?? 0})
                  </span>
                  <span className="text-[11px] font-mono font-bold text-zinc-500">
                    {formatBytes(dbBytes)}
                  </span>
                </div>

                <div className="space-y-2 max-h-[290px] overflow-y-auto pr-1">
                  {(usage?.tables ?? []).length === 0 ? (
                    <p className="text-xs text-zinc-400 py-6 text-center m-0">
                      Memuat rincian tabel...
                    </p>
                  ) : (
                    (usage?.tables ?? []).map((tbl) => {
                      const pct = Math.max(5, Math.round((tbl.bytes / maxTableBytes) * 100));
                      return (
                        <div
                          key={tbl.table}
                          className="bg-white rounded-2xl border border-[#ebecef] p-3 space-y-1.5"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-mono font-bold text-[#141417] truncate">
                              {tbl.table}
                            </span>
                            <span className="font-mono font-bold text-zinc-600 shrink-0">
                              {formatBytes(tbl.bytes)}
                            </span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-zinc-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#18181b]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <p className="text-[10px] text-zinc-400 m-0">
                            {tbl.rows.toLocaleString('id-ID')} baris aktif
                          </p>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="adm-bento-inner p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#141417] flex items-center gap-1.5">
                    <HardDrive size={14} style={{ color: 'var(--a-accent)' }} />
                    Storage Buckets ({usage?.buckets.length ?? 0})
                  </span>
                  <span className="text-[11px] font-mono font-bold text-zinc-500">
                    {formatBytes(storageBytes)}
                  </span>
                </div>

                <div className="space-y-2 max-h-[290px] overflow-y-auto pr-1">
                  {(usage?.buckets ?? []).length === 0 ? (
                    <p className="text-xs text-zinc-400 py-6 text-center m-0">
                      Memuat rincian bucket...
                    </p>
                  ) : (
                    (usage?.buckets ?? []).map((b) => {
                      const pct = Math.max(5, Math.round((b.bytes / maxBucketBytes) * 100));
                      return (
                        <div
                          key={b.bucket}
                          className="bg-white rounded-2xl border border-[#ebecef] p-3 space-y-1.5"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-mono font-bold text-[#141417] truncate">
                              /{b.bucket}
                            </span>
                            <span className="font-mono font-bold text-zinc-600 shrink-0">
                              {formatBytes(b.bytes)}
                            </span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-zinc-100 overflow-hidden">
                            <div
                              className="h-full rounded-full adm-accent-fill"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <p className="text-[10px] text-zinc-400 m-0">
                            {b.files.toLocaleString('id-ID')} file tersimpan
                          </p>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
