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
  Volume2,
  VolumeX,
  Sparkles,
  ArrowUpRight,
  Link2,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";
import { Toolbar } from "@/components/layout/Toolbar";
import { StudioColorToggle } from "@/components/common/StudioColorToggle";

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
  const { t } = useTranslation();
  const location = useLocation();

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
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px] lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Fixed Studio Top Header Shelf — Constant vertical footprint prevents jumping or overlapping content */}
      <motion.header
        initial={{ y: -56, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 py-2.5 lg:py-3 transition-colors duration-300 ${
          scrolled || mobileOpen
            ? "bg-background/94 backdrop-blur-xl border-b border-border/80 shadow-[0_6px_24px_-14px_rgba(15,23,42,0.08)]"
            : "bg-background/85 backdrop-blur-md border-b border-transparent"
        }`}
      >
        <div className="container mx-auto px-3.5 sm:px-6 max-w-6xl relative">
          {/* ═══ DESKTOP: Symmetrical 3-Column Finexy × Monetra Floating Capsule Topbar ═══ */}
          <div className="hidden lg:grid lg:grid-cols-[1fr_auto_1fr] items-center gap-3">
            {/* 1. Left Island: Brand Capsule */}
            <div className="justify-self-start">
              <Link
                to="/"
                title={t("Available for Work")}
                className="studio-floating-pill h-12 pl-2 pr-4 inline-flex items-center gap-2.5 group/logo shrink-0 transition-transform hover:-translate-y-0.5"
              >
                <div
                  className="relative w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-2xs"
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

                <span className="font-heading text-[15.5px] font-extrabold tracking-tight text-foreground leading-none">
                  Rakha<span style={{ color: "var(--p-accent)" }}>.</span>
                </span>
              </Link>
            </div>

            {/* 2. Center Island: Dead-Center Navigation Hub Capsule */}
            <nav
              aria-label="Main navigation"
              className="justify-self-center studio-floating-pill h-12 p-1.5 flex items-center"
            >
              <ul className="flex items-center gap-0.5 isolate">
                {navLinks.map((link) => {
                  const active = isActive(link.to);
                  return (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        onClick={() => handleNavClick(link.to)}
                        className={`relative px-3.5 py-2 text-[12.5px] font-bold transition-colors duration-200 rounded-full flex items-center select-none whitespace-nowrap ${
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

            {/* 3. Right Island: Utility & Color Accent Switcher Capsule */}
            <div className="justify-self-end studio-floating-pill h-12 px-2 flex items-center gap-1.5 shrink-0">
              <Toolbar
                idPrefix="desktop"
                isPlaying={isPlaying}
                toggleAudio={toggleAudio}
              />
              <Link
                to="/bio"
                title="Official Link Hub"
                aria-label="Official Link Hub"
                className="h-9 w-9 rounded-full bg-secondary hover:bg-[var(--p-obsidian)] text-muted-foreground hover:text-[var(--p-obsidian-on)] border border-border flex items-center justify-center transition-colors shrink-0"
              >
                <Link2 size={15} />
              </Link>
            </div>
          </div>

          {/* ═══ MOBILE / TABLET: Spacious, Fixed Executive Studio Capsule (h-[52px]) ═══ */}
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden studio-floating-pill h-[52px] pl-2 pr-2 flex items-center justify-between gap-2 shadow-[0_8px_28px_-12px_rgba(15,23,42,0.12)]"
          >
            <Link
              to="/"
              title={t("Available for Work")}
              className="flex items-center gap-2 shrink-0 pl-0.5"
            >
              <div
                className="relative w-9 h-9 rounded-full flex items-center justify-center shrink-0 shadow-xs"
                style={{ background: "var(--p-accent-gradient)" }}
              >
                <img
                  src="/Coura - Halo.webp"
                  alt="Coura mini mascot"
                  className="w-6 h-6 object-contain select-none"
                  draggable={false}
                />
                <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 ring-2 ring-card" />
                </span>
              </div>
              <div className="flex flex-col text-left leading-none">
                <span className="font-heading text-[16px] font-extrabold tracking-tight text-foreground">
                  Rakha<span style={{ color: "var(--p-accent)" }}>.</span>
                </span>
                <span className="hidden min-[375px]:inline-block text-[9.5px] font-semibold text-muted-foreground mt-0.5">
                  Portfolio Studio
                </span>
              </div>
            </Link>

            <div className="flex items-center gap-1.5 shrink-0">
              {/* Ergonomic 3-Color Studio Accent Switcher */}
              <StudioColorToggle size="sm" />

              <button
                type="button"
                onClick={toggleAudio}
                aria-label={isPlaying ? "Mute audio" : "Play audio"}
                className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                  isPlaying
                    ? "studio-badge-accent"
                    : "bg-secondary border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {isPlaying ? <Volume2 size={15.5} /> : <VolumeX size={15.5} />}
              </button>

              <button
                type="button"
                aria-label="Toggle Menu"
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen(!mobileOpen)}
                className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                  mobileOpen
                    ? "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] border-transparent shadow-xs"
                    : "bg-secondary border-border text-foreground hover:bg-muted"
                }`}
              >
                {mobileOpen ? <X size={17} /> : <Menu size={17} />}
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
                className="lg:hidden mt-2 studio-bento-card p-3.5 overflow-hidden shadow-xl"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-border">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10.5px] font-bold text-emerald-700 truncate">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                      <span className="truncate">{t("Available for Work")}</span>
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Link
                        to="/bio"
                        onClick={() => setMobileOpen(false)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold bg-secondary text-foreground border border-border"
                      >
                        <Link2 size={11} />
                        <span>Bio Hub</span>
                      </Link>
                      <button
                        type="button"
                        onClick={handleOpenChatbot}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold studio-btn-accent cursor-pointer"
                      >
                        <Sparkles size={11} />
                        <span>Coura AI</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {navLinks.map((link) => {
                      const active = isActive(link.to);
                      const Icon = link.icon;
                      return (
                        <Link
                          key={link.label}
                          to={link.to}
                          onClick={() => handleNavClick(link.to)}
                          className={`group flex items-center justify-between rounded-[14px] py-2.5 px-3 text-xs font-bold transition-all duration-200 border ${
                            active
                              ? "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] border-transparent shadow-2xs"
                              : "text-muted-foreground hover:text-foreground bg-secondary border-border"
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <Icon size={15} className="shrink-0" />
                            <span className="truncate">{t(link.label)}</span>
                          </span>
                          <ArrowUpRight
                            size={12}
                            className={`shrink-0 ${active ? "opacity-90" : "opacity-35"}`}
                          />
                        </Link>
                      );
                    })}
                  </div>

                  <div className="pt-2.5 border-t border-border flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-muted-foreground">
                      Preferensi Studio
                    </span>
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
