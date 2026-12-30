import { motion, AnimatePresence } from "framer-motion";
import AnimatedSection from "@/components/common/AnimatedSection";
import SectionHeader from "@/components/common/SectionHeader";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import {
  LayoutGrid,
  RefreshCw,
  Layers,
  Cpu,
  Award,
  ChevronDown,
  ChevronUp,
  Search,
} from "lucide-react";

const getIconUrl = (slug: string, hex: string) => {
  if (slug === "css3") return "/css3.webp";
  if (slug === "java") return "/java.webp";
  if (slug === "visualstudiocode") return "/vs-code.webp";
  if (slug === "microsoftazure") return "/azure.svg";
  return `https://cdn.simpleicons.org/${slug}/${hex.toLowerCase()}`;
};

interface TechItem {
  name: string;
  slug: string;
  hex: string;
  level: string;
  desc: string;
  tag?: string;
}

const programmingIcons: TechItem[] = [
  { name: "TypeScript", slug: "typescript", hex: "3178c6", level: "90%", desc: "Type-safe robust web apps", tag: "Frontend" },
  { name: "React", slug: "react", hex: "61dafb", level: "95%", desc: "Component architecture & SPA", tag: "Frontend" },
  { name: "Next.js", slug: "nextdotjs", hex: "000000", level: "85%", desc: "Full-stack React frameworks", tag: "Frontend" },
  { name: "Laravel", slug: "laravel", hex: "ff2d20", level: "85%", desc: "MVC backend systems", tag: "Backend" },
  { name: "PHP", slug: "php", hex: "777bb4", level: "85%", desc: "Server scripting & REST APIs", tag: "Backend" },
  { name: "Express.js", slug: "express", hex: "000000", level: "85%", desc: "Node.js minimalist web framework", tag: "Backend" },
  { name: "NestJS", slug: "nestjs", hex: "ea2845", level: "80%", desc: "Progressive Node.js framework", tag: "Backend" },
  { name: "MySQL", slug: "mysql", hex: "00618a", level: "85%", desc: "Relational database design", tag: "Database" },
  { name: "PostgreSQL", slug: "postgresql", hex: "4169e1", level: "85%", desc: "Relational database management", tag: "Database" },
  { name: "Supabase", slug: "supabase", hex: "3ecf8e", level: "85%", desc: "Backend-as-a-service & Auth", tag: "Database" },
  { name: "MongoDB", slug: "mongodb", hex: "47a248", level: "80%", desc: "Document database storage", tag: "Database" },
  { name: "JavaScript", slug: "javascript", hex: "f7df1e", level: "90%", desc: "DOM logic & ES6 features", tag: "Frontend" },
  { name: "CSS3", slug: "css3", hex: "1572b6", level: "90%", desc: "Flexbox, Grid & Animations", tag: "Frontend" },
  { name: "HTML5", slug: "html5", hex: "e34f26", level: "95%", desc: "Semantic markup & SEO", tag: "Frontend" },
  { name: "Tailwind CSS", slug: "tailwindcss", hex: "06b6d4", level: "90%", desc: "Utility-first rapid design", tag: "Frontend" },
  { name: "Bootstrap", slug: "bootstrap", hex: "7952b3", level: "85%", desc: "Responsive utility framework", tag: "Frontend" },
  { name: "Python", slug: "python", hex: "3776ab", level: "75%", desc: "Data processing & scripting", tag: "Languages" },
  { name: "Java", slug: "java", hex: "f8981d", level: "70%", desc: "Object-oriented programming", tag: "Languages" },
  { name: "C++", slug: "cplusplus", hex: "0052cc", level: "70%", desc: "System code & structures", tag: "Languages" },
  { name: "Vite", slug: "vite", hex: "646cff", level: "90%", desc: "HMR development workflow", tag: "Frontend" },
];

const toolIcons: TechItem[] = [
  { name: "Jira", slug: "jira", hex: "0052cc", level: "90%", desc: "Agile project ticket management", tag: "Management" },
  { name: "Trello", slug: "trello", hex: "0052cc", level: "90%", desc: "Visual task board tracking", tag: "Management" },
  { name: "Notion", slug: "notion", hex: "000000", level: "95%", desc: "Documentation & wikis", tag: "Management" },
  { name: "GitHub", slug: "github", hex: "181717", level: "90%", desc: "Version control & workflows", tag: "DevOps & Cloud" },
  { name: "Docker", slug: "docker", hex: "2496ed", level: "70%", desc: "Containerized app runtime", tag: "DevOps & Cloud" },
  { name: "Microsoft Azure", slug: "microsoftazure", hex: "0089d6", level: "80%", desc: "App Services & Azure SQL Database hosting", tag: "DevOps & Cloud" },
  { name: "VS Code", slug: "visualstudiocode", hex: "007acc", level: "95%", desc: "Primary IDE & dev setup", tag: "Tools & IDE" },
  { name: "Git", slug: "git", hex: "f05032", level: "90%", desc: "Branching, merging & VCS", tag: "DevOps & Cloud" },
  { name: "XAMPP", slug: "xampp", hex: "fb7a24", level: "85%", desc: "Local database & web server management", tag: "Tools & IDE" },
  { name: "Laragon", slug: "laragon", hex: "066666", level: "85%", desc: "Local database & web hosting", tag: "Tools & IDE" },
  { name: "Google Colab", slug: "googlecolab", hex: "f9ab00", level: "75%", desc: "Cloud Jupyter notebooks", tag: "Tools & IDE" },
  { name: "Ollama", slug: "ollama", hex: "000000", level: "80%", desc: "On-premise LLM executions", tag: "Tools & IDE" },
];

const softSkillsData = [
  { icon: "🎯", name: "Project & Stakeholder Management", desc: "Leading sprints, managing expectations, and defining scope metrics." },
  { icon: "⚠️", name: "Risk Management", desc: "Identifying bottlenecks, scheduling slack, and mitigation planning." },
  { icon: "📊", name: "Strategic Planning", desc: "Aligning software roadmaps with business goals and KPI tracking." },
  { icon: "👥", name: "Leadership", desc: "Mentoring engineers, fostering delegation, and encouraging collaboration." },
  { icon: "🔗", name: "Cross-functional Team Collaboration", desc: "Bridging UI/UX designers, developers, and analysts." },
  { icon: "💬", name: "Communication", desc: "Active listening, clear standups, and documentation excellence." },
  { icon: "🧠", name: "Problem-solving", desc: "Diagnosing complex bugs, optimizing performance, and architecting scalable solutions." },
  { icon: "💡", name: "Innovation & Prototyping", desc: "Rapidly building MVPs, experimenting with new technologies, and driving feature development." },
  { icon: "🛡️", name: "Security", desc: "Implementing robust authentication, data protection, and secure coding practices." },
];

const MarqueeItem = ({ item }: { item: TechItem }) => (
  <div className="studio-bento-card studio-bento-card-hover flex flex-col items-center justify-center gap-2 sm:gap-3 mx-1.5 sm:mx-2.5 px-3 py-2.5 sm:px-5 sm:py-4 w-[88px] h-[88px] sm:w-28 sm:h-28 flex-shrink-0 cursor-pointer group">
    <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-[12px] sm:rounded-[15px] bg-secondary border border-border flex items-center justify-center p-1.5 sm:p-2">
      <img
        src={getIconUrl(item.slug, item.hex || "000000")}
        alt={item.name}
        className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-110"
        loading="lazy"
        onError={(e) => {
          const img = e.currentTarget;
          img.style.display = "none";
          const parent = img.parentElement;
          if (parent && !parent.querySelector(".fallback-icon")) {
            const fallback = document.createElement("div");
            fallback.className =
              "fallback-icon w-full h-full flex items-center justify-center text-[10px] font-bold text-muted-foreground";
            fallback.innerText = item.name.substring(0, 2).toUpperCase();
            parent.insertBefore(fallback, img);
          }
        }}
      />
    </div>
    <span className="text-[10px] sm:text-[11px] font-bold text-foreground text-center truncate w-full">
      {item.name}
    </span>
  </div>
);

const MarqueeSection = ({
  title,
  items,
  direction = "left",
  speed = "28s",
}: {
  title: string;
  items: TechItem[];
  direction?: "left" | "right";
  speed?: string;
}) => {
  const list = [...items, ...items];
  return (
    <div className="studio-bento-card p-3.5 sm:p-6 space-y-3 sm:space-y-5">
      <div className="flex items-center gap-2 px-1">
        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "var(--p-accent)" }} />
        <h3 className="font-heading font-extrabold text-foreground text-[11px] sm:text-xs uppercase tracking-wider m-0">
          {title}
        </h3>
      </div>
      <div className="marquee-track-container marquee-wrapper py-1 sm:py-2">
        <div
          className="marquee-track px-2"
          style={{
            animation: `marquee-scroll ${speed} linear infinite`,
            animationDirection: direction === "right" ? "reverse" : "normal",
          }}
        >
          {list.map((item, i) => (
            <MarqueeItem key={`${item.slug}-${i}`} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
};

const TechCard = ({ item, idx }: { item: TechItem; idx: number }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: idx * 0.025, duration: 0.35 }}
      className="group studio-bento-card studio-bento-card-hover flex flex-col justify-between gap-2 sm:gap-3 p-2.5 sm:p-4 cursor-pointer h-full"
    >
      <div className="space-y-1.5 sm:space-y-2.5">
        <div className="flex items-center gap-2 sm:gap-2.5">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-[10px] sm:rounded-[14px] bg-secondary border border-border flex items-center justify-center p-1.5 sm:p-2 flex-shrink-0 group-hover:scale-105 transition-transform duration-300">
            <img
              src={getIconUrl(item.slug, item.hex)}
              alt={item.name}
              className="w-full h-full object-contain"
              loading="lazy"
              onError={(e) => {
                const img = e.currentTarget;
                img.style.display = "none";
                const parent = img.parentElement;
                if (parent && !parent.querySelector(".fallback-icon")) {
                  const fallback = document.createElement("div");
                  fallback.className =
                    "fallback-icon w-full h-full flex items-center justify-center text-[10px] sm:text-xs font-bold text-muted-foreground";
                  fallback.innerText = item.name.substring(0, 2).toUpperCase();
                  parent.appendChild(fallback);
                }
              }}
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1.5">
              <h4 className="font-heading font-bold text-foreground text-xs sm:text-[13.5px] truncate m-0">
                {item.name}
              </h4>
              {item.tag && (
                <span className="hidden sm:inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-secondary border border-border text-muted-foreground shrink-0">
                  {item.tag}
                </span>
              )}
            </div>
            <span className="text-[10px] sm:text-[11px] font-medium text-muted-foreground block mt-0.5 truncate">
              {item.level} <span className="hidden sm:inline">· Proficient</span>
            </span>
          </div>
        </div>

        <p className="text-[10.5px] sm:text-xs text-muted-foreground leading-snug sm:leading-relaxed line-clamp-2 m-0">
          {item.desc}
        </p>
      </div>

      {/* Finexy Diagonal Hatched Progress Bar */}
      <div className="w-full h-1.5 sm:h-2 studio-hatched-track rounded-full overflow-hidden p-[1px] sm:p-[1.5px]">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: item.level }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.08, ease: "easeOut" }}
          className="h-full rounded-full studio-accent-fill"
        />
      </div>
    </motion.div>
  );
};

const Skills = () => {
  const { t } = useTranslation();
  const [activeCategory, setActiveCategory] = useState<"programming" | "tools" | "soft">("programming");
  const [viewMode, setViewMode] = useState<"grid" | "marquee">("grid");
  const [showAll, setShowAll] = useState(false);
  const [selectedTag, setSelectedTag] = useState<string>("All");

  const GRID_ROW_LIMIT = 12;

  const progTags = ["All", "Frontend", "Backend", "Database", "Languages"];
  const toolTags = ["All", "Management", "DevOps & Cloud", "Tools & IDE"];

  const filteredProgramming =
    selectedTag === "All"
      ? programmingIcons
      : programmingIcons.filter((item) => item.tag === selectedTag);

  const filteredTools =
    selectedTag === "All"
      ? toolIcons
      : toolIcons.filter((item) => item.tag === selectedTag);

  return (
    <section id="skills" className="py-5 sm:py-12 bg-background relative overflow-hidden text-left">
      <div className="container mx-auto px-3.5 sm:px-6 relative z-10 max-w-6xl">
        <SectionHeader
          icon={<Cpu size={18} />}
          title={
            <>
              {t("Skills & Tech Stack").split(" & ")[0]} &amp;{" "}
              <span className="text-gradient">
                {t("Skills & Tech Stack").split(" & ")[1] || "Tech Stack"}
              </span>
            </>
          }
          className="mb-4 sm:mb-6"
        />

        {/* Single-Row Compact Studio Capsule Control Bar */}
        <AnimatedSection delay={0.05}>
          <div className="max-w-6xl mx-auto space-y-2 sm:space-y-3 mb-4 sm:mb-6">
            <div className="flex flex-row items-center justify-between gap-1.5 sm:gap-3 p-1 sm:p-1.5 rounded-full bg-card border border-border shadow-2xs">
              {/* Category Pill Tabs */}
              <div className="relative flex-1 min-w-0 flex overflow-x-auto no-scrollbar scroll-smooth items-center gap-0.5 sm:gap-1 flex-nowrap">
                {(
                  [
                    {
                      id: "programming",
                      label: t("Programming & Frameworks").split(" & ")[0],
                      icon: <Cpu size={12.5} />,
                    },
                    {
                      id: "tools",
                      label: t("Tools & Environment").split(" & ")[0],
                      icon: <Layers size={12.5} />,
                    },
                    {
                      id: "soft",
                      label: t("Soft Skills").split(" & ")[0] || "Soft Skills",
                      icon: <Award size={12.5} />,
                    },
                  ] as const
                ).map((cat) => {
                  const active = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setActiveCategory(cat.id);
                        setSelectedTag("All");
                      }}
                      className={`relative flex items-center gap-1.5 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-bold transition-colors duration-200 shrink-0 whitespace-nowrap cursor-pointer ${
                        active
                          ? "text-[var(--p-obsidian-on)]"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {active && (
                        <motion.div
                          layoutId="skillsActiveCategoryPill"
                          className="absolute inset-0 rounded-full bg-[var(--p-obsidian)] shadow-xs z-0"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-1 sm:gap-1.5">
                        {cat.icon}
                        <span>{cat.label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* View Layout Toggle (Compact Icon-Only on Mobile, Labeled on sm+) */}
              {activeCategory !== "soft" && (
                <div className="flex items-center gap-0.5 sm:gap-1 p-0.5 sm:p-1 rounded-full bg-secondary border border-border shrink-0">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className={`w-7 h-7 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      viewMode === "grid"
                        ? "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] shadow-2xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                    title="Grid Dashboard"
                    aria-label="Grid view"
                  >
                    <LayoutGrid size={12.5} />
                    <span className="hidden sm:inline">Grid</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("marquee")}
                    className={`w-7 h-7 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      viewMode === "marquee"
                        ? "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] shadow-2xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                    title="Scrolling Marquee"
                    aria-label="Marquee view"
                  >
                    <RefreshCw size={12.5} />
                    <span className="hidden sm:inline">Marquee</span>
                  </button>
                </div>
              )}
            </div>

            {/* Sub-category Tag Pills */}
            {viewMode === "grid" && activeCategory !== "soft" && (
              <div className="flex overflow-x-auto no-scrollbar scroll-smooth items-center justify-start gap-1 sm:gap-1.5 pt-0.5 flex-nowrap">
                <span className="text-[11px] font-bold text-muted-foreground mr-0.5 sm:mr-1 flex items-center gap-1 shrink-0 pl-0.5">
                  <Search size={11.5} />
                  <span className="hidden sm:inline">Filter:</span>
                </span>
                {(activeCategory === "programming" ? progTags : toolTags).map((tag) => {
                  const active = selectedTag === tag;
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedTag(tag)}
                      className={`px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition-all duration-200 border shrink-0 whitespace-nowrap cursor-pointer ${
                        active
                          ? "studio-btn-accent border-transparent"
                          : "bg-card text-muted-foreground border-border hover:text-foreground"
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </AnimatedSection>

        {/* Content Render Panel */}
        <div className="max-w-6xl mx-auto">
          <AnimatePresence mode="wait">
            {activeCategory === "programming" && (
              <motion.div
                key="programming"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                {viewMode === "grid" ? (
                  <>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
                      {(showAll
                        ? filteredProgramming
                        : filteredProgramming.slice(0, GRID_ROW_LIMIT)
                      ).map((item, idx) => (
                        <TechCard key={item.name} item={item} idx={idx} />
                      ))}
                    </div>
                    {filteredProgramming.length > GRID_ROW_LIMIT && (
                      <div className="flex justify-center mt-5 sm:mt-8">
                        <button
                          type="button"
                          onClick={() => setShowAll(!showAll)}
                          className="studio-btn-obsidian px-5 sm:px-6 py-2 sm:py-2.5 text-[11.5px] sm:text-xs cursor-pointer"
                        >
                          <span>{showAll ? t("Show Less") : t("View All")}</span>
                          {showAll ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <MarqueeSection
                    title={t("Programming & Frameworks")}
                    items={filteredProgramming}
                    speed="32s"
                  />
                )}
              </motion.div>
            )}

            {activeCategory === "tools" && (
              <motion.div
                key="tools"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                {viewMode === "grid" ? (
                  <>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
                      {(showAll
                        ? filteredTools
                        : filteredTools.slice(0, GRID_ROW_LIMIT)
                      ).map((item, idx) => (
                        <TechCard key={item.name} item={item} idx={idx} />
                      ))}
                    </div>
                    {filteredTools.length > GRID_ROW_LIMIT && (
                      <div className="flex justify-center mt-5 sm:mt-8">
                        <button
                          type="button"
                          onClick={() => setShowAll(!showAll)}
                          className="studio-btn-obsidian px-5 sm:px-6 py-2 sm:py-2.5 text-[11.5px] sm:text-xs cursor-pointer"
                        >
                          <span>{showAll ? t("Show Less") : t("View All")}</span>
                          {showAll ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <MarqueeSection
                    title={t("Tools & Environment")}
                    items={filteredTools}
                    direction="right"
                    speed="35s"
                  />
                )}
              </motion.div>
            )}

            {activeCategory === "soft" && (
              <motion.div
                key="soft"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
                  {softSkillsData.map((s, i) => (
                    <motion.div
                      key={s.name}
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.04 }}
                      className="studio-bento-card studio-bento-card-hover flex flex-col gap-2 sm:gap-2.5 p-3.5 sm:p-5 h-full"
                    >
                      <div className="flex items-center gap-2.5 sm:gap-3">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-[10px] sm:rounded-[14px] bg-secondary border border-border flex items-center justify-center text-base sm:text-lg flex-shrink-0">
                          {s.icon}
                        </div>
                        <h4 className="text-xs sm:text-[13.5px] font-bold text-foreground leading-snug m-0">
                          {t(s.name)}
                        </h4>
                      </div>
                      <p className="text-[11px] sm:text-xs text-muted-foreground leading-relaxed m-0">
                        {s.desc}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default Skills;
