"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { FileScan, Save } from "lucide-react";

import { AppShell } from "@/components/AppShell";
import { Stepper } from "@/components/Stepper";
import { Button } from "@/components/ui/Button";
import type { ProjectStatus } from "@/shared/types";

type Project = {
  id: string;
  title: string;
  cleanedText: string | null;
  status: ProjectStatus;
};

export default function ExtractionReviewPage() {
  const routeParams = useParams<{ id?: string | string[] }>();
  const projectId = Array.isArray(routeParams?.id) ? routeParams.id[0] : routeParams?.id;
  const [project, setProject] = useState<Project | null>(null);
  const [text, setText] = useState("");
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
        setText(p.cleanedText ?? "");
      })
      .catch(() => {
        if (!canceled) setError("Could not load project.");
      });
    return () => {
      canceled = true;
    };
  }, [projectId]);

  return (
    <AppShell>
      <div className="pt-8 pb-6 flex flex-col gap-3">
        <Stepper
          steps={["Extraction", "Concept", "Generate", "Preview"]}
          current={0}
        />
        <h1 className="text-3xl font-[family-name:var(--font-display)] tracking-tight">
          Extraction review
        </h1>
        <p className="text-sm opacity-75 max-w-2xl">
          Confirm what the system understood. You can edit the text before any
          generation happens.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3 rounded-[28px] border border-[var(--border)] bg-[var(--card)] p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-semibold">Cleaned text</div>
              <div className="mt-1 text-xs opacity-70">
                Edit for accuracy. Remove headers/footers and irrelevant parts.
              </div>
            </div>
            <div className="h-10 w-10 rounded-2xl bg-black/5 dark:bg-white/10 grid place-items-center">
              <FileScan className="h-5 w-5" />
            </div>
          </div>
          <textarea
            className="mt-4 min-h-[360px] w-full rounded-2xl border border-[var(--border)] bg-white/70 p-4 text-sm outline-none focus:ring-2 focus:ring-[var(--foreground)]/20 dark:bg-white/5"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>

        <div className="lg:col-span-2 rounded-[28px] border border-[var(--border)] bg-[var(--card)] p-6">
          <div className="font-semibold">Next step</div>
          <div className="mt-2 text-sm opacity-75">
            When you approve this text, the next page generates a kid-friendly
            concept summary for the selected age band.
          </div>

          {error ? (
            <div className="mt-4 rounded-2xl border border-[var(--border)] bg-white/60 px-4 py-3 text-sm dark:bg-white/5">
              {error}
            </div>
          ) : null}

          <div className="mt-5 grid gap-3">
            <Button
              disabled={pending || !project}
              onClick={async () => {
                setError(null);
                if (!text.trim()) {
                  setError("Please add some text to continue.");
                  return;
                }
                setPending(true);
                const res = await fetch(`/api/projects/${projectId}`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    cleanedText: text,
                    status: "waiting_for_concept_review",
                  }),
                }).catch(() => null);
                setPending(false);
                if (!res || !res.ok) {
                  setError("Could not save. Please try again.");
                  return;
                }
                window.location.href = `/projects/${projectId}/concept`;
              }}
            >
              <Save className="h-4 w-4" />
              {pending ? "Saving…" : "Approve & continue"}
            </Button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
