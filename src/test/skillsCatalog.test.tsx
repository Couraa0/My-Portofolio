import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import "@/i18n";
import Skills from "@/components/sections/Skills";

describe("Skills Programming & Tools Catalog", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      }
    );
  });

  it("renders expanded Frontend, Backend, and Database programming stack including SQL Server and Node.js", () => {
    render(<Skills />);

    expect(screen.getByText("React")).toBeInTheDocument();
    expect(screen.getByText("Laravel")).toBeInTheDocument();
    expect(screen.getByText("Node.js")).toBeInTheDocument();
    expect(screen.getByText("RESTful API")).toBeInTheDocument();
    expect(screen.getByText("SQL Server")).toBeInTheDocument();

    // Filtering by Frontend shows all Frontend libraries without truncation
    fireEvent.click(screen.getByRole("button", { name: /^Frontend/i }));
    expect(screen.getByText("Framer Motion")).toBeInTheDocument();
    expect(screen.getByText("TanStack Query")).toBeInTheDocument();
    expect(screen.getByText("shadcn/ui & Radix")).toBeInTheDocument();
    expect(screen.getByText("PWA & Workbox")).toBeInTheDocument();
    expect(screen.getByText("Recharts")).toBeInTheDocument();

    // Filtering by Backend shows all Backend technologies
    fireEvent.click(screen.getByRole("button", { name: /^Backend/i }));
    expect(screen.getByText("Cloudflare Workers")).toBeInTheDocument();
    expect(screen.getByText("LLM & RAG")).toBeInTheDocument();
    expect(screen.getByText("JWT & RBAC Auth")).toBeInTheDocument();
  });

  it("renders Tools catalog with SQL Server Management Studio, DBX, DBeaver, Postman, Cloudflare, and custom SVG icons", async () => {
    render(<Skills />);

    fireEvent.click(screen.getByRole("button", { name: /Tools/i }));

    expect(await screen.findByText("SQL Server Management Studio")).toBeInTheDocument();
    expect(screen.getByText("DBX")).toBeInTheDocument();
    expect(screen.getByText("DBeaver")).toBeInTheDocument();
    expect(screen.getByText("Postman")).toBeInTheDocument();
    expect(screen.getByText("Cloudflare")).toBeInTheDocument();
    expect(screen.getByText("Vercel")).toBeInTheDocument();
    expect(screen.getByText("Figma")).toBeInTheDocument();

    const ssmsImg = screen.getByAltText("SQL Server Management Studio") as HTMLImageElement;
    const dbxImg = screen.getByAltText("DBX") as HTMLImageElement;
    expect(ssmsImg.src).toContain("data:image/svg+xml;utf8,");
    expect(dbxImg.src).toContain("data:image/svg+xml;utf8,");

    // Filtering by Database & API shows all database & API tools including pgAdmin & phpMyAdmin
    fireEvent.click(screen.getByRole("button", { name: /^Database & API/i }));
    expect(screen.getByText("pgAdmin")).toBeInTheDocument();
    expect(screen.getByText("phpMyAdmin")).toBeInTheDocument();
  });
});
