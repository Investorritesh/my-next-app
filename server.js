// server.js
const express = require("express");
const { exec } = require("child_process");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors({ origin: "http://localhost:3000" })); // frontend port

app.post("/ask", (req, res) => {
  const prompt = req.body.prompt;
  if (!prompt) return res.status(400).send({ error: "No prompt provided" });

  // Run the Ollama CLI command
  exec(`ollama generate trading-bot "${prompt}"`, (err, stdout, stderr) => {
    if (err) return res.status(500).send({ error: stderr || err.message });
    res.send({ completion: stdout.trim() });
  });
});

app.listen(3001, () => console.log("Server running on http://localhost:3001"));
