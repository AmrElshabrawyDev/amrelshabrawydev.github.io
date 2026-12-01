// ====================================
// 🩺 Check each sitemap page before IndexNow submits it
// ====================================
// The build-level wait in indexnow.mjs proves that the new build reached GitHub
// Pages, but a single page can still answer 404 or come from a cached copy of
// the previous build. Each page must answer 200 AND contain the new build ID,
// which Next.js writes into every exported page. The 404 page holds the build
// ID too, so the status code alone tells a missing page apart.

const ATTEMPTS = 3;
const RETRY_DELAY_MS = 5_000;
const CONCURRENCY = 4;

let requestCount = 0;

/** A new query value on every request skips the CDN's cached copy. */
function cacheBusted(url) {
  const busted = new URL(url);
  requestCount += 1;
  busted.searchParams.set("t", `${Date.now()}-${requestCount}`);
  return busted.href;
}

/** One request: is this page live and from the new build? */
export async function checkPage(url, buildId, { fetch = globalThis.fetch } = {}) {
  try {
    const response = await fetch(cacheBusted(url), { redirect: "follow" });
    if (response.status !== 200) return { url, ok: false, reason: `HTTP ${response.status}` };
    const html = await response.text();
    if (!html.includes(buildId)) return { url, ok: false, reason: "still serving an older build" };
    return { url, ok: true };
  } catch (error) {
    return { url, ok: false, reason: `network error: ${error.message}` };
  }
}

/** Runs task() for every item, at most `limit` at the same time, keeping the order. */
async function mapLimited(items, limit, task) {
  const results = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await task(items[index]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

/**
 * Checks every URL, then retries only the failed ones (a CDN copy can take a
 * few seconds to refresh). Returns the healthy URLs in sitemap order and the
 * failed ones with the reason from their last attempt.
 */
export async function checkPages(
  urls,
  buildId,
  {
    fetch = globalThis.fetch,
    attempts = ATTEMPTS,
    retryDelayMs = RETRY_DELAY_MS,
    sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  } = {},
) {
  const lastResult = new Map();
  let pending = urls;

  for (let attempt = 1; attempt <= attempts && pending.length > 0; attempt++) {
    if (attempt > 1) await sleep(retryDelayMs);
    const results = await mapLimited(pending, CONCURRENCY, (url) => checkPage(url, buildId, { fetch }));
    for (const result of results) lastResult.set(result.url, result);
    pending = results.filter((result) => !result.ok).map((result) => result.url);
  }

  const healthy = urls.filter((url) => lastResult.get(url)?.ok);
  const failed = urls
    .filter((url) => !lastResult.get(url)?.ok)
    .map((url) => ({ url, reason: lastResult.get(url).reason }));
  return { healthy, failed };
}
