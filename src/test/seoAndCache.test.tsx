import { describe, it, expect, beforeEach } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { SeoMeta } from "@/components/common/SeoMeta";
import {
  clearPublicReadCache,
  invalidatePublicCacheKey,
} from "@/lib/supabase";

describe("Technical SEO Metadata & SWR Public DB Cache Invalidation", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it("injects canonical, hreflang, OpenGraph, Twitter Card, and JSON-LD tags cleanly", async () => {
    render(
      <HelmetProvider>
        <SeoMeta
          title="Rakha | Projects"
          description="Portfolio projects by Muhammad Rakha Syamputra."
          canonicalPath="projects"
          ogTitle="Projects — Rakha"
          jsonLd={{ "@context": "https://schema.org", "@type": "CollectionPage" }}
        />
      </HelmetProvider>
    );

    await waitFor(() => {
      expect(document.title).toBe("Rakha | Projects");
    });

    const canonical = document.head.querySelector('link[rel="canonical"]');
    expect(canonical?.getAttribute("href")).toBe("https://mrakha.my.id/projects");

    const twitterCard = document.head.querySelector('meta[name="twitter:card"]');
    expect(twitterCard?.getAttribute("content")).toBe("summary_large_image");

    const ogImage = document.head.querySelector('meta[property="og:image"]');
    expect(ogImage?.getAttribute("content")).toBe("https://mrakha.my.id/OG-Rakha.png");

    const hreflangId = document.head.querySelector('link[hreflang="id"]');
    expect(hreflangId?.getAttribute("href")).toBe("https://mrakha.my.id/projects");
  });

  it("invalidates specific and all SWR sessionStorage database cache keys cleanly", () => {
    sessionStorage.setItem(
      "rakha_db_swr_v1:projects",
      JSON.stringify({ savedAt: Date.now(), ttlMs: 120000, data: [] })
    );
    sessionStorage.setItem(
      "rakha_db_swr_v1:achievements",
      JSON.stringify({ savedAt: Date.now(), ttlMs: 120000, data: [] })
    );
    sessionStorage.setItem("unrelated_session_key", "keep");

    invalidatePublicCacheKey("projects");
    expect(sessionStorage.getItem("rakha_db_swr_v1:projects")).toBeNull();
    expect(sessionStorage.getItem("rakha_db_swr_v1:achievements")).not.toBeNull();

    clearPublicReadCache();
    expect(sessionStorage.getItem("rakha_db_swr_v1:achievements")).toBeNull();
    expect(sessionStorage.getItem("unrelated_session_key")).toBe("keep");
  });
});
