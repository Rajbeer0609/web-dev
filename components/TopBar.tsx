"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useNotes } from "@/context/NotesContext";
import { snippet } from "@/utils/text";

export function TopBar() {
  const pathname = usePathname();
  const router = useRouter();
  const { notes, create } = useNotes();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", handler);
    return () => window.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
        (document.getElementById("topbar-search") as HTMLInputElement | null)?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const q = query.trim().toLowerCase();
  const results = q
    ? notes
        .filter(
          (n) =>
            n.title.toLowerCase().includes(q) ||
            n.content.toLowerCase().includes(q) ||
            n.tags.some((t) => t.toLowerCase().includes(q)),
        )
        .slice(0, 6)
    : [];

  const title = pageTitle(pathname ?? "");

  return (
    <div className="sticky top-4 z-20 mb-6">
      <div className="glass flex items-center gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <h1 className="truncate text-sm font-medium text-ink-dim">
            <span className="text-ink">{title}</span>
          </h1>
        </div>

        <div ref={ref} className="relative ml-auto w-full max-w-md">
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute">
              <SearchIcon />
            </span>
            <input
              id="topbar-search"
              value={query}
              onFocus={() => setOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && query) {
                  router.push(`/search?q=${encodeURIComponent(query)}`);
                  setOpen(false);
                }
                if (e.key === "Escape") setOpen(false);
              }}
              placeholder="Search your brain…"
              className="input pl-9 pr-16 text-sm focus-ring"
            />
            <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-border bg-surface/5 px-1.5 py-0.5 text-[10px] text-ink-mute">
              ⌘K
            </kbd>
          </div>

          {open && q && (
            <div className="glass-strong absolute left-0 right-0 top-full mt-2 overflow-hidden animate-fade-up">
              <div className="scrollbar-thin max-h-80 overflow-auto">
                {results.length === 0 && (
                  <div className="p-4 text-sm text-ink-dim">
                    No matches. Try a different word or tag.
                  </div>
                )}
                {results.map((n) => (
                  <Link
                    key={n.id}
                    href={`/notes/${n.id}`}
                    onClick={() => setOpen(false)}
                    className="flex items-start gap-3 border-b border-border px-4 py-3 last:border-0 hover:bg-surface/5"
                  >
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-cyan" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">{n.title}</div>
                      <div className="truncate text-xs text-ink-dim">{snippet(n.content, 80)}</div>
                    </div>
                  </Link>
                ))}
              </div>
              <div className="flex items-center justify-between border-t border-border px-4 py-2 text-[11px] text-ink-mute">
                <span>↵ to deep search</span>
                <span>Esc to close</span>
              </div>
            </div>
          )}
        </div>

        <button
          onClick={() => {
            const n = create({ title: "Untitled thought" });
            if (n) router.push(`/notes/${n.id}`);
          }}
          className="btn-primary hidden shrink-0 text-sm md:inline-flex"
        >
          + New
        </button>
      </div>
    </div>
  );
}

function pageTitle(path: string): string {
  if (path.startsWith("/dashboard")) return "Dashboard";
  if (path.startsWith("/notes/")) return "Note editor";
  if (path === "/notes") return "All notes";
  if (path.startsWith("/graph")) return "Graph view";
  if (path.startsWith("/insights")) return "Insights";
  if (path.startsWith("/search")) return "Deep search";
  return "Second Brain";
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="6" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}
