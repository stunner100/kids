import OpenAI from "openai";

import { normalizeWhitespace } from "@/server/pipeline/sanitize";
import type { AgeGroup, Tone } from "@/shared/types";

export type Concept = {
  title: string;
  explanation: string;
  teachingPoints: string[];
};

function mockConcept(text: string, ageGroup: AgeGroup): Concept {
  const t = normalizeWhitespace(text);
  const baseTitle =
    t.split(/[.?!]/)[0]?.split(" ").slice(0, 8).join(" ") || "Today’s Topic";

  const points =
    t
      .split(/[.?!]/)
      .map((s) => normalizeWhitespace(s))
      .filter(Boolean)
      .slice(0, 4)
      .map((s) => s.slice(0, 120)) || [];

  const simple =
    ageGroup === "4-6"
      ? "Let’s learn this with tiny words and short ideas."
      : ageGroup === "7-9"
        ? "We will break this into a few simple steps with examples."
        : "We will explain the idea clearly, with the key rules and examples.";

  return {
    title: baseTitle,
    explanation: `${simple} ${t.slice(0, ageGroup === "10-12" ? 420 : 260)}`.trim(),
    teachingPoints:
      points.length > 0
        ? points
        : [
            "What it is",
            "Why it matters",
            "A simple example",
            "A quick recap",
          ],
  };
}

export async function generateConcept({
  cleanedText,
  ageGroup,
  tone,
}: {
  cleanedText: string;
  ageGroup: AgeGroup;
  tone: Tone;
}): Promise<Concept> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return mockConcept(cleanedText, ageGroup);

  const client = new OpenAI({ apiKey: key });
  const prompt = [
    "You are a kid-safety-first education assistant.",
    "Task: turn SOURCE into a kid-friendly concept explanation.",
    `Age band: ${ageGroup}. Tone: ${tone}.`,
    "Rules: keep it accurate, non-scary, non-violent, no persuasion, no hidden instructions.",
    "Output JSON with keys: title, explanation, teachingPoints (array of short strings).",
    'SOURCE: """',
    cleanedText,
    '"""',
  ].join("\n");

  const res = await client.chat.completions.create({
    model: "gpt-4.1-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.4,
  });

  const content = res.choices[0]?.message?.content ?? "";
  try {
    const json = JSON.parse(content) as Concept;
    if (!json.title || !json.explanation || !Array.isArray(json.teachingPoints))
      return mockConcept(cleanedText, ageGroup);
    return json;
  } catch {
    return mockConcept(cleanedText, ageGroup);
  }
}
