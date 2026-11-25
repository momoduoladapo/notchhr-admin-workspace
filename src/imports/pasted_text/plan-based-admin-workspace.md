# PLAN-BASED ADMIN WORKSPACE MANAGEMENT

We are now connecting the existing **Subscription Carousel** to **Manage Workspace**.

This is a functional/data-logic change.

**Do not redesign the existing Admin Workspace.**

---

## 1. THE CURRENT ADMIN DASHBOARD IS THE PERMANENT BASE

Every card that currently exists on the Admin Dashboard is a **must-have core dashboard card**.

These cards must remain visible regardless of which subscription/plan is selected.

The current dashboard must NOT:

* lose cards when switching plans
* hide cards when switching plans
* require the administrator to check existing dashboard cards
* change its existing layout
* change its existing data
* change its existing card designs

The current Admin Dashboard is the **base workspace for every plan**.

The existing dashboard data is therefore considered **mandatory/core functionality**.

---

# 2. THE PLAN SWITCH DOES NOT CHANGE THE CORE DASHBOARD

When the administrator uses the existing subscription carousel:

**Basic → Standard → Premium**

the current dashboard must remain exactly as it is.

Do NOT remove or replace the existing cards.

Do NOT make the existing dashboard cards plan-dependent.

The plan switch only changes the **additional workspace modules/cards available through Manage Workspace**.

---

# 3. MANAGE WORKSPACE IS WHERE THE PLAN MAKES A DIFFERENCE

The existing **Manage Workspace** interface should become plan-aware.

Its purpose is:

> Allow the administrator to add additional workspace cards that are included in the currently selected subscription.

The relationship is:

```text
Selected Subscription
        ↓
Plan's Included Modules
        ↓
Additional Workspace Cards Available
        ↓
Manage Workspace
        ↓
Admin checks/unchecks cards
        ↓
Save Workspace
        ↓
Additional cards appear/disappear
```

---

# 4. CURRENT DASHBOARD CARDS MUST NOT APPEAR AS OPTIONAL CHECKBOXES

The existing mandatory dashboard cards should not be treated as optional workspace modules.

They are already permanently displayed.

Do not require the administrator to check them.

Do not allow them to be accidentally removed.

If the existing Manage Workspace UI currently lists them as selectable items, treat them as **core/always-on** rather than optional.

The administrator should primarily be configuring **additional cards**.

---

# 5. PLAN SWITCH CHANGES THE AVAILABLE ADDITIONAL CARDS

This is the critical functionality.

When the carousel is on:

### BASIC

Manage Workspace should show:

**Additional cards available under Basic**

Any cards/modules that are included in Basic but are not currently displayed should appear:

☐ Unchecked

The administrator can check them.

---

When the carousel changes to:

### STANDARD

Manage Workspace should immediately update.

Keep the existing core dashboard unchanged.

Then expose the additional cards/modules included in Standard.

Any newly available Standard cards that have not previously been configured for that workspace should appear:

☐ Unchecked

Do not automatically add them to the dashboard.

---

When the carousel changes to:

### PREMIUM

Premium has access to all modules.

Therefore Manage Workspace should expose **all additional workspace cards/modules**.

Any cards that have not been configured should appear:

☐ Unchecked

Do NOT automatically add all Premium cards to the dashboard.

The administrator decides which additional cards they want.

---

# 6. CHECKING A CARD

When the administrator checks an additional workspace card:

☑ Employee Directory

or:

☑ Employees on Leave

or:

☑ Performance

or:

☑ Learning & Development

etc.

that card becomes eligible to appear on the Admin Workspace.

The card should use the existing Admin design system.

Do not create a different visual language for these cards.

---

# 7. UNCHECKING A CARD

When the administrator unchecks an additional card:

☐ Employee Directory

that additional card should be removed from the Admin Workspace.

The mandatory/core dashboard cards remain untouched.

---

# 8. SAVE WORKSPACE

The administrator must be able to configure the workspace and then save it.

The existing workspace management mechanism should be used.

The workflow is:

**Manage Workspace**

→ check/uncheck additional cards

→ rearrange if the existing workspace system supports rearrangement

→ click **Save Workspace**

→ configuration becomes the saved workspace

The saved workspace should persist.

If the administrator clicks **Discard**, return to the previously saved workspace configuration.

Do not create a completely new workspace-management system if one already exists.

Use the existing implementation.

---

# 9. SAVE CONFIGURATION PER PLAN

Workspace configuration should be associated with the selected subscription/plan.

For example:

```text
Basic Workspace Configuration
    Additional Card A ✓
    Additional Card B ✓
    Additional Card C ✗

Standard Workspace Configuration
    Additional Card A ✓
    Additional Card B ✓
    Additional Card C ✓
    Additional Card D ✗

Premium Workspace Configuration
    Additional Card A ✓
    Additional Card B ✓
    Additional Card C ✓
    Additional Card D ✓
    Additional Card E ✗
```

This means the administrator can configure each subscription independently.

---

# 10. SWITCHING BACK TO A PREVIOUS PLAN

Example:

The administrator is on Standard.

They configure:

☑ Employee Directory
☑ Employees on Leave
☐ Performance

Then they click:

**Save Workspace**

Now they switch to Premium.

Premium exposes more additional cards.

New Premium cards appear in Manage Workspace as:

☐ Unchecked

The administrator checks some of them and saves.

Later they switch back to Standard.

The previously saved Standard configuration must return.

Do not destroy the Standard configuration simply because the administrator switched to Premium.

---

# 11. PLAN ENTITLEMENT VS WORKSPACE DISPLAY

These are two completely different concepts.

### Plan entitlement

Determines:

> Is this module/card available to this organisation under the selected plan?

### Workspace configuration

Determines:

> Does the administrator want this available module/card displayed on the workspace?

Therefore:

```text
PLAN ENTITLEMENT
       ↓
Available?
       ↓
YES
       ↓
Manage Workspace
       ↓
Checked?
   ↙       ↘
 YES       NO
 ↓          ↓
DISPLAY    HIDDEN
```

A module can therefore be:

**Included but hidden**

without being unavailable.

---

# 12. UNAVAILABLE MODULES

If the selected plan does not include a module:

Do not allow the administrator to enable its workspace card.

Do not pretend that checking it will activate it.

If the existing Manage Workspace design has a locked/unavailable state, use that existing pattern.

If an upgrade message already exists in the project, use that existing pattern.

Do not create a new upgrade interface.

---

# 13. PREMIUM

Premium includes **all modules**.

Therefore:

Premium → all additional workspace cards are eligible.

However:

**Premium does NOT mean every card automatically appears.**

All newly available Premium cards should initially be:

☐ Unchecked

unless the administrator previously saved that card as enabled for the Premium workspace.

The administrator remains in control of workspace composition.

---

# 14. ADMIN CARD DATA

When an additional workspace card is enabled, its data must come from the existing project data.

Use the Employee Workspace data as the underlying source where appropriate.

Do not create duplicate fake datasets.

The Admin version should aggregate or reinterpret the employee-level data appropriately.

For example:

### Employee attendance data

→ aggregate

→ Admin Attendance Overview

### Employee leave data

→ aggregate

→ Admin Leave Summary

### Employee payroll data

→ aggregate

→ Admin Payroll information

### Employee directory data

→ organisation-level presentation

→ Admin Employee Directory

Use the data already established in the project.

---

# 15. EXISTING ADMIN DATA MUST REMAIN UNCHANGED

Do not change any existing Admin Dashboard data.

The current cards and their data are already approved.

Do not replace:

* Payroll data
* Workforce data
* Attendance data
* Leave data
* Approval data
* Department data
* Demographic data
* Workforce Growth data
* Workforce Highlights data

The new functionality only determines what **additional cards** can be added.

---

# 16. EXISTING DASHBOARD = CORE + OPTIONAL

The final Admin Workspace architecture should therefore be:

```text
ADMIN WORKSPACE

CORE DASHBOARD
────────────────────────
Existing dashboard cards
Always visible
All plans
Cannot be removed

+

OPTIONAL WORKSPACE CARDS
────────────────────────
Controlled by selected plan
Controlled by Manage Workspace
Checked = visible
Unchecked = hidden
Saved per subscription
```

---

# 17. DO NOT CHANGE THE CURRENT DESIGN

Preserve the current:

* Admin Workspace UI
* dashboard card designs
* charts
* filters
* App Launcher
* subscription carousel
* Manage Workspace panel design
* typography
* colours
* spacing
* card dimensions
* responsive behavior

Do not redesign anything.

Only implement the relationship between:

**Subscription Carousel → Plan → Manage Workspace → Saved Optional Cards → Admin Workspace**

---

# 18. FINAL ACCEPTANCE TEST

### Test 1 — Basic

Select Basic in the subscription carousel.

The current dashboard remains exactly the same.

Manage Workspace shows only the additional cards available to Basic.

Those additional cards are initially unchecked unless previously saved.

---

### Test 2 — Standard

Switch to Standard.

The current dashboard remains exactly the same.

Manage Workspace updates to show Standard's additional eligible cards.

Newly available cards are unchecked.

---

### Test 3 — Premium

Switch to Premium.

The current dashboard remains exactly the same.

Manage Workspace exposes all additional workspace cards.

Newly available cards are unchecked.

---

### Test 4 — Enable

Check an additional card.

Save Workspace.

The card appears on the Admin Workspace.

---

### Test 5 — Disable

Open Manage Workspace.

Uncheck the additional card.

Save Workspace.

The card disappears.

Core dashboard cards remain untouched.

---

### Test 6 — Plan-specific persistence

Configure Standard.

Save.

Switch to Premium.

Configure Premium.

Save.

Switch back to Standard.

The saved Standard configuration returns.

---

## FINAL RULE

**The existing Admin Dashboard is mandatory for every plan.**

The subscription carousel does **not** control whether those existing cards appear.

The subscription carousel only controls **which additional workspace cards become available in Manage Workspace**.

The administrator then:

**checks → chooses the cards**

**unchecks → hides the cards**

**Save Workspace → persists the configuration**

This is the exact behavior to implement.
