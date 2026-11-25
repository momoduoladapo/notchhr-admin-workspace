# Make the App Launcher Subscription Data Realistic

We are refining the existing **My Subscription & Module** App Launcher popup.

The current layout is already good and should be preserved.

**Do NOT redesign the popup.**

Keep the existing:

* mega-menu layout
* section widths
* spacing
* typography
* colours
* icons
* carousel
* card styling
* module tile styling
* upgrade panel
* support CTA

This task is about making the **data and behaviour realistic and logically correct**.

---

## 1. Available Modules must depend on the selected plan

The Available Modules section must NOT be a static list.

It must be calculated from:

**All modules available in NotchHR**
minus
**modules already included in the selected subscription**

Therefore, when the carousel changes subscription, the Available Modules section must change automatically.

### Premium

Premium has access to **ALL NotchHR modules**.

Therefore:

**Premium → all modules subscribed → 0 modules available to upgrade**

Do NOT show fake locked modules such as:

* Safety & Risk
* e-NPS
* Volunteering
* +21 more

when Premium is selected.

Instead, when Premium is selected, replace the Available Modules content with a clean state such as:

**All Modules Included**

or equivalent wording consistent with the existing design.

The purpose is to communicate clearly that Premium already contains the complete module catalogue.

---

## 2. Basic and Standard

For lower plans, calculate Available Modules dynamically.

For example:

**HR Basic**

Subscribed Modules:

* modules included in Basic

Available Modules:

* modules that exist in NotchHR
* but are NOT included in Basic

**HR Standard**

Subscribed Modules:

* modules included in Standard

Available Modules:

* modules that exist in NotchHR
* but are NOT included in Standard

Do not manually duplicate the same module into both lists.

---

## 3. The carousel controls the entire data context

The existing carousel remains the mechanism for switching subscriptions.

For example:

**1 of 3 subscriptions**
→ Basic

**2 of 3 subscriptions**
→ Standard

**3 of 3 subscriptions**
→ Premium

When switching subscriptions, update ALL relevant information:

* Plan name
* Active status
* Employee usage
* Employee allocation
* Usage percentage
* Renewal date
* Subscribed Modules
* Available Modules
* Assigned employee preview

Everything inside the popup should represent the currently selected subscription.

---

# 4. Add a small employee preview to the Current Plan section

The first section currently contains:

* Current Plan
* Employee Usage
* Renewal Date
* Manage Subscription
* Carousel

Keep all of that.

Add a **small employee preview/list** inside this first section without making the card unnecessarily large.

The purpose is to answer:

> "Who is actually assigned to this subscription?"

Show only a small number of employees directly.

For example:

**Employees on this plan**

* Employee 1
* Employee 2
* Employee 3
* Employee 4
* `+ 36 more`

Use the actual employee data assigned to the selected subscription.

Do NOT invent names.

Use the existing employee data already available in the project.

---

# 5. "+ X more" employee interaction

The last employee item should be:

**+ X more**

This is NOT another employee.

When the administrator hovers over `+ X more`, display a tooltip containing the remaining employees assigned to that subscription.

The tooltip should contain:

* employee avatar where available
* employee name
* optionally their role/department if that information already exists

Keep it compact and readable.

Do not create a new modal.

Do not navigate away.

Do not redesign the popup.

The tooltip is simply a way to reveal the rest of the list without making the main subscription card huge.

---

# 6. Use the same pattern for Available Modules

Apply the same interaction to Available Modules.

Do not attempt to display a huge list of modules inside the popup.

Show a small number of representative available modules.

For example:

* Safety & Risk
* e-NPS
* Volunteering
* `+ 21 more`

The `+ 21 more` item should be interactive.

When the administrator hovers over it, show a tooltip containing the remaining available modules.

The tooltip should show the actual module names.

Do not invent module names.

Use the existing NotchHR module catalogue already present in the project.

---

# 7. Premium special case

Premium is different.

Premium has access to the complete NotchHR module catalogue.

Therefore:

### Subscribed Modules

Show the normal subscribed-module preview.

For example:

* Attendance
* Chat & Announcements
* Requisition
* Employee
* Payroll
* Approval Workflow
* Performance
* Learning & Development
* `+ X more`

The `+ X more` tooltip should reveal the remaining Premium modules.

### Available Modules

Do NOT show locked modules.

Instead show a compact state communicating:

**All Modules Included**

This should use the existing visual language.

Do not create a new card design.

---

# 8. Plan-specific employee allocation

Each subscription has its own employee allocation.

For example:

### Basic

30 employees assigned

### Standard

240 employees assigned

### Premium

540 employee capacity

These are subscription-specific allocations.

The employee usage displayed must correspond to employees actually assigned to that subscription.

Do not assume that the organisation's total employee count equals the number assigned to every subscription.

Employees can belong to different subscription contexts.

---

# 9. Resolve inconsistent sample data

There is currently a potential inconsistency in the existing UI:

The Premium example currently shows:

**250 of 540**

while the organisation dashboard shows:

**248 Total Employees**

Do not leave contradictory data in the final implementation.

Inspect the existing data model and determine the correct source of truth.

Then ensure:

* organisation employee totals
* subscription allocation
* subscription usage
* employee assignment

remain logically consistent.

Do not simply change numbers randomly.

Do not invent new employees just to make the numbers work.

---

# 10. The popup should communicate three things immediately

When the administrator opens the App Launcher, the popup should make these things obvious:

### A. What plan am I looking at?

Current Plan

### B. Who is using this plan?

Employee usage + small employee preview

### C. What functionality do I have?

Subscribed Modules

### D. What can I upgrade/add?

Available Modules

This should be understandable without opening another screen.

---

# 11. Keep the upgrade concept

For Basic and Standard, retain the existing:

**Unlock more features with an upgrade**

section.

It should communicate that additional functionality is available through upgrading.

Only authorised administrators can actually upgrade.

Do not give ordinary employees access to upgrade actions.

For Premium, because everything is already included, the upgrade messaging should not falsely suggest that additional modules are available.

---

# 12. Do not redesign anything

This is critical.

Do NOT:

* redesign the App Launcher
* change its dimensions unnecessarily
* change the mega-menu structure
* create another subscription page
* add onboarding
* add pricing tables
* add new navigation
* add new module categories
* invent modules
* invent employees
* change the existing NotchHR colour system
* change typography
* change the dashboard
* redesign the subscription card

We are improving the **data logic and information density** inside the existing agreed design.

---

# 13. Final expected behaviour

### Select Basic

Show:

**HR Basic**

→ Basic employee allocation/usage

→ Basic assigned employee preview

→ Basic subscribed modules

→ Basic available modules

→ upgrade CTA

---

### Select Standard

Show:

**HR Standard**

→ Standard employee allocation/usage

→ Standard assigned employee preview

→ Standard subscribed modules

→ Standard available modules

→ upgrade CTA

---

### Select Premium

Show:

**HR Premium**

→ Premium employee allocation/usage

→ Premium assigned employee preview

→ all Premium subscribed modules

→ `+ X more` tooltip for remaining modules

→ **All Modules Included**

→ no misleading upgrade modules

---

## Core rule

The App Launcher should now behave like a genuine subscription-aware module catalogue.

The data relationship is:

**Organisation**

→ **Subscriptions**

→ **Selected Subscription**

→ **Employees assigned to that subscription**

→ **Subscribed Modules**

→ **Available Modules**

The carousel changes the selected subscription, and therefore **everything displayed in the popup changes with it**.

Keep the existing agreed UI. Make the data and behaviour real.
