import { useState } from "react";
import {
  Github,
  Linkedin,
  Mail,
  ArrowUpRight,
  Instagram,
  MessageCircle,
  ExternalLink,
  Link2,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useCVLink } from "@/hooks/useCVLink";

const socials = [
  { href: "https://www.linkedin.com/in/rakha05/", icon: <Linkedin size={16} />, label: "LinkedIn" },
  { href: "https://wa.me/6287871310560", icon: <MessageCircle size={16} />, label: "WhatsApp" },
  { href: "https://www.instagram.com/couraa0", icon: <Instagram size={16} />, label: "Instagram" },
  { href: "mailto:muhammadrakhasyamputra@gmail.com", icon: <Mail size={16} />, label: "Email" },
  { href: "https://github.com/Couraa0", icon: <Github size={16} />, label: "GitHub" },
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
  const { t, i18n } = useTranslation();
  const isID = i18n.language?.startsWith("id");
  const { cvLink } = useCVLink();
  const [clicks, setClicks] = useState(0);

  const handleBrandClick = () => {
    const newClicks = clicks + 1;
    setClicks(newClicks);
    if (newClicks === 5) {
      toast.success("🎉 You found the Easter Egg!", {
        description: "Thanks for checking out my portfolio closely!",
        style: {
          background: "#18181b",
          color: "#ffffff",
          border: "1px solid rgba(255,255,255,0.12)",
        },
        descriptionClassName: "text-zinc-300 opacity-100 font-medium",
      });
      setClicks(0);
    }
  };

  return (
    <footer className="relative bg-background pt-6 pb-24 lg:pb-10 px-4 sm:px-6 overflow-hidden">
      <div className="container mx-auto max-w-6xl px-0">
        {/* Executive Studio Bento Footer Card */}
        <div className="studio-bento-card p-6 sm:p-9 lg:p-10">
          {/* Top Collaboration CTA Sub-Bento Strip */}
          <div className="studio-subcard p-5 sm:p-6 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 text-left">
              <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 bg-emerald-500/10 border border-emerald-500/25">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                  {t("Available for Work")}
                </span>
              </div>
              <h3 className="font-heading text-lg sm:text-xl font-extrabold text-foreground leading-snug">
                {isID
                  ? "Siap membangun atau memimpin produk digital berikutnya?"
                  : "Ready to build or lead your next digital product?"}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                to="/contact"
                className="studio-btn-obsidian px-5 py-2.5 text-xs sm:text-sm"
              >
                <span>{t("Contact Me")}</span>
                <ArrowUpRight size={15} />
              </Link>
              <a
                href={cvLink}
                target="_blank"
                rel="noopener noreferrer"
                className="studio-btn-accent px-4 py-2.5 text-xs sm:text-sm"
              >
                <ExternalLink size={14} />
                <span>{t("View Resume")}</span>
              </a>
              <Link
                to="/bio"
                className="studio-btn-secondary bg-card px-4 py-2.5 text-xs sm:text-sm"
              >
                <Link2 size={14} />
                <span>Bio Hub</span>
              </Link>
            </div>
          </div>

          {/* 3-Column Studio Directory */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            {/* Brand / About */}
            <div className="md:col-span-5 flex flex-col items-start gap-3.5 text-left">
              <div className="flex items-center gap-2.5 group/footer-logo">
                <span
                  onClick={handleBrandClick}
                  className="font-heading font-extrabold text-2xl text-foreground cursor-pointer select-none"
                  title="Click me!"
                >
                  Rakha<span style={{ color: "var(--p-accent)" }}>.</span>
                </span>
                <img
                  src="/Coura - Yawn.webp"
                  alt="Coura mascot yawning"
                  className="w-11 h-auto drop-shadow-xs select-none pointer-events-none opacity-80 group-hover/footer-logo:opacity-100 transition-opacity duration-300"
                  loading="lazy"
                  draggable={false}
                />
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground max-w-sm leading-relaxed">
                {t("Footer Description")}
              </p>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                <MapPin size={13} style={{ color: "var(--p-accent)" }} />
                <span>Bekasi, Indonesia</span>
              </span>
            </div>

            {/* Quick Links */}
            <div className="md:col-span-4 flex flex-col items-start gap-3">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                {t("Quick Links")}
              </p>
              <div className="flex flex-wrap gap-2">
                {quickLinks.map((link) => (
                  <Link
                    key={link.label}
                    to={link.to}
                    className="rounded-full px-3.5 py-1.5 text-xs font-bold bg-secondary text-muted-foreground hover:bg-[var(--p-obsidian)] hover:text-[var(--p-obsidian-on)] border border-border transition-colors duration-200"
                  >
                    {t(link.label)}
                  </Link>
                ))}
              </div>
            </div>

            {/* Social Connect */}
            <div className="md:col-span-3 flex flex-col items-start md:items-end gap-3">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                {t("Connect")}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target={s.href.startsWith("mailto:") ? undefined : "_blank"}
                    rel={s.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                    aria-label={s.label}
                    title={s.label}
                    className="w-10 h-10 rounded-full bg-secondary border border-border flex items-center justify-center text-muted-foreground hover:bg-[var(--p-obsidian)] hover:text-[var(--p-obsidian-on)] hover:border-transparent transition-all duration-200 hover:-translate-y-0.5"
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-8 pt-5 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
            <p className="font-medium">
              © {new Date().getFullYear()} Muhammad Rakha Syamputra. All rights reserved.
            </p>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary border border-border text-[11px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "var(--p-accent)" }} />
              <span>Executive Studio Edition</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
