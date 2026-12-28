import { test } from "node:test";
import assert from "node:assert/strict";
import { isArabicPath, arabicPath, localizedHref, pageTranslations, AR_PAGES, HTML_LANG_SCRIPT } from "./locale.mjs";

test("only /ar and paths under it are Arabic", () => {
  assert.equal(isArabicPath("/ar"), true);
  assert.equal(isArabicPath("/ar/services"), true);
  assert.equal(isArabicPath("/"), false);
  assert.equal(isArabicPath("/archive"), false);
  assert.equal(isArabicPath("/blog/salla-store-mistakes"), false);
});

test("the Arabic home is /ar, other pages add /ar in front", () => {
  assert.equal(arabicPath("/"), "/ar");
  assert.equal(arabicPath("/services"), "/ar/services");
});

test("English links never change", () => {
  assert.equal(localizedHref("en", "/services"), "/services");
  assert.equal(localizedHref("en", "/work"), "/work");
});

test("Arabic links go to the Arabic page when it exists, keeping the #hash", () => {
  assert.equal(localizedHref("ar", "/"), "/ar");
  assert.equal(localizedHref("ar", "/contact"), "/ar/contact");
  assert.equal(localizedHref("ar", "/services#technical-seo"), "/ar/services#technical-seo");
});

test("Arabic links to a page with no Arabic version stay English (no 404)", () => {
  assert.equal(localizedHref("ar", "/work/weather-app"), "/work/weather-app");
  assert.equal(localizedHref("ar", "/blog/nextjs-website-cost"), "/blog/nextjs-website-cost");
  assert.equal(localizedHref("ar", "/work/kosovo-travels"), "/ar/work/kosovo-travels");
});

test("every Arabic page and its English page point at each other", () => {
  const pairs = pageTranslations();
  assert.equal(Object.keys(pairs).length, AR_PAGES.length * 2);
  for (const [path, { href, lang }] of Object.entries(pairs)) {
    assert.equal(pairs[href].href, path, `${href} does not point back to ${path}`);
    assert.equal(lang, isArabicPath(href) ? "ar" : "en");
  }
  assert.deepEqual(pairs["/"], { href: "/ar", lang: "ar" });
  assert.deepEqual(pairs["/ar/services"], { href: "/services", lang: "en" });
});

/** Runs the inline <head> script against a fake page and returns <html>'s lang and dir */
function runHtmlLangScript(pathname, base = "") {
  const attrs = { "data-base": base || null };
  const documentElement = { lang: "en", dir: "", getAttribute: (name) => attrs[name] };
  new Function("location", "document", HTML_LANG_SCRIPT)({ pathname }, { documentElement });
  return { lang: documentElement.lang, dir: documentElement.dir };
}

test("the head script marks /ar pages Arabic and right-to-left", () => {
  assert.deepEqual(runHtmlLangScript("/ar"), { lang: "ar", dir: "rtl" });
  assert.deepEqual(runHtmlLangScript("/ar/services"), { lang: "ar", dir: "rtl" });
});

test("the head script leaves English pages alone", () => {
  assert.deepEqual(runHtmlLangScript("/"), { lang: "en", dir: "" });
  assert.deepEqual(runHtmlLangScript("/archive"), { lang: "en", dir: "" });
});

test("the head script ignores a preview base path", () => {
  assert.deepEqual(runHtmlLangScript("/preview/ar/contact", "/preview"), { lang: "ar", dir: "rtl" });
  assert.deepEqual(runHtmlLangScript("/preview/services", "/preview"), { lang: "en", dir: "" });
});
