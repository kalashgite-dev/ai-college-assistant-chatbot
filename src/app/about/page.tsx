// © Kalash Gite. All rights reserved.
export const metadata = { title: "How it works | AI College Assistant" };

const STEPS = [
  ["1. Ingest", "PDFs, notices, syllabus files and FAQs are parsed page-by-page (PDF.js) and cleaned."],
  ["2. Chunk", "Text is split into ~900 character, paragraph-aware chunks with overlap, keeping page numbers."],
  ["3. Embed", "Each chunk is converted into a 768-dimension normalised vector (hashed unigram + bigram embeddings)."],
  ["4. Store", "Chunks, vectors and metadata are persisted in PostgreSQL through Drizzle ORM."],
  ["5. Retrieve", "Hybrid search fuses cosine similarity with BM25 keyword ranking and can filter by category."],
  ["6. Generate", "Top passages ground an LLM (any OpenAI-compatible API) that cites sources — or an offline extractive fallback."],
];

const STACK = ["Next.js (App Router)", "TypeScript", "PostgreSQL", "Drizzle ORM", "RAG", "Embeddings", "BM25 hybrid search", "OpenAI-compatible LLM API", "PDF.js (unpdf)", "Tailwind CSS"];

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold">How the AI College Assistant works</h1>
      <p className="mt-2 text-sm text-slate-600">
        A Retrieval-Augmented Generation (RAG) application that answers student questions strictly from official college
        content, and shows exactly which document and page each answer came from.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {STEPS.map(([t, d]) => (
          <div key={t} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h3 className="text-sm font-semibold text-indigo-700">{t}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{d}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-8 text-base font-semibold">Tech stack</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {STACK.map((s) => (
          <span key={s} className="rounded-full bg-white px-3 py-1 text-xs text-slate-700 ring-1 ring-slate-200">
            {s}
          </span>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-indigo-100 bg-indigo-50 p-5 text-sm text-indigo-900">
        <h2 className="font-semibold">Enable LLM-written answers</h2>
        <p className="mt-1 text-xs leading-relaxed">
          Set <code>OPENAI_API_KEY</code> (optionally <code>OPENAI_MODEL</code> and <code>OPENAI_BASE_URL</code> for
          any OpenAI-compatible provider) in the environment. Without a key the assistant stays fully functional using
          extractive answers.
        </p>
      </div>

      <p className="mt-8 text-xs text-slate-500">
        Created by <strong>Kalash Gite</strong>. © {new Date().getFullYear()} Kalash Gite. All rights reserved.
      </p>
    </main>
  );
}
