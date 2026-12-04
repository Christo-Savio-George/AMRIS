import assert from "node:assert";
import { makeSnippet } from "./snippet.js";

const text = "Python dictionaries store key value pairs. A dictionary maps keys to values. Lists are different.";

// The snippet contains the query word
assert.ok(makeSnippet(text, ["dictionary"]).includes("dictionary"));

// No match: returns the start of the text
assert.ok(makeSnippet(text, ["zzz"]).startsWith("Python dictionaries"));

// Empty text
assert.strictEqual(makeSnippet("", ["a"]), "");

// A match in a long text: the snippet is short, contains it, and shows "..." at the start
const long = "word ".repeat(100) + "needle " + "word ".repeat(100);
const snippet = makeSnippet(long, ["needle"], 10);
assert.ok(snippet.includes("needle"));
assert.ok(snippet.startsWith("... "));
assert.ok(snippet.split(" ").length < 20);

// Punctuation around the word does not stop a match
assert.ok(makeSnippet("Use the (dictionary), then stop.", ["dictionary"]).includes("(dictionary)"));

console.log("All snippet tests passed");
console.log(makeSnippet(text, ["dictionary"]));