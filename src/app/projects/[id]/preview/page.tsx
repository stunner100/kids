"use client";

import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Download, Film, Music, RefreshCcw } from "lucide-react";

import { AppShell } from "@/components/AppShell";
import { Stepper } from "@/components/Stepper";
import { Button, LinkButton } from "@/components/ui/Button";
import type { AgeGroup, OutputMode, Tone } from "@/shared/types";

type Generation = {
  id: string;
  generationType: "song" | "animation";
  lyricsText: string | null;
  scriptText: string | null;
  storyboardJson: string | null;
  audioUrl: string | null;
  videoUrl: string | null;
  renderStatus: string;
  moderationStatus: string;
  createdAt: string;
};

type Project = {
  id: string;
  title: string;
  ageGroup: AgeGroup;
  tone: Tone;
  outputMode: OutputMode;
  status: string;
  generations: Generation[];
};

function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function downloadUrl(filename: string, url: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
}

export default function PreviewPage() {
  const routeParams = useParams<{ id?: string | string[] }>();
  const projectId = Array.isArray(routeParams?.id) ? routeParams.id[0] : routeParams?.id;
  const [project, setProject] = useState<Project | null>(null);
  const [tab, setTab] = useState<"song" | "animation">("song");
  const [error, setError] = useState<string | null>(null);
  const [regenPending, setRegenPending] = useState(false);

  useEffect(() => {
    if (!projectId) return;
    let canceled = false;
    fetch(`/api/projects/${projectId}`)
      .then((r) => r.json())
      .then((json) => {
        if (canceled) return;
        const p = json.project as Project;
        setProject(p);
        if (p.outputMode === "animation") setTab("animation");
      })
      .catch(() => {
        if (!canceled) setError("Could not load project.");
      });
    return () => {
      canceled = true;
    };
  }, [projectId]);

  const song = useMemo(
    () => project?.generations.find((g) => g.generationType === "song") ?? null,
    [project],
  );
  const animation = useMemo(
    () =>
      project?.generations.find((g) => g.generationType === "animation") ?? null,
    [project],
  );

  const tabs: Array<["song" | "animation", string]> = useMemo(() => {
    if (!project) return [];
    if (project.outputMode === "song") return [["song", "Song"]];
    if (project.outputMode === "animation") return [["animation", "Animation"]];
    return [
      ["song", "Song"],
      ["animation", "Animation"],
    ];
  }, [project]);

  return (
    <AppShell>
      <div className="pt-8 pb-6 flex flex-col gap-3">
        <Stepper steps={["Extraction", "Concept", "Generate", "Preview"]} current={3} />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-[family-name:var(--font-display)] tracking-tight">
              Preview
            </h1>
            <p className="mt-2 text-sm opacity-75">{project?.title}</p>
          </div>
          <div className="flex items-center gap-2">
            <LinkButton href={`/projects/${projectId}`} variant="secondary" size="sm">
              Project detail
            </LinkButton>
            <Button
              variant="ghost"
              size="sm"
              disabled={regenPending}
              onClick={async () => {
                if (!project) return;
                setRegenPending(true);
                await fetch(`/api/projects/${projectId}/generate`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    ageGroup: project.ageGroup,
                    tone: project.tone,
                    outputMode: project.outputMode,
                  }),
                }).catch(() => null);
                setRegenPending(false);
                window.location.reload();
              }}
            >
              <RefreshCcw className="h-4 w-4" />
              Regenerate
            </Button>
          </div>
        </div>
      </div>

      {error ? (
        <div className="rounded-[28px] border border-[var(--border)] bg-[var(--card)] p-6">
          {error}
        </div>
      ) : null}

      <div className="rounded-[28px] border border-[var(--border)] bg-[var(--card)] p-2">
        <div className="flex gap-2">
          {tabs.map(([key, label]) => (
            <button
              key={key}
              className={`flex-1 rounded-2xl px-4 py-3 text-sm font-medium transition ${
                tab === key
                  ? "bg-[var(--foreground)] text-[var(--background)]"
                  : "bg-transparent hover:bg-black/5 dark:hover:bg-white/10"
              }`}
              onClick={() => setTab(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3 rounded-[28px] border border-[var(--border)] bg-[var(--card)] p-6">
          {tab === "song" ? (
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold">Song</div>
                  <div className="mt-1 text-xs opacity-70">
                    Audio is best-effort in this MVP. Lyrics are always available.
                  </div>
                </div>
                <div className="h-10 w-10 rounded-2xl bg-black/5 dark:bg-white/10 grid place-items-center">
                  <Music className="h-5 w-5" />
                </div>
              </div>

              {song?.lyricsText ? (
                <pre className="mt-5 whitespace-pre-wrap text-sm leading-7 opacity-90">
                  {song.lyricsText}
                </pre>
              ) : (
                <div className="mt-5 rounded-2xl border border-[var(--border)] bg-white/60 px-4 py-3 text-sm opacity-75 dark:bg-white/5">
                  No song yet.
                </div>
              )}
            </div>
          ) : (
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold">Animation storyboard</div>
                  <div className="mt-1 text-xs opacity-70">
                    Simple motion-slide rendering is best-effort. Storyboard is always available.
                  </div>
                </div>
                <div className="h-10 w-10 rounded-2xl bg-black/5 dark:bg-white/10 grid place-items-center">
                  <Film className="h-5 w-5" />
                </div>
              </div>

              {animation?.videoUrl ? (
                <div className="mt-5 rounded-2xl border border-[var(--border)] bg-white/60 p-4 dark:bg-white/5">
                  <video
                    className="w-full rounded-xl"
                    controls
                    playsInline
                    src={animation.videoUrl}
                  />
                </div>
              ) : null}

              {animation?.storyboardJson ? (
                <div className="mt-5 grid gap-3">
                  {(() => {
                    try {
                      const parsed = JSON.parse(animation.storyboardJson) as {
                        scenes: Array<{
                          title: string;
                          narration: string;
                          visualNotes: string;
                          seconds: number;
                        }>;
                      };
                      return parsed.scenes.map((s, idx) => (
                        <div
                          key={`${s.title}-${idx}`}
                          className="rounded-2xl border border-[var(--border)] bg-white/60 p-4 dark:bg-white/5"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="font-semibold text-sm">{s.title}</div>
                            <div className="text-xs opacity-70">{s.seconds}s</div>
                          </div>
                          <div className="mt-2 text-sm opacity-85 whitespace-pre-wrap">
                            {s.narration}
                          </div>
                          <div className="mt-2 text-xs opacity-70">
                            Visual: {s.visualNotes}
                          </div>
                        </div>
                      ));
                    } catch {
                      return (
                        <pre className="whitespace-pre-wrap text-sm opacity-85">
                          {animation.storyboardJson}
                        </pre>
                      );
                    }
                  })()}
                </div>
              ) : (
                <div className="mt-5 rounded-2xl border border-[var(--border)] bg-white/60 px-4 py-3 text-sm opacity-75 dark:bg-white/5">
                  No storyboard yet.
                </div>
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-2 rounded-[28px] border border-[var(--border)] bg-[var(--card)] p-6">
          <div className="font-semibold">Downloads</div>
          <div className="mt-2 text-sm opacity-75">
            Download what’s available. Media render may not be present in this MVP.
          </div>

          <div className="mt-5 grid gap-3">
            <Button
              variant="secondary"
              disabled={!song?.lyricsText}
              onClick={() => {
                if (!song?.lyricsText) return;
                downloadText(`${project?.title ?? "song"}-lyrics.txt`, song.lyricsText);
              }}
            >
              <Download className="h-4 w-4" />
              Download lyrics
            </Button>

            <Button
              variant="secondary"
              disabled={!animation?.storyboardJson}
              onClick={() => {
                if (!animation?.storyboardJson) return;
                downloadText(
                  `${project?.title ?? "animation"}-storyboard.json`,
                  animation.storyboardJson,
                );
              }}
            >
              <Download className="h-4 w-4" />
              Download storyboard
            </Button>

            <Button
              variant="secondary"
              disabled={!animation?.videoUrl}
              onClick={() => {
                if (!animation?.videoUrl) return;
                downloadUrl(`${project?.title ?? "animation"}-video.mp4`, animation.videoUrl);
              }}
            >
              <Download className="h-4 w-4" />
              Download video
            </Button>

            <LinkButton href={`/projects/${projectId}/concept`} variant="ghost">
              Back to concept
            </LinkButton>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
