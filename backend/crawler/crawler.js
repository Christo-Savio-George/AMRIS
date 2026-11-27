import { fetchPage } from "./fetcher.js";
import { parsePage } from "../parser/parser.js";
import db from "../storage/database.js";

const insert = db.prepare(`
    INSERT OR IGNORE INTO documents (url, title, body)
    VALUES (?, ?, ?)
`);

export async function crawl(url) {
    const html = await fetchPage(url);
    const page = parsePage(html, url);

    insert.run(url, page.title, page.text);

    return page;
}