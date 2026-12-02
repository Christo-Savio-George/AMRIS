import assert from "node:assert";
import { buildIndex, searchAll } from "./inverted-index.js";

const docs = [
  { id: 1, title: "Binary search in Java", body: "Binary search halves the list each step." },
  { id: 2, title: "Linear search", body: "Check every item in the list." },
  { id: 3, title: "Python sorting", body: "Sort a list with sorted()." },
];

const index = buildIndex(docs);

// "binary" appears 2 times in doc 1 only
assert.strictEqual(index.terms.get("binary").get(1), 2);
assert.strictEqual(index.terms.get("binary").has(2), false);

assert.deepStrictEqual(searchAll(index, "binary search").sort(), [1]);
assert.deepStrictEqual(searchAll(index, "search").sort(), [1, 2]);
assert.deepStrictEqual(searchAll(index, "list").sort(), [1, 2, 3]);
assert.deepStrictEqual(searchAll(index, "binary python"), []);
assert.deepStrictEqual(searchAll(index, "the"), []); // only a stop word

console.log("All index tests passed");
console.log([...index.terms.entries()].slice(0, 5));