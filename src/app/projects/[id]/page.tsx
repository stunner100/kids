"use client";

import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Copy, Trash2 } from "lucide-react";

import { AppShell } from "@/components/AppShell";
import { Button, LinkButton } from "@/components/ui/Button";
import type { AgeGroup, OutputMode, Tone } from "@/shared/types";

type Generation = {
  id: string;
  generationType: "song" | "animation";
  moderationStatus: string;
  renderStatus: string;
  createdAt: string;
};

type Project = {
  id: string;
  title: string;
  ageGroup: AgeGroup;
  tone: Tone;
  outputMode: OutputMode;
  status: string;
  cleanedText: string | null;
  conceptSummary: string | null;
  generations: Generation[];
  createdAt: string;
  updatedAt: string;
};

export default function ProjectDetailPage() {
  const routeParams = useParams<{ id?: string | string[] }>();
  const projectId = Array.isArray(routeParams?.id) ? routeParams.id[0] : routeParams?.id;
  const [project, setProject] = useState<Project | null>(null);
  const [title, setTitle] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!projectId) return;
    let canceled = false;
    fetch(`/api/projects/${projectId}`)
      .then((r) => r.json())
      .then((json) => {
        if (canceled) return;
        const p = json.project as Project;
        setProject(p);
        setTitle(p.title);
      })
      .catch(() => {
        if (!canceled) setError("Could not load project.");
      });
    return () => {
      canceled = true;
    };
  }, [projectId]);

  const nextHref = useMemo(() => {
    if (!project) return `/projects/${projectId}/extraction`;
    if (project.status === "waiting_for_extraction_review") {
      return `/projects/${projectId}/extraction`;
    }
    if (project.status === "waiting_for_concept_review") {
      return `/projects/${projectId}/concept`;
    }
    if (project.status === "generating") return `/projects/${projectId}/progress`;
    if (project.status === "ready") return `/projects/${projectId}/preview`;
    return `/projects/${projectId}/extraction`;
  }, [project, projectId]);

  return (
    <AppShell>
      <div className="pt-8 pb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-[family-name:var(--font-display)] tracking-tight">
            Project
          </h1>
          <p className="mt-2 text-sm opacity-75">
            Status: {project?.status ?? "…"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <LinkButton href={nextHref} size="sm">
            Continue <ArrowRight className="h-4 w-4" />
          </LinkButton>
          <LinkButton href={`/projects/${projectId}/preview`} variant="secondary" size="sm">
            Preview
          </LinkButton>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3 rounded-[28px] border border-[var(--border)] bg-[var(--card)] p-6">
          <div className="font-semibold">Title</div>
          <div className="mt-3 flex gap-2">
            <input
              className="h-11 flex-1 rounded-2xl border border-[var(--border)] bg-white/70 px-4 text-sm outline-none focus:ring-2 focus:ring-[var(--foreground)]/20 dark:bg-white/5"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Button
              variant="secondary"
              disabled={!project || pending || !title.trim()}
              onClick={async () => {
                if (!project) return;
                setError(null);
                setPending(true);
                const res = await fetch(`/api/projects/${projectId}`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ title }),
                }).catch(() => null);
                setPending(false);
                if (!res || !res.ok) {
                  setError("Could not save title.");
                  return;
                }
                setProject({ ...project, title });
              }}
            >
              {pending ? "Saving…" : "Save"}
            </Button>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              ["Age", project?.ageGroup ?? "…"],
              ["Tone", project?.tone ?? "…"],
              ["Mode", project?.outputMode ?? "…"],
            ].map(([k, v]) => (
              <div
                key={k}
                className="rounded-2xl border border-[var(--border)] bg-white/60 p-4 text-sm dark:bg-white/5"
              >
                <div className="text-xs opacity-70">{k}</div>
                <div className="mt-1 font-semibold">{v}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 rounded-[28px] border border-[var(--border)] bg-[var(--card)] p-6">
          <div className="font-semibold">Project actions</div>
          <div className="mt-4 grid gap-3">
            <Button
              variant="secondary"
              disabled={!project}
              onClick={async () => {
                if (!project) return;
                await navigator.clipboard.writeText(window.location.href).catch(() => null);
              }}
            >
              <Copy className="h-4 w-4" />
              Copy link
            </Button>
            <Button
              variant="secondary"
              disabled={!project}
              onClick={async () => {
                if (!project) return;
                const confirm = window.confirm("Delete this project? This cannot be undone.");
                if (!confirm) return;
                setPending(true);
                const res = await fetch(`/api/projects/${projectId}`, {
                  method: "DELETE",
                }).catch(() => null);
                setPending(false);
                if (!res || !res.ok) {
                  setError("Could not delete project.");
                  return;
                }
                window.location.href = "/dashboard";
              }}
            >
              <Trash2 className="h-4 w-4" />
              Delete project
            </Button>
          </div>

          {error ? (
            <div className="mt-4 rounded-2xl border border-[var(--border)] bg-white/60 px-4 py-3 text-sm dark:bg-white/5">
              {error}
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-6 rounded-[28px] border border-[var(--border)] bg-[var(--card)] p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="font-semibold">Generations</div>
          <LinkButton href={`/projects/${projectId}/progress`} variant="ghost" size="sm">
            Re-run generation
          </LinkButton>
        </div>
        {project?.generations?.length ? (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {project.generations.map((g) => (
              <div
                key={g.id}
                className="rounded-2xl border border-[var(--border)] bg-white/60 p-4 text-sm dark:bg-white/5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="font-semibold">{g.generationType}</div>
                  <div className="text-xs opacity-70">
                    {new Date(g.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="mt-2 text-xs opacity-70">
                  Moderation: {g.moderationStatus} · Render: {g.renderStatus}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-2xl border border-[var(--border)] bg-white/60 px-4 py-3 text-sm opacity-75 dark:bg-white/5">
            No generations yet.
          </div>
        )}
      </div>
    </AppShell>
  );
}
