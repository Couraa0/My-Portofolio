import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { supabase, ADMIN_PATH } from '@/lib/supabase';
import {
  clearAdminEmailTrust,
  clearAdminPinSession,
  getAdminEmailTrust,
} from '@/lib/adminSession';
import { Outlet, NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { logActivity } from '@/lib/logger';
import { useMaintenance } from '@/hooks/useMaintenance';
import AdminLinksQrModal from '@/components/admin/AdminLinksQrModal';
import { BIO_PROFILE } from '@/data/bioLinks';
import './admin.css';
import {
  Award,
  Bell,
  LayoutDashboard,
  Trophy,
  Briefcase,
  FolderOpen,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Gauge,
  GraduationCap,
  Inbox,
  MessageSquare,
  FileText,
  BarChart3,
  ScrollText,
  Share2,
  ExternalLink,
  Link2,
  QrCode,
  Search,
  ShieldCheck,
  Tags,
  Wallet,
  Wrench,
  PanelLeftClose,
  PanelLeftOpen,
  ArrowUpRight,
  CheckCircle2,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';

export type AdminAccentTheme = 'sky' | 'coral' | 'lime';

const ACCENT_THEMES: {
  id: AdminAccentTheme;
  label: string;
  swatch: string;
}[] = [
  { id: 'sky', label: 'Ocean Blue', swatch: '#0ea5e9' },
  { id: 'coral', label: 'Sunset Coral', swatch: '#ff5724' },
  { id: 'lime', label: 'Volt Lime', swatch: '#84cc16' },
];

interface NavItemConfig {
  to: string;
  icon: LucideIcon;
  label: string;
  shortLabel?: string;
  subtitle: string;
  hub: 'overview' | 'performance' | 'analytics' | 'finance' | 'portfolio' | 'inbox' | 'system';
  keywords?: string;
}

interface NavGroup {
  group: string;
  items: NavItemConfig[];
}

const navGroups: NavGroup[] = [
  {
    group: 'Overview & Telemetri',
    items: [
      {
        to: `/${ADMIN_PATH}/dashboard`,
        icon: LayoutDashboard,
        label: 'Dashboard',
        subtitle: 'Ringkasan eksekutif seluruh konten, trafik, dan kapasitas cloud.',
        hub: 'overview',
        keywords: 'home overview ringkasan utama',
      },
      {
        to: `/${ADMIN_PATH}/performance`,
        icon: Gauge,
        label: 'Web Performance',
        shortLabel: 'Performance',
        subtitle: 'Pantau latensi Cloudflare Edge, Anycast DNS, Core Web Vitals, dan profiler query Postgres.',
        hub: 'performance',
        keywords: 'cloudflare db database latency speed vitals edge dns performa',
      },
      {
        to: `/${ADMIN_PATH}/analytics`,
        icon: BarChart3,
        label: 'Google Analytics',
        shortLabel: 'Analytics',
        subtitle: 'Pantau tren pageviews, sesi pengunjung unik, referrer, dan perangkat.',
        hub: 'analytics',
        keywords: 'ga4 trafik pengunjung statistik chart',
      },
      {
        to: `/${ADMIN_PATH}/finance`,
        icon: Wallet,
        label: 'Report Keuangan',
        shortLabel: 'Finance',
        subtitle: 'Monitor arus kas, saldo sumber dana, kategori pengeluaran, dan tabungan.',
        hub: 'finance',
        keywords: 'uang saldo wallet transaksi pemasukan pengeluaran',
      },
      {
        to: `/${ADMIN_PATH}/logs`,
        icon: ScrollText,
        label: 'Website Logs',
        shortLabel: 'Logs',
        subtitle: 'Audit aktivitas sistem, jejak keamanan, dan log pengunjung real-time.',
        hub: 'analytics',
        keywords: 'audit security error log aktivitas',
      },
      {
        to: `/${ADMIN_PATH}/maintenance`,
        icon: Wrench,
        label: 'Maintenance',
        subtitle: 'Kontrol mode pemeliharaan publik, countdown selesai, dan cakupan domain.',
        hub: 'system',
        keywords: 'perbaikan offline lock sistem status',
      },
    ],
  },
  {
    group: 'Konten Portofolio',
    items: [
      {
        to: `/${ADMIN_PATH}/projects`,
        icon: FolderOpen,
        label: 'Projects',
        subtitle: 'Kelola portofolio karya unggulan, studi kasus, teknologi, dan live demo.',
        hub: 'portfolio',
        keywords: 'proyek karya aplikasi web',
      },
      {
        to: `/${ADMIN_PATH}/categories`,
        icon: Tags,
        label: 'Categories',
        subtitle: 'Atur struktur taksonomi dan pengelompokan kategori project.',
        hub: 'portfolio',
        keywords: 'kategori tag label project',
      },
      {
        to: `/${ADMIN_PATH}/achievements`,
        icon: Trophy,
        label: 'Achievements',
        subtitle: 'Dokumentasikan sertifikasi profesional, lisensi, dan penghargaan.',
        hub: 'portfolio',
        keywords: 'sertifikat penghargaan prestasi',
      },
      {
        to: `/${ADMIN_PATH}/experience`,
        icon: Briefcase,
        label: 'Experience',
        subtitle: 'Susun riwayat karier profesional, organisasi, dan tanggung jawab utama.',
        hub: 'portfolio',
        keywords: 'kerja karir perusahaan pengalaman',
      },
      {
        to: `/${ADMIN_PATH}/competitions`,
        icon: Award,
        label: 'Competitions',
        subtitle: 'Kelola rekam jejak hackathon, kompetisi teknologi, dan pencapaian tim.',
        hub: 'portfolio',
        keywords: 'lomba hackathon juara kompetisi',
      },
      {
        to: `/${ADMIN_PATH}/education`,
        icon: GraduationCap,
        label: 'Education',
        subtitle: 'Perbarui riwayat institusi akademik, program studi, dan capaian IPK.',
        hub: 'portfolio',
        keywords: 'kuliah kampus sekolah pendidikan',
      },
    ],
  },
  {
    group: 'Media & Interaksi',
    items: [
      {
        to: `/${ADMIN_PATH}/messages`,
        icon: Inbox,
        label: 'Pesan Masuk',
        shortLabel: 'Inbox',
        subtitle: 'Tinjau pesan formulir kontak dan balas cepat via Email atau WhatsApp.',
        hub: 'inbox',
        keywords: 'kontak email whatsapp pesan masuk',
      },
      {
        to: `/${ADMIN_PATH}/guestbook`,
        icon: MessageSquare,
        label: 'Guestbook',
        subtitle: 'Moderasi testimoni buku tamu dan berikan balasan resmi berlabel admin.',
        hub: 'inbox',
        keywords: 'buku tamu komentar balasan reaksi',
      },
      {
        to: `/${ADMIN_PATH}/social-feed`,
        icon: Share2,
        label: 'Social Feed',
        subtitle: 'Kurasi embed postingan LinkedIn dan Instagram pada halaman utama.',
        hub: 'inbox',
        keywords: 'linkedin instagram sosmed post',
      },
      {
        to: `/${ADMIN_PATH}/cv`,
        icon: FileText,
        label: 'CV / Resume',
        subtitle: 'Kelola dokumen PDF kurikulum vitae versi Bahasa Inggris dan Indonesia.',
        hub: 'system',
        keywords: 'resume pdf dokumen kurikulum vitae',
      },
    ],
  },
];

const TOP_HUB_TABS: {
  id: NavItemConfig['hub'];
  label: string;
  defaultTo: string;
}[] = [
  { id: 'overview', label: 'Overview', defaultTo: `/${ADMIN_PATH}/dashboard` },
  { id: 'performance', label: 'Performance', defaultTo: `/${ADMIN_PATH}/performance` },
  { id: 'analytics', label: 'Analytics', defaultTo: `/${ADMIN_PATH}/analytics` },
  { id: 'finance', label: 'Finance', defaultTo: `/${ADMIN_PATH}/finance` },
  { id: 'portfolio', label: 'Portfolio', defaultTo: `/${ADMIN_PATH}/projects` },
  { id: 'inbox', label: 'Inbox', defaultTo: `/${ADMIN_PATH}/messages` },
  { id: 'system', label: 'System', defaultTo: `/${ADMIN_PATH}/cv` },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { settings: maintenanceSettings } = useMaintenance();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const [dockExpanded, setDockExpanded] = useState<boolean>(() => {
    try {
      return localStorage.getItem('admin_dock_expanded') === 'true';
    } catch {
      return false;
    }
  });

  const [accentTheme, setAccentTheme] = useState<AdminAccentTheme>(() => {
    try {
      const saved = localStorage.getItem('rakha_studio_accent_v2') as AdminAccentTheme | null;
      if (saved === 'sky' || saved === 'coral' || saved === 'lime') return saved;
    } catch {
      // Ignore storage errors
    }
    return 'sky';
  });

  const [hoveredTooltip, setHoveredTooltip] = useState<{
    label: string;
    badge?: number;
    top: number;
    left: number;
  } | null>(null);

  const [unreadCounts, setUnreadCounts] = useState<{
    messages: number;
    guestbook: number;
  }>({ messages: 0, guestbook: 0 });

  const [currentTime, setCurrentTime] = useState(new Date());
  const [sidebarScroll, setSidebarScroll] = useState<{
    hasOverflow: boolean;
    canScrollUp: boolean;
    canScrollDown: boolean;
    thumbHeightPct: number;
    thumbTopPct: number;
    isScrolling: boolean;
  }>({
    hasOverflow: false,
    canScrollUp: false,
    canScrollDown: false,
    thumbHeightPct: 30,
    thumbTopPct: 0,
    isScrolling: false,
  });

  const notifWrapRef = useRef<HTMLDivElement>(null);
  const profileWrapRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const sidebarNavRef = useRef<HTMLElement>(null);
  const scrollActiveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const syncSidebarScroll = useCallback((markScrolling = false) => {
    const el = sidebarNavRef.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    const overflowPx = scrollHeight - clientHeight;
    const hasOverflow = overflowPx > 4;
    const canScrollUp = hasOverflow && scrollTop > 4;
    const canScrollDown = hasOverflow && scrollTop + clientHeight < scrollHeight - 4;
    const thumbHeightPct = hasOverflow
      ? Math.max(18, Math.min(100, (clientHeight / Math.max(1, scrollHeight)) * 100))
      : 100;
    const thumbTopPct = hasOverflow
      ? (scrollTop / Math.max(1, overflowPx)) * (100 - thumbHeightPct)
      : 0;

    setSidebarScroll((prev) => ({
      hasOverflow,
      canScrollUp,
      canScrollDown,
      thumbHeightPct,
      thumbTopPct,
      isScrolling: markScrolling ? true : prev.isScrolling,
    }));

    if (markScrolling) {
      if (scrollActiveTimerRef.current) clearTimeout(scrollActiveTimerRef.current);
      scrollActiveTimerRef.current = setTimeout(() => {
        setSidebarScroll((prev) => ({ ...prev, isScrolling: false }));
      }, 900);
    }
  }, []);

  const adminEmail = localStorage.getItem('admin_email') || 'admin@mrakha.my.id';

  const selectAccent = (next: AdminAccentTheme) => {
    setAccentTheme(next);
    try {
      localStorage.setItem('rakha_studio_accent_v2', next);
    } catch {
      // Ignore storage errors
    }
  };

  const cycleAccent = () => {
    const idx = ACCENT_THEMES.findIndex((t) => t.id === accentTheme);
    const next = ACCENT_THEMES[(idx + 1) % ACCENT_THEMES.length].id;
    selectAccent(next);
  };

  const toggleDockExpanded = () => {
    setHoveredTooltip(null);
    setDockExpanded((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('admin_dock_expanded', String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const fetchUnreadBadges = useCallback(async () => {
    try {
      const [msgRes, gbRes] = await Promise.allSettled([
        supabase.from('contact_messages').select('id, status'),
        supabase.from('guestbook').select('id, reply'),
      ]);

      const unreadMsg =
        msgRes.status === 'fulfilled' && !msgRes.value.error && Array.isArray(msgRes.value.data)
          ? (msgRes.value.data as Array<{ status?: string | null }>).filter(
              (m) => m.status !== 'replied'
            ).length
          : 0;

      const unreadGb =
        gbRes.status === 'fulfilled' && !gbRes.value.error && Array.isArray(gbRes.value.data)
          ? (gbRes.value.data as Array<{ reply?: string | null }>).filter((g) => !g.reply).length
          : 0;

      setUnreadCounts({ messages: unreadMsg, guestbook: unreadGb });
    } catch {
      // Silent badge check
    }
  }, []);

  useEffect(() => {
    void fetchUnreadBadges();
  }, [fetchUnreadBadges, location.pathname]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => syncSidebarScroll(false));
    const afterTransition = setTimeout(() => syncSidebarScroll(false), 310);
    const onResize = () => syncSidebarScroll(false);
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(afterTransition);
      window.removeEventListener('resize', onResize);
    };
  }, [syncSidebarScroll, dockExpanded, sidebarOpen, location.pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    } else {
      setSearchQuery('');
    }
  }, [searchOpen]);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (notifOpen && notifWrapRef.current && !notifWrapRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileOpen && profileWrapRef.current && !profileWrapRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [notifOpen, profileOpen]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [sidebarOpen]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    const startX = touchStartRef.current.x;
    touchStartRef.current = null;

    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    if (!sidebarOpen && startX <= 36 && dx > 55) {
      setSidebarOpen(true);
    } else if (sidebarOpen && dx < -50) {
      setSidebarOpen(false);
    }
  };

  const handleLogout = async () => {
    logActivity({
      category: 'SECURITY',
      level: 'INFO',
      action: 'Admin Logout',
      details: `User ${adminEmail} keluar dari dashboard admin`,
      page_url: location.pathname,
    });

    clearAdminPinSession();

    // Jika trust email 3 hari sudah kedaluwarsa, sign out penuh dari Supabase.
    if (!getAdminEmailTrust().valid) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        console.error(e);
      }
      clearAdminEmailTrust();
    }
    navigate(`/${ADMIN_PATH}`);
  };

  const allItems = useMemo(() => navGroups.flatMap((g) => g.items), []);
  const currentItem =
    allItems.find((n) => location.pathname.startsWith(n.to)) || allItems[0];
  const pageTitle = currentItem.label;
  const activeHub = currentItem.hub;
  const isOverviewPage = location.pathname.startsWith(`/${ADMIN_PATH}/dashboard`);

  const siblingItems = useMemo(
    () => allItems.filter((item) => item.hub === activeHub),
    [allItems, activeHub]
  );

  const totalAlerts =
    unreadCounts.messages +
    unreadCounts.guestbook +
    (maintenanceSettings.is_enabled ? 1 : 0);

  const getItemBadge = (to: string): number => {
    if (to.endsWith('/messages')) return unreadCounts.messages;
    if (to.endsWith('/guestbook')) return unreadCounts.guestbook;
    return 0;
  };

  const filteredSearchItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allItems;
    return allItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        (item.keywords || '').toLowerCase().includes(q)
    );
  }, [allItems, searchQuery]);

  const currentAccentMeta =
    ACCENT_THEMES.find((t) => t.id === accentTheme) || ACCENT_THEMES[0];

  return (
    <div
      className={`admin-layout ${dockExpanded ? 'sidebar-expanded' : ''}`}
      data-admin-accent={accentTheme}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <Helmet>
        <title>{`Rakha | ${pageTitle}`}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      {/* =======================================================
          TOP FLOATING PILL NAVBAR (Finexy × Monetra Architecture)
         ======================================================= */}
      <header className="admin-topbar">
        {/* Left: Brand Mark */}
        <div className="topbar-brand-cluster">
          <button
            id="sidebar-toggle-btn"
            type="button"
            className="topbar-menu-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Buka Menu Navigasi"
          >
            <Menu size={19} />
          </button>

          <Link
            to={`/${ADMIN_PATH}/dashboard`}
            className="topbar-brand-link"
            title="Coura Studio — Portfolio CMS V3.0"
          >
            <span className="topbar-brand-badge">
              <img
                src="/Coura.webp"
                alt="Coura"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </span>
            <span className="topbar-brand-name">Coura</span>
            <span className="topbar-brand-tag">Studio · V3</span>
          </Link>
        </div>

        {/* Center: Floating White Pill Navigation Hubs */}
        <nav className="topbar-nav-pill" aria-label="Kategori Utama Admin">
          {TOP_HUB_TABS.map((tab) => {
            const isActive = activeHub === tab.id;
            const hubBadge =
              tab.id === 'inbox'
                ? unreadCounts.messages + unreadCounts.guestbook
                : 0;
            return (
              <Link
                key={tab.id}
                to={tab.defaultTo}
                className={`topbar-nav-item ${isActive ? 'is-active' : ''}`}
              >
                <span>{tab.label}</span>
                {hubBadge > 0 && (
                  <span className="topbar-nav-badge">
                    {hubBadge > 99 ? '99+' : hubBadge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Floating Utility Capsule + Profile Pill */}
        <div className="topbar-right">
          <div className="topbar-utility-pill">
            {/* Quick Search / Command Palette */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="topbar-icon-btn"
              title="Pencarian Cepat Modul (Ctrl+K)"
              aria-label="Buka Pencarian Cepat"
            >
              <Search size={17} />
            </button>

            {/* Notifications & Status Center */}
            <div ref={notifWrapRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileOpen(false);
                }}
                className={`topbar-icon-btn ${notifOpen ? 'is-active' : ''}`}
                title="Pusat Notifikasi & Status"
                aria-label="Buka Notifikasi"
              >
                <Bell size={17} />
                {totalAlerts > 0 && <span className="topbar-notif-dot" />}
              </button>

              {notifOpen && (
                <div className="fixed left-3 right-3 top-[66px] sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2.5 sm:w-[340px] bg-white rounded-[24px] border border-[#ebecef] shadow-[0_24px_60px_-15px_rgba(15,23,42,0.18)] p-4 z-[140]">
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                    <div>
                      <p className="text-sm font-extrabold text-zinc-900 m-0">
                        Pusat Aktivitas
                      </p>
                      <p className="text-[11px] text-zinc-400 m-0">
                        Notifikasi interaksi & status sistem
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-zinc-100 text-zinc-700">
                      {totalAlerts} aktif
                    </span>
                  </div>

                  <div className="py-2.5 space-y-2">
                    <Link
                      to={`/${ADMIN_PATH}/messages`}
                      onClick={() => setNotifOpen(false)}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-[#f7f8fa] hover:bg-zinc-100/80 transition-colors no-underline"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-9 h-9 rounded-full bg-white border border-zinc-200/80 flex items-center justify-center text-zinc-900 shrink-0">
                          <Inbox size={15} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-zinc-900 m-0">
                            Pesan Masuk
                          </p>
                          <p className="text-[11px] text-zinc-500 m-0 truncate">
                            {unreadCounts.messages > 0
                              ? `${unreadCounts.messages} pesan menunggu balasan`
                              : 'Semua pesan sudah dibalas'}
                          </p>
                        </div>
                      </div>
                      {unreadCounts.messages > 0 ? (
                        <span
                          className="px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0"
                          style={{
                            background: 'var(--a-accent)',
                            color: 'var(--a-accent-on)',
                          }}
                        >
                          {unreadCounts.messages}
                        </span>
                      ) : (
                        <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                      )}
                    </Link>

                    <Link
                      to={`/${ADMIN_PATH}/guestbook`}
                      onClick={() => setNotifOpen(false)}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-[#f7f8fa] hover:bg-zinc-100/80 transition-colors no-underline"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-9 h-9 rounded-full bg-white border border-zinc-200/80 flex items-center justify-center text-zinc-900 shrink-0">
                          <MessageSquare size={15} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-zinc-900 m-0">
                            Guestbook
                          </p>
                          <p className="text-[11px] text-zinc-500 m-0 truncate">
                            {unreadCounts.guestbook > 0
                              ? `${unreadCounts.guestbook} komentar belum dibalas`
                              : 'Seluruh buku tamu terbalas'}
                          </p>
                        </div>
                      </div>
                      {unreadCounts.guestbook > 0 ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500 text-white shrink-0">
                          {unreadCounts.guestbook}
                        </span>
                      ) : (
                        <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                      )}
                    </Link>

                    <Link
                      to={`/${ADMIN_PATH}/maintenance`}
                      onClick={() => setNotifOpen(false)}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-[#f7f8fa] hover:bg-zinc-100/80 transition-colors no-underline"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-9 h-9 rounded-full bg-white border border-zinc-200/80 flex items-center justify-center text-zinc-900 shrink-0">
                          <Wrench size={15} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-zinc-900 m-0">
                            Status Website Publik
                          </p>
                          <p className="text-[11px] text-zinc-500 m-0 truncate">
                            {maintenanceSettings.is_enabled
                              ? 'Mode Maintenance sedang aktif'
                              : 'mrakha.my.id berjalan normal'}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                          maintenanceSettings.is_enabled
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                      />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* QR Links Modal Trigger */}
            <button
              type="button"
              onClick={() => setQrModalOpen(true)}
              className="topbar-icon-btn"
              title="QR Code & Semua Link Resmi"
              aria-label="Buka QR Code & Semua Link"
            >
              <QrCode size={17} />
            </button>

            {/* Direct Live Portfolio Preview */}
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="topbar-icon-btn hidden sm:inline-flex"
              title="Buka Website Portofolio Publik"
              aria-label="Buka Website Portofolio"
            >
              <ExternalLink size={16} />
            </a>
          </div>

          {/* User Profile Pill */}
          <div ref={profileWrapRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              className="topbar-profile-pill"
              aria-label="Menu Profil Admin"
            >
              <span className="topbar-profile-avatar">
                <img
                  src="/assets/avatars/rakha.jpg?v=2"
                  alt="M Rakha Syamputra"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </span>
              <div className="topbar-profile-meta text-left">
                <div className="flex items-center gap-1">
                  <p className="topbar-profile-name">M Rakha S.</p>
                  <ShieldCheck size={12} style={{ color: 'var(--a-accent)' }} />
                </div>
                <p className="topbar-profile-email">{adminEmail}</p>
              </div>
              <ChevronDown
                size={14}
                className={`text-zinc-400 hidden sm:block transition-transform ${
                  profileOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {profileOpen && (
              <div className="fixed left-3 right-3 top-[66px] sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2.5 sm:w-[276px] bg-white rounded-[24px] border border-[#ebecef] shadow-[0_24px_60px_-15px_rgba(15,23,42,0.18)] p-3.5 z-[140]">
                <div className="flex items-center gap-3 pb-3 border-b border-zinc-100">
                  <img
                    src="/assets/avatars/rakha.jpg?v=2"
                    alt="Avatar"
                    className="w-10 h-10 rounded-full object-cover border border-zinc-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-extrabold text-zinc-900 m-0 truncate">
                      M Rakha Syamputra
                    </p>
                    <p className="text-[11px] text-zinc-400 m-0 truncate">
                      {adminEmail}
                    </p>
                    <p className="text-[10px] font-mono text-zinc-500 m-0 mt-0.5">
                      {currentTime.toLocaleTimeString('id-ID')} WIB
                    </p>
                  </div>
                </div>

                {/* Studio Accent Selector */}
                <div className="py-3 border-b border-zinc-100">
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400 m-0 mb-2">
                    Studio Accent Theme
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {ACCENT_THEMES.map((theme) => {
                      const active = accentTheme === theme.id;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => selectAccent(theme.id)}
                          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                            active
                              ? 'bg-zinc-900 text-white border-zinc-900'
                              : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                          }`}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: theme.swatch }}
                          />
                          <span className="truncate">
                            {theme.id === 'coral'
                              ? 'Coral'
                              : theme.id === 'lime'
                                ? 'Lime'
                                : 'Sky'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="py-2 space-y-1">
                  <a
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-zinc-700 hover:bg-zinc-100 no-underline transition-colors"
                  >
                    <span>Website Portofolio</span>
                    <ArrowUpRight size={14} className="text-zinc-400" />
                  </a>
                  <a
                    href={BIO_PROFILE.bioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-zinc-700 hover:bg-zinc-100 no-underline transition-colors"
                  >
                    <span>Bio Link Hub</span>
                    <ArrowUpRight size={14} className="text-zinc-400" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      setQrModalOpen(true);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-zinc-700 hover:bg-zinc-100 transition-colors cursor-pointer bg-transparent border-0 text-left"
                  >
                    <span>QR Code & Semua Link</span>
                    <QrCode size={14} className="text-zinc-400" />
                  </button>
                </div>

                <div className="pt-2 border-t border-zinc-100">
                  <button
                    id="admin-logout-btn"
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 h-9 rounded-full bg-rose-50 hover:bg-rose-500 text-rose-600 hover:text-white text-xs font-bold border border-rose-200/80 hover:border-rose-500 transition-all cursor-pointer"
                  >
                    <LogOut size={14} />
                    <span>Keluar Akun</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* =======================================================
          FLOATING LEFT CAPSULE DOCK SIDEBAR
         ======================================================= */}
      <aside
        className={`admin-sidebar ${sidebarOpen ? 'sidebar-open' : ''} ${
          dockExpanded ? 'is-expanded' : ''
        }`}
        aria-label="Menu Samping Admin"
      >
        {/* Mobile Drawer Header */}
        <div className="sidebar-mobile-header">
          <div className="flex items-center gap-2.5">
            <span className="topbar-brand-badge !w-8 !h-8">
              <img src="/Coura.webp" alt="Coura" className="w-full h-full object-cover" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-zinc-900 m-0 leading-tight">
                Coura Studio
              </p>
              <p className="text-[11px] text-zinc-400 m-0">Portfolio CMS V3.0</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-900 text-zinc-700 hover:text-white flex items-center justify-center border-0 cursor-pointer transition-colors"
            aria-label="Tutup Menu"
          >
            <X size={16} />
          </button>
        </div>

        {/* 1. Top Mini Control Capsule (Dock Expand + Studio Accent) */}
        <div className="sidebar-mini-capsule">
          <button
            type="button"
            onClick={toggleDockExpanded}
            className="dock-mini-btn hidden lg:inline-flex"
            title={dockExpanded ? 'Mode Kapsul Ikon' : 'Perluas Label Sidebar'}
            aria-label={dockExpanded ? 'Kecilkan Sidebar' : 'Perluas Sidebar'}
          >
            {dockExpanded ? <PanelLeftClose size={16} /> : <PanelLeftOpen size={16} />}
          </button>

          {dockExpanded || sidebarOpen ? (
            <div className="accent-swatch-row px-1">
              {ACCENT_THEMES.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => selectAccent(theme.id)}
                  title={`Tema Aksen: ${theme.label}`}
                  aria-label={`Pilih aksen ${theme.label}`}
                  className={`accent-dot-btn ${
                    accentTheme === theme.id ? 'is-selected' : ''
                  }`}
                  style={{ backgroundColor: theme.swatch }}
                />
              ))}
            </div>
          ) : (
            <button
              type="button"
              onClick={cycleAccent}
              className="dock-mini-btn"
              title={`Ganti Warna Aksen (${currentAccentMeta.label})`}
              aria-label="Ganti Warna Aksen"
            >
              <span
                className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
                style={{
                  backgroundColor: currentAccentMeta.swatch,
                  boxShadow: '0 0 0 1.5px rgba(24,24,27,0.18)',
                }}
              />
            </button>
          )}
        </div>

        {/* 2. Center Main Navigation Capsule (Clipped Rounded Shell + Conforming Inset Pill Indicator) */}
        <div
          className={`sidebar-nav-shell ${
            sidebarScroll.isScrolling ? 'is-scrolling' : ''
          }`}
        >
          {sidebarScroll.canScrollUp && (
            <div className="sidebar-scroll-fade is-top" aria-hidden="true" />
          )}

          <nav
            ref={sidebarNavRef}
            className="sidebar-nav-capsule"
            onScroll={() => {
              setHoveredTooltip(null);
              syncSidebarScroll(true);
            }}
          >
            {navGroups.map((group) => (
              <div key={group.group} className="sidebar-group">
                <p className="sidebar-section-title">{group.group}</p>
                <div className="sidebar-group-items">
                  {group.items.map((item) => {
                    const badge = getItemBadge(item.to);
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) =>
                          `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
                        }
                        onClick={() => {
                          setSidebarOpen(false);
                          setHoveredTooltip(null);
                        }}
                        onMouseEnter={(e) => {
                          if (dockExpanded || window.innerWidth <= 1024) return;
                          const rect = e.currentTarget.getBoundingClientRect();
                          setHoveredTooltip({
                            label: item.label,
                            badge,
                            top: rect.top + rect.height / 2,
                            left: rect.right + 12,
                          });
                        }}
                        onMouseLeave={() => setHoveredTooltip(null)}
                      >
                        <item.icon size={18} className="shrink-0" />
                        <span className="sidebar-link-label">{item.label}</span>
                        {badge > 0 && (
                          <span className="sidebar-link-badge">
                            {badge > 99 ? '99+' : badge}
                          </span>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {sidebarScroll.canScrollDown && (
            <div className="sidebar-scroll-fade is-bottom" aria-hidden="true" />
          )}

          {sidebarScroll.hasOverflow && (
            <div className="sidebar-capsule-track" aria-hidden="true">
              <div
                className="sidebar-capsule-thumb"
                style={{
                  height: `${sidebarScroll.thumbHeightPct}%`,
                  top: `${sidebarScroll.thumbTopPct}%`,
                }}
              />
            </div>
          )}
        </div>

        {/* 3. Bottom Utility Capsule (Bio Hub + Logout) */}
        <div className="sidebar-mini-capsule">
          <a
            href={BIO_PROFILE.bioUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="dock-mini-btn"
            title="Buka Bio Link Hub (bio.mrakha.my.id)"
            aria-label="Buka Bio Link Hub"
          >
            <Link2 size={16} />
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="dock-mini-btn is-danger"
            title="Keluar dari Admin Dashboard"
            aria-label="Keluar Akun"
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* Portal Tooltip for Collapsed Capsule Dock (never clipped by scroll) */}
      {hoveredTooltip &&
        !dockExpanded &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed z-[250] pointer-events-none flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#18181b] text-white text-xs font-bold shadow-[0_10px_25px_-5px_rgba(0,0,0,0.3)]"
            style={{
              top: hoveredTooltip.top,
              left: hoveredTooltip.left,
              transform: 'translateY(-50%)',
            }}
          >
            <span>{hoveredTooltip.label}</span>
            {hoveredTooltip.badge && hoveredTooltip.badge > 0 ? (
              <span
                className="px-1.5 py-0.5 rounded-full text-[10px] font-extrabold leading-none"
                style={{
                  background: 'var(--a-accent)',
                  color: 'var(--a-accent-on)',
                }}
              >
                {hoveredTooltip.badge}
              </span>
            ) : null}
          </div>,
          document.body
        )}

      {/* =======================================================
          MAIN WORKSPACE & EDITORIAL SUB-PAGE HEADER
         ======================================================= */}
      <div className="admin-main">
        <main className="admin-content">
          {/* Mobile & Tablet Horizontal Floating Hub Bar (< 1024px) */}
          <nav className="mobile-hub-bar" aria-label="Kategori Utama Mobile">
            {TOP_HUB_TABS.map((tab) => {
              const isActive = activeHub === tab.id;
              const hubBadge =
                tab.id === 'inbox'
                  ? unreadCounts.messages + unreadCounts.guestbook
                  : 0;
              return (
                <Link
                  key={tab.id}
                  to={tab.defaultTo}
                  className={`mobile-hub-pill ${isActive ? 'is-active' : ''}`}
                >
                  <span>{tab.label}</span>
                  {hubBadge > 0 && (
                    <span className="topbar-nav-badge">
                      {hubBadge > 99 ? '99+' : hubBadge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {!isOverviewPage && (
            <div className="adm-editorial-header">
              <div>
                <h1 className="adm-editorial-title">{pageTitle}</h1>
                <p className="adm-editorial-subtitle">{currentItem.subtitle}</p>
              </div>

              {siblingItems.length > 1 && (
                <div className="adm-subnav-strip" role="navigation" aria-label="Sub-modul">
                  {siblingItems.map((sib) => {
                    const isActive = location.pathname.startsWith(sib.to);
                    const badge = getItemBadge(sib.to);
                    return (
                      <Link
                        key={sib.to}
                        to={sib.to}
                        className={`adm-subnav-pill ${isActive ? 'is-active' : ''}`}
                      >
                        <sib.icon size={13} />
                        <span>{sib.shortLabel || sib.label}</span>
                        {badge > 0 && (
                          <span
                            className="px-1.5 py-0.2 rounded-full text-[10px] font-extrabold"
                            style={{
                              background: isActive
                                ? 'var(--a-accent)'
                                : 'var(--a-accent-soft)',
                              color: isActive
                                ? 'var(--a-accent-on)'
                                : 'var(--a-accent-deep)',
                            }}
                          >
                            {badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <Outlet />
        </main>
      </div>

      {/* =======================================================
          COMMAND PALETTE / QUICK JUMP MODAL (Search / Ctrl+K)
         ======================================================= */}
      {searchOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="modal-overlay is-command-palette !items-start sm:!pt-[10vh]"
            onClick={() => setSearchOpen(false)}
          >
            <div
              className="w-full max-w-lg bg-white rounded-[24px] sm:rounded-[26px] border border-[#ebecef] shadow-[0_32px_70px_-16px_rgba(15,23,42,0.22)] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 px-4 py-3.5 border-b border-zinc-100">
                <Search size={18} className="text-zinc-400 shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Loncat ke halaman atau cari modul CMS..."
                  className="flex-1 bg-transparent border-0 outline-none text-sm font-medium text-zinc-900 placeholder:text-zinc-400"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="px-2.5 py-1 rounded-full bg-zinc-100 text-[11px] font-bold text-zinc-500 hover:text-zinc-900 border-0 cursor-pointer"
                >
                  ESC
                </button>
              </div>

              <div className="max-h-[360px] overflow-y-auto p-2.5 space-y-1">
                {filteredSearchItems.length === 0 ? (
                  <p className="text-center py-8 text-xs text-zinc-400 m-0">
                    Tidak ada modul yang cocok dengan &ldquo;{searchQuery}&rdquo;
                  </p>
                ) : (
                  filteredSearchItems.map((item) => {
                    const active = location.pathname.startsWith(item.to);
                    const badge = getItemBadge(item.to);
                    return (
                      <button
                        key={item.to}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          navigate(item.to);
                        }}
                        className={`w-full flex items-center gap-3 p-2.5 rounded-2xl text-left border-0 cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#18181b] text-white'
                            : 'bg-transparent hover:bg-[#f7f8fa] text-zinc-900'
                        }`}
                      >
                        <span
                          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                            active
                              ? 'bg-white/15 text-white'
                              : 'bg-[#f4f5f7] text-zinc-800'
                          }`}
                        >
                          <item.icon size={16} />
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold truncate">
                              {item.label}
                            </span>
                            {badge > 0 && (
                              <span
                                className="px-1.5 py-0.5 rounded-full text-[10px] font-extrabold"
                                style={{
                                  background: 'var(--a-accent)',
                                  color: 'var(--a-accent-on)',
                                }}
                              >
                                {badge}
                              </span>
                            )}
                          </div>
                          <p
                            className={`text-[11px] m-0 truncate ${
                              active ? 'text-zinc-300' : 'text-zinc-400'
                            }`}
                          >
                            {item.subtitle}
                          </p>
                        </div>
                        <ArrowUpRight
                          size={14}
                          className={active ? 'text-zinc-300' : 'text-zinc-400'}
                        />
                      </button>
                    );
                  })
                )}
              </div>

              <div className="px-4 py-2.5 bg-[#f7f8fa] border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-400">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Sparkles size={12} style={{ color: 'var(--a-accent)' }} />
                  16 Halaman Studio CMS siap diakses
                </span>
                <span className="font-mono">Ctrl + K</span>
              </div>
            </div>
          </div>,
          document.body
        )}

      <AdminLinksQrModal open={qrModalOpen} onClose={() => setQrModalOpen(false)} />
    </div>
  );
}
