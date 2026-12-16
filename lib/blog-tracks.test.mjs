import test from "node:test";
import assert from "node:assert/strict";
import { toTrack, topicTags, filterPosts, trackCounts, relatedPosts, parseFilters, filtersToSearch } from "./blog-tracks.mjs";

const post = (slug, { date = "2026-09-26", lang = "en", track = "business", tags = [] } = {}) => ({
  slug,
  date,
  lang,
  track,
  tags,
});

const posts = [
  post("cost", { tags: ["Next.js", "Pricing", "Business"] }),
  post("vs-wp", { tags: ["Next.js", "WordPress", "Business"] }),
  post("migrate", { tags: ["Next.js", "WordPress", "SEO"] }),
  post("migrate-ar", { lang: "ar", tags: ["ووردبريس", "Next.js", "SEO"] }),
  post("indexnow", { date: "2026-12-20", track: "engineering", tags: ["next.js", "Deploy", "SEO"] }),
];

test("a post without a track, or with an unknown one, is a business post", () => {
  assert.equal(toTrack(undefined), "business");
  assert.equal(toTrack("other"), "business");
  assert.equal(toTrack("engineering"), "engineering");
});

test("topics are tags used by at least 2 posts, most used first, case-insensitive", () => {
  assert.deepEqual(topicTags(posts), ["Next.js", "SEO", "Business", "WordPress"]);
});

test("a tag repeated inside one post counts once", () => {
  assert.deepEqual(topicTags([post("a", { tags: ["SEO", "seo"] }), post("b", { tags: ["X"] })]), []);
});

test("filtering by track keeps only that track", () => {
  assert.deepEqual(
    filterPosts(posts, { track: "engineering" }).map((p) => p.slug),
    ["indexnow"],
  );
});

test("filtering by topic matches the tag whatever its case", () => {
  assert.deepEqual(
    filterPosts(posts, { topic: "next.js" }).map((p) => p.slug),
    ["cost", "vs-wp", "migrate", "migrate-ar", "indexnow"],
  );
});

test("track and topic filters combine", () => {
  assert.deepEqual(
    filterPosts(posts, { track: "business", topic: "SEO" }).map((p) => p.slug),
    ["migrate", "migrate-ar"],
  );
});

test("no filter returns every post", () => {
  assert.equal(filterPosts(posts).length, 5);
});

test("track counts feed the tab labels", () => {
  assert.deepEqual(trackCounts(posts), { business: 4, engineering: 1 });
});

test("related posts: shared tags, then language, then track decide the order", () => {
  // "migrate" (en, business): vs-wp, indexnow and migrate-ar share 2 tags; cost shares 1.
  // Of the three: vs-wp has the same language and track, indexnow the same language, migrate-ar the same track.
  assert.deepEqual(
    relatedPosts(posts[2], posts, 4).map((p) => p.slug),
    ["vs-wp", "indexnow", "migrate-ar", "cost"],
  );
});

test("related posts never include the post itself", () => {
  assert.ok(!relatedPosts(posts[2], posts, 10).some((p) => p.slug === "migrate"));
});

test("with no shared tags, the same language and track come before a newer post", () => {
  const lonely = post("lonely", { tags: ["Unique"] });
  assert.equal(relatedPosts(lonely, [...posts, lonely], 1)[0].track, "business");
  assert.equal(relatedPosts(lonely, [...posts, lonely], 1)[0].lang, "en");
});

test("when everything else is equal, the newest post comes first", () => {
  const a = post("a", { date: "2026-01-01", tags: ["X"] });
  const b = post("b", { date: "2026-06-01", tags: ["X"] });
  const c = post("c", { tags: ["X"] });
  assert.deepEqual(relatedPosts(c, [a, b, c], 2).map((p) => p.slug), ["b", "a"]);
});

test("filters are read from the address, with the topic's own spelling", () => {
  assert.deepEqual(parseFilters("?track=engineering&topic=seo", ["Next.js", "SEO"]), { track: "engineering", topic: "SEO" });
});

test("unknown tracks and topics in the address are ignored", () => {
  assert.deepEqual(parseFilters("?track=admin&topic=nope", ["SEO"]), { track: "all", topic: null });
  assert.deepEqual(parseFilters("", ["SEO"]), { track: "all", topic: null });
});

test("filters are written to the address, and no filter means no query", () => {
  assert.equal(filtersToSearch({ track: "engineering", topic: "Next.js" }), "?track=engineering&topic=Next.js");
  assert.equal(filtersToSearch({ track: "all", topic: null }), "");
});

test("writing then reading the filters gives them back", () => {
  const filters = { track: "business", topic: "WordPress" };
  assert.deepEqual(parseFilters(filtersToSearch(filters), ["WordPress"]), filters);
});
