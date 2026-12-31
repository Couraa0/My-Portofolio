import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { HeroProfileFlipCard } from "@/components/sections/HeroProfileFlipCard";

describe("HeroProfileFlipCard (Home 3D Tap & Swipe Flip Card)", () => {
  it("flips between front identity face and back QR pass on tap and horizontal swipe", () => {
    let now = 1000;
    vi.spyOn(performance, "now").mockImplementation(() => now);

    const { container } = render(
      <MemoryRouter>
        <HeroProfileFlipCard cvLink="https://example.com/rakha-cv.pdf" />
      </MemoryRouter>
    );

    const sections = container.querySelectorAll("section");
    expect(sections.length).toBe(2);
    const [frontFace, backFace] = Array.from(sections);

    // Initially front face is visible and interactive
    expect(frontFace.getAttribute("aria-hidden")).toBe("false");
    expect(backFace.getAttribute("aria-hidden")).toBe("true");
    expect(screen.getByText(/Syamputra/i)).toBeTruthy();

    // Tap front face -> flips to back QR pass
    now += 400;
    fireEvent.click(frontFace);
    expect(frontFace.getAttribute("aria-hidden")).toBe("true");
    expect(backFace.getAttribute("aria-hidden")).toBe("false");

    // Switching QR target pill does NOT flip back (stopPropagation)
    now += 400;
    const githubBtn = screen.getByRole("button", { name: "GitHub" });
    fireEvent.click(githubBtn);
    expect(backFace.getAttribute("aria-hidden")).toBe("false");
    expect(screen.getByText("github.com/Couraa0")).toBeTruthy();

    // Tap back face -> flips back to front identity face
    now += 400;
    fireEvent.click(backFace);
    expect(frontFace.getAttribute("aria-hidden")).toBe("false");
    expect(backFace.getAttribute("aria-hidden")).toBe("true");

    // Horizontal touch swipe -> flips to back QR pass
    now += 400;
    const outerWrapper = container.firstElementChild as HTMLElement;
    fireEvent.touchStart(outerWrapper, {
      touches: [{ clientX: 240, clientY: 160 }],
    });
    fireEvent.touchEnd(outerWrapper, {
      changedTouches: [{ clientX: 120, clientY: 164 }],
    });
    expect(frontFace.getAttribute("aria-hidden")).toBe("true");
    expect(backFace.getAttribute("aria-hidden")).toBe("false");

    vi.restoreAllMocks();
  });
});
