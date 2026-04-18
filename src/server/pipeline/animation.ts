import OpenAI from "openai";

import type { Concept } from "@/server/pipeline/concept";
import { generateMuleRouterWanVideo } from "@/server/pipeline/mulerouter";
import { generateSeedanceVideo } from "@/server/pipeline/seedance";
import type { AgeGroup, Tone } from "@/shared/types";

export type StoryboardScene = {
  title: string;
  narration: string;
  visualNotes: string;
  seconds: number;
};

export type AnimationDraft = {
  title: string;
  narrationScript: string;
  storyboard: { scenes: StoryboardScene[] };
  videoUrl: string | null;
};

function mockAnimation(concept: Concept, ageGroup: AgeGroup): AnimationDraft {
  const baseSeconds = ageGroup === "4-6" ? 7 : ageGroup === "7-9" ? 9 : 11;
  const scenes: StoryboardScene[] = concept.teachingPoints.slice(0, 5).map((p, i) => ({
    title: `Scene ${i + 1}`,
    narration:
      ageGroup === "4-6"
        ? `${p}. Say it with me!`
        : ageGroup === "7-9"
          ? `${p}. Let’s look at a quick example.`
          : `${p}. Here is the key rule and a simple example.`,
    visualNotes: `Big friendly icon + a few words: "${p.slice(0, 30)}"`,
    seconds: baseSeconds,
  }));

  const narrationScript = scenes.map((s) => s.narration).join("\n\n");
  return {
    title: `${concept.title} (Animation)`,
    narrationScript,
    storyboard: { scenes },
    videoUrl: null,
  };
}

export async function generateAnimation({
  concept,
  ageGroup,
  tone,
}: {
  concept: Concept;
  ageGroup: AgeGroup;
  tone: Tone;
}): Promise<AnimationDraft> {
  const key = process.env.OPENAI_API_KEY;
  let draft: AnimationDraft = mockAnimation(concept, ageGroup);

  if (key) {
    const client = new OpenAI({ apiKey: key });
    const prompt = [
      "You create kid-safe storyboard animations for learning.",
      `Age band: ${ageGroup}. Tone: ${tone}.`,
      "Rules: 4–6 scenes, one idea per scene, simple narration, no scary imagery, no violence.",
      "Output JSON with keys: title, narrationScript, storyboard { scenes: [{title,narration,visualNotes,seconds}] }.",
      "Concept:",
      JSON.stringify(concept),
    ].join("\n");

    const res = await client.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.5,
    });

    const content = res.choices[0]?.message?.content ?? "";
    try {
      const json = JSON.parse(content) as AnimationDraft;
      if (json?.title && json?.storyboard?.scenes?.length) {
        draft = { ...json, videoUrl: null };
      }
    } catch {}
  }

  const scenes = draft.storyboard.scenes
    .slice(0, 6)
    .map((s, idx) => `${idx + 1}. ${s.title} — ${s.visualNotes}. Narration: ${s.narration}`)
    .join("\n");

  const videoPrompt = [
    "Create a short kid-friendly educational animation.",
    "Style: motion-slide explainer, bright friendly colors, simple shapes and icons, gentle camera movement, no scary imagery.",
    `Topic: ${concept.title}`,
    `Age band: ${ageGroup}. Tone: ${tone}.`,
    "Shot list:",
    scenes,
  ].join("\n");

  const muleKey = process.env.MULEROUTER_API_KEY;
  if (muleKey) {
    try {
      const video = await generateMuleRouterWanVideo({
        prompt: videoPrompt,
        durationSeconds: 5,
        size: "1280*720",
        audio: false,
        promptExtend: true,
        shotType: "single",
      });
      return { ...draft, videoUrl: video.videoUrl };
    } catch {
      return draft;
    }
  }

  const openrouterKey = process.env.OPENROUTER_API_KEY;
  if (!openrouterKey) return draft;

  try {
    const video = await generateSeedanceVideo({
      prompt: videoPrompt,
      durationSeconds: 6,
      resolution: "480p",
      aspectRatio: "16:9",
      generateAudio: false,
    });
    return { ...draft, videoUrl: video.videoUrl };
  } catch {
    return draft;
  }
}
