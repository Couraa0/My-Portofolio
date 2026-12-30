import { Link, useInRouterContext } from "react-router-dom";
import {
  Home,
  User,
  Briefcase,
  FolderKanban,
  Trophy,
  Mail,
  Link2,
  ArrowUpRight,
  Compass,
} from "lucide-react";

const QUICK_LINKS = [
  { label: "Home", desc: "Halaman utama portofolio", to: "/", icon: Home },
  { label: "About", desc: "Profil & latar belakang", to: "/about", icon: User },
  { label: "Experience", desc: "Pengalaman kerja & karier", to: "/experience", icon: Briefcase },
  { label: "Projects", desc: "Daftar proyek & karya", to: "/projects", icon: FolderKanban },
  { label: "Achievements", desc: "Penghargaan & sertifikasi", to: "/achievements", icon: Trophy },
  { label: "Contact", desc: "Hubungi & kolaborasi", to: "/contact", icon: Mail },
  { label: "Official Link Hub", desc: "Semua tautan resmi Rakha", to: "/bio", icon: Link2 },
] as const;

interface ErrorQuickLinksProps {
  title?: string;
  embedded?: boolean;
}

export function ErrorQuickLinks({
  title = "Direktori Halaman",
  embedded = false,
}: ErrorQuickLinksProps) {
  const inRouter = useInRouterContext();
  const isBioSubdomain =
    typeof window !== "undefined" &&
    window.location.hostname.toLowerCase().startsWith("bio.");

  return (
    <div
      className={
        embedded
          ? "w-full text-left flex flex-col h-full"
          : "w-full studio-bento-card p-4 sm:p-5 text-left"
      }
    >
      <div className="flex items-center justify-between gap-2 pb-2.5 sm:pb-3 mb-2.5 sm:mb-3.5 border-b border-border shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-[10px] bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] flex items-center justify-center shrink-0">
            <Compass size={13} />
          </span>
          <p className="font-heading text-xs sm:text-[13.5px] font-extrabold text-foreground truncate m-0">
            {title}
          </p>
        </div>
        <span className="px-2.5 py-0.5 rounded-full text-[10px] sm:text-[10.5px] font-semibold studio-badge-accent shrink-0">
          {QUICK_LINKS.length} Rute
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1 content-start">
        {QUICK_LINKS.map((item) => {
          const Icon = item.icon;
          const isBio = item.to === "/bio";
          const externalHref = isBio
            ? "https://bio.mrakha.my.id/"
            : `https://mrakha.my.id${item.to}`;

          const content = (
            <>
              <span
                className={`w-8 h-8 rounded-[11px] flex items-center justify-center shrink-0 transition-colors ${
                  isBio
                    ? "text-[var(--p-accent-on)]"
                    : "bg-card border border-border text-foreground group-hover:bg-[var(--p-obsidian)] group-hover:text-[var(--p-obsidian-on)] group-hover:border-transparent"
                }`}
                style={
                  isBio
                    ? { background: "var(--p-accent-gradient)" }
                    : undefined
                }
              >
                <Icon size={13.5} />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-xs font-extrabold text-foreground truncate">
                  {item.label}
                </span>
                <span className="block text-[10.5px] text-muted-foreground truncate">
                  {item.desc}
                </span>
              </span>
              <ArrowUpRight
                size={13.5}
                className="text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
              />
            </>
          );

          const className = `group flex items-center gap-2.5 rounded-[15px] border border-border bg-secondary/80 hover:bg-card hover:border-foreground/20 px-3 py-2.5 transition-all ${
            isBio ? "sm:col-span-2" : ""
          }`;

          if (isBioSubdomain || !inRouter) {
            return (
              <a
                key={item.to}
                href={isBioSubdomain ? externalHref : item.to}
                className={className}
              >
                {content}
              </a>
            );
          }

          return (
            <Link key={item.to} to={item.to} className={className}>
              {content}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
