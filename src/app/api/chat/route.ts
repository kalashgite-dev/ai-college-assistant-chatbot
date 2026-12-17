// © Kalash Gite. All rights reserved.
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { messages } from "@/db/schema";
import { tokenize } from "@/lib/embeddings";
import { extractiveAnswer, generateWithLLM, llmConfig, NO_ANSWER } from "@/lib/llm";
import { isRelevant, search, toSources } from "@/lib/retrieve";
import type { ChatMessage, Source } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: Request) {
  const sessionId = new URL(req.url).searchParams.get("sessionId");
  if (!sessionId) return Response.json({ messages: [] });
  const rows = await db
    .select()
    .from(messages)
    .where(eq(messages.sessionId, sessionId))
    .orderBy(asc(messages.id))
    .limit(100);
  const out: ChatMessage[] = rows.map((r) => ({
    id: r.id,
    role: r.role === "user" ? "user" : "assistant",
    content: r.content,
    sources: (r.sources as Source[] | null) ?? undefined,
    mode: r.mode,
  }));
  return Response.json({ messages: out });
}

export async function DELETE(req: Request) {
  const sessionId = new URL(req.url).searchParams.get("sessionId");
  if (sessionId) await db.delete(messages).where(eq(messages.sessionId, sessionId));
  return Response.json({ ok: true });
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as {
    sessionId?: string;
    message?: string;
    category?: string;
  } | null;
  const question = body?.message?.trim();
  const sessionId = body?.sessionId;
  if (!question || !sessionId) return Response.json({ error: "Message is required." }, { status: 400 });
  if (question.length > 1000) return Response.json({ error: "Please keep questions under 1000 characters." }, { status: 400 });

  const prior = await db
    .select()
    .from(messages)
    .where(eq(messages.sessionId, sessionId))
    .orderBy(asc(messages.id))
    .limit(100);
  const history = prior.slice(-6).map((m) => ({
    role: m.role === "user" ? ("user" as const) : ("assistant" as const),
    content: m.content,
  }));

  await db.insert(messages).values({ sessionId, role: "user", content: question });

  // Short follow-ups ("and for semester 6?") borrow context from the previous question.
  const lastUser = [...history].reverse().find((h) => h.role === "user")?.content;
  const isFollowUp =
    /^(and|also|then|what about|how about|what if)\b/i.test(question) ||
    /\b(it|its|that|this|they|them|those|these|there)\b/i.test(question) ||
    tokenize(question).length <= 1;
  const retrievalQuery = isFollowUp && lastUser ? `${lastUser} ${question}` : question;

  const found = await search(retrievalQuery, 5, body?.category);
  // Drop weak tail results so citations stay focused.
  const hits = found.filter((h, i) => i < 2 || h.score >= 0.4);

  let answer: string;
  let mode: string;
  let sources: Source[] = [];

  if (!isRelevant(hits)) {
    answer = NO_ANSWER;
    mode = "no-context";
  } else {
    sources = toSources(hits);
    if (llmConfig().enabled) {
      try {
        answer = await generateWithLLM(question, history, hits);
        mode = "llm";
      } catch {
        answer = extractiveAnswer(question, hits);
        mode = "extractive";
      }
    } else {
      answer = extractiveAnswer(question, hits);
      mode = "extractive";
    }
  }

  const [saved] = await db
    .insert(messages)
    .values({ sessionId, role: "assistant", content: answer, sources, mode })
    .returning();

  const reply: ChatMessage = { id: saved.id, role: "assistant", content: answer, sources, mode };
  return Response.json({ message: reply });
}
