import Database from "better-sqlite3";
import * as tokenizerModule from "../text/tokenizer.js";
import { processQuery } from "./query-processor.js";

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

export function naiveSearch(query, limit = 10) {
  const words = processQuery(query);
  if (words.length === 0) return [];

  const results = [];

  for (const doc of documents) {
    const docWords = new Set(tokenize(`${doc.title ?? ""} ${doc.searchText ?? ""}`));

    if (words.every((word) => docWords.has(word))) {
      results.push({ title: doc.title, url: doc.url });
    }
  }

  return results.slice(0, limit);
}

const isMain = process.argv[1]?.endsWith("naive-search.js");

if (isMain && process.argv[2]) {
  console.time("naive search");
  console.table(naiveSearch(process.argv[2]));
  console.timeEnd("naive search");
}