import { getServerSession } from "next-auth";

import { authOptions } from "@/server/auth";

export async function requireUserId() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) return null;
  return userId;
}

