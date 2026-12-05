import { useState } from "react";
import "./styles.css";

const API = "http://localhost:3000";
const EXAMPLES = ["What is HTML?", "Python list comprehension", "Java vs Python for DSA"];

function highlight(text, query) {
  const words = query.toLowerCase().match(/[a-z0-9]{3,}/g) ?? [];
  if (!words.length) return text;
  const pattern = new RegExp(`\\b(${words.join("|")})\\b`, "gi");
  return text.split(pattern).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

async function getJSON(path, query) {
  const response = await fetch(`${API}/${path}?q=${encodeURIComponent(query)}`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

export default function App() {
  const [query, setQuery] = useState("");
  const [searched, setSearched] = useState("");
  const [results, setResults] = useState([]);
  const [message, setMessage] = useState("");
  const [aiAnswer, setAiAnswer] = useState("");
  const [thinking, setThinking] = useState(false);

  async function runSearch(text) {
    if (!text.trim()) return;

    setQuery(text);
    setSearched(text);
    setResults([]);
    setMessage("Searching...");
    setAiAnswer("");
    setThinking(true);

    getJSON("ask", text)
      .then((data) => setAiAnswer(data.answer))
      .catch((error) => setAiAnswer(`No AI answer: ${error.message}`))
      .finally(() => setThinking(false));

    try {
      const data = await getJSON("search", text);
      setResults(data.results);
      setMessage(`${data.results.length} results in ${data.timeMs} ms`);
    } catch (error) {
      setMessage(`Search failed: ${error.message}`);
    }
  }

  return (
    <main className={searched ? "page" : "page home"}>
      <h1 className="logo">AMRIS</h1>
      <p className="tagline">Search the world of code</p>

      <form
        className="search"
        onSubmit={(e) => {
          e.preventDefault();
          runSearch(query);
        }}
      >
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask any technical question..."
          maxLength={200}
          autoFocus
        />
        <button type="submit" disabled={thinking}>Search</button>
      </form>

      {!searched && (
        <div className="chips">
          {EXAMPLES.map((example) => (
            <button key={example} onClick={() => runSearch(example)}>{example}</button>
          ))}
        </div>
      )}

      {(thinking || aiAnswer) && (
        <section className="answer">
          <h2>✨ AMRIS Answer</h2>
          {thinking ? <div className="loading">Thinking...</div> : <div>{aiAnswer}</div>}
        </section>
      )}

      <p className="status">{message}</p>

      {results.map((result) => (
        <article className="result" key={result.url}>
          <a href={result.url} target="_blank" rel="noreferrer">{result.title || result.url}</a>
          <div className="url">{result.url}</div>
          <p>{highlight(result.snippet ?? "", searched)}</p>
        </article>
      ))}
    </main>
  );
}