import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Copy,
  Check,
  Globe,
  Linkedin,
  Github,
  Instagram,
  Mail,
  Sparkles,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import type { BioLinkId, BioLinkItem } from "@/data/bioLinks";

function WhatsAppIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
      <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
    </svg>
  );
}

const ICON_MAP: Record<BioLinkId, ReactNode> = {
  portfolio: <Globe size={20} strokeWidth={2} />,
  linkedin: <Linkedin size={20} strokeWidth={2} />,
  github: <Github size={20} strokeWidth={2} />,
  instagram: <Instagram size={20} strokeWidth={2} />,
  whatsapp: <WhatsAppIcon />,
  gmail: <Mail size={20} strokeWidth={2} />,
};

interface FeaturedPortfolioCardProps {
  item: BioLinkItem;
  onHover: (item: BioLinkItem | null) => void;
}

export function FeaturedPortfolioCard({ item, onHover }: FeaturedPortfolioCardProps) {
  return (
    <motion.a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.15 }}
      whileHover={{ y: -3, scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      onMouseEnter={() => onHover(item)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(item)}
      onBlur={() => onHover(null)}
      className="group relative block rounded-3xl gradient-border-spin p-[1.5px] shadow-[0_16px_40px_-14px_rgba(37,99,235,0.24)] cursor-pointer"
    >
      <div className="relative rounded-[calc(1.5rem-1.5px)] p-4 sm:p-5 overflow-hidden bg-white/95 dark:bg-slate-900/90 backdrop-blur-2xl">
        {/* Ambient corner glow */}
        <div
          className="absolute -right-12 -top-12 w-44 h-44 rounded-full opacity-20 blur-3xl group-hover:opacity-35 transition-opacity duration-500 pointer-events-none"
          style={{ background: "radial-gradient(circle, hsl(215 100% 55%), hsl(196 100% 47%), transparent 70%)" }}
        />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
            <div
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-blue-500/30 group-hover:scale-105 group-hover:-rotate-3 transition-all duration-300"
              style={{ background: item.iconBg }}
            >
              <Globe size={24} />
            </div>

            <div className="min-w-0 text-left">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider shadow-sm"
                  style={{
                    background: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 60%, #4338ca 100%)",
                    color: "#ffffff",
                  }}
                >
                  <Sparkles size={9} />
                  {item.badge}
                </span>
                <span className="text-[11px] font-mono font-medium text-blue-600 dark:text-sky-400">
                  {item.handle}
                </span>
              </div>
              <h2 className="font-heading font-extrabold text-base sm:text-lg text-foreground leading-tight group-hover:text-blue-600 dark:group-hover:text-sky-400 transition-colors">
                {item.title}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">
                {item.subtitle}
              </p>
            </div>
          </div>

          <div className="shrink-0 flex items-center gap-2">
            <img
              src="/Coura - Idea.png"
              alt="Coura idea"
              className="hidden sm:block w-11 h-11 object-contain opacity-85 group-hover:scale-110 group-hover:-rotate-6 transition-all duration-300 select-none pointer-events-none"
              draggable={false}
            />
            <div className="w-9 h-9 rounded-xl border border-border bg-background/80 flex items-center justify-center text-muted-foreground group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-all duration-300">
              <ArrowUpRight size={18} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </div>
        </div>
      </div>
    </motion.a>
  );
}

interface BioLinkCardProps {
  item: BioLinkItem;
  index: number;
  onHover: (item: BioLinkItem | null) => void;
  fullWidth?: boolean;
  copyValue?: string;
}

export function BioLinkCard({
  item,
  index,
  onHover,
  fullWidth = false,
  copyValue,
}: BioLinkCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!copyValue) return;
    try {
      await navigator.clipboard.writeText(copyValue);
      setCopied(true);
      toast.success(`${copyValue} berhasil disalin!`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Gagal menyalin ke clipboard.");
    }
  };

  return (
    <motion.a
      href={item.url}
      target={item.url.startsWith("mailto:") ? undefined : "_blank"}
      rel={item.url.startsWith("mailto:") ? undefined : "noopener noreferrer"}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.2 + index * 0.06 }}
      whileHover={{ y: -4, scale: 1.01 }}
      whileTap={{ scale: 0.985 }}
      onMouseEnter={() => onHover(item)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(item)}
      onBlur={() => onHover(null)}
      className={`group relative overflow-hidden rounded-2xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-2xl border border-white/90 dark:border-sky-400/20 hover:border-blue-400/70 dark:hover:border-sky-400/50 p-4 cursor-pointer flex flex-col justify-between shadow-[0_12px_30px_-12px_rgba(30,64,175,0.16)] hover:shadow-[0_18px_36px_-12px_rgba(30,64,175,0.24)] transition-all duration-300 ${
        fullWidth ? "col-span-1 sm:col-span-2" : "col-span-1"
      }`}
    >
      {/* Subtle hover corner radial accent & bottom highlight bar */}
      <div
        className="absolute -right-8 -top-8 w-28 h-28 rounded-full opacity-0 group-hover:opacity-25 blur-2xl transition-opacity duration-300 pointer-events-none"
        style={{ background: item.accentHex }}
      />
      <div
        className="absolute bottom-0 left-6 right-6 h-[2px] rounded-t-full opacity-0 group-hover:opacity-90 transition-opacity duration-300 pointer-events-none"
        style={{ background: item.iconBg }}
      />

      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-xl text-white flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 group-hover:-rotate-3 transition-all duration-300"
            style={{
              background: item.iconBg,
              boxShadow: `0 8px 20px -4px ${item.accentHex}55`,
            }}
          >
            {ICON_MAP[item.id]}
          </div>

          <div className="min-w-0 text-left">
            <div className="flex items-center gap-2">
              <h3 className="font-heading font-bold text-sm sm:text-[15px] text-foreground truncate">
                {item.title}
              </h3>
              {item.id === "whatsapp" && (
                <span
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-semibold shrink-0"
                  style={{
                    backgroundColor: "rgba(16, 185, 129, 0.12)",
                    color: "#059669",
                    border: "1px solid rgba(16, 185, 129, 0.3)",
                  }}
                >
                  <span
                    className="relative inline-flex items-center justify-center shrink-0"
                    style={{ width: 8, height: 8 }}
                  >
                    <span
                      className="absolute inset-0 rounded-full animate-ping"
                      style={{ backgroundColor: "rgba(16, 185, 129, 0.55)" }}
                    />
                    <svg
                      width="6"
                      height="6"
                      viewBox="0 0 6 6"
                      className="relative block"
                      aria-hidden="true"
                    >
                      <circle cx="3" cy="3" r="3" fill="#10b981" />
                    </svg>
                  </span>
                  Online
                </span>
              )}
            </div>
            <p className="text-[11px] font-mono text-muted-foreground truncate mt-0.5">
              {item.handle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {copyValue && (
            <button
              type="button"
              onClick={handleCopy}
              title={`Copy ${copyValue}`}
              aria-label={`Copy ${copyValue}`}
              className="h-8 px-2.5 rounded-lg border border-border bg-background/80 hover:bg-muted text-[11px] font-semibold text-muted-foreground hover:text-foreground inline-flex items-center gap-1 transition-all active:scale-95"
            >
              {copied ? (
                <>
                  <Check size={12} style={{ color: "#10b981" }} />
                  <span style={{ color: "#10b981" }}>Copied</span>
                </>
              ) : (
                <>
                  <Copy size={12} />
                  <span>Copy</span>
                </>
              )}
            </button>
          )}
          <div className="w-8 h-8 rounded-lg border border-border/70 bg-background/60 flex items-center justify-center text-muted-foreground group-hover:text-foreground group-hover:border-border transition-colors">
            <ArrowUpRight size={15} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>
      </div>

      <p className="relative z-10 text-xs text-muted-foreground mt-3 text-left leading-relaxed">
        {item.subtitle}
      </p>
    </motion.a>
  );
}
