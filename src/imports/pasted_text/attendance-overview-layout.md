# Attendance Overview — Improve Layout Using the Approved Leave Summary Structure

Update the existing **Attendance Overview** card.

The current Attendance Overview design is too limited for the amount of attendance data we need to display.

Use the **current Leave Summary card structure as the visual/layout reference** because it provides better real estate for a data-heavy card.

This is a **layout and data-organisation improvement**, not a redesign of the Admin Workspace design system.

## 1. Keep the existing design system

Maintain the current Admin Workspace design system exactly:

* Existing colours
* Existing typography
* Existing card radius
* Existing borders
* Existing spacing language
* Existing icon style
* Existing donut-chart treatment
* Existing controls
* Existing overall visual language

Do not introduce new colours or a different visual style.

---

# 2. Attendance Overview header

The card title remains:

**Attendance Overview**

Add/retain the period controls:

**June**
**2026**

Use the same compact period-selector treatment already used by Leave Summary.

The Attendance Overview must continue supporting the existing:

* Monthly
* Yearly

filter behaviour.

---

# 3. Use the Leave Summary layout as the structural reference

Use the same general spatial logic as the current Leave Summary:

### Left side

Use the donut chart as the primary attendance visual.

The donut should represent:

* Present
* Late
* Very Late
* Absent

Keep the clean donut style already established in the workspace.

### Center of donut

Use the attendance percentage as the primary figure.

For the supplied data, display:

**64.8%**

The supporting label should be:

**Average Hours Per Day**

Do not invent another percentage.

---

# 4. Right-side attendance legend

Use the right side for the attendance-status breakdown.

Display these four categories:

**Present**

**Late**

**Very Late**

**Absent**

Keep the same clean legend treatment currently used by both Attendance Overview and Leave Summary:

* coloured indicator
* category name
* corresponding value
* optional percentage/status indicator where actual data exists

Do not invent numerical values for these categories.

---

# 5. Additional attendance metrics

The card contains additional attendance information that should be accommodated without making the card feel cramped.

Use the available card real estate intelligently.

The supplied data is:

### Total Man Hours

**1278849**

### Average Hours Per Day

**64.8%**

### Average Hours For Lateness

**1278849**

### Present

**1278849**

### Staff Late for this month

Use this as the supporting attendance-lateness metric/section.

The supplied source data contains the exact value:

**1278849**

Where the source data does not clearly associate a number with a particular label, **do not invent or reinterpret the number**.

Preserve the supplied data rather than making assumptions.

---

# 6. Important: do not create a cramped footer

Do NOT reproduce the current Attendance Overview structure where the card has:

* donut
* legend
* then several unrelated metrics squeezed into a bottom row

Instead, use the additional vertical and horizontal space created by the Leave Summary-style structure.

The card should feel intentionally designed for **data density**.

The information should have enough breathing room to remain immediately readable.

---

# 7. Suggested information hierarchy

The visual hierarchy should be:

**Attendance Overview**

`June 2026`

↓

**Donut + attendance breakdown**

↓

**Supporting attendance metrics**

The donut and attendance status breakdown remain the primary visual.

The additional metrics should be secondary information and should not overpower the main attendance visual.

---

# 8. Do not increase the card unnecessarily

Use the existing dashboard grid and available card real estate.

Do not arbitrarily make the card extremely tall.

Instead:

* use the available width intelligently
* allow the content to determine the necessary internal spacing
* avoid cramped rows
* avoid excessive empty space
* maintain alignment with neighbouring dashboard cards

The goal is **better information density, not a larger card**.

---

# 9. Exact approved data

Use the following data exactly:

**Attendance Overview**

**June**

**2026**

**1278849**
Total Man Hours

**64.8%**
Average Hours Per Day

**1278849**
Average Hours For Lateness

**1278849**
Present

**Late**

**Very Late**

**Absent**

**Staff Late for this month**

Do not change the supplied values.

Do not create replacement numbers.

Do not fabricate attendance counts.

---

# 10. Final design direction

Think of the current **Leave Summary card** as the approved example of how a data-heavy card should use its real estate.

Apply that same level of cleanliness to **Attendance Overview**.

The result should feel like:

**Attendance Overview**

[ June ] [ 2026 ]

┌─────────────────────────────────────────────┐
│                                             │
│     DONUT              Present        …     │
│     64.8%              Late           …     │
│     Avg Hours          Very Late      …     │
│     Per Day            Absent         …     │
│                                             │
│     Supporting attendance metrics           │
│     Total Man Hours     Average Lateness    │
│                                             │
└─────────────────────────────────────────────┘

This is only an **information-architecture/layout direction**, not a request to literally reproduce this ASCII layout.

The most important requirement is:

**Keep the current NotchHR design system, but give Attendance Overview enough intelligent real estate to display all of its data cleanly, using the Leave Summary card as the structural inspiration.**

Do not change unrelated cards.
