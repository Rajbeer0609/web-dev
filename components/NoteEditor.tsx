"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Note, NoteColor } from "@/types";
import { useNotes } from "@/context/NotesContext";
import { extractInternalLinkTitles, extractTags, similarity, snippet } from "@/utils/text";
import { relativeTime } from "@/utils/date";
import { TagPill } from "./TagPill";

const COLORS: { value: NoteColor; label: string; swatch: string }[] = [
  { value: "cyan", label: "Cyan", swatch: "bg-cyan" },
  { value: "violet", label: "Violet", swatch: "bg-violet" },
  { value: "magenta", label: "Magenta", swatch: "bg-magenta" },
  { value: "amber", label: "Amber", swatch: "bg-amber" },
  { value: "lime", label: "Lime", swatch: "bg-lime" },
];

export function NoteEditor({ note }: { note: Note }) {
  const { notes, update, remove, link, unlink } = useNotes();
  const router = useRouter();
  const contentRef = useRef<HTMLTextAreaElement>(null);

  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [savedAt, setSavedAt] = useState<number>(note.updatedAt);
  const [showLinkPicker, setShowLinkPicker] = useState(false);

  // keep local state in sync when switching notes
  useEffect(() => {
    setTitle(note.title);
    setContent(note.content);
    setSavedAt(note.updatedAt);
  }, [note.id, note.title, note.content, note.updatedAt]);

  const tags = useMemo(() => extractTags(`${title}\n${content}`), [title, content]);

  // persist internal [[links]] → linkedIds
  const wikiTitles = useMemo(() => extractInternalLinkTitles(content), [content]);

  const autoLinkedIds = useMemo(() => {
    if (!wikiTitles.length) return note.linkedIds;
    const ids = new Set(note.linkedIds);
    for (const t of wikiTitles) {
      const match = notes.find(
        (n) => n.id !== note.id && n.title.toLowerCase() === t.toLowerCase(),
      );
      if (match) ids.add(match.id);
    }
    return Array.from(ids);
  }, [wikiTitles, notes, note.id, note.linkedIds]);

  // debounced autosave
  useEffect(() => {
    if (title === note.title && content === note.content && tagsEqual(tags, note.tags) && idsEqual(autoLinkedIds, note.linkedIds)) {
      return;
    }
    const id = window.setTimeout(() => {
      update(note.id, { title, content, tags, linkedIds: autoLinkedIds });
      setSavedAt(Date.now());
    }, 350);
    return () => window.clearTimeout(id);
  }, [title, content, tags, autoLinkedIds, note.id, note.title, note.content, note.tags, note.linkedIds, update]);

  const linked = useMemo(
    () => note.linkedIds.map((id) => notes.find((n) => n.id === id)).filter(Boolean) as Note[],
    [note.linkedIds, notes],
  );

  const suggestions = useMemo(() => {
    const others = notes.filter((n) => n.id !== note.id && !note.linkedIds.includes(n.id));
    const self = `${title} ${content} ${tags.join(" ")}`;
    return others
      .map((n) => ({
        note: n,
        score: similarity(self, `${n.title} ${n.content} ${n.tags.join(" ")}`),
      }))
      .filter((x) => x.score > 0.06)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
  }, [notes, note.id, note.linkedIds, title, content, tags]);

  const focusContent = useCallback(() => {
    requestAnimationFrame(() => contentRef.current?.focus());
  }, []);

  const onDelete = () => {
    if (!confirm("Delete this thought forever?")) return;
    remove(note.id);
    router.replace("/notes");
  };

  const togglePin = () => update(note.id, { pinned: !note.pinned });
  const setColor = (c?: NoteColor) => update(note.id, { color: c });

  const insertAtCursor = (text: string) => {
    const el = contentRef.current;
    if (!el) {
      setContent((c) => c + text);
      return;
    }
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? el.value.length;
    const next = el.value.slice(0, start) + text + el.value.slice(end);
    setContent(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + text.length;
      el.setSelectionRange(pos, pos);
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4 animate-fade-up">
        <div className="glass-strong p-6">
          <div className="mb-3 flex items-center justify-between gap-2 text-[11px] text-ink-mute">
            <span>
              {savedAt === note.updatedAt && savedAt === note.createdAt
                ? "Draft · auto-saves as you type"
                : `Saved ${relativeTime(savedAt)}`}
            </span>
            <div className="flex items-center gap-1">
              <button onClick={togglePin} className="btn-ghost px-2 py-1 text-xs" title="Pin">
                {note.pinned ? "★ Pinned" : "☆ Pin"}
              </button>
              <ColorDots selected={note.color} onPick={setColor} />
              <button
                onClick={onDelete}
                className="rounded-lg px-2 py-1 text-xs text-ink-mute transition-colors hover:bg-danger/10 hover:text-danger"
              >
                Delete
              </button>
            </div>
          </div>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title your thought…"
            className="w-full bg-transparent text-3xl font-semibold tracking-tight text-ink outline-none placeholder:text-ink-mute"
          />

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {tags.map((t) => (
              <TagPill key={t} tag={t} />
            ))}
            {tags.length === 0 && (
              <span className="text-[11px] text-ink-mute">Add #tags inside your note to categorize it.</span>
            )}
          </div>

          <div className="neon-divider my-4" />

          <div className="flex items-center gap-1 text-[11px] text-ink-mute">
            <button
              onClick={() => insertAtCursor("\n## ")}
              className="rounded-md px-2 py-1 hover:bg-surface/5"
              title="Heading"
            >
              H
            </button>
            <button
              onClick={() => insertAtCursor("\n- ")}
              className="rounded-md px-2 py-1 hover:bg-surface/5"
              title="List"
            >
              •
            </button>
            <button
              onClick={() => insertAtCursor("\n> ")}
              className="rounded-md px-2 py-1 hover:bg-surface/5"
              title="Quote"
            >
              ❝
            </button>
            <button
              onClick={() => insertAtCursor("`code`")}
              className="rounded-md px-2 py-1 font-mono hover:bg-surface/5"
              title="Code"
            >
              {"</>"}
            </button>
            <button
              onClick={() => insertAtCursor(" #")}
              className="rounded-md px-2 py-1 hover:bg-surface/5"
              title="Tag"
            >
              #tag
            </button>
            <button
              onClick={() => setShowLinkPicker(true)}
              className="rounded-md px-2 py-1 hover:bg-surface/5"
              title="Link another note"
            >
              [[ link ]]
            </button>
          </div>

          <textarea
            ref={contentRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Start typing. Use #tags, and [[Another note title]] to link ideas together…"
            className="mt-3 h-[52vh] w-full resize-none bg-transparent font-sans text-[15px] leading-relaxed text-ink outline-none placeholder:text-ink-mute"
            onFocus={focusContent}
          />
        </div>

        <div className="glass p-5">
          <h3 className="text-sm font-semibold">Preview</h3>
          <p className="mt-1 text-xs text-ink-mute">How this note renders when linked from elsewhere.</p>
          <div className="prose-editor mt-3">
            <MarkdownPreview content={content} />
          </div>
        </div>
      </div>

      <aside className="space-y-4">
        <div className="glass p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Linked notes</h3>
            <button
              onClick={() => setShowLinkPicker(true)}
              className="text-xs text-cyan hover:underline"
            >
              + link
            </button>
          </div>
          {linked.length === 0 ? (
            <p className="mt-3 text-xs text-ink-mute">No links yet. Connected notes grow your graph.</p>
          ) : (
            <ul className="mt-3 space-y-1">
              {linked.map((n) => (
                <li
                  key={n.id}
                  className="group flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 hover:bg-surface/5"
                >
                  <Link href={`/notes/${n.id}`} className="min-w-0 flex-1 truncate text-sm">
                    <span className="mr-1 text-ink-mute">↪</span>
                    {n.title}
                  </Link>
                  <button
                    onClick={() => unlink(note.id, n.id)}
                    className="opacity-0 transition-opacity group-hover:opacity-100"
                    title="Unlink"
                    aria-label={`Unlink ${n.title}`}
                  >
                    <span className="text-xs text-ink-mute hover:text-danger">✕</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {suggestions.length > 0 && (
          <div className="glass p-5">
            <h3 className="text-sm font-semibold">AI suggests connecting with</h3>
            <p className="mt-1 text-xs text-ink-mute">Based on shared vocabulary and tags.</p>
            <ul className="mt-3 space-y-2">
              {suggestions.map(({ note: n, score }) => (
                <li
                  key={n.id}
                  className="group rounded-lg border border-border p-2.5 transition-colors hover:border-border-strong"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link href={`/notes/${n.id}`} className="truncate text-sm font-medium">
                        {n.title}
                      </Link>
                      <div className="truncate text-[11px] text-ink-mute">
                        {Math.round(score * 100)}% overlap · {snippet(n.content, 70)}
                      </div>
                    </div>
                    <button
                      onClick={() => link(note.id, n.id)}
                      className="shrink-0 rounded-md border border-cyan/40 bg-cyan/10 px-2 py-0.5 text-[11px] text-cyan hover:bg-cyan/20"
                    >
                      connect
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="glass p-5 text-xs text-ink-mute">
          <div className="mb-2 font-semibold uppercase tracking-wider">Keyboard</div>
          <ul className="space-y-1">
            <li>
              <kbd className="kbd">⌘K</kbd> Quick search
            </li>
            <li>
              <kbd className="kbd">[[</kbd> Auto-link by title
            </li>
            <li>
              <kbd className="kbd">#tag</kbd> becomes a tag pill
            </li>
          </ul>
        </div>
      </aside>

      {showLinkPicker && (
        <LinkPicker
          note={note}
          onClose={() => setShowLinkPicker(false)}
          onPick={(other) => {
            link(note.id, other.id);
            // insert a wiki-style link at cursor
            insertAtCursor(` [[${other.title}]]`);
            setShowLinkPicker(false);
          }}
        />
      )}
    </div>
  );
}

function ColorDots({ selected, onPick }: { selected?: NoteColor; onPick: (c?: NoteColor) => void }) {
  return (
    <div className="flex items-center gap-1 rounded-lg border border-border bg-surface/3 p-1">
      <button
        onClick={() => onPick(undefined)}
        className={`h-4 w-4 rounded-full border ${!selected ? "border-ink" : "border-border"}`}
        style={{ background: "rgba(60,26,10,0.06)" }}
        aria-label="No color"
      />
      {COLORS.map((c) => (
        <button
          key={c.value}
          onClick={() => onPick(c.value)}
          className={`h-4 w-4 rounded-full ${c.swatch} ${selected === c.value ? "ring-2 ring-ink" : ""}`}
          aria-label={c.label}
        />
      ))}
    </div>
  );
}

function LinkPicker({
  note,
  onClose,
  onPick,
}: {
  note: Note;
  onClose: () => void;
  onPick: (n: Note) => void;
}) {
  const { notes } = useNotes();
  const [q, setQ] = useState("");
  const options = useMemo(() => {
    const others = notes.filter((n) => n.id !== note.id && !note.linkedIds.includes(n.id));
    if (!q.trim()) return others.slice(0, 15);
    const s = q.trim().toLowerCase();
    return others
      .filter(
        (n) =>
          n.title.toLowerCase().includes(s) ||
          n.content.toLowerCase().includes(s) ||
          n.tags.some((t) => t.toLowerCase().includes(s)),
      )
      .slice(0, 15);
  }, [notes, note.id, note.linkedIds, q]);

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-40 flex items-start justify-center bg-black/55 px-4 pt-24 backdrop-blur-sm" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-strong w-full max-w-lg overflow-hidden animate-fade-up"
      >
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Find a note to link…"
          className="input w-full rounded-none border-0 border-b border-border bg-transparent focus:outline-none focus:ring-0"
          style={{ borderRadius: 0 }}
        />
        <ul className="scrollbar-thin max-h-80 overflow-auto">
          {options.length === 0 && <li className="p-4 text-sm text-ink-dim">No matching notes.</li>}
          {options.map((n) => (
            <li key={n.id}>
              <button
                onClick={() => onPick(n)}
                className="flex w-full items-start gap-3 border-b border-border px-4 py-3 text-left last:border-0 hover:bg-surface/5"
              >
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-cyan" />
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{n.title}</div>
                  <div className="truncate text-xs text-ink-dim">{snippet(n.content, 90)}</div>
                </div>
              </button>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between border-t border-border px-4 py-2 text-[11px] text-ink-mute">
          <span>Pick a note to connect</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
}

function MarkdownPreview({ content }: { content: string }) {
  const html = useMemo(() => renderLight(content), [content]);
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}

// Minimal safe markdown-ish renderer. Not full markdown — just enough:
// - ## heading / ### heading
// - > blockquote
// - - list items
// - `code`
// - [[Note title]] → .ilink span
// - **bold** and *italic*
// - #tag → tag pill
function renderLight(text: string): string {
  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const lines = text.split(/\n/);
  const out: string[] = [];
  let inList = false;

  for (const raw of lines) {
    const l = raw.trimEnd();
    if (!l) {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      out.push("");
      continue;
    }

    if (/^###\s/.test(l)) {
      if (inList) { out.push("</ul>"); inList = false; }
      out.push(`<h3>${inline(esc(l.slice(4)))}</h3>`);
      continue;
    }
    if (/^##\s/.test(l)) {
      if (inList) { out.push("</ul>"); inList = false; }
      out.push(`<h2>${inline(esc(l.slice(3)))}</h2>`);
      continue;
    }
    if (/^#\s/.test(l)) {
      if (inList) { out.push("</ul>"); inList = false; }
      out.push(`<h1>${inline(esc(l.slice(2)))}</h1>`);
      continue;
    }
    if (/^>\s?/.test(l)) {
      if (inList) { out.push("</ul>"); inList = false; }
      out.push(`<blockquote>${inline(esc(l.replace(/^>\s?/, "")))}</blockquote>`);
      continue;
    }
    if (/^[-*]\s/.test(l)) {
      if (!inList) {
        out.push("<ul>");
        inList = true;
      }
      out.push(`<li>${inline(esc(l.replace(/^[-*]\s/, "")))}</li>`);
      continue;
    }
    if (inList) {
      out.push("</ul>");
      inList = false;
    }
    out.push(`<p>${inline(esc(l))}</p>`);
  }
  if (inList) out.push("</ul>");
  return out.join("\n");
}

function inline(s: string): string {
  // [[links]]
  s = s.replace(/\[\[([^\]]+)\]\]/g, (_, t) => `<span class="ilink">${t}</span>`);
  // inline code
  s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
  // bold
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  // italic
  s = s.replace(/(^|\W)\*(?!\s)([^*]+?)\*(?!\w)/g, "$1<em>$2</em>");
  // tags
  s = s.replace(/(^|\s)(#[a-z0-9][a-z0-9_-]*)/gi, '$1<span class="tag">$2</span>');
  return s;
}

function tagsEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const s = new Set(b);
  return a.every((x) => s.has(x));
}

function idsEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const s = new Set(b);
  return a.every((x) => s.has(x));
}
