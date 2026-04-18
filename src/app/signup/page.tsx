"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";

import { AuthCard } from "@/components/AuthCard";
import { Button } from "@/components/ui/Button";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <AuthCard
      title="Create your account"
      subtitle="Start turning lessons into kid-friendly songs and animations."
      footer={
        <span>
          Already have an account?{" "}
          <a className="underline" href="/login">
            Login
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

          const res = await fetch("/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: name || undefined, email, password }),
          }).catch(() => null);

          if (!res || !res.ok) {
            setPending(false);
            if (res?.status === 409) {
              setError("That email is already in use.");
              return;
            }
            setError("Could not create account. Please try again.");
            return;
          }

          const result = await signIn("credentials", {
            email,
            password,
            redirect: false,
            callbackUrl: "/dashboard",
          });
          setPending(false);

          if (result?.error) {
            setError("Account created, but login failed. Please login.");
            return;
          }
          if (result?.url) window.location.href = result.url;
        }}
      >
        <label className="grid gap-1">
          <span className="text-xs opacity-75">Name (optional)</span>
          <input
            className="h-11 rounded-2xl border border-[var(--border)] bg-white/70 px-4 text-sm outline-none focus:ring-2 focus:ring-[var(--foreground)]/20 dark:bg-white/5"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Jamie"
          />
        </label>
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
          {pending ? "Creating…" : "Create account"}
        </Button>
      </form>
    </AuthCard>
  );
}

