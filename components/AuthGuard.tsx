"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (ready && !user) router.replace("/login");
  }, [ready, user, router]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-ink-dim">
          <span className="h-2 w-2 rounded-full bg-cyan animate-pulse-glow" />
          Waking your second brain…
        </div>
      </div>
    );
  }

  if (!user) return null;

  return <>{children}</>;
}
