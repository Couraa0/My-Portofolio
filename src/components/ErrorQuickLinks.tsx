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

export function ErrorQuickLinks({ title = "Halaman yang tersedia:" }: { title?: string }) {
  const inRouter = useInRouterContext();
  const isBioSubdomain =
    typeof window !== "undefined" &&
    window.location.hostname.toLowerCase().startsWith("bio.");

  return (
    <div className="w-full rounded-2xl border border-border/70 bg-card/85 backdrop-blur-md p-4 sm:p-5 text-left shadow-sm">
      <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-muted-foreground mb-3">
        {title}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {QUICK_LINKS.map((item) => {
          const Icon = item.icon;
          const externalHref =
            item.to === "/bio"
              ? "https://bio.mrakha.my.id/"
              : `https://www.mrakha.my.id${item.to}`;

          const content = (
            <>
              <span className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Icon size={15} />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-xs font-bold text-foreground truncate">
                  {item.label}
                </span>
                <span className="block text-[10.5px] text-muted-foreground truncate">
                  {item.desc}
                </span>
              </span>
              <ArrowUpRight
                size={14}
                className="text-muted-foreground/60 group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
              />
            </>
          );

          const className =
            "group flex items-center gap-2.5 rounded-xl border border-border/60 bg-background/60 hover:bg-background hover:border-primary/40 px-3 py-2 transition-all";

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
