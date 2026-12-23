import { Download, Loader2, Maximize2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { GallerySection } from "./components/GallerySection";
import { Header } from "./components/Header";
import { ImageModal } from "./components/ImageModal";
import { PromptComposer } from "./components/PromptComposer";
import { enhancePrompt, generateImage } from "./lib/api";
import { APP_CONFIG, STYLE_PRESETS } from "./lib/config";
import { downloadGeneratedImage } from "./lib/download";
import { imageStore } from "./lib/imageStore";
import type { GeneratedImageItem, StylePreset, StylePresetId } from "./lib/types";

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `img_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export default function App() {
  const [prompt, setPrompt] = useState("");
  const [selectedStyle, setSelectedStyle] = useState<StylePresetId | null>("realistic");
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [galleryItems, setGalleryItems] = useState<GeneratedImageItem[]>([]);
  const [isLoadingGallery, setIsLoadingGallery] = useState(true);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [latestResult, setLatestResult] = useState<GeneratedImageItem | null>(null);
  const [activeModalItem, setActiveModalItem] = useState<GeneratedImageItem | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Hydrate generated gallery from IndexedDB on load
  useEffect(() => {
    let active = true;
    imageStore
      .listImages()
      .then((items) => {
        if (!active) return;
        setGalleryItems(items);
        if (items.length > 0) {
          setLatestResult(items[0]);
        }
      })
      .catch((err: unknown) => {
        if (!active) return;
        setStorageError(
          err instanceof Error
            ? `Could not load local gallery: ${err.message}`
            : "Could not access browser storage."
        );
      })
      .finally(() => {
        if (active) setIsLoadingGallery(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const focusStudio = () => {
    document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
    window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 180);
  };

  const handleSelectStyle = (styleId: StylePresetId) => {
    setSelectedStyle((current) => (current === styleId ? null : styleId));
  };

  const handleUseStarter = (preset: StylePreset) => {
    setPrompt(preset.starterPrompt);
    setSelectedStyle(preset.id);
    setError(null);
    focusStudio();
  };

  const handleReusePrompt = (item: GeneratedImageItem) => {
    setPrompt(item.basePrompt);
    const matchingPreset = STYLE_PRESETS.find((preset) => preset.label === item.styleLabel);
    setSelectedStyle(matchingPreset ? matchingPreset.id : null);
    setError(null);
    focusStudio();
  };

  const handleEnhancePrompt = async () => {
    const trimmed = prompt.trim();
    if (!trimmed) {
      setError("Enter a short idea in the prompt box before enhancing.");
      return;
    }

    const activeStyle = STYLE_PRESETS.find((preset) => preset.id === selectedStyle);
    setIsEnhancing(true);
    setError(null);

    try {
      const { enhancedPrompt } = await enhancePrompt(trimmed, activeStyle?.label);
      setPrompt(enhancedPrompt);
      textareaRef.current?.focus();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Prompt enhancement failed. Please try again."
      );
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleGenerateImage = async () => {
    const trimmed = prompt.trim();
    if (!trimmed) {
      setError("Enter a prompt before generating an image.");
      return;
    }

    const activeStyle = STYLE_PRESETS.find((preset) => preset.id === selectedStyle);
    setIsGenerating(true);
    setError(null);

    try {
      const result = await generateImage(trimmed, activeStyle?.label);
      const newItem: GeneratedImageItem = {
        id: createId(),
        basePrompt: trimmed,
        prompt: result.finalPrompt,
        styleLabel: activeStyle?.label ?? null,
        imageDataUrl: result.imageDataUrl,
        mimeType: result.mimeType,
        createdAt: Date.now(),
      };

      setLatestResult(newItem);
      setGalleryItems((prev) => [newItem, ...prev]);

      try {
        await imageStore.saveImage(newItem);
      } catch (saveErr: unknown) {
        setStorageError(
          saveErr instanceof Error
            ? `Image generated, but saving locally failed: ${saveErr.message}`
            : "Image generated, but could not persist to IndexedDB."
        );
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Image generation failed. Please try again."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDeleteImage = async (id: string) => {
    setGalleryItems((prev) => prev.filter((item) => item.id !== id));
    setLatestResult((prev) => (prev?.id === id ? null : prev));

    try {
      await imageStore.deleteImage(id);
    } catch (err: unknown) {
      setStorageError(
        err instanceof Error
          ? `Could not remove image from IndexedDB: ${err.message}`
          : "Could not remove image from local storage."
      );
    }
  };

  const showResultStage = isGenerating || latestResult !== null;

  return (
    <div className="min-h-screen bg-[#111114] text-[#F4F4F6]">
      <Header onNewPrompt={focusStudio} />

      <main className="mx-auto max-w-6xl space-y-16 px-4 pb-24 pt-12 sm:px-6 sm:pt-16 lg:px-8">
        {/* Studio section */}
        <section id="studio" className="scroll-mt-24 space-y-8">
          <div className="max-w-2xl space-y-3">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-[#F4F4F6] text-balance sm:text-5xl">
              {APP_CONFIG.heroTitle}
            </h1>
            <p className="text-base leading-relaxed text-[#A1A1AA]">
              {APP_CONFIG.heroSubtitle}
            </p>
          </div>

          <div
            className={`grid grid-cols-1 gap-6 ${
              showResultStage ? "lg:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.65fr)] lg:items-start" : ""
            }`}
          >
            <PromptComposer
              prompt={prompt}
              selectedStyle={selectedStyle}
              isEnhancing={isEnhancing}
              isGenerating={isGenerating}
              error={error}
              textareaRef={textareaRef}
              onPromptChange={setPrompt}
              onSelectStyle={handleSelectStyle}
              onEnhance={handleEnhancePrompt}
              onGenerate={handleGenerateImage}
              onDismissError={() => setError(null)}
            />

            {/* Live generation canvas & latest result */}
            {showResultStage && (
              <aside
                aria-label="Latest generated image"
                className="overflow-hidden rounded-2xl border border-[#2B2B35] bg-[#18181D]"
              >
                <div className="relative aspect-square w-full bg-[#0D0D10]">
                  {isGenerating ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
                      <Loader2
                        className="h-8 w-8 animate-spin text-[#A78BFA]"
                        aria-hidden="true"
                      />
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-[#F4F4F6]">
                          Generating image
                        </p>
                        <p className="text-xs text-[#7A7A86]">
                          This usually takes a few seconds.
                        </p>
                      </div>
                    </div>
                  ) : latestResult ? (
                    <button
                      type="button"
                      onClick={() => setActiveModalItem(latestResult)}
                      className="group relative h-full w-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#A78BFA]"
                    >
                      <img
                        src={latestResult.imageDataUrl}
                        alt={latestResult.prompt}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 flex items-end justify-end bg-gradient-to-t from-black/65 via-transparent to-transparent p-4 opacity-0 transition-opacity group-hover:opacity-100">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#111114]/90 px-3 py-1.5 text-xs font-medium text-white">
                          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                          View full size
                        </span>
                      </div>
                    </button>
                  ) : null}
                </div>

                {!isGenerating && latestResult && (
                  <div className="space-y-3 p-4">
                    <p className="line-clamp-2 text-xs leading-relaxed text-[#D4D4D8]">
                      {latestResult.prompt}
                    </p>
                    <div className="flex items-center justify-between gap-3 border-t border-[#2B2B35] pt-3">
                      <button
                        type="button"
                        onClick={() => setActiveModalItem(latestResult)}
                        className="text-xs font-medium text-[#A78BFA] transition-colors hover:text-[#C4B5FD] cursor-pointer"
                      >
                        Inspect details
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadGeneratedImage(latestResult)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E4E4E7] transition-colors hover:text-white cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        Download
                      </button>
                    </div>
                  </div>
                )}
              </aside>
            )}
          </div>
        </section>

        {/* Responsive gallery section */}
        <GallerySection
          items={galleryItems}
          isLoading={isLoadingGallery}
          storageError={storageError}
          onSelectImage={setActiveModalItem}
          onUseStarter={handleUseStarter}
        />
      </main>

      <footer className="border-t border-[#2B2B35] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 text-xs text-[#7A7A86] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <span>{APP_CONFIG.brandName} · Local browser gallery powered by IndexedDB</span>
          <span>Generated images stay on this device until deleted</span>
        </div>
      </footer>

      <ImageModal
        item={activeModalItem}
        onClose={() => setActiveModalItem(null)}
        onDelete={handleDeleteImage}
        onReusePrompt={handleReusePrompt}
      />
    </div>
  );
}
