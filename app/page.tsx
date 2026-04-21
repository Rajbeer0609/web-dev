"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";

export default function Landing() {
  const { user, ready } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (ready && user) router.replace("/dashboard");
  }, [ready, user, router]);

  return (
    <main className="relative z-10 flex min-h-screen flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 pt-8">
        <Link href="/" className="flex items-center gap-2 text-sm font-semibold tracking-tight">
          <LogoMark />
          <span className="neon-text">Second Brain OS</span>
        </Link>
        <nav className="flex items-center gap-2">
          <Link href="/login" className="btn-ghost text-sm">
            Log in
          </Link>
          <Link href="/signup" className="btn-primary text-sm">
            Get started
          </Link>
        </nav>
      </header>

      <section className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-14 px-6 py-20 md:grid-cols-[1.1fr_1fr]">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/5 px-3 py-1 text-xs text-ink-dim">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-cyan)] animate-pulse-glow" />
            Built like how a brain actually works
          </span>
          <h1 className="mt-5 text-5xl font-bold leading-[1.05] tracking-tight md:text-6xl">
            Your thoughts,
            <br />
            <span className="neon-text">finally connected.</span>
          </h1>
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[var(--color-ink-dim)]">
            Stop losing ideas across Notion tabs, screenshots, and 3am WhatsApp-to-self messages.
            Second Brain OS captures every thought, links them into a living graph, and surfaces the
            patterns hiding in your own thinking.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/signup" className="btn-primary">
              Build my second brain →
            </Link>
            <Link href="/login" className="btn-ghost">
              I already have one
            </Link>
          </div>

          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 text-sm">
            <div>
              <dt className="text-[var(--color-ink-mute)] text-xs">Captures</dt>
              <dd className="mt-1 font-semibold">Notes · Tags · Links</dd>
            </div>
            <div>
              <dt className="text-[var(--color-ink-mute)] text-xs">Connects</dt>
              <dd className="mt-1 font-semibold">Live graph</dd>
            </div>
            <div>
              <dt className="text-[var(--color-ink-mute)] text-xs">Reveals</dt>
              <dd className="mt-1 font-semibold">AI insights</dd>
            </div>
          </dl>
        </div>

        <div className="relative">
          <HeroGraphic />
        </div>
      </section>

      <footer className="mx-auto w-full max-w-6xl px-6 pb-8 text-xs text-[var(--color-ink-mute)]">
        <div className="neon-divider mb-5" />
        Crafted as a frontend masterpiece · React 19 · Next.js 16 · Tailwind v4
      </footer>
    </main>
  );
}

function LogoMark() {
  return (
    <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden>
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ff6a1a" />
          <stop offset="0.55" stopColor="#c1500f" />
          <stop offset="1" stopColor="#e2232a" />
        </linearGradient>
      </defs>
      <circle cx="8" cy="16" r="4" stroke="url(#lg)" strokeWidth="1.6" />
      <circle cx="24" cy="10" r="3" stroke="url(#lg)" strokeWidth="1.6" />
      <circle cx="24" cy="22" r="3" stroke="url(#lg)" strokeWidth="1.6" />
      <path d="M12 16L21 10M12 16L21 22" stroke="url(#lg)" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function HeroGraphic() {
  const nodes = [
    { x: 60, y: 90, r: 20, c: "#ff6a1a", label: "vision" },
    { x: 220, y: 50, r: 14, c: "#b33410", label: "startup" },
    { x: 300, y: 140, r: 18, c: "#e2232a", label: "graph" },
    { x: 180, y: 220, r: 12, c: "#ff6a1a", label: "react" },
    { x: 90, y: 260, r: 10, c: "#ff9f43", label: "journal" },
    { x: 330, y: 260, r: 14, c: "#c1500f", label: "systems" },
  ];
  const edges: Array<[number, number]> = [
    [0, 1],
    [0, 2],
    [1, 2],
    [2, 3],
    [0, 4],
    [2, 5],
    [3, 4],
  ];
  return (
    <div className="glass-strong neon-ring relative aspect-[4/3] w-full overflow-hidden p-2">
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(400px 200px at 20% 20%, rgba(255,138,61,0.18), transparent 60%), radial-gradient(400px 200px at 80% 80%, rgba(255,59,59,0.18), transparent 60%)",
        }}
      />
      <svg viewBox="0 0 400 320" className="relative h-full w-full">
        <g stroke="rgba(60,26,10,0.25)" strokeWidth="1">
          {edges.map(([a, b], i) => (
            <line
              key={i}
              x1={nodes[a].x}
              y1={nodes[a].y}
              x2={nodes[b].x}
              y2={nodes[b].y}
              strokeDasharray="3 4"
            >
              <animate attributeName="stroke-dashoffset" from="0" to="-14" dur="2.2s" repeatCount="indefinite" />
            </line>
          ))}
        </g>
        {nodes.map((n, i) => (
          <g key={i}>
            <circle cx={n.x} cy={n.y} r={n.r + 6} fill={n.c} opacity="0.12" />
            <circle cx={n.x} cy={n.y} r={n.r} fill={n.c} opacity="0.25" stroke={n.c} strokeWidth="1.5" />
            <circle cx={n.x} cy={n.y} r={3.5} fill={n.c} />
            <text
              x={n.x}
              y={n.y - n.r - 8}
              textAnchor="middle"
              fontSize="11"
              fill="rgba(60,26,10,0.75)"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              #{n.label}
            </text>
          </g>
        ))}
      </svg>

      <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-black/40 px-3 py-1 text-[11px] text-white/70 backdrop-blur">
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-lime)]" /> 6 thoughts · 7 links · 5 tags
      </div>
    </div>
  );
}
