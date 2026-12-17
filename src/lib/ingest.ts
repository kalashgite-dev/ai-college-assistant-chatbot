// © Kalash Gite. All rights reserved.
import { db } from "@/db";
import { chunks, documents } from "@/db/schema";
import { chunkPages } from "./chunker";
import { embed } from "./embeddings";

export async function ingestPages(opts: {
  title: string;
  category: string;
  filename?: string | null;
  sourceType: "pdf" | "text" | "sample";
  pages: string[];
}) {
  const raw = chunkPages(opts.pages);
  if (raw.length === 0) {
    throw new Error("No readable text found in the document.");
  }

  const charCount = opts.pages.reduce((n, p) => n + p.length, 0);
  const [doc] = await db
    .insert(documents)
    .values({
      title: opts.title,
      category: opts.category,
      filename: opts.filename ?? null,
      sourceType: opts.sourceType,
      pageCount: opts.pages.length,
      charCount,
    })
    .returning();

  const rows = raw.map((c, i) => ({
    documentId: doc.id,
    chunkIndex: i,
    page: c.page,
    content: c.content,
    embedding: embed(`${opts.title}\n${c.content}`),
  }));

  for (let i = 0; i < rows.length; i += 50) {
    await db.insert(chunks).values(rows.slice(i, i + 50));
  }

  return { document: doc, chunkCount: rows.length };
}
