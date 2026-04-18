import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

type TaskInfo = {
  id: string;
  status: "pending" | "processing" | "completed" | "failed";
  created_at?: string;
  updated_at?: string;
  error?: unknown;
};

type CreateTaskResponse = {
  task_info: TaskInfo;
};

type TaskResponse = {
  task_info: TaskInfo;
  videos?: string[];
};

function getBaseUrl() {
  return process.env.MULEROUTER_BASE_URL?.replace(/\/$/, "") ?? "https://api.mulerouter.ai";
}

function getApiKey() {
  return process.env.MULEROUTER_API_KEY ?? "";
}

async function authedFetch(url: string, init?: RequestInit) {
  const key = getApiKey();
  if (!key) throw new Error("MULEROUTER_API_KEY not configured");
  return fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
}

export async function generateMuleRouterWanVideo({
  prompt,
  size = "1280*720",
  durationSeconds = 5,
  audio = false,
  promptExtend = true,
  shotType = "single",
  safetyFilter = true,
  pollIntervalMs = 10_000,
  timeoutMs = 600_000,
}: {
  prompt: string;
  size?: string;
  durationSeconds?: 5 | 10 | 15;
  audio?: boolean;
  promptExtend?: boolean;
  shotType?: "single" | "multi";
  safetyFilter?: boolean;
  pollIntervalMs?: number;
  timeoutMs?: number;
}) {
  const baseUrl = getBaseUrl();

  const submitRes = await authedFetch(`${baseUrl}/vendors/alibaba/v1/wan2.6-t2v/generation`, {
    method: "POST",
    body: JSON.stringify({
      prompt,
      size,
      duration: durationSeconds,
      prompt_extend: promptExtend,
      shot_type: shotType,
      audio,
      safety_filter: safetyFilter,
    }),
  });

  if (!submitRes.ok) {
    const body = await submitRes.text().catch(() => "");
    throw new Error(`MuleRouter submit failed (${submitRes.status}): ${body.slice(0, 500)}`);
  }

  const submitted = (await submitRes.json()) as CreateTaskResponse;
  const taskId = submitted.task_info.id;
  if (!taskId) throw new Error("MuleRouter did not return task id");

  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    await new Promise((r) => setTimeout(r, pollIntervalMs));

    const pollRes = await authedFetch(
      `${baseUrl}/vendors/alibaba/v1/wan2.6-t2v/generation/${taskId}`,
      { method: "GET", headers: { "Content-Type": "application/json" } },
    );

    if (!pollRes.ok) {
      const body = await pollRes.text().catch(() => "");
      throw new Error(`MuleRouter poll failed (${pollRes.status}): ${body.slice(0, 500)}`);
    }

    const json = (await pollRes.json()) as TaskResponse;
    if (json.task_info.status === "completed") {
      const url = json.videos?.[0];
      if (!url) throw new Error("MuleRouter task completed but no video URL returned");

      const contentRes = await fetch(url, { method: "GET" });
      if (!contentRes.ok) {
        const body = await contentRes.text().catch(() => "");
        throw new Error(`MuleRouter download failed (${contentRes.status}): ${body.slice(0, 500)}`);
      }

      const buffer = Buffer.from(await contentRes.arrayBuffer());
      const outDir = path.join(process.cwd(), "public", "outputs");
      await mkdir(outDir, { recursive: true });
      const filename = `mulerouter_wan2_6_${taskId}.mp4`;
      const outPath = path.join(outDir, filename);
      await writeFile(outPath, buffer);

      return { taskId, videoUrl: `/outputs/${filename}` };
    }

    if (json.task_info.status === "failed") {
      throw new Error("MuleRouter generation failed");
    }
  }

  throw new Error("MuleRouter video not ready within timeout");
}
