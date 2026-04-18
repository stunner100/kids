import mammoth from "mammoth";
import pdfParse from "pdf-parse";

import { normalizeWhitespace, sanitizeSourceText } from "@/server/pipeline/sanitize";

export type ExtractionResult = {
  rawText: string;
  cleanedText: string;
  warnings: string[];
};

export async function extractFromUpload(file: File): Promise<ExtractionResult> {
  const warnings: string[] = [];
  const type = (file.type || "").toLowerCase();
  const name = (file.name || "").toLowerCase();
  const bytes = Buffer.from(await file.arrayBuffer());

  let rawText = "";

  if (type.includes("pdf") || name.endsWith(".pdf")) {
    const parsed = await pdfParse(bytes);
    rawText = parsed.text || "";
  } else if (type.includes("word") || name.endsWith(".docx")) {
    const res = await mammoth.extractRawText({ buffer: bytes });
    rawText = res.value || "";
  } else if (type.includes("text") || name.endsWith(".txt")) {
    rawText = bytes.toString("utf8");
  } else if (
    type.startsWith("image/") ||
    name.endsWith(".png") ||
    name.endsWith(".jpg") ||
    name.endsWith(".jpeg")
  ) {
    warnings.push(
      "Image OCR is not enabled in this MVP build. Please paste the text or type the topic.",
    );
    rawText = "";
  } else {
    warnings.push("Unsupported file type. Please paste the text or type the topic.");
    rawText = "";
  }

  const sanitized = sanitizeSourceText(rawText);
  const cleanedText = normalizeWhitespace(sanitized);

  if (cleanedText.length < 80) warnings.push("Extraction looks thin. Please review.");

  return { rawText, cleanedText, warnings };
}

