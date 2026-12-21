import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import NoConnection from "@/pages/system/NoConnection";
import ServerError from "@/pages/system/ServerError";

describe("System Pages (NoConnection & ServerError)", () => {
  it("renders NoConnection with inline SVG Coura mascot and no routes table", () => {
    const { container } = render(
      <HelmetProvider>
        <NoConnection />
      </HelmetProvider>
    );

    expect(screen.getByLabelText("Coura Offline Mascot")).toBeInTheDocument();
    expect(screen.getByText("Auto-Reconnect Aktif")).toBeInTheDocument();
    // Must not depend on external network <img> tags while offline
    expect(container.querySelectorAll("img")).toHaveLength(0);
    // Must not render the website routes table
    expect(screen.queryByText("Official Link Hub")).not.toBeInTheDocument();

    const retryBtn = screen.getByRole("button", { name: /Coba Lagi/i });
    fireEvent.click(retryBtn);
    expect(screen.getByRole("button", { name: /Mencoba/i })).toBeDisabled();
  });

  it("renders ServerError without website routes table", () => {
    render(
      <HelmetProvider>
        <ServerError />
      </HelmetProvider>
    );

    expect(screen.getAllByText("500").length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: /Muat Ulang/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Beranda/i })).toHaveAttribute("href", "/");
    expect(screen.queryByText("Official Link Hub")).not.toBeInTheDocument();
  });
});
