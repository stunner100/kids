import Link from "next/link";
import { getServerSession } from "next-auth";
import { Calendar, CircleAlert, Clock, Sparkles } from "lucide-react";
import { redirect } from "next/navigation";

import { AppShell } from "@/components/AppShell";
import { LinkButton } from "@/components/ui/Button";
import { SignOutButton } from "@/components/SignOutButton";
import { authOptions } from "@/server/auth";
import { prisma } from "@/server/db";

function statusBadge(status: string) {
  const map: Record<string, string> = {
    ready: "bg-[var(--accent2)]/15 text-[var(--foreground)]",
    generating: "bg-[var(--accent)]/15 text-[var(--foreground)]",
    failed: "bg-black/5 text-[var(--foreground)] dark:bg-white/10",
    flagged: "bg-red-500/10 text-[var(--foreground)]",
  };
  return map[status] ?? "bg-black/5 text-[var(--foreground)] dark:bg-white/10";
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) redirect("/login");

  const projects = await prisma.project.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    take: 24,
  });

  return (
    <AppShell>
      <div className="pt-8 pb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-[family-name:var(--font-display)] tracking-tight">
            Your projects
          </h1>
          <p className="mt-2 text-sm opacity-75">
            Create, review, generate, and come back anytime.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <LinkButton href="/projects/new" size="sm">
            <Sparkles className="h-4 w-4" />
            New project
          </LinkButton>
          <SignOutButton />
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-[28px] border border-[var(--border)] bg-[var(--card)] p-7">
          <div className="flex items-start gap-3">
            <CircleAlert className="h-5 w-5 mt-0.5" />
            <div>
              <div className="font-semibold">No projects yet</div>
              <div className="mt-1 text-sm opacity-75">
                Start with a topic-only quick create or upload a lesson file.
              </div>
              <div className="mt-5">
                <LinkButton href="/projects/new">Create your first project</LinkButton>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <Link
              key={p.id}
              href={`/projects/${p.id}`}
              className="rounded-[24px] border border-[var(--border)] bg-[var(--card)] p-5 no-underline hover:shadow-[0_26px_80px_rgba(10,24,48,0.12)] transition-shadow"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="font-semibold truncate">{p.title}</div>
                  <div className="mt-1 text-xs opacity-70">
                    {p.ageGroup} · {p.tone} · {p.outputMode}
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs ${statusBadge(
                    p.status,
                  )}`}
                >
                  {p.status}
                </span>
              </div>
              <div className="mt-4 flex items-center gap-4 text-xs opacity-70">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {p.createdAt.toLocaleDateString()}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {p.updatedAt.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </AppShell>
  );
}

