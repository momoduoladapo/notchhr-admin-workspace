# Implement the Existing App Launcher Subscription & Module Design

Use the attached **My Subscription & Module** design as the exact visual and interaction reference.

This is an implementation/refinement task, **NOT a redesign task**.

The design in the attached image is already agreed upon.

## 1. App Launcher

When the user clicks the existing **App Launcher icon** in the Admin Workspace header:

Open the **My Subscription & Module** interface shown in the attached reference.

Do not create a different launcher design.

Do not add additional navigation concepts.

Do not add categories that are not present in the reference.

Do not change the existing NotchHR design system.

The opened interface should use the exact same:

* layout
* card structure
* spacing
* typography
* icons
* borders
* radius
* buttons
* colours
* module tiles
* carousel
* upgrade section
* support section

shown in the reference.

## 2. Use the plans already provided

Use the subscription/plan information already established in the project.

The organisation can have multiple subscriptions simultaneously.

For this implementation, use the plans already supplied in the project rather than inventing new plans.

The important concept is:

**One organisation → multiple active subscriptions/licenses.**

Each subscription is its own plan context.

For example, the organisation may have:

* Basic
* Standard
* Premium

with different employee allocations.

Do not assume that the organisation can only have one plan.

## 3. The carousel is functional

The carousel in the reference is essential.

It currently displays:

**2 of 3 subscriptions**

with:

`←        2 of 3 subscriptions        →`

and three pagination dots.

Implement this as a real interactive carousel.

When the user clicks the right arrow:

**2 of 3 → 3 of 3**

the subscription information must change.

When the user clicks the left arrow:

**2 of 3 → 1 of 3**

the subscription information must change.

The active pagination dot must change accordingly.

## 4. The entire panel follows the selected plan

This is the most important requirement.

The carousel is switching between **actual subscriptions**, not simply changing the plan name.

When Subscription 1 is selected, display Subscription 1's:

* Current Plan
* Active status
* Employee Usage
* Employee allocation/limit
* Usage percentage
* Renewal Date
* Subscribed Modules
* Available Modules
* Upgrade information

When Subscription 2 is selected, replace those values with Subscription 2's values.

When Subscription 3 is selected, replace them with Subscription 3's values.

Do NOT mix data between subscriptions.

## 5. Current Plan card

Keep the exact card structure from the reference.

It contains:

### Current Plan

Plan name

Active status

### Employee Usage

Current employee count

Employee limit

Usage progress bar

Usage percentage

### Renewal Date

Renewal date

### Manage Subscription

Existing button.

Do not redesign this card.

The data inside it should simply change when the carousel changes subscription.

## 6. Subscribed Modules

Keep the exact section from the reference:

**Subscribed Modules (6)**

with:

**Manage Modules →**

and the module tiles beneath it.

The subscribed modules must belong to the **currently selected subscription**.

Example:

If Standard has:

* Attendance
* Chat & Announcements
* Requisition
* Employee
* Payroll
* Approval Workflow

then those modules appear when Standard is selected.

When the user moves to another subscription, replace them with the modules belonging to that subscription.

Do not combine modules across plans.

## 7. Available Modules

Keep the exact:

**Available Modules**

section from the reference.

Keep:

> Upgrade to unlock more powerful features

and the locked module tiles.

These modules should represent modules that the organisation can add/upgrade to for the **currently selected subscription**.

Do not show modules that are already subscribed to that particular plan as available.

Keep the existing `+21 more` style where appropriate.

Do not redesign this section.

## 8. Upgrade section

Keep the exact upgrade panel from the reference:

**Unlock more features with an upgrade**

with:

* explanatory text
* lock icon
* Upgrade Plan button

The purpose is to communicate that additional functionality is available through an upgrade.

Only an authorised administrator should be able to perform the actual upgrade action.

Do not implement employee upgrade permissions.

## 9. Employee/user allocation

For now, use the plan data already supplied in the project.

The organisation can allocate different numbers of employees to different subscriptions.

For example:

* Basic → 30 employees
* Standard → 240 employees
* Premium → 540 employees

These are examples of the existing business model, not instructions to invent additional plans.

The important thing is that **each subscription maintains its own employee usage/allocation data.**

When the carousel changes, the employee usage displayed in the Current Plan card changes with it.

## 10. Do NOT implement onboarding yet

Do not design or implement onboarding in this task.

Leave onboarding completely out of this work.

We will handle onboarding separately later.

## 11. Do NOT redesign the Admin Workspace

The existing Admin Workspace is already being refined.

Do not touch unrelated workspace cards or dashboard layouts.

Do not redesign:

* KPI cards
* Payroll Overview
* Workforce Growth
* Workforce by Department
* Attendance Overview
* Workforce Demographics
* Pending Approvals
* Workforce Highlights
* Leave Summary
* other existing dashboard components

This task is ONLY about the App Launcher → Subscription & Module experience.

## 12. Do NOT invent additional functionality

Do not add:

* new subscription categories
* new module categories
* new plan types
* new cards
* new dashboards
* new filters
* new onboarding flows
* new pricing interfaces
* new permission systems
* new navigation patterns

Use what already exists.

If something is unclear, preserve the existing behavior/design rather than inventing a solution.

## 13. The design reference is the source of truth

The attached image is the visual source of truth for this interface.

The goal is essentially:

**Take the existing agreed design and make it functional with the project's existing subscription data.**

Not:

**Create a new subscription management interface.**

## 14. Final interaction

The final experience should work like this:

**Admin Workspace**

→ click **App Launcher**

→ open **My Subscription & Module**

→ see current subscription

→ see employee usage

→ see renewal date

→ see subscribed modules

→ see available/upgrade modules

→ see upgrade CTA

→ click carousel `→`

→ selected subscription changes

→ Current Plan data changes

→ employee usage changes

→ renewal date changes

→ subscribed modules change

→ available modules change

→ pagination indicator changes

→ click carousel `←`

→ return to previous subscription and restore its data.

That is the complete scope for this task.

**Do not add anything beyond this scope.**
