// ====================================
// 🌐 Which language a page is in, and where its links lead
// ====================================
// English pages keep their URLs. An Arabic page lives at the same path under
// /ar (/services → /ar/services). Only the pages listed in AR_PAGES exist in
// Arabic so far; a link from an Arabic page to any other page stays English,
// so no link ever leads to a 404.

/** @typedef {import("./pairs.mjs").Lang} Lang */
/** @typedef {import("./pairs.mjs").Translation} Translation */

/** English paths that have an Arabic version at /ar + path */
export const AR_PAGES = [
  "/",
  "/services",
  "/contact",
  "/about",
  "/work",
  // Client case studies with Arabic text in data/projects-ar.ts (the build checks they match)
  "/work/kosovo-travels",
  "/work/al-amal-furniture-moving-kuwait",
  "/work/tonextstep-digital-marketplace",
  "/work/luxellia-parfums-salla-store",
];

/** @param {string} pathname */
export const isArabicPath = (pathname) => pathname === "/ar" || pathname.startsWith("/ar/");

/**
 * The Arabic path of an English page ("/" → "/ar", "/services" → "/ar/services")
 * @param {string} path
 */
export const arabicPath = (path) => (path === "/" ? "/ar" : `/ar${path}`);

/**
 * Where a link should lead from a page in `lang`: the Arabic page when one
 * exists, otherwise the English page. Keeps any #hash.
 * @param {Lang} lang
 * @param {string} href a site-relative English path, e.g. "/services#seo"
 */
export function localizedHref(lang, href) {
  if (lang !== "ar") return href;
  const hashAt = href.indexOf("#");
  const path = hashAt === -1 ? href : href.slice(0, hashAt);
  const hash = hashAt === -1 ? "" : href.slice(hashAt);
  return AR_PAGES.includes(path) ? `${arabicPath(path)}${hash}` : href;
}

/**
 * Each page in AR_PAGES and its Arabic version, mapped to each other
 * @returns {Record<string, Translation>}
 */
export function pageTranslations() {
  /** @type {Record<string, Translation>} */
  const result = {};
  for (const path of AR_PAGES) {
    result[path] = { href: arabicPath(path), lang: "ar" };
    result[arabicPath(path)] = { href: path, lang: "en" };
  }
  return result;
}

/**
 * Runs in <head> before the page paints: an /ar page gets lang="ar" dir="rtl"
 * on <html>. The static HTML says "en" because every page shares one root
 * layout. HtmlLang keeps it right after client-side navigation.
 */
export const HTML_LANG_SCRIPT = `(function(){var p=location.pathname,b=document.documentElement.getAttribute("data-base")||"";if(b&&p.indexOf(b)===0)p=p.slice(b.length)||"/";if(p==="/ar"||p.indexOf("/ar/")===0){document.documentElement.lang="ar";document.documentElement.dir="rtl"}})();`;
