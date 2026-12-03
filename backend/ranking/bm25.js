export function bm25Scores(words, index, totalDocs, k1 = 1.2, b = 0.75) {
  const lengths = new Array(totalDocs).fill(0);

  for (const postings of index.values()) {
    for (const [id, count] of postings) lengths[id] += count;
  }

  const average = lengths.reduce((sum, n) => sum + n, 0) / totalDocs || 1;
  const scores = new Map();

  for (const word of words) {
    const postings = index.get(word);
    if (!postings) continue;

    const idf = Math.log(1 + (totalDocs - postings.size + 0.5) / (postings.size + 0.5));

    for (const [id, count] of postings) {
      const norm = k1 * (1 - b + b * (lengths[id] / average));
      const score = idf * ((count * (k1 + 1)) / (count + norm));
      scores.set(id, (scores.get(id) ?? 0) + score);
    }
  }

  return scores;
}