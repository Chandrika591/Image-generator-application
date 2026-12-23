import { APP_CONFIG } from "../lib/config";

interface HeaderProps {
  onNewPrompt: () => void;
}

export function Header({ onNewPrompt }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#2B2B35] bg-[#111114]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line display wordmark */}
        <a
          href="#studio"
          className="font-display text-xl font-semibold tracking-tight text-[#F4F4F6] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A78BFA] rounded-sm"
        >
          {APP_CONFIG.brandName}
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary"
          className="hidden sm:flex items-center gap-7 text-sm font-medium text-[#A1A1AA]"
        >
          <a
            href="#studio"
            className="transition-colors hover:text-[#F4F4F6] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A78BFA] rounded-sm"
          >
            Studio
          </a>
          <a
            href="#gallery"
            className="transition-colors hover:text-[#F4F4F6] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A78BFA] rounded-sm"
          >
            Gallery
          </a>
        </nav>

        {/* Zone 3: Primary action */}
        <button
          type="button"
          onClick={onNewPrompt}
          className="rounded-lg bg-[#7C3AED] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#6D28D9] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A78BFA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111114]"
        >
          New Prompt
        </button>
      </div>
    </header>
  );
}
