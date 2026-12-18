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
  ShieldCheck,
} from "lucide-react";
import {
  ADMIN_PATH,
  DEFAULT_MAINTENANCE_SETTINGS,
  type MaintenanceSettings,
} from "@/lib/supabase";
import { BIO_PROFILE } from "@/data/bioLinks";
import { useTheme } from "@/components/theme-provider";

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
    accent: "#2563eb",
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
    accent: "#4f46e5",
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

  const isBioSubdomain =
    typeof window !== "undefined" &&
    window.location.hostname.toLowerCase().startsWith("bio.");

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
        <title>Under Maintenance — {BIO_PROFILE.name}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="relative min-h-screen lg:h-screen lg:overflow-hidden flex flex-col items-center justify-center overflow-x-hidden bg-background text-foreground px-4 py-6 lg:py-4">
        {/* Background decorations matching portfolio aesthetic */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div
            className="absolute inset-0 opacity-[0.55] bg-graph-paper"
            style={{
              maskImage:
                "radial-gradient(ellipse at center, black 35%, transparent 78%)",
              WebkitMaskImage:
                "radial-gradient(ellipse at center, black 35%, transparent 78%)",
            }}
          />

          <div
            className="absolute -top-40 -right-40 w-[460px] h-[460px] rounded-full opacity-[0.16] blur-[110px]"
            style={{
              background:
                "radial-gradient(circle, hsl(215 100% 55%), transparent 70%)",
            }}
          />
          <div
            className="absolute -bottom-40 -left-40 w-[460px] h-[460px] rounded-full opacity-[0.14] blur-[110px]"
            style={{
              background:
                "radial-gradient(circle, hsl(196 100% 47%), transparent 70%)",
            }}
          />

          <motion.div
            animate={{ y: [0, -10, 0], rotate: [0, 12, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="hidden sm:block absolute top-[18%] left-[12%] opacity-20 font-mono text-2xl text-blue-600 dark:text-sky-400"
          >
            {"</>"}
          </motion.div>
          <motion.div
            animate={{ y: [0, 10, 0], rotate: [0, -15, 0] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
            className="hidden sm:block absolute bottom-[22%] right-[14%] opacity-20 text-sky-500"
          >
            <Wrench size={26} />
          </motion.div>
        </div>

        {/* Top Bar Controls */}
        <div className="fixed top-4 right-4 sm:top-6 sm:right-6 z-30 flex items-center gap-2">
          {isPreview &&
            (onClosePreview ? (
              <button
                type="button"
                onClick={onClosePreview}
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold text-white shadow-md transition-transform hover:scale-105"
                style={{
                  background:
                    "linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)",
                }}
              >
                <span>Preview Mode · Close</span>
              </button>
            ) : (
              <Link
                to={`/${ADMIN_PATH}/maintenance`}
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold text-white shadow-md transition-transform hover:scale-105"
                style={{
                  background:
                    "linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)",
                }}
              >
                <span>Preview Mode · Back to Admin</span>
              </Link>
            ))}

          <button
            type="button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            aria-label="Toggle theme"
            className="w-10 h-10 rounded-full border border-border bg-card/80 backdrop-blur-md flex items-center justify-center text-foreground shadow-sm hover:scale-105 transition-transform"
          >
            {isDark ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </div>

        {/* Main Glass Maintenance Card (1-Column Mobile, Fixed No-Scroll 2-Column Desktop) */}
        <motion.main
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full max-w-[580px] lg:max-w-[940px] rounded-3xl border border-border/80 bg-card/85 dark:bg-slate-900/75 backdrop-blur-2xl p-6 sm:p-8 lg:px-9 lg:py-7 shadow-[0_24px_60px_-18px_rgba(37,99,235,0.2)]"
        >
          {/* Specular top edge line */}
          <div
            className="pointer-events-none absolute top-0 left-10 right-10 h-[2px] rounded-full"
            style={{
              background:
                "linear-gradient(90deg, transparent, #2563eb, #0ea5e9, transparent)",
            }}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
            {/* Left Column: Status + Coura Mascot */}
            <div className="lg:col-span-5 flex flex-col items-center text-center">
              {/* Status Pill */}
              <div className="mb-4">
                <span
                  className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold border"
                  style={{
                    backgroundColor: isDark
                      ? "rgba(245, 158, 11, 0.14)"
                      : "rgba(245, 158, 11, 0.1)",
                    borderColor: "rgba(245, 158, 11, 0.35)",
                    color: isDark ? "#fbbf24" : "#b45309",
                  }}
                >
                  <span className="relative flex h-2 w-2">
                    <span
                      className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                      style={{ backgroundColor: "#f59e0b" }}
                    />
                    <span
                      className="relative inline-flex rounded-full h-2 w-2"
                      style={{ backgroundColor: "#f59e0b" }}
                    />
                  </span>
                  <Wrench size={12} />
                  <span>Scheduled Maintenance</span>
                </span>
              </div>

              {/* Coura Mascot + Speech Bubble */}
              <motion.img
                src="/Coura - Hmm.png"
                alt="Coura mascot working on maintenance"
                animate={{ y: [0, -7, 0], rotate: [-1.5, 1.5, -1.5] }}
                transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
                className="w-24 h-24 sm:w-28 sm:h-28 lg:w-36 lg:h-36 object-contain drop-shadow-xl select-none"
                draggable={false}
              />
              <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium bg-muted/70 border border-border text-muted-foreground">
                <Sparkles size={11} className="text-blue-600 dark:text-sky-400 shrink-0" />
                <span>Coura says: &ldquo;Hold tight, polishing updates!&rdquo;</span>
              </div>
            </div>

            {/* Right Column: Title, Message, Countdown, CTAs & Contacts */}
            <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left">
              <h1 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground leading-tight">
                {settings.title || DEFAULT_MAINTENANCE_SETTINGS.title}
              </h1>

              <p className="mt-2.5 text-sm sm:text-[15px] text-muted-foreground leading-relaxed max-w-xl whitespace-pre-line">
                {settings.message || DEFAULT_MAINTENANCE_SETTINGS.message}
              </p>

              {/* Optional Countdown Timer */}
              {countdown && (
                <div className="mt-4 w-full rounded-2xl border border-border/80 bg-muted/40 p-3.5">
                  <div className="flex items-center justify-center lg:justify-start gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2.5">
                    <Clock size={12} className="text-blue-600 dark:text-sky-400" />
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
                        className="rounded-xl bg-background/90 border border-border/80 py-2 px-2 text-center shadow-sm"
                      >
                        <p className="font-heading font-extrabold text-lg sm:text-xl text-foreground tabular-nums leading-none">
                          {String(unit.value).padStart(2, "0")}
                        </p>
                        <p className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground mt-1">
                          {unit.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="mt-5 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <button
                  type="button"
                  onClick={handleCheckStatus}
                  disabled={checking}
                  className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 hover:opacity-95 active:scale-95 transition-all disabled:opacity-70"
                  style={{
                    background:
                      "linear-gradient(135deg, #1d4ed8 0%, #2563eb 55%, #0ea5e9 100%)",
                  }}
                >
                  <RefreshCw
                    size={15}
                    className={checking ? "animate-spin" : ""}
                  />
                  <span>{checking ? "Checking..." : "Refresh Status"}</span>
                </button>

                {settings.show_contact_links !== false && !settings.apply_to_bio && (
                  <Link
                    to="/bio"
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/80 px-5 py-2.5 text-sm font-bold text-foreground hover:bg-muted transition-all active:scale-95"
                  >
                    <span>Open Bio Hub</span>
                    <ExternalLink size={14} className="text-blue-600 dark:text-sky-400" />
                  </Link>
                )}
              </div>

              {/* Optional Quick Contact Links */}
              {settings.show_contact_links !== false && (
                <div className="mt-5 pt-4 border-t border-border/70 w-full">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2.5">
                    Need to reach Rakha urgently?
                  </p>
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-1.5">
                    {CONTACT_CHANNELS.filter(
                      (c) => !(c.internal && settings.apply_to_bio)
                    ).map((channel) => {
                      const Icon = channel.icon;
                      const className =
                        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-border/80 bg-background/70 hover:bg-muted text-xs font-semibold text-foreground transition-all hover:scale-105";
                      if (channel.internal) {
                        return (
                          <Link
                            key={channel.label}
                            to={channel.href}
                            className={className}
                          >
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
                          rel={channel.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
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

          {/* Brand & Admin Access Footer */}
          <div className="mt-5 lg:mt-6 pt-3.5 border-t border-border/50 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
            <span>
              <strong className="text-foreground">Rakha.</strong> · ©{" "}
              {new Date().getFullYear()} {BIO_PROFILE.name}
            </span>
            {isBioSubdomain ? (
              <a
                href={`https://mrakha.my.id/${ADMIN_PATH}`}
                className="inline-flex items-center gap-1 hover:text-foreground transition-colors font-medium"
              >
                <ShieldCheck size={12} className="text-blue-600 dark:text-sky-400" />
                <span>Admin Access</span>
              </a>
            ) : (
              <Link
                to={`/${ADMIN_PATH}`}
                className="inline-flex items-center gap-1 hover:text-foreground transition-colors font-medium"
              >
                <ShieldCheck size={12} className="text-blue-600 dark:text-sky-400" />
                <span>Admin Access</span>
              </Link>
            )}
          </div>
        </motion.main>
      </div>
    </>
  );
}
