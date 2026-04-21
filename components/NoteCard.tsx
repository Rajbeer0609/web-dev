"use client";

import Link from "next/link";
import type { Note } from "@/types";
import { relativeTime } from "@/utils/date";
import { snippet } from "@/utils/text";
import { TagPill } from "./TagPill";

const ACCENTS: Record<string, string> = {
  cyan: "from-cyan/25 via-cyan/5 to-transparent",
  violet: "from-violet/25 via-violet/5 to-transparent",
  magenta: "from-magenta/25 via-magenta/5 to-transparent",
  amber: "from-amber/30 via-amber/5 to-transparent",
  lime: "from-lime/25 via-lime/5 to-transparent",
};

export function NoteCard({
  note,
  onClick,
  compact = false,
}: {
  note: Note;
  onClick?: () => void;
  compact?: boolean;
}) {
  const accent = note.color ? ACCENTS[note.color] : "from-surface/5 via-surface/0 to-transparent";
  const linkCount = note.linkedIds.length;

  return (
    <Link
      href={`/notes/${note.id}`}
      onClick={onClick}
      className="group relative block overflow-hidden rounded-2xl border border-border bg-panel/80 p-5 transition-all hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[0_14px_50px_rgba(255,138,61,0.14)]"
    >
      <div
        className={`pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br ${accent} opacity-80 transition-opacity group-hover:opacity-100`}
      />
      <div className="flex items-start justify-between gap-3">
        <h3 className="line-clamp-2 text-[15px] font-semibold tracking-tight">{note.title}</h3>
        {note.pinned && (
          <span className="shrink-0 rounded-full border border-amber/40 bg-amber/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-amber">
            pinned
          </span>
        )}
      </div>

      {!compact && (
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-dim">
          {snippet(note.content, 180)}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {note.tags.slice(0, 4).map((t) => (
          <TagPill key={t} tag={t} />
        ))}
        {note.tags.length > 4 && (
          <span className="text-[11px] text-ink-mute">+{note.tags.length - 4}</span>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between text-[11px] text-ink-mute">
        <span>{relativeTime(note.updatedAt)}</span>
        {linkCount > 0 && (
          <span className="inline-flex items-center gap-1">
            <LinkIcon />
            {linkCount} linked
          </span>
        )}
      </div>
    </Link>
  );
}

function LinkIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M10 14a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07L11 6" />
      <path d="M14 10a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07L13 18" />
    </svg>
  );
}
