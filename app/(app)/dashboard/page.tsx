"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNotes } from "@/context/NotesContext";
import { NoteCard } from "@/components/NoteCard";
import { TagPill } from "@/components/TagPill";
import { computeInsights } from "@/utils/insights";
import { relativeTime, startOfDay } from "@/utils/date";

export default function DashboardPage() {
  const { user } = useAuth();
  const { notes, ready } = useNotes();

  const today = startOfDay(Date.now());
  const thisWeek = Date.now() - 7 * 24 * 60 * 60 * 1000;

  const pinned = useMemo(() => notes.filter((n) => n.pinned).slice(0, 3), [notes]);
  const todayNotes = useMemo(() => notes.filter((n) => startOfDay(n.createdAt) === today), [notes, today]);
  const recent = useMemo(
    () => [...notes].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 6),
    [notes],
  );
  const forgotten = useMemo(
    () =>
      [...notes]
        .filter((n) => Date.now() - n.updatedAt > 14 * 24 * 60 * 60 * 1000)
        .sort((a, b) => a.updatedAt - b.updatedAt)
        .slice(0, 3),
    [notes],
  );
  const insights = useMemo(() => computeInsights(notes), [notes]);
  const topTags = useMemo(() => {
    const count = new Map<string, number>();
    for (const n of notes) for (const t of n.tags) count.set(t, (count.get(t) ?? 0) + 1);
    return [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [notes]);

  const totalLinks = useMemo(() => {
    const seen = new Set<string>();
    for (const n of notes) {
      for (const l of n.linkedIds) {
        const key = n.id < l ? `${n.id}|${l}` : `${l}|${n.id}`;
        seen.add(key);
      }
    }
    return seen.size;
  }, [notes]);

  if (!ready) return <DashboardSkeleton />;

  const greeting = getGreeting();
  const firstName = (user?.name || user?.email || "").split(/\s|@/)[0] || "friend";

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 animate-fade-up">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-ink-mute">{formatToday()}</p>
          <h2 className="mt-1 text-3xl font-semibold tracking-tight md:text-4xl">
            {greeting}, <span className="neon-text capitalize">{firstName}</span>
          </h2>
          <p className="mt-1 text-sm text-ink-dim">
            {todayNotes.length > 0
              ? `You've captured ${todayNotes.length} thought${todayNotes.length > 1 ? "s" : ""} today. Momentum feels good.`
              : "Nothing captured today yet. What's living in your head right now?"}
          </p>
        </div>
        <div className="flex gap-3">
          <StatChip label="Thoughts" value={notes.length} />
          <StatChip label="Links" value={totalLinks} tone="violet" />
          <StatChip label="Tags" value={topTags.length} tone="magenta" />
        </div>
      </header>

      {insights.length > 0 && (
        <section className="animate-fade-up">
          <SectionHead title="Your brain today" linkHref="/insights" linkLabel="All insights" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {insights.slice(0, 3).map((ins) => (
              <InsightCard key={ins.id} insight={ins} notes={notes} />
            ))}
          </div>
        </section>
      )}

      {pinned.length > 0 && (
        <section className="animate-fade-up">
          <SectionHead title="Pinned thoughts" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {pinned.map((n) => (
              <NoteCard key={n.id} note={n} />
            ))}
          </div>
        </section>
      )}

      <section className="grid gap-6 lg:grid-cols-[2fr_1fr] animate-fade-up">
        <div>
          <SectionHead title="Recently added" linkHref="/notes" linkLabel="Browse all" />
          <div className="grid gap-4 md:grid-cols-2">
            {recent.map((n) => (
              <NoteCard key={n.id} note={n} compact />
            ))}
          </div>
        </div>

        <aside className="flex flex-col gap-4">
          <div className="glass p-5">
            <h3 className="text-sm font-semibold">Most used tags</h3>
            <p className="mt-1 text-xs text-ink-mute">Click to filter your notes.</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {topTags.length === 0 && <span className="text-xs text-ink-dim">No tags yet.</span>}
              {topTags.map(([tag, count]) => (
                <TagPill
                  key={tag}
                  tag={`${tag} · ${count}`}
                  href={`/notes?tag=${encodeURIComponent(tag)}`}
                />
              ))}
            </div>
          </div>

          <div className="glass p-5">
            <h3 className="text-sm font-semibold">Forgotten ideas</h3>
            <p className="mt-1 text-xs text-ink-mute">Old notes worth a second look.</p>
            <ul className="mt-3 space-y-2">
              {forgotten.length === 0 && (
                <li className="text-xs text-ink-dim">Nothing forgotten. Everything breathes.</li>
              )}
              {forgotten.map((n) => (
                <li key={n.id}>
                  <Link
                    href={`/notes/${n.id}`}
                    className="group flex items-center justify-between gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-surface/5"
                  >
                    <span className="truncate text-sm">{n.title}</span>
                    <span className="shrink-0 text-[11px] text-ink-mute">
                      {relativeTime(n.updatedAt)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </section>

      <div className="h-4" />
      <div className="hidden text-[11px] text-ink-mute">
        {/* keep server-evaluated tokens referenced to avoid tree-shaking warnings in dev */}
        {thisWeek}
      </div>
    </div>
  );
}

function SectionHead({
  title,
  linkHref,
  linkLabel,
}: {
  title: string;
  linkHref?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-ink-dim">{title}</h3>
      {linkHref && (
        <Link href={linkHref} className="text-xs text-cyan hover:underline">
          {linkLabel ?? "See all"} →
        </Link>
      )}
    </div>
  );
}

function StatChip({
  label,
  value,
  tone = "cyan",
}: {
  label: string;
  value: number;
  tone?: "cyan" | "violet" | "magenta";
}) {
  const colors = {
    cyan: "from-cyan/20 to-cyan/0 border-cyan/30 text-cyan",
    violet: "from-violet/20 to-violet/0 border-violet/30 text-violet",
    magenta: "from-magenta/20 to-magenta/0 border-magenta/30 text-magenta",
  }[tone];
  return (
    <div className={`relative overflow-hidden rounded-xl border bg-gradient-to-br p-3 pr-5 ${colors}`}>
      <div className="text-[10px] font-medium uppercase tracking-wider text-ink-dim">{label}</div>
      <div className="text-xl font-semibold text-ink">{value}</div>
    </div>
  );
}

function InsightCard({ insight, notes }: { insight: ReturnType<typeof computeInsights>[number]; notes: ReturnType<typeof useNotes>["notes"] }) {
  const toneRing: Record<string, string> = {
    cyan: "border-cyan/35 shadow-[0_0_40px_rgba(255,138,61,0.14)]",
    violet: "border-violet/35 shadow-[0_0_40px_rgba(179,52,16,0.14)]",
    magenta: "border-magenta/35 shadow-[0_0_40px_rgba(255,59,59,0.16)]",
    amber: "border-amber/35 shadow-[0_0_40px_rgba(255,200,96,0.12)]",
  };
  const icon: Record<string, string> = {
    trending: "↗",
    similar: "↭",
    forgotten: "⌛",
    streak: "✦",
    "tag-burst": "✸",
  };
  const toneText: Record<string, string> = {
    cyan: "text-cyan",
    violet: "text-violet",
    magenta: "text-magenta",
    amber: "text-amber",
  };
  const refNotes = (insight.refs ?? []).map((id) => notes.find((n) => n.id === id)).filter(Boolean);

  return (
    <div className={`relative overflow-hidden rounded-2xl border bg-panel p-5 ${toneRing[insight.tone]}`}>
      <div className="flex items-start gap-3">
        <span className={`grid h-8 w-8 place-items-center rounded-lg border border-border bg-surface/5 text-base ${toneText[insight.tone]}`}>
          {icon[insight.kind] ?? "✦"}
        </span>
        <div className="min-w-0">
          <div className="text-[10px] uppercase tracking-wider text-ink-mute">{insight.kind.replace("-", " ")}</div>
          <div className="mt-0.5 text-sm font-semibold leading-snug">{insight.title}</div>
        </div>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-ink-dim">{insight.body}</p>
      {refNotes.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {refNotes.map((n) =>
            n ? (
              <Link
                key={n.id}
                href={`/notes/${n.id}`}
                className="rounded-full border border-border bg-surface/5 px-2.5 py-1 text-[11px] text-ink hover:border-border-strong"
              >
                {n.title}
              </Link>
            ) : null,
          )}
        </div>
      )}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="skeleton h-16 w-1/2" />
      <div className="grid gap-4 md:grid-cols-3">
        <div className="skeleton h-40" />
        <div className="skeleton h-40" />
        <div className="skeleton h-40" />
      </div>
      <div className="skeleton h-60" />
    </div>
  );
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 5) return "Still up";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  if (h < 21) return "Good evening";
  return "Late-night thoughts";
}

function formatToday(): string {
  return new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}
