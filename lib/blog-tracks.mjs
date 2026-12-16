// ====================================
// 🗂️ Blog tracks, topics and related posts
// ====================================
// Pure functions (no file access) so they run in the browser filter and in tests.

/**
 * @typedef {"business" | "engineering"} Track
 * @typedef {{ slug: string, date: string, lang: string, track: Track, tags: string[] }} PostLike
 * @typedef {{ track: "all" | Track, topic: string | null }} Filters
 */

/** The two kinds of article; a post without `track` in its frontmatter is "business" */
/** @type {Track[]} */
export const TRACKS = ["business", "engineering"];

/** @param {unknown} value @returns {Track} */
export const toTrack = (value) => (value === "engineering" ? "engineering" : "business");

/** @param {string} tag */

const key = (tag) => tag.trim().toLowerCase();

/**
 * Topics shown as filters: tags used by at least `min` posts, most used first
 * @param {PostLike[]} posts
 * @returns {string[]}
 */
export function topicTags(posts, min = 2) {
  const counts = new Map();
  for (const post of posts) {
    for (const tag of new Set(post.tags.map(key))) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  // Keep the spelling of the first post that used the tag ("Next.js", not "next.js")
  const label = new Map();
  for (const post of posts) for (const tag of post.tags) if (!label.has(key(tag))) label.set(key(tag), tag);

  return [...counts]
    .filter(([, count]) => count >= min)
    .sort(([a, countA], [b, countB]) => countB - countA || a.localeCompare(b))
    .map(([tag]) => label.get(tag));
}

/**
 * Posts in a track ("all" for every track) that carry a topic (null for any topic)
 * @template {PostLike} T
 * @param {T[]} posts
 * @param {Partial<Filters>} [filters]
 * @returns {T[]}
 */
export function filterPosts(posts, { track = "all", topic = null } = {}) {
  return posts.filter(
    (post) =>
      (track === "all" || post.track === track) &&
      (topic === null || post.tags.some((tag) => key(tag) === key(topic))),
  );
}

/**
 * How many posts each track has, for the tab labels
 * @param {PostLike[]} posts
 * @returns {Record<Track, number>}
 */
export function trackCounts(posts) {
  return /** @type {Record<Track, number>} */ (
    Object.fromEntries(TRACKS.map((track) => [track, posts.filter((post) => post.track === track).length]))
  );
}

/**
 * The filters in an address query ("?track=engineering&topic=SEO"); unknown values are ignored
 * @param {string} search
 * @param {string[]} topics
 * @returns {Filters}
 */
export function parseFilters(search, topics) {
  const params = new URLSearchParams(search);
  const track = params.get("track");
  const topic = params.get("topic");
  return {
    track: track === "business" || track === "engineering" ? track : "all",
    topic: topics.find((tag) => key(tag) === key(topic ?? "")) ?? null,
  };
}

/**
 * The address query for some filters ("" when nothing is filtered)
 * @param {Filters} filters
 */
export function filtersToSearch({ track, topic }) {
  const params = new URLSearchParams();
  if (track !== "all") params.set("track", track);
  if (topic) params.set("topic", topic);
  const query = params.toString();
  return query ? `?${query}` : "";
}

/**
 * The posts most related to `post`: more shared tags first, then the same
 * language, then the same track, then the newest. Falls back to the newest
 * posts when nothing shares a tag, so the section is never empty.
 * @template {PostLike} T
 * @param {PostLike} post
 * @param {T[]} posts
 * @returns {T[]}
 */
export function relatedPosts(post, posts, limit = 2) {
  const tags = new Set(post.tags.map(key));
  return posts
    .filter((other) => other.slug !== post.slug)
    .map((other) => ({
      other,
      shared: other.tags.filter((tag) => tags.has(key(tag))).length,
      sameLang: other.lang === post.lang ? 1 : 0,
      sameTrack: other.track === post.track ? 1 : 0,
    }))
    .sort(
      (a, b) =>
        b.shared - a.shared ||
        b.sameLang - a.sameLang ||
        b.sameTrack - a.sameTrack ||
        b.other.date.localeCompare(a.other.date),
    )
    .slice(0, limit)
    .map(({ other }) => other);
}
