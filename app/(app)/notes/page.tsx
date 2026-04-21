"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { useNotes } from "@/context/NotesContext";
import { NoteCard } from "@/components/NoteCard";
import { TagPill } from "@/components/TagPill";
import { useDebounce } from "@/hooks/useDebounce";

type SortKey = "updated" | "created" | "title" | "links";

export default function NotesPage() {
  return (
    <Suspense fallback={<NotesSkeleton />}>
      <NotesInner />
    </Suspense>
  );
}

function NotesInner() {
  const { notes, create, ready } = useNotes();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTag = searchParams.get("tag");

  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 120);
  const [activeTag, setActiveTag] = useState<string | null>(initialTag);
  const [sort, setSort] = useState<SortKey>("updated");

  const allTags = useMemo(() => {
    const count = new Map<string, number>();
    for (const n of notes) for (const t of n.tags) count.set(t, (count.get(t) ?? 0) + 1);
    return [...count.entries()].sort((a, b) => b[1] - a[1]);
  }, [notes]);

  const filtered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    return notes.filter((n) => {
      if (activeTag && !n.tags.includes(activeTag)) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [notes, debouncedQuery, activeTag]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    const pinnedFirst = (a: typeof arr[number], b: typeof arr[number]) =>
      Number(!!b.pinned) - Number(!!a.pinned);
    switch (sort) {
      case "created":
        return arr.sort((a, b) => pinnedFirst(a, b) || b.createdAt - a.createdAt);
      case "title":
        return arr.sort((a, b) => pinnedFirst(a, b) || a.title.localeCompare(b.title));
      case "links":
        return arr.sort((a, b) => pinnedFirst(a, b) || b.linkedIds.length - a.linkedIds.length);
      case "updated":
      default:
        return arr.sort((a, b) => pinnedFirst(a, b) || b.updatedAt - a.updatedAt);
    }
  }, [filtered, sort]);

  const handleNew = () => {
    const n = create({ title: "Untitled thought" });
    if (n) router.push(`/notes/${n.id}`);
  };

  if (!ready) {
    return <NotesSkeleton />;
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="glass flex flex-wrap items-center gap-3 p-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search titles, content, tags…"
          className="input focus-ring max-w-md"
        />
        <div className="ml-auto flex items-center gap-2">
          <label className="flex items-center gap-2 text-xs text-ink-mute">
            Sort
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="input focus-ring px-2 py-1.5 text-sm"
            >
              <option value="updated">Recently updated</option>
              <option value="created">Recently created</option>
              <option value="title">Title A–Z</option>
              <option value="links">Most linked</option>
            </select>
          </label>
          <button onClick={handleNew} className="btn-primary text-sm">
            + New
          </button>
        </div>
      </div>

      <div className="glass flex flex-wrap items-center gap-2 p-3">
        <span className="mx-1 text-[11px] uppercase tracking-wider text-ink-mute">Tags</span>
        <button
          onClick={() => setActiveTag(null)}
          className={`rounded-full border px-3 py-1 text-[11px] transition-colors ${
            activeTag === null
              ? "border-cyan/40 bg-cyan/10 text-cyan"
              : "border-border bg-surface/3 text-ink-dim hover:border-border-strong"
          }`}
        >
          All · {notes.length}
        </button>
        {allTags.map(([tag, count]) => (
          <TagPill
            key={tag}
            tag={`${tag} · ${count}`}
            active={tag === activeTag}
            onClick={() => setActiveTag(tag === activeTag ? null : tag)}
          />
        ))}
      </div>

      {sorted.length === 0 ? (
        <EmptyState onNew={handleNew} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((n) => (
            <NoteCard key={n.id} note={n} />
          ))}
        </div>
      )}
    </div>
  );
}

function EmptyState({ onNew }: { onNew: () => void }) {
  return (
    <div className="glass-strong flex flex-col items-center gap-3 p-16 text-center">
      <div className="text-5xl">🧠</div>
      <h3 className="text-lg font-semibold">Nothing here yet.</h3>
      <p className="max-w-sm text-sm text-ink-dim">
        Your brain&apos;s a blank canvas. Jot one idea down and watch it grow tentacles.
      </p>
      <button onClick={onNew} className="btn-primary mt-2">
        Capture your first thought →
      </button>
      <Link href="/dashboard" className="text-xs text-ink-mute hover:underline">
        or head back to the dashboard
      </Link>
    </div>
  );
}

function NotesSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="skeleton h-44" />
      ))}
    </div>
  );
}
