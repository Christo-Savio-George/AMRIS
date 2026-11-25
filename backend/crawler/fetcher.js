export async function fetchPage(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`);
  }

  const contentType = response.headers.get("content-type");

  if (!contentType || !contentType.includes("text/html")) {
    throw new Error(`Not an HTML page: ${url}`);
  }

  const html = await response.text();

  return html;
}