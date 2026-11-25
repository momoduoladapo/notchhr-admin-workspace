# ALL EMPLOYEES — ACTIONS & BULK ACTIONS

Update the existing **NotchHR → Employee → All Employees** page.

Do not redesign the page from scratch.

Keep the current layout, employee data, table, navigation, design system, typography, colors, and overall visual direction.

Add the following operational controls exactly as specified.

---

# 1. BULK ACTIONS

Create a **Bulk Actions** control positioned above the employee directory.

Use a dropdown/menu pattern rather than displaying every action as a large individual button.

The menu label must be:

**Bulk Actions**

When opened, display exactly these actions:

1. **Add to branch**
2. **Add to team**
3. **Add to salary scheme**
4. **Assign license**
5. **Verify bank accounts**
6. **Confirm employees**
7. **Activate Employees**
8. **Deactivate Employees**
9. **Validate RSA**
10. **Custom salary template for nigeria**
11. **Custom salary template for ivory coast**

Do not rename these actions.

Do not add additional bulk actions.

---

# 2. BULK SELECTION

The employee table must support selecting employees.

Add:

* Select-all checkbox in the table header.
* Individual checkbox for every employee row.
* Selected-row visual state.
* Bulk Actions becomes contextually useful when employees are selected.

When one or more employees are selected, clearly communicate the number selected.

Example:

**3 selected**

Do not invent employee records.

The selection must operate on the supplied employee dataset.

---

# 3. BULK ACTION BEHAVIOUR

Each bulk action should be an actual interactive demo.

### Add to branch

When selected, open the appropriate NotchHR modal/dialog for assigning the selected employee(s) to a branch.

Use the existing NotchHR form/modal patterns.

### Add to team

Open an assignment dialog for selecting a team.

### Add to salary scheme

Open a salary-scheme assignment dialog.

### Assign license

Open a license-assignment confirmation/interaction.

Respect the supplied license information:

**You have 42 licenses, you need 212 licenses for all your employees.**

Do not invent additional license numbers.

### Verify bank accounts

Open the appropriate verification confirmation/interaction.

### Confirm employees

Open an employee confirmation workflow.

### Activate Employees

Open a confirmation dialog before activating selected employees.

### Deactivate Employees

Open a confirmation dialog before deactivating selected employees.

### Validate RSA

Open the appropriate RSA validation workflow.

---

# 4. SALARY TEMPLATE DOWNLOADS

The following two Bulk Actions are different from the other actions because they are **downloadable Excel templates**.

Display them as download actions:

### Custom salary template for nigeria

### Custom salary template for ivory coast

When clicked, initiate/download the appropriate Excel salary template.

Do not substitute CSV, PDF, or another format.

The required format is:

**Excel (.xlsx)**

If the actual template files already exist in the project, use those files.

If the files do not yet exist, create clearly structured downloadable Excel templates appropriate for their respective countries rather than pretending a download exists.

Do not fabricate employee salary records inside the templates.

The templates should function as blank/custom salary import templates unless an existing official template is already provided by the project.

---

# 5. ACTIONS

Create a separate **Actions** control beside/near Bulk Actions.

Use a dropdown/menu.

The menu must contain exactly:

1. **import data**
2. **Export data**
3. **Bulk edit**
4. **upload custom salary**

Do not rename these labels.

Do not add additional Actions.

---

# 6. IMPORT DATA

Make **import data** an actual upload interaction.

When clicked:

* Open an import/upload modal.
* Allow the user to select an appropriate employee data file.
* Provide a clear upload area.
* Provide Cancel and appropriate continuation controls using existing NotchHR patterns.
* Validate the file type before proceeding.
* Show a realistic demo import workflow.

Do not silently pretend an import occurred.

Do not fabricate imported employees.

---

# 7. EXPORT DATA

Make **Export data** functional.

When clicked, provide an export interaction using the current employee dataset.

The exported data should correspond to the employee records currently available in the application.

Do not invent additional employees.

Do not expose unmasked salaries.

Preserve the salary masking exactly as displayed in the application.

Use an appropriate downloadable data format consistent with the existing application.

---

# 8. BULK EDIT

Make **Bulk edit** functional.

The user must first select one or more employees.

When Bulk edit is selected:

* Open a modal.
* Clearly indicate the selected employee count.
* Present editable employee fields supported by the existing application.
* Use existing NotchHR form controls.
* Allow the user to apply changes.
* Show a successful completion state after submission.

Do not invent unsupported employee fields.

---

# 9. UPLOAD CUSTOM SALARY

Make **upload custom salary** an actual upload workflow.

When clicked:

* Open a modal.
* Allow the user to upload a custom salary file.
* Provide a clear upload/drop zone.
* Show supported file information.
* Provide validation feedback.
* Allow cancellation.
* Provide a realistic processing/success state.

Use the existing NotchHR design system.

Do not display or invent real salary figures.

---

# 10. MENU DESIGN

The two controls should appear as compact enterprise application controls:

**[ Bulk Actions ▼ ] [ Actions ▼ ]**

Position them in the employee-directory toolbar alongside the search/filter controls.

Do not allow the toolbar to become overcrowded.

Use the existing NotchHR button and dropdown components.

Primary actions should use the existing NotchHR purple:

**#440F7C**

Secondary actions should use the existing neutral treatment.

Use:

**#D62196**

only as an accent where appropriate.

---

# 11. DROPDOWN ORGANIZATION

The Bulk Actions menu contains 11 items, so make it easy to scan.

Use sensible visual grouping while keeping the exact action names.

For example:

**Employee assignment**

* Add to branch
* Add to team
* Add to salary scheme

**Employee administration**

* Assign license
* Verify bank accounts
* Confirm employees
* Activate Employees
* Deactivate Employees
* Validate RSA

**Salary templates**

* Custom salary template for nigeria
* Custom salary template for ivory coast

Do not add these group names as new actions. They are only visual group labels.

---

# 12. ACTION MENU ORGANIZATION

The Actions menu contains exactly:

**Data**

* import data
* Export data

**Editing**

* Bulk edit

**Salary**

* upload custom salary

Again, these group labels are visual organization only and must not become additional menu actions.

---

# 13. EMPTY / DISABLED STATES

If an action requires employee selection:

* Clearly communicate that selection is required.
* Disable the action or show an appropriate contextual state when no employees are selected.
* Do not open a meaningless workflow.

For example:

**Select employees to use this bulk action.**

Use existing NotchHR feedback patterns.

---

# 14. CONFIRMATION MODALS

Destructive or state-changing actions such as:

* Deactivate Employees
* Activate Employees
* Confirm employees
* Add to branch
* Add to team
* Add to salary scheme

should use appropriate confirmation/assignment dialogs.

Keep dialogs compact and focused.

Do not use unnecessary multi-step flows where a simple confirmation is sufficient.

---

# 15. DESIGN SYSTEM

Use the existing NotchHR Design System.

Typography:

**Poppins**

Brand:

**#440F7C**

**#D62196**

Use existing:

* Buttons
* Dropdowns
* Checkboxes
* Modals
* Form controls
* Toasts
* Upload components
* Tables
* Icons
* Spacing
* Border radius
* Elevation

Do not create a separate component style.

---

# 16. FUNCTIONALITY RULE

These are not decorative buttons.

Every action must have an appropriate working interaction in the demo.

The user should be able to:

* Select employees
* Open Bulk Actions
* Open Actions
* Start workflows
* Cancel workflows
* Confirm workflows
* See validation states
* See success states
* Download templates
* Import data through an upload flow
* Export available employee data
* Bulk edit selected employees
* Upload custom salary files

Where a backend integration is not available, implement the complete frontend demo workflow with local application state rather than creating a dead button.

---

# 17. DATA INTEGRITY

The existing employee data remains the source of truth.

Do not alter:

* Employee names
* Emails
* Staff IDs
* Profile completion
* Employee statuses
* Masked salaries

Do not invent employees.

Do not unmask salaries.

Do not invent license numbers.

Do not invent salary values.

Do not add unsupported employee information.

---

# FINAL RESULT

The All Employees page should now feel like a **real operational HR employee-management system**, not a static employee table.

The toolbar should provide:

**Search | Filters | Bulk Actions | Actions**

The employee table should provide:

**Select | Employee | Profile | Status | Monthly Salary | Staff ID | Email | Actions**

All interactions should use the existing NotchHR Design System and feel production-ready.
