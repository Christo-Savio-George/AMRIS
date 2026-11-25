import * as cheerio from "cheerio";

export function parsePage(html, baseUrl) {

    const $ = cheerio.load(html);

    // Remove unnecessary elements
    $("script, style, nav, footer, header").remove();

    // Extract page title
    const title = $("title").text().trim();

    // Extract headings
    const headings = $("h1, h2, h3")
        .map((i, el) => $(el).text().trim())
        .get();

    // Extract webpage text
    const text = $("body").text()
        .replace(/\s+/g, " ")
        .trim();

    // Extract links
    const links = $("a[href]")
        .map((i, el) => {
            try {
                return new URL($(el).attr("href"), baseUrl).href;
            } catch {
                return null;
            }
        })
        .get()
        .filter(Boolean);

    return {
        title,
        headings,
        text,
        links
    };
}