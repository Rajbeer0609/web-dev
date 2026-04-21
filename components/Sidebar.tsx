"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useNotes } from "@/context/NotesContext";
import { LogoMark } from "./Logo";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: IconHome },
  { href: "/notes", label: "Notes", icon: IconNote },
  { href: "/graph", label: "Graph", icon: IconGraph },
  { href: "/insights", label: "Insights", icon: IconSpark },
  { href: "/search", label: "Search", icon: IconSearch },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { create } = useNotes();

  const handleNew = () => {
    const note = create({ title: "Untitled thought", content: "" });
    if (note) router.push(`/notes/${note.id}`);
  };

  return (
    <aside className="sticky top-4 hidden h-[calc(100vh-2rem)] w-64 flex-col gap-3 md:flex">
      <div className="glass p-4">
        <Link href="/dashboard" className="flex items-center gap-2 px-1">
          <LogoMark size={24} />
          <span className="text-sm font-semibold">
            <span className="neon-text">Second Brain</span>
          </span>
        </Link>
        <button onClick={handleNew} className="btn-primary mt-4 w-full justify-center text-sm">
          + New thought
        </button>
      </div>

      <nav className="glass flex flex-1 flex-col p-2">
        <ul className="space-y-1">
          {nav.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname?.startsWith(item.href));
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`group flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors ${
                    active
                      ? "bg-surface/8 text-ink"
                      : "text-ink-dim hover:bg-surface/5 hover:text-ink"
                  }`}
                >
                  <span
                    className={`grid h-7 w-7 place-items-center rounded-lg border transition-colors ${
                      active
                        ? "border-cyan/40 bg-cyan/10 text-cyan"
                        : "border-border bg-surface/2 text-ink-dim group-hover:border-border-strong"
                    }`}
                  >
                    <item.icon />
                  </span>
                  <span className="flex-1">{item.label}</span>
                  {active && <span className="h-1.5 w-1.5 rounded-full bg-cyan animate-pulse-glow" />}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-auto p-2">
          <div className="neon-divider mb-3" />
          <div className="flex items-center gap-3 px-1">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-cyan/40 to-magenta/40 text-xs font-semibold text-ink">
              {initials(user?.name || user?.email || "?")}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">{user?.name}</div>
              <div className="truncate text-[11px] text-ink-mute">{user?.email}</div>
            </div>
            <button
              onClick={signOut}
              className="rounded-lg p-1.5 text-ink-mute transition-colors hover:bg-surface/5 hover:text-danger"
              title="Sign out"
              aria-label="Sign out"
            >
              <IconSignOut />
            </button>
          </div>
        </div>
      </nav>
    </aside>
  );
}

function initials(name: string) {
  const parts = name.split(/\s+|@/).filter(Boolean);
  return (parts[0]?.[0] ?? "?").toUpperCase() + (parts[1]?.[0]?.toUpperCase() ?? "");
}

function IconHome() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10.5L12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1V10.5z" />
    </svg>
  );
}
function IconNote() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 3h9l5 5v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
      <path d="M15 3v5h5" />
      <path d="M9 13h6M9 17h6" />
    </svg>
  );
}
function IconGraph() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="5" cy="7" r="2.5" />
      <circle cx="19" cy="7" r="2.5" />
      <circle cx="12" cy="18" r="2.5" />
      <path d="M6.5 8.5L10.5 16M17.5 8.5L13.5 16M7.5 7h9" />
    </svg>
  );
}
function IconSpark() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M6 18l3-3M15 9l3-3" />
    </svg>
  );
}
function IconSearch() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="6" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}
function IconSignOut() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 3h4a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-4" />
      <path d="M10 17l-5-5 5-5M5 12h12" />
    </svg>
  );
}
