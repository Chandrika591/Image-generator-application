export type StylePresetId = "realistic" | "3d-render" | "watercolor" | "pixel-art";

export interface StylePreset {
  id: StylePresetId;
  label: string;
  previewImage: string;
  starterPrompt: string;
}

export interface GeneratedImageItem {
  id: string;
  /** The base prompt entered or enhanced in the textarea. */
  basePrompt: string;
  /** The final prompt sent to the model (base prompt + appended style name, if any). */
  prompt: string;
  /** Selected style label, e.g. "Realistic", or null when none selected. */
  styleLabel: string | null;
  /** Full base64 data URL (e.g. data:image/png;base64,...). */
  imageDataUrl: string;
  /** Image MIME type returned by the API. */
  mimeType: string;
  /** Unix timestamp in milliseconds. */
  createdAt: number;
}
