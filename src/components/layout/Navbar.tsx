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
        setScrolled(window.scrollY > 12);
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

      {/* Studio Top Header Shelf — Frosted canvas backdrop prevents scrolled content from clashing between pills */}
      <motion.header
        initial={{ y: -56, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled || mobileOpen
            ? "bg-background/90 backdrop-blur-xl border-b border-border/75 py-1.5 sm:py-2"
            : "bg-background/75 backdrop-blur-md py-2 sm:py-3"
        }`}
      >
        <div className="container mx-auto px-3 sm:px-6 max-w-6xl relative">
          {/* ═══ DESKTOP: Symmetrical 3-Column Finexy × Monetra Floating Capsule Topbar ═══ */}
          <div className="hidden lg:grid lg:grid-cols-[1fr_auto_1fr] items-center gap-3">
            {/* 1. Left Island: Compact Brand Capsule */}
            <div className="justify-self-start">
              <Link
                to="/"
                title={t("Available for Work")}
                className="studio-floating-pill h-11 pl-1.5 pr-3.5 inline-flex items-center gap-2.5 group/logo shrink-0 transition-transform hover:-translate-y-0.5"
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

                <span className="font-heading text-[15px] font-extrabold tracking-tight text-foreground leading-none">
                  Rakha<span style={{ color: "var(--p-accent)" }}>.</span>
                </span>
              </Link>
            </div>

            {/* 2. Center Island: Dead-Center Navigation Hub Capsule */}
            <nav
              aria-label="Main navigation"
              className="justify-self-center studio-floating-pill h-11 p-1 flex items-center"
            >
              <ul className="flex items-center gap-0.5 isolate">
                {navLinks.map((link) => {
                  const active = isActive(link.to);
                  return (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        onClick={() => handleNavClick(link.to)}
                        className={`relative px-3.5 py-1.5 text-[12.5px] font-bold transition-colors duration-200 rounded-full flex items-center select-none whitespace-nowrap ${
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
                              damping: 34,
                            }}
                            className="absolute inset-0 rounded-full bg-[var(--p-obsidian)] shadow-xs z-0"
                          />
                        )}
                        <span className="relative z-10">{t(link.label)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* 3. Right Island: Compact Utility Capsule */}
            <div className="justify-self-end studio-floating-pill h-11 px-1.5 flex items-center gap-1 shrink-0">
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
                <Link2 size={13.5} />
              </Link>
            </div>
          </div>

          {/* ═══ MOBILE / TABLET: Compact Floating Studio Capsule ═══ */}
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden studio-floating-pill h-10 px-2 flex items-center justify-between gap-2"
          >
            <Link
              to="/"
              title={t("Available for Work")}
              className="flex items-center gap-1.5 shrink-0 pl-0.5"
            >
              <div
                className="relative w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                style={{ background: "var(--p-accent-gradient)" }}
              >
                <img
                  src="/Coura - Halo.webp"
                  alt="Coura mini mascot"
                  className="w-4 h-4 object-contain select-none"
                  draggable={false}
                />
                <span className="absolute -bottom-0.5 -right-0.5 flex h-2 w-2">
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500 ring-1 ring-card" />
                </span>
              </div>
              <span className="font-heading text-sm font-extrabold tracking-tight text-foreground">
                Rakha<span style={{ color: "var(--p-accent)" }}>.</span>
              </span>
            </Link>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={toggleAudio}
                aria-label={isPlaying ? "Mute audio" : "Play audio"}
                className={`w-7 h-7 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                  isPlaying
                    ? "studio-badge-accent"
                    : "bg-secondary border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {isPlaying ? <Volume2 size={13} /> : <VolumeX size={13} />}
              </button>

              <button
                type="button"
                onClick={() => setTheme(isDark ? "light" : "dark")}
                aria-label="Toggle theme"
                className="w-7 h-7 rounded-full bg-secondary border border-border flex items-center justify-center text-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                {isDark ? <Sun size={13} /> : <Moon size={13} />}
              </button>

              <button
                type="button"
                aria-label="Toggle Menu"
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen(!mobileOpen)}
                className={`w-7 h-7 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                  mobileOpen
                    ? "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] border-transparent"
                    : "bg-secondary border-border text-foreground hover:bg-muted"
                }`}
              >
                {mobileOpen ? <X size={14} /> : <Menu size={14} />}
              </button>
            </div>
          </nav>

          {/* Floating Mobile Studio Bento Drawer */}
          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ type: "spring", stiffness: 420, damping: 30 }}
                className="lg:hidden mt-1.5 studio-bento-card p-3 overflow-hidden"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-1.5 pb-2 border-b border-border">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 truncate">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                      <span className="truncate">{t("Available for Work")}</span>
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <Link
                        to="/bio"
                        onClick={() => setMobileOpen(false)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-secondary text-foreground border border-border"
                      >
                        <Link2 size={10} />
                        <span>Bio Hub</span>
                      </Link>
                      <button
                        type="button"
                        onClick={handleOpenChatbot}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold studio-btn-accent cursor-pointer"
                      >
                        <Sparkles size={10} />
                        <span>Coura AI</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {navLinks.map((link) => {
                      const active = isActive(link.to);
                      const Icon = link.icon;
                      return (
                        <Link
                          key={link.label}
                          to={link.to}
                          onClick={() => handleNavClick(link.to)}
                          className={`group flex items-center justify-between rounded-[12px] py-1.5 px-2.5 text-[11.5px] font-bold transition-all duration-200 border ${
                            active
                              ? "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] border-transparent"
                              : "text-muted-foreground hover:text-foreground bg-secondary border-border"
                          }`}
                        >
                          <span className="flex items-center gap-1.5 min-w-0">
                            <Icon size={13} className="shrink-0" />
                            <span className="truncate">{t(link.label)}</span>
                          </span>
                          <ArrowUpRight
                            size={11}
                            className={`shrink-0 ${active ? "opacity-90" : "opacity-35"}`}
                          />
                        </Link>
                      );
                    })}
                  </div>

                  <div className="pt-2 border-t border-border flex justify-center">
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
