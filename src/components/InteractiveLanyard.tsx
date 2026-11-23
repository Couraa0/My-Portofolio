import { useState, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { RotateCw, Sparkles, ShieldCheck, QrCode, Cpu, ExternalLink, Mail, Linkedin, Github } from "lucide-react";
import { useTranslation } from "react-i18next";

export const InteractiveLanyard = () => {
  const { t } = useTranslation();
  const [flipped, setFlipped] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Drag physics tracking
  const dragY = useMotionValue(0);
  const dragX = useMotionValue(0);

  // Elastic strap stretch calculation
  const strapHeight = useTransform(dragY, [0, 120], [60, 150]);
  const cardRotateZ = useTransform(dragX, [-80, 80], [-18, 18]);

  return (
    <div className="relative flex flex-col items-center justify-center py-6 select-none max-w-sm mx-auto">
      {/* ── TOP ANCHOR & RIBBON STRAP ── */}
      <div className="relative flex flex-col items-center z-10">
        {/* Metal Suspension Pin */}
        <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-slate-400 via-slate-200 to-white border-2 border-slate-500 shadow-md flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-slate-700" />
        </div>

        {/* Dynamic Elastic Lanyard Ribbon */}
        <motion.div
          style={{ height: strapHeight }}
          className="w-5 bg-gradient-to-b from-blue-700 via-indigo-700 to-sky-600 rounded-b-xs shadow-inner flex flex-col items-center justify-between py-1 border-x border-white/20 overflow-hidden"
        >
          <div className="w-full flex justify-center opacity-40">
            <span className="text-[7px] font-black text-white font-mono tracking-widest uppercase rotate-90 whitespace-nowrap mt-4">
              M. RAKHA SYAMPUTRA
            </span>
          </div>
        </motion.div>

        {/* Metallic Chrome Swivel Hook */}
        <div className="flex flex-col items-center -mt-0.5">
          <div className="w-4 h-2.5 bg-gradient-to-r from-slate-300 via-white to-slate-400 rounded-sm border border-slate-400 shadow-sm" />
          <div className="w-2.5 h-3.5 border-2 border-slate-300 rounded-full -mt-0.5" />
        </div>
      </div>

      {/* ── DRAGGABLE & FLIPPABLE PASS CARD ── */}
      <div style={{ perspective: 1200 }} className="relative mt-1 z-20">
        <motion.div
          drag
          dragConstraints={{ top: -10, bottom: 100, left: -40, right: 40 }}
          dragElastic={0.4}
          dragTransition={{ bounceStiffness: 500, bounceDamping: 22 }}
          style={{
            y: dragY,
            x: dragX,
            rotateZ: cardRotateZ,
          }}
          onDragStart={() => setIsDragging(true)}
          onDragEnd={() => setIsDragging(false)}
          className="cursor-grab active:cursor-grabbing"
        >
          {/* 3D Flip Card Container */}
          <motion.div
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ duration: 0.65, ease: [0.23, 1, 0.32, 1] }}
            style={{ transformStyle: "preserve-3d" }}
            className="w-[270px] sm:w-[290px] h-[410px] sm:h-[430px] rounded-2xl relative shadow-2xl transition-shadow group"
          >
            {/* ═══════════════ FRONT FACE ═══════════════ */}
            <div
              style={{ backfaceVisibility: "hidden" }}
              className="absolute inset-0 rounded-2xl p-5 bg-white dark:bg-zinc-900 border-2 border-slate-200/90 dark:border-cyan-500/30 text-foreground shadow-xl flex flex-col justify-between overflow-hidden"
            >
              {/* Holographic Rainbow Light Reflection Effect */}
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-cyan-400/10 to-transparent pointer-events-none opacity-40 group-hover:opacity-100 transition-opacity" />

              {/* Top Header & Lanyard Hole */}
              <div>
                <div className="flex justify-center -mt-2 mb-2">
                  <div className="w-8 h-2 rounded-full bg-slate-300 dark:bg-zinc-800 border border-slate-400/50 shadow-inner" />
                </div>

                <div className="flex items-center justify-between border-b border-border/80 pb-2.5">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck size={16} className="text-blue-600 dark:text-cyan-400" />
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground">
                      DEV::PASS • 2026
                    </span>
                  </div>
                  <span className="text-[9px] font-mono font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                    ALL ACCESS
                  </span>
                </div>
              </div>

              {/* Profile Photo & Name */}
              <div className="flex flex-col items-center text-center my-auto space-y-3">
                <div className="relative">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-primary/40 p-1 bg-gradient-to-tr from-blue-600 to-cyan-400 shadow-md">
                    <img
                      src="/Profile.png"
                      alt="Muhammad Rakha Syamputra"
                      className="w-full h-full object-cover rounded-xl"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = "/Coura - Halo.png";
                      }}
                    />
                  </div>
                  {/* Status Indicator */}
                  <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-zinc-900 flex items-center justify-center shadow-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                  </span>
                </div>

                <div>
                  <h3 className="font-heading font-black text-lg sm:text-xl text-foreground tracking-tight leading-snug">
                    Muhammad Rakha <br />
                    <span className="text-primary">Syamputra</span>
                  </h3>
                  <p className="text-xs font-semibold text-muted-foreground mt-0.5">
                    IT Project Manager & Fullstack Dev
                  </p>
                </div>
              </div>

              {/* Bottom Metadata & Barcode */}
              <div className="space-y-2.5 pt-2 border-t border-border/70">
                <div className="flex items-center justify-between text-[10px] font-mono text-muted-foreground">
                  <span>ID: #MRAKHA-IT-PM</span>
                  <span className="text-emerald-500 font-bold">CLEARANCE: LVL_5</span>
                </div>

                {/* Simulated Barcode */}
                <div className="flex items-center justify-between h-7 bg-muted/60 p-1 rounded-lg border border-border/50">
                  <div className="flex gap-0.5 sm:gap-1 items-center h-full flex-1">
                    {[3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 2, 4, 1, 2].map((w, idx) => (
                      <span
                        key={idx}
                        style={{ width: `${w * 1.5}px` }}
                        className="h-full bg-foreground/70 rounded-xs"
                      />
                    ))}
                  </div>
                  <QrCode size={18} className="text-foreground/80 shrink-0 ml-2" />
                </div>
              </div>
            </div>

            {/* ═══════════════ BACK FACE ═══════════════ */}
            <div
              style={{
                backfaceVisibility: "hidden",
                transform: "rotateY(180deg)",
              }}
              className="absolute inset-0 rounded-2xl p-5 bg-zinc-950 border-2 border-cyan-500/40 text-zinc-100 shadow-xl flex flex-col justify-between overflow-hidden"
            >
              {/* Golden Smartcard Contact Chip */}
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
                  <div className="flex items-center gap-2">
                    {/* Metallic Golden Chip */}
                    <div className="w-9 h-7 rounded-md bg-gradient-to-tr from-amber-500 via-yellow-300 to-amber-600 border border-amber-600/80 p-0.5 shadow-sm grid grid-cols-2 grid-rows-2 gap-0.5">
                      <div className="border-r border-b border-amber-700/60" />
                      <div className="border-b border-amber-700/60" />
                      <div className="border-r border-amber-700/60" />
                      <div />
                    </div>
                    <span className="text-[10px] font-mono text-cyan-400 font-bold tracking-wider">
                      NFC SECURE
                    </span>
                  </div>

                  <span className="text-[9px] font-mono text-zinc-400">
                    TELKOM UNIV
                  </span>
                </div>
              </div>

              {/* Core Credentials & Focus */}
              <div className="space-y-3 my-auto">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-wider block">
                    Core Specializations
                  </span>
                  <p className="text-xs text-zinc-300 leading-relaxed font-mono">
                    • IT Project Leadership & Agile Sprints <br />
                    • Scalable Fullstack Systems & AI <br />
                    • Cloud Architecture & Microservices
                  </p>
                </div>

                <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800">
                  <p className="text-[11px] text-zinc-300 italic leading-snug">
                    "Bridging business strategy with high-concurrency scalable systems."
                  </p>
                </div>
              </div>

              {/* Direct Quick Channels */}
              <div className="space-y-2 pt-2 border-t border-zinc-800">
                <div className="grid grid-cols-3 gap-1.5">
                  <a
                    href="mailto:muhammadrakhasyamputra@gmail.com"
                    className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 flex flex-col items-center justify-center text-[9px] font-mono transition-colors"
                  >
                    <Mail size={13} className="text-sky-400 mb-0.5" />
                    <span>Email</span>
                  </a>
                  <a
                    href="https://www.linkedin.com/in/rakha05/"
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 flex flex-col items-center justify-center text-[9px] font-mono transition-colors"
                  >
                    <Linkedin size={13} className="text-blue-400 mb-0.5" />
                    <span>LinkedIn</span>
                  </a>
                  <a
                    href="https://github.com/Couraa0"
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 flex flex-col items-center justify-center text-[9px] font-mono transition-colors"
                  >
                    <Github size={13} className="text-zinc-200 mb-0.5" />
                    <span>GitHub</span>
                  </a>
                </div>

                <p className="text-[9px] font-mono text-center text-zinc-500">
                  Click or drag badge to flip
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* ── INTERACTION CONTROLS & HINT PILL ── */}
      <div className="flex items-center gap-2 mt-4 z-30">
        <button
          onClick={() => setFlipped(!flipped)}
          className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold bg-card border border-border/80 text-foreground hover:border-primary/50 shadow-sm transition-all active:scale-95"
        >
          <RotateCw size={12} className={flipped ? "rotate-180 transition-transform" : "transition-transform"} />
          <span>{flipped ? "Balik ke Depan" : "Flip ID Pass"}</span>
        </button>

        <span className="text-[10px] font-mono text-muted-foreground bg-muted/60 px-2.5 py-1 rounded-full border border-border/60">
          • Tarik Lanyard & Lepas •
        </span>
      </div>
    </div>
  );
};

export default InteractiveLanyard;
