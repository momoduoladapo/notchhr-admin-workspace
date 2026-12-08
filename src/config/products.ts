// ─── Product switcher configuration ───────────────────────────────────────────
// The single place that lists the products shown in the header's product switcher.
// Change a product's name, description or destination here; the ProductSwitcher component reads this list.
//
// Destinations:
// - NotchHR is the current application, so selecting it only closes the panel.
// - NotchBooks opens its live application, NOTCHBOOKS_LIVE_URL (confirmed: https://app.notchbooks.ai), in the same tab.
//   Another environment (for example a NotchBooks test address, not yet supplied) can override it by setting
//   VITE_NOTCHBOOKS_URL when building. An override that is not an http/https address is ignored.
// - No sign-in or session is passed to NotchBooks: users sign in there separately if required.
import { env } from "./env";

export type ProductId = "notchhr" | "notchbooks";

export interface ProductDefinition {
  id: ProductId;
  name: string;
  description: string;
  /** Absolute http(s) address that opens the product, or null for the current product (selecting it only closes the panel). */
  destination: string | null;
  /** How another product's destination is opened. */
  openIn: "same-tab" | "new-tab";
}

/** Accepts only absolute http or https addresses, so a mistyped setting can never produce a broken or unsafe link. */
export function safeDestination(value: string | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

/** Live NotchBooks application, confirmed by the product owner. */
export const NOTCHBOOKS_LIVE_URL = "https://app.notchbooks.ai";

/** The product this application is. */
export const CURRENT_PRODUCT: ProductId = "notchhr";

export const PRODUCTS: ProductDefinition[] = [
  { id: "notchhr", name: "NotchHR", description: "People, HR and payroll", destination: null, openIn: "same-tab" },
  { id: "notchbooks", name: "NotchBooks", description: "Accounting and finance", destination: safeDestination(env.notchBooksUrl) ?? NOTCHBOOKS_LIVE_URL, openIn: "same-tab" },
];
