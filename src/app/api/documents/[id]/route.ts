// © Kalash Gite. All rights reserved.
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { documents } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const docId = Number(id);
  if (!Number.isInteger(docId)) return Response.json({ error: "Invalid id" }, { status: 400 });
  await db.delete(documents).where(eq(documents.id, docId));
  return Response.json({ ok: true });
}
