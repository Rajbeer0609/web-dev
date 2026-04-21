"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Note } from "@/types";
import * as notesApi from "@/services/notesService";
import { useAuth } from "./AuthContext";

type NotesContextValue = {
  notes: Note[];
  ready: boolean;
  byId: (id: string) => Note | undefined;
  create: (partial?: Partial<Note>) => Note | null;
  update: (id: string, patch: Partial<Note>) => void;
  remove: (id: string) => void;
  link: (a: string, b: string) => void;
  unlink: (a: string, b: string) => void;
};

const NotesContext = createContext<NotesContextValue | null>(null);

export function NotesProvider({ children }: { children: React.ReactNode }) {
  const { user, ready: authReady } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setNotes([]);
      setReady(true);
      return;
    }
    setNotes(notesApi.listNotes(user.id));
    setReady(true);
  }, [user, authReady]);

  const create = useCallback(
    (partial?: Partial<Note>) => {
      if (!user) return null;
      const n = notesApi.createNote(user.id, partial);
      setNotes((prev) => [n, ...prev]);
      return n;
    },
    [user],
  );

  const update = useCallback(
    (id: string, patch: Partial<Note>) => {
      if (!user) return;
      const updated = notesApi.updateNote(user.id, id, patch);
      if (!updated) return;
      setNotes((prev) => prev.map((n) => (n.id === id ? updated : n)));
    },
    [user],
  );

  const remove = useCallback(
    (id: string) => {
      if (!user) return;
      notesApi.deleteNote(user.id, id);
      setNotes((prev) =>
        prev.filter((n) => n.id !== id).map((n) => ({ ...n, linkedIds: n.linkedIds.filter((lid) => lid !== id) })),
      );
    },
    [user],
  );

  const link = useCallback(
    (a: string, b: string) => {
      if (!user) return;
      notesApi.linkNotes(user.id, a, b);
      setNotes((prev) =>
        prev.map((n) => {
          if (n.id === a && !n.linkedIds.includes(b)) return { ...n, linkedIds: [...n.linkedIds, b] };
          if (n.id === b && !n.linkedIds.includes(a)) return { ...n, linkedIds: [...n.linkedIds, a] };
          return n;
        }),
      );
    },
    [user],
  );

  const unlink = useCallback(
    (a: string, b: string) => {
      if (!user) return;
      notesApi.unlinkNotes(user.id, a, b);
      setNotes((prev) =>
        prev.map((n) => {
          if (n.id === a) return { ...n, linkedIds: n.linkedIds.filter((x) => x !== b) };
          if (n.id === b) return { ...n, linkedIds: n.linkedIds.filter((x) => x !== a) };
          return n;
        }),
      );
    },
    [user],
  );

  const byId = useCallback((id: string) => notes.find((n) => n.id === id), [notes]);

  const value = useMemo(
    () => ({ notes, ready, byId, create, update, remove, link, unlink }),
    [notes, ready, byId, create, update, remove, link, unlink],
  );

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
}

export function useNotes(): NotesContextValue {
  const ctx = useContext(NotesContext);
  if (!ctx) throw new Error("useNotes must be used inside <NotesProvider>");
  return ctx;
}
