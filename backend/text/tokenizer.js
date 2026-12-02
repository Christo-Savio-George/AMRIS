import { removeStopWords } from "./stopwords.js";

// Matches, in order of priority:
//   c++  c#  .net          special programming terms
//   node.js  asp.net  my_var   letters/digits joined by . or _
// Everything else (spaces, commas, hyphens, brackets) is a separator,
// so "binary-search" becomes "binary" and "search".
const TOKEN_REGEX = /c\+\+|c#|\.net|[a-z0-9]+(?:[._][a-z0-9]+)*/g;

/**
 * Turns text into a list of tokens (words).
 * Use the SAME function for documents and for queries.
 *
 * @param {string} text
 * @param {{ removeStops?: boolean }} options
 * @returns {string[]}
 */
export function tokenize(text, { removeStops = true } = {}) {
  if (typeof text !== "string" || text.length === 0) return [];

  const tokens = text.toLowerCase().match(TOKEN_REGEX) ?? [];
  return removeStops ? removeStopWords(tokens) : tokens;
}