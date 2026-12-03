import * as tokenizerModule from "../text/tokenizer.js";
import * as stopwordsModule from "../text/stopwords.js";

const tokenize = tokenizerModule.tokenize ?? Object.values(tokenizerModule)[0];
const stopwordList = Object.values(stopwordsModule)[0] ?? [];

if (typeof tokenize !== "function") {
  throw new Error("tokenizer.js has no exported function");
}

const stop = new Set(stopwordList);

if (stop.size === 0) {
  console.warn("Warning: stopwords.js has no export, so no words are removed");
}

export function processQuery(query) {
  if (typeof query !== "string") return [];

  const tokens = tokenize(query).filter((word) => !stop.has(word));

  return [...new Set(tokens)];
}

