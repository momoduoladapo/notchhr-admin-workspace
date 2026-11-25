# Admin Workspace — Precise Height and Alignment Fix

Use the current implementation and the attached screenshot as the exact visual reference.

This is a **surgical layout correction**.

Do not redesign anything.

Do not change any data, text, colors, typography, functionality, chart data, labels, or business logic.

The problems I am pointing out are specifically visible in the attached screenshot.

---

# 1. KPI Overview — Move the right-side content UP

This is the first issue marked in red.

Inside each KPI card, there are two content areas:

### Left side

* Label
* Main number

### Right side

* Percentage/change
* Comparison text
* Status text

The right-side content currently sits too low.

### Fix

Move the entire right-side content column upward so that its **top begins at the same vertical position as the KPI card's title/label**.

In other words:

```text
Total Employees              +12.5%
248                          vs last month
                             Growing
```

The `+12.5%` should start approximately on the same horizontal line as `Total Employees`.

Apply this consistently to:

* Total Employees
* Active Employees
* Total Departments
* New Hires
* Exits

Do NOT vertically center the right column.

Do NOT push it downward to balance the card.

It should be **top-aligned** with the left column.

### Then reduce the KPI card height

Once the right-side content has moved upward, reduce the overall KPI card height so there is no unnecessary empty space underneath.

The KPI cards should **hug their content**.

Do not preserve the old card height simply for symmetry.

---

# 2. Payroll Overview — Make the card genuinely hug its content

The Payroll Overview card is currently too tall.

Reduce its height substantially.

The bottom of the card should naturally follow the final piece of content:

```text
Upcoming Payroll
Jun 28

Payroll Runs: 6 this year
Run Payroll
```

There should NOT be a large empty vertical region between the last metric and the footer.

The card should be approximately the natural height required by:

**Header → Wallet Balance → metrics → footer/button**

Do not stretch it to the height of Workforce Growth.

---

# 3. Workforce by Department — Make the card genuinely hug its content

Do the same for Workforce by Department.

The card should naturally finish after:

**Header → donut chart + department legend → total employees/footer**

There should NOT be the large empty area underneath the total that currently exists.

The card should shrink to the natural height required by its content.

Keep the current chart and data exactly as they are.

Do not change:

* Engineering 84 / 34%
* Product 52 / 21%
* Design 45 / 18%
* Marketing 37 / 15%
* HR & Admin 30 / 12%
* 248 total
* 2026 selector

Only change the layout and height.

---

# 4. Workforce Growth — MATCH THE NEW SHORTER ROW HEIGHT

This is extremely important.

After Payroll Overview and Workforce by Department have been reduced to their natural content height, **Workforce Growth must also become the same height as those two cards.**

Do NOT allow Workforce Growth to retain its current tall height.

The three cards should form one clean row:

```text
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│ Workforce Growth │  │ Payroll Overview │  │ Workforce by     │
│                  │  │                  │  │ Department       │
│    smaller       │  │    hugs content  │  │    hugs content  │
│    card          │  │                  │  │                  │
└──────────────────┘  └──────────────────┘  └──────────────────┘
```

### Workforce Growth height rule

Its height should be determined by the newly reduced height of the Payroll Overview / Workforce by Department cards.

**Match their resulting height.**

Do not keep a taller Workforce Growth card.

Do not create a large empty area.

---

# 5. Workforce Growth — Resize the graph FOR the smaller card

Once Workforce Growth becomes shorter, the graph must be completely recalculated to fit the new available height.

This is the second major issue in the screenshot.

The current graph is too tall because it was designed for the old taller card.

When the card becomes shorter:

### The graph must also become shorter.

Reduce the graph's:

* plot height
* vertical spacing
* internal padding
* distance between axis labels
* whitespace around the graph

so the **entire graph fits naturally inside the new smaller Workforce Growth card**.

Do NOT simply crop the existing graph.

Do NOT let the graph overflow.

Do NOT let the graph dominate the card.

Do NOT preserve the old graph height.

The graph should be **responsive to the new card height**.

---

# 6. Workforce Growth — Preserve the graph's data

Even though the graph becomes shorter, absolutely preserve:

* Existing graph data
* Existing dates
* Existing values
* Existing trend line
* Existing filled area
* Existing Y-axis values
* Existing X-axis labels
* Existing 254 projected value
* Existing +12.5% growth indicator

Only change how much physical space the graph occupies.

---

# 7. Workforce Growth — Keep the graph readable

Because the card is now shorter, intelligently redistribute the available space.

The intended hierarchy should be:

```text
Workforce Growth
Headcount trend over time

graph

────────────────────
254        +12.5%
Projected next month
```

The graph should remain readable but compact.

Do not squeeze it so aggressively that the graph becomes unusable.

Use the smaller card intelligently.

---

# 8. Workforce Growth — Y-axis alignment

Keep the Y-axis labels aligned with the graph correctly.

The first Y-axis value should begin at the appropriate top of the plotting area.

Do not create a large blank gap between:

**Headcount trend over time**

and

**259**

The Y-axis should feel visually connected to the graph header.

The current red-marked Y-axis positions should be corrected as part of the graph's responsive resizing.

---

# 9. The three cards must behave as one balanced row

After the changes, the first major row should follow this principle:

### Workforce Growth

Same height as the other two cards.

### Payroll Overview

Natural content height.

### Workforce by Department

Natural content height.

The row should feel **compact, intentional and balanced**.

The cards should NOT be equal because of an arbitrary fixed height.

They should be equal because **Workforce Growth deliberately matches the natural height of the neighbouring content cards**.

---

# 10. Do NOT solve this by changing the data

Absolutely no data changes.

Do not:

* Add data
* Remove data
* Rename anything
* Change values
* Change percentages
* Change labels
* Change chart data
* Change categories
* Change dates

The current Admin data is correct.

---

# 11. Do NOT change the design system

Keep exactly the existing:

* Colors
* Purple/magenta palette
* Typography
* Border
* Radius
* Shadows
* Icons
* Buttons
* Chart colors
* Component styling

This is only a **layout, alignment and responsive sizing correction**.

---

# 12. Do not modify unrelated cards

Do not touch:

* Attendance Overview
* Workforce Demographics
* Pending Approvals
* Workforce Highlights
* Leave Summary
* Add Module
* Quick Actions
* Header
* App Launcher
* Navigation
* Authentication
* Workspace functionality

Only modify:

1. KPI Overview
2. Workforce Growth
3. Payroll Overview
4. Workforce by Department

---

# Final acceptance test

Before finishing, verify the screenshot visually against these requirements:

### KPI cards

* [ ] Right-side metrics start at the same vertical level as the card title/label.
* [ ] Right-side metrics are NOT vertically centered.
* [ ] KPI cards are shorter and hug their content.

### Main three-card row

* [ ] Payroll Overview is shorter.
* [ ] Workforce by Department is shorter.
* [ ] Both cards hug their content.
* [ ] Workforce Growth matches the resulting shorter height.
* [ ] Workforce Growth graph is resized to fit that smaller height.
* [ ] Graph does not overflow or retain its previous excessive height.
* [ ] Graph remains readable.
* [ ] Y-axis starts naturally with the graph/header.
* [ ] No unnecessary empty space remains.

### Preservation

* [ ] Zero Admin data changes.
* [ ] Zero color changes.
* [ ] Zero typography changes.
* [ ] Zero functionality changes.
* [ ] Zero unrelated card changes.

**Do not make any other changes. Fix exactly these layout problems and stop.**
