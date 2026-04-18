export const ageGroups = ["4-6", "7-9", "10-12"] as const;
export type AgeGroup = (typeof ageGroups)[number];

export const tones = ["playful", "calm", "energetic", "classroom"] as const;
export type Tone = (typeof tones)[number];

export const outputModes = ["song", "animation", "both"] as const;
export type OutputMode = (typeof outputModes)[number];

export type ProjectStatus =
  | "draft"
  | "waiting_for_extraction_review"
  | "waiting_for_concept_review"
  | "generating"
  | "ready"
  | "failed"
  | "flagged";
