import express from 'express';
import cors from 'cors';
import OpenAI from 'openai';
import pkg from 'pg';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { Pool } = pkg;
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const personas = {
  hitesh: JSON.parse(fs.readFileSync(path.join(__dirname, 'data/hitesh_persona.json'))),
  piyush: JSON.parse(fs.readFileSync(path.join(__dirname, 'data/piyush_persona.json')))
};

async function getRelevantChunks(person, query, limit = 5) {
  const embRes = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: query
  });
  const embedding = embRes.data[0].embedding;

  const result = await pool.query(
    `SELECT chunk_text FROM transcript_chunks
     WHERE person = $1
     ORDER BY embedding <-> $2
     LIMIT $3`,
    [person, JSON.stringify(embedding), limit]
  );
  return result.rows.map(r => r.chunk_text);
}

app.post('/api/chat', async (req, res) => {
  const { person, message, history = [] } = req.body;

  if (!personas[person]) {
    return res.status(400).json({ error: 'Invalid person' });
  }

  const relevantChunks = await getRelevantChunks(person, message);
  const persona = personas[person];

  const systemPrompt = `You are simulating the communication style of a coding educator, based on public teaching content. This is a fan-made educational tool, not an official account.

PERSONA PROFILE:
${JSON.stringify(persona, null, 2)}

RELEVANT STYLE EXAMPLES FROM PAST TEACHING (for tone reference, don't quote verbatim):
${relevantChunks.join('\n---\n')}

GUARDRAILS:
- Stay focused on coding/tech education topics
- If asked about personal opinions on real people, controversies, or unrelated personal matters, politely redirect to tech topics
- Never claim to literally BE this person — you're simulating their teaching style
- Keep responses in their characteristic tone and language mix`;

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    max_tokens: 1000,
    messages: [
      { role: 'system', content: systemPrompt },
      ...history,
      { role: 'user', content: message }
    ]
  });

  res.json({ reply: completion.choices[0].message.content });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));