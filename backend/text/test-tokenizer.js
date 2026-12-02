import assert from "node:assert";
import { tokenize } from "./tokenizer.js";

assert.deepStrictEqual(
  tokenize("How to do Binary Search in Java?"),
  ["binary", "search", "java"]
);
assert.deepStrictEqual(tokenize("C++ vector vs C# list"), ["c++", "vector", "vs", "c#", "list"]);
assert.deepStrictEqual(tokenize("Node.js and ASP.NET"), ["node.js", "asp.net"]);
assert.deepStrictEqual(tokenize("binary-search, sorted_list."), ["binary", "search", "sorted_list"]);
assert.deepStrictEqual(tokenize("The and of", { removeStops: false }), ["the", "and", "of"]);
assert.deepStrictEqual(tokenize(""), []);
assert.deepStrictEqual(tokenize(null), []);

console.log("All tokenizer tests passed");