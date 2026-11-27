import { crawl } from "./crawler.js";

const page = await crawl("https://example.com");

console.log(page);