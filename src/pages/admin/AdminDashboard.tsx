import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderOpen,
  Trophy,
  Briefcase,
  TrendingUp,
  Plus,
  ArrowRight,
  Database,
  Activity,
  BarChart3,
  ScrollText,
  Share2,
  ExternalLink,
  Sparkles,
  MessageSquare,
  FileText,
  CheckCircle2,
  Clock,
  HardDrive,
  StickyNote,
  Save,
  Check,
  Shield,
  FileSpreadsheet,
  RefreshCw,
  AlertTriangle,
  Send,
} from 'lucide-react';
import {
  getProjects,
  getAchievements,
  getExperiences,
  getCompetitions,
  getCVSettings,
  getAllSocialPosts,
  supabase,
  ADMIN_PATH,
} from '@/lib/supabase';
import { getLogs, type LogEntry } from '@/lib/logger';
import { computeRealAnalyticsMetrics, type AnalyticsSummary } from '@/lib/ga';
import { toast } from 'sonner';

interface Stats {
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
  const [stats, setStats] = useState<Stats>({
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
  const [analyticsMetrics, setAnalyticsMetrics] = useState<AnalyticsSummary>(computeRealAnalyticsMetrics([], '7d'));
  const [loading, setLoading] = useState(true);

  // Quick Scratchpad State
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

  const fetchDashboardData = async () => {
    setLoading(true);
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
      const logsResult = logsRes.status === 'fulfilled' ? logsRes.value : { logs: [], source: 'local' as const };
      const cvSettings = cvRes.status === 'fulfilled' ? cvRes.value : [];
      const socialPosts = socialRes.status === 'fulfilled' ? socialRes.value : [];
      const guestbookData = guestbookRes.status === 'fulfilled' && (guestbookRes.value as any).data ? (guestbookRes.value as any).data : [];

      const realLogs = logsResult.logs || [];
      const unrepliedCount = guestbookData.filter((m: any) => !m.reply).length;

      const cvEn = cvSettings.find((c: any) => c.id === 'cv_en')?.url;
      const cvId = cvSettings.find((c: any) => c.id === 'cv_id')?.url;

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
  };

  useEffect(() => {
    fetchDashboardData();

    // Auto-refresh dashboard data every 60 seconds
    const interval = setInterval(() => {
      fetchDashboardData();
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const handleScratchpadChange = (val: string) => {
    setScratchpad(val);
    localStorage.setItem('admin_scratchpad_notes', val);
    setScratchpadSaved(true);
    setTimeout(() => setScratchpadSaved(false), 2000);
  };

  // Calculate completeness score
  const completenessItems = [
    { label: 'Minimal 4 Project Unggulan', done: stats.projects >= 4, link: `/${ADMIN_PATH}/projects` },
    { label: 'CV Versi Bahasa Inggris Terpasang', done: stats.hasCvEn, link: `/${ADMIN_PATH}/cv` },
    { label: 'CV Versi Bahasa Indonesia Terpasang', done: stats.hasCvId, link: `/${ADMIN_PATH}/cv` },
    { label: 'Postingan Social Feed Aktif (LinkedIn/IG)', done: stats.socialPosts >= 1, link: `/${ADMIN_PATH}/social-feed` },
    { label: 'Semua Pesan Guestbook Dibalas', done: stats.guestbookUnreplied === 0, link: `/${ADMIN_PATH}/guestbook` },
  ];
  const completedCount = completenessItems.filter((i) => i.done).length;
  const completenessPercent = Math.round((completedCount / completenessItems.length) * 100);

  const cards = [
    {
      label: 'Projects Portofolio',
      value: stats.projects,
      icon: FolderOpen,
      color: 'card-violet',
      link: `/${ADMIN_PATH}/projects`,
      badge: 'Utama',
    },
    {
      label: 'Achievements & Awards',
      value: stats.achievements,
      icon: Trophy,
      color: 'card-amber',
      link: `/${ADMIN_PATH}/achievements`,
      badge: 'Penghargaan',
    },
    {
      label: 'Pengalaman & Lomba',
      value: stats.experiences + stats.competitions,
      icon: Briefcase,
      color: 'card-emerald',
      link: `/${ADMIN_PATH}/experience`,
      badge: `${stats.experiences} Karir • ${stats.competitions} Lomba`,
    },
    {
      label: 'Pesan Guestbook',
      value: stats.guestbookTotal,
      icon: MessageSquare,
      color: 'card-cyan',
      link: `/${ADMIN_PATH}/guestbook`,
      badge: stats.guestbookUnreplied > 0 ? `${stats.guestbookUnreplied} Belum Dibalas` : 'Semua Dibalas',
      badgeColor: stats.guestbookUnreplied > 0 ? 'text-amber-600 bg-amber-50' : 'text-emerald-600 bg-emerald-50',
    },
  ];

  const quickActions = [
    { label: 'Tambah Project Baru', to: `/${ADMIN_PATH}/projects`, icon: FolderOpen, color: '#2563eb' },
    { label: 'Balas Pesan Guestbook', to: `/${ADMIN_PATH}/guestbook`, icon: MessageSquare, color: '#0ea5e9', alertBadge: stats.guestbookUnreplied },
    { label: 'Kelola Social Feed', to: `/${ADMIN_PATH}/social-feed`, icon: Share2, color: '#f43f5e' },
    { label: 'Perbarui Tautan CV', to: `/${ADMIN_PATH}/cv`, icon: FileText, color: '#10b981' },
    { label: 'Lihat Activity Logs', to: `/${ADMIN_PATH}/logs`, icon: ScrollText, color: '#d97706' },
    { label: 'Google Analytics GA4', to: `/${ADMIN_PATH}/analytics`, icon: BarChart3, color: '#6366f1' },
  ];

  return (
    <div className="dashboard-page">
      {/* Welcome Banner with Modern Greeting */}
      <div className="dashboard-banner">
        <div className="banner-content">
          <div className="banner-text">
            <div className="flex items-center gap-2 flex-wrap mb-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-600 border border-blue-500/20">
                <Sparkles size={12} className="animate-pulse" />
                <span>Command Center • v2.0 Active</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                <span>Supabase Live</span>
              </span>
            </div>
            <h2 className="banner-title">{getGreeting()}, Rakha! 👋</h2>
            <p className="banner-subtitle">
              Pusat kendali modern portofolio Anda — pantau statistik pengunjung real-time, interaksi guestbook, kelola CV dual-bahasa, dan audit log sistem.
            </p>
            <div className="flex items-center gap-2.5 mt-4 flex-wrap">
              <a
                href="/"
                target="_blank"
                rel="noreferrer"
                className="btn-primary text-xs !py-2 !px-3.5 inline-flex items-center gap-1.5"
              >
                <ExternalLink size={14} />
                <span>Buka Portofolio Publik</span>
              </a>
              <button
                onClick={fetchDashboardData}
                className="btn-secondary text-xs !py-2 !px-3.5 inline-flex items-center gap-1.5"
                disabled={loading}
              >
                <RefreshCw size={14} className={loading ? 'spin' : ''} />
                <span>Sinkron Ulang Data</span>
              </button>
            </div>
          </div>
          <div className="relative hidden md:flex items-center justify-center shrink-0">
            <img
              src="/Coura - Idea.png"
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

      {/* KPI Stats Cards */}
      <div className="stats-grid">
        {cards.map((card) => (
          <Link key={card.label} to={card.link} className={`stat-card ${card.color}`}>
            <div className="stat-card-inner">
              <div className="stat-icon-wrap">
                <card.icon size={22} />
              </div>
              <div className="stat-info">
                <p className="stat-label">{card.label}</p>
                <p className="stat-value">
                  {loading ? <span className="stat-loading" /> : card.value}
                </p>
                {card.badge && (
                  <span
                    className={`inline-block text-[11px] font-semibold mt-1 px-2 py-0.5 rounded ${
                      card.badgeColor || 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {card.badge}
                  </span>
                )}
              </div>
            </div>
            <TrendingUp size={16} className="stat-trend" />
          </Link>
        ))}
      </div>

      {/* Dual Grid: Analytics & Recent Logs */}
      <div className="analytics-grid-2">
        {/* Analytics Card Preview */}
        <div className="analytics-card">
          <div className="analytics-card-title">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <BarChart3 size={18} />
              </div>
              <span className="font-bold">Telemetri & Lalu Lintas (GA4)</span>
            </div>
            <Link
              to={`/${ADMIN_PATH}/analytics`}
              className="text-xs text-blue-600 font-bold hover:underline flex items-center gap-1 bg-blue-50 px-2.5 py-1 rounded-lg"
            >
              Lihat Detail <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/60">
              <p className="text-xs font-semibold text-slate-500 mb-1">Pengunjung Aktif (5m)</p>
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                <span className="font-extrabold text-slate-900 text-xl tracking-tight">
                  {analyticsMetrics.activeUsersNow}
                </span>
                <span className="text-[11px] text-emerald-600 font-bold">Live</span>
              </div>
            </div>
            <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/60">
              <p className="text-xs font-semibold text-slate-500 mb-1">Total Pageviews (7H)</p>
              <span className="font-extrabold text-slate-900 text-xl tracking-tight">
                {analyticsMetrics.totalPageviews.toLocaleString('id-ID')}
              </span>
            </div>
          </div>

          <div className="text-xs text-slate-600 bg-blue-50/60 border border-blue-100 p-3 rounded-xl flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              Status GA4: <strong className="text-emerald-700">Aktif & Merekam</strong>
            </span>
            <span className="text-[11px] text-slate-400 font-mono">Sync: Tiap 60s</span>
          </div>
        </div>

        {/* Website Activity Logs Stream */}
        <div className="analytics-card">
          <div className="analytics-card-title">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-cyan-50 text-cyan-600 flex items-center justify-center">
                <ScrollText size={18} />
              </div>
              <span className="font-bold">Aktivitas Terbaru Website</span>
            </div>
            <Link
              to={`/${ADMIN_PATH}/logs`}
              className="text-xs text-blue-600 font-bold hover:underline flex items-center gap-1 bg-blue-50 px-2.5 py-1 rounded-lg"
            >
              Semua Log <ArrowRight size={13} />
            </Link>
          </div>

          <div className="flex flex-col gap-2">
            {recentLogs.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">Belum ada aktivitas yang dicatat.</p>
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
                      {new Date(log.created_at).toLocaleTimeString('id-ID')} • {log.page_url || '/'}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* NEW FEATURE: Portfolio Completeness & Health Checklist + Scratchpad */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Checklist Widget */}
        <div className="analytics-card flex flex-col justify-between">
          <div>
            <div className="analytics-card-title">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 size={18} />
                </div>
                <span className="font-bold">Kesiapan & Kelengkapan Portofolio</span>
              </div>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                {completenessPercent}% Siap
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-100 rounded-full h-2.5 mb-4 overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-600 to-emerald-500 h-2.5 rounded-full transition-all duration-700 shadow-sm"
                style={{ width: `${completenessPercent}%` }}
              />
            </div>

            <div className="space-y-2.5">
              {completenessItems.map((item) => (
                <Link
                  key={item.label}
                  to={item.link}
                  className="flex items-center justify-between text-xs p-2 rounded-xl border transition-all hover:bg-slate-50"
                  style={{
                    borderColor: item.done ? '#e2e8f0' : '#fed7aa',
                    background: item.done ? '#ffffff' : '#fff7ed',
                  }}
                >
                  <div className="flex items-center gap-2">
                    {item.done ? (
                      <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                    ) : (
                      <AlertTriangle size={16} className="text-amber-500 shrink-0" />
                    )}
                    <span className={item.done ? 'text-slate-700 font-medium' : 'text-amber-900 font-bold'}>
                      {item.label}
                    </span>
                  </div>
                  <span className="text-[11px] text-blue-600 font-semibold underline flex items-center gap-1 shrink-0">
                    {item.done ? 'Periksa' : 'Lengkapi'} <ArrowRight size={11} />
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Tersinkronisasi otomatis dengan database Supabase</span>
            <span className="font-bold text-slate-700">{completedCount} dari {completenessItems.length} Checklist Selesai</span>
          </div>
        </div>

        {/* Admin Quick Scratchpad / Sticky Notes */}
        <div className="analytics-card flex flex-col justify-between">
          <div>
            <div className="analytics-card-title">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                  <StickyNote size={18} />
                </div>
                <span className="font-bold">Admin Quick Scratchpad</span>
              </div>
              <div className="flex items-center gap-2">
                {scratchpadSaved && (
                  <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1 animate-pulse">
                    <Check size={12} /> Tersimpan Otomatis
                  </span>
                )}
                <span className="text-[11px] text-slate-400 font-mono">
                  {scratchpad.length} Karakter
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-500 mb-2">
              Catatan cepat pengingat tugas portofolio (tersimpan otomatis di browser lokal):
            </p>

            <textarea
              value={scratchpad}
              onChange={(e) => handleScratchpadChange(e.target.value)}
              placeholder="Ketik catatan to-do admin di sini... Contoh:&#10;• Tambahkan screenshot terbaru untuk project Capstone&#10;• Review pesan guestbook yang masuk minggu ini&#10;• Update link sertifikat kompetisi hackathon"
              className="form-textarea min-h-[140px] text-xs font-sans text-slate-800 leading-relaxed bg-amber-50/20 border-amber-200/80 focus:border-amber-400 focus:bg-white"
            />
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span className="italic">*Data catatan tersimpan permanen di perangkat lokal Anda.</span>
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
      </div>

      {/* Quick Actions Hub */}
      <div className="dashboard-section">
        <h3 className="section-title">Pusat Aksi Cepat Admin</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickActions.map((action) => (
            <Link
              key={action.label}
              to={action.to}
              className="bg-white rounded-xl border border-slate-200 p-3.5 hover:border-blue-400 hover:shadow-md transition-all flex flex-col items-center text-center relative group"
            >
              {action.alertBadge && action.alertBadge > 0 ? (
                <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center shadow-sm">
                  {action.alertBadge}
                </span>
              ) : null}
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-2 transition-transform group-hover:scale-110"
                style={{ background: action.color + '15', color: action.color }}
              >
                <action.icon size={20} />
              </div>
              <span className="text-xs font-bold text-slate-800 line-clamp-2 leading-tight">
                {action.label}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* System Services Health Monitor */}
      <div className="dashboard-info">
        <h3 className="section-title">Status Layanan & Arsitektur Cloud</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Database size={18} />
            </div>
            <div>
              <p className="text-[11px] text-slate-400 font-semibold uppercase">Database</p>
              <p className="text-xs font-bold text-slate-900 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Supabase PostgreSQL
              </p>
            </div>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <HardDrive size={18} />
            </div>
            <div>
              <p className="text-[11px] text-slate-400 font-semibold uppercase">Cloud Storage</p>
              <p className="text-xs font-bold text-slate-900 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                CV & Project Assets
              </p>
            </div>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Shield size={18} />
            </div>
            <div>
              <p className="text-[11px] text-slate-400 font-semibold uppercase">Autentikasi</p>
              <p className="text-xs font-bold text-slate-900 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-indigo-500" />
                Session JWT Active
              </p>
            </div>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0">
              <Activity size={18} />
            </div>
            <div>
              <p className="text-[11px] text-slate-400 font-semibold uppercase">Telemetri</p>
              <p className="text-xs font-bold text-slate-900 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-cyan-500" />
                GA4 + Audit Logger
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
