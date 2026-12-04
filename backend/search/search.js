import { makeSnippet } from "./snippet.js";
import Database from "better-sqlite3";
import * as tokenizerModule from "../text/tokenizer.js";
import { processQuery } from "./query-processor.js";
import { bm25Scores } from "../ranking/bm25.js";

const tokenize = tokenizerModule.tokenize ?? Object.values(tokenizerModule)[0];
const db = new Database("data/amris.db", { readonly: true, fileMustExist: true });

function loadDocuments() {
  const tables = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
    .all();

  for (const { name } of tables) {
    const columns = db.prepare(`PRAGMA table_info("${name}")`).all().map((c) => c.name);
    const textColumn = ["text", "content", "body", "body_text"].find((c) => columns.includes(c));

    if (textColumn) {
      return db.prepare(`SELECT *, "${textColumn}" AS searchText FROM "${name}"`).all();
    }
  }

  throw new Error("No table with a text column found in amris.db");
}

const documents = loadDocuments();
const index = new Map();

documents.forEach((doc, id) => {
  for (const word of tokenize(`${doc.title ?? ""} ${doc.searchText ?? ""}`)) {
    if (!index.has(word)) index.set(word, new Map());
    const postings = index.get(word);
    postings.set(id, (postings.get(id) ?? 0) + 1);
  }
});

export function search(query, limit = 10) {
  const words = processQuery(query);
  if (words.length === 0) return [];

  const scores = bm25Scores(words, index, documents.length);

  let results = [...scores].filter(([id]) =>
    words.every((word) => index.get(word)?.has(id))
  );
  if (results.length === 0) results = [...scores];

  return results
    .sort(([, a], [, b]) => b - a)
    .slice(0, limit)
        .map(([id, score]) => ({
      title: documents[id].title,
      url: documents[id].url,
      score: Number(score.toFixed(3)),
      snippet: makeSnippet(documents[id].searchText, words),
    }));
}

const file = process.argv[1]?.replaceAll("\\", "/");

if (file?.endsWith("/search.js") && process.argv[2]) {
  console.table(search(process.argv[2]));
}