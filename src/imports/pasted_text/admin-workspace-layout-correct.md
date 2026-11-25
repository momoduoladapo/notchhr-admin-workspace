# Admin Workspace — Final Card Layout Corrections

This is a **correction pass on the CURRENT Admin Workspace implementation**.

Do not redesign the dashboard.

Do not reinterpret the requirements.

Do not change any data.

Do not change colors.

Do not change typography.

Do not change functionality.

Do not modify cards that are not listed below.

The current implementation is already close. **Only fix the following layout issues.**

---

## 1. KPI Overview — Top-align both columns and reduce card height

The content inside each KPI card currently does not align correctly.

Each KPI card has a left content column and a right content column.

Both columns must start from the **same top position**.

The right-side metric/change information must NOT be vertically centered relative to the left-side value.

### Desired structure

```text
Total Employees             +12.5%
248                         vs last month
                            Growing
```

Both columns start at the same vertical level.

After making this change, **reduce the KPI card height** so the card hugs its content.

Do not leave the old empty vertical space underneath.

The five KPI cards should remain aligned with each other, but their height should be the **minimum comfortable height required by their content**.

Do not change:

* 248
* 231
* 12
* 18
* 5
* percentages
* labels
* status text
* colors
* typography

---

# 2. Payroll Overview — Hug the content

The Payroll Overview card is currently taller than necessary.

Reduce its height so it naturally **hugs its content**.

Do not stretch it to match Workforce Growth.

Keep all existing content exactly as it is:

* Wallet Balance
* ₦12,450,000
* Payroll Value
* Emp. Payments
* Failed Payments
* Upcoming Payroll
* Payroll Runs
* Run Payroll

Only correct:

* vertical spacing
* card height
* internal distribution of available space

The card should end shortly after its actual content.

Do NOT leave a large empty area underneath the content.

---

# 3. Workforce by Department — Hug the content

Apply the same principle to Workforce by Department.

The card should naturally end after:

**Header → chart → legend → total**

Remove unnecessary empty vertical space.

Keep the existing:

* 2026 selector
* donut chart
* Engineering
* Product
* Design
* Marketing
* HR & Admin
* counts
* percentages
* 248 total across 5 departments

Do not modify any of those values.

Only make the card height and internal spacing more efficient.

---

# 4. Workforce Growth — Rebalance the graph after the neighbouring cards become shorter

Because Payroll Overview and Workforce by Department will now be shorter, the Workforce Growth card needs to use its available vertical real estate intelligently.

Do NOT simply keep the old graph dimensions.

The Workforce Growth graph should **expand vertically to use the newly available space inside the card** while maintaining comfortable proportions.

The graph should feel large, clean and intentional.

Do not change:

* graph data
* dates
* values
* trend
* Y-axis values
* line
* area treatment
* colors

Only adjust its layout and dimensions.

---

# 5. Workforce Growth — Align Y-axis with card header

There is a specific alignment issue.

The Y-axis labels currently begin lower than the card title.

Fix this.

The chart's Y-axis/plot area should begin on the appropriate horizontal line so that the **first Y-axis label aligns visually with the card's header/title starting area**.

The relationship should feel deliberate:

```text
Workforce Growth       259
                       |
                       |
                       |       graph
                       |
```

Do not move the card title.

Do not change the Y-axis labels.

Do not change their values.

This is purely a positioning/alignment correction.

---

# 6. Workforce Demographics — Match Workforce by Department

The Workforce Demographics card should use the **same visual composition as Workforce by Department**.

The intended hierarchy is:

**Header**

↓

**Large distribution visualization**

↓

**Legend / breakdown**

↓

**Existing supporting footer information**

The graph should be the primary visual element.

Do not squeeze the graph into a small corner.

Give it proper real estate.

The card should feel like the same component family as Workforce by Department.

### Important

The data remains unchanged.

The existing demographic tabs remain:

* Gender
* Age
* Location
* Employment

Do not add or remove tabs.

---

# 7. Workforce Demographics — Tabs must match Workforce Highlights

The demographic tabs should visually match the tabs used in **Workforce Highlights**.

Use Workforce Highlights as the exact component reference.

Match:

* pill shape
* height
* padding
* spacing
* font size
* active state
* inactive state
* alignment
* visual weight

The tabs should look like they come from the **same shared component**.

Do not change what the tabs do.

Do not change the labels.

Do not change the underlying demographic data.

---

# 8. Important card sizing rule

Do NOT force every card to have the same height.

Use:

**Content → natural height → available real estate → balanced layout**

rather than:

**Fixed height → force content into it**

Cards with less content should be shorter.

Cards with charts that require more room should be taller.

Cards should have enough breathing room without creating large empty areas.

---

# 9. Do not compensate by changing other cards

Do NOT modify other cards simply to make the dashboard grid look symmetrical.

Do not increase the height of another card just because one card changed.

Do not move unrelated cards.

Do not redesign the dashboard.

Only make the five specified cards behave correctly.

---

# 10. Absolute preservation rules

This is critical.

### DO NOT CHANGE DATA

No changes to:

* numbers
* percentages
* names
* labels
* dates
* categories
* metrics
* chart data
* status values

### DO NOT CHANGE DESIGN TOKENS

No changes to:

* purple
* magenta
* semantic colors
* backgrounds
* borders
* typography
* icon colors

### DO NOT CHANGE FUNCTIONALITY

No changes to:

* buttons
* tabs
* selectors
* interactions
* charts
* navigation
* app launcher
* workspace management
* authentication
* business logic

---

# Scope

ONLY fix:

1. KPI Overview alignment + height
2. Payroll Overview height
3. Workforce by Department height
4. Workforce Growth graph sizing
5. Workforce Growth Y-axis alignment
6. Workforce Demographics graph composition
7. Workforce Demographics tab styling

Everything else stays exactly as it is.

---

# Final acceptance criteria

Before finishing, verify:

* [ ] KPI left/right columns align at the top.
* [ ] KPI cards are shorter and hug their content.
* [ ] Payroll Overview hugs its content.
* [ ] Workforce by Department hugs its content.
* [ ] Workforce Growth graph expands appropriately into the available space.
* [ ] Workforce Growth Y-axis labels align correctly with the card header area.
* [ ] Workforce Demographics graph follows the Workforce by Department composition.
* [ ] Workforce Demographics tabs look like Workforce Highlights tabs.
* [ ] No Admin data changed.
* [ ] No colors changed.
* [ ] No typography changed.
* [ ] No unrelated cards changed.
* [ ] No functionality changed.

**This is a surgical layout correction. Make the changes above and stop.**
