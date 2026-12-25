import { useState, useEffect, useRef } from 'react';
import { supabase, ADMIN_PATH } from '@/lib/supabase';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { logActivity } from '@/lib/logger';
import AdminLinksQrModal from '@/components/admin/AdminLinksQrModal';
import { BIO_PROFILE } from '@/data/bioLinks';
import './admin.css';
import {
  Award,
  LayoutDashboard,
  Trophy,
  Briefcase,
  FolderOpen,
  LogOut,
  Menu,
  X,
  ChevronRight,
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
  ShieldCheck,
  Wallet,
  Wrench,
  PanelLeftClose,
  PanelLeftOpen,
  type LucideIcon,
} from 'lucide-react';

interface NavGroup {
  group: string;
  items: {
    to: string;
    icon: LucideIcon;
    label: string;
  }[];
}

const navGroups: NavGroup[] = [
  {
    group: 'Overview & Telemetri',
    items: [
      { to: `/${ADMIN_PATH}/dashboard`, icon: LayoutDashboard, label: 'Dashboard' },
      { to: `/${ADMIN_PATH}/analytics`, icon: BarChart3, label: 'Google Analytics' },
      { to: `/${ADMIN_PATH}/finance`, icon: Wallet, label: 'Report Keuangan' },
      { to: `/${ADMIN_PATH}/logs`, icon: ScrollText, label: 'Website Logs' },
      { to: `/${ADMIN_PATH}/maintenance`, icon: Wrench, label: 'Maintenance' },
    ],
  },
  {
    group: 'Konten Portofolio',
    items: [
      { to: `/${ADMIN_PATH}/projects`, icon: FolderOpen, label: 'Projects' },
      { to: `/${ADMIN_PATH}/achievements`, icon: Trophy, label: 'Achievements' },
      { to: `/${ADMIN_PATH}/experience`, icon: Briefcase, label: 'Experience' },
      { to: `/${ADMIN_PATH}/competitions`, icon: Award, label: 'Competitions' },
      { to: `/${ADMIN_PATH}/education`, icon: GraduationCap, label: 'Education' },
    ],
  },
  {
    group: 'Media & Interaksi',
    items: [
      { to: `/${ADMIN_PATH}/messages`, icon: Inbox, label: 'Pesan Masuk' },
      { to: `/${ADMIN_PATH}/social-feed`, icon: Share2, label: 'Social Feed' },
      { to: `/${ADMIN_PATH}/guestbook`, icon: MessageSquare, label: 'Guestbook' },
      { to: `/${ADMIN_PATH}/cv`, icon: FileText, label: 'CV / Resume' },
    ],
  },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('admin_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [currentTime, setCurrentTime] = useState(new Date());

  const toggleSidebarCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('admin_sidebar_collapsed', String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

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

  const adminEmail = localStorage.getItem('admin_email') || 'Admin';

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!sidebarOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [sidebarOpen]);

  const handleLogout = async () => {
    logActivity({
      category: 'SECURITY',
      level: 'INFO',
      action: 'Admin Logout',
      details: `User ${adminEmail} keluar dari dashboard admin`,
      page_url: location.pathname,
    });

    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.error(e);
    }
    localStorage.removeItem('admin_authenticated');
    localStorage.removeItem('admin_email');
    try {
      sessionStorage.removeItem('admin_pin_verified');
    } catch {
      // Ignore storage errors
    }
    navigate(`/${ADMIN_PATH}`);
  };

  const allItems = navGroups.flatMap((g) => g.items);
  const currentItem = allItems.find((n) => location.pathname.startsWith(n.to));
  const pageTitle = currentItem?.label || (location.pathname.includes('/categories') ? 'Categories' : 'Dashboard');
  const CurrentIcon = currentItem?.icon || (location.pathname.includes('/categories') ? FolderOpen : LayoutDashboard);

  return (
    <div
      className={`admin-layout ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <Helmet>
        <title>{`Rakha | ${pageTitle}`}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      {/* Sidebar Overlay (mobile) */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`admin-sidebar ${sidebarOpen ? 'sidebar-open' : ''} ${
          sidebarCollapsed ? 'sidebar-collapsed' : ''
        }`}
      >
        <button
          type="button"
          className="sidebar-collapse-btn"
          onClick={toggleSidebarCollapse}
          aria-label={sidebarCollapsed ? 'Perluas Sidebar' : 'Minimize Sidebar'}
          title={sidebarCollapsed ? 'Perluas Sidebar' : 'Minimize Sidebar'}
        >
          {sidebarCollapsed ? <PanelLeftOpen size={14} /> : <PanelLeftClose size={14} />}
        </button>

        <div className="sidebar-header">
          <div className="sidebar-logo" title="Admin Panel — Portfolio CMS v2.0">
            <span className="sidebar-logo-icon">
              <img
                src="/Coura.webp"
                alt="Coura CMS"
                className="w-full h-full object-cover"
              />
            </span>
            <div className="sidebar-logo-text">
              <p className="sidebar-logo-title">Admin Panel</p>
              <div className="sidebar-logo-sub-row">
                <p className="sidebar-logo-sub">Portfolio CMS v2.0</p>
                <span className="sidebar-status-dot" aria-hidden="true" />
              </div>
            </div>
          </div>
          <button
            className="sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup Menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {navGroups.map((group) => (
            <div key={group.group} className="sidebar-group">
              <p className="sidebar-section-title">{group.group}</p>
              <div className="sidebar-group-items">
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    title={sidebarCollapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
                    }
                    onClick={() => setSidebarOpen(false)}
                  >
                    <item.icon size={18} className="sidebar-link-icon" />
                    <span className="sidebar-link-label truncate">{item.label}</span>
                    <ChevronRight size={14} className="sidebar-link-arrow" />
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div
            className="sidebar-user"
            title={sidebarCollapsed ? `M Rakha Syamputra — ${adminEmail}` : undefined}
          >
            <div className="sidebar-user-avatar">
              <img
                src="/Coura.webp"
                alt="Coura Avatar"
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="sidebar-user-info flex-1 min-w-0">
              <div className="flex items-center gap-1">
                <p className="sidebar-user-name">M Rakha Syamputra</p>
                <ShieldCheck size={12} className="text-sky-500 shrink-0" />
              </div>
              <p className="sidebar-user-email" title={adminEmail}>
                {adminEmail}
              </p>
            </div>
          </div>
          <button
            id="admin-logout-btn"
            className="sidebar-logout"
            onClick={handleLogout}
            title={sidebarCollapsed ? 'Keluar Akun' : undefined}
          >
            <LogOut size={16} className="shrink-0" />
            <span className="sidebar-logout-label">Keluar Akun</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="admin-main">
        {/* Top Bar */}
        <header className="admin-topbar">
          <div className="topbar-left">
            <button
              id="sidebar-toggle-btn"
              className="topbar-menu-btn"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Buka Menu"
            >
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-[12px] bg-gradient-to-br from-sky-400 to-sky-600 text-white shrink-0 shadow-[0_6px_16px_-4px_rgba(14,165,233,0.45)]">
                <CurrentIcon size={17} />
              </span>
              <div className="min-w-0">
                <h1 className="topbar-title truncate">{pageTitle}</h1>
                <p className="topbar-breadcrumb">
                  <span>Studio CMS</span>
                  {location.pathname.includes('/categories') && (
                    <>
                      <span>/</span>
                      <NavLink to={`/${ADMIN_PATH}/projects`} className="hover:text-sky-600 transition-colors">
                        Projects
                      </NavLink>
                    </>
                  )}
                  <span>/</span>
                  <span className="text-sky-600 font-bold">{pageTitle}</span>
                </p>
              </div>
            </div>
          </div>
          <div className="topbar-right">
            {/* Direct preview Bio Link Hub */}
            <a
              href={BIO_PROFILE.bioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="topbar-bio-btn"
              title="Buka Bio Link Hub (bio.mrakha.my.id) di Tab Baru"
              aria-label="Buka Bio Link Hub"
            >
              <Link2 size={14} />
              <span className="hidden md:inline">Bio Hub</span>
            </a>

            {/* QR Code & All Links modal */}
            <button
              type="button"
              onClick={() => setQrModalOpen(true)}
              className="topbar-qr-btn"
              title="Lihat QR Code & Semua Link (Portfolio, Bio, IG, LinkedIn, WA, GitHub)"
              aria-label="Buka QR Code & Semua Link"
            >
              <QrCode size={14} />
              <span className="hidden md:inline">QR Links</span>
            </button>

            {/* Direct preview website */}
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="topbar-preview-btn"
              title="Buka Website Portofolio Publik di Tab Baru"
            >
              <ExternalLink size={14} />
              <span className="hidden sm:inline">Lihat Web</span>
            </a>

            <div className="topbar-time" title="Waktu Lokal Sistem">
              {currentTime.toLocaleTimeString('id-ID')}
            </div>

            <button
              className="topbar-logout-btn"
              onClick={handleLogout}
              title="Keluar dari Admin Dashboard"
              aria-label="Logout"
            >
              <LogOut size={16} />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="admin-content">
          <Outlet />
        </main>
      </div>

      <AdminLinksQrModal open={qrModalOpen} onClose={() => setQrModalOpen(false)} />
    </div>
  );
}
