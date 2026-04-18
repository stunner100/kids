import OpenAI from "openai";

import type { Concept } from "@/server/pipeline/concept";
import type { AgeGroup, Tone } from "@/shared/types";

export type SongDraft = {
  title: string;
  lyrics: string;
  audioUrl: string | null;
};

function mockSong(concept: Concept, ageGroup: AgeGroup, tone: Tone): SongDraft {
  const hook =
    ageGroup === "4-6"
      ? "La-la, learn with me!"
      : ageGroup === "7-9"
        ? "Sing it, say it, remember it!"
        : "Sing it, think it, understand it!";

  const chorus = [
    `CHORUS: ${hook}`,
    `${concept.title}! ${concept.title}!`,
    `${concept.teachingPoints[0] ?? "We learn one thing"}, then we do it again!`,
    `${tone === "classroom" ? "Hands up, ready?" : "Clap-clap, ready?"}`,
  ].join("\n");

  const verses = concept.teachingPoints
    .slice(0, 3)
    .map((p, i) => {
      const line1 =
        ageGroup === "4-6"
          ? `Verse ${i + 1}: ${p}.`
          : `Verse ${i + 1}: Here’s the idea — ${p}.`;
      const line2 =
        ageGroup === "10-12"
          ? "Now connect it to the rule, and you will see why it works."
          : "Try a tiny example, and you will see it makes sense.";
      return [line1, line2].join("\n");
    })
    .join("\n\n");

  const lyrics = [chorus, "", verses, "", chorus].join("\n");
  return { title: `${concept.title} (Song)`, lyrics, audioUrl: null };
}

export async function generateSong({
  concept,
  ageGroup,
  tone,
}: {
  concept: Concept;
  ageGroup: AgeGroup;
  tone: Tone;
}): Promise<SongDraft> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return mockSong(concept, ageGroup, tone);

  const client = new OpenAI({ apiKey: key });
  const prompt = [
    "You create kid-safe educational songs.",
    `Age band: ${ageGroup}. Tone: ${tone}.`,
    "Rules: short lines, simple words, factually aligned, no scary imagery, no violence, no persuasion.",
    "Output plain text with a TITLE line, then LYRICS. Mark chorus with 'CHORUS:'.",
    "Concept:",
    JSON.stringify(concept),
  ].join("\n");

  const res = await client.chat.completions.create({
    model: "gpt-4.1-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.6,
  });
  const text = res.choices[0]?.message?.content ?? "";
  const firstLine = text.split("\n").find((l) => l.trim()) ?? "";
  const title = firstLine.replace(/^title:\s*/i, "").trim() || `${concept.title} (Song)`;
  const lyrics = text.includes("\n") ? text : mockSong(concept, ageGroup, tone).lyrics;
  return { title, lyrics, audioUrl: null };
}
