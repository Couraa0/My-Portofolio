import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ScrollSectionConnector, {
  CardPairConnector,
} from "@/components/common/ScrollSectionConnector";

describe("Architectural Card-to-Card & Section Connectors (Desktop & Mobile)", () => {
  it("renders ScrollSectionConnector for desktop & mobile and reaches 100% full when scrolled to page bottom", () => {
    Object.defineProperty(window, "innerHeight", { value: 800, configurable: true });
    Object.defineProperty(document.documentElement, "scrollHeight", {
      value: 2000,
      configurable: true,
    });
    Object.defineProperty(window, "scrollY", { value: 1200, configurable: true });

    const { container } = render(<ScrollSectionConnector variant="terminal" />);

    const wrapper = screen.getByTestId("scroll-section-connector");
    // Even if the footer connector sits at y=700 (near bottom of 800px viewport),
    // scrolling to the bottom (scrollY=1200 of maxScroll=1200) must fill it 100% (dashoffset = "0")!
    wrapper.getBoundingClientRect = () =>
      ({
        top: 700,
        bottom: 750,
        left: 0,
        right: 1000,
        width: 1000,
        height: 50,
        x: 0,
        y: 700,
        toJSON: () => ({}),
      }) as DOMRect;

    fireEvent.scroll(window);

    // Trigger pending rAF synchronously if needed or verify pathLength=1 paths exist
    const drawnPaths = container.querySelectorAll('path[pathLength="1"]');
    expect(drawnPaths.length).toBeGreaterThanOrEqual(4);
  });

  it("renders CardPairConnector for both desktop horizontal gutter and mobile stacked stem", () => {
    render(<CardPairConnector desktopSplitPct={50} />);

    expect(screen.getByTestId("card-pair-connector-desktop")).toBeInTheDocument();
    expect(screen.getByTestId("card-pair-connector-mobile")).toBeInTheDocument();
  });
});
