# ADMIN WORKSPACE — CLONE EMPLOYEE WORKSPACE DESIGN SYSTEM

## OBJECTIVE

Redesign the **existing Admin Workspace** so that it uses the **same UI design system, layout language, spacing, component architecture, visual hierarchy, interaction patterns, and functionality patterns as the Employee Workspace**.

The Employee Workspace files already provided in this project are the **visual and UX source of truth**.

The existing Admin Workspace is the **data source of truth**.

Think of this as:

> **CLONE THE EMPLOYEE WORKSPACE EXPERIENCE, THEN REPLACE THE EMPLOYEE DATA WITH THE EXISTING ADMIN DATA.**

Do NOT redesign the Admin Workspace independently.

Do NOT invent a new Admin design language.

Do NOT create a separate Admin component system.

Do NOT simplify or remove existing Employee Workspace functionality.

The end result should look and behave as though the Employee Workspace and Admin Workspace are two versions of the **same product**, using the same design system and component library.

The user should immediately recognize them as the same application.

---

# 1. SOURCE-OF-TRUTH RULES

There are two sources of truth:

### Employee Workspace = UI / UX / Design Source of Truth

Use the Employee Workspace that has already been provided in this project for:

* Header design
* Header spacing
* Header height
* Typography
* Card styling
* Card spacing
* Card heights
* Grid structure
* Grid spacing
* Border treatment
* Shadows
* Radius
* Buttons
* Pills
* Badges
* Tabs
* Avatars
* Icons
* Empty states
* Tables
* Panels
* Dropdowns
* Modals
* App Launcher
* Notifications
* Help & Support
* Profile menu
* Workspace management
* Edit/rearrange workspace
* Authentication
* Login
* OTP
* PIN
* Organisation selection
* Workspace selection
* Responsive behavior
* Interaction behavior
* General visual hierarchy
* Overall cleanliness and density

The editable Employee Workspace Figma design is also a visual reference.

### Existing Admin Workspace = DATA Source of Truth

Keep the Admin Workspace's existing:

* Numbers
* Metrics
* Employee records
* Department data
* Payroll data
* Attendance data
* Leave data
* Approval data
* Workforce data
* Demographic data
* Notifications
* Admin profile
* Organisation information
* Quick actions
* Module information
* Existing admin-specific content
* Existing admin-specific labels
* Existing admin-specific datasets

**Do not change the Admin data.**

**Do not add fake replacement data.**

**Do not invent new metrics.**

**Do not remove existing Admin information simply because it does not exist in the Employee Workspace.**

The task is primarily a **presentation and architecture transformation**, not a data redesign.

---

# 2. THE CORE TRANSFORMATION

Current situation:

Employee Workspace:

> Employee data + desired UI/UX

Admin Workspace:

> Admin data + current Admin UI

Required result:

> **Admin data + Employee Workspace UI/UX**

Therefore:

### KEEP

Everything that represents actual Admin information.

### REPLACE

The Admin visual implementation wherever it differs from the Employee Workspace design system.

### REUSE

Employee Workspace components and interaction patterns wherever applicable.

### ADAPT

Employee-specific content to Admin-specific content while keeping the same visual treatment.

---

# 3. DO NOT CREATE A DIFFERENT ADMIN UI

This is extremely important.

Do NOT interpret "Admin Workspace" as a reason to create:

* A separate dashboard design
* A more complicated enterprise dashboard
* A different header
* A different card system
* A different app launcher
* A different notification system
* A different profile menu
* A different help panel
* A different workspace manager
* A different authentication experience
* A different spacing system
* A different visual hierarchy

The Admin Workspace should feel like the **same application with a different user role**.

If an Employee sees a particular component, the Admin should see the same component whenever the same interaction exists.

Only the underlying content/data should differ.

---

# 4. APP LAUNCHER

The App Launcher must follow the Employee Workspace exactly.

Use the same:

* Trigger
* Icon treatment
* Panel
* Grid
* Spacing
* Typography
* Icon sizing
* Hover state
* Selected state
* Module card treatment
* Panel dimensions
* Animation
* Close behavior

## IMPORTANT: NO CATEGORIES

Do NOT introduce Admin-specific categories into the App Launcher.

Do NOT group modules into categories such as:

* HR Management
* People
* Payroll
* Reports
* Administration
* Workforce

unless that categorization already exists in the Employee Workspace source design.

Instead:

> **Display all Admin modules together using the same flat module presentation used by the Employee Workspace.**

The Admin module list may contain different modules because the data/functionality is different.

But the visual presentation must be the same.

---

# 5. HEADER

Clone the Employee Workspace header.

Maintain the same:

* Header height
* Logo positioning
* Search placement
* Search dimensions
* App Launcher position
* Notification trigger
* Help trigger
* Language selector
* Profile trigger
* Separators
* Padding
* Alignment
* Typography
* Icon sizing
* Hover/focus behavior

The Admin header should look like the Employee header.

## ADMIN BRANDING

For Admin:

* Use the existing Admin organisation/admin branding already present in the Admin data.
* Do NOT add `"powered by NotchHR"` to the Admin header.
* Do NOT introduce additional branding text that does not already exist in the Admin data.

The Employee Workspace's visual treatment should be copied, but Employee-specific branding text must not be blindly copied.

---

# 6. GLOBAL SEARCH

Use the Employee Workspace Global Search implementation/pattern.

Keep:

* Same trigger
* Same search field
* Same overlay
* Same dimensions
* Same typography
* Same keyboard behavior
* Same spacing
* Same results presentation
* Same recent-search treatment
* Same interaction behavior

Replace only the search result DATA with existing Admin data.

Do not create a separate Admin search design.

---

# 7. NOTIFICATIONS

Clone the Employee Workspace notification system.

Keep the exact same:

* Bell trigger
* Badge
* Panel
* Header
* Grouping structure
* Read/unread styling
* Row spacing
* Icons
* Typography
* Mark-all behavior
* Close behavior
* Animation

Use the existing Admin notification data.

Do not redesign the notification panel.

---

# 8. HELP & SUPPORT

Clone the Employee Workspace Help & Support component.

Keep the Employee implementation's:

* Trigger
* Panel dimensions
* Header
* Tabs
* Tab spacing
* Typography
* Cards
* Icons
* Buttons
* FAQ presentation
* Contact presentation
* Guide presentation
* Interaction behavior

Use the Admin Workspace's existing help/support content.

Do not invent unrelated Admin help content.

---

# 9. PROFILE MENU

Use the Employee Workspace Profile Menu as the visual source.

Keep the same:

* Trigger
* Avatar
* Chevron
* Dropdown
* Header
* Spacing
* Typography
* Section grouping
* Icons
* Hover states
* Dividers
* Footer/session controls

Use existing Admin profile data.

Admin-specific account actions may remain Admin-specific.

However:

> **The visual component must remain the same.**

---

# 10. WORKSPACE MANAGEMENT

This functionality must NOT disappear.

The Admin Workspace must retain the Employee Workspace's workspace-management experience.

Include the same:

* Workspace selector
* Manage Workspace option
* Rearrange workspace
* Edit mode
* Drag/reorder behavior
* Add/remove module behavior
* Save
* Discard
* Workspace persistence
* Workspace CRUD behavior
* Manage Workspace panel
* Responsive behavior

The Admin may have different available modules, but the **workspace management experience must be the same**.

Do not remove this functionality simply because the current Admin screen does not currently expose it.

---

# 11. AUTHENTICATION / LOGIN

The Employee Workspace authentication experience is the source of truth for the authentication UI.

Do not create a separate-looking Admin login.

The application should eventually support the same authentication flow with role selection.

The intended application entry experience is:

`app.hr.org`

The user should be able to identify/select their workspace role:

* Employee
* Admin

The selected role determines which data/workspace is loaded.

The visual authentication experience should remain based on the Employee Workspace authentication design:

* Login
* Phone
* PIN
* OTP
* Organisation selection
* Loading states
* Validation
* Error states
* Success states
* Responsive/mobile states

Do not invent a new Admin authentication visual language.

---

# 12. DASHBOARD / WORKSPACE LAYOUT

This is one of the most important requirements.

The Admin dashboard should inherit the Employee Workspace's:

* Grid
* Column logic
* Card spacing
* Vertical rhythm
* Card padding
* Card radius
* Border
* Shadow
* Typography hierarchy
* Section headers
* Tabs
* Pills
* Buttons
* Empty states
* Tables
* Lists
* Avatar treatment

Do NOT simply place the existing Admin dashboard cards inside a generic grid.

Instead:

> **Rebuild/recompose the Admin cards using the Employee Workspace card language.**

The Employee Workspace screenshot/Figma should be treated as the visual benchmark.

The Admin workspace should have the same visual cleanliness and density.

---

# 13. CARD MAPPING

For every existing Admin card:

1. Identify its data.
2. Identify the closest Employee Workspace component pattern.
3. Rebuild the Admin card using that Employee component pattern.
4. Preserve the Admin data.
5. Preserve the Admin functionality.
6. Preserve the Admin-specific meaning.

Examples:

### Admin KPI data

Do NOT invent a new KPI card design.

Use the Employee Workspace's existing card structure and spacing principles.

### Admin workforce chart

Use the Employee Workspace's chart/card presentation language.

### Admin payroll

Use the Employee Workspace's existing financial/summary card language where applicable.

### Admin employee lists

Use the Employee Workspace's existing list/table/employee-row patterns.

### Admin approvals

Use the Employee Workspace's approval/list pattern.

### Admin leave information

Use the Employee Workspace's existing leave-related presentation pattern.

The exact data may differ.

The component language should not.

---

# 14. CARD DIMENSIONS

Pay particular attention to the Employee Workspace's visual proportions.

Do not make Admin cards unnecessarily:

* oversized
* dense
* cramped
* tall
* wide
* visually heavy

Match the Employee Workspace's:

* padding
* spacing
* title-to-content spacing
* row height
* card height
* column span
* whitespace
* alignment

The objective is the **same level of visual refinement and cleanliness**.

---

# 15. COMPONENT LIBRARY

There must be one shared design system.

Do not create:

`EmployeeCard`

and separately:

`AdminCard`

when they are visually the same component.

Instead create/reuse shared primitives.

Examples:

* `Card`
* `SecHead`
* `Av`
* `FigmaTable`
* `EmptyCard`
* `AppLauncher`
* `GlobalSearch`
* `NotificationPanel`
* `HelpSupportPanel`
* `ProfileMenuPanel`
* `WorkspaceManager`
* `WorkspaceSelector`
* shared buttons
* shared tabs
* shared pills
* shared list rows
* shared chart containers

The difference between Employee and Admin should primarily be:

**DATA + ROLE + PERMISSIONS**

not:

**DESIGN SYSTEM**

---

# 16. FUNCTIONALITY PRESERVATION

Do not remove working Admin functionality.

Do not replace working Admin behavior with static mockups.

Do not turn interactive components into screenshots.

Preserve existing Admin:

* buttons
* actions
* filters
* dropdowns
* tables
* charts
* workspace functionality
* profile actions
* notifications
* search
* module interactions
* existing controls

When a component is visually replaced, reconnect the existing Admin behavior to the new visual component.

---

# 17. DO NOT CHANGE ADMIN DATA

This requirement is absolute.

Do NOT:

* rename existing Admin data unnecessarily
* change numbers
* change employee names
* change payroll amounts
* change department totals
* change attendance values
* change leave values
* change approval counts
* add fabricated records
* remove records
* invent new business data
* replace data with Employee data

The Employee Workspace is being used as the **design template**, not as the Admin data source.

---

# 18. DO NOT COPY EMPLOYEE-SPECIFIC CONTENT

Do not accidentally leave Employee-specific content in Admin.

For example, do not copy:

* Employee-specific greeting data
* Employee-specific payslip information
* Employee-specific leave balance
* Employee-specific personal profile information
* Employee-specific tasks
* Employee-specific employee-only actions

Where an Employee component is reused, replace its content with the corresponding existing Admin data.

---

# 19. VISUAL QUALITY TARGET

The Employee Workspace currently represents the desired quality bar.

The Admin Workspace should match its:

* cleanliness
* spacing
* balance
* hierarchy
* restraint
* consistency
* readability
* visual polish
* component quality
* whitespace
* alignment

Avoid the current Admin dashboard feeling like a collection of large independent dashboard widgets.

It should instead feel like a **cohesive workspace**.

The Employee Workspace should be the visual reference while implementing this.

---

# 20. COLOR SYSTEM

Use the existing shared brand tokens.

Do not introduce a new Admin color palette.

Preserve the existing brand colors and semantic status colors.

The Employee Workspace's color usage should determine:

* emphasis
* active states
* links
* badges
* buttons
* backgrounds
* borders
* icon containers

Do not introduce gradients merely to make Admin look different.

---

# 21. RESPONSIVE BEHAVIOR

Use the Employee Workspace responsive behavior as the baseline.

Admin should respond consistently across:

* desktop
* tablet
* mobile

The same component should behave similarly in both workspaces.

---

# 22. IMPLEMENTATION ORDER

Do this in the following order:

### Phase 1 — Establish Employee Workspace as the visual source

Study the provided Employee Workspace source/document and editable Figma design.

Identify:

* components
* spacing
* layout
* header
* cards
* panels
* authentication
* workspace management
* app launcher
* notifications
* help
* profile
* responsive behavior

### Phase 2 — Audit existing Admin

Identify all existing Admin:

* data
* components
* functionality
* cards
* modules
* interactions
* authentication
* workspace logic

### Phase 3 — Map Admin data to Employee components

For every Admin component:

`Admin data → Employee component pattern`

### Phase 4 — Rebuild the Admin visual layer

Reuse the Employee Workspace design system.

### Phase 5 — Reconnect Admin functionality

Make sure all existing Admin functionality continues to work.

### Phase 6 — Verify data integrity

Confirm that Admin data has not been changed.

### Phase 7 — Verify visual consistency

Compare Employee and Admin side-by-side.

The reaction should be:

> "These are the same application."

The only obvious difference should be:

> **the user role and the data being displayed.**

---

# 23. IMPORTANT FINAL RULE

Do not finish by simply making the current Admin dashboard "look a little more like" the Employee Workspace.

That is NOT the objective.

The objective is:

> **Take the Employee Workspace design and experience as the foundation, clone its UI/component/interaction system into Admin, and populate that cloned experience with the existing Admin data and Admin permissions.**

Think of the Employee Workspace as the **master template**.

Admin is a **role-specific instance of that template**.

### FINAL MODEL

**ONE PRODUCT**

**ONE DESIGN SYSTEM**

**ONE COMPONENT LIBRARY**

**ONE WORKSPACE EXPERIENCE**

### Employee

`Employee Role + Employee Data`

### Admin

`Admin Role + Existing Admin Data`

The UI should remain fundamentally the same.

Only the data, role, permissions, and role-specific actions should change.

Do not make further design decisions that move Admin away from the Employee Workspace source of truth unless technically necessary.
