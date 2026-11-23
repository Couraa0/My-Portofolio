import { motion } from "framer-motion";
import { GraduationCap, FolderKanban, Users, Cpu, Sparkles, Terminal, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { SpatialTiltCard } from "./SpatialTiltCard";
import { useTheme } from "./theme-provider";

export const HeroBentoGrid = () => {
  const { isDark } = useTheme();

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 w-full">
      {/* ── CARD 1: GPA 3.97 ── */}
      <SpatialTiltCard maxTilt={8} className="group rounded-2xl bento-card p-4 sm:p-5 flex flex-col justify-between">
        <div style={{ transform: "translateZ(20px)" }} className="flex items-center justify-between">
          <div className="w-8 h-8 rounded-xl bg-blue-500/10 dark:bg-cyan-500/10 border border-blue-500/20 dark:border-cyan-500/20 flex items-center justify-center text-blue-600 dark:text-cyan-400">
            <GraduationCap size={18} />
          </div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground/80 bg-muted/60 px-2 py-0.5 rounded-full">
            GPA
          </span>
        </div>
        <div style={{ transform: "translateZ(25px)" }} className="mt-3">
          <div className="font-heading text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
            3.97
          </div>
          <p className="text-[11px] text-muted-foreground font-medium mt-0.5">
            Summa Cum Laude Track
          </p>
        </div>
      </SpatialTiltCard>

      {/* ── CARD 2: 23+ Projects ── */}
      <SpatialTiltCard maxTilt={8} className="group rounded-2xl bento-card p-4 sm:p-5 flex flex-col justify-between">
        <Link to="/projects" className="h-full flex flex-col justify-between">
          <div style={{ transform: "translateZ(20px)" }} className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <FolderKanban size={18} />
            </div>
            <ArrowUpRight size={14} className="text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
          </div>
          <div style={{ transform: "translateZ(25px)" }} className="mt-3">
            <div className="font-heading text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
              23+
            </div>
            <p className="text-[11px] text-muted-foreground font-medium mt-0.5">
              Production Projects
            </p>
          </div>
        </Link>
      </SpatialTiltCard>

      {/* ── CARD 3: 3.5K+ Event Impact ── */}
      <SpatialTiltCard maxTilt={8} className="group rounded-2xl bento-card p-4 sm:p-5 flex flex-col justify-between">
        <div style={{ transform: "translateZ(20px)" }} className="flex items-center justify-between">
          <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400">
            <Users size={18} />
          </div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground/80 bg-muted/60 px-2 py-0.5 rounded-full">
            Reach
          </span>
        </div>
        <div style={{ transform: "translateZ(25px)" }} className="mt-3">
          <div className="font-heading text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
            3.5K+
          </div>
          <p className="text-[11px] text-muted-foreground font-medium mt-0.5">
            Event Attendees & Users
          </p>
        </div>
      </SpatialTiltCard>

      {/* ── CARD 4: Dynamic Theme Accent / Tech Card ── */}
      <SpatialTiltCard maxTilt={8} className="group rounded-2xl bento-card p-4 sm:p-5 flex flex-col justify-between overflow-hidden">
        {isDark ? (
          /* Midnight System Accent */
          <div className="h-full flex flex-col justify-between">
            <div style={{ transform: "translateZ(20px)" }} className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                <Cpu size={18} className="animate-pulse" />
              </div>
              <span className="text-[10px] font-mono text-cyan-400/90 font-bold tracking-wider">
                SYS::ACTIVE
              </span>
            </div>
            <div style={{ transform: "translateZ(25px)" }} className="mt-3">
              <div className="font-heading text-sm font-bold text-cyan-300 flex items-center gap-1.5">
                <span>Futuristic Tech</span>
              </div>
              <p className="text-[11px] text-muted-foreground font-mono mt-0.5">
                Fullstack AI & Cloud
              </p>
            </div>
          </div>
        ) : (
          /* Daylight Studio Accent */
          <div className="h-full flex flex-col justify-between">
            <div style={{ transform: "translateZ(20px)" }} className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-blue-600/10 border border-blue-600/20 flex items-center justify-center text-blue-600">
                <Sparkles size={18} />
              </div>
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 shadow-sm" title="Electric Cobalt" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-sm" title="Sunlight Amber" />
              </div>
            </div>
            <div style={{ transform: "translateZ(25px)" }} className="mt-3">
              <div className="font-heading text-sm font-bold text-foreground">
                Electric & Amber
              </div>
              <p className="text-[11px] text-muted-foreground font-medium mt-0.5">
                Daylight Studio Palette
              </p>
            </div>
          </div>
        )}
      </SpatialTiltCard>
    </div>
  );
};

export default HeroBentoGrid;
