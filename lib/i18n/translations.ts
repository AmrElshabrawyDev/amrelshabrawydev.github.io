import { getAllPosts } from "@/lib/blog";
import { postTranslations } from "@/lib/i18n/pairs.mjs";
import { pageTranslations } from "@/lib/i18n/locale.mjs";

/**
 * Every path that has a translation, mapped to it: the pages under /ar and
 * their English pages, and posts paired in their frontmatter. The language
 * button, hreflang and the sitemap all read this one map.
 */
export function getTranslations() {
  return { ...pageTranslations(), ...postTranslations(getAllPosts()) };
}
