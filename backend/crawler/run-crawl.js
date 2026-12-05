import fs from "node:fs";
import Database from "better-sqlite3";
import * as cheerio from "cheerio";
import robotsParser from "robots-parser";

const START = "https://docs.python.org/3/tutorial/index.html";
const PREFIX = "https://docs.python.org/3/";
const MAX_PAGES = 400;
const AGENT = "AMRISBot/0.1 (student project)";

const request = (url) =>
  fetch(url, { headers: { "User-Agent": AGENT }, signal: AbortSignal.timeout(10000) });

fs.mkdirSync("data", { recursive: true });
const db = new Database("data/amris.db");
db.exec(`CREATE TABLE IF NOT EXISTS documents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  url TEXT UNIQUE NOT NULL,
  title TEXT,
  body TEXT,
  crawled_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

function findTable() {
  const tables = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
    .all();

  for (const { name } of tables) {
    const columns = db.prepare(`PRAGMA table_info("${name}")`).all();
    const text = ["text", "content", "body", "body_text"].find((t) =>
      columns.some((c) => c.name === t)
    );
    if (text) return { name, columns, text };
  }

  throw new Error("No table with a text column found");
}

const table = findTable();

function save(url, title, text) {
  if (db.prepare(`SELECT 1 FROM "${table.name}" WHERE url = ?`).get(url)) return;

  const row = { url, title, [table.text]: text };

  for (const c of table.columns) {
    if (c.name in row || c.pk) continue;
    if (/crawl|time|date|created/i.test(c.name)) row[c.name] = new Date().toISOString();
    else if (c.notnull && c.dflt_value === null) row[c.name] = "";
  }

  const names = Object.keys(row);
  db.prepare(
    `INSERT INTO "${table.name}" (${names.map((n) => `"${n}"`).join(",")})
     VALUES (${names.map(() => "?").join(",")})`
  ).run(...Object.values(row));
}

const robotsUrl = new URL("/robots.txt", START).href;
const robotsResponse = await request(robotsUrl);
if (!robotsResponse.ok && robotsResponse.status !== 404) {
  throw new Error(`Could not read robots.txt: ${robotsResponse.status}`);
}
const robots = robotsParser(robotsUrl, robotsResponse.ok ? await robotsResponse.text() : "");

const queue = [START];
const seen = new Set(queue);
let saved = 0;

while (queue.length > 0 && saved < MAX_PAGES) {
  const url = queue.shift();
  if (robots.isAllowed(url, AGENT) === false) continue;

  await new Promise((resolve) => setTimeout(resolve, 1000));

  try {
    const response = await request(url);
    const type = response.headers.get("content-type") ?? "";
    if (!response.ok || !type.includes("text/html") || !response.url.startsWith(PREFIX)) continue;

    const $ = cheerio.load(await response.text());

    $("a[href]").each((_, a) => {
      try {
        const link = new URL($(a).attr("href"), response.url);
        link.hash = "";
        link.search = "";
        const isPage = link.pathname.endsWith(".html") || link.pathname.endsWith("/");
        if (link.href.startsWith(PREFIX) && isPage && !seen.has(link.href)) {
          seen.add(link.href);
          queue.push(link.href);
        }
      } catch {
        // ignore invalid links
      }
    });

    $("script, style, nav, header, footer, .sphinxsidebar, .related").remove();
    const main = $('[role="main"]').length ? $('[role="main"]') : $("body");
    const title = $("title").text().trim();
    const text = main.text().replace(/\s+/g, " ").trim();

    save(response.url, title, text);
    saved++;
    console.log(`${saved}. ${response.url}`);
  } catch (error) {
    console.log(`Skipped ${url}: ${error.message}`);
  }
}

console.log("Finished. Pages processed:", saved);
db.close();