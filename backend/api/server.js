import express from "express";
import cors from "cors";
import dotenv from "dotenv";

// Initialize Express
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to AMRIS Search Engine!");
});

// Server port
const PORT = 5000;

// Start server
app.listen(PORT, () => {
    console.log(`AMRIS server running at http://localhost:${PORT}`);
});