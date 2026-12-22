import { execSync } from "node:child_process";
import { MetadataRoute } from "next";
import { caseStudies } from "@/data/projects";
import { getAllPosts, getTranslations } from "@/lib/blog";
import { languageAlternates } from "@/lib/i18n/pairs.mjs";
import { SITE_URL as BASE_URL } from "@/lib/site";

export const dynamic = "force-static";

// Last time static pages were meaningfully updated
// (used only when git history is not available at build time)
const STATIC_PAGE_DATE = new Date("2026-09-26");

/** Date of the last commit that changed these files, so "lastmod" stays true without editing a date by hand */
const lastChanged = (paths: string[]) => {
  try {
    const date = execSync(`git log -1 --format=%cI -- ${paths.join(" ")}`, {
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString()
      .trim();
    return date ? new Date(date) : STATIC_PAGE_DATE;
  } catch {
    return STATIC_PAGE_DATE;
  }
};

// Page content lives in these folders; blog posts (content/) have their own dates
const PAGES_DATE = lastChanged(["app", "components", "data"]);
const WORK_DATE = lastChanged(["data/projects.ts", "app/work"]);

export default function sitemap(): MetadataRoute.Sitemap {
  // ── Static routes ──────────────────────────────────────────────────────────
  const staticRoutes: MetadataRoute.Sitemap = [
    { path: "", changeFrequency: "monthly", priority: 1.0 },
    { path: "/services", changeFrequency: "monthly", priority: 0.9 },
    { path: "/work", changeFrequency: "weekly", priority: 0.9 },
    { path: "/blog", changeFrequency: "weekly", priority: 0.8 },
    { path: "/about", changeFrequency: "monthly", priority: 0.7 },
    { path: "/contact", changeFrequency: "yearly", priority: 0.7 },
  ].map(({ path, changeFrequency, priority }) => ({
    url: `${BASE_URL}${path}`,
    lastModified: PAGES_DATE,
    changeFrequency: changeFrequency as "monthly" | "weekly" | "yearly",
    priority,
  }));

  // ── Case studies (/work/[slug]) ────────────────────────────────────────────
  const caseStudyRoutes: MetadataRoute.Sitemap = caseStudies.map((study) => ({
    url: `${BASE_URL}/work/${study.slug}`,
    lastModified: WORK_DATE,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  // ── Blog posts (/blog/[slug]) ──────────────────────────────────────────────
  const translations = getTranslations();
  const blogRoutes: MetadataRoute.Sitemap = getAllPosts().map((post) => {
    const path = `/blog/${post.slug}`;
    const languages = languageAlternates(path, post.lang, translations[path]);
    return {
      url: `${BASE_URL}${path}`,
      lastModified: new Date(post.updated ?? post.date),
      changeFrequency: "monthly",
      priority: 0.8,
      // hreflang pairs, so search engines show each reader the version in their language
      ...(languages && {
        alternates: {
          languages: Object.fromEntries(Object.entries(languages).map(([lang, href]) => [lang, `${BASE_URL}${href}`])),
        },
      }),
    };
  });

  return [...staticRoutes, ...caseStudyRoutes, ...blogRoutes];
}
