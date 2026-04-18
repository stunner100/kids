import { BookOpen, Film, Music, ShieldCheck } from "lucide-react";

import { AppShell } from "@/components/AppShell";
import { LinkButton } from "@/components/ui/Button";

export default function Home() {
  return (
    <AppShell>
      <section className="pt-10 pb-10">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-4 py-2 text-xs tracking-wide uppercase">
              <ShieldCheck className="h-4 w-4" />
              Kid-safe. Review-first. Classroom-clear.
            </p>
            <h1 className="mt-5 text-4xl leading-[1.05] tracking-tight font-[family-name:var(--font-display)] lg:text-6xl">
              Turn lessons into songs and simple animations kids remember.
            </h1>
            <p className="mt-5 text-base leading-7 opacity-80 max-w-xl">
              Upload a worksheet, paste text, or type a topic. Pick an age band
              (4–6, 7–9, 10–12) and generate a kid-friendly explanation, an
              educational song, and a slide-style storyboard animation.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <LinkButton href="/signup" size="lg">
                Create free account
              </LinkButton>
              <LinkButton href="/login" size="lg" variant="secondary">
                Login
              </LinkButton>
            </div>
          </div>

          <div className="rounded-[28px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-[0_24px_70px_rgba(10,24,48,0.10)]">
            <div className="grid gap-4">
              <div className="flex items-start gap-4">
                <div className="h-11 w-11 shrink-0 rounded-2xl bg-[var(--accent)]/15 grid place-items-center">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-semibold">Upload or type</div>
                  <div className="text-sm opacity-75">
                    PDF, DOCX, TXT, images, pasted text, or a topic-only quick
                    create.
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="h-11 w-11 shrink-0 rounded-2xl bg-[var(--accent2)]/15 grid place-items-center">
                  <Music className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-semibold">Generate a song</div>
                  <div className="text-sm opacity-75">
                    Chorus + verses built from learning points, in your chosen
                    tone.
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="h-11 w-11 shrink-0 rounded-2xl bg-[var(--foreground)]/10 grid place-items-center">
                  <Film className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-semibold">Get a storyboard animation</div>
                  <div className="text-sm opacity-75">
                    Scene-by-scene narration + visuals notes. Video render is
                    best-effort.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-14">
        <div className="rounded-[28px] border border-[var(--border)] bg-[var(--card)] p-6 lg:p-8">
          <h2 className="text-2xl font-[family-name:var(--font-display)] tracking-tight">
            How it works
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-4">
            {[
              ["Upload", "Drop a file or paste text."],
              ["Review", "Confirm extracted text and focus."],
              ["Generate", "Song, animation, or both."],
              ["Preview", "Download what’s ready."],
            ].map(([title, desc]) => (
              <div
                key={title}
                className="rounded-2xl border border-[var(--border)] bg-white/60 p-4 dark:bg-white/5"
              >
                <div className="text-sm font-semibold">{title}</div>
                <div className="mt-1 text-sm opacity-75">{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </AppShell>
  );
}
