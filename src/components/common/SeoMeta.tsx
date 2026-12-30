import React from "react";
import { Helmet } from "react-helmet-async";

export interface SeoMetaProps {
  title: string;
  description: string;
  canonicalPath: string;
  keywords?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogType?: "website" | "profile";
  jsonLd?: Record<string, unknown>;
}

const SITE_ORIGIN = "https://mrakha.my.id";
const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/OG-Rakha.png`;

/**
 * Unified Technical SEO Metadata Component:
 * Ensures complete Canonical, hreflang, OpenGraph, Twitter Large Summary Card,
 * and Schema.org JSON-LD tags across all SPA routes.
 */
export const SeoMeta: React.FC<SeoMetaProps> = ({
  title,
  description,
  canonicalPath,
  keywords,
  ogTitle,
  ogDescription,
  ogImage = DEFAULT_OG_IMAGE,
  ogType = "website",
  jsonLd,
}) => {
  const normalizedPath =
    canonicalPath === "/"
      ? "/"
      : `/${canonicalPath.replace(/^\/+|\/+$/g, "")}`;
  const canonicalUrl = `${SITE_ORIGIN}${normalizedPath}`;
  const resolvedOgTitle = ogTitle || title;
  const resolvedOgDesc = ogDescription || description;

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      <meta
        name="robots"
        content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
      />
      <link rel="canonical" href={canonicalUrl} />
      <link rel="alternate" hrefLang="id" href={canonicalUrl} />
      <link rel="alternate" hrefLang="en" href={canonicalUrl} />
      <link rel="alternate" hrefLang="x-default" href={canonicalUrl} />

      {/* Open Graph */}
      <meta property="og:type" content={ogType} />
      <meta property="og:site_name" content="Muhammad Rakha Syamputra" />
      <meta property="og:title" content={resolvedOgTitle} />
      <meta property="og:description" content={resolvedOgDesc} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={resolvedOgTitle} />
      <meta property="og:locale" content="id_ID" />
      <meta property="og:locale:alternate" content="en_US" />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={resolvedOgTitle} />
      <meta name="twitter:description" content={resolvedOgDesc} />
      <meta name="twitter:image" content={ogImage} />
      <meta name="twitter:image:alt" content={resolvedOgTitle} />

      {jsonLd && (
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      )}
    </Helmet>
  );
};

export default SeoMeta;
