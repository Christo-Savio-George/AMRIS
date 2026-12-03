export function tfidfScores(words, index, totalDocs) {
  const scores = new Map();

  for (const word of words) {
    const postings = index.get(word);
    if (!postings) continue;

    const idf = Math.log((totalDocs + 1) / (postings.size + 1)) + 1;

    for (const [id, count] of postings) {
      const tf = 1 + Math.log(count);
      scores.set(id, (scores.get(id) ?? 0) + tf * idf);
    }
  }

  return scores;
}