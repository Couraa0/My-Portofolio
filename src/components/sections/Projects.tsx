import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ExternalLink,
  Github,
  FolderKanban,
  Star,
  ChevronLeft,
  Cpu,
  Layers,
  Sparkles,
  X,
  CheckCircle2,
  ArrowUpRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import AnimatedSection from "@/components/common/AnimatedSection";
import SectionHeader from "@/components/common/SectionHeader";
import { ProjectGridSkeleton } from "@/components/skeletons/PageSkeletons";
import { getProjects, getProjectCategories, type Project as DBProject } from "@/lib/supabase";
import { FeaturedProjects } from "@/components/sections/FeaturedProjects";

export interface Project {
  id: string;
  title: string;
  category: string[];
  description: string;
  role?: string;
  tech: string[];
  liveUrl?: string;
  githubUrl?: string;
  featured?: boolean;
  color?: string;
  image?: string;
  liveUrlLabel?: string;
  additionalDesc?: string;
  projectOutput?: string[];
}

export function adaptProject(p: DBProject): Project {
  return {
    id: p.id!,
    title: p.title,
    category: Array.isArray(p.category)
      ? p.category
      : typeof p.category === "string"
        ? [p.category]
        : [],
    description: p.description,
    role: p.role,
    tech: p.tech || [],
    liveUrl: p.live_url,
    githubUrl: p.github_url,
    featured: p.featured,
    color: p.color,
    image: p.image_url,
    liveUrlLabel: p.live_url_label,
    additionalDesc: p.additional_desc,
    projectOutput: p.project_output,
  };
}

export const colorMap: Record<
  string,
  { bg: string; text: string; border: string; hoverBorder: string; glow: string }
> = {
  emerald: {
    bg: "bg-secondary text-foreground border border-border",
    text: "text-foreground",
    border: "border-border",
    hoverBorder: "",
    glow: "rgba(16, 185, 129, 0.16)",
  },
  cyan: {
    bg: "bg-secondary text-foreground border border-border",
    text: "text-foreground",
    border: "border-border",
    hoverBorder: "",
    glow: "rgba(14, 165, 233, 0.16)",
  },
  violet: {
    bg: "bg-secondary text-foreground border border-border",
    text: "text-foreground",
    border: "border-border",
    hoverBorder: "",
    glow: "rgba(255, 87, 36, 0.16)",
  },
  rose: {
    bg: "bg-secondary text-foreground border border-border",
    text: "text-foreground",
    border: "border-border",
    hoverBorder: "",
    glow: "rgba(244, 63, 94, 0.16)",
  },
  amber: {
    bg: "bg-secondary text-foreground border border-border",
    text: "text-foreground",
    border: "border-border",
    hoverBorder: "",
    glow: "rgba(245, 158, 11, 0.16)",
  },
  indigo: {
    bg: "bg-secondary text-foreground border border-border",
    text: "text-foreground",
    border: "border-border",
    hoverBorder: "",
    glow: "rgba(24, 24, 27, 0.16)",
  },
  default: {
    bg: "bg-secondary text-foreground border border-border",
    text: "text-foreground",
    border: "border-border",
    hoverBorder: "",
    glow: "rgba(255, 87, 36, 0.16)",
  },
};

const Projects = () => {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<string>("All");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [categories, setCategories] = useState<string[]>(["All"]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getProjects(), getProjectCategories()])
      .then(([projectsData, categoriesData]) => {
        const mapped = projectsData.map(adaptProject);

        const customOrder = ["Website", "Mobile", "Business", "IOT"];
        const catNames = categoriesData
          .map((c) => c.name)
          .sort((a, b) => {
            const aIdx = customOrder.findIndex((cat) => cat.toLowerCase() === a.toLowerCase());
            const bIdx = customOrder.findIndex((cat) => cat.toLowerCase() === b.toLowerCase());
            const aPriority = aIdx !== -1 ? aIdx : 99;
            const bPriority = bIdx !== -1 ? bIdx : 99;
            if (aPriority !== bPriority) return aPriority - bPriority;
            return a.localeCompare(b);
          });

        setCategories(["All", ...catNames]);

        const categoryPriority: Record<string, number> = {};
        catNames.forEach((cat, index) => {
          categoryPriority[cat] = index + 1;
        });

        mapped.sort((a, b) => {
          const aCat = a.category && a.category.length > 0 ? a.category[0] : "";
          const bCat = b.category && b.category.length > 0 ? b.category[0] : "";

          const aPriority = categoryPriority[aCat] || 99;
          const bPriority = categoryPriority[bCat] || 99;
          if (aPriority !== bPriority) return aPriority - bPriority;

          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;

          return a.title.localeCompare(b.title);
        });
        setProjects(mapped);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (selectedProject) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [selectedProject]);

  const filtered =
    filter === "All"
      ? projects
      : projects.filter((p) => (p.category || []).includes(filter));

  return (
    <section
      id="projects"
      className="studio-page-ambient pt-[64px] sm:pt-24 lg:pt-[104px] pb-8 sm:pb-16 bg-background relative z-10 min-h-screen text-left"
    >
      <div className="container mx-auto px-3.5 sm:px-6 max-w-6xl relative z-10">
        <SectionHeader
          icon={<FolderKanban size={18} />}
          title={t("Projects")}
          subtitle={t("Projects Header Desc")}
          mascotSrc="/Coura - Peak.webp"
          mascotAlt="Coura mascot peeking"
          className="mb-4 sm:mb-7"
        />

        {/* Featured Projects Spotlight */}
        <div className="mb-7 hidden md:block">
          <FeaturedProjects hideHeader={true} />
        </div>

        {/* Single-Row Studio Capsule Category Filter Bar */}
        <AnimatedSection delay={0.08}>
          <div className="flex flex-row items-center justify-between gap-1.5 sm:gap-2.5 mb-4 sm:mb-6 p-1 sm:p-1.5 rounded-full bg-card border border-border shadow-2xs">
            <div className="relative flex-1 min-w-0 flex overflow-x-auto no-scrollbar scroll-smooth gap-0.5 sm:gap-1 justify-start items-center flex-nowrap">
              {categories.map((f) => {
                const active = filter === f;
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    className={`relative flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-semibold transition-colors duration-200 shrink-0 whitespace-nowrap cursor-pointer ${
                      active
                        ? "text-[var(--p-obsidian-on)]"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {active && (
                      <motion.div
                        layoutId="projectFilterPill"
                        className="absolute inset-0 rounded-full bg-[var(--p-obsidian)] shadow-xs z-0"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1 sm:gap-1.5">
                      {f === "All" ? (
                        <Sparkles size={11.5} />
                      ) : (
                        <FolderKanban size={11.5} className="hidden sm:inline" />
                      )}
                      <span>{t(f)}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="text-[10.5px] sm:text-[11.5px] text-muted-foreground font-semibold flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-secondary border border-border shrink-0">
              <span
                className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full shrink-0"
                style={{ backgroundColor: "var(--p-accent)" }}
              />
              <span className="sm:hidden font-bold text-foreground">{filtered.length}</span>
              <span className="hidden sm:inline">
                Showing {filtered.length} {t("projects") || "projects"}
              </span>
            </div>
          </div>
        </AnimatedSection>

        {loading && <ProjectGridSkeleton count={6} />}

        {error && !loading && (
          <div className="studio-bento-card flex flex-col items-center justify-center gap-3 py-12 text-center p-6">
            <p className="text-sm text-muted-foreground">
              Daftar proyek juga dapat diakses melalui GitHub atau Official Link Hub.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <a
                href="https://github.com/Couraa0"
                target="_blank"
                rel="noopener noreferrer"
                className="studio-btn-obsidian px-5 py-2.5 text-xs"
              >
                <Github size={13} />
                <span>GitHub @Couraa0</span>
              </a>
              <Link to="/bio" className="studio-btn-secondary px-5 py-2.5 text-xs">
                <span>Official Link Hub</span>
                <ExternalLink size={13} />
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="studio-bento-card flex flex-col items-center justify-center gap-3 py-14 text-center p-6 max-w-lg mx-auto">
            <FolderKanban size={32} className="text-muted-foreground/50" />
            <p className="text-xs sm:text-sm font-semibold text-muted-foreground m-0">
              {t("No results found") || "Belum ada proyek pada kategori ini."}
            </p>
            {filter !== "All" && (
              <button
                type="button"
                onClick={() => setFilter("All")}
                className="studio-btn-obsidian px-4 py-2 text-xs cursor-pointer"
              >
                <span>{t("All")} Projects</span>
              </button>
            )}
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <AnimatePresence mode="wait">
            <motion.div
              key={filter}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5"
            >
              {filtered.map((project, i) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={i}
                  onClick={() => setSelectedProject(project)}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Executive Studio Case Study Modal (Native Bottom-Sheet on Mobile) */}
      {createPortal(
        <AnimatePresence>
          {selectedProject && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProject(null)}
              className="fixed inset-0 z-[140] bg-black/55 backdrop-blur-sm overflow-y-auto p-0 sm:p-6 flex items-end sm:items-start justify-center"
            >
              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.98 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-4xl my-0 sm:my-10 studio-bento-card rounded-b-none sm:rounded-[26px] max-h-[90dvh] sm:max-h-none overflow-y-auto studio-bento-scroll p-4 sm:p-8 text-left space-y-4 sm:space-y-6"
              >
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-border">
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3 py-1 rounded-full text-[10.5px] font-bold studio-badge-accent">
                        {selectedProject.role || "Developer"}
                      </span>
                      {selectedProject.category.map((cat) => (
                        <span
                          key={cat}
                          className="px-3 py-1 rounded-full text-[10.5px] font-bold bg-secondary border border-border text-muted-foreground"
                        >
                          {t(cat)}
                        </span>
                      ))}
                    </div>
                    <h2 className="text-lg sm:text-xl lg:text-2xl font-heading font-extrabold text-foreground leading-tight m-0">
                      {selectedProject.title}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedProject(null)}
                    className="w-9 h-9 rounded-full bg-secondary hover:bg-[var(--p-obsidian)] text-foreground hover:text-[var(--p-obsidian-on)] border border-border flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                    aria-label="Close modal"
                  >
                    <X size={17} />
                  </button>
                </div>

                <div className="w-full relative rounded-[22px] overflow-hidden bg-secondary aspect-video border border-border">
                  {selectedProject.image ? (
                    <img
                      src={selectedProject.image}
                      alt={selectedProject.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground/45">
                      <FolderKanban size={56} className="mb-3" />
                      <span className="text-xs">{t("No preview image")}</span>
                    </div>
                  )}
                </div>

                <div className="grid md:grid-cols-12 gap-5">
                  <div className="md:col-span-8 space-y-4">
                    <div className="studio-subcard p-5 space-y-2">
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-foreground flex items-center gap-2 m-0">
                        <Layers size={14} style={{ color: "var(--p-accent)" }} />
                        <span>Project Overview</span>
                      </h3>
                      <p className="text-muted-foreground leading-relaxed text-sm whitespace-pre-wrap m-0">
                        {selectedProject.description}
                      </p>
                    </div>

                    {selectedProject.additionalDesc && (
                      <div className="studio-subcard p-5 space-y-2">
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-foreground flex items-center gap-2 m-0">
                          <Cpu size={14} style={{ color: "var(--p-accent)" }} />
                          <span>Approach &amp; Solution</span>
                        </h3>
                        <p className="text-muted-foreground leading-relaxed text-sm whitespace-pre-wrap m-0">
                          {selectedProject.additionalDesc}
                        </p>
                      </div>
                    )}

                    {selectedProject.projectOutput && selectedProject.projectOutput.length > 0 && (
                      <div className="studio-subcard p-5 space-y-3">
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-foreground flex items-center gap-2 m-0">
                          <Sparkles size={14} style={{ color: "var(--p-accent)" }} />
                          <span>{t("Key Features")}</span>
                        </h3>
                        <ul className="grid gap-2 text-xs sm:text-sm text-muted-foreground">
                          {selectedProject.projectOutput.map((output, idx) => (
                            <li key={idx} className="flex items-start gap-2.5">
                              <CheckCircle2
                                size={15}
                                className="shrink-0 mt-0.5 text-emerald-500"
                              />
                              <span className="leading-relaxed">{output}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="md:col-span-4 space-y-4">
                    <div className="studio-subcard p-5 space-y-3">
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-foreground m-0">
                        Tech Stack
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedProject.tech.map((tech) => (
                          <span
                            key={tech}
                            className="px-2.5 py-1 text-[11px] font-semibold bg-card text-foreground border border-border rounded-full"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="studio-subcard p-5 space-y-3">
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-foreground m-0">
                        Project Links
                      </h3>
                      <div className="flex flex-col gap-2.5">
                        {selectedProject.liveUrl && (
                          <a
                            href={selectedProject.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="studio-btn-accent px-4 py-2.5 text-xs justify-between"
                          >
                            <span>{selectedProject.liveUrlLabel || t("Live Demo")}</span>
                            <ExternalLink size={14} />
                          </a>
                        )}
                        {selectedProject.githubUrl && (
                          <a
                            href={selectedProject.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="studio-btn-obsidian px-4 py-2.5 text-xs justify-between"
                          >
                            <span>{t("Source Code")}</span>
                            <Github size={14} />
                          </a>
                        )}
                        {!selectedProject.liveUrl && !selectedProject.githubUrl && (
                          <p className="text-xs text-muted-foreground italic m-0">
                            {t("Private / Internal")}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-border flex justify-end">
                  <button
                    type="button"
                    onClick={() => setSelectedProject(null)}
                    className="studio-btn-obsidian px-6 py-2.5 text-xs cursor-pointer"
                  >
                    <ChevronLeft size={15} />
                    <span>{t("Back to Projects")}</span>
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </section>
  );
};

export const ProjectCard = ({
  project,
  index,
  onClick,
}: {
  project: Project;
  index: number;
  onClick: () => void;
}) => {
  const { t } = useTranslation();

  return (
    <AnimatedSection delay={index * 0.04} className="h-full">
      <div
        onClick={onClick}
        className="group studio-bento-card studio-bento-card-hover p-3 sm:p-3.5 flex flex-col h-full cursor-pointer"
      >
        {/* Rounded Cover Frame */}
        <div className="relative h-36 sm:h-44 rounded-[14px] sm:rounded-[18px] overflow-hidden bg-secondary border border-border flex items-center justify-center shrink-0">
          {project.image ? (
            <img
              src={project.image}
              alt={project.title}
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              loading="lazy"
            />
          ) : (
            <FolderKanban size={34} className="text-muted-foreground/35" />
          )}

          {project.featured && (
            <div className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 z-20">
              <span
                className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 rounded-full text-[9.5px] sm:text-[10px] font-bold shadow-xs"
                style={{
                  background: "var(--p-accent-gradient)",
                  color: "var(--p-accent-on)",
                }}
              >
                <Star size={9} fill="currentColor" strokeWidth={0} />
                <span>Featured</span>
              </span>
            </div>
          )}

          {project.category.length > 0 && (
            <div className="absolute bottom-2 left-2 sm:bottom-2.5 sm:left-2.5 z-20">
              <span className="inline-flex items-center px-2 sm:px-2.5 py-0.5 rounded-full text-[9.5px] sm:text-[10px] font-semibold bg-card/90 text-foreground backdrop-blur-md border border-border">
                {t(project.category[0])}
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="pt-3 sm:pt-3.5 px-0.5 sm:px-1 pb-0.5 flex flex-col flex-grow text-left">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="font-heading font-extrabold text-sm sm:text-base text-foreground line-clamp-1 m-0">
              {project.title}
            </h3>
            <ArrowUpRight
              size={14}
              className="text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-0.5"
            />
          </div>

          <p className="text-[11.5px] sm:text-xs text-muted-foreground line-clamp-2 sm:line-clamp-3 leading-relaxed mb-2.5 sm:mb-3.5">
            {project.description}
          </p>

          <div className="flex-1" />

          {/* Tech Stack Tags */}
          <div className="flex flex-wrap gap-1 sm:gap-1.5 pt-2.5 sm:pt-3 border-t border-border">
            {project.tech.slice(0, 3).map((tech) => (
              <span
                key={tech}
                className="px-2 sm:px-2.5 py-0.5 bg-secondary text-foreground border border-border text-[10px] sm:text-[10.5px] font-semibold rounded-full"
              >
                {tech}
              </span>
            ))}
            {project.tech.length > 3 && (
              <span className="px-2 sm:px-2.5 py-0.5 bg-secondary text-muted-foreground border border-border text-[10px] sm:text-[10.5px] font-semibold rounded-full">
                +{project.tech.length - 3}
              </span>
            )}
          </div>

          {/* Links Row */}
          {(project.githubUrl || project.liveUrl) && (
            <div className="flex items-center gap-2 mt-2.5 pt-0.5">
              {project.githubUrl && (
                <span
                  className="w-7 h-7 rounded-full bg-secondary border border-border flex items-center justify-center text-muted-foreground group-hover:text-foreground transition-colors"
                  title="Source Code"
                >
                  <Github size={13} />
                </span>
              )}
              {project.liveUrl && (
                <span className="ml-auto inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold studio-badge-accent">
                  <span>{project.liveUrlLabel || "Live Demo"}</span>
                  <ExternalLink size={10} />
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </AnimatedSection>
  );
};

export default Projects;
