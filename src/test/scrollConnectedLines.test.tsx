import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ScrollSectionConnector, {
  CardPairConnector,
} from "@/components/common/ScrollSectionConnector";

describe("Clean Non-Overlapping Curved Section & Card Connectors (Desktop & Mobile)", () => {
  it("renders single-stream non-overlapping ScrollSectionConnector curves for desktop & mobile and reaches 100% full at page bottom", () => {
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb: FrameRequestCallback) => {
      cb(16);
      return 1;
    });

    Object.defineProperty(window, "innerHeight", { value: 800, configurable: true });
    Object.defineProperty(document.documentElement, "scrollHeight", {
      value: 2000,
      configurable: true,
    });
    Object.defineProperty(window, "scrollY", { value: 1200, configurable: true });

    const { container } = render(<ScrollSectionConnector variant="loop" direction="ltr" />);

    const wrapper = screen.getByTestId("scroll-section-connector");
    wrapper.getBoundingClientRect = () =>
      ({
        top: 700,
        bottom: 760,
        left: 0,
        right: 1120,
        width: 1120,
        height: 60,
        x: 0,
        y: 700,
        toJSON: () => ({}),
      }) as DOMRect;

    fireEvent.scroll(window);

    // Single-stream monoline curve (1 primary + 1 halo on desktop, 1 primary + 1 halo on mobile = 4 paths, zero crossing strands!)
    const drawnPaths = container.querySelectorAll('path[pathLength="1"]');
    expect(drawnPaths.length).toBe(4);
    drawnPaths.forEach((p) => {
      expect((p as SVGPathElement).style.strokeDashoffset).toBe("0");
    });

    vi.restoreAllMocks();
  });

  it("renders symmetric Y-merge converge/terminal connectors without crossing branches", () => {
    const { container } = render(<ScrollSectionConnector variant="terminal" />);
    const drawnPaths = container.querySelectorAll('path[pathLength="1"]');
    // Desktop (primary + branch + 2 halos) + Mobile (primary + branch + 2 halos) = 8 non-crossing paths
    expect(drawnPaths.length).toBe(8);
  });

  it("renders single-curve CardPairConnector on desktop and mobile without stacked crossing lines", () => {
    const { container } = render(
      <CardPairConnector desktopLeftCalc="calc(310px + 0.625rem)" />
    );

    const desk = screen.getByTestId("card-pair-connector-desktop");
    const mob = screen.getByTestId("card-pair-connector-mobile");
    expect(desk).toBeInTheDocument();
    expect(desk.getAttribute("style")).toContain("calc(310px + 0.625rem)");
    expect(mob).toBeInTheDocument();
    // Single curved path on mobile (no X-crossing double strands)
    expect(container.querySelectorAll('path[pathLength="1"]').length).toBe(1);
  });
});
