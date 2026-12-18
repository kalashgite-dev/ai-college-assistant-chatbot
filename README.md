# Campusly — AI-Powered College Assistant Chatbot

**Campusly** is a Retrieval-Augmented Generation (RAG) chatbot that answers student questions from college PDFs, notices, syllabus documents and FAQs — with source citations (document + page).

**Author:** Kalash Gite · © 2026 Kalash Gite. All rights reserved.

## Screenshots

| Assistant welcome | Answer with sources |
| --- | --- |
| ![Campusly welcome screen](docs/screenshots/assistant-welcome.webp) | ![Campusly answer with source cards](docs/screenshots/assistant-chat.webp) |

![Knowledge Base page](docs/screenshots/knowledge-base.webp)

## What it does

- Upload PDFs, TXT, MD or CSV files, or paste FAQs and notices into a PostgreSQL knowledge base.
- Split documents into paragraph-aware chunks with overlap while keeping page numbers.
- Build local 768-dimension embeddings and store them in PostgreSQL through Drizzle ORM.
- Retrieve passages with hybrid search: cosine similarity plus BM25 keyword ranking, with category filters.
- Generate grounded answers through any OpenAI-compatible LLM, with an offline extractive fallback when no API key is set.
- Show expandable source cards with document, category, page and match score.
- Handle follow-up questions and keep chat history per browser session.
- Load a fictional college dataset in one click for an instant demo.

## Architecture

```text
PDF / text upload
      │
      ▼
unpdf / text parser ──► paragraph-aware chunker ──► local embeddings
                                                       │
                                                       ▼
                                              PostgreSQL (Drizzle ORM)
                                                       │
                                                       ▼
                         cosine similarity + BM25 hybrid retrieval
                                                       │
                                    ┌──────────────────┴──────────────────┐
                                    ▼                                     ▼
                         OpenAI-compatible LLM                  offline extractive answer
                                    └──────────────────┬──────────────────┘
                                                       ▼
                                        answer with page-level citations
```

| Path | Purpose |
| --- | --- |
| `src/app/page.tsx` | Assistant chat page |
| `src/app/documents/page.tsx` | Knowledge Base upload and document management page |
| `src/app/about/page.tsx` | Pipeline and stack overview |
| `src/app/api/chat/route.ts` | Chat history, follow-up retrieval and answer generation |
| `src/app/api/documents/route.ts` | Document listing, PDF/text parsing and ingestion |
| `src/app/api/documents/[id]/route.ts` | Delete a document and its chunks |
| `src/app/api/seed/route.ts` | Load the sample college dataset |
| `src/db/schema.ts` | `documents`, `chunks` and `messages` tables |
| `src/lib/chunker.ts` | Paragraph-aware chunking with overlap |
| `src/lib/embeddings.ts` | Tokenizer, hashed embeddings and cosine similarity |
| `src/lib/ingest.ts` | Document → chunks → database pipeline |
| `src/lib/retrieve.ts` | Hybrid dense + BM25 search and relevance guard |
| `src/lib/llm.ts` | LLM generation, grounded prompt and extractive fallback |
| `src/lib/sample-data.ts` | Fictional Sample Institute of Technology content |

## Tech stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, PostgreSQL, Drizzle ORM, `unpdf`, OpenAI-compatible Chat Completions API.

## Run locally

**Requirements:** Node.js 20.9+ and PostgreSQL 14+ (or Docker for the included database service).

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your environment file:

   ```bash
   cp .env.example .env
   ```

3. Start PostgreSQL. With Docker:

   ```bash
   docker compose up -d db
   ```

   Or use an existing PostgreSQL database and set `DATABASE_URL` in `.env`.

4. Create the database tables:

   ```bash
   npx drizzle-kit push
   ```

5. Start the app:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000). On first use, click **Load sample college data** to index the demo documents. You can also upload your own PDFs or paste FAQ text on the **Knowledge Base** page.

### Environment variables

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `DATABASE_URL` | Yes | — | PostgreSQL connection string used by the app and `drizzle-kit`. |
| `OPENAI_API_KEY` | No | — | Enables LLM-written answers. Leave empty for offline extractive mode. |
| `OPENAI_MODEL` | No | `gpt-4o-mini` | Chat model name sent to the LLM endpoint. |
| `OPENAI_BASE_URL` | No | `https://api.openai.com/v1` | Base URL for any OpenAI-compatible provider. |

Use `http://localhost:5432` when running the app on your host. For a hosted PostgreSQL database, replace the URL with its connection string and run `npx drizzle-kit push` once.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server. |
| `npm run build` | Create a production build. |
| `npm run start` | Start the production server after a build. |
| `npm run lint` | Run ESLint. |
| `npm run typecheck` | Run the TypeScript compiler without emitting files. |

## API routes

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Database connectivity check. |
| `GET` | `/api/documents` | List documents and knowledge-base stats. |
| `POST` | `/api/documents` | Upload a PDF/TXT/MD/CSV file or JSON `{ title, category, text }`. |
| `DELETE` | `/api/documents/:id` | Delete a document and its chunks. |
| `POST` | `/api/seed` | Index the sample college dataset. |
| `GET` | `/api/chat?sessionId=...` | Load chat history for a session. |
| `POST` | `/api/chat` | Ask a question with `{ sessionId, message, category }`. |
| `DELETE` | `/api/chat?sessionId=...` | Clear chat history for a session. |

## Production notes

This is a single-tenant demo built to show a complete RAG pipeline. Before exposing it as a public multi-user service, add authentication and authorization, per-user document ownership, rate limiting, background ingestion for large files, and a vector index once the knowledge base grows. With no `OPENAI_API_KEY`, answers are extracted directly from the retrieved passages instead of being rewritten by an LLM.

## License

Proprietary — see [LICENSE](LICENSE). All rights reserved by Kalash Gite.
