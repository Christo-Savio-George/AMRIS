import db from "./database.js";

import {
    saveDocument,
    getAllDocuments,
    getDocumentByUrl,
    getDocumentCount
} from "./documentStore.js";

// Test document
const document = {
    url: "https://example.com/amris-test",
    title: "AMRIS Test Page",
    text: "This is a test document for AMRIS."
};

// Save document
saveDocument(document);
console.log("Document saved!");

// Retrieve all documents
console.log("All documents:", getAllDocuments());

// Retrieve by URL
console.log("Found document:", getDocumentByUrl(document.url));

// Count documents
console.log("Total documents:", getDocumentCount());

// Clean up test record
db.prepare("DELETE FROM documents WHERE url = ?").run(document.url);

console.log("Document storage test completed!");

db.close();