import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileForPath, sitemapPaths, findProblems } from "./check-urls.mjs";

const SITE = "https://amrelshabrawydev.github.io";

/** A fake build folder with the given pages and sitemap paths */
function fakeBuild({ files, sitemap }) {
  const dir = mkdtempSync(join(tmpdir(), "check-urls-"));
  for (const file of files) {
    mkdirSync(join(dir, file, ".."), { recursive: true });
    writeFileSync(join(dir, file), "<html></html>");
  }
  if (sitemap) {
    const locs = sitemap.map((path) => `<url><loc>${SITE}${path === "/" ? "" : path}</loc></url>`).join("");
    writeFileSync(join(dir, "sitemap.xml"), `<urlset>${locs}</urlset>`);
  }
  return dir;
}

test("each path maps to the file GitHub Pages serves", () => {
  assert.equal(fileForPath("/"), "index.html");
  assert.equal(fileForPath("/blog"), "blog.html");
  assert.equal(fileForPath("/blog/nextjs-website-cost"), "blog/nextjs-website-cost.html");
});

test("sitemap paths drop the domain, and the home page is /", () => {
  const xml = `<loc>${SITE}</loc><loc>${SITE}/work/dashboard</loc>`;
  assert.deepEqual(sitemapPaths(xml), ["/", "/work/dashboard"]);
});

test("a build that keeps every page and sitemap entry has no problems", () => {
  const dir = fakeBuild({ files: ["index.html", "blog.html", "blog/a.html"], sitemap: ["/", "/blog", "/blog/a"] });
  assert.deepEqual(findProblems(["/", "/blog", "/blog/a"], dir), []);
});

test("a page missing from the build is reported", () => {
  const dir = fakeBuild({ files: ["index.html"], sitemap: ["/", "/blog/a"] });
  assert.deepEqual(findProblems(["/", "/blog/a"], dir), [{ path: "/blog/a", reason: "no blog/a.html in the build" }]);
});

test("a page dropped from the sitemap is reported", () => {
  const dir = fakeBuild({ files: ["index.html", "blog/a.html"], sitemap: ["/"] });
  assert.deepEqual(findProblems(["/", "/blog/a"], dir), [{ path: "/blog/a", reason: "missing from the sitemap" }]);
});

test("a build without a sitemap fails", () => {
  const dir = fakeBuild({ files: ["index.html"] });
  assert.deepEqual(findProblems(["/"], dir), [{ path: "/sitemap.xml", reason: "no sitemap in the build" }]);
});

test("the inventory keeps the 27 URLs the live site served on 2026-12-15 and adds new ones after them", () => {
  const { paths } = JSON.parse(readFileSync(new URL("./url-inventory.json", import.meta.url), "utf8"));
  // Pages are only ever added, so the first 27 stay the 2026-12-15 list
  assert.ok(paths.length >= 27, `only ${paths.length} URLs: one was removed`);
  assert.equal(new Set(paths).size, paths.length, "a URL is listed twice");
  assert.equal(paths[0], "/");
  assert.ok(paths.slice(0, 27).includes("/blog/nextjs-website-cost"));
  // Added once live (2026-12-28)
  for (const path of ["/ar", "/ar/services", "/ar/contact"]) assert.ok(paths.includes(path), `${path} is missing`);
});
