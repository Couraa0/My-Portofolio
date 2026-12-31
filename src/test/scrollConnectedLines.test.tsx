import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ScrollSectionConnector, {
  CardGridCircuit,
  CardPairConnector,
  ScrollRibbonNetwork,
} from "@/components/common/ScrollSectionConnector";

describe("Abstract Interconnected Ribbon Network & Card Connectors (Desktop & Mobile)", () => {
  it("renders multi-strand ScrollSectionConnector (primary, secondary & wing) for desktop & mobile and reaches 100% full at page bottom", () => {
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
        bottom: 780,
        left: 0,
        right: 1120,
        width: 1120,
        height: 80,
        x: 0,
        y: 700,
        toJSON: () => ({}),
      }) as DOMRect;

    fireEvent.scroll(window);

    const drawnPaths = container.querySelectorAll('path[pathLength="1"]');
    // Desktop (primary + secondary + wing + 2 halos) + Mobile (primary + secondary + wing + 2 halos) = 10 animated paths
    expect(drawnPaths.length).toBeGreaterThanOrEqual(10);
    drawnPaths.forEach((p) => {
      expect((p as SVGPathElement).style.strokeDashoffset).toBe("0");
    });

    vi.restoreAllMocks();
  });

  it("renders full-page ScrollRibbonNetwork continuous rails and docking nodes cleanly on desktop and mobile widths", () => {
    Object.defineProperty(window, "innerWidth", { value: 390, configurable: true });
    Object.defineProperty(window, "innerHeight", { value: 844, configurable: true });
    Object.defineProperty(document.documentElement, "scrollHeight", {
      value: 2400,
      configurable: true,
    });
    Object.defineProperty(window, "scrollY", { value: 1556, configurable: true });

    const { container } = render(<ScrollRibbonNetwork />);
    const network = screen.getByTestId("scroll-ribbon-network");
    expect(network).toBeInTheDocument();

    const rails = container.querySelectorAll('path[pathLength="1"]');
    expect(rails.length).toBe(6);
    const circles = container.querySelectorAll("circle");
    expect(circles.length).toBeGreaterThan(4);
  });

  it("renders CardPairConnector multi-synapse desktop bridge and braided dual-ribbon mobile bridge", () => {
    const { container } = render(
      <CardPairConnector desktopLeftCalc="calc(310px + 0.625rem)" />
    );

    const desk = screen.getByTestId("card-pair-connector-desktop");
    const mob = screen.getByTestId("card-pair-connector-mobile");
    expect(desk).toBeInTheDocument();
    expect(desk.getAttribute("style")).toContain("calc(310px + 0.625rem)");
    expect(mob).toBeInTheDocument();
    expect(container.querySelectorAll('path[pathLength="1"]').length).toBe(2);
  });

  it("renders CardGridCircuit inter-card spline mesh for both desktop and mobile grids", () => {
    const { container } = render(<CardGridCircuit />);
    expect(screen.getByTestId("card-grid-circuit")).toBeInTheDocument();
    expect(container.querySelectorAll('path[pathLength="1"]').length).toBe(5);
  });
});
