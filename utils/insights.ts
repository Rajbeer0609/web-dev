import type { Insight, Note } from "@/types";
import { similarity } from "./text";
import { startOfDay } from "./date";

export function computeInsights(notes: Note[]): Insight[] {
  const out: Insight[] = [];
  if (notes.length === 0) return out;

  const now = Date.now();
  const DAY = 24 * 60 * 60 * 1000;

  // 1) Trending tag in the last 7 days
  const recentCutoff = now - 7 * DAY;
  const tagCount = new Map<string, number>();
  for (const n of notes) {
    if (n.createdAt >= recentCutoff) {
      for (const t of n.tags) tagCount.set(t, (tagCount.get(t) ?? 0) + 1);
    }
  }
  const trendingTag = [...tagCount.entries()].sort((a, b) => b[1] - a[1])[0];
  if (trendingTag && trendingTag[1] >= 2) {
    out.push({
      id: `trend-${trendingTag[0]}`,
      kind: "trending",
      tone: "cyan",
      title: `You've been thinking a lot about ${trendingTag[0]}`,
      body: `${trendingTag[1]} notes this week reference ${trendingTag[0]}. Something is crystallizing — consider writing a synthesis note.`,
    });
  }

  // 2) Pair of most similar notes (semantic-ish via word overlap)
  let best: { a: Note; b: Note; score: number } | null = null;
  const recent = [...notes].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 20);
  for (let i = 0; i < recent.length; i++) {
    for (let j = i + 1; j < recent.length; j++) {
      const a = recent[i];
      const b = recent[j];
      if (a.linkedIds.includes(b.id)) continue;
      const score =
        similarity(`${a.title} ${a.content} ${a.tags.join(" ")}`, `${b.title} ${b.content} ${b.tags.join(" ")}`);
      if (!best || score > best.score) best = { a, b, score };
    }
  }
  if (best && best.score > 0.12) {
    out.push({
      id: `similar-${best.a.id}-${best.b.id}`,
      kind: "similar",
      tone: "violet",
      title: `"${best.a.title}" connects to "${best.b.title}"`,
      body: `They share ${Math.round(best.score * 100)}% of their vocabulary but aren't linked yet. Want to connect them?`,
      refs: [best.a.id, best.b.id],
    });
  }

  // 3) Forgotten ideas — old notes never updated and never linked in the last 30 days
  const forgottenCutoff = now - 21 * DAY;
  const forgotten = notes.filter((n) => n.updatedAt < forgottenCutoff).sort((a, b) => a.updatedAt - b.updatedAt);
  if (forgotten.length > 0) {
    const f = forgotten[0];
    out.push({
      id: `forgot-${f.id}`,
      kind: "forgotten",
      tone: "amber",
      title: `"${f.title}" hasn't been touched in a while`,
      body: `You last edited this ${Math.floor((now - f.updatedAt) / DAY)} days ago. Worth a revisit?`,
      refs: [f.id],
    });
  }

  // 4) Streak
  const days = new Set<number>();
  for (const n of notes) days.add(startOfDay(n.createdAt));
  let streak = 0;
  for (let i = 0; i < 30; i++) {
    if (days.has(startOfDay(now - i * DAY))) streak++;
    else if (i > 0) break;
  }
  if (streak >= 2) {
    out.push({
      id: `streak-${streak}`,
      kind: "streak",
      tone: "magenta",
      title: `${streak}-day thinking streak`,
      body: `You've captured at least one thought every day for ${streak} days straight. Keep the momentum.`,
    });
  }

  // 5) Tag burst — a tag that appeared suddenly
  const tagAllTime = new Map<string, number>();
  for (const n of notes) for (const t of n.tags) tagAllTime.set(t, (tagAllTime.get(t) ?? 0) + 1);
  for (const [tag, recentN] of tagCount.entries()) {
    const total = tagAllTime.get(tag) ?? 0;
    if (recentN >= 2 && total > 0 && recentN / total >= 0.6 && total >= 3) {
      out.push({
        id: `burst-${tag}`,
        kind: "tag-burst",
        tone: "magenta",
        title: `${tag} is back`,
        body: `After a quiet stretch, ${recentN} of your last few notes mention ${tag}.`,
      });
      break;
    }
  }

  return out;
}
