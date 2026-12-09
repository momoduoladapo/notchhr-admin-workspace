// Shared interaction treatments for the Employee Overview and Bulk Upload screens.
// The Admin Workspace dashboard is the reference and is not changed.

/**
 * Light theme hover: the dashboard's neutral surface (--muted) with purple text, instead of
 * the pink accent (#fce8f5 / #d62196) that ghost and outline buttons used.
 * Dark theme restores its existing accent values from theme.css (.dark), so it is unchanged.
 */
export const LIGHT_HOVER_SCOPE = "[--accent:var(--muted)] [--accent-foreground:var(--c-purple)] dark:[--accent:#4d3865] dark:[--accent-foreground:#D62196]";

/** The same hover for pop-overs and dialogs, which render outside the themed frame. */
export const OVERLAY_HOVER_SCOPE = "[--accent:var(--muted)] [--accent-foreground:var(--c-purple)]";

/**
 * Dark theme primary buttons are light magenta, so their text is the dark magenta token (white on #f472b6 was 2.65:1).
 * The Employee Overview's module theme scope (same value as THEME_SCOPE in EmployeeModule.tsx), for modules that
 * follow the Employee Module foundation: purple-led Light theme, existing magenta-led Dark theme, restrained hover.
 */
export const MODULE_THEME_SCOPE = `[--ov-lead:var(--c-purple)] [--ov-second:var(--c-magenta)] dark:[--ov-lead:var(--c-magenta)] dark:[--ov-second:var(--c-tertiary400)] dark:[--primary:var(--c-magenta)] dark:[--primary-foreground:var(--c-magenta900)] dark:[--ring:var(--c-magenta)] ${LIGHT_HOVER_SCOPE}`;

/** Dark informational tooltip: brand foreground (#2D2640) surface, white text. */
export const DARK_TOOLTIP = "border-transparent bg-[#2D2640] text-white text-[11px] leading-relaxed shadow-xl";
