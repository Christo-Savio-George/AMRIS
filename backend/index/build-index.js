import db from "../storage/database.js";
import { addDocument } from "./indexer.js";

const documents = db
    .prepare("SELECT id, body FROM documents")
    .all();

for (const doc of documents) {
    addDocument(doc.id, doc.body);
}

console.log(`Indexed ${documents.length} documents`);