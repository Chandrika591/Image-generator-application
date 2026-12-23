import { Check, Copy, Download, ImageOff, RotateCcw, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { downloadGeneratedImage, formatTimestamp } from "../lib/download";
import type { GeneratedImageItem } from "../lib/types";

interface ImageModalProps {
  item: GeneratedImageItem | null;
  onClose: () => void;
  onDelete: (id: string) => void;
  onReusePrompt: (item: GeneratedImageItem) => void;
}

export function ImageModal({ item, onClose, onDelete, onReusePrompt }: ImageModalProps) {
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setCopied(false);
    setConfirmDelete(false);
    setImageFailed(false);
  }, [item?.id]);

  useEffect(() => {
    if (!item) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [item, onClose]);

  if (!item) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(item.prompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Generated image details"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative grid w-full max-w-5xl max-h-[90vh] grid-cols-1 overflow-hidden rounded-2xl border border-[#2B2B35] bg-[#18181D] lg:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-lg border border-[#2B2B35] bg-[#111114]/90 text-[#D4D4D8] transition-colors hover:border-[#3F3F4E] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A78BFA]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Full-size image viewer */}
        <div className="flex items-center justify-center bg-[#0D0D10] p-4 sm:p-6">
          {imageFailed ? (
            <div className="flex aspect-square w-full max-w-lg flex-col items-center justify-center gap-3 rounded-xl bg-[#18181D] text-[#A1A1AA]">
              <ImageOff className="h-8 w-8 text-[#6E6E7A]" aria-hidden="true" />
              <p className="text-sm">Image preview unavailable</p>
            </div>
          ) : (
            <img
              src={item.imageDataUrl}
              alt={item.prompt}
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="max-h-[52vh] w-full rounded-xl object-contain lg:max-h-[78vh]"
            />
          )}
        </div>

        {/* Details & actions panel */}
        <div className="flex flex-col justify-between gap-6 overflow-y-auto p-6 sm:p-7">
          <div className="space-y-5 pr-8">
            <div className="space-y-1.5">
              <h2 className="font-display text-xl font-semibold tracking-tight text-[#F4F4F6]">
                Image Details
              </h2>
              <p className="text-xs text-[#A1A1AA] tabular-nums">
                {item.styleLabel ? `${item.styleLabel}` : "Custom style"}
                <span aria-hidden="true"> · </span>
                {formatTimestamp(item.createdAt)}
              </p>
            </div>

            <div className="space-y-2 border-t border-[#2B2B35] pt-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-[#A1A1AA]">Full Prompt</span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A78BFA] transition-colors hover:text-[#C4B5FD] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy Prompt
                    </>
                  )}
                </button>
              </div>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#E4E4E7]">
                {item.prompt}
              </p>
            </div>
          </div>

          <div className="space-y-3 border-t border-[#2B2B35] pt-5">
            <button
              type="button"
              onClick={() => downloadGeneratedImage(item)}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A78BFA]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download Image
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onReusePrompt(item);
                  onClose();
                }}
                className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-lg border border-[#2B2B35] bg-[#111114] px-4 py-2 text-sm font-medium text-[#E4E4E7] transition-colors hover:border-[#3F3F4E] hover:bg-[#202027] cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Use Prompt
              </button>

              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-[#2B2B35] bg-[#111114] px-4 py-2 text-sm font-medium text-[#A1A1AA] transition-colors hover:border-red-500/40 hover:bg-red-950/30 hover:text-red-300 cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Delete
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onDelete(item.id);
                    onClose();
                  }}
                  className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-red-500/50 bg-red-950/50 px-4 py-2 text-sm font-medium text-red-200 transition-colors hover:bg-red-900/60 cursor-pointer whitespace-nowrap"
                >
                  Confirm Delete
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
