"use client";

import { Suspense, lazy, useMemo, useState } from "react";
import Link from "next/link";
import { useNotes } from "@/context/NotesContext";

const GraphView = lazy(() => import("@/components/GraphView"));

export default function GraphPage() {
  const { notes, ready } = useNotes();
  const [tagFilter, setTagFilter] = useState<string | null>(null);

  const allTags = useMemo(() => {
    const count = new Map<string, number>();
    for (const n of notes) for (const t of n.tags) count.set(t, (count.get(t) ?? 0) + 1);
    return [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);
  }, [notes]);

  const filteredNotes = useMemo(() => {
    if (!tagFilter) return notes;
    return notes.filter((n) => n.tags.includes(tagFilter));
  }, [notes, tagFilter]);

  if (!ready) {
    return <div className="skeleton h-[76vh] w-full" />;
  }

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="glass flex flex-wrap items-center gap-2 p-3">
        <span className="mx-1 text-[11px] uppercase tracking-wider text-ink-mute">Filter graph by tag</span>
        <button
          onClick={() => setTagFilter(null)}
          className={`rounded-full border px-3 py-1 text-[11px] transition-colors ${
            tagFilter === null
              ? "border-cyan/40 bg-cyan/10 text-cyan"
              : "border-border bg-surface/3 text-ink-dim hover:border-border-strong"
          }`}
        >
          Show all
        </button>
        {allTags.map(([tag, count]) => (
          <button
            key={tag}
            onClick={() => setTagFilter(tag === tagFilter ? null : tag)}
            className={`rounded-full border px-3 py-1 text-[11px] transition-colors ${
              tag === tagFilter
                ? "border-magenta/40 bg-magenta/10 text-magenta"
                : "border-border bg-surface/3 text-ink-dim hover:border-border-strong"
            }`}
          >
            {tag} · {count}
          </button>
        ))}
        <div className="ml-auto text-[11px] text-ink-mute">
          {filteredNotes.length} node{filteredNotes.length === 1 ? "" : "s"}
        </div>
      </div>

      <Suspense fallback={<div className="skeleton h-[76vh] w-full" />}>
        {filteredNotes.length === 0 ? (
          <div className="glass-strong flex h-[60vh] flex-col items-center justify-center gap-3 p-8 text-center">
            <div className="text-4xl">🕸️</div>
            <h3 className="text-lg font-semibold">No nodes for that filter.</h3>
            <p className="max-w-sm text-sm text-ink-dim">
              Drop the filter or capture a note with this tag to see it light up.
            </p>
          </div>
        ) : (
          <GraphView notes={filteredNotes} />
        )}
      </Suspense>

      <div className="glass grid gap-4 p-4 text-xs text-ink-dim sm:grid-cols-3">
        <Legend dotClass="bg-cyan" label="Strong links" detail="Two notes explicitly connected." />
        <Legend dotClass="bg-surface/40" label="Soft links" detail="Inferred from shared tags." />
        <div>
          <span className="font-medium text-ink">Tip.</span>{" "}
          Hover a node to highlight its neighborhood. Click to pin it, then jump into the note.{" "}
          <Link href="/notes" className="text-cyan hover:underline">
            Browse all notes
          </Link>{" "}
          to add more.
        </div>
      </div>
    </div>
  );
}

function Legend({ dotClass, label, detail }: { dotClass: string; label: string; detail: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className={`mt-1 h-2 w-2 rounded-full ${dotClass}`} />
      <div>
        <div className="font-medium text-ink">{label}</div>
        <div>{detail}</div>
      </div>
    </div>
  );
}
