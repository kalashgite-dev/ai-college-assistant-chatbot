"use client";
// © Kalash Gite. All rights reserved.
import { useCallback, useEffect, useState } from "react";
import { CATEGORIES, type DocumentRow } from "@/lib/types";

const BADGE: Record<string, string> = {
  Notice: "bg-amber-50 text-amber-700 ring-amber-200",
  Syllabus: "bg-sky-50 text-sky-700 ring-sky-200",
  FAQ: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Handbook: "bg-violet-50 text-violet-700 ring-violet-200",
  Other: "bg-slate-100 text-slate-600 ring-slate-200",
};

export default function DocumentsClient() {
  const [docs, setDocs] = useState<DocumentRow[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [tab, setTab] = useState<"file" | "text">("file");
  const [category, setCategory] = useState("Notice");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const load = useCallback(async () => {
    const r = await fetch("/api/documents");
    if (r.ok) setDocs((await r.json()).documents);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/documents")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d) setDocs(d.documents);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      let r: Response;
      if (tab === "file") {
        if (!file) throw new Error("Please choose a PDF or text file.");
        const fd = new FormData();
        fd.set("file", file);
        fd.set("title", title);
        fd.set("category", category);
        r = await fetch("/api/documents", { method: "POST", body: fd });
      } else {
        r = await fetch("/api/documents", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, category, text }),
        });
      }
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Upload failed.");
      setNotice({ type: "ok", text: `Indexed successfully — ${d.chunkCount} chunks embedded.` });
      setTitle("");
      setText("");
      setFile(null);
      (e.target as HTMLFormElement).reset();
      await load();
    } catch (err) {
      setNotice({ type: "err", text: err instanceof Error ? err.message : "Upload failed." });
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: number) {
    if (!confirm("Delete this document and its embeddings?")) return;
    await fetch(`/api/documents/${id}`, { method: "DELETE" });
    await load();
  }

  async function seed() {
    setBusy(true);
    setNotice(null);
    const r = await fetch("/api/seed", { method: "POST" });
    const d = await r.json();
    setNotice({ type: "ok", text: d.added ? `Added ${d.added} sample documents.` : "Sample documents already loaded." });
    await load();
    setBusy(false);
  }

  return (
    <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[360px_1fr]">
      <section className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h1 className="text-base font-semibold">Add to knowledge base</h1>
        <p className="mt-1 text-xs text-slate-500">
          Documents are split into chunks, embedded and stored in PostgreSQL for retrieval.
        </p>

        <div className="mt-4 grid grid-cols-2 rounded-lg bg-slate-100 p-1 text-xs font-medium">
          {(["file", "text"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-md py-1.5 ${tab === t ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600"}`}
            >
              {t === "file" ? "Upload PDF / file" : "Paste FAQ / text"}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="mt-4 space-y-3">
          {tab === "file" ? (
            <input
              type="file"
              accept=".pdf,.txt,.md,.csv,application/pdf,text/plain"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="block w-full rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 text-xs file:mr-3 file:rounded-md file:border-0 file:bg-indigo-600 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white"
            />
          ) : (
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={7}
              placeholder={"Q: When is the fee deadline?\nA: …"}
              className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-indigo-400"
              required
            />
          )}
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={tab === "file" ? "Title (optional, defaults to file name)" : "Title"}
            required={tab === "text"}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <button
            disabled={busy}
            className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {busy ? "Processing & embedding…" : "Index document"}
          </button>
        </form>

        {notice && (
          <p
            className={`mt-3 rounded-lg px-3 py-2 text-xs ${
              notice.type === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"
            }`}
          >
            {notice.text}
          </p>
        )}

        <button
          onClick={seed}
          disabled={busy}
          className="mt-4 w-full rounded-lg border border-slate-200 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          Load sample college data
        </button>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-semibold">Indexed documents</h2>
          <span className="text-xs text-slate-500">{docs?.length ?? 0} total</span>
        </div>
        {docs === null ? (
          <p className="p-6 text-sm text-slate-500">Loading…</p>
        ) : docs.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">
            No documents yet. Upload a PDF or load the sample data to get started.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {docs.map((d) => (
              <li key={d.id} className="flex items-center gap-3 px-5 py-3.5">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-slate-100 text-lg">
                  {d.sourceType === "pdf" ? "📕" : d.sourceType === "sample" ? "🏫" : "📝"}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900">{d.title}</p>
                  <p className="text-xs text-slate-500">
                    {d.pageCount} page{d.pageCount === 1 ? "" : "s"} · {d.chunkCount} chunks ·{" "}
                    {(d.charCount / 1000).toFixed(1)}k chars
                    {d.filename ? ` · ${d.filename}` : ""}
                  </p>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1 ${BADGE[d.category] ?? BADGE.Other}`}>
                  {d.category}
                </span>
                <button
                  onClick={() => remove(d.id)}
                  className="rounded-lg px-2 py-1 text-xs text-red-600 hover:bg-red-50"
                  aria-label={`Delete ${d.title}`}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
