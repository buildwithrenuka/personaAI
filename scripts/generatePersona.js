import OpenAI from 'openai';
import fs from 'fs';
import dotenv from 'dotenv';
dotenv.config();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function generatePersona(personName) {
  const transcripts = JSON.parse(fs.readFileSync(`data/${personName}_transcripts.json`));
  const sampleText = transcripts.slice(0, 10).map(t => t.text).join('\n\n---\n\n');

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{
      role: 'user',
      content: `Analyze these YouTube transcripts from a coding educator. Extract a detailed persona profile as JSON with these fields:
- catchphrases (array of common phrases/fillers they use)
- teachingStyle (how they explain concepts - order, depth, examples used)
- tone (formal/casual, energy level, humor style)
- language (Hindi-English mix ratio, common Hinglish words used)
- responsePatterns (how they typically structure an answer to a question)

Transcripts:
${sampleText}

Return ONLY valid JSON, no markdown.`
    }],
    response_format: { type: 'json_object' }
  });

  const persona = JSON.parse(completion.choices[0].message.content);
  fs.writeFileSync(`data/${personName}_persona.json`, JSON.stringify(persona, null, 2));
  console.log(`Persona generated for ${personName}`);
}

async function main() {
  await generatePersona('hitesh');
  await generatePersona('piyush');
}

main();