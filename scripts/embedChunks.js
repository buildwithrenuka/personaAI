import dotenv from "dotenv";
dotenv.config();

import OpenAI from "openai";
import fs from "fs";
import pkg from "pg";

const { Pool } = pkg;

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Split transcript into chunks
function chunkText(text, size = 500) {
  const words = text.split(" ");
  const chunks = [];

  for (let i = 0; i < words.length; i += size) {
    chunks.push(words.slice(i, i + size).join(" "));
  }

  return chunks;
}

async function embedAndStore(personName) {
  console.log(`\n🚀 Processing ${personName}...`);

  const filePath = `data/${personName}_transcripts.json`;

  if (!fs.existsSync(filePath)) {
    console.log(`❌ File not found: ${filePath}`);
    return;
  }

  const transcripts = JSON.parse(fs.readFileSync(filePath, "utf8"));

  for (const { videoId, text } of transcripts) {
    console.log(`📹 ${videoId}`);

    const chunks = chunkText(text);

    for (const chunk of chunks) {
      try {
        const embRes = await openai.embeddings.create({
          model: "text-embedding-3-small",
          input: chunk,
        });

        const embedding = embRes.data[0].embedding;

        await pool.query(
          `
          INSERT INTO transcript_chunks
          (person, video_id, chunk_text, embedding)
          VALUES ($1, $2, $3, $4)
          `,
          [personName, videoId, chunk, JSON.stringify(embedding)]
        );

        console.log("   ✅ Chunk inserted");
      } catch (err) {
        console.error("❌ Error:", err.message);
      }
    }
  }

  console.log(`✅ Finished ${personName}`);
}

async function main() {
  try {
    console.log(
      process.env.OPENAI_API_KEY
        ? "✅ OpenAI Key Loaded"
        : "❌ OpenAI Key Missing"
    );

    console.log(
      process.env.DATABASE_URL
        ? "✅ Database URL Loaded"
        : "❌ Database URL Missing"
    );

    await embedAndStore("hitesh");
    await embedAndStore("piyush");

    console.log("\n🎉 All embeddings stored successfully!");
  } catch (err) {
    console.error("🔥 Fatal Error:", err);
  } finally {
    await pool.end();
  }
}

main();