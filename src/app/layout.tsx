// © Kalash Gite. All rights reserved.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "@/components/Site";
import "./globals.css";

export const metadata: Metadata = {
  title: "Campusly — AI College Assistant | by Kalash Gite",
  description:
    "Campusly is a RAG-powered chatbot that answers questions from college PDFs, notices, syllabus documents and FAQs. © Kalash Gite. All rights reserved.",
  authors: [{ name: "Kalash Gite" }],
  creator: "Kalash Gite",
  other: { copyright: "© Kalash Gite. All rights reserved." },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased">
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
