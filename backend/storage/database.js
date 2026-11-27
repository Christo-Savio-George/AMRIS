import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

// Create data folder if it doesn't exist
fs.mkdirSync("data", { recursive: true });

// Create database
const db = new Database("data/amris.db");

// Create documents table
db.exec(`
    CREATE TABLE IF NOT EXISTS documents (
    
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        url TEXT UNIQUE NOT NULL,
        title TEXT,
        body TEXT,
        crawled_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

console.log("AMRIS database connected successfully!");

export default db;