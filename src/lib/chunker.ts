// © Kalash Gite. All rights reserved.

export type RawChunk = { page: number; content: string };

const MAX_CHARS = 900;
const OVERLAP_CHARS = 150;

function normalise(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t\f\v]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function splitSentences(text: string): string[] {
  const parts = text.match(/[^.!?\n]+(?:[.!?]+|\n|$)/g) ?? [text];
  return parts.map((p) => p.trim()).filter(Boolean);
}

function tailOverlap(text: string): string {
  if (text.length <= OVERLAP_CHARS) return text;
  const tail = text.slice(-OVERLAP_CHARS);
  const space = tail.indexOf(" ");
  return space > -1 ? tail.slice(space + 1) : tail;
}

/**
 * Paragraph-aware chunking with overlap. Keeps track of the source page so
 * answers can cite "page N" of the original document.
 */
export function chunkPages(pages: string[]): RawChunk[] {
  const out: RawChunk[] = [];

  pages.forEach((raw, i) => {
    const page = i + 1;
    const text = normalise(raw);
    if (!text) return;

    let units = text.split(/\n\s*\n/).map((u) => u.trim()).filter(Boolean);
    // If a block is too long, fall back to sentence-level units.
    units = units.flatMap((u) => (u.length > MAX_CHARS ? splitSentences(u) : [u]));

    let buf = "";
    const flush = () => {
      const c = buf.trim();
      if (c.length > 20) out.push({ page, content: c });
    };

    for (const unit of units) {
      if (buf && buf.length + unit.length + 1 > MAX_CHARS) {
        flush();
        buf = tailOverlap(buf);
      }
      buf = buf ? buf + "\n" + unit : unit;
    }
    flush();
  });

  return out;
}
