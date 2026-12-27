import { test } from "node:test";
import assert from "node:assert/strict";
import { pageTitle, TITLE_LIMIT } from "./page-title.mjs";

const BRAND = "Amr Elshabrawy";

test("a short title keeps the brand", () => {
  assert.deepEqual(pageTitle("Case Studies", BRAND), { text: "Case Studies | Amr Elshabrawy", withBrand: true });
});

test("a title that fits exactly with the brand keeps it", () => {
  const title = "x".repeat(TITLE_LIMIT - " | Amr Elshabrawy".length);
  assert.equal(pageTitle(title, BRAND).text.length, TITLE_LIMIT);
  assert.equal(pageTitle(title, BRAND).withBrand, true);
});

test("one character over the limit drops the brand", () => {
  const title = "x".repeat(TITLE_LIMIT - " | Amr Elshabrawy".length + 1);
  assert.deepEqual(pageTitle(title, BRAND), { text: title, withBrand: false });
});

test("a long live title drops the brand and keeps every word of its own", () => {
  const title = "Salla vs a Custom Next.js Store: Which One Fits Your Brand?";
  assert.deepEqual(pageTitle(title, BRAND), { text: title, withBrand: false });
});

test("Arabic titles are measured the same way", () => {
  assert.equal(pageTitle("تصميم متجر سلة", BRAND).withBrand, true);
  assert.equal(pageTitle("تحويل موقع ووردبريس إلى Next.js دون أن تخسر ترتيبك في جوجل", BRAND).withBrand, false);
});

test("a custom limit is respected", () => {
  assert.equal(pageTitle("About", BRAND, 10).withBrand, false);
});
