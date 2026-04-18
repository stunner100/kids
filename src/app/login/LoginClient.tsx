"use client";

import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { AuthCard } from "@/components/AuthCard";
import { Button } from "@/components/ui/Button";

export function LoginClient() {
  const searchParams = useSearchParams();
  const from = searchParams.get("from") ?? "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Login to continue your projects."
      footer={
        <span>
          New here?{" "}
          <a className="underline" href="/signup">
            Create an account
          </a>
        </span>
      }
    >
      <form
        className="grid gap-3"
        onSubmit={async (e) => {
          e.preventDefault();
          setError(null);
          setPending(true);
          const result = await signIn("credentials", {
            email,
            password,
            redirect: false,
            callbackUrl: from,
          });
          setPending(false);

          if (result?.error) {
            setError("Invalid email or password.");
            return;
          }

          if (result?.url) window.location.href = result.url;
        }}
      >
        <label className="grid gap-1">
          <span className="text-xs opacity-75">Email</span>
          <input
            className="h-11 rounded-2xl border border-[var(--border)] bg-white/70 px-4 text-sm outline-none focus:ring-2 focus:ring-[var(--foreground)]/20 dark:bg-white/5"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label className="grid gap-1">
          <span className="text-xs opacity-75">Password</span>
          <input
            className="h-11 rounded-2xl border border-[var(--border)] bg-white/70 px-4 text-sm outline-none focus:ring-2 focus:ring-[var(--foreground)]/20 dark:bg-white/5"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />
        </label>

        {error ? (
          <div className="rounded-2xl border border-[var(--border)] bg-white/60 px-4 py-3 text-sm text-[var(--foreground)] dark:bg-white/5">
            {error}
          </div>
        ) : null}

        <Button type="submit" disabled={pending}>
          {pending ? "Logging in…" : "Login"}
        </Button>
      </form>
    </AuthCard>
  );
}

