import { tokenize } from "../text/tokenizer.js";

/**
 * Builds an inverted index from documents.
 *
 * index.terms: Map  term -> Map(docId -> termFrequency)
 *   e.g. "binary" -> Map { 1 => 3, 7 => 1 }
 *   meaning "binary" appears 3 times in doc 1 and once in doc 7.
 * index.docLengths: Map  docId -> number of tokens in that doc
 *   (not needed yet, but BM25 will need it later)
 *
 * @param {{ id: number|string, title?: string, body?: string }[]} docs
 */
export function buildIndex(docs) {
  const terms = new Map();
  const docLengths = new Map();

  for (const doc of docs) {
    const tokens = tokenize(`${doc.title ?? ""} ${doc.body ?? ""}`);
    docLengths.set(doc.id, tokens.length);

    for (const token of tokens) {
      if (!terms.has(token)) terms.set(token, new Map());
      const postings = terms.get(token);
      postings.set(doc.id, (postings.get(doc.id) ?? 0) + 1);
    }
  }

  return { terms, docLengths, docCount: docs.length };
}

/**
 * Finds documents matching ALL query words (AND).
 * Returns docIds. Ranking comes later.
 */
export function searchAll(index, query) {
  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) return [];

  let result = null;
  for (const token of queryTokens) {
    const postings = index.terms.get(token);
    if (!postings) return []; // one word missing means no AND match

    const ids = new Set(postings.keys());
    result = result === null ? ids : new Set([...result].filter((id) => ids.has(id)));
  }
  return [...result];
}