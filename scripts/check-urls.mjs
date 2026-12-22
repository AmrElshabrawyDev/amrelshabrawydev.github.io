// ====================================
// 🔗 Check that no public URL disappears
// ====================================
// Runs after the build in .github/workflows/deploy.yml. scripts/url-inventory.json lists every
// URL the live site has served. Each one must still have its page in out/ and
// still be in the built sitemap, or the deploy stops: a missing page is a broken
// link for visitors and a lost ranking on Google.
//
// Usage: node scripts/check-urls.mjs [out-dir]

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

/** The exported file GitHub Pages serves for a path ("/" → index.html, "/blog" → blog.html) */
export const fileForPath = (path) => (path === "/" ? "index.html" : `${path.replace(/^\//, "")}.html`);

/** Paths from the built sitemap, without the domain */
export function sitemapPaths(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => new URL(loc).pathname);
}

/** Every inventory path whose page or sitemap entry is gone, with the reason */
export function findProblems(paths, outDir) {
  const sitemapFile = join(outDir, "sitemap.xml");
  if (!existsSync(sitemapFile)) return [{ path: "/sitemap.xml", reason: "no sitemap in the build" }];
  const inSitemap = new Set(sitemapPaths(readFileSync(sitemapFile, "utf8")));

  return paths.flatMap((path) => {
    if (!existsSync(join(outDir, fileForPath(path)))) return [{ path, reason: `no ${fileForPath(path)} in the build` }];
    if (!inSitemap.has(path)) return [{ path, reason: "missing from the sitemap" }];
    return [];
  });
}

// Run from the command line (not when a test imports this file)
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const outDir = process.argv[2] ?? "out";
  const inventoryFile = new URL("./url-inventory.json", import.meta.url);
  const { paths } = JSON.parse(readFileSync(inventoryFile, "utf8"));
  const problems = findProblems(paths, outDir);

  if (problems.length > 0) {
    for (const { path, reason } of problems) console.error(`❌ ${path}: ${reason}`);
    console.error(`URL check failed: ${problems.length} of ${paths.length} public URLs would break.`);
    process.exit(1);
  }
  console.log(`✅ URL check: all ${paths.length} public URLs are in the build and the sitemap.`);
}
