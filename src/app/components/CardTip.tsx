// The "i" beside a card title on the Attendance Concept: one tooltip style for every card. Hover or keyboard focus
// opens it on a computer; a tap opens and closes it on a phone or tablet; Escape or a tap elsewhere closes it.
// It shows only inside CardTipsContext (the Attendance Concept), so pages shared with the Test environment
// (Devices List, Attendance Settings, the shift template form) look the same there as before.
import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";

export const CardTipsContext = createContext(false);

// Dark surface with white text; kept 12px inside the screen; line breaks are natural and the arrow is hidden.
const SURFACE = "z-[9500] w-max max-w-[min(18rem,calc(100vw-24px))] rounded-lg border border-white/20 bg-[#2D2640] px-3.5 py-3 text-left font-['Poppins'] text-[12px] font-normal leading-[1.6] text-white text-wrap shadow-xl [&_svg]:hidden!";

export function CardTip({ label, children }: { label: string; children: ReactNode }) {
  const enabled = useContext(CardTipsContext);
  const [open, setOpen] = useState(false);
  const wasOpen = useRef(false);
  if (!enabled) return null;
  return (
    // The short delay and closing on leave keep a tooltip from sticking open when the mouse sweeps across its icon.
    <Tooltip open={open} onOpenChange={setOpen} delayDuration={120} disableHoverableContent>
      <TooltipTrigger asChild>
        {/* ::after widens the tap area without changing the layout; never to the right, where it would overhang the title. */}
        <button type="button" aria-label={`About ${label}`} data-card-tip={label}
          className="pointer-events-auto relative z-10 inline-flex size-3.5 flex-shrink-0 cursor-help items-center justify-center rounded-full align-middle opacity-80 transition-opacity after:absolute after:-inset-y-2.5 after:-left-3 after:right-0 after:content-[''] hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          style={{ color: "var(--c-tertiary400)" }}
          // Radix closes a tooltip on press; prevent that so a tap opens it instead.
          onPointerDown={event => { event.preventDefault(); wasOpen.current = open; }}
          // Radix skips its own close when the opening has not been drawn yet (a busy computer), so close it here too.
          onPointerLeave={() => setOpen(false)}
          // Opening a pop-up moves focus to its first control: only keyboard focus should show the tooltip.
          onFocus={event => { if (!event.currentTarget.matches(":focus-visible")) event.preventDefault(); }}
          // A mouse is already hovering, so a click keeps it open; a tap opens or closes it. Lifting the finger already
          // closes the tooltip (as a mouse leaving does), so what counts is whether it was open when the tap began.
          onClick={event => { event.preventDefault(); event.stopPropagation(); const touch = (event.nativeEvent as PointerEvent).pointerType === "touch"; setOpen(touch ? !wasOpen.current : true); }}>
          <Info className="size-3" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={8} collisionPadding={12} className={SURFACE} data-card-tip-content>{children}</TooltipContent>
    </Tooltip>
  );
}
