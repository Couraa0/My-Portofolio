import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import {
  ProjectDetailModal,
  type Project,
} from "@/components/sections/ProjectDetailModal";
import Projects from "@/components/sections/Projects";

vi.mock("@/lib/supabase", () => ({
  getProjects: vi.fn(() =>
    Promise.resolve([
      {
        id: "p1",
        title: "Smart Village Ecosystem",
        category: ["Website"],
        description: "End-to-end digital village ecosystem.",
        role: "IT Project Manager",
        tech: ["React", "Supabase"],
        featured: true,
      },
    ])
  ),
  getProjectCategories: vi.fn(() =>
    Promise.resolve([{ id: "c1", name: "Website" }])
  ),
}));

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

  it("renders full Projects directory page cleanly without missing icon errors", async () => {
    class MockObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal("IntersectionObserver", MockObserver);
    vi.stubGlobal("ResizeObserver", MockObserver);

    render(
      <MemoryRouter>
        <Projects />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getAllByText("Smart Village Ecosystem").length).toBeGreaterThan(0);
    });

    vi.unstubAllGlobals();
  });
});
