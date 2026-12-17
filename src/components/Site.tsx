"use client";
// © Kalash Gite. All rights reserved.
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Assistant" },
  { href: "/documents", label: "Knowledge Base" },
  { href: "/about", label: "How it works" },
];

export function SiteHeader() {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-lg text-white shadow">
            🎓
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold text-slate-900">AI College Assistant</span>
            <span className="block text-[11px] text-slate-500">RAG chatbot · by Kalash Gite</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          {LINKS.map((l) => {
            const active = l.href === "/" ? path === "/" : path.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-lg px-3 py-1.5 font-medium transition ${
                  active ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-1 px-4 py-4 text-xs text-slate-500 sm:flex-row">
        <p>
          © {new Date().getFullYear()} <span className="font-semibold text-slate-700">Kalash Gite</span>. All rights
          reserved.
        </p>
        <p>Designed &amp; developed by Kalash Gite · Unauthorized copying or redistribution is prohibited.</p>
      </div>
    </footer>
  );
}
