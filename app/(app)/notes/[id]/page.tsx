"use client";

import Link from "next/link";
import { use } from "react";
import { useNotes } from "@/context/NotesContext";
import { NoteEditor } from "@/components/NoteEditor";

export default function NoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { byId, ready } = useNotes();
  const note = byId(id);

  if (!ready) {
    return (
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="skeleton h-[70vh]" />
        <div className="space-y-4">
          <div className="skeleton h-40" />
          <div className="skeleton h-48" />
        </div>
      </div>
    );
  }

  if (!note) {
    return (
      <div className="glass-strong flex flex-col items-center gap-3 p-16 text-center animate-fade-up">
        <div className="text-5xl">👻</div>
        <h3 className="text-lg font-semibold">That note drifted out of your brain.</h3>
        <p className="max-w-sm text-sm text-ink-dim">
          Either it was deleted, or this link is stale. Head back to all notes to regroup.
        </p>
        <Link href="/notes" className="btn-primary mt-2 text-sm">
          Browse all notes →
        </Link>
      </div>
    );
  }

  return <NoteEditor note={note} />;
}
