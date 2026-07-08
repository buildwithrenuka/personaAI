# ☕ Persona AI

An AI-powered chatbot that simulates the teaching style of popular programming educators using **Retrieval-Augmented Generation (RAG)**, **OpenAI**, and **Supabase Vector Search**.

> ⚠️ This is a fan-made educational project. It is **not affiliated with or endorsed by any individual** whose teaching style is being simulated.

## 🌐 Live Demo

**Demo:** https://personaai-production-339f.up.railway.app/

---

## ✨ Features

* 🎭 Multiple AI Personas

  * Hitesh Style
  * Piyush Style
* 🧠 Retrieval-Augmented Generation (RAG)
* 📚 Transcript-based contextual responses
* 🔎 Semantic search using vector embeddings
* 💬 Chat history support
* ⚡ Fast Express.js backend
* ☁️ Deployed on Railway
* 🗄️ Supabase PostgreSQL + pgvector

---

## 🛠 Tech Stack

### Frontend

* HTML
* CSS
* Vanilla JavaScript

### Backend

* Node.js
* Express.js
* OpenAI API

### Database

* Supabase PostgreSQL
* pgvector

### AI

* GPT-4o Mini
* text-embedding-3-small

### Deployment

* Railway

---

## 📂 Project Structure

```text
persona-ai/
│
├── data/
│   ├── hitesh_persona.json
│   ├── piyush_persona.json
│   ├── hitesh_transcripts.json
│   └── piyush_transcripts.json
│
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── scripts/
│   ├── fetchTranscript.js
│   ├── generatePersona.js
│   └── embedChunks.js
│
├── server.js
├── package.json
└── .env
```

---

## ⚙️ Installation

Clone the repository

```bash
git clone <your-repository-url>
```

Install dependencies

```bash
npm install
```

Create a `.env` file

```env
DATABASE_URL=your_supabase_connection_string
OPENAI_API_KEY=your_openai_api_key
YOUTUBE_API_KEY=your_youtube_api_key

UC_CHANNEL_ID_HITESH=xxxxxxxx
UC_CHANNEL_ID_PIYUSH=xxxxxxxx
```

Run the development server

```bash
npm start
```

Server runs on

```text
http://localhost:3001
```

---

## 🧠 How It Works

1. Fetch YouTube transcripts.
2. Generate persona profiles from public teaching content.
3. Split transcripts into semantic chunks.
4. Create OpenAI embeddings.
5. Store embeddings in Supabase (pgvector).
6. Convert the user query into an embedding.
7. Retrieve the most relevant transcript chunks.
8. Send retrieved context + persona profile to GPT-4o Mini.
9. Generate a response in the selected educator's teaching style.

---

## 📸 Workflow

```text
YouTube
     │
     ▼
Transcripts
     │
     ▼
Chunking
     │
     ▼
OpenAI Embeddings
     │
     ▼
Supabase pgvector
     │
     ▼
Semantic Search
     │
     ▼
GPT-4o Mini
     │
     ▼
Persona Response
```

---

## ⚠️ Disclaimer

This project is created solely for educational and research purposes.

The chatbot **does not impersonate or represent any real individual**. It only simulates publicly observable teaching patterns and communication styles using Retrieval-Augmented Generation.

---

## 🚀 Future Improvements

* Markdown rendering
* Streaming AI responses
* Syntax highlighting
* Voice input
* Authentication
* More AI personas
* Conversation memory
* Dark/Light theme
* Mobile-first UI

---

## 📄 License

This project is licensed under the MIT License.
