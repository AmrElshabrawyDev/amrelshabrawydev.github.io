import type { Metadata } from "next";
import { SITE_NAME, SOCIAL, absoluteUrl } from "@/lib/site";
import { pageTitle } from "@/lib/page-title.mjs";

interface PageSeo {
  /** Page title; " | Amr Elshabrawy" is added only when the result fits in 60 characters (lib/page-title.mjs) */
  title: string;
  description: string;
  /** Site-relative path, e.g. "/work" — used for the canonical URL */
  path: string;
  image?: string;
  imageAlt?: string;
  imageSize?: [width: number, height: number];
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  locale?: "en_US" | "ar_EG";
  /** Set true when the title already contains the brand name */
  absoluteTitle?: boolean;
  /** hreflang alternates as site-relative paths, e.g. { en: "/blog/a", ar: "/blog/b", "x-default": "/blog/a" } */
  languages?: Record<string, string>;
}

/**
 * Builds page metadata with a self-referencing canonical URL.
 * Every page must set its own canonical — otherwise pages inherit the
 * homepage canonical and Google treats them as duplicates of "/".
 */
export function buildMetadata({
  title,
  description,
  path,
  image = "/og-image.jpg",
  imageAlt,
  imageSize = [1200, 630],
  type = "website",
  publishedTime,
  modifiedTime,
  locale = "en_US",
  absoluteTitle = false,
  languages,
}: PageSeo): Metadata {
  const url = absoluteUrl(path);
  const shown = absoluteTitle ? { text: title, withBrand: false } : pageTitle(title, SITE_NAME);
  const fullTitle = shown.text;

  return {
    // With the brand, the root layout's "%s | Amr Elshabrawy" template adds it; without, the title stands alone
    title: shown.withBrand ? title : { absolute: fullTitle },
    description,
    alternates: {
      canonical: url,
      ...(languages && {
        languages: Object.fromEntries(Object.entries(languages).map(([lang, href]) => [lang, absoluteUrl(href)])),
      }),
    },
    openGraph: {
      type,
      url,
      title: fullTitle,
      description,
      siteName: `${SITE_NAME} — Freelance React & Next.js Developer`,
      locale,
      images: [
        { url: image, width: imageSize[0], height: imageSize[1], alt: imageAlt ?? title, type: "image/jpeg" },
      ],
      ...(type === "article" && { publishedTime, modifiedTime }),
    },
    twitter: {
      card: "summary_large_image",
      site: SOCIAL.xHandle,
      creator: SOCIAL.xHandle,
      title: fullTitle,
      description,
      images: [image],
    },
  };
}

/** Serialize JSON-LD safely for a <script type="application/ld+json"> tag */
export const jsonLd = (data: unknown) => ({
  __html: JSON.stringify(data).replace(/</g, "\\u003c"),
});
