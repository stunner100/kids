"use client";

import { useState } from "react";
import { FileText, Sparkles } from "lucide-react";

import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/Button";
import { ageGroups, outputModes, tones, type AgeGroup, type OutputMode, type Tone } from "@/shared/types";

export default function NewProjectPage() {
  const [file, setFile] = useState<File | null>(null);
  const [sourceText, setSourceText] = useState("");
  const [topic, setTopic] = useState("");
  const [ageGroup, setAgeGroup] = useState<AgeGroup>("7-9");
  const [tone, setTone] = useState<Tone>("playful");
  const [outputMode, setOutputMode] = useState<OutputMode>("both");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);

  return (
    <AppShell>
      <div className="pt-8 pb-6">
        <h1 className="text-3xl font-[family-name:var(--font-display)] tracking-tight">
          Create a project
        </h1>
        <p className="mt-2 text-sm opacity-75 max-w-2xl">
          Upload a lesson file, paste text, or type a topic. You’ll review the
          extracted text before generating anything.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3 rounded-[28px] border border-[var(--border)] bg-[var(--card)] p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="font-semibold">Your material</div>
            <div className="text-xs opacity-70">PDF · DOCX · TXT · PNG · JPG</div>
          </div>

          <div className="mt-4 grid gap-3">
            <label className="rounded-2xl border border-dashed border-[var(--border)] bg-white/50 p-4 dark:bg-white/5">
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-2xl bg-black/5 dark:bg-white/10 grid place-items-center">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium">
                    Upload a file (optional)
                  </div>
                  <div className="text-xs opacity-70">
                    If you upload an image, you may need to paste the text.
                  </div>
                  <input
                    className="mt-3 block w-full text-sm"
                    type="file"
                    accept=".pdf,.docx,.txt,.png,.jpg,.jpeg,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,image/png,image/jpeg"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  />
                  {file ? (
                    <div className="mt-2 text-xs opacity-75">
                      Selected: {file.name}
                    </div>
                  ) : null}
                </div>
              </div>
            </label>

            <label className="grid gap-1">
              <span className="text-xs opacity-75">Paste text (optional)</span>
              <textarea
                className="min-h-32 rounded-2xl border border-[var(--border)] bg-white/70 p-4 text-sm outline-none focus:ring-2 focus:ring-[var(--foreground)]/20 dark:bg-white/5"
                value={sourceText}
                onChange={(e) => setSourceText(e.target.value)}
                placeholder="Paste the lesson text here…"
              />
            </label>

            <label className="grid gap-1">
              <span className="text-xs opacity-75">Topic-only quick create</span>
              <input
                className="h-11 rounded-2xl border border-[var(--border)] bg-white/70 px-4 text-sm outline-none focus:ring-2 focus:ring-[var(--foreground)]/20 dark:bg-white/5"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. The water cycle"
              />
            </label>
          </div>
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

            <label className="grid gap-1">
              <span className="text-xs opacity-75">Output</span>
              <select
                className="h-11 rounded-2xl border border-[var(--border)] bg-white/70 px-4 text-sm outline-none dark:bg-white/5"
                value={outputMode}
                onChange={(e) => setOutputMode(e.target.value as OutputMode)}
              >
                {outputModes.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>

            {warnings.length > 0 ? (
              <div className="rounded-2xl border border-[var(--border)] bg-white/60 px-4 py-3 text-sm dark:bg-white/5">
                <div className="font-medium">Heads up</div>
                <ul className="mt-2 list-disc pl-5 opacity-80">
                  {warnings.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {error ? (
              <div className="rounded-2xl border border-[var(--border)] bg-white/60 px-4 py-3 text-sm dark:bg-white/5">
                {error}
              </div>
            ) : null}

            <Button
              disabled={pending}
              onClick={async () => {
                setError(null);
                setWarnings([]);
                if (!file && !sourceText.trim() && !topic.trim()) {
                  setError("Add a file, paste text, or type a topic.");
                  return;
                }
                setPending(true);

                const form = new FormData();
                form.set("ageGroup", ageGroup);
                form.set("tone", tone);
                form.set("outputMode", outputMode);
                if (file) form.set("file", file);
                if (sourceText.trim()) form.set("sourceText", sourceText);
                if (topic.trim()) form.set("topic", topic);

                const res = await fetch("/api/projects", { method: "POST", body: form }).catch(
                  () => null,
                );
                if (!res || !res.ok) {
                  setPending(false);
                  setError("Could not create project. Please try again.");
                  return;
                }
                const json = (await res.json().catch(() => null)) as
                  | { project: { id: string }; warnings?: string[]; moderation?: { status: string; reason?: string } }
                  | null;

                if (!json?.project?.id) {
                  setPending(false);
                  setError("Could not create project. Please try again.");
                  return;
                }

                if (json.warnings?.length) setWarnings(json.warnings);
                if (json.moderation?.status === "blocked") {
                  setPending(false);
                  setError("Content was blocked for safety. Please revise your input.");
                  return;
                }

                window.location.href = `/projects/${json.project.id}/extraction`;
              }}
            >
              <Sparkles className="h-4 w-4" />
              {pending ? "Creating…" : "Continue to review"}
            </Button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

