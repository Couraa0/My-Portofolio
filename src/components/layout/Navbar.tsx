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
  const [modalOpen, setModalOpen] = useState(false);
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
        setScrolled(y > 24);
        setScrollProgress(docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0);
        ticking = false;
      });
    };

    const onModalState = (e: CustomEvent<boolean>) => setModalOpen(Boolean(e.detail));

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("modalState", onModalState as EventListener);
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("modalState", onModalState as EventListener);
    };
  }, []);

  // Scroll smoothly on route or hash change & close mobile menu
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
            className="fixed inset-0 z-40 bg-black/25 dark:bg-black/55 backdrop-blur-[3px] lg:hidden"
          />
        )}
      </AnimatePresence>

      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 pointer-events-none transition-all duration-500 ${
          scrolled ? "pt-2 sm:pt-2.5" : "pt-3 sm:pt-4"
        }`}
      >
        <div className="container mx-auto px-4 sm:px-6 max-w-7xl pointer-events-auto relative">
          {/* Floating Glass Capsule */}
          <nav
            aria-label="Main navigation"
            className={`relative rounded-2xl lg:rounded-full transition-all duration-500 border ${
              scrolled || modalOpen || mobileOpen
                ? "bg-background/85 dark:bg-slate-950/85 backdrop-blur-2xl border-border/80 dark:border-white/15 shadow-[0_12px_36px_-10px_rgba(15,23,42,0.14)] dark:shadow-[0_16px_40px_-8px_rgba(0,0,0,0.65)] px-3 sm:px-4 py-1.5 sm:py-2"
                : "bg-background/65 dark:bg-slate-950/60 backdrop-blur-xl border-border/60 dark:border-white/10 shadow-[0_6px_24px_-6px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_28px_-8px_rgba(0,0,0,0.4)] px-3 sm:px-4 py-2 sm:py-2.5"
            }`}
          >
            {/* Ambient Top Edge Glow */}
            <div
              className="absolute -top-px left-10 right-10 h-px pointer-events-none opacity-75"
              style={{
                background:
                  "linear-gradient(90deg, transparent, hsl(var(--primary) / 0.65), hsl(var(--cyan) / 0.65), transparent)",
              }}
            />

            {/* Inset Bottom Scroll Progress Hairline */}
            <div
              className={`pointer-events-none absolute bottom-0 left-5 right-5 lg:left-8 lg:right-8 h-[2px] rounded-full overflow-hidden transition-opacity duration-300 ${
                scrolled ? "opacity-100" : "opacity-0"
              }`}
            >
              <div
                className="h-full rounded-full transition-[width] duration-150 ease-out"
                style={{
                  width: `${scrollProgress * 100}%`,
                  background:
                    "linear-gradient(90deg, hsl(var(--primary)), hsl(var(--cyan)))",
                }}
              />
            </div>

            <div className="relative flex items-center justify-between gap-2 sm:gap-3">
              {/* Brand Logo + Live Status Dot */}
              <Link
                to="/"
                title={t("Available for Work")}
                className="font-heading text-lg sm:text-xl font-extrabold tracking-tight flex items-center gap-2 group/logo shrink-0 py-0.5 pl-1"
              >
                <div className="relative shrink-0">
                  <motion.img
                    src="/Coura - Halo.webp"
                    alt="Coura mini mascot"
                    className="w-7 h-7 object-contain drop-shadow-sm select-none opacity-90 group-hover/logo:opacity-100 transition-opacity"
                    animate={{ rotate: [0, 7, -7, 0], y: [0, -1.5, 1.5, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    draggable={false}
                  />
                  {/* Compact Availability Dot */}
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 ring-2 ring-background" />
                  </span>
                </div>

                <span className="flex items-baseline">
                  <span className="text-gradient">Rakha</span>
                  <span className="text-muted-foreground/50">.</span>
                </span>
              </Link>

              {/* Desktop Segmented Glass Nav Links */}
              <ul className="hidden lg:flex items-center gap-0.5 p-1 rounded-full bg-muted/55 dark:bg-white/[0.04] border border-border/60 dark:border-white/[0.08] isolate">
                {navLinks.map((link) => {
                  const active = isActive(link.to);
                  const Icon = link.icon;
                  return (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        onClick={() => handleNavClick(link.to)}
                        className={`relative px-3 xl:px-3.5 py-1.5 text-[13px] font-semibold transition-colors duration-200 rounded-full flex items-center select-none whitespace-nowrap ${
                          active
                            ? "text-white"
                            : "text-muted-foreground hover:text-foreground hover:bg-background/60 dark:hover:bg-white/[0.06]"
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
                            className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 shadow-[0_4px_14px_rgba(37,99,235,0.38)] dark:shadow-[0_4px_18px_rgba(37,99,235,0.55)] z-0"
                          />
                        )}
                        <span className="relative z-10 flex items-center gap-1.5">
                          <Icon
                            size={14}
                            strokeWidth={active ? 2.4 : 2}
                            className="hidden xl:inline-block shrink-0"
                          />
                          <span>{t(link.label)}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              {/* Desktop Right Controls */}
              <div className="hidden lg:flex items-center gap-2 shrink-0">
                <Toolbar
                  idPrefix="desktop"
                  isPlaying={isPlaying}
                  toggleAudio={toggleAudio}
                />
              </div>

              {/* Mobile Quick Controls + Menu Trigger */}
              <div className="flex lg:hidden items-center gap-1.5 shrink-0">
                {/* Quick Audio Toggle on Mobile Bar */}
                <button
                  type="button"
                  onClick={toggleAudio}
                  aria-label={isPlaying ? "Mute audio" : "Play audio"}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                    isPlaying
                      ? "bg-primary/10 border-primary/30 text-primary"
                      : "bg-muted/60 dark:bg-white/[0.05] border-border/70 dark:border-white/10 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {isPlaying ? <Volume2 size={16} /> : <VolumeX size={16} />}
                </button>

                {/* Quick Theme Toggle on Mobile Bar */}
                <button
                  type="button"
                  onClick={() => setTheme(isDark ? "light" : "dark")}
                  aria-label="Toggle theme"
                  className="w-9 h-9 rounded-xl bg-muted/60 dark:bg-white/[0.05] border border-border/70 dark:border-white/10 flex items-center justify-center text-foreground hover:bg-muted transition-colors cursor-pointer"
                >
                  {isDark ? (
                    <Sun size={16} className="text-amber-400" />
                  ) : (
                    <Moon size={16} className="text-indigo-500" />
                  )}
                </button>

                {/* Drawer Menu Toggle */}
                <button
                  type="button"
                  aria-label="Toggle Menu"
                  aria-expanded={mobileOpen}
                  onClick={() => setMobileOpen(!mobileOpen)}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                    mobileOpen
                      ? "bg-gradient-to-r from-blue-600 to-sky-500 border-transparent text-white shadow-md shadow-blue-500/30"
                      : "bg-card border-border/80 dark:border-white/15 text-foreground hover:bg-muted"
                  }`}
                >
                  {mobileOpen ? <X size={17} /> : <Menu size={17} />}
                </button>
              </div>
            </div>
          </nav>

          {/* Floating Mobile Drawer Card */}
          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                initial={{ opacity: 0, y: -12, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.97 }}
                transition={{ type: "spring", stiffness: 420, damping: 30 }}
                className="lg:hidden mt-2.5 rounded-2xl bg-background/95 dark:bg-slate-950/95 backdrop-blur-2xl border border-border/80 dark:border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.18)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.65)] overflow-hidden"
              >
                <div className="p-4 space-y-4">
                  {/* Top Bar Info */}
                  <div className="flex items-center justify-between pb-2.5 border-b border-border/60 dark:border-white/10">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span>{t("Available for Work")}</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleOpenChatbot}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-primary/10 text-primary border border-primary/20 hover:bg-primary/15 transition-colors cursor-pointer"
                    >
                      <Sparkles size={12} />
                      <span>Coura AI</span>
                    </button>
                  </div>

                  {/* Navigation Links Grid */}
                  <div className="grid grid-cols-2 gap-2">
                    {navLinks.map((link) => {
                      const active = isActive(link.to);
                      const Icon = link.icon;
                      return (
                        <Link
                          key={link.label}
                          to={link.to}
                          onClick={() => handleNavClick(link.to)}
                          className={`group flex items-center justify-between rounded-xl py-2.5 px-3 text-xs font-semibold transition-all duration-200 border ${
                            active
                              ? "text-white border-transparent bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 shadow-md shadow-blue-500/25 font-bold"
                              : "text-muted-foreground hover:text-foreground bg-muted/40 dark:bg-white/[0.04] border-border/60 dark:border-white/[0.08] hover:border-border"
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <Icon size={15} className="shrink-0" />
                            <span className="truncate">{t(link.label)}</span>
                          </span>
                          <ArrowUpRight
                            size={13}
                            className={`shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                              active ? "opacity-90" : "opacity-35"
                            }`}
                          />
                        </Link>
                      );
                    })}
                  </div>

                  {/* Controls Dock */}
                  <div className="pt-3 border-t border-border/60 dark:border-white/10 flex justify-center">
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
