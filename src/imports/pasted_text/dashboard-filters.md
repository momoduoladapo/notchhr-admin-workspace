Update the existing Admin Workspace dashboard filters only. **Do not redesign the dashboard cards, change their existing data, colors, typography, spacing, charts, or overall layout.** This is strictly a refinement of the existing filter interaction.

### Objective

The following dashboard cards currently need time-period filtering:

* **Workforce Growth** → Monthly
* **Workforce by Department** → Yearly
* **Workforce Demographics** → Yearly
* **Attendance Overview** → Monthly / Yearly
* **Leave Summary** → Monthly / Yearly

The filters should open as a **compact mega-menu style dropdown/popover**, rather than a basic small select dropdown.

### Filter trigger

Keep the existing filter trigger in the card header.

When the user clicks the filter:

* Open a clean floating mega-menu directly below or beside the trigger.
* The menu should feel like part of the existing NotchHR design system.
* Use the same white surface, subtle border, rounded corners, typography, spacing, and shadows already established in the dashboard.
* Do not introduce gradients.
* Do not create a huge overlay.
* Do not cover unnecessary parts of the dashboard.
* The menu should be compact but have enough width to display the options comfortably.
* Keep the interaction polished and enterprise-grade.

### Workforce Growth

The filter should show:

**Time period**

* Monthly

Selecting Monthly updates the Workforce Growth graph to show monthly workforce/headcount movement.

The current selected option should be visibly active.

### Workforce by Department

The filter should show:

**Time period**

* Yearly

Allow the user to select the available year.

Example:

**Year**

* 2026
* 2025
* 2024

The selected year should control the department distribution data shown in the card.

### Workforce Demographics

Use the same filtering pattern as Workforce by Department.

**Time period**

* Yearly

Then show the available years.

Example:

**Year**

* 2026
* 2025
* 2024

The selected year controls the demographic data.

### Attendance Overview

This card supports both:

**Time period**

* Monthly
* Yearly

When **Monthly** is selected, provide the appropriate month selection.

Example:

**Period**

* Monthly
* Yearly

If Monthly is selected:

**Month**

* January
* February
* March
* April
* May
* June
* July
* August
* September
* October
* November
* December

If Yearly is selected:

**Year**

* 2026
* 2025
* 2024

Keep the menu compact and intelligently arranged.

### Leave Summary

Use exactly the same filtering model as Attendance Overview.

**Period**

* Monthly
* Yearly

Monthly → month selection.

Yearly → year selection.

### Mega-menu behavior

The important part is the interaction.

Do NOT make this look like a generic browser `<select>`.

The filter should behave like a small **design-system mega-menu/popover**:

```text
┌───────────────────────────────┐
│ Period                        │
│                               │
│ ● Monthly                     │
│ ○ Yearly                      │
│                               │
│ Month                         │
│ January   February   March    │
│ April     May       June      │
│ July      August    September │
│ October   November  December  │
└───────────────────────────────┘
```

For year-only filters:

```text
┌───────────────────────┐
│ Year                  │
│                       │
│ ● 2026                │
│ ○ 2025                │
│ ○ 2024                │
└───────────────────────┘
```

The actual layout should be more polished than this example and should use the existing NotchHR visual language.

### Important UX rules

1. **Only show relevant controls.**

   * Workforce Growth → Monthly
   * Workforce by Department → Yearly
   * Workforce Demographics → Yearly
   * Attendance → Monthly / Yearly
   * Leave Summary → Monthly / Yearly

2. **The selected filter must be obvious.**

3. **Changing the filter must immediately update the corresponding card's data/visualization.**

4. **Do not change the card dimensions when the filter opens.**

5. **Do not increase dashboard height because of the filter.**
   The menu floats above the dashboard content.

6. **Clicking outside the menu closes it.**

7. **Opening another filter automatically closes the previously open filter.**

8. **The menu must remain within the viewport.**
   If there is insufficient space below the trigger, intelligently reposition it above or toward the available side.

9. **Keep the existing card header alignment exactly as it currently is.**

10. **Do not redesign any chart.**
    This task is only about the filter interaction and filtering behavior.

### Design principle

Think of these filters as **small contextual mega-menus**, not traditional dropdowns.

The menu should feel similar to the existing **App Launcher mega-menu interaction** we have already established elsewhere in this workspace: structured, spacious enough to scan, but still compact and directly associated with the card.

Do not add unnecessary controls, analytics, settings, export options, date ranges, or new dashboard functionality.

**Implement only this filter refinement.**
