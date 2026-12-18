import { useState } from "react";
import { Github, Linkedin, Mail, ArrowUp, Instagram, MessageCircle, Heart, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useCVLink } from "@/hooks/useCVLink";
import { getBioWhiteCardStyle, useIsDark } from "@/lib/bioSurface";

const socials = [
  { href: "https://www.linkedin.com/in/rakha05/", icon: <Linkedin size={16} />, label: "LinkedIn", color: "hsl(196 100% 36%)", bg: "hsl(196 100% 47% / 0.08)", border: "hsl(196 100% 47% / 0.2)" },
  { href: "https://wa.me/6287871310560", icon: <MessageCircle size={16} />, label: "WhatsApp", color: "hsl(158 80% 40%)", bg: "hsl(158 80% 42% / 0.08)", border: "hsl(158 80% 42% / 0.2)" },
  { href: "https://www.instagram.com/couraa0", icon: <Instagram size={16} />, label: "Instagram", color: "hsl(344 85% 50%)", bg: "hsl(344 85% 60% / 0.08)", border: "hsl(344 85% 60% / 0.2)" },
  { href: "mailto:muhammadrakhasyamputra@gmail.com", icon: <Mail size={16} />, label: "Email", color: "hsl(344 85% 50%)", bg: "hsl(344 85% 60% / 0.08)", border: "hsl(344 85% 60% / 0.2)" },
  { href: "https://github.com/Couraa0", icon: <Github size={16} />, label: "GitHub", color: "hsl(250 84% 55%)", bg: "hsl(250 84% 60% / 0.08)", border: "hsl(250 84% 60% / 0.2)" },
];

const quickLinks = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Experience", to: "/experience" },
  { label: "Projects", to: "/projects" },
  { label: "Achievements", to: "/achievements" },
  { label: "Contact", to: "/contact" },
];

const Footer = () => {
  const { t } = useTranslation();
  const { cvLink } = useCVLink();
  const isDark = useIsDark();
  const [clicks, setClicks] = useState(0);

  const handleBrandClick = () => {
    const newClicks = clicks + 1;
    setClicks(newClicks);
    if (newClicks === 5) {
      toast.success("🎉 You found the Easter Egg!", {
        description: "Thanks for checking out my portfolio closely!",
        style: { 
          background: "linear-gradient(135deg, hsl(250 84% 60%), hsl(196 100% 47%))", 
          color: "#ffffff", 
          border: "none" 
        },
        descriptionClassName: "text-white opacity-100 font-medium"
      });
      setClicks(0);
    }
  };

  return (
    <footer className="relative z-10 pb-20 lg:pb-8 pt-6 overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
        <div
          className="relative rounded-3xl p-6 sm:p-8 md:p-10 overflow-hidden"
          style={getBioWhiteCardStyle(isDark)}
        >
          {/* Top gradient hairline */}
          <div
            className="absolute top-0 left-12 right-12 h-[2px] rounded-b-full opacity-80"
            style={{
              background:
                "linear-gradient(90deg, transparent, #2563eb, #0ea5e9, transparent)",
            }}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">

            {/* Brand / About */}
            <div className="flex flex-col items-center md:items-start gap-4">
              <Link to="/" className="flex items-center gap-2 group/footer-logo">
                <span
                  onClick={handleBrandClick}
                  className="font-heading font-bold text-2xl text-gradient cursor-pointer select-none"
                  title="Click me!"
                >
                  Rakha.
                </span>
                <img
                  src="/Coura - Yawn.png"
                  alt="Coura mascot yawning"
                  className="w-12 h-auto drop-shadow-sm select-none pointer-events-none opacity-75 group-hover/footer-logo:opacity-100 transition-opacity duration-300"
                  loading="lazy"
                  draggable={false}
                />
              </Link>
              <p className="text-sm text-muted-foreground max-w-xs text-center md:text-left leading-relaxed">
                {t("Footer Description")}
              </p>
              {/* Status badge */}
              <div
                className="flex items-center gap-2 rounded-full px-3 py-1.5"
                style={{
                  background: isDark ? "rgba(16, 185, 129, 0.16)" : "rgba(16, 185, 129, 0.1)",
                  border: "1px solid rgba(16, 185, 129, 0.28)",
                }}
              >
                <span
                  className="w-2 h-2 rounded-full flex-shrink-0 animate-pulse"
                  style={{ background: "#10b981" }}
                />
                <span
                  className="text-[11px] font-semibold"
                  style={{ color: isDark ? "#34d399" : "#047857" }}
                >
                  {t("Available for Work")}
                </span>
              </div>
            </div>

            {/* Quick Links */}
            <div className="flex flex-col items-center gap-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{t("Quick Links")}</p>
              <div className="flex flex-wrap justify-center gap-2">
                {quickLinks.map((link) => (
                  <Link
                    key={link.label}
                    to={link.to}
                    className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-all duration-200 border border-slate-200/70 dark:border-sky-400/15"
                  >
                    {t(link.label)}
                  </Link>
                ))}
                <Link
                  to="/bio"
                  className="rounded-full px-3.5 py-1.5 text-xs font-bold text-blue-600 dark:text-sky-400 hover:bg-blue-50 dark:hover:bg-sky-500/15 transition-all duration-200 border border-blue-200 dark:border-sky-400/25"
                >
                  Links Hub
                </Link>
              </div>
            </div>

            {/* Social */}
            <div className="flex flex-col items-center md:items-end gap-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{t("Connect")}</p>
              <div className="flex items-center gap-2">
                {socials.map((s, i) => (
                  <a key={i} href={s.href} target="_blank" rel="noopener noreferrer"
                    aria-label={s.label}
                    className="w-9 h-9 rounded-xl border flex items-center justify-center text-muted-foreground transition-all duration-300 hover:scale-110 bg-slate-50/70 dark:bg-slate-900/60"
                    style={{ borderColor: "hsl(var(--border))" }}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLElement).style.color = s.color;
                      (e.currentTarget as HTMLElement).style.borderColor = s.border;
                      (e.currentTarget as HTMLElement).style.background = s.bg;
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLElement).style.color = "";
                      (e.currentTarget as HTMLElement).style.borderColor = "hsl(var(--border))";
                      (e.currentTarget as HTMLElement).style.background = "";
                    }}>
                    {s.icon}
                  </a>
                ))}
              </div>
              {/* Resume link */}
              <a
                href={cvLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-sky-400 hover:underline transition-colors"
              >
                <ExternalLink size={12} /> {t("View Resume")}
              </a>
            </div>
          </div>

          {/* Bottom bar */}
          <div
            className="mt-8 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 relative"
            style={{ borderTop: "1px solid hsl(var(--border))" }}
          >
            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
              © {new Date().getFullYear()} Muhammad Rakha Syamputra.
            </p>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Back to top"
              className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-xs font-bold text-white shadow-sm hover:opacity-95 active:scale-95 transition-all"
              style={{
                background: "linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)",
              }}
            >
              <ArrowUp size={13} />
              <span>Top</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
