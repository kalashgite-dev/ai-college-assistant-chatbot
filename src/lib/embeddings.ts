// © Kalash Gite. All rights reserved.
//
// Local, dependency-free text embeddings using signed feature hashing
// (the "hashing trick") over stemmed unigrams + bigrams. Vectors are
// L2-normalised so cosine similarity == dot product. This keeps the RAG
// pipeline fully functional offline, with no API key required.

export const EMBEDDING_DIM = 768;

const STOP_WORDS = new Set(
  (
    "a an and are as at be by for from has have how i in is it its of on or that the this to was were what when where which who whom why will with can could should would do does did me my we our you your they their there than then them these those about into over under up down out if so not no yes any all some such also tell please give explain regarding kindly get need want know"
  ).split(" "),
);

export function stem(word: string): string {
  let w = word;
  if (w.length > 5 && w.endsWith("ies")) return w.slice(0, -3) + "y";
  if (w.length > 6 && w.endsWith("ing")) w = w.slice(0, -3);
  else if (w.length > 5 && w.endsWith("ed")) w = w.slice(0, -2);
  else if (w.length > 5 && w.endsWith("es")) w = w.slice(0, -2);
  else if (w.length > 4 && w.endsWith("s") && !w.endsWith("ss")) w = w.slice(0, -1);
  if (w.length > 5 && w.endsWith("ly")) w = w.slice(0, -2);
  return w;
}

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t))
    .map(stem);
}

function fnv1a(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function embed(text: string): number[] {
  const tokens = tokenize(text);
  const counts = new Map<string, number>();
  for (let i = 0; i < tokens.length; i++) {
    counts.set(tokens[i], (counts.get(tokens[i]) ?? 0) + 1);
    if (i < tokens.length - 1) {
      const bg = tokens[i] + "_" + tokens[i + 1];
      counts.set(bg, (counts.get(bg) ?? 0) + 0.5);
    }
  }

  const vec = new Array<number>(EMBEDDING_DIM).fill(0);
  for (const [feature, c] of counts) {
    const idx = fnv1a(feature) % EMBEDDING_DIM;
    const sign = fnv1a("s#" + feature) & 1 ? 1 : -1;
    vec[idx] += sign * (1 + Math.log(c));
  }

  let norm = 0;
  for (const v of vec) norm += v * v;
  norm = Math.sqrt(norm) || 1;
  return vec.map((v) => v / norm);
}

export function cosine(a: number[], b: number[]): number {
  const n = Math.min(a.length, b.length);
  let dot = 0;
  for (let i = 0; i < n; i++) dot += a[i] * b[i];
  return dot;
}
