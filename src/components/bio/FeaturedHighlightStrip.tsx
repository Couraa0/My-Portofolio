import { useEffect, useState } from "react";
import { ArrowUpRight, Layers, Sparkles } from "lucide-react";
import { getProjects, type Project } from "@/lib/supabase";
import { projects as fallbackProjects } from "@/data/projects";
import { BIO_PROFILE } from "@/data/bioLinks";

interface HighlightItem {
  title: string;
  role: string;
  tech: string[];
  url: string;
}

interface FeaturedHighlightStripProps {
  isDark: boolean;
  onTrackClick?: (title: string, url: string) => void;
}

export function FeaturedHighlightStrip({
  isDark,
  onTrackClick,
}: FeaturedHighlightStripProps) {
  const [highlight, setHighlight] = useState<HighlightItem>(() => {
    const firstFeatured =
      fallbackProjects.find((p) => p.featured) || fallbackProjects[0];
    return {
      title: firstFeatured.title,
      role: firstFeatured.role || "Featured Project",
      tech: firstFeatured.tech.slice(0, 3),
      url: firstFeatured.liveUrl || `${BIO_PROFILE.portfolioUrl}/projects`,
    };
  });

  useEffect(() => {
    let active = true;
    getProjects()
      .then((data: Project[]) => {
        if (!active || !Array.isArray(data) || data.length === 0) return;
        const featuredList = data.filter((p) => p.featured);
        const pool = featuredList.length > 0 ? featuredList : data;
        // Prefer the newest entry by created_at (fallback to last item)
        const sorted = [...pool].sort((a, b) => {
          const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
          const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
          return tb - ta;
        });
        const latest = sorted[0] || pool[pool.length - 1];
        if (!latest) return;

        setHighlight({
          title: latest.title,
          role: latest.role || "Featured Project",
          tech: Array.isArray(latest.tech) ? latest.tech.slice(0, 3) : [],
          url:
            latest.live_url && latest.live_url !== "#"
              ? latest.live_url
              : `${BIO_PROFILE.portfolioUrl}/projects`,
        });
      })
      .catch(() => {
        // Keep fallback project silently
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <a
      href={highlight.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => onTrackClick?.(`Highlight: ${highlight.title}`, highlight.url)}
      className="group relative flex items-center justify-between gap-3 rounded-2xl px-4 py-3 transition-all duration-300 hover:-translate-y-0.5"
      style={
        isDark
          ? {
              background:
                "linear-gradient(135deg, rgba(15, 36, 74, 0.72) 0%, rgba(8, 22, 48, 0.52) 100%)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              border: "1px solid rgba(125, 211, 252, 0.22)",
              boxShadow: "0 14px 32px -12px rgba(0, 0, 0, 0.45)",
            }
          : {
              background: "rgba(255, 255, 255, 0.95)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              border: "1px solid rgba(255, 255, 255, 1)",
              boxShadow:
                "0 14px 32px -12px rgba(3, 105, 161, 0.22), inset 0 1px 0 rgba(255, 255, 255, 1)",
            }
      }
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm"
          style={{
            background: "linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)",
          }}
        >
          <Layers size={16} />
        </div>

        <div className="min-w-0 text-left">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider bg-blue-500/10 text-blue-700 dark:bg-sky-500/20 dark:text-sky-300">
              <Sparkles size={9} />
              Latest Highlight
            </span>
            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate">
              {highlight.role}
            </span>
          </div>
          <p className="font-heading font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate mt-0.5 group-hover:text-blue-700 dark:group-hover:text-sky-300 transition-colors">
            {highlight.title}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div className="hidden sm:flex items-center gap-1">
          {highlight.tech.slice(0, 2).map((t) => (
            <span
              key={t}
              className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-sky-400/15"
            >
              {t}
            </span>
          ))}
        </div>
        <div className="w-7 h-7 rounded-lg border border-slate-200 dark:border-sky-400/25 bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-600 dark:text-slate-300 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-colors">
          <ArrowUpRight size={14} />
        </div>
      </div>
    </a>
  );
}
