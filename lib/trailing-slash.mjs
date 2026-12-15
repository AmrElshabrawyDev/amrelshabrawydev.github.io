// ====================================
// ↩️ Trailing slash: send "/blog/" to "/blog"
// ====================================
// Pages are exported as files ("blog.html"), so GitHub Pages answers "/blog"
// but serves its 404 page for "/blog/". The 404 page runs this script first:
// a path that ends with "/" goes to the same path without it, keeping the
// query and the hash. The real URLs (no trailing slash) do not change.

/** The address to send a visitor to, or null when the path should stay */
export function trailingSlashTarget(pathname, search = "", hash = "") {
  if (!pathname.endsWith("/")) return null;
  const trimmed = pathname.replace(/\/+$/, "");
  // "/" and "//" trim to "": the home page, nothing to fix
  return trimmed ? trimmed + search + hash : null;
}

/** Inline script for the 404 page, so it runs before the page loads React */
export const TRAILING_SLASH_SCRIPT = `(function(){var t=(${trailingSlashTarget.toString()})(location.pathname,location.search,location.hash);if(t)location.replace(t);})();`;
