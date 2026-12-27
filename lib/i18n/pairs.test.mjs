import { test } from "node:test";
import assert from "node:assert/strict";
import { postTranslations, languageAlternates } from "./pairs.mjs";

const en = { slug: "wordpress-to-nextjs-migration-seo", lang: "en", translation: "wordpress-to-nextjs-arabic-migration" };
const ar = { slug: "wordpress-to-nextjs-arabic-migration", lang: "ar", translation: "wordpress-to-nextjs-migration-seo" };
const alone = { slug: "nextjs-website-cost", lang: "en" };

test("a pair maps each path to the other, with the other's language", () => {
  assert.deepEqual(postTranslations([en, ar, alone]), {
    "/blog/wordpress-to-nextjs-migration-seo": { href: "/blog/wordpress-to-nextjs-arabic-migration", lang: "ar" },
    "/blog/wordpress-to-nextjs-arabic-migration": { href: "/blog/wordpress-to-nextjs-migration-seo", lang: "en" },
  });
});

test("a post without a translation gets no entry", () => {
  assert.deepEqual(postTranslations([alone]), {});
});

test("naming a post that does not exist stops the build", () => {
  assert.throws(() => postTranslations([en]), /no such post exists/);
});

test("a translation that does not point back stops the build", () => {
  assert.throws(() => postTranslations([en, { ...ar, translation: undefined }]), /does not name it back/);
});

test("two posts in the same language cannot be a pair", () => {
  assert.throws(() => postTranslations([en, { ...ar, lang: "en" }]), /both "en"/);
});

test("hreflang lists both languages and English as the default, from either side", () => {
  const fromEn = languageAlternates("/blog/a", "en", { href: "/blog/b", lang: "ar" });
  const fromAr = languageAlternates("/blog/b", "ar", { href: "/blog/a", lang: "en" });
  assert.deepEqual(fromEn, { en: "/blog/a", ar: "/blog/b", "x-default": "/blog/a" });
  assert.deepEqual(fromAr, fromEn);
});

test("a page without a translation gets no hreflang", () => {
  assert.equal(languageAlternates("/blog/a", "en", undefined), undefined);
});
