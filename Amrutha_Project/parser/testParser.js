import { fetchPage } from "../crawler/fetcher.js";
import { parsePage } from "./parser.js";

const url = "https://developer.mozilla.org/en-US/docs/Web/JavaScript";

const html = await fetchPage(url);

if (html) {

    const result = parsePage(html, url);

    console.log("TITLE:", result.title);

    console.log("HEADINGS:", result.headings.slice(0, 5));

    console.log("TEXT:", result.text.slice(0, 500));

    console.log("LINKS:", result.links.slice(0, 5));

}