import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Home, Briefcase, Trophy, Mail, Sparkles, Menu, Grid, User, FolderKanban } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

const navItems = [
  { type: "link", to: "/", icon: Home, label: "Nav Home" },
  { type: "link", to: "/experience", icon: Briefcase, label: "Nav Exp" },
  { type: "action", id: "chatbot", label: "Nav AI" },
  { type: "link", to: "/achievements", icon: Trophy, label: "Nav Award" },
  { type: "menu", icon: Menu, label: "Nav Pages" },
];

const MobileBottomBar = () => {
  const location = useLocation();
  const { t } = useTranslation();
  const [visible, setVisible] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("bottomBarVisibilityChange", { detail: { visible } }));
    if (!visible) {
      setMenuOpen(false);
    }
  }, [visible]);

  useEffect(() => {
    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;

      requestAnimationFrame(() => {
        const currentY = window.scrollY;
        const delta = currentY - lastScrollY.current;

        if (currentY < 40) {
          setVisible(true);
        } else if (delta > 10) {
          setVisible(false);
        } else if (delta < -10) {
          setVisible(true);
        }

        lastScrollY.current = currentY;
        ticking.current = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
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
      {/* Backdrop overlay */}
      <AnimatePresence>
        {menuOpen && visible && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/25 dark:bg-black/50 backdrop-blur-[2px] lg:hidden"
            onClick={() => setMenuOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Navigation Hub Floating Studio Bento Popover */}
      <AnimatePresence>
        {menuOpen && visible && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className="lg:hidden fixed bottom-[66px] right-3 z-50 w-[244px] studio-bento-card p-2.5"
          >
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-border px-0.5">
              <span className="flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-wider text-muted-foreground">
                <Grid size={11} style={{ color: "var(--p-accent)" }} />
                <span>Quick Pages</span>
              </span>
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "var(--p-accent)" }} />
            </div>

            <div className="grid grid-cols-3 gap-1.5">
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
                    className={`relative flex flex-col items-center justify-center p-2 rounded-[14px] border transition-all duration-200 ${
                      active
                        ? "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] border-transparent shadow-sm"
                        : "bg-secondary hover:bg-card border-border text-foreground"
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center mb-1 ${
                        active
                          ? "bg-white/15 text-current"
                          : "bg-card border border-border text-foreground"
                      }`}
                    >
                      <Icon size={13.5} />
                    </div>
                    <span className="text-[9.5px] font-bold tracking-tight text-center leading-tight">
                      {t(m.label)}
                    </span>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ y: 80, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 80, opacity: 0, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="lg:hidden fixed bottom-2.5 left-3 right-3 z-50 mx-auto max-w-[390px]"
            style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
          >
            {/* Compact Floating Studio Capsule Dock */}
            <div className="relative studio-floating-pill px-1.5 py-1 flex items-center justify-between">
              {navItems.map((item) => {
                if (item.type === "action") {
                  return (
                    <div key="chatbot-fab" className="relative flex-1 flex justify-center items-center min-w-0 select-none">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={handleChatbotClick}
                        aria-label="Open AI Assistant"
                        className="relative -top-1.5 w-10 h-10 rounded-full p-[2px] border-2 border-card flex items-center justify-center shadow-md cursor-pointer"
                        style={{ background: "var(--p-accent-gradient)" }}
                      >
                        <div className="w-full h-full rounded-full bg-[#18181b] flex items-center justify-center overflow-hidden relative">
                          <video
                            src="/Coura-Gif.mp4"
                            autoPlay
                            loop
                            muted
                            playsInline
                            className="w-full h-full object-cover rounded-full"
                          />
                          <Sparkles size={9} className="absolute top-0.5 right-0.5 text-white animate-pulse" />
                        </div>
                      </motion.button>
                    </div>
                  );
                }

                if (item.type === "menu") {
                  const Icon = item.icon!;
                  const isAnyMenuLinkActive = isActive("/about") || isActive("/projects") || isActive("/contact");
                  const active = isAnyMenuLinkActive || menuOpen;

                  return (
                    <button
                      key="menu-trigger"
                      onClick={() => setMenuOpen(!menuOpen)}
                      className={`relative flex flex-col items-center justify-center py-1 px-1 rounded-full transition-colors duration-200 flex-1 min-w-0 select-none cursor-pointer ${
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
                        whileTap={{ scale: 0.85 }}
                        animate={active ? { y: -0.5 } : { y: 0 }}
                        className="relative z-10"
                      >
                        <Icon size={15} strokeWidth={active ? 2.4 : 1.9} />
                      </motion.div>

                      <span className="relative z-10 text-[8.5px] font-bold tracking-tight mt-0.5 leading-none truncate max-w-full px-0.5">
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
                    className={`relative flex flex-col items-center justify-center py-1 px-1 rounded-full transition-colors duration-200 flex-1 min-w-0 select-none ${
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
                      whileTap={{ scale: 0.85 }}
                      animate={active ? { y: -0.5 } : { y: 0 }}
                      className="relative z-10"
                    >
                      <Icon size={15} strokeWidth={active ? 2.4 : 1.9} />
                    </motion.div>

                    <span className="relative z-10 text-[8.5px] font-bold tracking-tight mt-0.5 leading-none truncate max-w-full px-0.5">
                      {t(item.label)}
                    </span>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default MobileBottomBar;
