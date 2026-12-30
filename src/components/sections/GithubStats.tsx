import { GitHubCalendar } from "react-github-calendar";
import { useTheme } from "@/components/layout/theme-provider";
import { useTranslation } from "react-i18next";
import { GitBranch, GitCommit, Code2, ShieldCheck, AlertTriangle } from "lucide-react";
import AnimatedSection from "@/components/common/AnimatedSection";
import SectionHeader from "@/components/common/SectionHeader";
import { useState, useEffect, Component, ReactNode } from "react";

interface LocalErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface LocalErrorBoundaryState {
  hasError: boolean;
}

class LocalErrorBoundary extends Component<LocalErrorBoundaryProps, LocalErrorBoundaryState> {
  constructor(props: LocalErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown, errorInfo: unknown) {
    console.warn("GitHub Calendar error caught by boundary:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export default function GithubStats() {
  const { theme } = useTheme();
  const { i18n } = useTranslation();
  const isIndonesian = i18n.language?.startsWith("id");
  const username = "Couraa0";

  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("light");
  const [streakError, setStreakError] = useState(false);
  const [langsError, setLangsError] = useState(false);

  useEffect(() => {
    const root = window.document.documentElement;
    const isDark = root.classList.contains("dark");
    setResolvedTheme(isDark ? "dark" : "light");

    const observer = new MutationObserver(() => {
      const isDarkNow = root.classList.contains("dark");
      setResolvedTheme(isDarkNow ? "dark" : "light");
    });

    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, [theme]);

  const calendarTheme = {
    light: ["#eceef2", "#ffd8cb", "#ff9b7a", "#ff5724", "#18181b"],
    dark: ["#1e2028", "#4d261b", "#a63b1c", "#ff5724", "#ff8c66"],
  };

  const streakParams =
    resolvedTheme === "dark"
      ? `theme=dark&background=16171d&title=ff5724&ring=ff5724&fire=ff5724&currStreakNum=f4f4f5&sideNums=f4f4f5&sideLabels=a1a1aa&hide_border=true`
      : `theme=default&background=ffffff&title=18181b&ring=ff5724&fire=ff5724&currStreakNum=18181b&sideNums=18181b&sideLabels=63666f&hide_border=true`;

  const langParams =
    resolvedTheme === "dark"
      ? `bg_color=16171d&title_color=f4f4f5&text_color=a1a1aa&hide_border=true`
      : `bg_color=ffffff&title_color=18181b&text_color=63666f&hide_border=true`;

  return (
    <div className="w-full py-12 sm:py-16 max-w-6xl mx-auto px-4 sm:px-6">
      <SectionHeader
        icon={<GitBranch size={22} />}
        title={
          <>
            {isIndonesian ? "Aktivitas & Kontribusi" : "Activity & Contribution"}{" "}
            <span className="text-gradient">GitHub</span>
          </>
        }
        mascotSrc="/Coura - Hmm.webp"
        mascotAlt="Coura mascot thinking"
        className="mb-8"
      />

      <div className="space-y-5">
        {/* Calendar Bento Card */}
        <AnimatedSection delay={0.05}>
          <div className="studio-bento-card p-5 sm:p-6 relative overflow-hidden">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-border flex-wrap gap-2">
              <span className="text-xs font-extrabold text-foreground flex items-center gap-2">
                <GitCommit size={14} style={{ color: "var(--p-accent)" }} />
                <span>Repository Contribution Heatmap</span>
              </span>
              <span className="inline-flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold">
                <ShieldCheck size={12} />
                <span>Live Sync · @{username}</span>
              </span>
            </div>

            <div className="flex justify-center items-center overflow-x-auto w-full py-2 no-scrollbar">
              <div className="min-w-[740px] md:min-w-0 md:w-full flex justify-center">
                <LocalErrorBoundary
                  fallback={
                    <div className="studio-subcard flex flex-col items-center justify-center p-6 text-center w-full min-h-[120px]">
                      <AlertTriangle size={20} className="text-amber-500 mb-2" />
                      <p className="text-xs font-bold text-foreground m-0">
                        GitHub contribution calendar could not be fetched.
                      </p>
                      <a
                        href={`https://github.com/${username}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold mt-1.5 hover:underline"
                        style={{ color: "var(--p-accent)" }}
                      >
                        View profile directly at github.com/{username} ↗
                      </a>
                    </div>
                  }
                >
                  <GitHubCalendar
                    username={username}
                    labels={{
                      totalCount: isIndonesian
                        ? "{{count}} kontribusi dalam setahun terakhir"
                        : "{{count}} contributions in the last year",
                    }}
                    theme={{
                      light: calendarTheme.light,
                      dark: calendarTheme.dark,
                    }}
                    colorScheme={resolvedTheme}
                    throwOnError={true}
                  />
                </LocalErrorBoundary>
              </div>
            </div>
          </div>
        </AnimatedSection>

        {/* Stats Cards Grid */}
        <AnimatedSection delay={0.08}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="studio-bento-card p-5 flex flex-col justify-center items-center min-h-[195px]">
              {streakError ? (
                <div className="studio-subcard w-full h-full flex flex-col justify-center items-center p-5 text-center min-h-[160px]">
                  <GitCommit size={20} style={{ color: "var(--p-accent)" }} className="mb-2" />
                  <span className="text-xs font-extrabold text-foreground">
                    Contribution Streak
                  </span>
                  <span className="text-[11px] text-muted-foreground mt-1 max-w-[220px] leading-relaxed">
                    Streak statistics currently unavailable due to rate limits.
                  </span>
                  <a
                    href={`https://github.com/${username}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 studio-btn-obsidian px-4 py-1.5 text-xs"
                  >
                    View on GitHub ↗
                  </a>
                </div>
              ) : (
                <img
                  src={`https://github-readme-streak-stats.herokuapp.com/?user=${username}&${streakParams}`}
                  alt="GitHub Contribution Streak"
                  className="w-full h-auto object-contain max-h-[195px] select-none"
                  loading="lazy"
                  onError={() => setStreakError(true)}
                />
              )}
            </div>

            <div className="studio-bento-card p-5 flex flex-col justify-center items-center min-h-[195px]">
              {langsError ? (
                <div className="studio-subcard w-full h-full flex flex-col justify-center items-center p-5 text-center min-h-[160px]">
                  <Code2 size={20} style={{ color: "var(--p-accent)" }} className="mb-2" />
                  <span className="text-xs font-extrabold text-foreground">
                    Top Languages
                  </span>
                  <span className="text-[11px] text-muted-foreground mt-1 max-w-[220px] leading-relaxed">
                    Language metrics currently unavailable due to rate limits.
                  </span>
                  <a
                    href={`https://github.com/${username}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 studio-btn-obsidian px-4 py-1.5 text-xs"
                  >
                    View on GitHub ↗
                  </a>
                </div>
              ) : (
                <img
                  src={`https://github-stats-extended.vercel.app/api/top-langs/?username=${username}&layout=compact&${langParams}`}
                  alt="GitHub Top Languages"
                  className="w-full h-auto object-contain max-h-[195px] select-none"
                  loading="lazy"
                  onError={() => setLangsError(true)}
                />
              )}
            </div>
          </div>
        </AnimatedSection>
      </div>
    </div>
  );
}
