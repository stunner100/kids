import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/server/db";
import { generateAnimation } from "@/server/pipeline/animation";
import type { Concept } from "@/server/pipeline/concept";
import { generateConcept } from "@/server/pipeline/concept";
import { moderateText } from "@/server/pipeline/moderate";
import { generateSong } from "@/server/pipeline/song";
import { requireUserId } from "@/server/requireUser";
import { ageGroups, outputModes, tones } from "@/shared/types";

const bodySchema = z.object({
  ageGroup: z.enum(ageGroups),
  tone: z.enum(tones),
  outputMode: z.enum(outputModes),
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
  if (!cleanedText) return NextResponse.json({ error: "No text to generate from" }, { status: 400 });

  await prisma.project.update({
    where: { id },
    data: {
      status: "generating",
      ageGroup: parsed.data.ageGroup,
      tone: parsed.data.tone,
      outputMode: parsed.data.outputMode,
    },
  });

  let concept: Concept | null = null;
  if (project.conceptSummary) {
    try {
      concept = JSON.parse(project.conceptSummary) as Concept;
    } catch {
      concept = null;
    }
  }
  if (!concept) {
    concept = await generateConcept({
      cleanedText,
      ageGroup: parsed.data.ageGroup,
      tone: parsed.data.tone,
    });
    await prisma.project.update({
      where: { id },
      data: { conceptSummary: JSON.stringify(concept) },
    });
  }

  const created: Array<{ id: string; generationType: string; moderationStatus: string }> = [];

  const wantSong = parsed.data.outputMode === "song" || parsed.data.outputMode === "both";
  const wantAnimation =
    parsed.data.outputMode === "animation" || parsed.data.outputMode === "both";

  if (wantSong) {
    const song = await generateSong({
      concept,
      ageGroup: parsed.data.ageGroup,
      tone: parsed.data.tone,
    });
    const mod = moderateText(song.lyrics);
    const moderationStatus = mod.status === "blocked" ? "blocked" : mod.status;
    const gen = await prisma.generation.create({
      data: {
        projectId: id,
        generationType: "song",
        lyricsText: song.lyrics,
        audioUrl: song.audioUrl ?? undefined,
        renderStatus: song.audioUrl ? "succeeded" : "failed",
        moderationStatus,
      },
      select: { id: true, generationType: true, moderationStatus: true },
    });
    created.push(gen);
  }

  if (wantAnimation) {
    const anim = await generateAnimation({
      concept,
      ageGroup: parsed.data.ageGroup,
      tone: parsed.data.tone,
    });
    const mod = moderateText(`${anim.narrationScript}\n${JSON.stringify(anim.storyboard)}`);
    const moderationStatus = mod.status === "blocked" ? "blocked" : mod.status;
    const gen = await prisma.generation.create({
      data: {
        projectId: id,
        generationType: "animation",
        scriptText: anim.narrationScript,
        storyboardJson: JSON.stringify(anim.storyboard),
        videoUrl: anim.videoUrl ?? undefined,
        renderStatus: anim.videoUrl ? "succeeded" : "failed",
        moderationStatus,
      },
      select: { id: true, generationType: true, moderationStatus: true },
    });
    created.push(gen);
  }

  const anyBlocked = created.some((g) => g.moderationStatus === "blocked");
  const status = anyBlocked ? "flagged" : "ready";
  await prisma.project.update({ where: { id }, data: { status } });

  return NextResponse.json({ status, generations: created });
}
