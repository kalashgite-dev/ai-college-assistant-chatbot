// © Kalash Gite. All rights reserved.
// © Kalash Gite. All rights reserved.
import { db } from "@/db";
import { documents } from "@/db/schema";
import { ingestPages } from "@/lib/ingest";
import { SAMPLE_DOCS } from "@/lib/sample-data";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST() {
  const existing = new Set((await db.select({ title: documents.title }).from(documents)).map((d) => d.title));
  let added = 0;
  for (const d of SAMPLE_DOCS) {
    if (existing.has(d.title)) continue;
    await ingestPages({ title: d.title, category: d.category, sourceType: "sample", pages: d.pages });
    added++;
  }
  return Response.json({ ok: true, added });
}
