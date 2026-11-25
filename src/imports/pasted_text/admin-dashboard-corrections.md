# FINAL IMPLEMENTATION CORRECTION — ADMIN DASHBOARD STATES

Make these changes **in one implementation pass**.

This is NOT a redesign and NOT a request to create new content.

## 1. CORE RULE

Use the existing Admin Dashboard, existing design system, existing components, existing data and existing onboarding flow.

**Do not invent, add, rename, or generate any new modules, cards, onboarding steps, metrics, workflows, copy, or features.**

The **only onboarding steps that exist anywhere in the Admin experience are the existing 5 onboarding steps already defined in the project.**

Remove any other onboarding/setup content that Make previously generated.

Do not add an "Onboarding in Progress" section, additional setup checklist, extra setup cards, or duplicate onboarding content.

## 2. NO SIDEBAR

The Admin Dashboard remains a **sidebar-free experience**.

Do not introduce a sidebar anywhere as part of these changes.

Keep the existing top navigation/header exactly as currently designed.

## 3. NEWLY ONBOARDED / NO-DATA STATE

When the HR Admin has completed the initial organization setup but has not yet added employees:

* Keep the approved Admin dashboard structure.
* Keep the KPI cards at the top.
* Keep the onboarding/empty-state presentation.
* Keep the existing central illustration.
* Keep the onboarding steps displayed as **cards**.
* Use the existing 5 onboarding steps only.
* Do not create any additional onboarding content.

The page should feel like the approved Admin dashboard, simply populated with the correct empty/no-data states.

## 4. AFTER EMPLOYEES ARE ADDED

When the HR Admin adds employees individually or through bulk upload, **do not redesign the dashboard**.

Instead, transition the existing cards from empty states to the appropriate available states using the data already present in the application.

Some cards will have data immediately after employees are added.

Some cards will still have no data because the corresponding feature has not yet been configured.

That is intentional.

**Do not manufacture data just to make a card look complete.**

## 5. TOP KPI CARDS

Keep the existing KPI cards and populate them from the actual employee data already available.

Do not introduce additional KPIs.

Do not change the dashboard structure.

## 6. PAYROLL OVERVIEW

The Payroll Overview card must be state-driven.

### Before Wallet Creation

Show:

* Payroll Overview
* Existing month/year selectors
* Existing wallet icon
* `Create Wallet` button

Do not show fake payroll figures.

### When HR Admin clicks "Create Wallet"

The wallet creation process should happen **inside the Payroll Overview card**.

Show the appropriate loading/processing state inside the card while the wallet is being created.

Do not navigate the user away merely to represent this state.

### After Wallet Creation

Transform the same card into the wallet-created state.

Show:

* Wallet Balance
* Actual wallet balance
* `Fund Wallet` action
* `Create Payroll` button underneath

Use the same wallet balance visual treatment already established in the populated dashboard, including the existing gradient wallet balance area.

Because this is a new organization, do **not** display fabricated payroll runs, employees paid, failed payments, payroll value, or other payroll statistics.

The next available action is:

**Create Payroll**

## 7. ATTENDANCE OVERVIEW

The Attendance Overview card must also be state-driven.

### Before Attendance Configuration

Show the existing empty state:

* Attendance icon
* `Configure Attendance` button

Do not show fabricated attendance statistics.

### After Attendance Configuration

Only then transition the same card into the existing Attendance Overview data presentation using actual attendance data.

Do not create fake attendance numbers.

## 8. OTHER DASHBOARD CARDS

Apply the same principle to every existing dashboard card:

**If the underlying feature has data → display the existing populated design.**

**If the underlying feature has no data → display the existing empty state/action for that feature.**

Do not invent numbers, records, charts, activities, approvals, payroll records, leave records, attendance records, or other content.

The dashboard should accurately represent the organization's current state.

## 9. ONBOARDING STEPS

The existing onboarding steps are the **single source of truth**.

Use only those existing steps.

Do not create:

* additional setup steps
* duplicate onboarding sections
* onboarding progress modules
* new setup checklists
* "getting started" variants
* extra onboarding cards
* invented completion tasks

Where onboarding steps are displayed, use the existing five steps and their existing data.

## 10. DESIGN SYSTEM

Follow the existing NotchHR Admin design system already implemented in the project.

Do not copy another visual design.

Do not introduce a new layout.

Do not introduce new colors, gradients, typography, spacing systems, components, illustrations, or interaction patterns.

Reuse existing components and styles.

## 11. IMPORTANT — SHOW THE RESULT IMMEDIATELY

Do not only modify the data model or interaction logic.

**Actually update the visible UI states in the current Admin Dashboard so the changes can be seen immediately in the rendered screen.**

The final result must visibly demonstrate:

1. Admin with no employees
2. Admin after employees are added
3. Payroll before wallet creation
4. Payroll wallet creation/loading state
5. Payroll after wallet creation
6. Attendance before configuration
7. Attendance after configuration
8. Existing onboarding steps only

Use the application's existing data/state to make these transitions demonstrable.

## FINAL CONSTRAINT

This is a **correction and state-management pass**, not a new design exercise.

Do not add anything that was not explicitly requested above.

Do not remove existing approved dashboard components.

Do not create new data.

Do not create new onboarding steps.

Do not add a sidebar.

Do not add an "Onboarding in Progress" section.

Implement all of the above **in one pass and render the completed changes immediately.**
