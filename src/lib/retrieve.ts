// © Kalash Gite. All rights reserved.
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { chunks, documents } from "@/db/schema";
import { cosine, embed, tokenize } from "./embeddings";
import type { Source } from "./types";

export type Hit = {
  chunkId: number;
  documentId: number;
  title: string;
  category: string;
  page: number;
  content: string;
  score: number; // fused 0..1
  coverage: number; // fraction of query terms present
};

/**
 * Hybrid retrieval: dense (cosine over stored embeddings) + sparse (BM25),
 * fused into a single relevance score.
 */
export async function search(query: string, k = 5, category?: string): Promise<Hit[]> {
  const q = db
    .select({
      chunkId: chunks.id,
      documentId: chunks.documentId,
      page: chunks.page,
      content: chunks.content,
      embedding: chunks.embedding,
      title: documents.title,
      category: documents.category,
    })
    .from(chunks)
    .innerJoin(documents, eq(chunks.documentId, documents.id));

  const all = await q;
  const rows = category && category !== "All" ? all.filter((r) => r.category === category) : all;
  if (rows.length === 0) return [];

  const qTokens = Array.from(new Set(tokenize(query)));
  if (qTokens.length === 0) return [];
  const qVec = embed(query);

  // --- BM25 ---
  const docsTokens = rows.map((r) => tokenize(`${r.title} ${r.content}`));
  const N = rows.length;
  const avgdl = docsTokens.reduce((n, d) => n + d.length, 0) / N || 1;
  const df = new Map<string, number>();
  for (const t of qTokens) {
    let c = 0;
    for (const d of docsTokens) if (d.includes(t)) c++;
    df.set(t, c);
  }
  const k1 = 1.4;
  const b = 0.75;

  const scored = rows.map((r, i) => {
    const toks = docsTokens[i];
    const tf = new Map<string, number>();
    for (const t of toks) tf.set(t, (tf.get(t) ?? 0) + 1);

    let bm25 = 0;
    let matched = 0;
    for (const t of qTokens) {
      const f = tf.get(t) ?? 0;
      if (!f) continue;
      matched++;
      const n = df.get(t) ?? 0;
      const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
      bm25 += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * toks.length) / avgdl)));
    }
    return {
      r,
      bm25,
      dense: Math.max(0, cosine(qVec, r.embedding)),
      coverage: matched / qTokens.length,
    };
  });

  const maxBm = Math.max(...scored.map((s) => s.bm25), 1e-9);
  const maxDense = Math.max(...scored.map((s) => s.dense), 1e-9);

  return scored
    .map((s) => ({
      chunkId: s.r.chunkId,
      documentId: s.r.documentId,
      title: s.r.title,
      category: s.r.category,
      page: s.r.page,
      content: s.r.content,
      coverage: s.coverage,
      score: 0.6 * (s.bm25 / maxBm) + 0.4 * (s.dense / maxDense),
    }))
    .filter((h) => h.coverage > 0)
    .sort((a, b2) => b2.score - a.score || b2.coverage - a.coverage)
    .slice(0, k);
}

/** Decide whether retrieved context is good enough to answer from. */
export function isRelevant(hits: Hit[]): boolean {
  if (hits.length === 0) return false;
  const top = hits[0];
  return top.coverage >= 0.3 && top.score >= 0.25;
}

export function toSources(hits: Hit[]): Source[] {
  return hits.map((h, i) => ({
    n: i + 1,
    documentId: h.documentId,
    title: h.title,
    category: h.category,
    page: h.page,
    snippet: h.content.length > 420 ? h.content.slice(0, 420).trimEnd() + "…" : h.content,
    score: Math.round(Math.min(1, h.score) * 100) / 100,
  }));
}
