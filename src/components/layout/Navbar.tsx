import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  Home,
  User,
  Briefcase,
  FolderKanban,
  Trophy,
  Mail,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Sparkles,
  ArrowUpRight,
  Link2,
} from "lucide-react";
import { useTheme } from "@/components/layout/theme-provider";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";
import { Toolbar } from "@/components/layout/Toolbar";

const navLinks = [
  { label: "Home", to: "/", icon: Home },
  { label: "About", to: "/about", icon: User },
  { label: "Experience", to: "/experience", icon: Briefcase },
  { label: "Projects", to: "/projects", icon: FolderKanban },
  { label: "Achievements", to: "/achievements", icon: Trophy },
  { label: "Contact", to: "/contact", icon: Mail },
];

interface NavbarProps {
  isPlaying: boolean;
  toggleAudio: () => void;
}

const Navbar = ({ isPlaying, toggleAudio }: NavbarProps) => {
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const { t } = useTranslation();
  const location = useLocation();

  const isDark =
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        setScrolled(y > 20);
        setScrollProgress(docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0);
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      const el = document.getElementById(location.hash.replace("#", ""));
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 100);
      }
    }
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  const isActive = (to: string) => {
    if (to === "/") return location.pathname === "/";
    return location.pathname.startsWith(to);
  };

  const handleNavClick = (to: string) => {
    setMobileOpen(false);
    if (to.startsWith("/#") && location.pathname === "/") {
      const id = to.replace("/#", "");
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const handleOpenChatbot = () => {
    setMobileOpen(false);
    window.dispatchEvent(new CustomEvent("toggleChatbot"));
  };

  return (
    <>
      {/* Backdrop for mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-40 bg-black/30 dark:bg-black/60 backdrop-blur-[2px] lg:hidden"
          />
        )}
      </AnimatePresence>

      <motion.header
        initial={{ y: -64, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 pointer-events-none transition-all duration-300 ${
          scrolled ? "pt-2.5 sm:pt-3" : "pt-3 sm:pt-4"
        }`}
      >
        <div className="container mx-auto px-3.5 sm:px-6 max-w-7xl pointer-events-auto relative">
          {/* ═══ DESKTOP: Finexy × Monetra 3-Island Floating Capsule Topbar ═══ */}
          <div className="hidden lg:flex items-center justify-between gap-3">
            {/* 1. Left Island: Brand Emblem Capsule */}
            <Link
              to="/"
              title={t("Available for Work")}
              className="studio-floating-pill pl-1.5 pr-4 py-1.5 flex items-center gap-2.5 group/logo shrink-0 transition-transform hover:-translate-y-0.5"
            >
              <div
                className="relative w-9 h-9 rounded-full flex items-center justify-center shrink-0 shadow-xs"
                style={{ background: "var(--p-accent-gradient)" }}
              >
                <motion.img
                  src="/Coura - Halo.webp"
                  alt="Coura mini mascot"
                  className="w-6 h-6 object-contain select-none"
                  animate={{ rotate: [0, 6, -6, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  draggable={false}
                />
                <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 ring-2 ring-card" />
                </span>
              </div>

              <div className="flex flex-col leading-none">
                <span className="font-heading text-base font-extrabold tracking-tight text-foreground">
                  Rakha<span style={{ color: "var(--p-accent)" }}>.</span>
                </span>
                <span className="text-[10px] font-semibold text-muted-foreground mt-0.5">
                  Portfolio Studio
                </span>
              </div>
            </Link>

            {/* 2. Center Island: Floating Navigation Hub Capsule */}
            <nav
              aria-label="Main navigation"
              className="relative studio-floating-pill p-1.5 flex items-center overflow-hidden"
            >
              {/* Subtle Bottom Scroll Progress Hairline */}
              <div
                className={`pointer-events-none absolute bottom-0 left-5 right-5 h-[2px] rounded-full overflow-hidden transition-opacity duration-300 ${
                  scrolled ? "opacity-100" : "opacity-0"
                }`}
              >
                <div
                  className="h-full rounded-full transition-[width] duration-150 ease-out"
                  style={{
                    width: `${scrollProgress * 100}%`,
                    background: "var(--p-accent-gradient)",
                  }}
                />
              </div>

              <ul className="flex items-center gap-1 isolate">
                {navLinks.map((link) => {
                  const active = isActive(link.to);
                  return (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        onClick={() => handleNavClick(link.to)}
                        className={`relative px-4 py-2 text-[13px] font-bold transition-colors duration-200 rounded-full flex items-center select-none whitespace-nowrap ${
                          active
                            ? "text-[var(--p-obsidian-on)]"
                            : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="navActivePill"
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 32,
                            }}
                            className="absolute inset-0 rounded-full bg-[var(--p-obsidian)] shadow-[0_6px_16px_-4px_rgba(24,24,27,0.35)] z-0"
                          />
                        )}
                        <span className="relative z-10">{t(link.label)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* 3. Right Island: Studio Utility & Bio Link Capsule */}
            <div className="studio-floating-pill p-1.5 flex items-center gap-1.5 shrink-0">
              <Toolbar
                idPrefix="desktop"
                isPlaying={isPlaying}
                toggleAudio={toggleAudio}
              />
              <Link
                to="/bio"
                title="Official Link Hub"
                aria-label="Official Link Hub"
                className="h-8 w-8 rounded-full bg-secondary hover:bg-[var(--p-obsidian)] text-muted-foreground hover:text-[var(--p-obsidian-on)] border border-border flex items-center justify-center transition-colors shrink-0"
              >
                <Link2 size={14} />
              </Link>
            </div>
          </div>

          {/* ═══ MOBILE / TABLET: Compact Floating Studio Capsule ═══ */}
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden relative studio-floating-pill px-2.5 py-1.5 flex items-center justify-between gap-2 overflow-hidden"
          >
            {/* Bottom scroll progress hairline */}
            <div
              className={`pointer-events-none absolute bottom-0 left-5 right-5 h-[2px] rounded-full overflow-hidden transition-opacity duration-300 ${
                scrolled ? "opacity-100" : "opacity-0"
              }`}
            >
              <div
                className="h-full rounded-full transition-[width] duration-150 ease-out"
                style={{
                  width: `${scrollProgress * 100}%`,
                  background: "var(--p-accent-gradient)",
                }}
              />
            </div>

            <Link
              to="/"
              title={t("Available for Work")}
              className="flex items-center gap-2 shrink-0"
            >
              <div
                className="relative w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                style={{ background: "var(--p-accent-gradient)" }}
              >
                <img
                  src="/Coura - Halo.webp"
                  alt="Coura mini mascot"
                  className="w-5 h-5 object-contain select-none"
                  draggable={false}
                />
                <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 ring-2 ring-card" />
                </span>
              </div>
              <span className="font-heading text-base font-extrabold tracking-tight text-foreground">
                Rakha<span style={{ color: "var(--p-accent)" }}>.</span>
              </span>
            </Link>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={toggleAudio}
                aria-label={isPlaying ? "Mute audio" : "Play audio"}
                className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                  isPlaying
                    ? "studio-badge-accent"
                    : "bg-secondary border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {isPlaying ? <Volume2 size={15} /> : <VolumeX size={15} />}
              </button>

              <button
                type="button"
                onClick={() => setTheme(isDark ? "light" : "dark")}
                aria-label="Toggle theme"
                className="w-8 h-8 rounded-full bg-secondary border border-border flex items-center justify-center text-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                {isDark ? <Sun size={15} /> : <Moon size={15} />}
              </button>

              <button
                type="button"
                aria-label="Toggle Menu"
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen(!mobileOpen)}
                className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                  mobileOpen
                    ? "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] border-transparent shadow-sm"
                    : "bg-secondary border-border text-foreground hover:bg-muted"
                }`}
              >
                {mobileOpen ? <X size={16} /> : <Menu size={16} />}
              </button>
            </div>
          </nav>

          {/* Floating Mobile Studio Bento Drawer */}
          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={{ type: "spring", stiffness: 420, damping: 30 }}
                className="lg:hidden mt-2.5 studio-bento-card p-4 overflow-hidden"
              >
                <div className="space-y-3.5">
                  {/* Top Bar Info */}
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-border">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span>{t("Available for Work")}</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Link
                        to="/bio"
                        onClick={() => setMobileOpen(false)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-secondary text-foreground border border-border"
                      >
                        <Link2 size={11} />
                        <span>Bio Hub</span>
                      </Link>
                      <button
                        type="button"
                        onClick={handleOpenChatbot}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold studio-btn-accent cursor-pointer"
                      >
                        <Sparkles size={11} />
                        <span>Coura AI</span>
                      </button>
                    </div>
                  </div>

                  {/* Navigation Links Bento Grid */}
                  <div className="grid grid-cols-2 gap-2">
                    {navLinks.map((link) => {
                      const active = isActive(link.to);
                      const Icon = link.icon;
                      return (
                        <Link
                          key={link.label}
                          to={link.to}
                          onClick={() => handleNavClick(link.to)}
                          className={`group flex items-center justify-between rounded-[18px] py-2.5 px-3 text-xs font-bold transition-all duration-200 border ${
                            active
                              ? "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] border-transparent shadow-sm"
                              : "text-muted-foreground hover:text-foreground bg-secondary border-border hover:bg-card"
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <Icon size={15} className="shrink-0" />
                            <span className="truncate">{t(link.label)}</span>
                          </span>
                          <ArrowUpRight
                            size={13}
                            className={`shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                              active ? "opacity-90" : "opacity-40"
                            }`}
                          />
                        </Link>
                      );
                    })}
                  </div>

                  {/* Controls Dock */}
                  <div className="pt-3 border-t border-border flex justify-center">
                    <Toolbar
                      idPrefix="mobile"
                      isPlaying={isPlaying}
                      toggleAudio={toggleAudio}
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.header>
    </>
  );
};

export default Navbar;
