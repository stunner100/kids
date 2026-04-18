import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/server/db";
import { extractFromUpload } from "@/server/pipeline/extract";
import { moderateText } from "@/server/pipeline/moderate";
import { normalizeWhitespace, sanitizeSourceText } from "@/server/pipeline/sanitize";
import { saveUpload } from "@/server/pipeline/storage";
import { requireUserId } from "@/server/requireUser";
import { ageGroups, outputModes, tones } from "@/shared/types";

const formSchema = z.object({
  ageGroup: z.enum(ageGroups),
  tone: z.enum(tones),
  outputMode: z.enum(outputModes),
  sourceText: z.string().optional(),
  topic: z.string().optional(),
});

function titleFromText(text: string) {
  const t = normalizeWhitespace(text);
  const first = t.split(/[.?!]/)[0] ?? t;
  const title = first.split(" ").slice(0, 8).join(" ").trim();
  return title || "Untitled project";
}

export async function POST(req: Request) {
  const userId = await requireUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await req.formData().catch(() => null);
  if (!formData) return NextResponse.json({ error: "Invalid form" }, { status: 400 });

  const file = formData.get("file");
  const payload = {
    ageGroup: formData.get("ageGroup"),
    tone: formData.get("tone"),
    outputMode: formData.get("outputMode"),
    sourceText: formData.get("sourceText"),
    topic: formData.get("topic"),
  };

  const parsed = formSchema.safeParse({
    ageGroup: payload.ageGroup,
    tone: payload.tone,
    outputMode: payload.outputMode,
    sourceText:
      typeof payload.sourceText === "string" && payload.sourceText.trim()
        ? payload.sourceText
        : undefined,
    topic:
      typeof payload.topic === "string" && payload.topic.trim() ? payload.topic : undefined,
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  let sourceType = "topic";
  let sourceFileUrl: string | null = null;
  let rawText = "";
  let cleanedText = "";
  let warnings: string[] = [];

  if (file instanceof File && file.size > 0) {
    sourceType = "upload";
    const saved = await saveUpload(file);
    sourceFileUrl = saved.url;
    const extracted = await extractFromUpload(file);
    rawText = extracted.rawText;
    cleanedText = extracted.cleanedText;
    warnings = extracted.warnings;
  } else if (parsed.data.sourceText) {
    sourceType = "paste";
    rawText = parsed.data.sourceText;
    cleanedText = normalizeWhitespace(sanitizeSourceText(rawText));
  } else if (parsed.data.topic) {
    sourceType = "topic";
    rawText = parsed.data.topic;
    cleanedText = normalizeWhitespace(sanitizeSourceText(rawText));
  } else {
    return NextResponse.json({ error: "No content provided" }, { status: 400 });
  }

  const moderation = moderateText(cleanedText);
  const status =
    moderation.status === "blocked"
      ? "flagged"
      : "waiting_for_extraction_review";

  const project = await prisma.project.create({
    data: {
      userId,
      title: titleFromText(parsed.data.topic ?? cleanedText),
      sourceType,
      sourceFileUrl: sourceFileUrl ?? undefined,
      rawText,
      cleanedText,
      ageGroup: parsed.data.ageGroup,
      tone: parsed.data.tone,
      outputMode: parsed.data.outputMode,
      status,
    },
    select: { id: true, status: true },
  });

  return NextResponse.json({ project, warnings, moderation }, { status: 201 });
}

