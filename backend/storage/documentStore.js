import db from "./database.js";

// Prepare document insertion query
const insertDocument = db.prepare(`
    INSERT INTO documents (url, title, body)
    VALUES (?, ?, ?)
    ON CONFLICT(url)
    DO UPDATE SET
        title = excluded.title,
        body = excluded.body,
        crawled_at = CURRENT_TIMESTAMP
`);

// Save a webpage
export function saveDocument(document) {
    return insertDocument.run(
        document.url,
        document.title,
        document.text
    );
}

// Get all documents
export function getAllDocuments() {
    return db.prepare(
        "SELECT * FROM documents"
    ).all();
}

// Get document by URL
export function getDocumentByUrl(url) {
    return db.prepare(
        "SELECT * FROM documents WHERE url = ?"
    ).get(url);
}

// Count documents
export function getDocumentCount() {
    return db.prepare(
        "SELECT COUNT(*) AS count FROM documents"
    ).get().count;
}