# Plan-Driven Admin Workspace Configuration

We now need to connect the **Subscription Carousel**, **Workspace Management**, and **Admin Workspace cards**.

This is a functional/data relationship refinement.

**Do not redesign the existing workspace.**

Keep the current:

* Admin Workspace layout
* cards
* card designs
* charts
* filters
* colours
* typography
* spacing
* existing dashboard structure

We are now making the workspace respond intelligently to the selected subscription plan.

---

# 1. Subscription plan controls available workspace modules

The subscription selected in the existing **My Subscription & Module** carousel determines which modules the organisation is entitled to use.

The relationship is:

**Selected Plan**
→ **Subscribed Modules**
→ **Available Workspace Modules**
→ **Workspace Management**
→ **Admin chooses what appears on Workspace**

The carousel already exists.

When the administrator switches between:

* HR Basic
* HR Standard
* HR Premium

the workspace configuration must update accordingly.

---

# 2. Do NOT automatically display newly available modules

This is very important.

When the administrator switches to another plan, do NOT automatically add every newly available module/card to the dashboard.

Instead:

### Workspace Management

Modules/cards that are available under the selected plan but are not currently displayed should appear as:

**Unchecked**

The administrator can then manually check them.

Example:

```text
Workspace Management

☑ Workforce Growth
☑ Payroll Overview
☑ Workforce by Department
☑ Attendance Overview

☐ Leave Summary
☐ Employee Benefits
☐ Announcements
☐ Employees on Leave
☐ Workforce Highlights
```

The exact list should be generated from the modules available under the selected plan.

---

# 3. Switching the subscription must update Workspace Management

When the subscription carousel changes:

### Example

Administrator is viewing:

**HR Standard**

Workspace Management might show:

☑ modules currently displayed

☐ modules available under Standard but not currently displayed

Then administrator switches to:

**HR Premium**

Premium has access to all modules.

Workspace Management should now expose the additional Premium-enabled workspace modules as **unchecked**.

Do NOT automatically enable them.

The administrator decides which ones to display.

---

# 4. Existing selections should remain intelligently preserved

Do not destroy the administrator's workspace configuration every time the carousel changes.

If a module exists in both plans and was already enabled, preserve its enabled state.

If a module is not included in the newly selected plan:

* it should no longer be displayed on the workspace
* its workspace configuration should remain safely stored
* if the administrator later switches back to a plan containing that module, restore the previous configuration/state where appropriate

This prevents administrators from losing their workspace customisation simply because they temporarily viewed another subscription.

---

# 5. Plan entitlement vs workspace visibility

Treat these as two different concepts.

### Subscription entitlement

Determines:

> "Can this organisation use this module?"

### Workspace configuration

Determines:

> "Does the administrator want this module/card visible on the Admin Workspace?"

Therefore:

**Subscribed ≠ Automatically visible**

A module can be:

* available and visible
* available but hidden
* unavailable because the plan does not include it

Do not confuse these states.

---

# 6. Map Employee Workspace functionality into Admin Workspace

We already have an Employee Workspace containing useful employee-facing information.

Use the existing Employee Workspace data as the **source of truth for the underlying data**, but create appropriate Admin Workspace representations.

Do NOT simply copy the employee cards into Admin.

Transform the information for an administrator.

For example:

### Employee Workspace

**Attendance Today**

Shows one employee's:

* clock-in
* hours worked
* attendance status
* schedule
* break remaining

### Admin Workspace

**Attendance Overview**

Should aggregate the same underlying attendance information across employees.

For example:

* Present
* Late
* Very Late
* Absent
* total employees recorded

Use the employee attendance data to calculate the organisation-level values.

---

# 7. Employee Leave → Admin Leave Summary

Employee Workspace currently has:

**My Leave Summary**

with information such as:

* Annual Leave
* Sick Leave
* Maternity
* Unpaid
* remaining leave
* leave activity

The Admin Workspace equivalent is:

**Leave Summary**

Aggregate the employee-level leave information across the organisation.

Show the organisation-level distribution and relevant summary metrics.

Use the same underlying data.

Do not invent unrelated data.

---

# 8. Employee Announcements → Admin Workforce Highlights / Announcements

Employee Workspace contains:

**Announcements**

Use this as the source data for the corresponding Admin Workspace module.

The Admin version should represent organisation-wide information appropriately.

Do not simply duplicate the employee card.

---

# 9. Employee Team / Directory → Admin Workforce / Employee Directory

Employee Workspace contains:

* Team
* Employee Directory
* Employees on Leave

Use these existing employee records to populate the corresponding Admin Workspace functionality.

The Admin view should aggregate and present the organisation's employees appropriately.

For example:

**Employee Directory**

can use:

* employee name
* role
* department
* location
* status

from the existing employee data.

Do not create a second fake employee dataset.

---

# 10. Employee Benefits / Payroll → Admin Payroll Overview

The Employee Workspace contains **Employee Benefits** and payroll information.

Use that data as the underlying source for the Admin:

**Payroll Overview**

The Admin card should aggregate the relevant employee payroll information.

For example:

* Total Payroll Value
* Employees Paid
* Failed Payments
* Upcoming Payroll
* Payroll Runs

Use the existing payroll data already established in the project.

Do not invent a separate payroll dataset.

---

# 11. Employee Approvals → Admin Pending Approvals

Employee Workspace contains approval-related requests.

Use the same underlying request data to drive:

**Pending Approvals**

The Admin card should aggregate requests requiring administrative action.

Use the existing categories:

* Promotion Requests
* Payroll Change
* Exit Requests
* Requisition

and their existing request data.

Do not create unrelated approval categories.

---

# 12. Employee Birthdays / Events → Admin Workforce Highlights

The Employee Workspace already contains:

* Birthdays
* Work Anniversaries
* Holidays
* Events

These should feed the corresponding Admin:

**Workforce Highlights**

The Admin view should use the same people and event data.

The administrator should see organisation-level information rather than an individual employee's personal workspace.

---

# 13. Employee Documents → Admin Document Management

If Document Management is enabled by the selected plan and then enabled in Workspace Management, expose the appropriate Admin workspace card.

Use the existing employee document data as the source.

The Admin representation should show organisation-level document information such as:

* document type
* employee
* status
* date
* pending/approved state

Do not invent a separate document dataset.

---

# 14. Employee Disciplinary / Grievance information

Where the corresponding module is included in the selected plan and enabled through Workspace Management, use the existing employee disciplinary/grievance data to populate the Admin-level card.

The Admin representation should aggregate the relevant organisational records.

Again:

**same underlying data → appropriate Admin presentation**

---

# 15. Workspace card generation

Every workspace module/card should have a clear mapping:

| Employee Workspace Source   | Admin Workspace Representation       |
| --------------------------- | ------------------------------------ |
| Attendance Today            | Attendance Overview                  |
| My Leave Summary            | Leave Summary                        |
| Announcements               | Announcements / Workforce Highlights |
| Team                        | Team / Workforce information         |
| Employee Directory          | Employee Directory                   |
| Employees on Leave          | Employees on Leave                   |
| Birthdays                   | Workforce Highlights                 |
| Work Anniversaries          | Workforce Highlights                 |
| Holidays                    | Workforce Highlights                 |
| Events                      | Workforce Highlights                 |
| Employee Benefits / Payroll | Payroll Overview                     |
| Approvals                   | Pending Approvals                    |
| Documents                   | Document Management                  |
| Disciplinary & Grievance    | Disciplinary & Grievance             |
| Employee information        | Workforce / Employee information     |

Use the actual existing modules and cards in the project rather than blindly creating every row above if the corresponding module does not exist.

---

# 16. Admin data must be derived from Employee data

This is a core requirement.

Do NOT create:

* fake Admin-only employees
* fake attendance numbers
* fake leave numbers
* fake payroll records
* fake approval records
* fake birthdays
* fake department data

The Employee Workspace already contains the underlying data.

Use that data.

The Admin Workspace should **aggregate, count, summarise and reinterpret it** for the administrator.

For example:

```text
Employee attendance records
        ↓
organisation aggregation
        ↓
Attendance Overview
```

and:

```text
Employee leave records
        ↓
organisation aggregation
        ↓
Leave Summary
```

and:

```text
Employee payroll records
        ↓
organisation aggregation
        ↓
Payroll Overview
```

---

# 17. Workspace Management states

Each workspace module should have one of three logical states:

### Available + Enabled

The plan includes it and the administrator has checked it.

→ Display the card.

### Available + Disabled

The plan includes it but the administrator has not checked it.

→ Do NOT display the card.

### Not Available

The selected plan does not include it.

→ Do not allow it to be enabled.

If appropriate within the existing Workspace Management UI, show unavailable modules as locked/disabled rather than selectable.

---

# 18. Premium behaviour

Premium includes all modules.

Therefore, when Premium is selected:

**All workspace modules become eligible for selection.**

However:

**Do NOT automatically display all of them.**

Only the modules/cards the administrator has checked should appear on the workspace.

All newly available Premium workspace modules should initially appear **unchecked** unless they were previously configured as enabled.

---

# 19. Basic and Standard behaviour

For Basic and Standard:

Only workspace modules belonging to the selected plan should be selectable.

Modules outside the plan should not become active simply because the administrator wants them.

If the administrator attempts to access an unavailable module, the UI should clearly communicate that the module belongs to a higher plan, using the existing upgrade pattern.

Do not redesign the upgrade experience.

---

# 20. Important relationship

The final system should work like this:

```text
SUBSCRIPTION CAROUSEL
        ↓
Selected Plan
        ↓
Plan's Subscribed Modules
        ↓
Eligible Workspace Modules
        ↓
WORKSPACE MANAGEMENT
        ↓
Admin checks / unchecks modules
        ↓
ADMIN WORKSPACE
        ↓
Only checked + entitled cards are displayed
```

And the card data should work like:

```text
EMPLOYEE WORKSPACE DATA
        ↓
Shared underlying data
        ↓
Aggregation / transformation
        ↓
ADMIN WORKSPACE CARD
```

---

# 21. Do not change the existing visual design

This task is NOT a redesign.

Do not change:

* current card designs
* current charts
* current filters
* current colours
* typography
* dashboard layout
* spacing
* App Launcher design
* subscription carousel design

Only implement the **plan → workspace management → card visibility → data relationship**.

The existing Admin Workspace should continue looking exactly as it does now, except that its visible cards are now controlled correctly by the selected subscription and Workspace Management.

---

# Final acceptance criteria

The implementation is correct only if all of the following work:

1. Switch subscription in the carousel.
2. Workspace Management immediately reflects the modules available under that plan.
3. Newly available workspace modules appear unchecked.
4. Unchecked modules do not appear on the Admin Workspace.
5. Checking a module makes its corresponding Admin card appear.
6. Unchecking it removes the card.
7. Switching plans does not destroy previous workspace configuration.
8. Modules unavailable to the selected plan cannot be enabled.
9. Premium exposes every module as eligible.
10. Premium does NOT automatically display every module.
11. Admin cards use the existing Employee Workspace data as their underlying source.
12. Admin cards aggregate/reinterpret employee data rather than creating duplicate fake datasets.
13. Existing Admin Workspace card designs remain unchanged.
14. Existing subscription carousel remains unchanged.
15. Onboarding is completely out of scope for this task.

**Build the data relationship and interaction first. Do not introduce additional features or redesign anything beyond what is explicitly described above.**
