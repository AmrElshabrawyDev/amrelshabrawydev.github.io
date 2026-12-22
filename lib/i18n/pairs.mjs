// ====================================
// 🌐 Translation pairs: which page is the other language of which
// ====================================
// A post names its translation in its frontmatter (`translation: <slug>`).
// Both posts must name each other, and they must be in different languages;
// otherwise the build stops, so the language button and hreflang never point
// at a page that does not exist or does not point back.

/** @typedef {"en" | "ar"} Lang */
/** @typedef {{ slug: string, lang: Lang, translation?: string }} PostRef */
/** @typedef {{ href: string, lang: Lang }} Translation */

/**
 * Every blog path that has a translation, mapped to that translation.
 * @param {PostRef[]} posts
 * @returns {Record<string, Translation>}
 */
export function postTranslations(posts) {
  const bySlug = new Map(posts.map((post) => [post.slug, post]));
  /** @type {Record<string, Translation>} */
  const result = {};
  for (const post of posts) {
    if (!post.translation) continue;
    const other = bySlug.get(post.translation);
    if (!other) {
      throw new Error(`"${post.slug}" names "${post.translation}" as its translation, but no such post exists`);
    }
    if (other.translation !== post.slug) {
      throw new Error(`"${post.slug}" names "${other.slug}" as its translation, but "${other.slug}" does not name it back`);
    }
    if (other.lang === post.lang) {
      throw new Error(`"${post.slug}" and "${other.slug}" are both "${post.lang}"; a translation must be in the other language`);
    }
    result[`/blog/${post.slug}`] = { href: `/blog/${other.slug}`, lang: other.lang };
  }
  return result;
}

/**
 * hreflang links for a page and its translation; English is the default for other languages.
 * @param {string} path the page's own path
 * @param {Lang} lang the page's own language
 * @param {Translation | undefined} translation
 * @returns {Record<string, string> | undefined}
 */
export function languageAlternates(path, lang, translation) {
  if (!translation) return undefined;
  const en = lang === "en" ? path : translation.href;
  const ar = lang === "ar" ? path : translation.href;
  return { en, ar, "x-default": en };
}
