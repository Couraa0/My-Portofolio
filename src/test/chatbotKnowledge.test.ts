import { describe, it, expect } from "vitest";
import { SYSTEM_PROMPT } from "@/lib/chatbot-knowledge";
import { formatChatbotReply } from "@/components/widgets/Chatbot";

describe("Chatbot Knowledge Base & Clean Output Formatter", () => {
  it("contains complete rich portfolio knowledge and response examples within safe token budget", () => {
    expect(SYSTEM_PROMPT.length).toBeLessThanOrEqual(16000);
    expect(SYSTEM_PROMPT).toContain("Muhammad Rakha Syamputra");
    expect(SYSTEM_PROMPT).toContain("PT Metropolitan Land Tbk");
    expect(SYSTEM_PROMPT).toContain("SQL Server Management Studio");
    expect(SYSTEM_PROMPT).toContain("DBX");
    expect(SYSTEM_PROMPT).toContain("24. Ultrasonic Distance Meter");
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
});
