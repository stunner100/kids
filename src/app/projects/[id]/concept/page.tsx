"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Brain, RefreshCcw } from "lucide-react";

import { AppShell } from "@/components/AppShell";
import { Stepper } from "@/components/Stepper";
import { Button } from "@/components/ui/Button";
import {
  ageGroups,
  tones,
  type AgeGroup,
  type Tone,
} from "@/shared/types";

type Concept = {
  title: string;
  explanation: string;
  teachingPoints: string[];
};

type Project = {
  id: string;
  title: string;
  ageGroup: AgeGroup;
  tone: Tone;
  outputMode: "song" | "animation" | "both";
  status: string;
  conceptSummary: string | null;
};

export default function ConceptReviewPage() {
  const routeParams = useParams<{ id?: string | string[] }>();
  const projectId = Array.isArray(routeParams?.id) ? routeParams.id[0] : routeParams?.id;
  const [project, setProject] = useState<Project | null>(null);
  const [concept, setConcept] = useState<Concept | null>(null);
  const [ageGroup, setAgeGroup] = useState<AgeGroup>("7-9");
  const [tone, setTone] = useState<Tone>("playful");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canGenerate = useMemo(() => !!project, [project]);

  useEffect(() => {
    if (!projectId) return;
    let canceled = false;
    fetch(`/api/projects/${projectId}`)
      .then((r) => r.json())
      .then((json) => {
        if (canceled) return;
        const p = json.project as Project;
        setProject(p);
        setAgeGroup(p.ageGroup);
        setTone(p.tone);
        if (p.conceptSummary) {
          try {
            setConcept(JSON.parse(p.conceptSummary) as Concept);
          } catch {
            setConcept(null);
          }
        }
      })
      .catch(() => {
        if (!canceled) setError("Could not load project.");
      });
    return () => {
      canceled = true;
    };
  }, [projectId]);

  const runConcept = useCallback(async () => {
    if (!projectId) return;
    setError(null);
    setPending(true);
    const res = await fetch(`/api/projects/${projectId}/concept`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ageGroup, tone }),
    }).catch(() => null);
    setPending(false);

    if (!res || !res.ok) {
      setError("Could not generate concept. Please try again.");
      return;
    }

    const json = (await res.json().catch(() => null)) as
      | { concept: Concept; status: string; moderation?: { status: string } }
      | null;
    if (!json?.concept) {
      setError("Could not generate concept. Please try again.");
      return;
    }
    if (json.moderation?.status === "blocked") {
      setError("This content was blocked for safety. Please revise your input.");
      return;
    }
    setConcept(json.concept);
  }, [ageGroup, projectId, tone]);

  useEffect(() => {
    if (!project) return;
    if (concept) return;
    const id = window.setTimeout(() => {
      void runConcept();
    }, 0);
    return () => window.clearTimeout(id);
  }, [concept, project, runConcept]);

  return (
    <AppShell>
      <div className="pt-8 pb-6 flex flex-col gap-3">
        <Stepper steps={["Extraction", "Concept", "Generate", "Preview"]} current={1} />
        <h1 className="text-3xl font-[family-name:var(--font-display)] tracking-tight">
          Concept review
        </h1>
        <p className="text-sm opacity-75 max-w-2xl">
          This is the kid-friendly summary the system will use for the song and
          animation. Regenerate if you want a different tone or age level.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3 rounded-[28px] border border-[var(--border)] bg-[var(--card)] p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-semibold">Kid-friendly explanation</div>
              <div className="mt-1 text-xs opacity-70">
                Education first: accurate, clear, and age-appropriate.
              </div>
            </div>
            <div className="h-10 w-10 rounded-2xl bg-black/5 dark:bg-white/10 grid place-items-center">
              <Brain className="h-5 w-5" />
            </div>
          </div>

          {concept ? (
            <div className="mt-5">
              <div className="text-xl font-[family-name:var(--font-display)] tracking-tight">
                {concept.title}
              </div>
              <div className="mt-3 text-sm leading-7 opacity-85 whitespace-pre-wrap">
                {concept.explanation}
              </div>
              <div className="mt-5">
                <div className="text-sm font-semibold">Teaching points</div>
                <ul className="mt-2 list-disc pl-5 text-sm opacity-85">
                  {concept.teachingPoints.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-[var(--border)] bg-white/60 px-4 py-3 text-sm opacity-75 dark:bg-white/5">
              {pending ? "Generating…" : "No concept yet."}
            </div>
          )}
        </div>

        <div className="lg:col-span-2 rounded-[28px] border border-[var(--border)] bg-[var(--card)] p-6">
          <div className="font-semibold">Settings</div>
          <div className="mt-4 grid gap-3">
            <label className="grid gap-1">
              <span className="text-xs opacity-75">Age band</span>
              <select
                className="h-11 rounded-2xl border border-[var(--border)] bg-white/70 px-4 text-sm outline-none dark:bg-white/5"
                value={ageGroup}
                onChange={(e) => setAgeGroup(e.target.value as AgeGroup)}
              >
                {ageGroups.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1">
              <span className="text-xs opacity-75">Tone</span>
              <select
                className="h-11 rounded-2xl border border-[var(--border)] bg-white/70 px-4 text-sm outline-none dark:bg-white/5"
                value={tone}
                onChange={(e) => setTone(e.target.value as Tone)}
              >
                {tones.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>

            {error ? (
              <div className="rounded-2xl border border-[var(--border)] bg-white/60 px-4 py-3 text-sm dark:bg-white/5">
                {error}
              </div>
            ) : null}

            <Button
              variant="secondary"
              disabled={!canGenerate || pending}
              onClick={() => runConcept()}
            >
              <RefreshCcw className="h-4 w-4" />
              {pending ? "Regenerating…" : "Regenerate concept"}
            </Button>

            <Button
              disabled={!concept || pending}
              onClick={async () => {
                if (!project) return;
                await fetch(`/api/projects/${projectId}`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    ageGroup,
                    tone,
                    status: "generating",
                  }),
                }).catch(() => null);
                window.location.href = `/projects/${projectId}/progress`;
              }}
            >
              Continue to generate
            </Button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
