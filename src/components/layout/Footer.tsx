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
  { href: "https://www.linkedin.com/in/rakha05/", icon: <Linkedin size={15} />, label: "LinkedIn" },
  { href: "https://wa.me/6287871310560", icon: <MessageCircle size={15} />, label: "WhatsApp" },
  { href: "https://www.instagram.com/couraa0", icon: <Instagram size={15} />, label: "Instagram" },
  { href: "mailto:muhammadrakhasyamputra@gmail.com", icon: <Mail size={15} />, label: "Email" },
  { href: "https://github.com/Couraa0", icon: <Github size={15} />, label: "GitHub" },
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
    <footer className="relative bg-background pt-4 pb-24 lg:pb-8 px-4 sm:px-6 overflow-hidden">
      <div className="container mx-auto max-w-6xl px-0">
        <div className="studio-bento-card p-5 sm:p-7">
          {/* Compact Top CTA Strip */}
          <div className="studio-subcard p-4 sm:p-5 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-3.5">
            <div className="space-y-1 text-left">
              <div className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/25">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10.5px] font-bold text-emerald-700 dark:text-emerald-400">
                  {t("Available for Work")}
                </span>
              </div>
              <h3 className="font-heading text-sm sm:text-base font-extrabold text-foreground leading-snug m-0">
                {isID
                  ? "Siap berkolaborasi membangun produk digital berikutnya?"
                  : "Ready to collaborate on your next digital product?"}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link
                to="/contact"
                className="studio-btn-obsidian px-4 py-2 text-xs"
              >
                <span>{t("Contact Me")}</span>
                <ArrowUpRight size={13} />
              </Link>
              <a
                href={cvLink}
                target="_blank"
                rel="noopener noreferrer"
                className="studio-btn-accent px-4 py-2 text-xs"
              >
                <ExternalLink size={13} />
                <span>{t("View Resume")}</span>
              </a>
              <Link
                to="/bio"
                className="studio-btn-secondary bg-card px-3.5 py-2 text-xs"
              >
                <Link2 size={13} />
                <span>Bio Hub</span>
              </Link>
            </div>
          </div>

          {/* 3-Column Balanced Directory */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-5 flex flex-col items-start gap-2.5 text-left">
              <div className="flex items-center gap-2 group/footer-logo">
                <span
                  onClick={handleBrandClick}
                  className="font-heading font-extrabold text-lg text-foreground cursor-pointer select-none"
                  title="Click me!"
                >
                  Rakha<span style={{ color: "var(--p-accent)" }}>.</span>
                </span>
                <img
                  src="/Coura - Yawn.webp"
                  alt="Coura mascot yawning"
                  className="w-8 h-auto drop-shadow-2xs select-none pointer-events-none opacity-85 group-hover/footer-logo:opacity-100 transition-opacity"
                  loading="lazy"
                  draggable={false}
                />
              </div>
              <p className="text-xs text-muted-foreground max-w-sm leading-relaxed m-0">
                {t("Footer Description")}
              </p>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
                <MapPin size={12} style={{ color: "var(--p-accent)" }} />
                <span>Bekasi, Indonesia</span>
              </span>
            </div>

            <div className="md:col-span-4 flex flex-col items-start gap-2.5">
              <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-muted-foreground m-0">
                {t("Quick Links")}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {quickLinks.map((link) => (
                  <Link
                    key={link.label}
                    to={link.to}
                    className="rounded-full px-3 py-1 text-[11.5px] font-semibold bg-secondary text-muted-foreground hover:bg-[var(--p-obsidian)] hover:text-[var(--p-obsidian-on)] border border-border transition-colors duration-200"
                  >
                    {t(link.label)}
                  </Link>
                ))}
              </div>
            </div>

            <div className="md:col-span-3 flex flex-col items-start md:items-end gap-2.5">
              <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-muted-foreground m-0">
                {t("Connect")}
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target={s.href.startsWith("mailto:") ? undefined : "_blank"}
                    rel={s.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                    aria-label={s.label}
                    title={s.label}
                    className="w-9 h-9 rounded-full bg-secondary border border-border flex items-center justify-center text-muted-foreground hover:bg-[var(--p-obsidian)] hover:text-[var(--p-obsidian-on)] hover:border-transparent transition-all duration-200"
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-muted-foreground">
            <p className="font-medium m-0">
              © {new Date().getFullYear()} Muhammad Rakha Syamputra. All rights reserved.
            </p>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-secondary border border-border text-[10.5px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "var(--p-accent)" }} />
              <span>Portfolio Studio</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
