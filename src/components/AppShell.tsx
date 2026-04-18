import Link from "next/link";
import { Sparkles } from "lucide-react";
import type { ReactNode } from "react";

import { LinkButton } from "@/components/ui/Button";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 opacity-70">
        <div className="absolute -top-40 -left-40 h-[520px] w-[520px] rounded-full bg-[var(--accent2)]/20 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 h-[520px] w-[520px] rounded-full bg-[var(--accent)]/20 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(10,24,48,0.08)_1px,transparent_0)] [background-size:20px_20px] dark:bg-[radial-gradient(circle_at_1px_1px,rgba(244,241,232,0.08)_1px,transparent_0)]" />
      </div>

      <header className="relative z-10">
        <div className="mx-auto max-w-6xl px-6 py-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[var(--foreground)] no-underline"
          >
            <span className="h-10 w-10 rounded-2xl bg-[var(--foreground)] text-[var(--background)] grid place-items-center shadow-[0_18px_40px_rgba(10,24,48,0.18)]">
              <Sparkles className="h-5 w-5" />
            </span>
            <span className="leading-tight">
              <span className="block font-[family-name:var(--font-display)] text-xl tracking-tight">
                KidSpark
              </span>
              <span className="block text-xs opacity-70 -mt-0.5">
                Songs + simple animations
              </span>
            </span>
          </Link>

          <nav className="flex items-center gap-2">
            <LinkButton href="/projects/new" variant="secondary" size="sm">
              New project
            </LinkButton>
            <LinkButton href="/dashboard" variant="ghost" size="sm">
              Dashboard
            </LinkButton>
          </nav>
        </div>
      </header>

      <main className="relative z-10 flex-1">
        <div className="mx-auto max-w-6xl px-6 pb-14">{children}</div>
      </main>
    </div>
  );
}
