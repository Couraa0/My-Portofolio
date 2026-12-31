import { describe, it, expect } from "vitest";
import React from "react";
import { render } from "@testing-library/react";
import ReactMarkdown from "react-markdown";
import { SYSTEM_PROMPT } from "@/lib/chatbot-knowledge";
import { formatChatbotReply } from "@/components/widgets/Chatbot";

describe("Chatbot Knowledge Base & Clean Output Formatter", () => {
  it("contains complete rich portfolio knowledge and point/sub-point examples within safe token budget", () => {
    expect(SYSTEM_PROMPT.length).toBeLessThanOrEqual(16500);
    expect(SYSTEM_PROMPT).toContain("Muhammad Rakha Syamputra");
    expect(SYSTEM_PROMPT).toContain("PT Metropolitan Land Tbk");
    expect(SYSTEM_PROMPT).toContain("SQL Server Management Studio");
    expect(SYSTEM_PROMPT).toContain("DBX");
    expect(SYSTEM_PROMPT).toContain("24. Ultrasonic Distance Meter");
    expect(SYSTEM_PROMPT).toContain("Points & Sub-Points");
    expect(SYSTEM_PROMPT).toContain("    - **Peran:**");
    expect(SYSTEM_PROMPT).toContain("RESPONSE EXAMPLES");
    expect(SYSTEM_PROMPT).toContain("mrakha.my.id");
    expect(SYSTEM_PROMPT).toContain("bio.mrakha.my.id");
  });

  it("cleans leaked <think> tags, broken pipe tables, and bare URLs into neat Markdown", () => {
    const messyInput = [
      "<think>Internal reasoning scratchpad should never appear</think>",
      "Berikut proyek unggulan Rakha:",
      "",
      "| Proyek | Peran |",
      "| --- | --- |",
      "| Smart Village | IT Project Manager |",
      "",
      "Cek juga https://mrakha.my.id/projects dan [lihat halaman About](/about).",
    ].join("\n");

    const cleaned = formatChatbotReply(messyInput);
    expect(cleaned).not.toContain("Internal reasoning");
    expect(cleaned).not.toContain("| --- |");
    expect(cleaned).toContain("* **Smart Village** — IT Project Manager");
    expect(cleaned).toContain("[mrakha.my.id/projects](https://mrakha.my.id/projects)");
    expect(cleaned).toContain("[lihat halaman About](/about)");
  });

  it("normalizes main points and nested sub-points (including 2-space, lettered, and unicode sub-bullets) into valid nested Markdown lists", () => {
    const rawNestedReply = [
      "Berikut pengalaman kerja utama Rakha:",
      "",
      "1. **Web Developer — PT Metropolitan Land Tbk**",
      "  - Mengembangkan aplikasi web berbasis **Laravel** & RESTful API.",
      "  - Mengelola RDBMS **SQL Server** (SSMS, DBX) & PostgreSQL.",
      "2) **IT Project Manager — Citiasia Internasional**",
      "  • Memimpin sprint Agile Scrum memakai Jira & Trello.",
      "  a) Koordinasi System Analyst, UI/UX, Frontend, dan Backend.",
    ].join("\n");

    const formatted = formatChatbotReply(rawNestedReply);
    expect(formatted).toContain("1. **Web Developer — PT Metropolitan Land Tbk**");
    expect(formatted).toContain("    - Mengembangkan aplikasi web berbasis **Laravel** & RESTful API.");
    expect(formatted).toContain("2. **IT Project Manager — Citiasia Internasional**");
    expect(formatted).toContain("    - Memimpin sprint Agile Scrum memakai Jira & Trello.");
    expect(formatted).toContain("    - **a)** Koordinasi System Analyst, UI/UX, Frontend, dan Backend.");

    // Verify react-markdown parses this into a single <ol> with 2 top-level <li> items, each containing a nested <ul>!
    const { container } = render(React.createElement(ReactMarkdown, null, formatted));
    const topOl = container.querySelector("ol");
    expect(topOl).not.toBeNull();
    const topItems = topOl!.querySelectorAll(":scope > li");
    expect(topItems.length).toBe(2);
    expect(topItems[0].querySelectorAll("ul > li").length).toBe(2);
    expect(topItems[1].querySelectorAll("ul > li").length).toBe(2);
  });
});
