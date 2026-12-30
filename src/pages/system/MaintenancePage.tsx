import { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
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
  Sun,
  Moon,
} from "lucide-react";
import {
  ADMIN_PATH,
  DEFAULT_MAINTENANCE_SETTINGS,
  type MaintenanceSettings,
} from "@/lib/supabase";
import { BIO_PROFILE } from "@/data/bioLinks";
import { useTheme } from "@/components/layout/theme-provider";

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
    accent: "#ff5724",
  },
  {
    label: "WhatsApp",
    href: BIO_PROFILE.whatsappUrl,
    internal: false,
    icon: MessageCircle,
    accent: "#16a34a",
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
    accent: "#18181b",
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
  const { theme, setTheme } = useTheme();
  const isDark =
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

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

  return (
    <>
      <Helmet>
        <title>Rakha | Maintenance</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="relative studio-page-ambient min-h-screen lg:h-screen lg:overflow-hidden flex flex-col items-center justify-center overflow-x-hidden bg-background text-foreground px-4 py-6 lg:py-4">
        {/* Top Bar Controls */}
        <div className="fixed top-4 right-4 sm:top-6 sm:right-6 z-30 flex items-center gap-2">
          {isPreview &&
            (onClosePreview ? (
              <button
                type="button"
                onClick={onClosePreview}
                className="studio-btn-obsidian px-4 py-2 text-xs cursor-pointer"
              >
                <span>Preview Mode · Close</span>
              </button>
            ) : (
              <Link
                to={`/${ADMIN_PATH}/maintenance`}
                className="studio-btn-obsidian px-4 py-2 text-xs"
              >
                <span>Preview Mode · Back to Admin</span>
              </Link>
            ))}

          <button
            type="button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            aria-label="Toggle theme"
            className="w-10 h-10 rounded-full border border-border bg-card flex items-center justify-center text-foreground shadow-2xs hover:scale-105 transition-transform cursor-pointer"
          >
            {isDark ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </div>

        {/* Main Executive Studio Bento Maintenance Card */}
        <motion.main
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full max-w-[580px] lg:max-w-[940px] studio-bento-card p-6 sm:p-8 lg:px-9 lg:py-8"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
            {/* Left Column */}
            <div className="lg:col-span-5 flex flex-col items-center text-center">
              <div className="mb-4">
                <span className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-extrabold studio-badge-accent">
                  <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: "var(--p-accent)" }} />
                  <Wrench size={12} />
                  <span>Scheduled Maintenance</span>
                </span>
              </div>

              <motion.img
                src="/Coura - Hmm.webp"
                alt="Coura mascot working on maintenance"
                animate={{ y: [0, -6, 0], rotate: [-1.5, 1.5, -1.5] }}
                transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
                className="w-24 h-24 sm:w-28 sm:h-28 lg:w-36 lg:h-36 object-contain drop-shadow-md select-none"
                draggable={false}
              />
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold bg-secondary border border-border text-muted-foreground">
                <Sparkles size={11} style={{ color: "var(--p-accent)" }} className="shrink-0" />
                <span>Coura says: &ldquo;Hold tight, polishing updates!&rdquo;</span>
              </div>
            </div>

            {/* Right Column */}
            <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left">
              <h1 className="font-heading text-xl sm:text-2xl font-extrabold tracking-tight text-foreground leading-snug m-0">
                {settings.title || DEFAULT_MAINTENANCE_SETTINGS.title}
              </h1>

              <p className="mt-2.5 text-sm sm:text-[15px] text-muted-foreground leading-relaxed max-w-xl whitespace-pre-line m-0">
                {settings.message || DEFAULT_MAINTENANCE_SETTINGS.message}
              </p>

              {countdown && (
                <div className="mt-4 w-full studio-subcard p-3.5">
                  <div className="flex items-center justify-center lg:justify-start gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
                    <Clock size={12} style={{ color: "var(--p-accent)" }} />
                    <span>
                      Estimated Back Online
                      {formattedTargetDate ? ` · ${formattedTargetDate}` : ""}
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-2 sm:gap-2.5 max-w-sm mx-auto lg:mx-0">
                    {[
                      { label: "Days", value: countdown.days },
                      { label: "Hours", value: countdown.hours },
                      { label: "Mins", value: countdown.minutes },
                      { label: "Secs", value: countdown.seconds },
                    ].map((unit) => (
                      <div
                        key={unit.label}
                        className="rounded-[16px] bg-card border border-border py-2 px-2 text-center shadow-2xs"
                      >
                        <p className="font-heading font-extrabold text-lg sm:text-xl text-foreground tabular-nums leading-none m-0">
                          {String(unit.value).padStart(2, "0")}
                        </p>
                        <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground mt-1 m-0">
                          {unit.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
                <button
                  type="button"
                  onClick={handleCheckStatus}
                  disabled={checking}
                  className="studio-btn-obsidian px-5 py-2.5 text-xs sm:text-sm disabled:opacity-70 cursor-pointer"
                >
                  <RefreshCw size={15} className={checking ? "animate-spin" : ""} />
                  <span>{checking ? "Checking..." : "Refresh Status"}</span>
                </button>

                {settings.show_contact_links !== false && !settings.apply_to_bio && (
                  <Link
                    to="/bio"
                    className="studio-btn-secondary px-5 py-2.5 text-xs sm:text-sm"
                  >
                    <span>Open Bio Hub</span>
                    <ExternalLink size={14} />
                  </Link>
                )}
              </div>

              {settings.show_contact_links !== false && (
                <div className="mt-5 pt-4 border-t border-border w-full">
                  <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-muted-foreground mb-2.5 m-0">
                    Need to reach Rakha urgently?
                  </p>
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-1.5">
                    {CONTACT_CHANNELS.filter(
                      (c) => !(c.internal && settings.apply_to_bio)
                    ).map((channel) => {
                      const Icon = channel.icon;
                      const className =
                        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border bg-secondary hover:bg-card text-xs font-bold text-foreground transition-all";
                      if (channel.internal) {
                        return (
                          <Link key={channel.label} to={channel.href} className={className}>
                            <Icon size={12} style={{ color: channel.accent }} />
                            <span>{channel.label}</span>
                          </Link>
                        );
                      }
                      return (
                        <a
                          key={channel.label}
                          href={channel.href}
                          target={channel.href.startsWith("mailto:") ? undefined : "_blank"}
                          rel={
                            channel.href.startsWith("mailto:")
                              ? undefined
                              : "noopener noreferrer"
                          }
                          className={className}
                        >
                          <Icon size={12} style={{ color: channel.accent }} />
                          <span>{channel.label}</span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-border flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              <strong className="text-foreground">Rakha.</strong> · ©{" "}
              {new Date().getFullYear()} {BIO_PROFILE.name}
            </span>
          </div>
        </motion.main>
      </div>
    </>
  );
}
