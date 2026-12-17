// © Kalash Gite. All rights reserved.

export const CATEGORIES = ["Notice", "Syllabus", "FAQ", "Handbook", "Other"] as const;
export type Category = (typeof CATEGORIES)[number];

export type Source = {
  n: number;
  documentId: number;
  title: string;
  category: string;
  page: number;
  snippet: string;
  score: number; // 0..1 relevance
};

export type ChatMessage = {
  id: number | string;
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
  mode?: string | null;
};

export type DocumentRow = {
  id: number;
  title: string;
  category: string;
  filename: string | null;
  sourceType: string;
  pageCount: number;
  charCount: number;
  chunkCount: number;
  createdAt: string;
};
