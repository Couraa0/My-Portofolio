import { describe, it, expect, vi, beforeEach } from "vitest";
import { formatBytes } from "@/lib/supabase";

describe("Supabase Usage Helpers", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("formats byte sizes cleanly across B, KB, MB, GB", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(-50)).toBe("0 B");
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(1024)).toBe("1.00 KB");
    expect(formatBytes(15360)).toBe("15.0 KB");
    expect(formatBytes(5 * 1024 * 1024)).toBe("5.00 MB");
    expect(formatBytes(1.5 * 1024 * 1024 * 1024)).toBe("1.50 GB");
  });
});
