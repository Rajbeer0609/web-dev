import type { Note } from "@/types";
import { keys, readJSON, uid, writeJSON } from "./storage";
import { seedNotesFor } from "@/utils/seed";

function readNotes(userId: string): Note[] {
  return readJSON<Note[]>(keys.notes(userId), []);
}

function writeNotes(userId: string, notes: Note[]): void {
  writeJSON(keys.notes(userId), notes);
}

export function listNotes(userId: string): Note[] {
  const seeded = readJSON<boolean>(keys.seeded(userId), false);
  if (!seeded) {
    const seed = seedNotesFor(userId);
    writeNotes(userId, seed);
    writeJSON(keys.seeded(userId), true);
    return seed;
  }
  return readNotes(userId);
}

export function getNote(userId: string, id: string): Note | undefined {
  return readNotes(userId).find((n) => n.id === id);
}

export function createNote(userId: string, partial?: Partial<Note>): Note {
  const now = Date.now();
  const note: Note = {
    id: uid("note"),
    userId,
    title: partial?.title ?? "Untitled thought",
    content: partial?.content ?? "",
    tags: partial?.tags ?? [],
    linkedIds: partial?.linkedIds ?? [],
    color: partial?.color,
    pinned: partial?.pinned ?? false,
    createdAt: now,
    updatedAt: now,
  };
  const notes = readNotes(userId);
  writeNotes(userId, [note, ...notes]);
  return note;
}

export function updateNote(userId: string, id: string, patch: Partial<Note>): Note | undefined {
  const notes = readNotes(userId);
  const idx = notes.findIndex((n) => n.id === id);
  if (idx < 0) return undefined;
  const merged: Note = { ...notes[idx], ...patch, id, userId, updatedAt: Date.now() };
  const next = [...notes];
  next[idx] = merged;
  writeNotes(userId, next);
  return merged;
}

export function deleteNote(userId: string, id: string): void {
  const notes = readNotes(userId);
  const next = notes
    .filter((n) => n.id !== id)
    .map((n) => ({ ...n, linkedIds: n.linkedIds.filter((lid) => lid !== id) }));
  writeNotes(userId, next);
}

export function linkNotes(userId: string, a: string, b: string): void {
  if (a === b) return;
  const notes = readNotes(userId);
  const next = notes.map((n) => {
    if (n.id === a && !n.linkedIds.includes(b)) return { ...n, linkedIds: [...n.linkedIds, b], updatedAt: Date.now() };
    if (n.id === b && !n.linkedIds.includes(a)) return { ...n, linkedIds: [...n.linkedIds, a], updatedAt: Date.now() };
    return n;
  });
  writeNotes(userId, next);
}

export function unlinkNotes(userId: string, a: string, b: string): void {
  const notes = readNotes(userId);
  const next = notes.map((n) => {
    if (n.id === a) return { ...n, linkedIds: n.linkedIds.filter((x) => x !== b) };
    if (n.id === b) return { ...n, linkedIds: n.linkedIds.filter((x) => x !== a) };
    return n;
  });
  writeNotes(userId, next);
}
