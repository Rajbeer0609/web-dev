import type { Note } from "@/types";
import { uid } from "@/services/storage";

export function seedNotesFor(userId: string): Note[] {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  const mk = (
    title: string,
    content: string,
    tags: string[],
    ageDays: number,
    color?: Note["color"],
    pinned = false,
  ): Note => ({
    id: uid("note"),
    userId,
    title,
    content,
    tags,
    linkedIds: [],
    color,
    pinned,
    createdAt: now - ageDays * day,
    updatedAt: now - ageDays * day,
  });

  const notes: Note[] = [
    mk(
      "Why I want to build a Second Brain",
      "My notes live everywhere — WhatsApp, Notion, random screenshots. Ideas decay. I want one place that connects them, surfaces forgotten sparks, and shows me what I keep thinking about. This is less a notes app and more a mirror for my mind.\n\nCore belief: ideas compound only when they touch each other.",
      ["#vision", "#startup", "#meta"],
      1,
      "violet",
      true,
    ),
    mk(
      "Startup Idea #3 — AI tutor for JEE",
      "A voice-first tutor that adapts to how a student thinks, not what the syllabus says. Gaps before goals. Could pair with a parent-facing dashboard showing *why* the child is struggling, not just scores.\n\nConnects to [[Why I want to build a Second Brain]] — both are about making hidden structure visible.",
      ["#startup", "#ai", "#education"],
      3,
      "cyan",
    ),
    mk(
      "React Notes — useMemo vs useCallback",
      "useMemo caches a *value*. useCallback caches a *function reference*.\n\nuseMemo(() => expensiveCalc(a, b), [a, b])\nuseCallback(fn, [deps]) // same as useMemo(() => fn, [deps])\n\nUse when a child component is wrapped in React.memo and re-renders from a stable function prop. Otherwise you’re just adding ceremony.",
      ["#react", "#notes", "#dev"],
      5,
      "cyan",
    ),
    mk(
      "The graph is the product",
      "A list of notes is a database. A graph of notes is a mind. The visual connection is not decoration — it is the feature people pay for.\n\nRelates to [[Startup Idea #3 — AI tutor for JEE]] — tutoring is also graph-shaped (concepts link to prerequisites).",
      ["#design", "#startup", "#graph"],
      2,
      "magenta",
      true,
    ),
    mk(
      "Book — Thinking, Fast and Slow",
      "System 1 is fast, automatic, error-prone. System 2 is slow and deliberate. Most of what we call ‘thinking’ is actually System 1 dressed up as reasoning.\n\nImplication for product: never make users engage System 2 unless the payoff is huge.",
      ["#books", "#psychology"],
      8,
      "amber",
    ),
    mk(
      "Random — I keep forgetting ideas at 2am",
      "Voice capture would save half of them. Phone is too much friction — I need a widget that opens straight to a blank note.",
      ["#random", "#product"],
      4,
    ),
    mk(
      "Overthinker’s journal — week of April 14",
      "Patterns I noticed this week: I keep circling back to startups. Three notes this week mentioned AI tutors. Is this a signal or a rut? Forcing myself to write one non-startup note tomorrow.",
      ["#journal", "#meta"],
      6,
      "violet",
    ),
    mk(
      "Tailwind v4 — @theme and design tokens",
      "No more tailwind.config.js for most things. @theme inside CSS defines tokens, and they become CSS variables + utilities automatically. Less config, more color.",
      ["#dev", "#design", "#notes"],
      9,
      "cyan",
    ),
    mk(
      "Old idea — travel bingo app",
      "Spot-the-thing game for road trips. Haven’t touched this in months but still love it. Park, revisit next summer.",
      ["#idea", "#fun"],
      32,
    ),
    mk(
      "Lecture — distributed systems primer",
      "CAP theorem: pick two of consistency, availability, partition tolerance. In practice P is not optional, so the real choice is C vs A. Everything else is a knob on that tradeoff.",
      ["#notes", "#systems", "#college"],
      12,
      "lime",
    ),
  ];

  // Create link structure
  const byTitle = (t: string) => notes.find((n) => n.title === t)?.id;
  const link = (a: string, b: string) => {
    const ai = notes.findIndex((n) => n.id === a);
    const bi = notes.findIndex((n) => n.id === b);
    if (ai < 0 || bi < 0) return;
    if (!notes[ai].linkedIds.includes(b)) notes[ai].linkedIds.push(b);
    if (!notes[bi].linkedIds.includes(a)) notes[bi].linkedIds.push(a);
  };

  const vision = byTitle("Why I want to build a Second Brain")!;
  const tutor = byTitle("Startup Idea #3 — AI tutor for JEE")!;
  const graph = byTitle("The graph is the product")!;
  const react = byTitle("React Notes — useMemo vs useCallback")!;
  const tw = byTitle("Tailwind v4 — @theme and design tokens")!;
  const journal = byTitle("Overthinker’s journal — week of April 14")!;
  const forget = byTitle("Random — I keep forgetting ideas at 2am")!;
  const book = byTitle("Book — Thinking, Fast and Slow")!;

  link(vision, tutor);
  link(vision, graph);
  link(tutor, graph);
  link(react, tw);
  link(journal, vision);
  link(journal, tutor);
  link(forget, vision);
  link(book, graph);

  return notes;
}
