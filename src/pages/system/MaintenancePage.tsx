import { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Link, useInRouterContext } from "react-router-dom";
import {
  Wrench,
  RefreshCw,
  Clock,
  Sparkles,
  Linkedin,
  Github,
  Instagram,
  Mail,
  MessageCircle,
  ExternalLink,
  ShieldCheck,
  Activity,
} from "lucide-react";
import {
  ADMIN_PATH,
  DEFAULT_MAINTENANCE_SETTINGS,
  type MaintenanceSettings,
} from "@/lib/supabase";
import { BIO_PROFILE } from "@/data/bioLinks";
import { SystemStudioHeader } from "@/components/common/SystemStudioHeader";

interface MaintenancePageProps {
  settings?: MaintenanceSettings;
  onRefresh?: () => Promise<void> | void;
  isPreview?: boolean;
  onClosePreview?: () => void;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getTimeRemaining(targetIso?: string | null): TimeRemaining | null {
  if (!targetIso) return null;
  const targetMs = new Date(targetIso).getTime();
  if (Number.isNaN(targetMs)) return null;
  const diff = targetMs - Date.now();
  if (diff <= 0) return null;

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

const CONTACT_CHANNELS = [
  {
    label: "Bio Hub",
    href: "/bio",
    internal: true,
    icon: Sparkles,
    accent: "var(--p-accent)",
  },
  {
    label: "WhatsApp",
    href: BIO_PROFILE.whatsappUrl,
    internal: false,
    icon: MessageCircle,
    accent: "#10b981",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/rakha05/",
    internal: false,
    icon: Linkedin,
    accent: "#0A66C2",
  },
  {
    label: "GitHub",
    href: "https://github.com/Couraa0",
    internal: false,
    icon: Github,
    accent: "#141417",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/couraa0",
    internal: false,
    icon: Instagram,
    accent: "#e11d48",
  },
  {
    label: "Gmail",
    href: `mailto:${BIO_PROFILE.email}`,
    internal: false,
    icon: Mail,
    accent: "#0284c7",
  },
];

export default function MaintenancePage({
  settings = DEFAULT_MAINTENANCE_SETTINGS,
  onRefresh,
  isPreview = false,
  onClosePreview,
}: MaintenancePageProps) {
  const inRouter = useInRouterContext();
  const [checking, setChecking] = useState(false);
  const [countdown, setCountdown] = useState<TimeRemaining | null>(() =>
    getTimeRemaining(settings.estimated_end)
  );

  useEffect(() => {
    setCountdown(getTimeRemaining(settings.estimated_end));
    if (!settings.estimated_end) return;

    const timer = setInterval(() => {
      setCountdown(getTimeRemaining(settings.estimated_end));
    }, 1000);

    return () => clearInterval(timer);
  }, [settings.estimated_end]);

  const formattedTargetDate = useMemo(() => {
    if (!settings.estimated_end) return null;
    const date = new Date(settings.estimated_end);
    if (Number.isNaN(date.getTime())) return null;
    return date.toLocaleString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }, [settings.estimated_end]);

  const handleCheckStatus = async () => {
    setChecking(true);
    try {
      if (onRefresh) {
        await onRefresh();
      } else {
        window.location.reload();
      }
    } finally {
      setTimeout(() => setChecking(false), 500);
    }
  };

  const previewControl = isPreview ? (
    onClosePreview ? (
      <button
        type="button"
        onClick={onClosePreview}
        className="studio-btn-obsidian px-3 sm:px-3.5 py-1.5 text-[11px] cursor-pointer"
      >
        <span>Close Preview</span>
      </button>
    ) : inRouter ? (
      <Link
        to={`/${ADMIN_PATH}/maintenance`}
        className="studio-btn-obsidian px-3 sm:px-3.5 py-1.5 text-[11px]"
      >
        <span>Back to Admin</span>
      </Link>
    ) : (
      <a
        href={`/${ADMIN_PATH}/maintenance`}
        className="studio-btn-obsidian px-3 sm:px-3.5 py-1.5 text-[11px]"
      >
        <span>Back to Admin</span>
      </a>
    )
  ) : null;

  return (
    <>
      <Helmet>
        <title>Rakha | Maintenance</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="relative studio-page-ambient min-h-screen flex flex-col justify-between overflow-x-hidden bg-background text-foreground">
        <SystemStudioHeader
          statusLabel="Scheduled Maintenance"
          statusTone="warning"
          rightSlot={previewControl}
        />

        <main className="relative z-10 flex-1 flex items-center justify-center px-3.5 sm:px-6 pt-[78px] sm:pt-24 pb-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 items-stretch"
          >
            {/* LEFT BENTO CARD: Mascot Pedestal & Live System Telemetry */}
            <section className="lg:col-span-5 studio-bento-card p-4 sm:p-6 flex flex-col justify-between gap-4 text-center relative overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "radial-gradient(circle at 16% 14%, var(--p-accent-tint) 0%, transparent 48%)",
                }}
              />

              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold studio-badge-accent">
                  <Wrench size={11.5} />
                  <span>Maintenance</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold bg-amber-500/10 border border-amber-500/25 text-amber-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  <span>Upgrading</span>
                </span>
              </div>

              <div className="relative z-10 my-auto py-2 flex flex-col items-center">
                <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-[24px] bg-secondary/85 border border-border flex items-center justify-center shadow-2xs">
                  <img
                    src="/Coura - Hmm.webp"
                    alt="Coura mascot working on maintenance"
                    className="w-24 h-24 sm:w-32 sm:h-32 object-contain drop-shadow-sm select-none"
                    draggable={false}
                  />
                </div>
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold bg-secondary border border-border text-muted-foreground">
                  <Sparkles size={11} style={{ color: "var(--p-accent)" }} className="shrink-0" />
                  <span>Coura: &ldquo;Sedang memoles pembaruan!&rdquo;</span>
                </div>
              </div>

              {/* Finexy-Style Dual Telemetry Tiles */}
              <div className="relative z-10 grid grid-cols-2 gap-2 text-left">
                <div className="studio-accent-card rounded-[16px] p-2.5 sm:p-3 space-y-0.5">
                  <div className="flex items-center justify-between opacity-90">
                    <span className="text-[10px] font-semibold">Deploy Pipeline</span>
                    <Activity size={12} />
                  </div>
                  <p className="font-heading text-xs sm:text-sm font-extrabold leading-snug m-0">
                    Active Sync
                  </p>
                </div>

                <div className="studio-subcard rounded-[16px] p-2.5 sm:p-3 space-y-0.5">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span className="text-[10px] font-semibold">Data Layer</span>
                    <ShieldCheck size={12} className="text-emerald-600" />
                  </div>
                  <p className="font-heading text-xs sm:text-sm font-extrabold text-foreground leading-snug m-0">
                    Aman &amp; Utuh
                  </p>
                </div>
              </div>
            </section>

            {/* RIGHT BENTO CARD: Announcement, Countdown & Direct Channels */}
            <section className="lg:col-span-7 studio-bento-card p-5 sm:p-7 flex flex-col justify-between gap-4 text-left relative overflow-hidden">
              <div className="space-y-3.5">
                <div className="space-y-2">
                  <h1 className="font-heading text-lg sm:text-2xl font-extrabold tracking-tight text-foreground leading-snug m-0">
                    {settings.title || DEFAULT_MAINTENANCE_SETTINGS.title}
                  </h1>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-line m-0">
                    {settings.message || DEFAULT_MAINTENANCE_SETTINGS.message}
                  </p>
                </div>

                {countdown ? (
                  <div className="studio-subcard p-3 sm:p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap text-[10.5px] sm:text-[11px] font-bold text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock size={12} style={{ color: "var(--p-accent)" }} />
                        <span>Estimasi Selesai</span>
                      </span>
                      {formattedTargetDate && (
                        <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-card border border-border text-foreground">
                          {formattedTargetDate}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
                      {[
                        { label: "Days", value: countdown.days, highlight: false },
                        { label: "Hours", value: countdown.hours, highlight: false },
                        { label: "Mins", value: countdown.minutes, highlight: false },
                        { label: "Secs", value: countdown.seconds, highlight: true },
                      ].map((unit) => (
                        <div
                          key={unit.label}
                          className={`rounded-[14px] sm:rounded-[16px] py-2 sm:py-2.5 px-2 text-center ${
                            unit.highlight
                              ? "studio-accent-card"
                              : "bg-card border border-border shadow-2xs"
                          }`}
                        >
                          <p className="font-heading font-extrabold text-base sm:text-xl tabular-nums leading-none m-0">
                            {String(unit.value).padStart(2, "0")}
                          </p>
                          <p
                            className={`text-[9px] font-bold uppercase tracking-wider mt-1 m-0 ${
                              unit.highlight ? "opacity-90" : "text-muted-foreground"
                            }`}
                          >
                            {unit.label}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="studio-subcard px-3.5 py-3 flex items-center justify-between gap-3 text-xs">
                    <span className="inline-flex items-center gap-2 font-bold text-foreground">
                      <Clock size={13.5} style={{ color: "var(--p-accent)" }} />
                      <span>Pemeliharaan terjadwal sedang berlangsung</span>
                    </span>
                    <span className="font-mono text-[10.5px] font-semibold text-muted-foreground shrink-0">
                       Segera kembali
                    </span>
                  </div>
                )}

                {/* Primary Capsule Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={handleCheckStatus}
                    disabled={checking}
                    className="studio-btn-obsidian px-4 sm:px-5 py-2.5 text-xs disabled:opacity-70 cursor-pointer"
                  >
                    <RefreshCw size={14} className={checking ? "animate-spin" : ""} />
                    <span>{checking ? "Checking..." : "Refresh Status"}</span>
                  </button>

                  {settings.show_contact_links !== false &&
                    !settings.apply_to_bio &&
                    (inRouter ? (
                      <Link
                        to="/bio"
                        className="studio-btn-accent px-4 sm:px-5 py-2.5 text-xs"
                      >
                        <span>Open Bio Hub</span>
                        <ExternalLink size={13} />
                      </Link>
                    ) : (
                      <a
                        href="/bio"
                        className="studio-btn-accent px-4 sm:px-5 py-2.5 text-xs"
                      >
                        <span>Open Bio Hub</span>
                        <ExternalLink size={13} />
                      </a>
                    ))}
                </div>
              </div>

              <div className="space-y-3 pt-3.5 border-t border-border">
                {settings.show_contact_links !== false && (
                  <div>
                    <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-muted-foreground mb-2 m-0">
                      Hubungi Rakha Langsung
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {CONTACT_CHANNELS.filter(
                        (c) => !(c.internal && settings.apply_to_bio)
                      ).map((channel) => {
                        const Icon = channel.icon;
                        const pillClass =
                          "inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full border border-border bg-secondary hover:bg-card hover:border-foreground/20 text-[11px] sm:text-xs font-bold text-foreground transition-colors";
                        if (channel.internal && inRouter) {
                          return (
                            <Link
                              key={channel.label}
                              to={channel.href}
                              className={pillClass}
                            >
                              <Icon size={11.5} style={{ color: channel.accent }} />
                              <span>{channel.label}</span>
                            </Link>
                          );
                        }
                        return (
                          <a
                            key={channel.label}
                            href={channel.href}
                            target={
                              channel.internal || channel.href.startsWith("mailto:")
                                ? undefined
                                : "_blank"
                            }
                            rel={
                              channel.internal || channel.href.startsWith("mailto:")
                                ? undefined
                                : "noopener noreferrer"
                            }
                            className={pillClass}
                          >
                            <Icon size={11.5} style={{ color: channel.accent }} />
                            <span>{channel.label}</span>
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground pt-1">
                  <span>
                    <strong className="text-foreground">Rakha.</strong> · ©{" "}
                    {new Date().getFullYear()} {BIO_PROFILE.name}
                  </span>
                  <span className="font-mono text-[10px]">Portfolio Studio</span>
                </div>
              </div>
            </section>
          </motion.div>
        </main>
      </div>
    </>
  );
}
