// ranked   = array of result identifiers, best first
// relevant = Set of identifiers a human judged relevant

// Of the top k slots, how many hold a relevant result?
// Divides by k even if fewer than k results came back (standard definition).
export function precisionAtK(ranked, relevant, k) {
  if (k <= 0) return 0;
  const hits = ranked.slice(0, k).filter((r) => relevant.has(r)).length;
  return hits / k;
}

// Of all known relevant results, how many appear in the top k?
export function recallAtK(ranked, relevant, k) {
  if (relevant.size === 0) return 0;
  const hits = ranked.slice(0, k).filter((r) => relevant.has(r)).length;
  return hits / relevant.size;
}

// 1 / rank of the first relevant result (1.0 at rank 1, 0.5 at rank 2, 0 if none).
export function reciprocalRank(ranked, relevant) {
  const i = ranked.findIndex((r) => relevant.has(r));
  return i === -1 ? 0 : 1 / (i + 1);
}

export function mean(values) {
  return values.length === 0 ? 0 : values.reduce((a, b) => a + b, 0) / values.length;
}

// p between 0 and 100, e.g. percentile(times, 95)
export function percentile(values, p) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[Math.max(0, index)];
}