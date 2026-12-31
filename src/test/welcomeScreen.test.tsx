import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    i18n: { language: "id" },
  }),
}));

vi.mock("@/lib/homePreloader", () => ({
  preloadHomeContent: vi.fn(() => Promise.resolve()),
}));

import WelcomeScreen from "@/components/common/WelcomeScreen";

describe("MacBook × Threads Minimalist Portfolio Welcome Screen", () => {
  it("renders clean Apple-style Welcome screen without extra portfolio badge labels and supports Skip", async () => {
    const onComplete = vi.fn();
    const { container } = render(
      <WelcomeScreen bootLoading={false} onComplete={onComplete} />
    );

    expect(screen.getByTestId("welcome-screen")).toBeInTheDocument();
    // Renders desktop tapestry SVG + mobile portrait tapestry SVG + calligraphy wordmark SVG + signature flourish SVG
    expect(container.querySelectorAll("svg").length).toBeGreaterThanOrEqual(4);
    expect(container.querySelectorAll("path.welcome-stroke-seg").length).toBeGreaterThan(14);
    expect(screen.getByText(/Rakha's Portfolio/i)).toBeInTheDocument();
    expect(screen.queryByText(/Portfolio Studio/i)).not.toBeInTheDocument();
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
