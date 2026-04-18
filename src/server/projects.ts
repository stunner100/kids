import { prisma } from "@/server/db";

export async function getProjectForUser(userId: string, projectId: string) {
  return prisma.project.findFirst({
    where: { id: projectId, userId },
    include: { generations: { orderBy: { createdAt: "desc" }, take: 10 } },
  });
}

