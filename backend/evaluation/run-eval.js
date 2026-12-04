import fs from "node:fs";
import { search } from "../search/search.js";
import { naiveSearch } from "../search/naive-search.js";
import { precisionAtK, recallAtK, reciprocalRank, mean, percentile } from "./metrics.js";

const GOLD_PATH = "backend/evaluation/gold-set.json";

// Each ranker: (query) => [{ url, title }, ...], best first.
// Add more here later (for example a TF-IDF version).
const RANKERS = {
  "naive-and (unranked)": (query) => naiveSearch(query, 10),
  bm25: (query) => search(query, 10),
};

const gold = JSON.parse(fs.readFileSync(GOLD_PATH, "utf8"));
gold.forEach((entry) => (entry.results ??= []));

// MODE 1: node backend/evaluation/run-eval.js --sheet
// Adds each ranker's top 10 results to every query so you can judge them.
if (process.argv.includes("--sheet")) {
  for (const entry of gold) {
    const known = new Set(entry.results.map((r) => r.url));
    for (const ranker of Object.values(RANKERS)) {
      for (const r of ranker(entry.query)) {
        if (!known.has(r.url)) {
          known.add(r.url);
          entry.results.push({ url: r.url, title: r.title ?? "(no title)", relevant: null });
        }
      }
    }
  }
  fs.writeFileSync(GOLD_PATH, JSON.stringify(gold, null, 2));
  console.log('Updated gold-set.json. Now set every "relevant" to 1 or 0.');
  process.exit(0);
}

// MODE 2: node backend/evaluation/run-eval.js [--write]
// A query with no results at all is allowed (nothing to judge), but any
// result that is still null must be judged first.
const unfinished = gold.filter((g) => g.results.some((r) => r.relevant === null));
if (unfinished.length > 0) {
  console.error(`Judge every result first (relevant = 1 or 0). Unfinished queries: ${unfinished.length}`);
  process.exit(1);
}

const rows = [];
const perQuery = {};

for (const [name, ranker] of Object.entries(RANKERS)) {
  const p5 = [], p10 = [], r10 = [], rr = [], times = [];
  let unjudged = 0;
  perQuery[name] = [];

  for (const entry of gold) {
    const relevant = new Set(entry.results.filter((r) => r.relevant === 1).map((r) => r.url));
    const judged = new Set(entry.results.map((r) => r.url));

    ranker(entry.query); // warm-up, not timed
    const start = performance.now();
    const urls = ranker(entry.query).map((r) => r.url);
    times.push(performance.now() - start);

    unjudged += urls.slice(0, 10).filter((u) => !judged.has(u)).length;

    const score = precisionAtK(urls, relevant, 5);
    const rrScore = reciprocalRank(urls, relevant);

    p5.push(score);
    p10.push(precisionAtK(urls, relevant, 10));
    r10.push(recallAtK(urls, relevant, 10));
    rr.push(rrScore);
    perQuery[name].push({
      query: entry.query,
      p5: score,
      rr: rrScore,
      hasRelevant: relevant.size > 0,
    });
  }

  rows.push({
    ranker: name,
    "P@5": mean(p5).toFixed(3),
    "P@10": mean(p10).toFixed(3),
    "R@10": mean(r10).toFixed(3),
    MRR: mean(rr).toFixed(3),
    "p50 ms": percentile(times, 50).toFixed(2),
    "p95 ms": percentile(times, 95).toFixed(2),
    "unjudged in top10": unjudged,
  });
}

console.log(`\nQueries evaluated: ${gold.length}\n`);
console.table(rows);

// Worst queries by reciprocal rank (1 = first relevant result is at rank 1,
// 0 = no relevant result found). Queries with no relevant pages at all
// (like nonsense queries) are skipped, because no ranker can score on them.
console.log("\nWorst 5 queries per ranker (by reciprocal rank):");
for (const [name, list] of Object.entries(perQuery)) {
  console.log(`\n${name}`);
  list
    .filter((q) => q.hasRelevant)
    .sort((a, b) => a.rr - b.rr)
    .slice(0, 5)
    .forEach((q) => console.log(`  RR ${q.rr.toFixed(2)}  ${q.query}`));
}

if (process.argv.includes("--write")) {
  const header = "| ranker | P@5 | P@10 | R@10 | MRR | p50 ms | p95 ms |\n| --- | --- | --- | --- | --- | --- | --- |\n";
  const lines = rows.map((r) =>
    `| ${r.ranker} | ${r["P@5"]} | ${r["P@10"]} | ${r["R@10"]} | ${r.MRR} | ${r["p50 ms"]} | ${r["p95 ms"]} |`).join("\n");
  fs.mkdirSync("docs", { recursive: true });
  fs.appendFileSync("docs/eval_results.md",
    `\n## Run ${new Date().toISOString()} (${gold.length} queries)\n\n${header}${lines}\n`);
  console.log("\nAppended results to docs/eval_results.md");
}