import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Code2, FolderKanban, GraduationCap, Timer, TrendingUp } from "lucide-react";
import { CardGridCircuit } from "@/components/common/ScrollSectionConnector";
import { getProjects } from "@/lib/supabase";

const stats = [
  {
    value: 15,
    suffix: "+",
    label: "Projects Completed",
    badge: "Shipped",
    isHighlight: true,
    icon: FolderKanban,
    sparkline: "M0,26 Q20,10 40,22 T80,10 T120,6",
  },
  {
    value: 15,
    suffix: "+",
    label: "Tech Stack used",
    badge: "Fullstack",
    isHighlight: false,
    icon: Code2,
    sparkline: "M0,24 Q24,28 48,14 T88,18 T120,8",
  },
  {
    value: 3.97,
    suffix: "",
    label: "GPA",
    decimals: 2,
    badge: "Cum Laude Track",
    isHighlight: false,
    icon: GraduationCap,
    sparkline: "M0,30 C30,14 60,12 90,8 T120,6",
  },
  {
    value: 3,
    suffix: "+",
    label: "Years Experience",
    badge: "PM & Engineering",
    isHighlight: false,
    icon: Timer,
    sparkline: "M0,28 Q20,26 45,14 T85,16 T120,5",
  },
];

const Counter = ({
  target,
  suffix,
  decimals = 0,
  isHighlight,
}: {
  target: number;
  suffix: string;
  decimals?: number;
  isHighlight?: boolean;
}) => {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started.current) {
          started.current = true;
          const duration = 1600;
          const start = performance.now();
          const animate = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(eased * target);
            if (progress < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.4 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  return (
    <span
      ref={ref}
      className={`font-heading text-xl sm:text-[26px] font-extrabold tracking-tight leading-none ${
        isHighlight ? "text-current" : "text-foreground"
      }`}
    >
      {decimals ? count.toFixed(decimals) : Math.floor(count).toLocaleString()}
      {suffix}
    </span>
  );
};

const Stats = () => {
  const { t } = useTranslation();
  const [projectCount, setProjectCount] = useState<number>(15);
  const [techCount, setTechCount] = useState<number>(15);

  useEffect(() => {
    getProjects()
      .then((data) => {
        if (data && data.length > 0) {
          setProjectCount(data.length);
          const allTech = data.flatMap((p) => p.tech || []);
          const uniqueTech = new Set(allTech.map((item) => item.trim().toLowerCase()));
          uniqueTech.delete("");
          if (uniqueTech.size > 0) {
            setTechCount(uniqueTech.size);
          }
        }
      })
      .catch((err) => {
        console.error("Failed to load project stats:", err);
      });
  }, []);

  const dynamicStats = stats.map((s) => {
    if (s.label === "Projects Completed") return { ...s, value: projectCount };
    if (s.label === "Tech Stack used") return { ...s, value: techCount };
    return s;
  });

  return (
    <section className="py-4 sm:py-10 relative overflow-hidden">
      <div className="container mx-auto px-3.5 sm:px-6 max-w-6xl relative z-10">
        <div className="relative max-w-6xl mx-auto">
          <CardGridCircuit compact />
          <div className="relative z-[2] grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 items-stretch">
            {dynamicStats.map((s, i) => {
            const Icon = s.icon;
            const strokeColor = s.isHighlight ? "currentColor" : "var(--p-accent)";

            return (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06, duration: 0.4 }}
                className={`relative text-left p-3 sm:p-5 flex flex-col justify-between gap-2 sm:gap-3 h-full ${
                  s.isHighlight
                    ? "studio-accent-card"
                    : "studio-bento-card studio-bento-card-hover"
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    className={`text-[10.5px] sm:text-xs font-semibold leading-snug line-clamp-1 ${
                      s.isHighlight ? "opacity-90" : "text-muted-foreground"
                    }`}
                  >
                    {t(s.label)}
                  </span>
                  <div
                    className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shrink-0 ${
                      s.isHighlight
                        ? "bg-white/20 text-current"
                        : "bg-secondary border border-border text-foreground"
                    }`}
                  >
                    <Icon size={13} />
                  </div>
                </div>

                <div>
                  <Counter
                    target={s.value}
                    suffix={s.suffix}
                    decimals={s.decimals}
                    isHighlight={s.isHighlight}
                  />
                  <div className="mt-1 sm:mt-1.5 flex items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-full text-[9.5px] sm:text-[10px] font-semibold max-w-full ${
                        s.isHighlight
                          ? "bg-white/20 text-current"
                          : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20"
                      }`}
                    >
                      <TrendingUp size={9.5} className="shrink-0" />
                      <span className="truncate">{s.badge}</span>
                    </span>
                  </div>
                </div>

                <div className="h-6 sm:h-8 w-full opacity-80">
                  <svg className="w-full h-full" viewBox="-2 -3 124 38" preserveAspectRatio="none">
                    <motion.path
                      d={s.sparkline}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth="2"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.2, delay: i * 0.08 }}
                    />
                  </svg>
                </div>
              </motion.div>
            );
          })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Stats;
