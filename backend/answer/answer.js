import Database from "better-sqlite3";
import { search } from "../search/search.js";
import { processQuery } from "../search/query-processor.js";
import { makeSnippet } from "../search/snippet.js";
import "dotenv/config";

const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";
const db = new Database("data/amris.db", { readonly: true });
const getBody = db.prepare("SELECT body FROM documents WHERE url = ?");

export async function answer(question) {
  if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is missing in .env");

  const words = processQuery(question);
  const sources = search(question, 4).map((r, i) => {
    const text = makeSnippet(getBody.get(r.url)?.body, words, 200);
    return `[${i + 1}] ${r.title}\n${text}`;
  });

    const prompt = `You answer questions about programming and technology in simple English.
Use the sources below when they help, and cite them like [1].
If they do not cover the question, answer from general knowledge without mentioning the sources.
If the question is not technical, say AMRIS only answers technical questions.
Write in plain text. Do not use Markdown symbols such as ** or ###.
For lists, start each line with "• ".

Sources:
${sources.join("\n\n") || "none"}

Question: ${question}`;


  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      signal: AbortSignal.timeout(30000),
    }
  );

  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message ?? `AI request failed: ${response.status}`);

  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("");
  if (!text) throw new Error("The AI returned no answer");
    return text
    .replace(/(?<![\w)])\*\*(?=\S)([^*\n]*?\S)\*\*(?!\w)/g, "$1")
    .replace(/^#{2,6} /gm, "")
    .replace(/^\* /gm, "• ")
    .replace(/^---$/gm, "");
}