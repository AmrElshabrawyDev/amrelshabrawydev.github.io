import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { toTrack } from "@/lib/blog-tracks.mjs";
import { postTranslations } from "@/lib/i18n/pairs.mjs";

/*
 * Blog posts live in /content/blog/<slug>.md
 *
 * Frontmatter:
 *   title:       "Post title (≤ 60 chars works best on Google)"
 *   description: "Meta description, 140–160 chars"
 *   date:        "2026-09-26"
 *   updated:     "2026-10-01"          (optional)
 *   lang:        "en" | "ar"           (optional, default "en")
 *   tags:        ["Next.js", "SEO"]
 *   track:       "business" | "engineering"  (optional, default "business")
 *   translation: "other-post-slug"     (optional — the same article in the other language; both posts must name each other)
 *   draft:       true                  (optional — hides the post)
 *
 * Share image: /public/og/blog/<slug>.jpg (1200×630) when it exists,
 * otherwise the site's default og-image.jpg.
 */

const BLOG_DIR = path.join(process.cwd(), "content", "blog");
const OG_DIR = path.join(process.cwd(), "public", "og", "blog");

export interface PostMeta {
  slug: string;
  title: string;
  description: string;
  date: string;
  updated?: string;
  lang: "en" | "ar";
  /** "business": guides for business owners; "engineering": notes for developers */
  track: "business" | "engineering";
  tags: string[];
  /** Slug of the same article in the other language */
  translation?: string;
  readingMinutes: number;
  /** Social share image path */
  image: string;
}

export interface Post extends PostMeta {
  content: string;
}

function readingMinutes(content: string) {
  const words = content.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 220));
}

/** YAML parses unquoted dates as Date objects — normalize to "YYYY-MM-DD" */
const toDateString = (value: unknown) =>
  value instanceof Date ? value.toISOString().slice(0, 10) : (value as string | undefined);

function readPost(file: string): Post & { draft: boolean } {
  const raw = fs.readFileSync(path.join(BLOG_DIR, file), "utf8");
  const { data, content } = matter(raw);
  const slug = file.replace(/\.md$/, "");
  return {
    slug,
    title: data.title,
    description: data.description,
    date: toDateString(data.date) as string,
    updated: toDateString(data.updated),
    lang: data.lang === "ar" ? "ar" : "en",
    track: toTrack(data.track),
    tags: data.tags ?? [],
    translation: typeof data.translation === "string" ? data.translation : undefined,
    draft: Boolean(data.draft),
    readingMinutes: readingMinutes(content),
    image: fs.existsSync(path.join(OG_DIR, `${slug}.jpg`)) ? `/og/blog/${slug}.jpg` : "/og-image.jpg",
    content,
  };
}

/** The card data of a post, without its full text (for lists sent to the browser) */
export function toPostMeta(post: Post): PostMeta {
  const { slug, title, description, date, updated, lang, track, tags, translation, readingMinutes, image } = post;
  return { slug, title, description, date, updated, lang, track, tags, translation, readingMinutes, image };
}

/** All published posts, newest first */
export function getAllPosts(): Post[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  return fs
    .readdirSync(BLOG_DIR)
    .filter((file) => file.endsWith(".md"))
    .map(readPost)
    .filter((post) => !post.draft)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

/** Each blog path that has a translation, mapped to it (the build stops if a pair is broken) */
export function getTranslations() {
  return postTranslations(getAllPosts());
}

export function getPost(slug: string): Post | undefined {
  return getAllPosts().find((post) => post.slug === slug);
}

// Lives in its own file so browser components can format dates without this file's fs access
export { formatPostDate } from "@/lib/post-date";
