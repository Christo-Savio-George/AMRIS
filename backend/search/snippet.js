const WINDOW_WORDS = 30;

// "(Dictionary)," -> "dictionary", but "c++" and "node.js" stay intact
function normalize(word) {
  return word.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9+#]+$/g, "");
}

/**
 * Picks the stretch of text that contains the most different query words.
 * Returns plain text (no HTML), so it is safe to show in a web page.
 */
export function makeSnippet(text, queryWords, windowWords = WINDOW_WORDS) {
  if (!text) return "";

  const words = text.replace(/¶/g, "").split(/\s+/).filter(Boolean);
  const wanted = new Set(queryWords);

  // Positions in the text where a word matches the query
  const hits = [];
  words.forEach((word, i) => {
    const token = normalize(word);
    if (wanted.has(token)) hits.push({ i, token });
  });

  // No match in the body (for example the match was in the title): show the start
  if (hits.length === 0) {
    return words.slice(0, windowWords).join(" ") + (words.length > windowWords ? " ..." : "");
  }

  // Try a window starting at each match; keep the one with the most different
  // query words, and break ties by the most total matches.
  let best = { start: hits[0].i, distinct: 0, total: 0 };
  for (let h = 0; h < hits.length; h++) {
    const start = hits[h].i;
    const seen = new Set();
    let total = 0;

    for (let k = h; k < hits.length && hits[k].i < start + windowWords; k++) {
      seen.add(hits[k].token);
      total++;
    }

    if (seen.size > best.distinct || (seen.size === best.distinct && total > best.total)) {
      best = { start, distinct: seen.size, total };
    }
  }

  // Begin a few words before the match so the sentence reads naturally
  const from = Math.max(0, best.start - 5);
  const to = Math.min(words.length, from + windowWords);

  return (from > 0 ? "... " : "") + words.slice(from, to).join(" ") + (to < words.length ? " ..." : "");
}