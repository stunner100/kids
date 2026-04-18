import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

type SubmitResponse = {
  id: string;
  polling_url: string;
  status: "pending" | "in_progress" | "completed" | "failed";
};

type PollResponse = SubmitResponse & {
  unsigned_urls?: string[];
  error?: string;
};

function getBaseUrl() {
  return process.env.OPENROUTER_BASE_URL?.replace(/\/$/, "") ?? "https://openrouter.ai/api/v1";
}

function getApiKey() {
  return process.env.OPENROUTER_API_KEY ?? "";
}

async function authedFetch(url: string, init?: RequestInit) {
  const key = getApiKey();
  if (!key) throw new Error("OPENROUTER_API_KEY not configured");
  return fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
}

export async function generateSeedanceVideo({
  prompt,
  durationSeconds,
  resolution = "720p",
  aspectRatio = "16:9",
  generateAudio = false,
  pollIntervalMs = 15_000,
  timeoutMs = 600_000,
}: {
  prompt: string;
  durationSeconds: number;
  resolution?: string;
  aspectRatio?: string;
  generateAudio?: boolean;
  pollIntervalMs?: number;
  timeoutMs?: number;
}) {
  const baseUrl = getBaseUrl();

  const submitRes = await authedFetch(`${baseUrl}/videos`, {
    method: "POST",
    body: JSON.stringify({
      model: "bytedance/seedance-2.0",
      prompt,
      duration: durationSeconds,
      resolution,
      aspect_ratio: aspectRatio,
      generate_audio: generateAudio,
    }),
  });

  if (!submitRes.ok) {
    const body = await submitRes.text().catch(() => "");
    throw new Error(`Seedance submit failed (${submitRes.status}): ${body.slice(0, 500)}`);
  }

  const submitted = (await submitRes.json()) as SubmitResponse;
  const pollingUrl = submitted.polling_url;

  const start = Date.now();
  let last: PollResponse = submitted;

  while (Date.now() - start < timeoutMs) {
    if (last.status === "completed") break;
    if (last.status === "failed") {
      throw new Error(last.error || "Seedance generation failed");
    }
    await new Promise((r) => setTimeout(r, pollIntervalMs));

    const pollRes = await authedFetch(pollingUrl, { method: "GET" });
    if (!pollRes.ok) {
      const body = await pollRes.text().catch(() => "");
      throw new Error(`Seedance poll failed (${pollRes.status}): ${body.slice(0, 500)}`);
    }
    last = (await pollRes.json()) as PollResponse;
  }

  if (last.status !== "completed" || !last.unsigned_urls?.length) {
    throw new Error("Seedance video not ready within timeout");
  }

  const url = last.unsigned_urls[0];
  const contentRes = await fetch(url, { method: "GET" });
  if (!contentRes.ok) {
    const body = await contentRes.text().catch(() => "");
    throw new Error(`Seedance download failed (${contentRes.status}): ${body.slice(0, 500)}`);
  }

  const buffer = Buffer.from(await contentRes.arrayBuffer());
  const outDir = path.join(process.cwd(), "public", "outputs");
  await mkdir(outDir, { recursive: true });
  const filename = `seedance_${last.id}.mp4`;
  const outPath = path.join(outDir, filename);
  await writeFile(outPath, buffer);

  return {
    jobId: last.id,
    videoUrl: `/outputs/${filename}`,
  };
}
