# NOTCHHR — EMPLOYEE MODULE REDESIGN

Design and implement a completely polished **Employee Module** inside the existing NotchHR application.

The uploaded screenshot is the **structural and information-architecture reference only**. Use it to understand the existing Employee module, its navigation relationship, information hierarchy, and available data.

Do NOT simply copy the visual styling of the screenshot.

Use the **existing NotchHR Design System already established in this project** as the single visual source of truth.

---

## 1. EMPLOYEE MODULE STRUCTURE

The Employee module contains exactly these **13 sub-modules**:

1. All Employees
2. Department
3. Branch
4. Business Unit
5. Division
6. Add Employee
7. Setup Teams
8. Bonuses
9. Deductions
10. Tax Reliefs
11. Benefits
12. Cadre
13. Employee Transfer

These are the Employee module's navigation items.

Do not add additional Employee sub-modules.

Do not remove any of these sub-modules.

Do not rename them.

---

# 2. EMPLOYEE MODULE LANDING PAGE

The Employee module landing page should act as the **overview/dashboard for the entire Employee module**.

The page should immediately communicate:

* Overall workforce status
* Employee counts
* Recently onboarded employees
* Workforce strength
* Workforce diversity

Use a modern, clean SaaS dashboard composition.

The page should feel significantly more refined than the supplied legacy screenshot while retaining the same underlying information architecture.

---

# 3. EMPLOYEE MODULE NAVIGATION

The Employee module should be visually identifiable as the currently active primary module.

Its 13 sub-modules should appear underneath it as the Employee module's navigation.

Use the existing application navigation pattern from the project.

### Sub-navigation

Display exactly:

* All Employees
* Department
* Branch
* Business Unit
* Division
* Add Employee
* Setup Teams
* Bonuses
* Deductions
* Tax Reliefs
* Benefits
* Cadre
* Employee Transfer

Use clear active-state treatment for the current page.

Do not create unnecessary nested navigation.

---

# 4. PAGE HEADER

Create a clean page header containing:

### Breadcrumb

Home icon → Employee

### Page title

**Employee**

The header should feel compact and purposeful.

Do not add an invented description or marketing copy.

---

# 5. OVERALL WORKFORCE SUMMARY

Create a prominent **Overall** summary section.

Use exactly the available data.

Create six compact statistic cards:

### Card 1

**211**

Total Employees

### Card 2

**0**

Employees on Leave

### Card 3

**196**

Active Employees

### Card 4

**9**

Terminated Employees

### Card 5

Use the supplied value/data exactly as provided for:

**Incomplete Onboarding**

The current supplied data does not contain a number for this metric.

Therefore:

**DO NOT INVENT A NUMBER.**

### Card 6

**35**

Outsourced Employees

---

## Summary Card Design

Use the existing NotchHR design system.

Cards should be:

* Compact
* Clean
* Light
* Highly scannable
* Consistently aligned
* Rounded
* Subtle
* Spacious without being oversized

Use small contextual icons.

Use NotchHR brand colors appropriately:

**Primary:** #440F7C
**Accent:** #D62196
**White:** #FFFFFF

Do not introduce unrelated colors.

Do not use gradients.

---

# 6. RECENTLY ONBOARDED EMPLOYEES

Create a dedicated card/section titled:

**Recently Onboarded Employees**

Include:

**View all**

The "View all" action should link to:

`/employee/all-employees`

Display these six employees exactly as supplied:

### Employee 1

**HF**

Hannah Ferdi

Software Engineer

### Employee 2

**GG**

Gemini Gem

No Job Role

### Employee 3

**GS**

Grace Shark

No Job Role

### Employee 4

**JC**

Joy Chuks

Test Job Role

### Employee 5

**JJ**

Joy Joe

No Job Role

### Employee 6

**DF**

dfefgrth fgrfgtrr

No Job Role

---

## Employee Presentation

Use compact employee identity cards or a horizontal employee list.

For employees without photographs, use their supplied initials:

HF
GG
GS
JC
JJ
DF

Use the existing NotchHR avatar treatment from the design system.

Do not generate employee photographs.

Do not change the names.

Do not correct the supplied names.

Do not invent job roles.

---

# 7. ORGANIZATION STAFF STRENGTH

Create a dashboard card titled:

**Organization Staff Strength**

Use a clean data-visualization treatment consistent with the NotchHR Design System.

The supplied screenshot contains a staff-strength chart, so preserve this information architecture.

However:

**Do not fabricate additional values that were not supplied.**

Where the existing project/database already provides the chart data, use that data.

Where data is unavailable, design the chart container/state without inventing statistics.

Do not create fake numbers merely to make the chart look complete.

---

# 8. DIVERSITY REPORTS

Create a dashboard card titled:

**Diversity Reports**

Use the supplied data exactly:

**2**
Total count

**150**
Total Male count

**59**
Total Female count

**0.95**
Total Percentage

**71.09**
Total Male Percentage

**27.96**
Total Female Percentage

Present the information using a clean, modern visualization.

A donut/ring visualization may be used if appropriate.

The visualization must represent only the supplied data.

Do not invent demographic categories.

Do not invent additional percentages.

Do not change the supplied values.

---

# 9. DATA ACCURACY — ABSOLUTE RULE

The data supplied in this prompt is the source of truth.

### DO NOT:

* Add data
* Remove data
* Rewrite names
* Correct names
* Invent statistics
* Invent employee records
* Invent job roles
* Invent chart values
* Change percentages
* Change employee counts
* Add fictional employees
* Add fictional modules
* Add fictional dashboard metrics

If information is missing, show an appropriate empty/undefined state instead of inventing information.

---

# 10. DESIGN SYSTEM

Use the **existing NotchHR Design System already established in this project**.

Typography:

**Poppins**

Brand colors:

**#440F7C**
Primary purple

**#D62196**
Accent magenta

**#FFFFFF**
White

Use the existing text, border, surface, icon, spacing, radius, button, table, card, and navigation tokens from the project's design system.

Do not create a competing design system.

Do not introduce arbitrary colors.

Do not use gradients.

---

# 11. VISUAL DIRECTION

The Employee module should feel like a modern enterprise SaaS product.

Prioritize:

* Clear hierarchy
* Compact information density
* Excellent whitespace
* Strong alignment
* Content-first layout
* Minimal visual noise
* Consistent card proportions
* Clear interaction states
* Professional data visualization
* Responsive behavior

Avoid making the page unnecessarily decorative.

The employee data is the hero of the interface.

---

# 12. DESKTOP LAYOUT

Design primarily for a **1440px desktop viewport**.

Use the existing NotchHR application shell.

Recommended hierarchy:

**Application navigation**

↓

**Breadcrumb / Employee header**

↓

**Overall workforce summary**

↓

**Recently Onboarded Employees**

↓

**Organization Staff Strength + Diversity Reports**

Use a responsive grid rather than manually positioned elements.

The layout should remain balanced when the viewport changes.

---

# 13. RESPONSIVE DESIGN

The Employee module must work across:

### Desktop

Full navigation + dashboard grid.

### Tablet

Adapt the navigation and dashboard cards while preserving hierarchy.

### Mobile

Convert dashboard cards into a single-column or appropriately responsive layout.

Do not hide employee data simply to make the layout easier.

---

# 14. INTERACTION

Make the Employee module functional as a real application experience.

### Navigation

Each of the 13 sub-modules should be clickable.

### View all

"View all" should navigate to:

`/employee/all-employees`

### Employee records

Recently onboarded employees should behave like interactive employee records if the existing application architecture supports this.

### Dashboard cards

Use appropriate hover/focus states without excessive animation.

Maintain accessibility and keyboard focus states.

---

# 15. ACCESSIBILITY

Follow **WCAG 2.2 AA** principles.

Ensure:

* Sufficient text contrast
* Visible focus states
* Keyboard-accessible controls
* Proper semantic hierarchy
* Accessible navigation
* Clear interactive states
* Icons never communicate information without supporting text

---

# 16. IMPORTANT DESIGN RULE

The uploaded screenshot is a **reference for the existing Employee module**, not a command to reproduce its outdated visual treatment.

Modernize the experience using our current NotchHR Design System while preserving the actual Employee module structure and supplied data.

The result should look like:

**NotchHR's current design system applied to a mature enterprise Employee Management module.**

It should feel polished, modern, compact, scalable, and production-ready.

## FINAL RULE

**USE THE DATA PROVIDED.**

**USE THE EXISTING NOTCHHR DESIGN SYSTEM.**

**DO NOT INVENT DATA.**

**DO NOT REMOVE DATA.**

**DO NOT ADD EMPLOYEE SUB-MODULES.**

**DO NOT CHANGE THE SUPPLIED EMPLOYEE INFORMATION.**
