# NOTCHHR APP DRAWER — ICON STYLING UPDATE

Update the **NotchHR application drawer / app launcher icons** across the application.

I have uploaded a screenshot showing the current app drawer.

### IMPORTANT: USE THE UPLOADED SCREENSHOT AS THE VISUAL REFERENCE

The icons I marked in **red** in the screenshot are the **master styling reference**.

Study the exact visual treatment of those highlighted icons and apply that same design language consistently to the majority of icons in the app drawer.

**Do not redesign the icon meanings.**

**Do not replace the app drawer.**

**Do not change the module names.**

**Do not change the navigation structure.**

This is specifically an **icon styling and consistency update**.

---

# 1. MASTER ICON REFERENCE

Use the **red-marked icons in the uploaded screenshot** as the primary reference.

Match their:

* icon container shape
* container size
* corner/radius treatment
* background treatment
* icon scale
* icon-to-container spacing
* stroke/weight
* visual softness
* contrast
* relationship between icon and label
* overall visual density

The highlighted icons should establish the **master component style** for the app drawer.

Do not interpret the red marking itself as part of the design.

The red markings are only annotations showing which icons to study.

---

# 2. ICON CONTAINER

Create a reusable **App Drawer Icon** component.

Each module should have:

**Icon container**

↓

**Module name**

The icon container should use the same visual proportions and treatment visible in the highlighted reference icons.

Keep the containers compact and consistent.

Do not create oversized icon tiles.

Do not use large square cards behind every icon.

The icon should feel like a **small premium application launcher tile**, not a dashboard statistic.

---

# 3. ICON STYLE

Use simple, highly legible icons.

The icons should have a consistent visual language:

* clean
* modern
* minimal
* polished
* enterprise SaaS
* consistent stroke weight
* visually balanced
* easy to recognize at small sizes

Preserve the semantic meaning of each existing icon.

For example:

* Dashboard → dashboard/home symbol
* Events → event/calendar symbol
* Volunteer → people/community symbol
* Employee → person symbol
* Confirmation → check/confirmation symbol
* ENPS → survey/check symbol
* Payments → payment/money symbol
* Attendance → attendance/time symbol
* Leave → leave/flight/time-off symbol
* Performance → performance/trend symbol
* Recruitment → recruitment/work symbol
* Requisition → request/tool symbol
* Meetings → meetings/group symbol
* Health → health/medical symbol
* Reports → analytics/chart symbol
* Settings → settings/gear symbol

The exact existing icon meaning should remain intact.

---

# 4. COLOR SYSTEM

Adapt the icon styling to the established NotchHR design system.

Primary:

**#440F7C**

Accent:

**#D62196**

White:

**#FFFFFF**

Use the same restrained color relationships demonstrated by the red-marked reference icons.

Do not introduce random colors.

Do not introduce gradients.

Do not turn every icon into a different bright color.

The drawer should feel like **one coherent icon system**.

If the reference icons use subtle tonal differences between the icon and its container, reproduce that relationship using the NotchHR purple/pink palette.

---

# 5. DO NOT MAKE EVERY ICON IDENTICAL

Consistency does NOT mean every icon must have exactly the same color treatment.

Maintain the visual system while allowing subtle variation where appropriate.

The important thing is that all icons feel like they belong to the same component family.

Think:

**same component system → different semantic icon**

not:

**same icon → different random colors**

---

# 6. APP DRAWER LAYOUT

Keep the existing app drawer structure and module names.

Do not change the information architecture.

Maintain the existing modules.

Maintain their existing navigation destinations.

Only improve the visual treatment of the icons.

The drawer should feel organized and premium.

Use consistent:

* icon size
* icon container size
* spacing
* label spacing
* grid alignment
* row/column rhythm

Avoid uneven icon positioning.

---

# 7. LABELS

Keep the existing module names exactly as they currently appear.

Examples include:

**Dashboard**

**Events**

**Volunteer**

**Employee**

**Confirmation**

**ENPS**

**Payments**

**Attendance**

**Leave**

**Performance**

**Recruitment**

**Requisition**

**Meetings**

**Health**

**Reports**

**Settings**

Do not rename labels.

Do not abbreviate them unnecessarily.

Labels should remain visually secondary to the icon but highly readable.

---

# 8. ACTIVE / HOVER / INTERACTION STATES

Create proper states for every app-drawer icon.

### Default

Use the normal styling established by the screenshot reference.

### Hover

Introduce a subtle increase in emphasis:

* slightly stronger container treatment
* subtle background change
* slight icon contrast increase

Do not use dramatic animation.

### Active

The currently selected application/module should have a clearly distinguishable state using the NotchHR primary/accent system.

It must still look like the same icon component.

### Pressed

Provide a subtle pressed state.

Keep interactions fast and restrained.

---

# 9. ICON SIZING

Use a consistent icon scale throughout the drawer.

The icon should have enough breathing room inside its container without appearing tiny.

Do not allow some icons to visually dominate simply because their SVG has more internal whitespace.

Normalize the visual size of the glyphs.

For example:

A complex icon and a simple icon should occupy approximately the same perceived visual area.

---

# 10. SVG / ICON NORMALIZATION

Where existing SVG icons are being reused:

* normalize their viewBox
* normalize visual scale
* normalize stroke weight where possible
* center them correctly
* remove unnecessary internal whitespace
* preserve their semantic shape

Do not distort icons.

Do not stretch icons horizontally or vertically.

Do not replace an existing icon with an unrelated symbol simply for aesthetics.

---

# 11. APP DRAWER COMPONENT

Create a reusable component conceptually equivalent to:

**AppDrawerItem**

Structure:

```text
┌──────────────┐
│              │
│     ICON     │
│              │
└──────────────┘
     Module
```

The exact dimensions should be derived from the uploaded reference screenshot rather than invented arbitrarily.

Every app drawer item should use this same underlying component.

This ensures future modules automatically inherit the same icon treatment.

---

# 12. DO NOT COPY LEGACY STYLING

The screenshot contains the current application's existing UI.

Do not blindly reproduce every visual characteristic from it.

Only use the **red-marked icons** as the specific styling reference.

Adapt their visual language to our current NotchHR design system:

**#440F7C + #D62196 + #FFFFFF + Poppins**

The result should feel like a **refined evolution of the existing NotchHR application**, not a screenshot recreation.

---

# 13. GLOBAL CONSISTENCY

Apply this icon system consistently anywhere the **app drawer / application launcher** appears.

If the application has:

* desktop app drawer
* expanded application launcher
* compact launcher
* navigation app grid
* module picker

use the same App Drawer Icon component wherever appropriate.

Do not create multiple competing icon styles.

---

# 14. FINAL QUALITY BAR

The finished app drawer should look like a professionally designed enterprise SaaS application.

The user should immediately perceive:

**One icon system.**

**One visual language.**

**One NotchHR design system.**

The red-marked icons in the uploaded screenshot are the **master visual reference** for the icon treatment.

Everything else should be adapted to that style.

### DO NOT:

* change module names
* change navigation
* change functionality
* remove modules
* add modules
* change icon meanings
* use gradients
* introduce random colors
* use oversized cards
* use inconsistent icon sizes
* use unrelated illustration styles
* copy the screenshot's entire layout
* copy the sidebar
* treat the red annotation as part of the design

### DO:

* study the red-marked icons
* reproduce their visual treatment
* create a reusable icon component
* apply it consistently across the app drawer
* normalize icon sizing
* preserve semantic meaning
* use the NotchHR design system
* maintain excellent spacing and alignment
* provide polished hover/active states
* keep the overall result compact and premium
