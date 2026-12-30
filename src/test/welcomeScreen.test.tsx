import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    i18n: { language: "id" },
  }),
}));

vi.mock("@/lib/homePreloader", () => ({
  preloadHomeContent: vi.fn((onProgress?: (p: { percent: number; stage: "ready" }) => void) => {
    onProgress?.({ percent: 100, stage: "ready" });
    return Promise.resolve();
  }),
}));

import WelcomeScreen from "@/components/common/WelcomeScreen";

describe("MacBook × Threads Portfolio Welcome Screen", () => {
  it("renders 'Welcome to Rakha Portofolio' branding, progress bar, and supports instant Skip", async () => {
    const onComplete = vi.fn();
    render(<WelcomeScreen bootLoading={false} onComplete={onComplete} />);

    expect(screen.getByTestId("welcome-screen")).toBeInTheDocument();
    expect(screen.getByText("Rakha Portofolio")).toBeInTheDocument();
    expect(
      screen.getByRole("progressbar", { name: /Home content loading progress/i })
    ).toBeInTheDocument();

    const skipButton = screen.getByRole("button", { name: /Lewati animasi pembuka/i });
    fireEvent.click(skipButton);

    await waitFor(() => {
      expect(onComplete).toHaveBeenCalledTimes(1);
    });
  });
});
