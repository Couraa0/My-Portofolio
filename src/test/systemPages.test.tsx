import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import NoConnection from "@/pages/system/NoConnection";
import ServerError from "@/pages/system/ServerError";
import NotFound from "@/pages/system/NotFound";
import MaintenancePage from "@/pages/system/MaintenancePage";

describe("System Pages (NoConnection, ServerError, NotFound & MaintenancePage)", () => {
  it("renders NoConnection with inline SVG Coura mascot, icon theme switcher, and zero <img> tags", () => {
    const { container } = render(
      <HelmetProvider>
        <NoConnection />
      </HelmetProvider>
    );

    expect(screen.getByLabelText("Coura Offline Mascot")).toBeInTheDocument();
    expect(screen.getByText("Auto-Reconnect Aktif")).toBeInTheDocument();
    expect(screen.getByRole("group", { name: /Pilih tema warna/i })).toBeInTheDocument();
    // Must not depend on external network <img> tags while offline
    expect(container.querySelectorAll("img")).toHaveLength(0);
    // Must not render the website routes table
    expect(screen.queryByText("Official Link Hub")).not.toBeInTheDocument();

    const retryBtn = screen.getByRole("button", { name: /Coba Lagi/i });
    fireEvent.click(retryBtn);
    expect(screen.getByRole("button", { name: /Mencoba/i })).toBeDisabled();
  });

  it("renders ServerError with Studio header and without website routes table", () => {
    render(
      <HelmetProvider>
        <ServerError error={new Error("ChunkLoadError: sample")} />
      </HelmetProvider>
    );

    expect(screen.getAllByText("500").length).toBeGreaterThan(0);
    expect(screen.getByText(/ChunkLoadError: sample/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Muat Ulang/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Beranda/i })).toHaveAttribute("href", "/");
    expect(screen.queryByText("Official Link Hub")).not.toBeInTheDocument();
  });

  it("renders NotFound 2-column Studio Bento layout with path diagnostic and quick directory", () => {
    render(
      <HelmetProvider>
        <MemoryRouter initialEntries={["/halaman-tidak-ada"]}>
          <NotFound />
        </MemoryRouter>
      </HelmetProvider>
    );

    expect(screen.getByText("/halaman-tidak-ada")).toBeInTheDocument();
    expect(screen.getByText("Official Link Hub")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Kembali ke Beranda/i })).toBeInTheDocument();
  });

  it("renders MaintenancePage with StudioColorToggle instead of legacy dark mode toggle", () => {
    render(
      <HelmetProvider>
        <MemoryRouter>
          <MaintenancePage />
        </MemoryRouter>
      </HelmetProvider>
    );

    expect(screen.getByRole("group", { name: /Pilih tema warna/i })).toBeInTheDocument();
    expect(screen.queryByLabelText("Toggle theme")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Refresh Status/i })).toBeInTheDocument();
  });
});
