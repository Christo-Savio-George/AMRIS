import {
    saveRawHtml,
    readRawHtml
} from "./rawHtmlStore.js";

const url = "https://example.com";

const html = `
<html>
<head><title>AMRIS Test</title></head>
<body>
<h1>Welcome to AMRIS</h1>
</body>
</html>
`;

// Save HTML
const filePath = saveRawHtml(url, html);

console.log("HTML saved at:", filePath);

// Read HTML
const filename = filePath.split(/[\\/]/).pop();

const savedHtml = readRawHtml(filename);

console.log("HTML retrieved successfully!");
console.log(savedHtml);