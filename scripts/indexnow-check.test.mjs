// Tests for the per-URL health check that runs before IndexNow submits.
// The network is the only boundary, so each test passes its own fake fetch.
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkPage, checkPages } from "./indexnow-check.mjs";

const NEW_BUILD = "NEWbuild123";
const OLD_BUILD = "OLDbuild999";
const page = (buildId) => `<html><script>self.__next_f.push([1,"{\\"b\\":\\"${buildId}\\"}"])</script></html>`;

// A fake fetch that answers from a table: url path -> [status, body] per attempt
function fakeFetch(answers) {
  const calls = [];
  const fetch = async (url) => {
    calls.push(url);
    const { pathname } = new URL(url);
    const queue = answers[pathname];
    const answer = queue.length > 1 ? queue.shift() : queue[0];
    if (answer instanceof Error) throw answer;
    const [status, body] = answer;
    return { status, text: async () => body };
  };
  return { fetch, calls };
}

const noWait = async () => {};

test("a 200 page that holds the new build ID is healthy", async () => {
  const { fetch } = fakeFetch({ "/work": [[200, page(NEW_BUILD)]] });
  const result = await checkPage("https://example.com/work", NEW_BUILD, { fetch });
  assert.deepEqual(result, { url: "https://example.com/work", ok: true });
});

test("a 404 page is not healthy, even though it holds the new build ID", async () => {
  const { fetch } = fakeFetch({ "/gone": [[404, page(NEW_BUILD)]] });
  const result = await checkPage("https://example.com/gone", NEW_BUILD, { fetch });
  assert.deepEqual(result, { url: "https://example.com/gone", ok: false, reason: "HTTP 404" });
});

test("a 200 page from the previous build (a cached copy) is not healthy", async () => {
  const { fetch } = fakeFetch({ "/blog": [[200, page(OLD_BUILD)]] });
  const result = await checkPage("https://example.com/blog", NEW_BUILD, { fetch });
  assert.deepEqual(result, {
    url: "https://example.com/blog",
    ok: false,
    reason: "still serving an older build",
  });
});

test("a network error is reported, not thrown", async () => {
  const { fetch } = fakeFetch({ "/about": [new Error("ECONNRESET")] });
  const result = await checkPage("https://example.com/about", NEW_BUILD, { fetch });
  assert.deepEqual(result, {
    url: "https://example.com/about",
    ok: false,
    reason: "network error: ECONNRESET",
  });
});

test("every request carries a different cache-busting t= value, and keeps the page path", async () => {
  const { fetch, calls } = fakeFetch({ "/work": [[200, page(OLD_BUILD)], [200, page(NEW_BUILD)]] });
  await checkPages(["https://example.com/work"], NEW_BUILD, { fetch, sleep: noWait });
  assert.equal(calls.length, 2);
  for (const call of calls) {
    const url = new URL(call);
    assert.equal(url.pathname, "/work");
    assert.match(url.searchParams.get("t") ?? "", /^\d+-\d+$/);
  }
  assert.notEqual(calls[0], calls[1]);
});

test("a page that is stale at first and fresh on the next attempt ends up healthy", async () => {
  const { fetch, calls } = fakeFetch({ "/work": [[200, page(OLD_BUILD)], [200, page(NEW_BUILD)]] });
  const result = await checkPages(["https://example.com/work"], NEW_BUILD, { fetch, sleep: noWait });
  assert.deepEqual(result, { healthy: ["https://example.com/work"], failed: [] });
  assert.equal(calls.length, 2);
});

test("only failed pages are retried, and each at most 3 times", async () => {
  const { fetch, calls } = fakeFetch({
    "/": [[200, page(NEW_BUILD)]],
    "/gone": [[404, page(NEW_BUILD)]],
  });
  const result = await checkPages(["https://example.com/", "https://example.com/gone"], NEW_BUILD, {
    fetch,
    sleep: noWait,
  });
  assert.deepEqual(result, {
    healthy: ["https://example.com/"],
    failed: [{ url: "https://example.com/gone", reason: "HTTP 404" }],
  });
  assert.equal(calls.filter((url) => new URL(url).pathname === "/").length, 1);
  assert.equal(calls.filter((url) => new URL(url).pathname === "/gone").length, 3);
});

test("healthy URLs keep the sitemap order", async () => {
  const urls = ["/c", "/a", "/b"].map((path) => `https://example.com${path}`);
  const answers = Object.fromEntries(["/c", "/a", "/b"].map((path) => [path, [[200, page(NEW_BUILD)]]]));
  const { fetch } = fakeFetch(answers);
  const result = await checkPages(urls, NEW_BUILD, { fetch, sleep: noWait });
  assert.deepEqual(result.healthy, urls);
});

test("no more than 4 pages are fetched at the same time", async () => {
  let inFlight = 0;
  let maxInFlight = 0;
  const fetch = async () => {
    inFlight += 1;
    maxInFlight = Math.max(maxInFlight, inFlight);
    await new Promise((resolve) => setTimeout(resolve, 5));
    inFlight -= 1;
    return { status: 200, text: async () => page(NEW_BUILD) };
  };
  const urls = Array.from({ length: 10 }, (_, i) => `https://example.com/p${i}`);
  const result = await checkPages(urls, NEW_BUILD, { fetch, sleep: noWait });
  assert.equal(result.healthy.length, 10);
  assert.equal(maxInFlight, 4);
});
