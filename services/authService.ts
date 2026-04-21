import type { User } from "@/types";
import { keys, readJSON, removeKey, uid, writeJSON } from "./storage";

type StoredUser = User & { passwordHash: string };

async function hash(password: string, salt: string): Promise<string> {
  if (typeof window === "undefined" || !window.crypto?.subtle) {
    // non-cryptographic fallback; fine for a local demo
    let h = 0;
    const s = password + salt;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return String(h);
  }
  const data = new TextEncoder().encode(`${salt}::${password}`);
  const buf = await window.crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function getUsers(): StoredUser[] {
  return readJSON<StoredUser[]>(keys.users, []);
}

function setUsers(users: StoredUser[]): void {
  writeJSON(keys.users, users);
}

export async function signUp(email: string, password: string, name: string): Promise<User> {
  email = email.trim().toLowerCase();
  if (!email || !password) throw new Error("Email and password are required");
  if (password.length < 6) throw new Error("Password must be at least 6 characters");
  const users = getUsers();
  if (users.some((u) => u.email === email)) throw new Error("That email is already registered");
  const passwordHash = await hash(password, email);
  const user: StoredUser = {
    id: uid("usr"),
    email,
    name: name.trim() || email.split("@")[0],
    createdAt: Date.now(),
    passwordHash,
  };
  setUsers([...users, user]);
  const publicUser: User = { id: user.id, email: user.email, name: user.name, createdAt: user.createdAt };
  writeJSON(keys.session, publicUser.id);
  return publicUser;
}

export async function signIn(email: string, password: string): Promise<User> {
  email = email.trim().toLowerCase();
  const users = getUsers();
  const user = users.find((u) => u.email === email);
  if (!user) throw new Error("No account found for that email");
  const passwordHash = await hash(password, email);
  if (passwordHash !== user.passwordHash) throw new Error("Incorrect password");
  writeJSON(keys.session, user.id);
  return { id: user.id, email: user.email, name: user.name, createdAt: user.createdAt };
}

export function signOut(): void {
  removeKey(keys.session);
}

export function currentUser(): User | null {
  const sessionId = readJSON<string | null>(keys.session, null);
  if (!sessionId) return null;
  const users = getUsers();
  const user = users.find((u) => u.id === sessionId);
  if (!user) return null;
  return { id: user.id, email: user.email, name: user.name, createdAt: user.createdAt };
}
