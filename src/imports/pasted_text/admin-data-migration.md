# ADMIN WORKSPACE — DATA MIGRATION INTO EMPLOYEE WORKSPACE BRANCH

## OBJECTIVE

This project is based on a **duplicated/branched version of the Employee Workspace**.

The Employee Workspace has already been established as the desired UI/UX.

The branch is therefore the **new Admin Workspace UI foundation**.

Your task is NOT to redesign the Admin Workspace.

Your task is to take the **existing Admin Workspace data and Admin-specific content** and display it inside this branched Employee Workspace.

### Core instruction

**KEEP THE BRANCHED EMPLOYEE WORKSPACE UI EXACTLY AS IT IS.**

**REPLACE THE EMPLOYEE DATA WITH THE EXISTING ADMIN DATA.**

Think of this as:

```text
EMPLOYEE WORKSPACE BRANCH
        +
EXISTING ADMIN DATA
        =
ADMIN WORKSPACE
```

---

# 1. DO NOT CHANGE THE EMPLOYEE WORKSPACE DESIGN

The branched Employee Workspace is now the design source of truth.

Do not redesign it.

Do not restyle it.

Do not create an alternative Admin visual system.

Do not change:

* header layout
* header spacing
* header height
* app launcher design
* app launcher layout
* notification UI
* help/support UI
* language selector
* profile menu
* dropdowns
* cards
* card spacing
* card heights
* card radius
* borders
* shadows
* typography
* buttons
* badges
* tables
* empty states
* grid
* responsive behaviour
* workspace management UI
* Customize Layout
* Rearrange Workspace
* Save Workspace
* Discard Workspace
* authentication screens
* login screens
* PIN screens
* OTP screens
* organisation selection
* loading screens
* forgot PIN flow
* authentication transitions
* modal patterns
* panel patterns
* animations

All of these already exist in the branched Employee Workspace.

**KEEP THEM.**

---

# 2. ADMIN DATA IS THE DATA SOURCE

Use the existing Admin Workspace implementation/data as the source for Admin information.

Transfer the Admin information into the corresponding structures in the Employee Workspace branch.

This includes existing:

* Admin dashboard data
* Admin metrics
* Admin cards
* Admin tables
* Admin charts
* Admin employee/organisation information
* Admin notifications
* Admin profile information
* Admin modules
* Admin announcements
* Admin reports
* Admin financial information
* Admin workforce information
* Admin-specific content
* existing Admin state
* existing Admin functionality where applicable

Do not invent replacement data.

Do not create fake Admin data.

Do not use Employee data where Admin data already exists.

---

# 3. DATA MAPPING

Map the Admin data into the existing Employee Workspace component structure.

For example:

```text
Employee Card Component
        ↓
same card component
        ↓
Admin data
```

NOT:

```text
Employee Card Component
        ↓
redesign card for Admin
```

The components remain the same.

The data changes.

---

# 4. PRESERVE ADMIN DATA EXACTLY

Do not change existing Admin:

* values
* numbers
* names
* labels
* statistics
* chart values
* table values
* notification content
* organisation information
* module information
* business information

unless a technical mapping is absolutely required.

If a data field already exists in Admin, use it.

If a field does not exist, do not fabricate it.

---

# 5. REMOVE EMPLOYEE DATA FROM THE BRANCH

The branch currently contains Employee data because it was duplicated from Employee Workspace.

Replace Employee-specific data with the corresponding Admin data.

Do not leave Employee-specific demo information visible in the Admin experience.

This includes Employee-specific:

* names
* profile information
* salary information
* attendance
* leave information
* personal tasks
* personal documents
* employee financial information
* employee notifications
* employee-only dashboard information

Only retain Employee structures/components when they are being used as the UI template.

---

# 6. APP LAUNCHER

Keep the App Launcher exactly as it exists in the branched Employee Workspace.

Do not redesign it.

Do not introduce new category sections.

Do not reorganize it into Admin categories.

Use the same Employee App Launcher layout and component.

Populate it with the existing Admin modules/data.

The desired result is:

**Employee App Launcher UI + Admin modules**

---

# 7. HEADER

Keep the branched Employee Workspace header exactly as it is.

Populate it with Admin information.

Do not create a separate Admin header.

Do not add:

**"powered by NotchHR"**

to the Admin header.

Use the existing Admin branding/data where the Employee header currently expects organisation/user information.

---

# 8. PROFILE

Keep the Employee Profile Menu component and behaviour.

Populate it with the existing Admin profile data.

Do not copy Employee profile information.

Admin-specific profile/account actions should use the existing Admin functionality/data.

---

# 9. NOTIFICATIONS

Keep the Employee Notification component exactly as it is.

Replace the Employee notification data with the existing Admin notification data.

Preserve the Employee:

* grouping
* layout
* unread behaviour
* badge
* panel
* scrolling
* mark-all-as-read interaction
* styling

Only the data should come from Admin.

---

# 10. HELP & SUPPORT

Keep the Employee Help & Support component.

Use the existing Admin help/support content.

Do not redesign the panel.

Do not introduce a separate Admin Help UI.

---

# 11. LANGUAGE

Keep the Employee Language Selector.

Use the existing Admin language data/configuration.

---

# 12. WORKSPACE MANAGEMENT

This is important.

The branched Employee Workspace already contains:

* Manage Workspace
* workspace switching
* Customize Layout
* Rearrange Workspace
* drag and drop
* mobile reorder
* add/remove modules
* Save Workspace
* Discard
* Reset
* dirty/unsaved state
* workspace persistence

**DO NOT REMOVE THESE.**

Keep the existing implementation from the Employee branch.

The Admin Workspace should inherit this functionality.

Where module/card data is required, use Admin modules/cards.

---

# 13. AUTHENTICATION

Keep the Employee authentication experience from the branch.

Do not remove:

* login
* PIN
* OTP
* loading
* organisation selection
* forgot PIN
* verification
* success
* responsive authentication UI

The authentication architecture should remain available because the application will eventually support:

```text
app.hr.org

        ↓

Choose User Type

   Employee / Admin

        ↓

Authentication

        ↓

Correct Workspace
```

For this phase, do not redesign the authentication UI.

---

# 14. ADMIN USER CONTEXT

The branch should now represent an Admin user context.

Where the Employee branch currently determines data using Employee context, replace that data source with the existing Admin context.

The important distinction is:

```text
SAME COMPONENT
SAME UI
SAME UX
SAME LAYOUT

DIFFERENT USER CONTEXT
DIFFERENT DATA
```

---

# 15. SHARED COMPONENT PRINCIPLE

Do not create duplicate Admin components when the Employee component can be reused.

Prefer:

```text
Card
Header
AppLauncher
NotificationPanel
HelpSupportPanel
LanguageSelector
ProfileMenu
WorkspaceManager
FigmaTable
EmptyCard
SecHead
```

with Admin data.

Do not create:

```text
AdminCard
AdminHeader
AdminAppLauncher
AdminNotificationPanel
```

unless the existing architecture genuinely requires a separate implementation.

The objective is one shared product experience.

---

# 16. ADMIN FUNCTIONALITY

Preserve existing Admin functionality.

Where the Employee branch already has the same interaction, reuse the Employee implementation.

Where Admin has unique functionality, preserve the existing Admin implementation and connect it to the corresponding Employee UI structure.

Do not remove working Admin functionality simply because the visual layer has changed.

---

# 17. DO NOT TOUCH PLAN LOGIC YET

This is NOT the plan-cleanup phase.

Do not:

* redesign plans
* change plan definitions
* add plans
* remove plans
* change plan permissions
* reorganize plan categories
* create new plan logic

We will handle Admin plan presentation and plan cleanup later.

For now:

**GET THE ADMIN DATA DISPLAYING CORRECTLY INSIDE THE EMPLOYEE WORKSPACE BRANCH.**

---

# 18. DO NOT MODIFY THE ORIGINAL EMPLOYEE WORKSPACE

Very important.

The original Employee Workspace must remain untouched.

Only work on the duplicated/branched version.

The architecture should effectively become:

```text
EMPLOYEE WORKSPACE
       │
       ├── Original Employee Version
       │       └── Employee data
       │
       └── Admin Branch
               └── Admin data
```

The original Employee Workspace remains the Employee product.

The branch becomes the Admin product.

Both should share the same visual/component foundation.

---

# 19. SUCCESS CRITERIA

When this work is complete, I should be able to look at the Admin Workspace and immediately recognize:

> "This is the same Workspace UI as Employee."

The visual system should not feel like a separate application.

The difference should primarily be:

```text
EMPLOYEE
User = Employee
Data = Employee

ADMIN
User = Admin
Data = Admin
```

The UI foundation remains the same.

---

# 20. IMPLEMENTATION RULE

Before changing anything, inspect the existing branched Employee Workspace.

Identify where each piece of data currently comes from.

Then identify the corresponding Admin data source.

Replace the data source rather than rebuilding the component.

### Do NOT:

* rebuild components unnecessarily
* redesign components
* create new layouts
* invent Admin UI
* invent Admin data
* remove existing Employee Workspace functionality
* remove Workspace Management
* remove authentication
* remove responsive behaviour

### DO:

* preserve the branch
* preserve its UI
* preserve its interactions
* preserve its layout engine
* preserve its component system
* preserve its authentication experience
* preserve its workspace management
* replace Employee data with Admin data
* connect existing Admin functionality/data
* verify everything still works

---

# FINAL INSTRUCTION

**This is a data/context migration into an existing UI branch, not a design project.**

The branched Employee Workspace is already the design we want.

Do not improve it.

Do not reinterpret it.

Do not redesign it.

Do not create an Admin version of the design.

Simply make this:

```text
BRANCHED EMPLOYEE WORKSPACE
+
EXISTING ADMIN DATA
+
EXISTING ADMIN FUNCTIONALITY
=
ADMIN WORKSPACE
```

Keep the original Employee Workspace untouched.

Keep all Admin data intact.

Keep the Employee Workspace UI/UX intact.

The goal is one product, one UI system, one component language, two user contexts.
