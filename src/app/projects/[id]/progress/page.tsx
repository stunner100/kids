"use client";

import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";

import { AppShell } from "@/components/AppShell";
import { Stepper } from "@/components/Stepper";
import { Button, LinkButton } from "@/components/ui/Button";
import type { AgeGroup, OutputMode, Tone } from "@/shared/types";

type Project = {
  id: string;
  title: string;
  ageGroup: AgeGroup;
  tone: Tone;
  outputMode: OutputMode;
  status: string;
};

const steps = [
  "Moderate input",
  "Simplify concept",
  "Plan outputs",
  "Generate drafts",
  "Moderate output",
  "Render (best effort)",
];

export default function ProgressPage() {
  const params = useParams<{ id: string }>();
  const projectId = params?.id;
  const [project, setProject] = useState<Project | null>(null);
  const [current, setCurrent] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const canStart = useMemo(() => !!project && !done, [project, done]);

  useEffect(() => {
    if (!projectId) return;
    let canceled = false;
    fetch(`/api/projects/${projectId}`)
      .then((r) => r.json())
      .then((json) => {
        if (canceled) return;
        setProject(json.project as Project);
      })
      .catch(() => {
        if (!canceled) setError("Could not load project.");
      });
    return () => {
      canceled = true;
    };
  }, [projectId]);

  useEffect(() => {
    if (!project) return;
    if (done) return;

    const p = project;
    let canceled = false;
    async function run() {
      setError(null);
      for (let i = 0; i < steps.length; i++) {
        if (canceled) return;
        setCurrent(i);
        await new Promise((r) => setTimeout(r, 450));
      }

      const res = await fetch(`/api/projects/${projectId}/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ageGroup: p.ageGroup,
          tone: p.tone,
          outputMode: p.outputMode,
        }),
      }).catch(() => null);

      if (!res || !res.ok) {
        setError("Generation failed, but drafts may still be available.");
        setDone(true);
        return;
      }

      setDone(true);
      window.location.href = `/projects/${projectId}/preview`;
    }

    void run();
    return () => {
      canceled = true;
    };
  }, [project, done, projectId]);

  return (
    <AppShell>
      <div className="pt-8 pb-6 flex flex-col gap-3">
        <Stepper steps={["Extraction", "Concept", "Generate", "Preview"]} current={2} />
        <h1 className="text-3xl font-[family-name:var(--font-display)] tracking-tight">
          Generating…
        </h1>
        <p className="text-sm opacity-75 max-w-2xl">
          You can leave this page open. If rendering fails, you still get lyrics,
          scripts, and a storyboard.
        </p>
      </div>

      <div className="rounded-[28px] border border-[var(--border)] bg-[var(--card)] p-6">
        <div className="grid gap-2">
          {steps.map((s, i) => {
            const active = i === current && canStart;
            const complete = i < current || done;
            return (
              <div
                key={s}
                className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-white/60 px-4 py-3 text-sm dark:bg-white/5"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      complete
                        ? "bg-[var(--accent2)]"
                        : active
                          ? "bg-[var(--accent)]"
                          : "bg-black/15 dark:bg-white/20"
                    }`}
                  />
                  <span>{s}</span>
                </div>
                {active ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              </div>
            );
          })}
        </div>

        {error ? (
          <div className="mt-4 rounded-2xl border border-[var(--border)] bg-white/60 px-4 py-3 text-sm dark:bg-white/5">
            {error}
          </div>
        ) : null}

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <LinkButton href={`/projects/${projectId}/preview`} variant="secondary">
            Go to preview
          </LinkButton>
          <Button
            variant="ghost"
            onClick={() => {
              window.location.href = `/projects/${projectId}/concept`;
            }}
          >
            Back
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
