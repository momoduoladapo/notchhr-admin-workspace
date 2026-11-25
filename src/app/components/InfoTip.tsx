import { useState, type ReactElement, type ReactNode } from "react";
import { Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";

// White surface with readable body text; the default arrow is primary-coloured, so it is hidden.
const SURFACE = "z-[9500] max-w-64 rounded-lg border border-border bg-white px-3 py-2 text-left font-['Poppins'] text-[10px] font-normal leading-relaxed text-[#5E5873] text-wrap shadow-lg [&_svg]:hidden!";

// Small "i" beside a card title. Opens on hover and keyboard focus, and on
// click/tap for touch users; Escape or an outside click closes it.
export function InfoTip({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <Tooltip open={open} onOpenChange={setOpen}>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={`About ${label}`}
          className="relative z-10 inline-flex size-3.5 flex-shrink-0 cursor-help items-center justify-center rounded-full align-middle text-[#5E5873] opacity-60 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          // Radix closes a tooltip on press; prevent that so click/tap opens it instead.
          onPointerDown={event => event.preventDefault()}
          onClick={event => {
            event.preventDefault();
            event.stopPropagation();
            setOpen(true);
          }}
        >
          <Info className="size-3" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={6} collisionPadding={12} className={SURFACE}>{children}</TooltipContent>
    </Tooltip>
  );
}

// Hover/focus details for an existing interactive element, such as a chart bar.
export function HoverTip({ content, children }: { content: ReactNode; children: ReactElement }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="top" sideOffset={4} collisionPadding={12} className={SURFACE}>{content}</TooltipContent>
    </Tooltip>
  );
}
