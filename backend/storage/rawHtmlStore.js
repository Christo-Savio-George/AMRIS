import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

// Create raw HTML storage directory
const rawDir = path.join(process.cwd(), "data", "raw");

fs.mkdirSync(rawDir, { recursive: true });

// Save raw HTML
export function saveRawHtml(url, html) {

    // Generate unique filename from URL
    const filename = crypto
        .createHash("sha256")
        .update(url)
        .digest("hex") + ".html";

    const filePath = path.join(rawDir, filename);

    // Write HTML to file
    fs.writeFileSync(filePath, html, "utf8");

    return filePath;
}

// Read saved HTML
export function readRawHtml(filename) {

    const filePath = path.join(rawDir, filename);

    return fs.readFileSync(filePath, "utf8");
}