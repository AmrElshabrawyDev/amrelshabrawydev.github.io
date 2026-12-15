import test from "node:test";
import assert from "node:assert/strict";
import { collectHeadings, rehypeCollectHeadings } from "./headings.mjs";

const text = (value) => ({ type: "text", value });
const el = (tagName, properties, ...children) => ({ type: "element", tagName, properties, children });

const article = {
  type: "root",
  children: [
    el("h1", { id: "title" }, text("Title")),
    el("h2", { id: "the-setup" }, text("The setup")),
    el("p", {}, text("Some text")),
    el("h3", { id: "the-key-file" }, text("The "), el("code", {}, text("key")), text(" file")),
    el("h2", { id: "بيانات-person" }, text("بيانات Person")),
    el("h4", { id: "too-deep" }, text("Too deep")),
    el("h2", {}, text("No id")),
  ],
};

test("h2 and h3 are collected in page order with their depth", () => {
  assert.deepEqual(
    collectHeadings(article).map(({ depth, id }) => [depth, id]),
    [
      [2, "the-setup"],
      [3, "the-key-file"],
      [2, "بيانات-person"],
    ],
  );
});

test("the text joins inline code and trims spaces", () => {
  assert.equal(collectHeadings(article)[1].text, "The key file");
});

test("Arabic headings keep their Arabic id and text", () => {
  assert.deepEqual(collectHeadings(article)[2], { depth: 2, id: "بيانات-person", text: "بيانات Person" });
});

test("h1, h4 and headings without an id are left out", () => {
  const ids = collectHeadings(article).map((heading) => heading.id);
  assert.equal(ids.includes("title"), false);
  assert.equal(ids.includes("too-deep"), false);
  assert.equal(ids.length, 3);
});

test("the rehype plugin fills the given array", () => {
  const into = [];
  rehypeCollectHeadings({ into })(article);
  assert.equal(into.length, 3);
  assert.equal(into[0].id, "the-setup");
});
