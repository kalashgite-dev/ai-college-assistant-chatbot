"use client";
// © Kalash Gite. All rights reserved.
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CATEGORIES, type ChatMessage, type Source } from "@/lib/types";

const SUGGESTIONS = [
  "What is the minimum attendance required for exams?",
  "When do the odd semester end exams start?",
  "What topics are in the Machine Learning syllabus?",
  "What scholarships are available?",
  "What are the library timings?",
  "How do I apply for revaluation?",
];

type Info = { stats: { documents: number; chunks: number }; llm: { enabled: boolean; model: string | null } };

function SourceCard({ s }: { s: Source }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 text-left">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 px-3 py-2 text-xs"
      >
        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-md bg-indigo-600 font-semibold text-white">
          {s.n}
        </span>
        <span className="truncate font-medium text-slate-800">{s.title}</span>
        <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] text-slate-500 ring-1 ring-slate-200">
          {s.category} · p.{s.page}
        </span>
        <span className="ml-auto shrink-0 text-[10px] font-medium text-emerald-700">{Math.round(s.score * 100)}% match</span>
      </button>
      {open && (
        <p className="whitespace-pre-wrap border-t border-slate-200 px-3 py-2 text-xs leading-relaxed text-slate-600">
          {s.snippet}
        </p>
      )}
    </div>
  );
}

export default function ChatClient() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState<Info | null>(null);
  const [seeding, setSeeding] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadInfo = useCallback(async () => {
    const r = await fetch("/api/documents");
    if (r.ok) setInfo(await r.json());
  }, []);

  useEffect(() => {
    let id = localStorage.getItem("campusly-chat-session");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("campusly-chat-session", id);
    }
    setSessionId(id);
    fetch(`/api/chat?sessionId=${id}`)
      .then((r) => r.json())
      .then((d) => setMsgs(d.messages ?? []))
      .catch(() => {});
    loadInfo().catch(() => {});
  }, [loadInfo]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, loading]);

  async function send(text: string) {
    const q = text.trim();
    if (!q || !sessionId || loading) return;
    setInput("");
    setMsgs((m) => [...m, { id: `u-${Date.now()}`, role: "user", content: q }]);
    setLoading(true);
    try {
      const r = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, message: q, category }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Something went wrong.");
      setMsgs((m) => [...m, d.message as ChatMessage]);
    } catch (e) {
      setMsgs((m) => [
        ...m,
        { id: `e-${Date.now()}`, role: "assistant", content: e instanceof Error ? e.message : "Something went wrong.", mode: "error" },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function clearChat() {
    if (!sessionId) return;
    await fetch(`/api/chat?sessionId=${sessionId}`, { method: "DELETE" });
    setMsgs([]);
  }

  async function seed() {
    setSeeding(true);
    await fetch("/api/seed", { method: "POST" });
    await loadInfo();
    setSeeding(false);
  }

  const empty = info && info.stats.documents === 0;

  return (
    <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[1fr_300px]">
      <section className="flex h-[calc(100vh-190px)] min-h-[520px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <h1 className="text-sm font-semibold">Ask anything about your college</h1>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700"
              aria-label="Filter by category"
            >
              <option value="All">All documents</option>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <button onClick={clearChat} className="rounded-lg px-2 py-1 text-xs text-slate-500 hover:bg-slate-100">
              Clear chat
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50/60 px-4 py-5">
          {msgs.length === 0 && (
            <div className="mx-auto max-w-lg py-6 text-center">
              <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-2xl text-white shadow-lg">
                🎓
              </div>
              <h2 className="text-lg font-semibold">Hi! I&apos;m Campusly, your AI college assistant</h2>
              <p className="mt-1 text-sm text-slate-500">
                I answer from official PDFs, notices, syllabus documents and FAQs — and always show my sources.
              </p>
              {empty ? (
                <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                  The knowledge base is empty.
                  <div className="mt-3 flex flex-wrap justify-center gap-2">
                    <button
                      onClick={seed}
                      disabled={seeding}
                      className="rounded-lg bg-indigo-600 px-3 py-1.5 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                      {seeding ? "Indexing…" : "Load sample college data"}
                    </button>
                    <Link href="/documents" className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 font-medium">
                      Upload your PDFs
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 shadow-sm transition hover:border-indigo-300 hover:text-indigo-700"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {msgs.map((m) => (
            <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] ${m.role === "user" ? "" : "w-full"}`}>
                <div
                  className={`whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    m.role === "user"
                      ? "ml-auto w-fit rounded-br-md bg-indigo-600 text-white"
                      : m.mode === "error"
                        ? "rounded-bl-md border border-red-200 bg-red-50 text-red-800"
                        : "rounded-bl-md border border-slate-200 bg-white text-slate-800 shadow-sm"
                  }`}
                >
                  {m.content}
                </div>
                {m.role === "assistant" && m.sources && m.sources.length > 0 && (
                  <div className="mt-2 space-y-1.5">
                    <p className="px-1 text-[11px] font-medium uppercase tracking-wide text-slate-400">
                      Sources {m.mode === "llm" ? "· generated by LLM" : "· extractive answer"}
                    </p>
                    {m.sources.map((s) => (
                      <SourceCard key={s.n} s={s} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex">
              <div className="flex gap-1 rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3 shadow-sm">
                {[0, 150, 300].map((d) => (
                  <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: `${d}ms` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex gap-2 border-t border-slate-100 bg-white p-3"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about exams, fees, syllabus, notices…"
            className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            maxLength={1000}
          />
          <button
            disabled={loading || !input.trim()}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50"
          >
            Send
          </button>
        </form>
      </section>

      <aside className="space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm font-semibold">Knowledge base</h3>
          <div className="mt-3 grid grid-cols-2 gap-3 text-center">
            <div className="rounded-xl bg-indigo-50 p-3">
              <div className="text-2xl font-bold text-indigo-700">{info?.stats.documents ?? "–"}</div>
              <div className="text-[11px] text-slate-500">Documents</div>
            </div>
            <div className="rounded-xl bg-violet-50 p-3">
              <div className="text-2xl font-bold text-violet-700">{info?.stats.chunks ?? "–"}</div>
              <div className="text-[11px] text-slate-500">Indexed chunks</div>
            </div>
          </div>
          <Link
            href="/documents"
            className="mt-3 block rounded-lg border border-slate-200 py-2 text-center text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Manage documents →
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-600 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900">Answer engine</h3>
          <p className="mt-2">
            <span
              className={`mr-1 inline-block h-2 w-2 rounded-full ${info?.llm.enabled ? "bg-emerald-500" : "bg-amber-500"}`}
            />
            {info?.llm.enabled ? (
              <>
                LLM generation active (<code>{info.llm.model}</code>)
              </>
            ) : (
              "Offline extractive mode. Set OPENAI_API_KEY to enable LLM-written answers."
            )}
          </p>
          <p className="mt-2 text-slate-500">
            Pipeline: PDF → chunks → embeddings → vector store → hybrid search (dense + BM25) → grounded answer with citations.
          </p>
        </div>
      </aside>
    </main>
  );
}
