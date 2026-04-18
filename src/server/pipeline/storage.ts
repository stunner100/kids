import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export async function saveUpload(file: File) {
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadsDir, { recursive: true });
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
  const filename = `${Date.now()}_${safeName || "upload"}`;
  const fullPath = path.join(uploadsDir, filename);
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(fullPath, buffer);
  return { filename, fullPath, url: `/uploads/${filename}` };
}
