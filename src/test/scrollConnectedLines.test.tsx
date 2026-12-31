import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ScrollConnectedLines from "@/components/common/ScrollConnectedLines";
import ScrollSectionConnector from "@/components/common/ScrollSectionConnector";

describe("Scroll-Linked Continuous Connected Lines (Desktop & Mobile)", () => {
  it("renders both desktop and mobile SVG scroll-connected ribbon layers", () => {
    const { container } = render(
      <MemoryRouter initialEntries={["/"]}>
        <ScrollConnectedLines />
      </MemoryRouter>
    );

    expect(screen.getByTestId("scroll-connected-lines")).toBeInTheDocument();
    const svgs = container.querySelectorAll("svg");
    // 1 Desktop widescreen layer + 1 Mobile portrait layer
    expect(svgs.length).toBe(2);
    expect(container.querySelectorAll("path").length).toBeGreaterThanOrEqual(8);
  });

  it("renders ScrollSectionConnector cursive bridges for both desktop and mobile viewports", () => {
    const { container } = render(
      <ScrollSectionConnector direction="ltr" variant="double-loop" />
    );

    expect(screen.getByTestId("scroll-section-connector")).toBeInTheDocument();
    const svgs = container.querySelectorAll("svg");
    expect(svgs.length).toBe(2);
  });
});
