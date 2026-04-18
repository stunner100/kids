import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/server/db";
import { generateConcept } from "@/server/pipeline/concept";
import { moderateText } from "@/server/pipeline/moderate";
import { requireUserId } from "@/server/requireUser";
import { ageGroups, tones } from "@/shared/types";

const bodySchema = z.object({
  ageGroup: z.enum(ageGroups),
  tone: z.enum(tones),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const userId = await requireUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const project = await prisma.project.findFirst({ where: { id, userId } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const json = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const cleanedText = project.cleanedText?.trim() ?? "";
  const concept = await generateConcept({
    cleanedText,
    ageGroup: parsed.data.ageGroup,
    tone: parsed.data.tone,
  });

  const moderation = moderateText(`${concept.title}\n${concept.explanation}\n${concept.teachingPoints.join("\n")}`);
  const status = moderation.status === "blocked" ? "flagged" : "waiting_for_concept_review";

  await prisma.project.update({
    where: { id },
    data: {
      ageGroup: parsed.data.ageGroup,
      tone: parsed.data.tone,
      conceptSummary: JSON.stringify(concept),
      status,
    },
  });

  return NextResponse.json({ concept, moderation, status });
}
