import { useEffect, useRef, type RefObject } from "react";

/**
 * Closes an open pop-up menu when the user presses anywhere outside it, or presses Escape.
 *
 * The outside press is only observed, never blocked: the element that was pressed still receives its
 * click (for example, the App Launcher opens straight away). Presses inside `containerRef` (the menu
 * and its trigger) are ignored, so the trigger can toggle the menu itself.
 * Escape closes the menu and returns focus to the first button in the container (the trigger).
 */
export function useDismiss(open: boolean, close: () => void, containerRef: RefObject<HTMLElement | null>) {
  const closeRef = useRef(close);
  closeRef.current = close;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const container = containerRef.current;
      if (container && event.target instanceof Node && container.contains(event.target)) return;
      closeRef.current();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const container = containerRef.current;
      closeRef.current();
      container?.querySelector<HTMLElement>("button")?.focus();
    };
    // Capture phase, so a handler elsewhere that stops propagation cannot keep the menu open.
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, containerRef]);
}
