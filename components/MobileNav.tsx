"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNotes } from "@/context/NotesContext";
import { LogoMark } from "./Logo";

const nav = [
  { href: "/dashboard", label: "Home" },
  { href: "/notes", label: "Notes" },
  { href: "/graph", label: "Graph" },
  { href: "/insights", label: "Insights" },
  { href: "/search", label: "Search" },
];

export function MobileNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { create } = useNotes();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const newNote = () => {
    const n = create({ title: "Untitled thought" });
    if (n) router.push(`/notes/${n.id}`);
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="glass fixed bottom-4 left-4 z-30 flex h-11 w-11 items-center justify-center md:hidden"
        aria-label="Open menu"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M4 7h16M4 12h16M4 17h10" />
        </svg>
      </button>

      <button
        onClick={newNote}
        className="btn-primary fixed bottom-4 right-4 z-30 h-12 w-12 items-center justify-center text-xl md:hidden flex"
        aria-label="New thought"
      >
        +
      </button>

      {open && (
        <div className="fixed inset-0 z-40 md:hidden" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <aside
            onClick={(e) => e.stopPropagation()}
            className="glass-strong absolute bottom-0 left-0 top-0 flex w-72 flex-col gap-3 p-4 animate-fade-up"
          >
            <Link href="/dashboard" className="flex items-center gap-2">
              <LogoMark size={24} />
              <span className="text-sm font-semibold neon-text">Second Brain</span>
            </Link>

            <nav className="mt-4 flex flex-col gap-1">
              {nav.map((item) => {
                const active = pathname === item.href || (item.href !== "/dashboard" && pathname?.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded-xl px-3 py-2 text-sm transition-colors ${
                      active ? "bg-surface/10 text-ink" : "text-ink-dim hover:bg-surface/5 hover:text-ink"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto flex items-center gap-3 rounded-xl border border-border bg-surface/3 p-3">
              <div className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-cyan/40 to-magenta/40 text-xs font-semibold">
                {(user?.name || user?.email || "?").slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm">{user?.name}</div>
                <div className="truncate text-[11px] text-ink-mute">{user?.email}</div>
              </div>
              <button
                onClick={signOut}
                className="rounded-md px-2 py-1 text-xs text-danger hover:bg-danger/10"
              >
                Sign out
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
