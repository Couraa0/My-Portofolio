import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { StudioColorToggle } from "@/components/common/StudioColorToggle";
import { readStoredStudioAccent, STUDIO_ACCENTS } from "@/lib/studioAccent";

describe("Studio Default Blue Accent & Light-Only Theme", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = "";
    document.documentElement.removeAttribute("data-studio-accent");
  });

  it("defaults website accent color to Ocean Blue ('sky') and lists Blue first", () => {
    expect(STUDIO_ACCENTS[0].id).toBe("sky");
    expect(readStoredStudioAccent()).toBe("sky");
  });

  it("enforces Light Mode permanently and clears any legacy dark class", () => {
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

    const coralBtn = screen.getByRole("button", { name: /Sunset Coral/i });
    fireEvent.click(coralBtn);
    expect(document.documentElement.getAttribute("data-studio-accent")).toBe("coral");
  });
});
