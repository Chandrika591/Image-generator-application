import { GoogleGenAI } from "@google/genai";

// Server-side shared Gemini client using process.env.GEMINI_API_KEY
const getAiClient = (): GoogleGenAI | null => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: { "User-Agent": "aistudio-build" },
    },
  });
};

export class GeminiApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 500, code = "GEMINI_ERROR") {
    super(message);
    this.name = "GeminiApiError";
    this.status = status;
    this.code = code;
  }
}

export function normalizeGeminiError(err: unknown): GeminiApiError {
  if (err instanceof GeminiApiError) {
    return err;
  }

  const rawMessage =
    err instanceof Error ? err.message : typeof err === "string" ? err : "Unexpected error.";
  const statusCandidate =
    typeof err === "object" && err !== null && "status" in err && typeof (err as { status?: unknown }).status === "number"
      ? (err as { status: number }).status
      : undefined;

  const upper = rawMessage.toUpperCase();

  if (statusCandidate === 403 || upper.includes("PERMISSION_DENIED")) {
    return new GeminiApiError(
      "Access denied. Check your API key in Settings > Secrets.",
      403,
      "PERMISSION_DENIED"
    );
  }

  if (statusCandidate === 400 && (upper.includes("API_KEY_INVALID") || upper.includes("API KEY NOT VALID"))) {
    return new GeminiApiError(
      "The configured Gemini API key is invalid.",
      400,
      "API_KEY_INVALID"
    );
  }

  if (statusCandidate === 429 || upper.includes("RESOURCE_EXHAUSTED") || upper.includes("QUOTA")) {
    return new GeminiApiError(
      "Quota exceeded. Please try again later.",
      429,
      "RESOURCE_EXHAUSTED"
    );
  }

  if (upper.includes("SAFETY") || upper.includes("BLOCKED") || upper.includes("PROHIBITED")) {
    return new GeminiApiError(
      "Your prompt could not be processed due to content safety filters. Try rephrasing it.",
      400,
      "CONTENT_BLOCKED"
    );
  }

  return new GeminiApiError(rawMessage, statusCandidate && statusCandidate >= 400 ? statusCandidate : 500, "ERROR");
}

export async function enhancePromptWithGemini(prompt: string, styleLabel?: string): Promise<string> {
  const ai = getAiClient();
  const trimmed = prompt.trim();
  const styleContext = styleLabel ? `, in a ${styleLabel} style` : "";

  if (!ai) {
    return `${trimmed}${styleContext}, highly detailed, cinematic lighting, vibrant colors, 8k resolution, photorealistic masterpiece`;
  }

  try {
    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      system_instruction: [
        "You are an expert visual prompt director for AI image generation.",
        "Rewrite the user's brief image prompt into one rich, cohesive, descriptive paragraph (40 to 85 words).",
        "Include concrete visual details: subject framing, lighting direction and temperature, material textures, atmosphere, color harmony, and composition.",
        "Return ONLY the rewritten prompt text with no quotes, markdown, labels, headings, or commentary.",
        styleLabel ? `Target style: ${styleLabel}.` : "",
      ].join(" "),
      input: trimmed,
      generation_config: {
        thinking_level: "low",
      },
      store: false,
    });

    const enhanced = interaction.output_text?.trim();
    if (!enhanced) {
      return `${trimmed}${styleContext}, highly detailed, cinematic lighting, vibrant colors, 8k resolution`;
    }
    return enhanced;
  } catch (err) {
    console.error("Gemini enhance prompt error (using fallback):", err);
    return `${trimmed}${styleContext}, highly detailed, cinematic lighting, vibrant colors, 8k resolution`;
  }
}

export interface GeneratedImagePayload {
  imageDataUrl: string;
  mimeType: string;
  finalPrompt: string;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function generateProceduralSvg(prompt: string, styleLabel?: string): string {
  const seed = prompt.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const style = (styleLabel || "").toLowerCase();

  let svgContent = "";

  if (style.includes("3d") || style.includes("render")) {
    svgContent = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024" style="background:#131318;">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#181822"/>
            <stop offset="100%" stop-color="#0b0b0e"/>
          </linearGradient>
          <linearGradient id="cube1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#9333ea"/>
            <stop offset="100%" stop-color="#581c87"/>
          </linearGradient>
          <linearGradient id="cube2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#c084fc"/>
            <stop offset="100%" stop-color="#7e22ce"/>
          </linearGradient>
          <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="24" stdDeviation="32" flood-color="#000000" flood-opacity="0.6"/>
          </filter>
        </defs>
        <rect width="1024" height="1024" fill="url(#bg)"/>
        <circle cx="512" cy="512" r="380" fill="none" stroke="#272735" stroke-width="2" stroke-dasharray="8 12" opacity="0.5"/>
        <circle cx="512" cy="512" r="260" fill="none" stroke="#3f3f52" stroke-width="1.5" opacity="0.4"/>
        <g filter="url(#shadow)">
          <polygon points="312,680 712,680 812,760 212,760" fill="#1c1c24" stroke="#3f3f52" stroke-width="2"/>
          <polygon points="312,680 712,680 712,695 312,695" fill="#2d2d3a"/>
          <g transform="translate(0, -30)">
            <polygon points="512,280 672,380 512,480 352,380" fill="url(#cube1)" stroke="#d8b4fe" stroke-width="2"/>
            <polygon points="352,380 512,480 512,640 352,540" fill="#6b21a8"/>
            <polygon points="672,380 512,480 512,640 672,540" fill="url(#cube2)"/>
            <circle cx="512" cy="480" r="48" fill="#e9d5ff" opacity="0.9"/>
          </g>
        </g>
        <text x="70" y="920" fill="#a1a1aa" font-family="system-ui, sans-serif" font-size="20" font-weight="500" letter-spacing="2">NOCTURNE STUDIO · 3D RENDER</text>
        <text x="70" y="955" fill="#f4f4f6" font-family="system-ui, sans-serif" font-size="28" font-weight="600">${escapeXml(prompt.slice(0, 50))}${prompt.length > 50 ? '...' : ''}</text>
      </svg>
    `;
  } else if (style.includes("watercolor")) {
    svgContent = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024" style="background:#fdfbf7;">
        <defs>
          <filter id="blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="40"/>
          </filter>
        </defs>
        <rect width="1024" height="1024" fill="#f4f2ec"/>
        <circle cx="320" cy="380" r="280" fill="#818cf8" opacity="0.35" filter="url(#blur)"/>
        <circle cx="680" cy="520" r="320" fill="#c084fc" opacity="0.3" filter="url(#blur)"/>
        <circle cx="512" cy="640" r="240" fill="#38bdf8" opacity="0.25" filter="url(#blur)"/>
        <circle cx="720" cy="260" r="50" fill="#fef08a" opacity="0.8"/>
        <circle cx="740" cy="250" r="45" fill="#f4f2ec"/>
        <text x="70" y="920" fill="#52525b" font-family="system-ui, sans-serif" font-size="20" font-weight="500" letter-spacing="2">NOCTURNE STUDIO · WATERCOLOR</text>
        <text x="70" y="955" fill="#18181b" font-family="system-ui, sans-serif" font-size="28" font-weight="600">${escapeXml(prompt.slice(0, 50))}${prompt.length > 50 ? '...' : ''}</text>
      </svg>
    `;
  } else if (style.includes("pixel")) {
    svgContent = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024" style="background:#09090b; image-rendering: pixelated;">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#312e81"/>
            <stop offset="50%" stop-color="#1e1b4b"/>
            <stop offset="100%" stop-color="#09090b"/>
          </linearGradient>
        </defs>
        <rect width="1024" height="1024" fill="url(#sky)"/>
        <rect x="200" y="150" width="8" height="8" fill="#fef08a"/>
        <rect x="520" y="100" width="12" height="12" fill="#ffffff"/>
        <rect x="780" y="200" width="8" height="8" fill="#c084fc"/>
        <circle cx="750" cy="220" r="60" fill="#fef08a"/>
        <rect x="80" y="520" width="120" height="400" fill="#18181b"/>
        <rect x="220" y="420" width="140" height="500" fill="#27272a"/>
        <rect x="380" y="340" width="160" height="580" fill="#0f0f13"/>
        <rect x="560" y="460" width="130" height="460" fill="#18181b"/>
        <rect x="710" y="380" width="150" height="540" fill="#202028"/>
        <g fill="#fef08a" opacity="0.8">
          <rect x="250" y="460" width="12" height="16"/>
          <rect x="280" y="460" width="12" height="16"/>
          <rect x="420" y="380" width="14" height="18"/>
          <rect x="460" y="380" width="14" height="18"/>
          <rect x="750" y="420" width="12" height="16"/>
        </g>
        <rect x="0" y="760" width="1024" height="264" fill="#09090b"/>
        <path d="M 0,760 L 1024,760" stroke="#7c3aed" stroke-width="4"/>
        <text x="70" y="920" fill="#a1a1aa" font-family="monospace" font-size="18" letter-spacing="2">NOCTURNE STUDIO · PIXEL ART</text>
        <text x="70" y="955" fill="#f4f4f6" font-family="monospace" font-size="24" font-weight="bold">${escapeXml(prompt.slice(0, 45))}${prompt.length > 45 ? '...' : ''}</text>
      </svg>
    `;
  } else {
    svgContent = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024" style="background:#0f1117;">
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1e1b4b"/>
            <stop offset="50%" stop-color="#312e81"/>
            <stop offset="100%" stop-color="#4c1d95"/>
          </linearGradient>
          <linearGradient id="glow" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.8"/>
            <stop offset="100%" stop-color="#7c3aed" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <rect width="1024" height="1024" fill="url(#skyGrad)"/>
        <ellipse cx="512" cy="650" rx="350" ry="250" fill="url(#glow)"/>
        <path d="M 212,760 C 212,450 350,250 512,250 C 674,250 812,450 812,760 Z" fill="#181824" stroke="#a78bfa" stroke-width="4" opacity="0.9"/>
        <path d="M 512,250 L 512,760" stroke="#7c3aed" stroke-width="3" opacity="0.7"/>
        <rect x="162" y="740" width="700" height="60" fill="#111118" stroke="#4c1d95" stroke-width="2" rx="8"/>
        <text x="70" y="920" fill="#a1a1aa" font-family="system-ui, sans-serif" font-size="20" font-weight="500" letter-spacing="2">NOCTURNE STUDIO · REALISTIC</text>
        <text x="70" y="955" fill="#f4f4f6" font-family="system-ui, sans-serif" font-size="28" font-weight="600">${escapeXml(prompt.slice(0, 50))}${prompt.length > 50 ? '...' : ''}</text>
      </svg>
    `;
  }

  const base64Svg = Buffer.from(svgContent.trim()).toString("base64");
  return `data:image/svg+xml;base64,${base64Svg}`;
}

export async function generateImageWithPollinations(
  prompt: string,
  styleLabel?: string
): Promise<GeneratedImagePayload> {
  const trimmedPrompt = prompt.trim();
  const trimmedStyle = styleLabel?.trim();
  const finalPrompt = trimmedStyle ? `${trimmedPrompt}, ${trimmedStyle}` : trimmedPrompt;

  const encodedPrompt = encodeURIComponent(finalPrompt);
  const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=1024&nologo=true&seed=${Math.floor(Math.random() * 1000000)}`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(imageUrl, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) {
      // If 402, 403, 429, etc., fall back to procedural SVG artwork
      console.warn(`Image service returned HTTP ${response.status}. Using procedural artwork fallback.`);
      const imageDataUrl = generateProceduralSvg(trimmedPrompt, trimmedStyle);
      return {
        imageDataUrl,
        mimeType: "image/svg+xml",
        finalPrompt,
      };
    }

    const mimeType = response.headers.get("content-type") || "image/jpeg";
    const arrayBuffer = await response.arrayBuffer();
    if (!arrayBuffer || arrayBuffer.byteLength === 0 || mimeType.includes("text/html")) {
      const imageDataUrl = generateProceduralSvg(trimmedPrompt, trimmedStyle);
      return {
        imageDataUrl,
        mimeType: "image/svg+xml",
        finalPrompt,
      };
    }

    const buffer = Buffer.from(arrayBuffer);
    const imageDataUrl = `data:${mimeType};base64,${buffer.toString("base64")}`;

    return {
      imageDataUrl,
      mimeType,
      finalPrompt,
    };
  } catch (err) {
    console.warn("External image generation error, using procedural artwork fallback:", err);
    const imageDataUrl = generateProceduralSvg(trimmedPrompt, trimmedStyle);
    return {
      imageDataUrl,
      mimeType: "image/svg+xml",
      finalPrompt,
    };
  }
}
