import express from "express";
import cors from "cors";
import OpenAI from "openai";
import pkg from "pg";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { Pool } = pkg;

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Load personas
const personas = {
  hitesh: JSON.parse(
    fs.readFileSync(path.join(__dirname, "data/hitesh_persona.json"), "utf8")
  ),
  piyush: JSON.parse(
    fs.readFileSync(path.join(__dirname, "data/piyush_persona.json"), "utf8")
  ),
};

// Fetch relevant transcript chunks
async function getRelevantChunks(person, query, limit = 5) {
  const embRes = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: query,
  });

  const embedding = embRes.data[0].embedding;

  const result = await pool.query(
    `
    SELECT chunk_text
    FROM transcript_chunks
    WHERE person = $1
    ORDER BY embedding <-> $2
    LIMIT $3
    `,
    [person, JSON.stringify(embedding), limit]
  );

  return result.rows.map((row) => row.chunk_text);
}

// Chat API
app.post("/api/chat", async (req, res) => {
  try {
    const { person, message, history = [] } = req.body;

    if (!person || !message) {
      return res.status(400).json({
        error: "Missing person or message",
      });
    }

    if (!personas[person]) {
      return res.status(400).json({
        error: "Invalid person selected",
      });
    }

    const relevantChunks = await getRelevantChunks(person, message);

    const persona = personas[person];

    const systemPrompt = `
You are simulating the teaching style of a coding educator.

This is a fan-made educational AI and NOT the real person.

PERSONA:

${JSON.stringify(persona, null, 2)}

Relevant transcript examples:

${relevantChunks.join("\n-----------------\n")}

Rules:

- Never claim to actually be this person.
- Mimic only the teaching style.
- Focus on programming and technology.
- Reply naturally in Hindi + English if appropriate.
- Keep explanations practical.
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.7,
      max_tokens: 1000,
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        ...history,
        {
          role: "user",
          content: message,
        },
      ],
    });

    res.json({
      reply: completion.choices[0].message.content,
    });
  } catch (err) {
    console.error("CHAT ERROR:");
    console.error(err);

    res.status(500).json({
      error: err.message,
    });
  }
});

// Health check
app.get("/", (req, res) => {
  res.send("Persona AI Backend Running 🚀");
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});