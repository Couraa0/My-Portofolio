import { describe, it, expect, vi } from "vitest";
import { BIO_LINKS, BIO_PROFILE, DEFAULT_MASCOT_MOOD, MASCOT_QUOTES } from "@/data/bioLinks";
import { downloadRakhaVCard } from "@/lib/vcard";
import { cn } from "@/lib/utils";

describe("Portfolio Domain & Bio Links Data", () => {
  it("uses canonical root domain without www across profile and links", () => {
    const disallowedWww = ["www", "mrakha.my.id"].join(".");
    expect(BIO_PROFILE.portfolioUrl).toBe("https://mrakha.my.id");
    expect(BIO_PROFILE.bioUrl).toBe("https://bio.mrakha.my.id");
    expect(BIO_LINKS.portfolio.url).toBe("https://mrakha.my.id");
    expect(JSON.stringify(BIO_LINKS)).not.toContain(disallowedWww);
  });

  it("references converted WebP mascot assets in bio links", () => {
    expect(DEFAULT_MASCOT_MOOD.image).toMatch(/\.webp$/);
    MASCOT_QUOTES.forEach((quote) => {
      expect(quote.image).toMatch(/\.webp$/);
    });
    Object.values(BIO_LINKS).forEach((item) => {
      expect(item.mascot.image).toMatch(/\.webp$/);
      expect(item.url).toMatch(/^(https:\/\/|mailto:)/);
    });
  });

  it("generates a valid vCard 3.0 download payload", async () => {
    let capturedBlob: Blob | null = null;
    const createObjectURL = vi.fn((blob: Blob) => {
      capturedBlob = blob;
      return "blob:mock-vcard";
    });
    const revokeObjectURL = vi.fn();
    vi.stubGlobal("URL", { createObjectURL, revokeObjectURL });

    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    downloadRakhaVCard();

    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:mock-vcard");
    expect(capturedBlob).not.toBeNull();

    const text = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsText(capturedBlob!);
    });

    expect(text).toContain("BEGIN:VCARD");
    expect(text).toContain("VERSION:3.0");
    expect(text).toContain("FN:Muhammad Rakha Syamputra");
    expect(text).toContain(BIO_PROFILE.email);
    expect(text).toContain("END:VCARD");

    clickSpy.mockRestore();
    vi.unstubAllGlobals();
  });

  it("merges Tailwind classes cleanly via cn()", () => {
    const shouldHide = Boolean(0);
    expect(cn("px-4 py-2", "px-6", shouldHide && "hidden")).toBe("py-2 px-6");
  });
});
