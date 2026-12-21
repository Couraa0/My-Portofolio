import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";

let mockLang = "en";
const mockGetCVSettings = vi.fn();

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    i18n: { language: mockLang },
  }),
}));

vi.mock("@/lib/supabase", () => ({
  getCVSettings: () => mockGetCVSettings(),
}));

import { useCVLink } from "@/hooks/useCVLink";

describe("useCVLink hook", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockLang = "en";
  });

  it("returns English CV URL when language is en", async () => {
    mockGetCVSettings.mockResolvedValueOnce([
      { id: "cv_en", url: "https://example.com/cv-en.pdf" },
      { id: "cv_id", url: "https://example.com/cv-id.pdf" },
    ]);

    const { result } = renderHook(() => useCVLink());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.cvLink).toBe("https://example.com/cv-en.pdf");
  });

  it("returns Indonesian CV URL when language starts with id", async () => {
    mockLang = "id";
    mockGetCVSettings.mockResolvedValueOnce([
      { id: "cv_en", url: "https://example.com/cv-en.pdf" },
      { id: "cv_id", url: "https://example.com/cv-id.pdf" },
    ]);

    const { result } = renderHook(() => useCVLink());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.cvLink).toBe("https://example.com/cv-id.pdf");
  });

  it("falls back to default CV link if Supabase fetch fails", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    mockGetCVSettings.mockRejectedValueOnce(new Error("Offline"));

    const { result } = renderHook(() => useCVLink());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.cvLink).toContain("drive.google.com");

    warnSpy.mockRestore();
  });
});
