import test from "node:test";
import assert from "node:assert/strict";
import { trailingSlashTarget, TRAILING_SLASH_SCRIPT } from "./trailing-slash.mjs";

test("a page path with a trailing slash goes to the same path without it", () => {
  assert.equal(trailingSlashTarget("/blog/"), "/blog");
});

test("a post path keeps its slug", () => {
  assert.equal(trailingSlashTarget("/blog/nextjs-website-cost/"), "/blog/nextjs-website-cost");
});

test("the query and the hash are kept", () => {
  assert.equal(trailingSlashTarget("/work/", "?ref=linkedin", "#case"), "/work?ref=linkedin#case");
});

test("several trailing slashes are all removed", () => {
  assert.equal(trailingSlashTarget("/about///"), "/about");
});

test("a path without a trailing slash stays (a real missing page shows the 404)", () => {
  assert.equal(trailingSlashTarget("/blog/no-such-post"), null);
});

test("the home page stays, so the 404 page can never loop", () => {
  assert.equal(trailingSlashTarget("/"), null);
  assert.equal(trailingSlashTarget("//"), null);
});

test("a preview base path is kept", () => {
  assert.equal(trailingSlashTarget("/preview/blog/"), "/preview/blog");
});

/** Runs the inline script against a fake location and returns where it went */
function runScript(pathname, search = "", hash = "") {
  const calls = [];
  const location = { pathname, search, hash, replace: (to) => calls.push(to) };
  new Function("location", TRAILING_SLASH_SCRIPT)(location);
  return calls;
}

test("the inline script redirects a trailing-slash path once", () => {
  assert.deepEqual(runScript("/blog/", "?a=1", "#x"), ["/blog?a=1#x"]);
});

test("the inline script does nothing for a path without a trailing slash", () => {
  assert.deepEqual(runScript("/blog/no-such-post"), []);
});
