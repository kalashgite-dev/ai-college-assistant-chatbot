import {
  index,
  integer,
  jsonb,
  pgTable,
  real,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

// © Kalash Gite. All rights reserved.

export const documents = pgTable("documents", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull().default("Other"),
  filename: text("filename"),
  sourceType: text("source_type").notNull().default("text"), // pdf | text | sample
  pageCount: integer("page_count").notNull().default(1),
  charCount: integer("char_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const chunks = pgTable(
  "chunks",
  {
    id: serial("id").primaryKey(),
    documentId: integer("document_id")
      .notNull()
      .references(() => documents.id, { onDelete: "cascade" }),
    chunkIndex: integer("chunk_index").notNull(),
    page: integer("page").notNull().default(1),
    content: text("content").notNull(),
    embedding: real("embedding").array().notNull(),
  },
  (t) => [index("chunks_document_idx").on(t.documentId)],
);

export const messages = pgTable(
  "messages",
  {
    id: serial("id").primaryKey(),
    sessionId: text("session_id").notNull(),
    role: text("role").notNull(), // user | assistant
    content: text("content").notNull(),
    sources: jsonb("sources"),
    mode: text("mode"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("messages_session_idx").on(t.sessionId)],
);
