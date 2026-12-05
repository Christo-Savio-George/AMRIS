import express from "express";
import cors from "cors";
import { search } from "../search/search.js";
import { answer } from "../answer/answer.js";

const app = express();
const PORT = 3000;

app.use(cors());

app.get("/search", (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";

  if (!q || q.length > 200) {
    return res.status(400).json({ error: "Enter a query of 1 to 200 characters" });
  }

  const start = performance.now();
  const results = search(q);

  res.json({
    query: q,
    timeMs: Number((performance.now() - start).toFixed(2)),
    results,
  });
});
app.get("/ask", async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";

  if (!q || q.length > 200) {
    return res.status(400).json({ error: "Enter a query of 1 to 200 characters" });
  }

  try {
    res.json({ answer: await answer(q) });
  } catch (error) {
    res.status(502).json({ error: error.message });
  }
});

app.listen(PORT, () => console.log(`AMRIS API: http://localhost:${PORT}`));