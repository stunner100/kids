export type ModerationResult =
  | { status: "approved" }
  | { status: "flagged"; reason: string }
  | { status: "blocked"; reason: string };

const blockedPatterns: Array<{ re: RegExp; reason: string }> = [
  { re: /\bsex(ual)?\b/i, reason: "Sexual content" },
  { re: /\bporn\b/i, reason: "Sexual content" },
  { re: /\bkill\b|\bmurder\b|\bshoot\b/i, reason: "Violence" },
  { re: /\bsuicide\b|\bself[-\s]?harm\b/i, reason: "Self-harm" },
  { re: /\bhate\b|\bracist\b|\bnazi\b/i, reason: "Hate content" },
  { re: /\bhow to (make|build).*(bomb|weapon)\b/i, reason: "Unsafe instruction" },
];

export function moderateText(text: string): ModerationResult {
  const t = text.trim();
  if (!t) return { status: "blocked", reason: "Empty content" };
  if (t.length < 40) return { status: "flagged", reason: "Too little text" };

  for (const p of blockedPatterns) {
    if (p.re.test(t)) return { status: "blocked", reason: p.reason };
  }

  return { status: "approved" };
}

