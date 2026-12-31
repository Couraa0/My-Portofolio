import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ProjectDetailModal } from "@/components/sections/ProjectDetailModal";
import type { Project } from "@/components/sections/Projects";

const SAMPLE_PROJECTS: Project[] = [
  {
    id: "p1",
    title: "Smart Village Ecosystem",
    category: ["Website", "Mobile"],
    description: "End-to-end digital village ecosystem.",
    additionalDesc: "Built with modular microservice APIs.",
    role: "IT Project Manager",
    tech: ["React", "TypeScript", "Supabase"],
    liveUrl: "https://smart-village-web.citiasiainc.id/",
    githubUrl: "https://github.com/Couraa0/sve",
    featured: true,
    image: "/OG-Rakha.png",
    projectOutput: ["Web Dashboard", "Citizen Mobile App"],
  },
  {
    id: "p2",
    title: "InvestAI",
    category: ["Website"],
    description: "AI stock market simulator.",
    role: "Fullstack Developer",
    tech: ["Next.js", "Azure"],
    featured: true,
  },
];

describe("ProjectDetailModal (Desktop 2-Column & Mobile Bottom-Sheet)", () => {
  it("renders structured project details, supports Prev/Next navigation, and closes cleanly", () => {
    const onClose = vi.fn();
    const onSelectProject = vi.fn();

    render(
      <ProjectDetailModal
        project={SAMPLE_PROJECTS[0]}
        projects={SAMPLE_PROJECTS}
        onSelectProject={onSelectProject}
        onClose={onClose}
      />
    );

    expect(screen.getByTestId("project-detail-modal")).toBeInTheDocument();
    expect(screen.getByText("Smart Village Ecosystem")).toBeInTheDocument();
    expect(screen.getAllByText("IT Project Manager").length).toBeGreaterThan(0);
    expect(screen.getByText("Web Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Citizen Mobile App")).toBeInTheDocument();

    // Next project navigation
    const nextButtons = screen.getAllByLabelText("Next project");
    fireEvent.click(nextButtons[0]);
    expect(onSelectProject).toHaveBeenCalledWith(SAMPLE_PROJECTS[1]);

    // Close button
    fireEvent.click(screen.getByLabelText("Close modal"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
