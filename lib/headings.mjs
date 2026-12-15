// ====================================
// 🧭 Headings for the article's table of contents
// ====================================
// rehype-slug gives every heading an id; this collects the h2 and h3 headings
// with those ids while the article renders, so the table of contents links to
// exactly the ids in the page.

/** Plain text of a hast node and everything inside it */
const textOf = (node) =>
  node.type === "text" ? node.value : (node.children ?? []).map(textOf).join("");

/** Every h2 and h3 with an id, in page order: { depth, id, text } */
export function collectHeadings(tree) {
  const headings = [];
  const walk = (node) => {
    if (node.type === "element" && (node.tagName === "h2" || node.tagName === "h3")) {
      const id = node.properties?.id;
      if (id) headings.push({ depth: node.tagName === "h2" ? 2 : 3, id: String(id), text: textOf(node).trim() });
      return;
    }
    (node.children ?? []).forEach(walk);
  };
  walk(tree);
  return headings;
}

/** rehype plugin: fills `into` with the article's headings (run it after rehype-slug) */
export function rehypeCollectHeadings({ into }) {
  return (tree) => {
    into.push(...collectHeadings(tree));
  };
}
