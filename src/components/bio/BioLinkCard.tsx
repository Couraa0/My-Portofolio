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
  Lock,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import type { BioLinkId, BioLinkItem } from "@/data/bioLinks";
import { TiltGlassCard } from "@/components/bio/TiltGlassCard";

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
  portfolio: <Globe size={22} strokeWidth={2} />,
  linkedin: <Linkedin size={20} strokeWidth={2} />,
  github: <Github size={20} strokeWidth={2} />,
  instagram: <Instagram size={20} strokeWidth={2} />,
  whatsapp: <WhatsAppIcon />,
  gmail: <Mail size={20} strokeWidth={2} />,
};

function Icon3DBadge({
  id,
  iconBg,
  accentHex,
  size = "md",
}: {
  id: BioLinkId;
  iconBg: string;
  accentHex: string;
  size?: "md" | "lg";
}) {
  const dim = size === "lg" ? "w-12 h-12 sm:w-14 sm:h-14" : "w-11 h-11";
  return (
    <div
      className={`relative ${dim} rounded-2xl text-white flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:-rotate-3`}
      style={{
        background: iconBg,
        transform: "translateZ(20px)",
        boxShadow: `0 12px 24px -6px ${accentHex}75, inset 0 -3px 0 rgba(0,0,0,0.22), inset 0 1.5px 1px rgba(255,255,255,0.55)`,
      }}
    >
      {/* Top glossy reflection */}
      <div
        className="pointer-events-none absolute inset-x-1 top-1 h-1/2 rounded-t-xl"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0) 100%)",
        }}
      />
      <span className="relative z-10 drop-shadow-sm">{ICON_MAP[id]}</span>
    </div>
  );
}

interface FeaturedPortfolioCardProps {
  item: BioLinkItem;
  onHover: (item: BioLinkItem | null) => void;
  visited?: boolean;
  onVisit?: (id: BioLinkId) => void;
}

export function FeaturedPortfolioCard({
  item,
  onHover,
  visited = false,
  onVisit,
}: FeaturedPortfolioCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.15 }}
    >
      <TiltGlassCard
        maxTilt={4.5}
        glowColor="rgba(56, 189, 248, 0.34)"
        className="rounded-3xl"
      >
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onVisit?.(item.id)}
          onMouseEnter={() => onHover(item)}
          onMouseLeave={() => onHover(null)}
          onFocus={() => onHover(item)}
          onBlur={() => onHover(null)}
          className="group relative block rounded-3xl overflow-hidden bg-white/80 dark:bg-slate-900/75 backdrop-blur-2xl border border-white/85 dark:border-sky-400/25 shadow-[0_20px_50px_-14px_rgba(12,74,110,0.28)] hover:border-white transition-all duration-300 cursor-pointer"
          style={{
            boxShadow:
              "0 20px 50px -14px rgba(12, 74, 110, 0.28), inset 0 1px 0 rgba(255,255,255,0.85)",
          }}
        >
          {/* Mini Glass Browser Header Bar */}
          <div className="relative z-10 flex items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-900/[0.06] dark:border-white/10 bg-white/45 dark:bg-slate-950/45">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "#fb7185" }} />
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "#fbbf24" }} />
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "#34d399" }} />
            </div>

            <div className="flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-sky-400/20 text-[10px] font-mono text-slate-600 dark:text-sky-300">
              <Lock size={9} className="text-blue-600 dark:text-sky-400" />
              <span>https://{item.handle}</span>
            </div>

            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider shadow-sm"
              style={{
                background: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 60%, #4338ca 100%)",
                color: "#ffffff",
              }}
            >
              <Sparkles size={8} />
              {item.badge}
            </span>
          </div>

          {/* Browser Body */}
          <div className="relative z-10 p-4 sm:p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
              <Icon3DBadge
                id={item.id}
                iconBg={item.iconBg}
                accentHex={item.accentHex}
                size="lg"
              />

              <div className="min-w-0 text-left">
                <div className="flex items-center gap-2">
                  <h2 className="font-heading font-extrabold text-base sm:text-lg text-foreground leading-tight group-hover:text-blue-700 dark:group-hover:text-sky-400 transition-colors">
                    {item.title}
                  </h2>
                  {visited && (
                    <span className="text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded-full bg-blue-500/10 text-blue-700 dark:text-sky-300">
                      Visited ✓
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                  {item.subtitle}
                </p>
              </div>
            </div>

            <div className="shrink-0 flex items-center gap-2">
              <motion.img
                src="/Coura - Idea.png"
                alt="Coura presenting portfolio"
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
                className="w-12 h-12 sm:w-14 sm:h-14 object-contain drop-shadow-md group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-300 select-none pointer-events-none"
                draggable={false}
              />
              <div className="w-9 h-9 rounded-xl border border-slate-200/80 dark:border-sky-400/25 bg-white/80 dark:bg-slate-950/70 flex items-center justify-center text-slate-600 dark:text-slate-300 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-all duration-300 shadow-sm">
                <ArrowUpRight size={18} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </div>
          </div>
        </a>
      </TiltGlassCard>
    </motion.div>
  );
}

interface BioLinkCardProps {
  item: BioLinkItem;
  index: number;
  onHover: (item: BioLinkItem | null) => void;
  fullWidth?: boolean;
  copyValue?: string;
  visited?: boolean;
  onVisit?: (id: BioLinkId) => void;
}

export function BioLinkCard({
  item,
  index,
  onHover,
  fullWidth = false,
  copyValue,
  visited = false,
  onVisit,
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
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.12 + index * 0.06 }}
      className={fullWidth ? "col-span-1 sm:col-span-2" : "col-span-1"}
    >
      <TiltGlassCard
        maxTilt={fullWidth ? 3.5 : 6}
        glowColor={`${item.accentHex}38`}
        className="rounded-2xl h-full"
      >
        <a
          href={item.url}
          target={item.url.startsWith("mailto:") ? undefined : "_blank"}
          rel={item.url.startsWith("mailto:") ? undefined : "noopener noreferrer"}
          onClick={() => onVisit?.(item.id)}
          onMouseEnter={() => onHover(item)}
          onMouseLeave={() => onHover(null)}
          onFocus={() => onHover(item)}
          onBlur={() => onHover(null)}
          className="group relative h-full overflow-hidden rounded-2xl bg-white/80 dark:bg-slate-900/75 backdrop-blur-2xl border border-white/85 dark:border-sky-400/20 hover:border-white p-4 cursor-pointer flex flex-col justify-between transition-all duration-300"
          style={{
            boxShadow:
              "0 14px 32px -12px rgba(12, 74, 110, 0.24), inset 0 1px 0 rgba(255,255,255,0.85)",
          }}
        >
          {/* Platform-specific subtle background texture */}
          {item.id === "github" && (
            <div
              className="pointer-events-none absolute right-3 bottom-3 grid grid-cols-4 gap-1 opacity-20 group-hover:opacity-40 transition-opacity"
              aria-hidden="true"
            >
              {[0.3, 0.8, 0.5, 1, 0.6, 0.2, 0.9, 0.4].map((op, i) => (
                <span
                  key={i}
                  className="w-2 h-2 rounded-[2px]"
                  style={{ backgroundColor: "#6366f1", opacity: op }}
                />
              ))}
            </div>
          )}

          {item.id === "gmail" && (
            <div
              className="pointer-events-none absolute top-0 left-0 right-0 h-[3px] opacity-60"
              style={{
                background:
                  "repeating-linear-gradient(135deg, #2563eb 0 10px, transparent 10px 16px, #0ea5e9 16px 26px, transparent 26px 32px)",
              }}
            />
          )}

          {/* Subtle bottom colored accent bar on hover */}
          <div
            className="absolute bottom-0 left-5 right-5 h-[2.5px] rounded-t-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
            style={{ background: item.iconBg }}
          />

          {/* Top Row: 3D Icon + Title + Actions */}
          <div className="relative z-10 flex items-start justify-between gap-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <Icon3DBadge
                id={item.id}
                iconBg={item.iconBg}
                accentHex={item.accentHex}
              />

              <div className="min-w-0 text-left">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="font-heading font-bold text-sm sm:text-[15px] text-foreground truncate">
                    {item.title}
                  </h3>
                  {item.id === "whatsapp" ? (
                    <span
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-semibold shrink-0"
                      style={{
                        backgroundColor: "rgba(16, 185, 129, 0.14)",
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
                  ) : (
                    item.badge && (
                      <span
                        className="hidden xs:inline-flex text-[8px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md"
                        style={{
                          backgroundColor: `${item.accentHex}15`,
                          color: item.accentHex,
                        }}
                      >
                        {item.badge}
                      </span>
                    )
                  )}
                </div>
                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate mt-0.5">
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
                  className="h-8 px-2.5 rounded-xl border border-slate-200/80 dark:border-sky-400/20 bg-white/80 dark:bg-slate-950/70 hover:bg-white text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-foreground inline-flex items-center gap-1 transition-all active:scale-95 shadow-sm"
                >
                  {copied ? (
                    <>
                      <Check size={12} style={{ color: "#10b981" }} />
                      <span style={{ color: "#059669" }}>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={12} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              )}

              {/* Mini 3D mascot pop + Arrow */}
              <div className="relative w-8 h-8 rounded-xl border border-slate-200/80 dark:border-sky-400/20 bg-white/80 dark:bg-slate-950/70 flex items-center justify-center text-slate-500 dark:text-slate-300 group-hover:text-white transition-all duration-300 overflow-visible shadow-sm"
                style={{}}
              >
                <div
                  className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: item.iconBg }}
                />
                <ArrowUpRight
                  size={15}
                  className="relative z-10 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                />
              </div>
            </div>
          </div>

          {/* Bottom Row: Subtitle + Mini Mascot Sticker on Hover */}
          <div className="relative z-10 mt-3 flex items-end justify-between gap-2">
            <p className="text-xs text-slate-600 dark:text-slate-300 text-left leading-relaxed">
              {item.subtitle}
              {visited && (
                <span className="ml-1.5 text-[10px] font-mono text-blue-600 dark:text-sky-400 font-semibold">
                  · Visited ✓
                </span>
              )}
            </p>

            <img
              src={item.mascot.image}
              alt={item.mascot.alt}
              className="w-8 h-8 object-contain opacity-0 scale-75 translate-y-2 group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0 transition-all duration-300 shrink-0 pointer-events-none select-none drop-shadow-md"
              draggable={false}
            />
          </div>
        </a>
      </TiltGlassCard>
    </motion.div>
  );
}
