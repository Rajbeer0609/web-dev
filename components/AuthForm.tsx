"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { LogoWord } from "./Logo";

type Mode = "login" | "signup";

export function AuthForm({ mode }: { mode: Mode }) {
  const { signIn, signUp } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === "login") await signIn(email, password);
      else await signUp(email, password, name);
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  const isLogin = mode === "login";

  return (
    <main className="relative z-10 flex min-h-screen items-center justify-center px-6 py-16">
      <div className="w-full max-w-md animate-fade-up">
        <div className="mb-6 flex justify-center">
          <Link href="/">
            <LogoWord />
          </Link>
        </div>

        <div className="glass-strong neon-ring p-7">
          <h1 className="text-2xl font-semibold tracking-tight">
            {isLogin ? "Welcome back." : "Create your brain."}
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-dim)]">
            {isLogin
              ? "Sign in to keep connecting your thoughts."
              : "A minute to sign up, a lifetime of untangled ideas."}
          </p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            {!isLogin && (
              <Field label="Name">
                <input
                  className="input focus-ring"
                  placeholder="What should we call you?"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                />
              </Field>
            )}
            <Field label="Email">
              <input
                className="input focus-ring"
                type="email"
                placeholder="you@mind.space"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </Field>
            <Field label="Password">
              <input
                className="input focus-ring"
                type="password"
                placeholder={isLogin ? "Your password" : "At least 6 characters"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={isLogin ? "current-password" : "new-password"}
                required
                minLength={6}
              />
            </Field>

            {error && (
              <div className="rounded-xl border border-[rgba(255,107,138,0.35)] bg-[rgba(255,107,138,0.08)] px-3 py-2 text-xs text-[var(--color-danger)]">
                {error}
              </div>
            )}

            <button type="submit" className="btn-primary w-full justify-center" disabled={submitting}>
              {submitting ? "One sec…" : isLogin ? "Enter the brain →" : "Start thinking →"}
            </button>
          </form>

          <div className="neon-divider my-6" />

          <p className="text-center text-sm text-[var(--color-ink-dim)]">
            {isLogin ? (
              <>
                New here?{" "}
                <Link href="/signup" className="text-[var(--color-cyan)] hover:underline">
                  Create an account
                </Link>
              </>
            ) : (
              <>
                Already have one?{" "}
                <Link href="/login" className="text-[var(--color-cyan)] hover:underline">
                  Log in
                </Link>
              </>
            )}
          </p>
        </div>

        <p className="mt-6 text-center text-[11px] text-[var(--color-ink-mute)]">
          Your data lives in this browser only — zero servers, zero tracking.
        </p>
      </div>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs uppercase tracking-[0.12em] text-[var(--color-ink-mute)]">
        {label}
      </span>
      {children}
    </label>
  );
}
