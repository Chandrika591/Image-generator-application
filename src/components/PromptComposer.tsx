import { AlertCircle, Check, Image as ImageIcon, Loader2, Wand2, X } from "lucide-react";
import type { RefObject } from "react";
import { APP_CONFIG, STYLE_PRESETS } from "../lib/config";
import type { StylePresetId } from "../lib/types";

interface PromptComposerProps {
  prompt: string;
  selectedStyle: StylePresetId | null;
  isEnhancing: boolean;
  isGenerating: boolean;
  error: string | null;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  onPromptChange: (value: string) => void;
  onSelectStyle: (styleId: StylePresetId) => void;
  onEnhance: () => void;
  onGenerate: () => void;
  onDismissError: () => void;
}

export function PromptComposer({
  prompt,
  selectedStyle,
  isEnhancing,
  isGenerating,
  error,
  textareaRef,
  onPromptChange,
  onSelectStyle,
  onEnhance,
  onGenerate,
  onDismissError,
}: PromptComposerProps) {
  const isBusy = isEnhancing || isGenerating;
  const trimmedPrompt = prompt.trim();
  const activeStyle = STYLE_PRESETS.find((preset) => preset.id === selectedStyle) ?? null;

  const finalPromptPreview =
    trimmedPrompt && activeStyle ? `${trimmedPrompt}, ${activeStyle.label}` : null;

  return (
    <section
      aria-label="Prompt studio controls"
      className="rounded-2xl border border-[#2B2B35] bg-[#18181D] p-5 sm:p-7"
    >
      {/* Main prompt input */}
      <div className="space-y-2.5">
        <div className="flex items-baseline justify-between gap-4">
          <label
            htmlFor="prompt-input"
            className="text-sm font-medium text-[#F4F4F6]"
          >
            Prompt
          </label>
          <span className="text-xs text-[#7A7A86] tabular-nums whitespace-nowrap shrink-0">
            {prompt.length} / {APP_CONFIG.maxPromptLength}
          </span>
        </div>

        <textarea
          ref={textareaRef}
          id="prompt-input"
          rows={4}
          maxLength={APP_CONFIG.maxPromptLength}
          value={prompt}
          onChange={(e) => onPromptChange(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !isBusy && trimmedPrompt) {
              e.preventDefault();
              onGenerate();
            }
          }}
          placeholder={APP_CONFIG.promptPlaceholder}
          disabled={isBusy}
          className="w-full resize-none rounded-xl border border-[#2B2B35] bg-[#111114] px-4 py-3.5 text-[15px] leading-relaxed text-[#F4F4F6] placeholder-[#6E6E7A] transition-colors focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/25 disabled:cursor-not-allowed disabled:opacity-60"
        />

        {finalPromptPreview && (
          <p className="text-xs leading-relaxed text-[#A1A1AA]">
            Prompt sent:{" "}
            <span className="text-[#D4D4D8]">{finalPromptPreview}</span>
          </p>
        )}
      </div>

      {/* Style preset buttons row */}
      <div className="mt-6 space-y-3">
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-sm font-medium text-[#F4F4F6]">Style Preset</span>
          <span className="text-xs text-[#7A7A86]">
            {activeStyle ? `${activeStyle.label} selected · Click again to clear` : "Optional"}
          </span>
        </div>

        <div
          role="group"
          aria-label="Style presets"
          className="grid grid-cols-2 gap-3 sm:grid-cols-4"
        >
          {STYLE_PRESETS.map((preset) => {
            const isSelected = selectedStyle === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={isSelected}
                disabled={isBusy}
                onClick={() => onSelectStyle(preset.id)}
                className={`group flex items-center gap-3 rounded-xl border p-2 text-left transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A78BFA] ${
                  isSelected
                    ? "border-[#7C3AED] bg-[#7C3AED]/15 text-[#F4F4F6]"
                    : "border-[#2B2B35] bg-[#111114] text-[#D4D4D8] hover:border-[#3F3F4E] hover:bg-[#202027]"
                }`}
              >
                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-[#202027]">
                  <img
                    src={preset.previewImage}
                    alt={`${preset.label} style example`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                </div>
                <span className="min-w-0 flex-1 truncate text-sm font-medium whitespace-nowrap">
                  {preset.label}
                </span>
                {isSelected && (
                  <Check
                    className="mr-1 h-4 w-4 shrink-0 text-[#A78BFA]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Inline error message */}
      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-3 rounded-xl border border-red-500/35 bg-red-950/35 px-4 py-3 text-sm text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
          <div className="min-w-0 flex-1 space-y-1">
            <p className="font-medium text-red-100">Generation issue</p>
            <p className="leading-relaxed text-red-200/90">{error}</p>
          </div>
          <button
            type="button"
            onClick={onDismissError}
            aria-label="Dismiss error"
            className="rounded-md p-1 text-red-300/80 transition-colors hover:bg-red-900/40 hover:text-red-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Action buttons */}
      <div className="mt-6 flex flex-col gap-3 border-t border-[#2B2B35] pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[#7A7A86]">
          Press <kbd className="rounded border border-[#2B2B35] bg-[#111114] px-1.5 py-0.5 font-sans text-[11px] text-[#A1A1AA]">Ctrl</kbd> + <kbd className="rounded border border-[#2B2B35] bg-[#111114] px-1.5 py-0.5 font-sans text-[11px] text-[#A1A1AA]">Enter</kbd> to generate
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onEnhance}
            disabled={isBusy || !trimmedPrompt}
            className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg border border-[#3B3B49] bg-[#202027] px-5 py-2.5 text-sm font-medium text-[#F4F4F6] transition-colors hover:border-[#7C3AED]/70 hover:bg-[#272731] whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 sm:flex-initial focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A78BFA]"
          >
            {isEnhancing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-[#A78BFA]" aria-hidden="true" />
                Enhancing...
              </>
            ) : (
              <>
                <Wand2 className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
                Enhance Prompt
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onGenerate}
            disabled={isBusy || !trimmedPrompt}
            className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#7C3AED] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 sm:flex-initial focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A78BFA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#18181D]"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Generating...
              </>
            ) : (
              <>
                <ImageIcon className="h-4 w-4" aria-hidden="true" />
                Generate Image
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
