import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { StudioColorToggle } from "@/components/common/StudioColorToggle";
import { readStoredStudioAccent, STUDIO_ACCENTS } from "@/lib/studioAccent";

describe("Studio Default Blue Accent, Icon Theme Switcher & Light-Only Theme", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = "";
    document.documentElement.removeAttribute("data-studio-accent");
  });

  it("defaults website accent color to Ocean Blue ('sky') and lists Blue first", () => {
    expect(STUDIO_ACCENTS[0].id).toBe("sky");
    expect(readStoredStudioAccent()).toBe("sky");
  });

  it("renders icon-based theme buttons (no plain color dots) and enforces Light Mode permanently", () => {
    document.documentElement.classList.add("dark");
    localStorage.setItem("vite-ui-theme", "dark");

    render(
      <ThemeProvider>
        <StudioColorToggle />
      </ThemeProvider>
    );

    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(document.documentElement.classList.contains("light")).toBe(true);
    expect(localStorage.getItem("vite-ui-theme")).toBe("light");

    const blueBtn = screen.getByRole("button", { name: /Ocean Blue/i });
    const coralBtn = screen.getByRole("button", { name: /Sunset Coral/i });
    const limeBtn = screen.getByRole("button", { name: /Volt Lime/i });

    expect(blueBtn.querySelector("svg")).not.toBeNull();
    expect(coralBtn.querySelector("svg")).not.toBeNull();
    expect(limeBtn.querySelector("svg")).not.toBeNull();

    fireEvent.click(coralBtn);
    expect(document.documentElement.getAttribute("data-studio-accent")).toBe("coral");
  });
});
