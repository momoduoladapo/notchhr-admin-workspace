// ─── Brand tokens ─────────────────────────────────────────────────────────────
export const C = {
  purple:       "var(--c-purple)",
  purpleIcon:   "var(--brand-purple-icon)",
  purpleAccent: "var(--brand-purple-accent)",
  purple100:    "var(--c-purple100)",
  purple200:   "var(--c-purple200)",
  purple300:   "var(--c-purple300)",
  purple800:   "var(--c-purple800)",
  /** Selected/active items: brand purple in light mode, light lavender in dark mode so it stays readable. */
  selectedText:   "var(--primary-text)",
  selectedBg:     "var(--selected-bg)",
  selectedBorder: "var(--selected-border)",
  magenta:     "var(--c-magenta)",
  magenta100:  "var(--c-magenta100)",
  magenta200:  "var(--c-magenta200)",
  magenta800:  "var(--c-magenta800)",
  magenta900:  "var(--c-magenta900)",
  tertiary50:  "var(--c-tertiary50)",
  tertiary100: "var(--c-tertiary100)",
  tertiary200: "var(--c-tertiary200)",
  tertiary300: "var(--c-tertiary300)",
  tertiary400: "var(--c-tertiary400)",
  tertiary:    "var(--c-tertiary)",
  tertiary600: "var(--c-tertiary600)",
  tertiary700: "var(--c-tertiary700)",
  tertiary800: "var(--c-tertiary800)",
  tertiary900: "var(--c-tertiary900)",
  white:       "var(--c-white)",
  bg:          "var(--c-bg)",
};

export const S = {
  success:    "var(--s-success)",
  success50:  "var(--s-success50)",
  success100: "var(--s-success100)",
  error:      "var(--s-error)",
  error50:    "var(--s-error50)",
  error100:   "var(--s-error100)",
  warning:    "var(--s-warning)",
  warning50:  "var(--s-warning50)",
  warning100: "var(--s-warning100)",
  info:       "var(--s-info)",
  info50:     "var(--s-info50)",
  info100:    "var(--s-info100)",
};

// ─── Types ────────────────────────────────────────────────────────────────────
export type PlanId = "basic" | "standard" | "premium";
export type ScenarioId = 1 | 2 | 3;
export type ViewMode = "desktop" | "tablet" | "mobile";

/**
 * KPI card corner radius. Inner pages (listings, management and operational pages) use 8px;
 * workspace dashboards and module Overview pages keep their original 4px.
 * New pages get the inner radius by default; dashboards and overviews opt in to "overview".
 */
export const KPI_CARD_RADIUS = { inner: "rounded-[8px]", overview: "rounded-[4px]" } as const;
export type KpiSurface = keyof typeof KPI_CARD_RADIUS;

// ─── Module availability per plan ─────────────────────────────────────────────
export const MODULES: Record<PlanId, Set<string>> = {
  basic:    new Set(["employee","attendance","payroll","meetings","announcements","requisitions","approvals"]),
  standard: new Set(["employee","attendance","events","payroll","leave","announcements","grievance","confirmation","requisitions","exit","promotions","approvals","documents"]),
  premium:  new Set(["employee","attendance","events","payroll","leave","announcements","grievance","confirmation","requisitions","exit","promotions","approvals","documents","performance","learning","elearning","talent","safety","enps","volunteering"]),
};
export const has = (plan: PlanId, mod: string) => MODULES[plan].has(mod);

// ─── Plan + Scenario meta ──────────────────────────────────────────────────────
export const PLAN_META: Record<PlanId, { label: string; short: string; tagBg: string; tagFg: string }> = {
  basic:    { label: "HR Basic + Payroll", short: "Basic",    tagBg: S.success50, tagFg: S.success },
  standard: { label: "HR Standard",        short: "Standard", tagBg: S.info50,    tagFg: S.info    },
  premium:  { label: "HR Premium",         short: "Premium",  tagBg: C.purple100, tagFg: C.purple  },
};
export const SCENARIO_META: Record<ScenarioId, { label: string; sub: string; tagBg: string; tagFg: string }> = {
  1: { label: "HR Admin",        sub: "Full data",      tagBg: S.success50, tagFg: S.success },
  2: { label: "Newly Uploaded",  sub: "Employee data",  tagBg: S.info50,    tagFg: S.info    },
  3: { label: "Newly Onboarded", sub: "No data",        tagBg: S.warning50, tagFg: S.warning },
};
