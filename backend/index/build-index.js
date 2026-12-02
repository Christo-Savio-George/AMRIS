import db from "../storage/database.js";
import { buildIndex } from "./inverted-index.js";
import { saveIndex } from "./index-file.js";

const documents = db.prepare("SELECT id, title, body FROM documents").all();

const start = performance.now();
const index = buildIndex(documents);
const buildMs = performance.now() - start;

saveIndex(index, "data/index.json");

console.log(`Indexed ${documents.length} documents`);
console.log(`Unique terms: ${index.terms.size}`);
console.log(`Build time: ${buildMs.toFixed(0)} ms`);