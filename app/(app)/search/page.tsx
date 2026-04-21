"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useNotes } from "@/context/NotesContext";
import { useDebounce } from "@/hooks/useDebounce";
import { highlightMatches, similarity, snippet, tokenize } from "@/utils/text";
import { relativeTime } from "@/utils/date";

type Mode = "keyword" | "tag" | "meaning";

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="skeleton h-96" />}>
      <SearchInner />
    </Suspense>
  );
}

function SearchInner() {
  const { notes } = useNotes();
  const params = useSearchParams();
  const router = useRouter();
  const initialQ = params.get("q") ?? "";
  const [q, setQ] = useState(initialQ);
  const [mode, setMode] = useState<Mode>("keyword");
  const inputRef = useRef<HTMLInputElement>(null);
  const debounced = useDebounce(q, 120);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const sp = new URLSearchParams(params.toString());
    if (debounced) sp.set("q", debounced);
    else sp.delete("q");
    router.replace(`/search?${sp.toString()}`, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const results = useMemo(() => {
    const query = debounced.trim().toLowerCase();
    if (!query) return [];
    if (mode === "tag") {
      const tag = query.startsWith("#") ? query : `#${query}`;
      return notes
        .filter((n) => n.tags.some((t) => t.toLowerCase() === tag))
        .map((n) => ({ note: n, score: 1 }));
    }
    if (mode === "meaning") {
      return notes
        .map((n) => ({
          note: n,
          score: similarity(query, `${n.title} ${n.content} ${n.tags.join(" ")}`),
        }))
        .filter((x) => x.score > 0.04)
        .sort((a, b) => b.score - a.score)
        .slice(0, 30);
    }
    // keyword
    const terms = tokenize(query);
    const rxTerms = query.split(/\s+/).filter(Boolean);
    return notes
      .map((n) => {
        const hay = `${n.title.toLowerCase()} ${n.content.toLowerCase()} ${n.tags.join(" ")}`;
        let score = 0;
        for (const term of rxTerms) if (hay.includes(term.toLowerCase())) score += 1;
        for (const t of terms) if (n.content.toLowerCase().includes(t)) score += 0.2;
        // title match gets a bonus
        if (rxTerms.some((term) => n.title.toLowerCase().includes(term.toLowerCase()))) score += 1.2;
        return { note: n, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 40);
  }, [notes, debounced, mode]);

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="glass-strong p-5">
        <div className="flex items-center gap-3">
          <SearchIcon />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={
              mode === "tag"
                ? "Type a tag (with or without #)"
                : mode === "meaning"
                ? "Describe what you're looking for — concepts, not just words"
                : "Search your entire brain…"
            }
            className="flex-1 bg-transparent text-lg outline-none placeholder:text-ink-mute"
          />
          {q && (
            <button onClick={() => setQ("")} className="text-ink-mute hover:text-ink" aria-label="Clear">
              ✕
            </button>
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {(["keyword", "tag", "meaning"] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                mode === m
                  ? "border-cyan/40 bg-cyan/10 text-cyan"
                  : "border-border bg-surface/3 text-ink-dim hover:border-border-strong"
              }`}
            >
              {m === "keyword" ? "Keyword match" : m === "tag" ? "Tag filter" : "Meaning (AI-ish)"}
            </button>
          ))}
          <div className="ml-auto text-[11px] text-ink-mute">
            {debounced ? `${results.length} result${results.length === 1 ? "" : "s"}` : "Start typing…"}
          </div>
        </div>
      </div>

      {!debounced ? (
        <div className="glass p-8 text-center">
          <div className="text-3xl">🔭</div>
          <h3 className="mt-2 text-base font-semibold">Scan your brain.</h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-ink-dim">
            Try keywords (<span className="font-mono text-ink">startup</span>), tags (
            <span className="font-mono text-ink">#react</span>), or a phrase in <span className="italic">meaning</span> mode.
          </p>
        </div>
      ) : results.length === 0 ? (
        <div className="glass p-8 text-center text-sm text-ink-dim">
          No matches. Try a different word, or switch modes.
        </div>
      ) : (
        <ul className="space-y-2">
          {results.map(({ note, score }) => (
            <li key={note.id}>
              <Link
                href={`/notes/${note.id}`}
                className="group block rounded-2xl border border-border bg-panel/70 p-4 transition-all hover:-translate-y-0.5 hover:border-border-strong"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-cyan" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="truncate text-sm font-semibold">
                        {renderHighlight(note.title, debounced)}
                      </h4>
                      {mode === "meaning" && (
                        <span className="shrink-0 rounded-full border border-violet/40 bg-violet/10 px-2 py-0.5 text-[10px] text-violet">
                          {Math.round(score * 100)}% overlap
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-xs text-ink-dim">
                      {renderHighlight(snippet(note.content, 220), debounced)}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-ink-mute">
                      <span>{relativeTime(note.updatedAt)}</span>
                      {note.tags.slice(0, 4).map((t) => (
                        <span key={t} className="tag">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function renderHighlight(text: string, q: string) {
  const parts = highlightMatches(text, q);
  return parts.map((p, i) =>
    p.hit ? (
      <mark key={i} className="rounded bg-cyan/25 px-0.5 text-ink">
        {p.t}
      </mark>
    ) : (
      <span key={i}>{p.t}</span>
    ),
  );
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-ink-mute">
      <circle cx="11" cy="11" r="6" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}
