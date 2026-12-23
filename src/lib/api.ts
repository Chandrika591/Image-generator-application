export interface EnhancePromptResponse {
  enhancedPrompt: string;
}

export interface GenerateImageResponse {
  imageDataUrl: string;
  mimeType: string;
  finalPrompt: string;
}

async function postJson<T>(url: string, body: Record<string, unknown>): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Could not reach the server. Check your connection and try again.");
  }

  let data: Record<string, unknown> | null = null;
  try {
    data = (await response.json()) as Record<string, unknown>;
  } catch {
    data = null;
  }

  if (!response.ok) {
    const serverMessage =
      data && typeof data.error === "string" && data.error.trim().length > 0
        ? data.error
        : `Request failed (HTTP ${response.status}). Please try again.`;
    throw new Error(serverMessage);
  }

  return data as unknown as T;
}

export function enhancePrompt(prompt: string, style?: string): Promise<EnhancePromptResponse> {
  return postJson<EnhancePromptResponse>("/api/enhance-prompt", { prompt, style });
}

export function generateImage(prompt: string, style?: string): Promise<GenerateImageResponse> {
  return postJson<GenerateImageResponse>("/api/generate-image", { prompt, style });
}
