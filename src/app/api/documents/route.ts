// © Kalash Gite. All rights reserved.
import { count, desc, eq } from "drizzle-orm";
import { extractText, getDocumentProxy } from "unpdf";
import { db } from "@/db";
import { chunks, documents } from "@/db/schema";
import { ingestPages } from "@/lib/ingest";
import { llmConfig } from "@/lib/llm";
import { CATEGORIES } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_BYTES = 15 * 1024 * 1024;

export async function GET() {
  const docs = await db
    .select({
      id: documents.id,
      title: documents.title,
      category: documents.category,
      filename: documents.filename,
      sourceType: documents.sourceType,
      pageCount: documents.pageCount,
      charCount: documents.charCount,
      createdAt: documents.createdAt,
      chunkCount: count(chunks.id),
    })
    .from(documents)
    .leftJoin(chunks, eq(chunks.documentId, documents.id))
    .groupBy(documents.id)
    .orderBy(desc(documents.createdAt));

  const cfg = llmConfig();
  return Response.json({
    documents: docs,
    stats: {
      documents: docs.length,
      chunks: docs.reduce((n, d) => n + d.chunkCount, 0),
    },
    llm: { enabled: cfg.enabled, model: cfg.enabled ? cfg.model : null },
  });
}

function cleanCategory(v: unknown): string {
  return typeof v === "string" && (CATEGORIES as readonly string[]).includes(v) ? v : "Other";
}

export async function POST(req: Request) {
  try {
    const ct = req.headers.get("content-type") ?? "";

    // Pasted text / FAQ entries
    if (ct.includes("application/json")) {
      const body = (await req.json()) as { title?: string; category?: string; text?: string };
      const title = body.title?.trim();
      const text = body.text?.trim();
      if (!title || !text) return Response.json({ error: "Title and text are required." }, { status: 400 });
      const res = await ingestPages({
        title: title.slice(0, 200),
        category: cleanCategory(body.category),
        sourceType: "text",
        pages: [text],
      });
      return Response.json({ ok: true, chunkCount: res.chunkCount, id: res.document.id });
    }

    // File upload
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return Response.json({ error: "Please choose a file." }, { status: 400 });
    if (file.size > MAX_BYTES) return Response.json({ error: "File is larger than 15 MB." }, { status: 400 });

    const category = cleanCategory(form.get("category"));
    const rawTitle = String(form.get("title") ?? "").trim();
    const title = (rawTitle || file.name.replace(/\.[^.]+$/, "")).slice(0, 200);
    const name = file.name.toLowerCase();
    const buf = new Uint8Array(await file.arrayBuffer());

    let pages: string[];
    let sourceType: "pdf" | "text";
    if (name.endsWith(".pdf") || file.type === "application/pdf") {
      const pdf = await getDocumentProxy(buf);
      const { text } = await extractText(pdf, { mergePages: false });
      pages = Array.isArray(text) ? text : [text];
      sourceType = "pdf";
    } else if (name.endsWith(".txt") || name.endsWith(".md") || name.endsWith(".csv") || file.type.startsWith("text/")) {
      pages = [new TextDecoder().decode(buf)];
      sourceType = "text";
    } else {
      return Response.json({ error: "Unsupported file type. Upload a PDF, TXT, MD or CSV file." }, { status: 400 });
    }

    const res = await ingestPages({ title, category, filename: file.name, sourceType, pages });
    return Response.json({ ok: true, chunkCount: res.chunkCount, id: res.document.id });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Upload failed.";
    return Response.json({ error: message }, { status: 400 });
  }
}
