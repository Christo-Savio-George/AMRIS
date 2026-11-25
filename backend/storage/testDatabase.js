import db from "./database.js";

// Check whether documents table exists
const tables = db.prepare(`
    SELECT name FROM sqlite_master
    WHERE type = 'table'
`).all();

console.log("Database tables:", tables);

db.close();