import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Briefcase,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  ExternalLink,
  FolderKanban,
  Github,
  Globe,
  Layers,
  Lock,
  Maximize2,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import type { Project as DBProject } from "@/lib/supabase";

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

interface ProjectDetailModalProps {
  project: Project | null;
  projects?: Project[];
  onSelectProject?: (project: Project) => void;
  onClose: () => void;
}

/**
 * Executive Studio Case-Study Inspector Modal:
 * - Desktop: Bounded 2-column Bento dialog (Left: 16:10 interactive cover + quick metadata + Tech Stack;
 *   Right: Overview, Approach & Solution, Key Features) with pinned header & pinned footer action bar.
 * - Mobile: Smooth bottom-sheet with drag handle, pinned sticky header, compact subcards,
 *   safe-area pinned action dock, and tap-to-zoom image preview.
 */
export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  projects = [],
  onSelectProject,
  onClose,
}) => {
  const { t, i18n } = useTranslation();
  const isID = i18n.language?.startsWith("id");
  const [zoomOpen, setZoomOpen] = useState(false);

  const currentIndex =
    project && projects.length > 1
      ? projects.findIndex((item) => item.id === project.id)
      : -1;
  const canNavigate = currentIndex !== -1 && Boolean(onSelectProject) && projects.length > 1;

  const handlePrev = () => {
    if (!canNavigate || !onSelectProject) return;
    const prevIdx = (currentIndex - 1 + projects.length) % projects.length;
    setZoomOpen(false);
    onSelectProject(projects[prevIdx]);
  };

  const handleNext = () => {
    if (!canNavigate || !onSelectProject) return;
    const nextIdx = (currentIndex + 1) % projects.length;
    setZoomOpen(false);
    onSelectProject(projects[nextIdx]);
  };

  useEffect(() => {
    if (!project) {
      setZoomOpen(false);
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (zoomOpen) {
          setZoomOpen(false);
        } else {
          onClose();
        }
      } else if (!zoomOpen && canNavigate && e.key === "ArrowLeft") {
        const prevIdx = (currentIndex - 1 + projects.length) % projects.length;
        onSelectProject?.(projects[prevIdx]);
      } else if (!zoomOpen && canNavigate && e.key === "ArrowRight") {
        const nextIdx = (currentIndex + 1) % projects.length;
        onSelectProject?.(projects[nextIdx]);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [project, zoomOpen, canNavigate, currentIndex, projects, onSelectProject, onClose]);

  if (typeof document === "undefined") return null;

  const accessStatus = project?.liveUrl
    ? isID
      ? "Live Production"
      : "Live Production"
    : project?.githubUrl
      ? "Open Source"
      : isID
        ? "Sistem Internal"
        : "Private / Internal";

  return createPortal(
    <>
      <AnimatePresence>
        {project && (
          <motion.div
            key="project-detail-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-[140] bg-black/55 sm:backdrop-blur-[3px] flex items-end sm:items-center justify-center p-0 sm:p-5 lg:p-7"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-detail-title"
              data-testid="project-detail-modal"
              initial={{ opacity: 0, y: 24, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.985 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[940px] max-h-[89dvh] sm:max-h-[86vh] bg-card border border-border rounded-t-[24px] rounded-b-none sm:rounded-[26px] shadow-[0_28px_70px_-16px_rgba(15,23,42,0.32)] flex flex-col overflow-hidden text-left"
            >
              {/* ═══════════════ 1. PINNED STICKY HEADER ═══════════════ */}
              <div className="shrink-0 bg-card border-b border-border px-4 sm:px-6 pt-2.5 sm:pt-4 pb-3 sm:pb-4">
                {/* Mobile Bottom-Sheet Drag Pill */}
                <div
                  aria-hidden="true"
                  className="sm:hidden w-10 h-1 rounded-full bg-border mx-auto mb-2.5"
                />

                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {project.featured && (
                        <span
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold shadow-2xs"
                          style={{
                            background: "var(--p-accent-gradient)",
                            color: "var(--p-accent-on)",
                          }}
                        >
                          <Star size={9} fill="currentColor" strokeWidth={0} />
                          <span>Featured</span>
                        </span>
                      )}

                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[10.5px] font-bold studio-badge-accent">
                        <span>{project.role || "Developer"}</span>
                      </span>

                      {project.category.map((cat) => (
                        <span
                          key={cat}
                          className="px-2.5 py-0.5 rounded-full text-[10px] sm:text-[10.5px] font-semibold bg-secondary border border-border text-muted-foreground"
                        >
                          {t(cat)}
                        </span>
                      ))}
                    </div>

                    <h2
                      id="project-detail-title"
                      className="font-heading font-extrabold text-[16.5px] sm:text-xl lg:text-[22px] text-foreground leading-snug tracking-tight m-0"
                    >
                      {project.title}
                    </h2>
                  </div>

                  {/* Header Navigation & Close Controls */}
                  <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                    {canNavigate && (
                      <div className="hidden sm:inline-flex items-center gap-1 mr-1">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-secondary border border-border text-muted-foreground">
                          {String(currentIndex + 1).padStart(2, "0")}/
                          {String(projects.length).padStart(2, "0")}
                        </span>
                        <button
                          type="button"
                          onClick={handlePrev}
                          aria-label="Previous project"
                          className="w-8 h-8 rounded-full bg-secondary hover:bg-[var(--p-obsidian)] text-foreground hover:text-[var(--p-obsidian-on)] border border-border flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ChevronLeft size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={handleNext}
                          aria-label="Next project"
                          className="w-8 h-8 rounded-full bg-secondary hover:bg-[var(--p-obsidian)] text-foreground hover:text-[var(--p-obsidian-on)] border border-border flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ChevronRight size={14} />
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="Close modal"
                      className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-secondary hover:bg-[var(--p-obsidian)] text-foreground hover:text-[var(--p-obsidian-on)] border border-border flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
              </div>

              {/* ═══════════════ 2. SCROLLABLE 2-COLUMN BENTO BODY ═══════════════ */}
              <div className="flex-1 min-h-0 overflow-y-auto studio-bento-scroll px-4 sm:px-6 py-3.5 sm:py-5">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 items-start">
                  {/* LEFT COLUMN (5 cols on Desktop): Cover Preview + Quick Snapshot + Tech Stack */}
                  <div className="lg:col-span-5 space-y-3 sm:space-y-3.5">
                    {/* Framed 16:10 Project Cover with Fullscreen Zoom Trigger */}
                    <div
                      onClick={() => project.image && setZoomOpen(true)}
                      className={`group relative w-full aspect-[16/10] max-h-[205px] sm:max-h-none rounded-[16px] sm:rounded-[20px] overflow-hidden bg-secondary border border-border flex items-center justify-center ${
                        project.image ? "cursor-zoom-in" : ""
                      }`}
                    >
                      {project.image ? (
                        <>
                          <img
                            src={project.image}
                            alt={project.title}
                            decoding="async"
                            className="w-full h-full object-cover transition-transform duration-500 sm:group-hover:scale-[1.03]"
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setZoomOpen(true);
                            }}
                            aria-label="Zoom project image"
                            className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-black/65 hover:bg-black/80 text-white transition-colors cursor-pointer"
                          >
                            <Maximize2 size={11} />
                            <span>{isID ? "Perbesar" : "Preview"}</span>
                          </button>
                        </>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground/45 py-8">
                          <FolderKanban size={44} className="mb-2" />
                          <span className="text-[11px] font-medium">
                            {t("No preview image")}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Quick 2-Tile Role & Access Metadata Strip */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="studio-subcard p-2.5 sm:p-3 flex items-center gap-2.5 min-w-0">
                        <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-[10px] bg-card border border-border flex items-center justify-center shrink-0">
                          <Briefcase size={13} style={{ color: "var(--p-accent)" }} />
                        </span>
                        <div className="min-w-0">
                          <span className="block text-[9.5px] font-bold uppercase tracking-wider text-muted-foreground leading-none">
                            {isID ? "Peran" : "Role"}
                          </span>
                          <span className="block text-[11.5px] sm:text-xs font-extrabold text-foreground truncate mt-1 leading-tight">
                            {project.role || "Developer"}
                          </span>
                        </div>
                      </div>

                      <div className="studio-subcard p-2.5 sm:p-3 flex items-center gap-2.5 min-w-0">
                        <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-[10px] bg-card border border-border flex items-center justify-center shrink-0">
                          {project.liveUrl || project.githubUrl ? (
                            <Globe size={13} className="text-emerald-600" />
                          ) : (
                            <Lock size={13} className="text-muted-foreground" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <span className="block text-[9.5px] font-bold uppercase tracking-wider text-muted-foreground leading-none">
                            Status
                          </span>
                          <span className="block text-[11.5px] sm:text-xs font-extrabold text-foreground truncate mt-1 leading-tight">
                            {accessStatus}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Tech Stack Bento Subcard */}
                    {project.tech.length > 0 && (
                      <div className="studio-subcard p-3.5 sm:p-4 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-foreground flex items-center gap-1.5 m-0">
                            <Code2 size={13.5} style={{ color: "var(--p-accent)" }} />
                            <span>Tech Stack</span>
                          </h3>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-card border border-border text-muted-foreground">
                            {project.tech.length}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {project.tech.map((tech) => (
                            <span
                              key={tech}
                              className="px-2.5 py-1 text-[10.5px] sm:text-[11px] font-semibold bg-card text-foreground border border-border rounded-full shadow-2xs"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* RIGHT COLUMN (7 cols on Desktop): Case Study Narrative & Deliverables */}
                  <div className="lg:col-span-7 space-y-3 sm:space-y-3.5">
                    {/* Project Overview */}
                    <div className="studio-subcard p-3.5 sm:p-4 space-y-2">
                      <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-foreground flex items-center gap-1.5 m-0">
                        <Layers size={13.5} style={{ color: "var(--p-accent)" }} />
                        <span>{isID ? "Ringkasan Proyek" : "Project Overview"}</span>
                      </h3>
                      <p className="text-muted-foreground leading-relaxed text-xs sm:text-[13.5px] whitespace-pre-line m-0">
                        {project.description}
                      </p>
                    </div>

                    {/* Approach & Solution */}
                    {project.additionalDesc && (
                      <div className="studio-subcard p-3.5 sm:p-4 space-y-2">
                        <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-foreground flex items-center gap-1.5 m-0">
                          <Cpu size={13.5} style={{ color: "var(--p-accent)" }} />
                          <span>
                            {isID ? "Pendekatan & Solusi" : "Approach & Solution"}
                          </span>
                        </h3>
                        <p className="text-muted-foreground leading-relaxed text-xs sm:text-[13.5px] whitespace-pre-line m-0">
                          {project.additionalDesc}
                        </p>
                      </div>
                    )}

                    {/* Key Features / Deliverables */}
                    {project.projectOutput && project.projectOutput.length > 0 && (
                      <div className="studio-subcard p-3.5 sm:p-4 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-foreground flex items-center gap-1.5 m-0">
                            <Sparkles size={13.5} style={{ color: "var(--p-accent)" }} />
                            <span>{t("Key Features")}</span>
                          </h3>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold studio-badge-accent">
                            {project.projectOutput.length} {isID ? "Poin" : "Items"}
                          </span>
                        </div>

                        <ul className="grid grid-cols-1 gap-1.5 m-0 p-0 list-none">
                          {project.projectOutput.map((output, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 px-3 py-2 rounded-[12px] bg-card border border-border/85 text-xs sm:text-[13px] text-foreground/90"
                            >
                              <CheckCircle2
                                size={14}
                                className="shrink-0 mt-0.5 text-emerald-500"
                              />
                              <span className="leading-relaxed">{output}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* ═══════════════ 3. PINNED STICKY ACTION FOOTER ═══════════════ */}
              <div className="shrink-0 bg-card border-t border-border px-4 sm:px-6 pt-2.5 sm:pt-3.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-2 flex-wrap">
                {/* Left Side: Back Button (Desktop) or Mobile Prev/Next Stepper */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onClose}
                    className="hidden sm:inline-flex studio-btn-secondary px-4 py-2 text-xs cursor-pointer"
                  >
                    <ChevronLeft size={14} />
                    <span>{t("Back to Projects")}</span>
                  </button>

                  {canNavigate && (
                    <div className="sm:hidden inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={handlePrev}
                        aria-label="Previous project"
                        className="w-8 h-8 rounded-full bg-secondary border border-border text-foreground flex items-center justify-center cursor-pointer"
                      >
                        <ChevronLeft size={14} />
                      </button>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-secondary border border-border text-muted-foreground">
                        {currentIndex + 1}/{projects.length}
                      </span>
                      <button
                        type="button"
                        onClick={handleNext}
                        aria-label="Next project"
                        className="w-8 h-8 rounded-full bg-secondary border border-border text-foreground flex items-center justify-center cursor-pointer"
                      >
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Right Side: Live Demo & GitHub CTAs (or Private Indicator) */}
                <div className="flex items-center justify-end gap-2 flex-1 sm:flex-initial">
                  {!project.liveUrl && !project.githubUrl && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold bg-secondary border border-border text-muted-foreground">
                      <Lock size={12} />
                      <span>{t("Private / Internal")}</span>
                    </span>
                  )}

                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="studio-btn-obsidian px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs flex-1 sm:flex-initial"
                    >
                      <Github size={13.5} className="shrink-0" />
                      <span className="truncate">{t("Source Code")}</span>
                    </a>
                  )}

                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="studio-btn-accent px-4 sm:px-5 py-2 sm:py-2.5 text-xs flex-1 sm:flex-initial"
                    >
                      <span className="truncate">
                        {project.liveUrlLabel || t("Live Demo")}
                      </span>
                      <ExternalLink size={13.5} className="shrink-0" />
                    </a>
                  )}

                  {!project.liveUrl && !project.githubUrl && (
                    <button
                      type="button"
                      onClick={onClose}
                      className="sm:hidden studio-btn-obsidian px-4 py-2 text-xs cursor-pointer"
                    >
                      <span>{isID ? "Tutup" : "Close"}</span>
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Image Lightbox Zoom */}
      <AnimatePresence>
        {project?.image && zoomOpen && (
          <motion.div
            key="project-image-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setZoomOpen(false)}
            className="fixed inset-0 z-[160] bg-black/88 flex items-center justify-center p-3 sm:p-8 cursor-zoom-out"
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label="Close image preview"
              className="fixed top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
            <img
              src={project.image}
              alt={project.title}
              onClick={(e) => e.stopPropagation()}
              className="max-w-full max-h-[88dvh] rounded-[16px] sm:rounded-[22px] object-contain shadow-2xl border border-white/15 cursor-default"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>,
    document.body
  );
};

export default ProjectDetailModal;
