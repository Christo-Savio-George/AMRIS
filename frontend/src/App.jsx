import { useState } from "react";

export default function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [message, setMessage] = useState("");
    const [aiAnswer, setAiAnswer] = useState("");

  async function askAI(question) {
    setAiAnswer("Thinking...");
    try {
      const response = await fetch(`http://localhost:3000/ask?q=${encodeURIComponent(question)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setAiAnswer(data.answer);
    } catch (error) {
      setAiAnswer(`No AI answer: ${error.message}`);
    }
  }

  async function handleSearch(event) {
    event.preventDefault();
    if (!query.trim()) return;

    setResults([]);
    setMessage("Searching...");
    askAI(query);

    try {
      const response = await fetch(
        `http://localhost:3000/search?q=${encodeURIComponent(query)}`
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setResults(data.results);
      setMessage(`${data.results.length} results in ${data.timeMs} ms`);
    } catch (error) {
      setMessage(`Search failed: ${error.message}`);
    }
  }

  return (
    <main style={{ maxWidth: 700, margin: "40px auto", padding: 16, fontFamily: "sans-serif" }}>
      <h1>AMRIS</h1>

      <form onSubmit={handleSearch} style={{ display: "flex", gap: 8 }}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search Python docs"
          maxLength={200}
          style={{ flex: 1, padding: 10 }}
        />
        <button type="submit">Search</button>
      </form>
            {aiAnswer && (
        <div style={{ background: "#f1f5ff", padding: 16, borderRadius: 8, marginTop: 16 }}>
          <strong>AMRIS Answer:</strong>
          <div style={{ whiteSpace: "pre-wrap", marginTop: 8 }}>{aiAnswer}</div>
        </div>
      )}

      <p>{message}</p>

      {results.map((result) => (
        <div key={result.url} style={{ marginBottom: 20 }}>
          <a href={result.url} target="_blank" rel="noreferrer">
            {result.title || result.url}
          </a>
          <div style={{ color: "green", fontSize: 13 }}>{result.url}</div>
          <p style={{ margin: "4px 0", fontSize: 14, color: "#444" }}>{result.snippet}</p>
        </div>
      ))}
    </main>
  );
}