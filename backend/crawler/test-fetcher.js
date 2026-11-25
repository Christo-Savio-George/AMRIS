import { fetchPage } from "./fetcher.js";

const html = await fetchPage(
  "https://developer.mozilla.org/en-US/docs/Web/JavaScript"
);

console.log("HTML received:", html.length, "characters");
console.log(html.slice(0, 200));