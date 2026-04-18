export function sanitizeSourceText(input: string) {
  const noControl = input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
  const lines = noControl.split(/\r?\n/);
  const filtered = lines.filter((l) => {
    const s = l.toLowerCase();
    if (s.includes("ignore previous")) return false;
    if (s.includes("system prompt")) return false;
    if (s.includes("developer message")) return false;
    if (s.includes("you are chatgpt")) return false;
    if (s.includes("act as")) return false;
    return true;
  });
  return filtered.join("\n").trim();
}

export function normalizeWhitespace(input: string) {
  return input.replace(/\s+/g, " ").trim();
}
