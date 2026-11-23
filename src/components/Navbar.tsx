import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";
import { Toolbar } from "./Toolbar";

const navLinks = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Experience", to: "/experience" },
  { label: "Projects", to: "/projects" },
  { label: "Achievements", to: "/achievements" },
  { label: "Contact", to: "/contact" },
];

interface NavbarProps {
  isPlaying: boolean;
  toggleAudio: () => void;
}

export const Navbar = ({ isPlaying, toggleAudio }: NavbarProps) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t } = useTranslation();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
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
    if (to.startsWith("/#")) return false;
    return location.pathname === to;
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

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-background/90 shadow-sm backdrop-blur-md border-b border-border py-2 sm:py-3"
          : "bg-background/70 backdrop-blur-sm py-3 lg:py-4"
      }`}
    >
      <div className="container mx-auto flex items-center justify-between px-4 sm:px-6">
        {/* Brand Logo with Coura Mascot */}
        <Link
          to="/"
          className="font-heading text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-1.5 group select-none shrink-0"
        >
          <span className="text-foreground transition-colors group-hover:text-primary">
            Rakha
          </span>
          <span className="text-primary">.</span>
          <motion.img
            src="/Coura - Halo.png"
            alt="Coura mascot"
            className="w-7 h-7 object-contain drop-shadow-sm select-none opacity-85 group-hover:opacity-100 transition-opacity"
            animate={{ rotate: [0, 8, -8, 0], y: [0, -2, 2, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            draggable={false}
          />
        </Link>

        {/* Desktop Nav Links */}
        <ul className="hidden lg:flex items-center gap-1 xl:gap-2">
          {navLinks.map((link) => {
            const active = isActive(link.to);
            return (
              <li key={link.label}>
                <Link
                  to={link.to}
                  onClick={() => handleNavClick(link.to)}
                  className={`relative px-3.5 py-2 text-xs font-semibold transition-colors duration-200 rounded-lg flex items-center justify-center ${
                    active
                      ? "text-primary font-bold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span>{t(link.label)}</span>
                  {active && (
                    <motion.div
                      layoutId="navIndicator"
                      className="absolute -bottom-1 left-2 right-2 h-0.5 rounded-full bg-primary"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Desktop Controls (Toolbar with Eclipse Toggle, Audio, Lang) */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <Toolbar isPlaying={isPlaying} toggleAudio={toggleAudio} />
        </div>

        {/* Mobile Header Right Controls: Hamburger */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            aria-label="Toggle Menu"
            className="p-2 rounded-xl bg-card border border-border text-foreground hover:bg-muted transition-colors flex items-center justify-center"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="lg:hidden border-t border-border bg-background/95 backdrop-blur-xl overflow-hidden shadow-2xl"
          >
            <div className="px-4 py-4 space-y-4">
              {/* Navigation Links Grid (2 columns) */}
              <div className="grid grid-cols-2 gap-2">
                {navLinks.map((link) => {
                  const active = isActive(link.to);
                  return (
                    <Link
                      key={link.label}
                      to={link.to}
                      onClick={() => handleNavClick(link.to)}
                      className={`rounded-xl py-2.5 px-3 text-xs font-semibold text-center transition-all duration-200 border ${
                        active
                          ? "text-primary bg-primary/10 border-primary/30 font-bold shadow-sm"
                          : "text-muted-foreground hover:text-foreground bg-card/60 border-border/80"
                      }`}
                    >
                      {t(link.label)}
                    </Link>
                  );
                })}
              </div>

              {/* Toolbar in Mobile Drawer */}
              <div className="pt-2 flex justify-center">
                <Toolbar className="scale-95" isPlaying={isPlaying} toggleAudio={toggleAudio} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;
