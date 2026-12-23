import { Download, ImageOff } from "lucide-react";
import { useState } from "react";
import { APP_CONFIG, STYLE_PRESETS } from "../lib/config";
import { downloadGeneratedImage, formatTimestamp } from "../lib/download";
import type { GeneratedImageItem, StylePreset, StylePresetId } from "../lib/types";

interface GallerySectionProps {
  items: GeneratedImageItem[];
  isLoading: boolean;
  storageError: string | null;
  onSelectImage: (item: GeneratedImageItem) => void;
  onUseStarter: (preset: StylePreset) => void;
}

function GalleryCard({
  item,
  onClick,
}: {
  item: GeneratedImageItem;
  onClick: () => void;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#2B2B35] bg-[#18181D] text-left transition-colors hover:border-[#7C3AED]/60">
      <button
        type="button"
        onClick={onClick}
        className="relative aspect-square w-full overflow-hidden bg-[#111114] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A78BFA]"
      >
        {failed ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#7A7A86]">
            <ImageOff className="h-6 w-6" aria-hidden="true" />
            <span className="text-xs">Preview unavailable</span>
          </div>
        ) : (
          <img
            src={item.imageDataUrl}
            alt={item.prompt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        )}
      </button>

      {/* Quick download button overlay */}
      <div className="absolute right-3 top-3 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            downloadGeneratedImage(item);
          }}
          aria-label="Download image"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#2B2B35] bg-[#111114]/90 text-[#F4F4F6] shadow-md transition-colors hover:bg-[#7C3AED] hover:border-[#7C3AED] cursor-pointer"
        >
          <Download className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-2.5 p-4">
        <button
          type="button"
          onClick={onClick}
          className="text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A78BFA] rounded-sm"
        >
          <p className="line-clamp-2 text-sm leading-snug text-[#E4E4E7] transition-colors hover:text-white">
            {item.prompt}
          </p>
        </button>
        <div className="flex items-center justify-between text-xs text-[#7A7A86] tabular-nums">
          <span>{item.styleLabel || "No preset"}</span>
          <span>{formatTimestamp(item.createdAt)}</span>
        </div>
      </div>
    </div>
  );
}

export function GallerySection({
  items,
  isLoading,
  storageError,
  onSelectImage,
  onUseStarter,
}: GallerySectionProps) {
  const [filter, setFilter] = useState<"all" | StylePresetId>("all");

  const filteredItems =
    filter === "all"
      ? items
      : items.filter((item) => {
          const preset = STYLE_PRESETS.find((p) => p.id === filter);
          return preset ? item.styleLabel === preset.label : true;
        });

  return (
    <section id="gallery" className="scroll-mt-24 space-y-6">
      {/* Gallery header row */}
      <div className="flex flex-col gap-4 border-b border-[#2B2B35] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#F4F4F6]">
            {APP_CONFIG.galleryTitle}
          </h2>
          <p className="text-sm text-[#A1A1AA] tabular-nums">
            {items.length} {items.length === 1 ? "image" : "images"} saved
            <span aria-hidden="true"> · </span>
            Stored locally in IndexedDB
          </p>
        </div>

        {/* Interactive style filter buttons (only shown once user has saved images) */}
        {items.length > 0 && (
          <div
            role="group"
            aria-label="Filter gallery by style"
            className="flex flex-wrap items-center gap-1 rounded-xl border border-[#2B2B35] bg-[#18181D] p-1"
          >
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === "all"
                  ? "bg-[#7C3AED] text-white"
                  : "text-[#A1A1AA] hover:text-[#F4F4F6]"
              }`}
            >
              All
            </button>
            {STYLE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setFilter(preset.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === preset.id
                    ? "bg-[#7C3AED] text-white"
                    : "text-[#A1A1AA] hover:text-[#F4F4F6]"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {storageError && (
        <p role="alert" className="text-sm text-red-300">
          {storageError}
        </p>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[0, 1, 2, 3].map((slot) => (
            <div
              key={slot}
              className="overflow-hidden rounded-2xl border border-[#2B2B35] bg-[#18181D]"
            >
              <div className="aspect-square animate-pulse bg-[#202027]" />
              <div className="space-y-2 p-4">
                <div className="h-3.5 w-3/4 animate-pulse rounded bg-[#272731]" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-[#22222B]" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="space-y-6 rounded-2xl border border-[#2B2B35] bg-[#18181D] p-6 sm:p-8">
          <div className="max-w-xl space-y-1.5">
            <h3 className="font-display text-lg font-semibold text-[#F4F4F6]">
              {APP_CONFIG.galleryEmptyTitle}
            </h3>
            <p className="text-sm leading-relaxed text-[#A1A1AA]">
              {APP_CONFIG.galleryEmptyDescription}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STYLE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onUseStarter(preset)}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#2B2B35] bg-[#111114] text-left transition-colors hover:border-[#7C3AED]/60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A78BFA]"
              >
                <div className="aspect-square w-full overflow-hidden bg-[#202027]">
                  <img
                    src={preset.previewImage}
                    alt={`${preset.label} example inspiration`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="space-y-1.5 p-3.5">
                  <p className="text-xs font-medium text-[#A78BFA]">
                    Try {preset.label}
                  </p>
                  <p className="line-clamp-2 text-xs leading-relaxed text-[#A1A1AA]">
                    {preset.starterPrompt}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-[#2B2B35] bg-[#18181D] px-6 py-12 text-center">
          <p className="text-sm text-[#A1A1AA]">
            No saved images match this style filter yet.
          </p>
          <button
            type="button"
            onClick={() => setFilter("all")}
            className="mt-3 text-sm font-medium text-[#A78BFA] transition-colors hover:text-[#C4B5FD] cursor-pointer"
          >
            Show all images
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map((item) => (
            <GalleryCard
              key={item.id}
              item={item}
              onClick={() => onSelectImage(item)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
