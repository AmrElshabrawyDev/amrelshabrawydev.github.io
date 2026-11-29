// ====================================
// 🧩 Fix Next.js route files built on Windows
// ====================================
// Runs after `build` (see "postbuild" in package.json).
//
// When navigating, Next.js prefetches one data file per page, named with dots:
//   out/services/__next.services.__PAGE__.txt
// Built on Windows (seen with Next 16.3.6), those names come out as folders:
//   out/services/__next.services/__PAGE__.txt
// so every prefetch gets a 404 and page changes are slower. This moves each
// nested file back to its dotted name. On Linux and macOS there is nothing to
// fix and it does nothing.
//
// Usage: node scripts/fix-segment-files.mjs [out-dir]

import { existsSync, readdirSync, renameSync, rmSync, statSync } from "node:fs";
import { join, sep } from "node:path";

const OUT_DIR = process.argv[2] ?? "out";

/** Every file under a folder, as paths relative to that folder */
const filesIn = (dir) =>
  readdirSync(dir, { recursive: true })
    .map(String)
    .filter((path) => statSync(join(dir, path)).isFile());

/** Folders named "__next.*" anywhere in the build */
const nestedFolders = (dir) =>
  readdirSync(dir, { recursive: true })
    .map(String)
    .filter((path) => {
      const name = path.split(sep).pop();
      return name.startsWith("__next.") && statSync(join(dir, path)).isDirectory();
    })
    .map((path) => join(dir, path));

if (!existsSync(OUT_DIR)) {
  console.warn(`⚠️  Segment files skipped: no ${OUT_DIR}/ folder`);
  process.exit(0);
}

let moved = 0;
// Outermost folders first, so a folder is handled before anything inside it
const folders = nestedFolders(OUT_DIR).sort((a, b) => a.length - b.length);

for (const folder of folders) {
  if (!existsSync(folder)) continue; // already handled as part of a parent

  for (const file of filesIn(folder)) {
    // "__next.blog" + "$d$slug/__PAGE__.txt" → "__next.blog.$d$slug.__PAGE__.txt"
    const dotted = `${folder}.${file.split(sep).join(".")}`;
    if (!existsSync(dotted)) {
      renameSync(join(folder, file), dotted);
      moved++;
    }
  }
  rmSync(folder, { recursive: true, force: true });
}

if (moved > 0) {
  console.log(`✅ Segment files: moved ${moved} file(s) to their dotted names`);
} else if (folders.length > 0) {
  console.log(`✅ Segment files: removed ${folders.length} leftover folder(s)`);
}
