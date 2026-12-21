import { describe, it, expect } from "vitest";
import { SYSTEM_PROMPT } from "@/lib/chatbot-knowledge";

describe("Chatbot Knowledge Prompt Budget", () => {
  it("stays strictly within compact token budget to avoid Groq HTTP 413", () => {
    expect(SYSTEM_PROMPT.length).toBeLessThanOrEqual(12000);
    expect(SYSTEM_PROMPT).toContain("Muhammad Rakha Syamputra");
    expect(SYSTEM_PROMPT).toContain("mrakha.my.id");
    expect(SYSTEM_PROMPT).toContain("bio.mrakha.my.id");
  });
});
