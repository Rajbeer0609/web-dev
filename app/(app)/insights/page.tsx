"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useNotes } from "@/context/NotesContext";
import { computeInsights } from "@/utils/insights";
import { startOfDay } from "@/utils/date";

export default function InsightsPage() {
  const { notes, ready, link } = useNotes();

  const insights = useMemo(() => computeInsights(notes), [notes]);

  const last14 = useMemo(() => {
    const DAY = 24 * 60 * 60 * 1000;
    const today = startOfDay(Date.now());
    const arr: { label: string; ts: number; count: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const ts = today - i * DAY;
      arr.push({ ts, label: new Date(ts).toLocaleDateString(undefined, { weekday: "short" }), count: 0 });
    }
    const map = new Map(arr.map((x, i) => [x.ts, i]));
    for (const n of notes) {
      const k = startOfDay(n.createdAt);
      const idx = map.get(k);
      if (idx !== undefined) arr[idx].count++;
    }
    return arr;
  }, [notes]);

  const max = Math.max(1, ...last14.map((d) => d.count));

  const tagHistogram = useMemo(() => {
    const count = new Map<string, number>();
    for (const n of notes) for (const t of n.tags) count.set(t, (count.get(t) ?? 0) + 1);
    return [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
  }, [notes]);

  if (!ready) return <div className="skeleton h-96" />;

  return (
    <div className="space-y-6 animate-fade-up">
      <header>
        <h2 className="text-2xl font-semibold tracking-tight">The patterns in your head.</h2>
        <p className="mt-1 text-sm text-ink-dim">
          Signals your brain keeps sending. Treat this as a mirror, not a judge.
        </p>
      </header>

      {insights.length === 0 ? (
        <div className="glass-strong p-10 text-center">
          <div className="text-4xl">🪞</div>
          <h3 className="mt-3 text-lg font-semibold">Not enough thought-traffic yet.</h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-ink-dim">
            Capture a few more notes across a few days and patterns will emerge here — trending tags,
            similar ideas, forgotten sparks.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {insights.map((ins) => {
            const toneClasses: Record<string, string> = {
              cyan: "border-cyan/35 shadow-[0_0_60px_rgba(255,138,61,0.14)]",
              violet: "border-violet/35 shadow-[0_0_60px_rgba(179,52,16,0.14)]",
              magenta: "border-magenta/35 shadow-[0_0_60px_rgba(255,59,59,0.16)]",
              amber: "border-amber/35 shadow-[0_0_60px_rgba(255,200,96,0.12)]",
            };
            const icons: Record<string, string> = {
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
            const refs = (ins.refs ?? []).map((id) => notes.find((n) => n.id === id)).filter(Boolean);
            return (
              <div key={ins.id} className={`relative overflow-hidden rounded-2xl border bg-panel-strong p-6 ${toneClasses[ins.tone]}`}>
                <div className="flex items-start gap-3">
                  <span className={`grid h-10 w-10 place-items-center rounded-xl border border-border bg-surface/5 text-xl ${toneText[ins.tone]}`}>
                    {icons[ins.kind]}
                  </span>
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-ink-mute">
                      {ins.kind.replace("-", " ")}
                    </div>
                    <h3 className="mt-0.5 text-base font-semibold leading-snug">{ins.title}</h3>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-ink-dim">{ins.body}</p>
                {refs.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {refs.map((n) => (
                      <Link
                        key={n!.id}
                        href={`/notes/${n!.id}`}
                        className="rounded-full border border-border bg-surface/5 px-3 py-1 text-xs hover:border-border-strong"
                      >
                        {n!.title}
                      </Link>
                    ))}
                    {ins.kind === "similar" && refs.length === 2 && (
                      <button
                        onClick={() => link(refs[0]!.id, refs[1]!.id)}
                        className="rounded-full border border-cyan/40 bg-cyan/10 px-3 py-1 text-xs text-cyan hover:bg-cyan/20"
                      >
                        Connect these
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <div className="glass p-6">
          <div className="flex items-baseline justify-between">
            <div>
              <h3 className="text-sm font-semibold">Thoughts captured — last 14 days</h3>
              <p className="mt-1 text-xs text-ink-mute">Each bar is the number of notes created that day.</p>
            </div>
            <div className="text-xs text-ink-mute">Max {max}</div>
          </div>
          <div className="mt-6 flex h-40 items-end gap-1.5">
            {last14.map((d) => (
              <div key={d.ts} className="group relative flex flex-1 flex-col items-center gap-1">
                <div
                  className="w-full rounded-t-md bg-gradient-to-t from-violet/80 via-cyan/80 to-magenta/80 transition-all"
                  style={{
                    height: `${(d.count / max) * 100}%`,
                    minHeight: d.count ? "6px" : "2px",
                    opacity: d.count ? 1 : 0.25,
                  }}
                />
                <div className="text-[10px] text-ink-mute">{d.label[0]}</div>
                <div className="pointer-events-none absolute -top-9 rounded-md border border-border bg-black/60 px-1.5 py-0.5 text-[10px] opacity-0 backdrop-blur group-hover:opacity-100">
                  {d.count}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass p-6">
          <h3 className="text-sm font-semibold">Top-of-mind tags</h3>
          <p className="mt-1 text-xs text-ink-mute">By frequency across all your notes.</p>
          <ul className="mt-4 space-y-2">
            {tagHistogram.length === 0 && <li className="text-xs text-ink-dim">No tags yet.</li>}
            {tagHistogram.map(([tag, count]) => {
              const m = tagHistogram[0][1];
              const pct = (count / m) * 100;
              return (
                <li key={tag}>
                  <Link
                    href={`/notes?tag=${encodeURIComponent(tag)}`}
                    className="flex items-center gap-3 text-xs"
                  >
                    <span className="w-20 shrink-0 truncate text-ink-dim">{tag}</span>
                    <span className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-surface/5">
                      <span
                        className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-cyan via-violet to-magenta"
                        style={{ width: `${pct}%` }}
                      />
                    </span>
                    <span className="w-5 text-right text-ink-mute">{count}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
