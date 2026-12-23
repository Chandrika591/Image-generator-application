import type { StylePreset } from "./types";

// =============================================================================
// EDIT: Customize your app's name, copy, and style presets right here.
// =============================================================================
export const APP_CONFIG = {
  brandName: "Nocturne",
  heroTitle: "Turn ideas into finished imagery",
  heroSubtitle:
    "Write a simple concept, enhance it with Gemini, pick a visual style, and save every creation to your local gallery.",
  promptPlaceholder:
    "Describe the image you want to create — for example, a rain-soaked glass conservatory glowing at dusk...",
  galleryTitle: "Gallery",
  galleryEmptyTitle: "Your generated images will appear here",
  galleryEmptyDescription:
    "Pick a starter idea below to prefill the studio, or write your own prompt above.",
  maxPromptLength: 2000,
};

// EDIT: Add, rename, or reorder style preset buttons here.
// When selected, the button's `label` is appended to your prompt at generation time.
export const STYLE_PRESETS: StylePreset[] = [
  {
    id: "realistic",
    label: "Realistic",
    previewImage: "/src/assets/images/style_realistic_preview_1798015626158.jpg",
    starterPrompt:
      "A glass botanical conservatory at dusk during light rain, warm amber interior glow contrasting with deep twilight charcoal sky, crisp droplets on arched steel panes",
  },
  {
    id: "3d-render",
    label: "3D Render",
    previewImage: "/src/assets/images/style_3d_preview_1798015627155.jpg",
    starterPrompt:
      "Interlocking matte obsidian and brushed lavender anodized aluminum sculptures resting on a dark charcoal plinth under soft diffused studio rim lighting",
  },
  {
    id: "watercolor",
    label: "Watercolor",
    previewImage: "/src/assets/images/style_watercolor_preview_1798015626924.jpg",
    starterPrompt:
      "A quiet mountain lake at twilight painted in layered washes of slate grey, indigo, and muted violet with silver crescent moonlight reflecting on the water",
  },
  {
    id: "pixel-art",
    label: "Pixel Art",
    previewImage: "/src/assets/images/style_pixel_preview_1798015625872.jpg",
    starterPrompt:
      "A cozy rooftop observatory at night overlooking a misty slate-grey city skyline, glowing warm window and telescope silhouette under a deep indigo starry sky",
  },
];
