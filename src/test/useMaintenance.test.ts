import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";

const mockChannel = {
  on: vi.fn().mockReturnThis(),
  subscribe: vi.fn().mockReturnThis(),
};

const mockGetMaintenanceSettings = vi.fn();
const mockRemoveChannel = vi.fn();

vi.mock("@/lib/supabase", () => ({
  DEFAULT_MAINTENANCE_SETTINGS: {
    id: "global",
    is_enabled: false,
    title: "We're Upgrading Things!",
    message: "Default maintenance message",
    estimated_end: null,
    apply_to_bio: false,
    show_contact_links: true,
  },
  getMaintenanceSettings: () => mockGetMaintenanceSettings(),
  supabase: {
    channel: () => mockChannel,
    removeChannel: (...args: unknown[]) => mockRemoveChannel(...args),
  },
}));

import { useMaintenance } from "@/hooks/useMaintenance";

describe("useMaintenance hook", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads maintenance settings from Supabase and turns off loading", async () => {
    mockGetMaintenanceSettings.mockResolvedValueOnce({
      id: "global",
      is_enabled: true,
      title: "Scheduled Upgrade",
      message: "Back in 30 mins",
      estimated_end: "2026-12-21T18:00:00.000Z",
      apply_to_bio: true,
      show_contact_links: false,
    });

    const { result } = renderHook(() => useMaintenance());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.settings.is_enabled).toBe(true);
    expect(result.current.settings.title).toBe("Scheduled Upgrade");
    expect(result.current.settings.apply_to_bio).toBe(true);
  });

  it("fails open to default disabled settings if Supabase errors", async () => {
    mockGetMaintenanceSettings.mockRejectedValueOnce(new Error("Network down"));

    const { result } = renderHook(() => useMaintenance());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.settings.is_enabled).toBe(false);
  });

  it("updates immediately when maintenanceUpdated window event fires", async () => {
    mockGetMaintenanceSettings.mockResolvedValueOnce({
      id: "global",
      is_enabled: false,
      title: "Default",
      message: "Default",
    });

    const { result } = renderHook(() => useMaintenance());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.settings.is_enabled).toBe(false);

    act(() => {
      window.dispatchEvent(
        new CustomEvent("maintenanceUpdated", {
          detail: {
            id: "global",
            is_enabled: true,
            title: "Instant Lock",
            message: "Testing instant toggle",
          },
        })
      );
    });

    expect(result.current.settings.is_enabled).toBe(true);
    expect(result.current.settings.title).toBe("Instant Lock");
  });
});
