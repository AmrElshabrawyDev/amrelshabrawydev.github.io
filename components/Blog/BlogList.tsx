"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { PostMeta } from "@/lib/blog";
import { filterPosts, filtersToSearch, parseFilters, topicTags, trackCounts } from "@/lib/blog-tracks.mjs";
import { PostCard } from "@/components/Blog/PostCard";

type TrackFilter = "all" | PostMeta["track"];

const TABS: { value: TrackFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "business", label: "For business owners" },
  { value: "engineering", label: "Engineering notes" },
];

// The address is the only place the filters live: "?track=engineering&topic=SEO"
// can be shared, and the back button works. replaceState fires no event, so we send one.
const FILTER_EVENT = "blog-filters-change";

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(FILTER_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(FILTER_EVENT, onChange);
  };
}

const browserSearch = () => window.location.search;
/** The static HTML is built with no filter, so it lists every post */
const serverSearch = () => "";

const chip = (active: boolean) =>
  `px-3 py-1.5 text-[11px] font-mono font-bold uppercase tracking-wider border cursor-pointer ${
    active ? "border-primary text-primary" : "border-border-default text-text-secondary hover:text-text-primary"
  }`;

/**
 * Every post is in the HTML (so search engines see the whole list); the tabs and
 * topics only hide cards in the browser. The tabs appear once both tracks have posts.
 */
export function BlogList({ posts }: { posts: PostMeta[] }) {
  const topics = useMemo(() => topicTags(posts), [posts]);
  const counts = useMemo(() => trackCounts(posts), [posts]);
  const showTabs = counts.business > 0 && counts.engineering > 0;

  const search = useSyncExternalStore(subscribe, browserSearch, serverSearch);
  const { track, topic } = useMemo(() => parseFilters(search, topics), [search, topics]);

  const choose = (nextTrack: TrackFilter, nextTopic: string | null) => {
    const query = filtersToSearch({ track: nextTrack, topic: nextTopic });
    window.history.replaceState(null, "", `${window.location.pathname}${query}`);
    window.dispatchEvent(new Event(FILTER_EVENT));
  };

  const visible = filterPosts(posts, { track, topic });
  const filtered = track !== "all" || topic !== null;

  return (
    <>
      {showTabs && (
        <div role="tablist" aria-label="Article type" className="flex flex-wrap border-b border-border-default mb-6">
          {TABS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={track === value}
              onClick={() => choose(value, topic)}
              className={`px-5 py-3 -mb-px text-[13px] font-mono font-bold uppercase tracking-wider border-b-2 cursor-pointer ${
                track === value ? "border-primary text-text-primary" : "border-transparent text-text-secondary hover:text-text-primary"
              }`}
            >
              {label}{" "}
              <span className="text-text-tertiary font-medium">
                {value === "all" ? posts.length : counts[value]}
              </span>
            </button>
          ))}
        </div>
      )}

      {topics.length > 0 && (
        <div role="group" aria-label="Topics" className="flex flex-wrap gap-2 mb-10">
          <button type="button" aria-pressed={topic === null} onClick={() => choose(track, null)} className={chip(topic === null)}>
            All topics
          </button>
          {topics.map((tag) => (
            <button
              key={tag}
              type="button"
              aria-pressed={topic === tag}
              onClick={() => choose(track, topic === tag ? null : tag)}
              className={chip(topic === tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {visible.length === 0 ? (
        <p className="py-16 text-center text-text-secondary">
          No articles match these filters yet.{" "}
          <button type="button" onClick={() => choose("all", null)} className="text-primary underline cursor-pointer">
            Show all articles
          </button>
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {visible.map((post, index) => (
            <PostCard key={post.slug} post={post} featured={!filtered && index === 0} />
          ))}
        </div>
      )}
    </>
  );
}
