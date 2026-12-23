import type { GeneratedImageItem } from "./types";

function extensionFromMime(mimeType: string): string {
  if (mimeType.includes("jpeg") || mimeType.includes("jpg")) return "jpg";
  if (mimeType.includes("webp")) return "webp";
  return "png";
}

function slugifyPrompt(prompt: string): string {
  const cleaned = prompt
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .split(/\s+/)
    .slice(0, 6)
    .join("-");
  return cleaned || "generated-image";
}

export function downloadGeneratedImage(item: GeneratedImageItem): void {
  const ext = extensionFromMime(item.mimeType);
  const filename = `${slugifyPrompt(item.basePrompt || item.prompt)}.${ext}`;

  const link = document.createElement("a");
  link.href = item.imageDataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function formatTimestamp(timestamp: number): string {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(timestamp));
}
