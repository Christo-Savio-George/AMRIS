// Stop words: very common words that appear in almost every document.
// They carry little meaning for ranking and make the index bigger,
// so we drop them. A Set is used because has() is a fast lookup.

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from",
  "has", "have", "how", "in", "is", "it", "its", "of", "on", "or",
  "that", "the", "this", "to", "was", "were", "will", "with", "what",
  "when", "which", "who", "you", "your", "can", "do", "does", "i",
]);

export function isStopWord(token) {
  return STOP_WORDS.has(token);
}

export function removeStopWords(tokens) {
  return tokens.filter((token) => !isStopWord(token));
}

export { STOP_WORDS };