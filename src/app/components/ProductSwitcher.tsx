// ─── Product switcher ─────────────────────────────────────────────────────────
// Grid button beside the NotchHR logo that opens an "Apps" panel for moving between NotchHR and NotchBooks.
// Products, descriptions and destinations come from src/config/products.ts, so this component never needs editing
// to change where a product opens. It manages its own open state: the button toggles the panel, and a click
// outside, the Escape key, or focus leaving the switcher closes it.
import { useEffect, useId, useRef, useState } from "react";
import { BookOpen, Check, Grip, Users } from "lucide-react";
import { CURRENT_PRODUCT, PRODUCTS, type ProductDefinition, type ProductId } from "@/config/products";
import { C } from "../tokens";

const PRODUCT_ICONS: Record<ProductId, { icon: React.ElementType; background: string }> = {
  notchhr: { icon: Users, background: C.purple },
  notchbooks: { icon: BookOpen, background: C.magenta },
};

function openProduct(product: ProductDefinition) {
  if (!product.destination) return;
  if (product.openIn === "new-tab") window.open(product.destination, "_blank", "noopener,noreferrer");
  else window.location.assign(product.destination);
}

export function ProductSwitcher({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const panelId = useId();
  const headingId = useId();

  const close = (returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };

  // Close on a click outside the switcher, or on Escape, while the panel is open.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.stopPropagation(); close(true); }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => { document.removeEventListener("pointerdown", onPointerDown); document.removeEventListener("keydown", onKeyDown); };
  }, [open]);

  // When the panel opens, move focus to the current product so keyboard users start in the list.
  useEffect(() => {
    if (!open) return;
    const index = Math.max(0, PRODUCTS.findIndex(product => product.id === CURRENT_PRODUCT));
    itemRefs.current[index]?.focus();
  }, [open]);

  const moveFocus = (event: React.KeyboardEvent, index: number) => {
    const last = PRODUCTS.length - 1;
    const next = event.key === "ArrowDown" ? (index === last ? 0 : index + 1)
      : event.key === "ArrowUp" ? (index === 0 ? last : index - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : null;
    if (next === null) return;
    event.preventDefault();
    itemRefs.current[next]?.focus();
  };

  const select = (product: ProductDefinition) => {
    if (product.id === CURRENT_PRODUCT) { close(true); return; } // already here: no reload or redirect
    if (!product.destination) return; // not available yet: nothing to open
    close(false);
    openProduct(product);
  };

  const size = compact ? 32 : 36;

  return (
    <div
      ref={rootRef}
      className="relative flex flex-shrink-0 items-center"
      onBlur={event => { if (open && !rootRef.current?.contains(event.relatedTarget as Node | null) && event.relatedTarget) close(false); }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-label="Switch product"
        title="Apps"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen(current => !current)}
        className="flex items-center justify-center rounded-full transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--c-purple)]"
        style={{ width: size, height: size, background: open ? C.purple100 : "transparent" }}
      >
        <Grip size={compact ? 16 : 18} style={{ color: open ? C.purpleAccent : C.tertiary }} aria-hidden="true" />
      </button>

      {open && (
        <div
          id={panelId}
          role="menu"
          aria-labelledby={headingId}
          className="absolute left-0 top-[calc(100%+10px)] z-50 w-[320px] max-w-[calc(100vw-16px)] rounded-xl border p-2 font-['Poppins'] shadow-lg"
          style={{ background: "var(--c-white)", borderColor: "var(--c-border-solid)", boxShadow: "0 12px 32px rgba(68,15,124,0.14)" }}
        >
          <p id={headingId} className="px-2 pb-2 pt-1 text-[13px] font-semibold" style={{ color: C.tertiary }}>Apps</p>
          <div className="grid gap-1">
            {PRODUCTS.map((product, index) => {
              const current = product.id === CURRENT_PRODUCT;
              const unavailable = !current && !product.destination;
              const { icon: Icon, background } = PRODUCT_ICONS[product.id];
              return (
                <button
                  key={product.id}
                  ref={element => { itemRefs.current[index] = element; }}
                  type="button"
                  role="menuitemradio"
                  aria-checked={current}
                  aria-disabled={unavailable || undefined}
                  aria-label={`${product.name}, ${product.description}${current ? ", current product" : unavailable ? ", not available yet" : ""}`}
                  onClick={() => select(product)}
                  onKeyDown={event => moveFocus(event, index)}
                  className={`flex min-h-[56px] w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--c-purple)] ${current ? "" : unavailable ? "cursor-not-allowed" : "hover:bg-muted"}`}
                  style={{ background: current ? C.purple100 : "transparent" }}
                >
                  <span className="flex size-9 flex-shrink-0 items-center justify-center rounded-lg" style={{ background, opacity: unavailable ? 0.55 : 1 }} aria-hidden="true">
                    <Icon size={18} color="#FFFFFF" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-semibold" style={{ color: current ? C.purpleAccent : C.tertiary }}>{product.name}</span>
                    <span className="block text-[12px]" style={{ color: C.tertiary400 }}>{product.description}</span>
                    {unavailable && <span className="mt-0.5 block text-[11px] font-medium" style={{ color: C.tertiary400 }}>Not available yet</span>}
                  </span>
                  {current && <Check size={18} className="flex-shrink-0" style={{ color: C.purpleAccent }} aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
