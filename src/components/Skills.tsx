import { motion, AnimatePresence } from "framer-motion";
import AnimatedSection from "./AnimatedSection";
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
  CheckCircle2,
  Workflow,
  Sparkles,
} from "lucide-react";
import SpatialTiltCard from "./SpatialTiltCard";

/* ── Icon Utilities ────────────────────────────────── */
const getIconUrl = (slug: string, hex: string) => {
  if (slug === "css3") return "/css3.png";
  if (slug === "java") return "/java.png";
  if (slug === "visualstudiocode") return "/vs-code.png";
  if (slug === "microsoftazure") return "/azure.svg";
  return `https://cdn.simpleicons.org/${slug}/${hex.toLowerCase()}`;
};

interface TechItem {
  name: string;
  slug: string;
  hex: string;
  category: string;
  useCase: string;
  tag: string;
}

const programmingIcons: TechItem[] = [
  { name: "TypeScript", slug: "typescript", hex: "3178c6", category: "Language Core", useCase: "Strict type safety & enterprise systems", tag: "Frontend" },
  { name: "React", slug: "react", hex: "61dafb", category: "Frontend Framework", useCase: "Component architecture & interactive SPAs", tag: "Frontend" },
  { name: "Next.js", slug: "nextdotjs", hex: "000000", category: "Fullstack Architecture", useCase: "SSR, ISR & production web platforms", tag: "Frontend" },
  { name: "Laravel", slug: "laravel", hex: "ff2d20", category: "Backend Engine", useCase: "Enterprise MVC & RESTful backends", tag: "Backend" },
  { name: "PHP", slug: "php", hex: "777bb4", category: "Backend Language", useCase: "Server scripts & API orchestration", tag: "Backend" },
  { name: "Express.js", slug: "express", hex: "000000", category: "Microservices", useCase: "Lightweight Node.js APIs & routing", tag: "Backend" },
  { name: "NestJS", slug: "nestjs", hex: "ea2845", category: "Progressive Backend", useCase: "Enterprise scalable microservice architecture", tag: "Backend" },
  { name: "MySQL", slug: "mysql", hex: "00618a", category: "Relational DB", useCase: "Structured data storage & ACID transactions", tag: "Database" },
  { name: "PostgreSQL", slug: "postgresql", hex: "4169e1", category: "Advanced DB", useCase: "Complex relational queries & indexing", tag: "Database" },
  { name: "Supabase", slug: "supabase", hex: "3ecf8e", category: "Cloud BaaS", useCase: "Realtime data sync, Auth & Postgres storage", tag: "Database" },
  { name: "MongoDB", slug: "mongodb", hex: "47a248", category: "NoSQL Storage", useCase: "Flexible document-based collections", tag: "Database" },
  { name: "Tailwind CSS", slug: "tailwindcss", hex: "06b6d4", category: "Design System", useCase: "Rapid utility-first UI/UX implementations", tag: "Frontend" },
  { name: "JavaScript", slug: "javascript", hex: "f7df1e", category: "Core Web Language", useCase: "DOM manipulation & asynchronous logic", tag: "Frontend" },
  { name: "CSS3", slug: "css3", hex: "1572b6", category: "Styling & Layout", useCase: "Flexbox, modern CSS Grid & animations", tag: "Frontend" },
  { name: "HTML5", slug: "html5", hex: "e34f26", category: "Markup Standard", useCase: "Semantic document structure & accessibility", tag: "Frontend" },
  { name: "Python", slug: "python", hex: "3776ab", category: "AI & Scripting", useCase: "Data processing, ML modeling & automation", tag: "Languages" },
  { name: "Java", slug: "java", hex: "f8981d", category: "OOP Language", useCase: "Enterprise logic & object design patterns", tag: "Languages" },
  { name: "C++", slug: "cplusplus", hex: "0052cc", category: "Systems Core", useCase: "Data structures & performance computing", tag: "Languages" },
  { name: "Vite", slug: "vite", hex: "646cff", category: "Build Tooling", useCase: "Lightning-fast HMR & optimized bundles", tag: "Frontend" },
  { name: "Bootstrap", slug: "bootstrap", hex: "7952b3", category: "CSS Toolkit", useCase: "Responsive grid layouts & prototypes", tag: "Frontend" },
];

const toolIcons: TechItem[] = [
  { name: "Jira", slug: "jira", hex: "0052cc", category: "Agile Leadership", useCase: "Sprint planning, backlog grooming & burndown", tag: "Management" },
  { name: "Trello", slug: "trello", hex: "0052cc", category: "Kanban System", useCase: "Visual task prioritization & team workflows", tag: "Management" },
  { name: "Notion", slug: "notion", hex: "000000", category: "Knowledge Base", useCase: "Product specs, meeting wikis & documentation", tag: "Management" },
  { name: "GitHub", slug: "github", hex: "181717", category: "CI/CD & Versioning", useCase: "Git workflows, branch protection & releases", tag: "DevOps & Cloud" },
  { name: "Docker", slug: "docker", hex: "2496ed", category: "Containerization", useCase: "Isolated multi-container microservice runtime", tag: "DevOps & Cloud" },
  { name: "Microsoft Azure", slug: "microsoftazure", hex: "0089d6", category: "Cloud Infrastructure", useCase: "App Services, serverless & managed DB hosting", tag: "DevOps & Cloud" },
  { name: "VS Code", slug: "visualstudiocode", hex: "007acc", category: "Development IDE", useCase: "Primary coding environment & debugger setups", tag: "Tools & IDE" },
  { name: "Git", slug: "git", hex: "f05032", category: "Source Control", useCase: "Branching strategies, merging & release trees", tag: "DevOps & Cloud" },
  { name: "Laragon", slug: "laragon", hex: "066666", category: "Local Environment", useCase: "Rapid local web stack orchestration", tag: "Tools & IDE" },
  { name: "Google Colab", slug: "googlecolab", hex: "f9ab00", category: "Cloud AI Notebooks", useCase: "Interactive GPU training & Python analysis", tag: "Tools & IDE" },
  { name: "Ollama", slug: "ollama", hex: "000000", category: "Local AI Runtime", useCase: "On-premise LLM inference & RAG pipelines", tag: "Tools & IDE" },
];

const softSkillsData = [
  { icon: "🎯", name: "Project & Stakeholder Management", category: "Leadership", desc: "Leading cross-functional sprints, managing stakeholder expectations, and defining scope metrics." },
  { icon: "⚠️", name: "Risk Management", category: "Strategy", desc: "Identifying bottlenecks early, scheduling buffer slack, and drafting proactive mitigation plans." },
  { icon: "📊", name: "Strategic Planning", category: "Business", desc: "Aligning software architecture with company OKRs and user retention metrics." },
  { icon: "👥", name: "Agile Leadership", category: "Management", desc: "Mentoring engineers, facilitating standups, and fostering clear delegation." },
  { icon: "🔗", name: "Cross-functional Collaboration", category: "Teamwork", desc: "Bridging UI/UX designers, developers, and product analysts seamlessly." },
  { icon: "💬", name: "Clear Communication", category: "Soft Skill", desc: "Active listening, transparent status reports, and comprehensive system documentation." },
  { icon: "🧠", name: "Analytical Problem Solving", category: "Engineering", desc: "Diagnosing edge-case bugs, profiling bottlenecks, and architecting scalable systems." },
  { icon: "💡", name: "Innovation & MVP Prototyping", category: "Product", desc: "Rapidly validating product hypotheses with functional MVPs." },
  { icon: "🛡️", name: "Security & Governance", category: "Operations", desc: "Implementing robust RBAC authorization, token encryption, and audit logging." },
];

/* ── 3D Spatial Tilt Tech Card ────────────────────────── */
const TechCard = ({ item, idx }: { item: TechItem; idx: number }) => {
  const brandColor = `#${item.hex}`;
  const isDarkHex = item.hex === "000000" || item.hex === "181717";
  const displayColor = isDarkHex ? "hsl(var(--primary))" : brandColor;

  return (
    <SpatialTiltCard maxTilt={9} className="h-full">
      <div
        className="group relative flex flex-col justify-between h-full p-5 rounded-2xl bento-card transition-all duration-300"
        onMouseEnter={(e) => {
          if (!isDarkHex) {
            e.currentTarget.style.borderColor = `${brandColor}60`;
            e.currentTarget.style.boxShadow = `0 14px 30px ${brandColor}18, 0 0 0 1px ${brandColor}20`;
          } else {
            e.currentTarget.style.borderColor = "hsl(var(--primary) / 0.5)";
            e.currentTarget.style.boxShadow = "0 14px 30px hsl(var(--primary) / 0.15)";
          }
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = "";
          e.currentTarget.style.boxShadow = "";
        }}
      >
        <div style={{ transform: "translateZ(20px)" }} className="space-y-3.5">
          {/* Top Row: Icon + Category Badge */}
          <div className="flex items-start justify-between gap-2">
            <div
              className="w-12 h-12 rounded-xl bg-secondary/80 flex items-center justify-center p-2.5 flex-shrink-0 group-hover:scale-105 transition-transform duration-300 shadow-sm"
              style={{
                background: isDarkHex ? "hsl(var(--secondary))" : `${brandColor}14`,
              }}
            >
              <img
                src={getIconUrl(item.slug, item.hex)}
                alt={item.name}
                className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
                loading="lazy"
                onError={(e) => {
                  const img = e.currentTarget;
                  img.style.display = "none";
                  const parent = img.parentElement;
                  if (parent && !parent.querySelector(".fallback-icon")) {
                    const fallback = document.createElement("div");
                    fallback.className =
                      "fallback-icon w-full h-full rounded-lg bg-secondary flex items-center justify-center text-xs font-bold text-muted-foreground";
                    fallback.innerText = item.name.substring(0, 2).toUpperCase();
                    parent.appendChild(fallback);
                  }
                }}
              />
            </div>

            <span className="text-[9.5px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 shrink-0">
              {item.category}
            </span>
          </div>

          {/* Name & Tag */}
          <div>
            <div className="flex items-center gap-1.5">
              <h4 className="font-heading font-bold text-foreground text-base tracking-tight group-hover:text-primary transition-colors">
                {item.name}
              </h4>
            </div>
            <span className="text-[10px] font-mono text-muted-foreground font-medium">
              Area: {item.tag}
            </span>
          </div>
        </div>

        {/* Use-Case Badge */}
        <div style={{ transform: "translateZ(25px)" }} className="mt-4 pt-3 border-t border-border/60">
          <div className="flex items-start gap-1.5">
            <Workflow size={12} className="text-primary shrink-0 mt-0.5" />
            <p className="text-[11.5px] text-muted-foreground leading-snug font-medium line-clamp-2">
              <span className="font-semibold text-foreground/85">Use Case: </span>
              {item.useCase}
            </p>
          </div>
        </div>
      </div>
    </SpatialTiltCard>
  );
};

/* ── Main Skills Component ────────────────────────── */
export const Skills = () => {
  const { t } = useTranslation();
  const [activeCategory, setActiveCategory] = useState<
    "programming" | "tools" | "soft"
  >("programming");
  const [viewMode, setViewMode] = useState<"grid" | "marquee">("grid");
  const [showAll, setShowAll] = useState(false);
  const [selectedTag, setSelectedTag] = useState<string>("All");

  const GRID_ROW_LIMIT = 8;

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
    <section
      id="skills-section"
      className="py-24 bg-background relative overflow-hidden text-left border-t border-border/30"
    >
      {/* Background Dot Grid */}
      <div className="absolute inset-0 bg-grid pointer-events-none opacity-40" />

      {/* Ambient Glow Orbs */}
      <div className="absolute top-10 left-[10%] w-[350px] h-[350px] rounded-full bg-blue-500/5 dark:bg-cyan-500/5 blur-[90px] pointer-events-none" />
      <div className="absolute bottom-10 right-[10%] w-[300px] h-[300px] rounded-full bg-amber-500/5 dark:bg-emerald-500/5 blur-[80px] pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 relative z-10 max-w-6xl">
        {/* Section Header */}
        <AnimatedSection>
          <div className="text-center mb-12 relative">
            <span className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold mb-3 border bg-primary/10 border-primary/25 text-primary">
              <Award size={13} className="text-primary" />
              <span>CORE ARCHITECTURE</span>
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
              Tech Stack &{" "}
              <span className="bg-gradient-to-r from-blue-600 via-sky-500 to-indigo-600 dark:from-cyan-400 dark:via-teal-400 dark:to-emerald-400 bg-clip-text text-transparent">
                Capabilities
              </span>
            </h2>
            <p className="text-muted-foreground mt-2 text-sm max-w-lg mx-auto">
              Modular production-tested technologies categorized by enterprise application and high-impact use cases.
            </p>
          </div>
        </AnimatedSection>

        {/* Dashboard Navigation */}
        <AnimatedSection delay={0.08}>
          <div className="max-w-6xl mx-auto space-y-4 mb-10">
            {/* Category Switcher bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-2 rounded-2xl bg-secondary/50 border border-border/60 backdrop-blur-sm shadow-sm">
              <div className="relative flex overflow-x-auto no-scrollbar scroll-smooth items-center gap-1.5 w-full sm:w-auto justify-start flex-nowrap shrink-0">
                {[
                  {
                    id: "programming",
                    label: "Programming & Frameworks",
                    icon: <Cpu size={14} />,
                  },
                  {
                    id: "tools",
                    label: "Tools & DevOps",
                    icon: <Layers size={14} />,
                  },
                  {
                    id: "soft",
                    label: "Leadership & Management",
                    icon: <Award size={14} />,
                  },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setActiveCategory(cat.id as any);
                      setSelectedTag("All");
                    }}
                    className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors duration-300 shrink-0 whitespace-nowrap ${
                      activeCategory === cat.id
                        ? "text-primary-foreground font-black"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {activeCategory === cat.id && (
                      <motion.div
                        layoutId="skillsActiveCategoryPill"
                        className="absolute inset-0 rounded-xl bg-primary shadow-md shadow-primary/20 z-0"
                        transition={{ type: "spring", stiffness: 400, damping: 35 }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-2">
                      {cat.icon}
                      {cat.label}
                    </span>
                  </button>
                ))}
              </div>

              {/* View Layout Toggle */}
              {activeCategory !== "soft" && (
                <div className="flex items-center gap-1 p-1 rounded-xl bg-background border border-border/60 shrink-0">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                      viewMode === "grid"
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <LayoutGrid size={14} />
                    <span>3D Grid</span>
                  </button>
                </div>
              )}
            </div>

            {/* Filter tags */}
            {viewMode === "grid" && activeCategory !== "soft" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex overflow-x-auto no-scrollbar scroll-smooth items-center justify-start gap-1.5 pt-1 flex-nowrap shrink-0 max-w-full min-w-0"
              >
                <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-muted-foreground mr-1 flex items-center gap-1 shrink-0">
                  <Search size={11} /> Filter:
                </span>
                {(activeCategory === "programming" ? progTags : toolTags).map(
                  (tag) => (
                    <button
                      key={tag}
                      onClick={() => setSelectedTag(tag)}
                      className={`px-3 py-1 rounded-full text-[10.5px] font-bold font-mono transition-all duration-300 border shrink-0 whitespace-nowrap ${
                        selectedTag === tag
                          ? "bg-primary/15 text-primary border-primary/40 shadow-sm"
                          : "bg-card text-muted-foreground border-border/60 hover:text-foreground"
                      }`}
                    >
                      {tag}
                    </button>
                  )
                )}
              </motion.div>
            )}
          </div>
        </AnimatedSection>

        {/* Content Render Panel */}
        <div className="max-w-6xl mx-auto">
          <AnimatePresence mode="wait">
            {/* Category 1: PROGRAMMING */}
            {activeCategory === "programming" && (
              <motion.div
                key="programming"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                  {(showAll
                    ? filteredProgramming
                    : filteredProgramming.slice(0, GRID_ROW_LIMIT)
                  ).map((item, idx) => (
                    <TechCard key={item.name} item={item} idx={idx} />
                  ))}
                </div>
                {filteredProgramming.length > GRID_ROW_LIMIT && (
                  <div className="flex justify-center mt-8">
                    <button
                      onClick={() => setShowAll(!showAll)}
                      className="group flex items-center gap-2 px-6 py-2.5 rounded-full border border-border bg-card hover:border-primary/50 hover:shadow-lg transition-all duration-300 text-xs font-bold text-muted-foreground hover:text-primary"
                    >
                      {showAll ? "Show Less" : `View All (${filteredProgramming.length} Techs)`}
                      {showAll ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                  </div>
                )}
              </motion.div>
            )}

            {/* Category 2: TOOLS & DEV */}
            {activeCategory === "tools" && (
              <motion.div
                key="tools"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                  {(showAll
                    ? filteredTools
                    : filteredTools.slice(0, GRID_ROW_LIMIT)
                  ).map((item, idx) => (
                    <TechCard key={item.name} item={item} idx={idx} />
                  ))}
                </div>
                {filteredTools.length > GRID_ROW_LIMIT && (
                  <div className="flex justify-center mt-8">
                    <button
                      onClick={() => setShowAll(!showAll)}
                      className="group flex items-center gap-2 px-6 py-2.5 rounded-full border border-border bg-card hover:border-primary/50 hover:shadow-lg transition-all duration-300 text-xs font-bold text-muted-foreground hover:text-primary"
                    >
                      {showAll ? "Show Less" : `View All (${filteredTools.length} Tools)`}
                      {showAll ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                  </div>
                )}
              </motion.div>
            )}

            {/* Category 3: SOFT SKILLS & MANAGEMENT */}
            {activeCategory === "soft" && (
              <motion.div
                key="soft"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                  {softSkillsData.map((s, i) => (
                    <SpatialTiltCard key={s.name} maxTilt={8} className="h-full">
                      <div className="group flex flex-col justify-between h-full p-6 rounded-2xl bento-card transition-all duration-300">
                        <div style={{ transform: "translateZ(20px)" }} className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-2xl shrink-0 group-hover:scale-110 transition-transform">
                              {s.icon}
                            </div>
                            <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                              {s.category}
                            </span>
                          </div>
                          <h4 className="text-base font-heading font-bold text-foreground leading-snug group-hover:text-primary transition-colors">
                            {s.name}
                          </h4>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            {s.desc}
                          </p>
                        </div>
                      </div>
                    </SpatialTiltCard>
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
