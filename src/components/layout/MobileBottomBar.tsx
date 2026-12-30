import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Briefcase,
  Trophy,
  Mail,
  Sparkles,
  Menu,
  X,
  Grid,
  User,
  FolderKanban,
  Link2,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

const navItems = [
  { type: "link", to: "/", icon: Home, label: "Nav Home" },
  { type: "link", to: "/experience", icon: Briefcase, label: "Nav Exp" },
  { type: "action", id: "chatbot", label: "Nav AI" },
  { type: "link", to: "/achievements", icon: Trophy, label: "Nav Award" },
  { type: "menu", icon: Menu, label: "Nav Pages" },
];

/**
 * Permanently fixed, ergonomic Mobile & Tablet Studio Bottom Navigation Dock.
 * Protected by a subtle frosted bottom shelf and matching page/footer bottom clearance
 * so it never hides, jumps, or overlaps website content.
 */
const MobileBottomBar = () => {
  const location = useLocation();
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [enableMobileVideo, setEnableMobileVideo] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let timer: number | undefined;
    const syncVideo = () => {
      if (window.innerWidth >= 1024) {
        setEnableMobileVideo(false);
        return;
      }
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (window.innerWidth < 1024) {
          setEnableMobileVideo(true);
        }
      }, 1400);
    };
    syncVideo();
    window.addEventListener("resize", syncVideo, { passive: true });
    return () => {
      if (timer) window.clearTimeout(timer);
      window.removeEventListener("resize", syncVideo);
    };
  }, []);

  const isActive = (to: string) => {
    if (to === "/") return location.pathname === "/";
    return location.pathname.startsWith(to);
  };

  const handleChatbotClick = () => {
    setMenuOpen(false);
    window.dispatchEvent(new CustomEvent("toggleChatbot"));
  };

  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  return (
    <>
      {/* Backdrop overlay for Quick Pages popover */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/25 backdrop-blur-[2px] lg:hidden"
            onClick={() => setMenuOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Navigation Hub Floating Studio Bento Popover */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className="lg:hidden fixed bottom-[86px] right-3.5 z-50 w-[282px] studio-bento-card p-3.5 shadow-xl"
          >
            <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-border px-0.5">
              <span className="flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-wider text-muted-foreground">
                <Grid size={12} style={{ color: "var(--p-accent)" }} />
                <span>Quick Pages</span>
              </span>
              <Link
                to="/bio"
                onClick={handleLinkClick}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold studio-badge-accent"
              >
                <Link2 size={10} />
                <span>Bio Hub</span>
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { to: "/about", label: "About", icon: User },
                { to: "/projects", label: "Projects", icon: FolderKanban },
                { to: "/contact", label: "Contact", icon: Mail },
              ].map((m) => {
                const Icon = m.icon;
                const active = isActive(m.to);
                return (
                  <Link
                    key={m.to}
                    to={m.to}
                    onClick={handleLinkClick}
                    className={`relative flex flex-col items-center justify-center p-2.5 rounded-[16px] border transition-all duration-200 ${
                      active
                        ? "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] border-transparent shadow-sm"
                        : "bg-secondary hover:bg-card border-border text-foreground"
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center mb-1.5 ${
                        active
                          ? "bg-white/15 text-current"
                          : "bg-card border border-border text-foreground"
                      }`}
                    >
                      <Icon size={16} />
                    </div>
                    <span className="text-[11px] font-bold tracking-tight text-center leading-tight">
                      {t(m.label)}
                    </span>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Permanently Fixed Mobile Bottom Dock Container with Frosted Shelf */}
      <div
        className="lg:hidden fixed bottom-0 left-0 right-0 z-50 pointer-events-none px-3 pt-3"
        style={{
          paddingBottom: "max(0.65rem, env(safe-area-inset-bottom, 0px))",
          background:
            "linear-gradient(to top, hsl(var(--background)) 55%, hsl(var(--background) / 0.88) 82%, transparent 100%)",
        }}
      >
        <nav
          aria-label="Mobile bottom navigation"
          className="pointer-events-auto mx-auto max-w-[430px] studio-floating-pill h-[62px] px-2 flex items-center justify-between gap-1 shadow-[0_14px_34px_-10px_rgba(15,23,42,0.16)]"
        >
          {navItems.map((item) => {
            if (item.type === "action") {
              return (
                <div
                  key="chatbot-fab"
                  className="relative flex-1 flex justify-center items-center min-w-0 select-none"
                >
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={handleChatbotClick}
                    aria-label="Open Coura AI Assistant"
                    className="relative -top-2.5 w-[52px] h-[52px] rounded-full p-[2.5px] border-[3px] border-card flex items-center justify-center shadow-lg cursor-pointer"
                    style={{ background: "var(--p-accent-gradient)" }}
                  >
                    <div className="w-full h-full rounded-full bg-[#18181b] flex items-center justify-center overflow-hidden relative">
                      {enableMobileVideo ? (
                        <video
                          src="/Coura-Gif.mp4"
                          poster="/Coura.webp"
                          autoPlay
                          loop
                          muted
                          playsInline
                          preload="metadata"
                          className="w-full h-full object-cover rounded-full"
                        />
                      ) : (
                        <img
                          src="/Coura.webp"
                          alt="Coura AI"
                          className="w-full h-full object-contain p-1.5 rounded-full"
                          loading="lazy"
                        />
                      )}
                      <Sparkles
                        size={10}
                        className="absolute top-1 right-1 text-white animate-pulse"
                      />
                    </div>
                  </motion.button>
                </div>
              );
            }

            if (item.type === "menu") {
              const isAnyMenuLinkActive =
                isActive("/about") || isActive("/projects") || isActive("/contact");
              const active = isAnyMenuLinkActive || menuOpen;
              const Icon = menuOpen ? X : item.icon!;

              return (
                <button
                  key="menu-trigger"
                  type="button"
                  onClick={() => setMenuOpen(!menuOpen)}
                  className={`relative flex flex-col items-center justify-center h-[48px] px-1.5 rounded-full transition-colors duration-200 flex-1 min-w-0 select-none cursor-pointer ${
                    active
                      ? "text-[var(--p-obsidian-on)]"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  style={{ WebkitTapHighlightColor: "transparent" }}
                >
                  {active && (
                    <motion.div
                      layoutId="activeFloatingDockPill5"
                      className="absolute inset-0 rounded-full bg-[var(--p-obsidian)] shadow-xs"
                      transition={{ type: "spring", stiffness: 420, damping: 30 }}
                    />
                  )}

                  <motion.div
                    whileTap={{ scale: 0.88 }}
                    animate={active ? { y: -0.5 } : { y: 0 }}
                    className="relative z-10"
                  >
                    <Icon size={18} strokeWidth={active ? 2.4 : 2} />
                  </motion.div>

                  <span className="relative z-10 text-[10px] font-bold tracking-tight mt-1 leading-none truncate max-w-full px-0.5">
                    {menuOpen ? t("Nav Close") : t("Nav Menu")}
                  </span>
                </button>
              );
            }

            const active = isActive(item.to!) && !menuOpen;
            const Icon = item.icon!;

            return (
              <Link
                key={item.to}
                to={item.to!}
                onClick={handleLinkClick}
                className={`relative flex flex-col items-center justify-center h-[48px] px-1.5 rounded-full transition-colors duration-200 flex-1 min-w-0 select-none ${
                  active
                    ? "text-[var(--p-obsidian-on)]"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                style={{ WebkitTapHighlightColor: "transparent" }}
              >
                {active && (
                  <motion.div
                    layoutId="activeFloatingDockPill5"
                    className="absolute inset-0 rounded-full bg-[var(--p-obsidian)] shadow-xs"
                    transition={{ type: "spring", stiffness: 420, damping: 30 }}
                  />
                )}

                <motion.div
                  whileTap={{ scale: 0.88 }}
                  animate={active ? { y: -0.5 } : { y: 0 }}
                  className="relative z-10"
                >
                  <Icon size={18} strokeWidth={active ? 2.4 : 2} />
                </motion.div>

                <span className="relative z-10 text-[10px] font-bold tracking-tight mt-1 leading-none truncate max-w-full px-0.5">
                  {t(item.label)}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
};

export default MobileBottomBar;
