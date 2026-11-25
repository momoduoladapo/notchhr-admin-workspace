# NOTCHHR — ALL EMPLOYEES MODULE

Design and implement the **All Employees** page inside the existing **Employee Module** of the NotchHR application.

The previously supplied Employee Module dashboard and uploaded Employee screenshot establish the application context.

Use the **existing NotchHR Design System** already established in this project as the visual source of truth.

This is an operational enterprise HR page, so prioritize:

* Clear information hierarchy
* High information density
* Excellent alignment
* Easy scanning
* Strong search/filtering
* Clean employee records
* Consistent interaction patterns
* Responsive behavior
* Production-quality UI

Do not create a generic HR template.

---

# 1. EMPLOYEE MODULE CONTEXT

The page belongs to the Employee module.

The Employee module contains exactly these sub-modules:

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

On this page:

**All Employees** must be the active Employee sub-module.

Do not add or remove Employee sub-modules.

---

# 2. PAGE HEADER

Create a compact application header consistent with the existing NotchHR application.

### Breadcrumb

Employee

→

All Employees

### Page title

**All Employees**

The page should immediately communicate that this is the organization's employee directory.

Do not add invented marketing copy.

---

# 3. LICENSE INFORMATION

Display the supplied license information prominently near the top of the page:

**You have 42 licenses, you need 212 licenses for all your employees.**

This should be presented as a clear informational/attention banner.

Do not change the numbers.

Do not calculate or replace the wording.

Do not invent a license percentage.

Do not add a fictional upgrade price.

The banner should be visually noticeable but should not overwhelm the employee directory.

---

# 4. EMPLOYEE DIRECTORY

Create the main **All Employees** directory beneath the page header/license message.

The directory should be the primary focus of the page.

Use a modern enterprise employee-list pattern.

Prefer a clean table/list layout rather than large profile cards because this is an operational directory with multiple employee records.

---

# 5. SEARCH

Include the supplied search functionality.

Use the NotchHR design system's search input treatment.

The supplied source contains:

`search.svg`

Use the existing project icon/search asset where available.

Search should allow the user to search employee records by relevant employee information such as:

* First name
* Last name
* Staff ID
* Email

Do not create fake search results.

Search must operate against the employee data available in the demo.

---

# 6. EMPLOYEE FILTERS

Provide practical filtering controls appropriate for the existing employee records.

At minimum, provide an **Employee Status** filter.

Available statuses in the supplied data are:

**Active Employee**

**Inactive Employee**

Do not invent additional employee-status values.

If other filtering controls already exist in the project's design system, use them only where they can operate on actual supplied data.

Do not create filters that appear functional but have no data behind them.

---

# 7. EMPLOYEE TABLE

Create a clean, highly readable employee table.

Recommended columns:

### Employee

Show:

* Avatar
* First name
* Last name

### Profile

Show the supplied profile completion percentage.

### Employee Status

Show the supplied status.

### Monthly Salary

Show the supplied masked salary exactly as provided.

### Staff ID

Show the supplied Staff ID.

### Email

Show the supplied email.

### Actions

Provide the existing NotchHR employee-record action pattern if one already exists in the design system.

Do not invent employee information.

---

# 8. EXACT EMPLOYEE DATA

The following data is the **absolute source of truth**.

Use these records exactly.

Do not change names.

Do not correct spelling.

Do not change emails.

Do not change Staff IDs.

Do not change profile percentages.

Do not change employee statuses.

Do not reveal or unmask salaries.

Do not generate additional employees.

---

## EMPLOYEE 01

Avatar/name:

**Odunola Oseni**

Profile:

**100%**

Employee Status:

**Active Employee**

Monthly Salary:

***********

Staff ID:

**23409**

Email:

**[ooseni705@gmail.com](mailto:ooseni705@gmail.com)**

Avatar source:

`https://ui-avatars.com/api/?background=F7D3EA&color=D62196&name=Odunola+Oseni`

Display the avatar using the existing NotchHR avatar styling.

---

## EMPLOYEE 02

Avatar/name:

**Chika Oseni**

Profile:

**100%**

Employee Status:

**Active Employee**

Monthly Salary:

***************

Staff ID:

**LAC/2025**

Email:

**[ooseni@atb.tech](mailto:ooseni@atb.tech)**

Avatar source:

`https://ui-avatars.com/api/?background=F7D3EA&color=D62196&name=Chika+Oseni`

---

## EMPLOYEE 03

Avatar/name:

**Sarah NewOrg**

Profile:

**93%**

Employee Status:

**Inactive Employee**

Monthly Salary:

*********

Staff ID:

**Testfghj**

Email:

**[sarah@myxalary.com](mailto:sarah@myxalary.com)**

Avatar source:

`https://ui-avatars.com/api/?background=F7D3EA&color=D62196&name=Sarah+NewOrg`

---

## EMPLOYEE 04

Avatar/name:

**Idris Adeniji**

Profile:

**100%**

Employee Status:

**Inactive Employee**

Monthly Salary:

***************

Staff ID:

**1**

Email:

**[soyebola@atb.tech](mailto:soyebola@atb.tech)**

Avatar source:

`https://ui-avatars.com/api/?background=F7D3EA&color=D62196&name=Idris+Adeniji`

---

## EMPLOYEE 05

Avatar/name:

**Ahmad Adeniji**

Profile:

**100%**

Employee Status:

**Active Employee**

Monthly Salary:

***********

Staff ID:

**2**

Email:

**[idrisade@atbtechsoft.com](mailto:idrisade@atbtechsoft.com)**

Avatar source:

`https://ui-avatars.com/api/?background=F7D3EA&color=D62196&name=Ahmad+Adeniji`

---

## EMPLOYEE 06

Avatar/name:

**Eyimofe Adeniji**

Profile:

**100%**

Employee Status:

**Active Employee**

Monthly Salary:

***********

Staff ID:

**3**

Email:

**[bayp@gmail.com](mailto:bayp@gmail.com)**

Avatar source:

`https://ui-avatars.com/api/?background=F7D3EA&color=D62196&name=Eyimofe+Adeniji`

---

## EMPLOYEE 07

Avatar/name:

**Kenny Adeniji**

Profile:

**100%**

Employee Status:

**Active Employee**

Monthly Salary:

****************

Staff ID:

**4**

Email:

**[deniji@atbtechsoft.com](mailto:deniji@atbtechsoft.com)**

Avatar source:

`https://ui-avatars.com/api/?background=F7D3EA&color=D62196&name=Kenny+Adeniji`

---

## EMPLOYEE 08

Avatar/name:

**Victoria Adeniji**

Profile:

**100%**

Employee Status:

**Active Employee**

Monthly Salary:

***********

Staff ID:

**5**

Email:

**[ooseni@atbtechsoft.com](mailto:ooseni@atbtechsoft.com)**

Avatar source:

`https://ui-avatars.com/api/?background=F7D3EA&color=D62196&name=Victoria+Adeniji`

---

## EMPLOYEE 09

Avatar/name:

**Folashade Adeniji**

Profile:

**100%**

Employee Status:

**Active Employee**

Monthly Salary:

***********

Staff ID:

**6**

Email:

**[ooseni+2@atbtechsoft.com](mailto:ooseni+2@atbtechsoft.com)**

Avatar source:

`https://ui-avatars.com/api/?background=F7D3EA&color=D62196&name=Folashade+Adeniji`

---

## EMPLOYEE 10

Avatar/name:

**PETER PETER**

Profile:

**100%**

Employee Status:

**Inactive Employee**

Monthly Salary:

**************

Staff ID:

**TEST1234**

Email:

**[soyebola+009@atb.tech](mailto:soyebola+009@atb.tech)**

Avatar source:

`https://ui-avatars.com/api/?background=F7D3EA&color=D62196&name=PETER+PETER`

---

# 9. PROFILE COMPLETION

Display the supplied profile completion value for each employee.

For example:

**100%**

or

**93%**

Use a subtle progress indicator or percentage treatment consistent with the NotchHR Design System.

Do not calculate new values.

Do not alter the supplied percentages.

---

# 10. STATUS DESIGN

Use clear status badges.

### Active Employee

Use the existing NotchHR positive/success treatment from the design system.

### Inactive Employee

Use the existing neutral/inactive treatment.

Do not introduce a new status color system.

Do not rename the statuses.

---

# 11. SALARY PRIVACY

Monthly salaries are intentionally masked in the supplied data.

Preserve the masks exactly.

For example:

***********

Do not expose actual salary figures.

Do not replace the masks with fake currency values.

Do not create a "show salary" interaction that reveals nonexistent salary data.

---

# 12. EMPLOYEE ROW ACTIONS

Each employee should be presented as an interactive record.

Use the existing NotchHR interaction conventions.

Where appropriate, allow the user to:

* Open the employee record
* View employee details

If an employee profile page already exists elsewhere in the project, connect the action to that existing route.

Do not create fictional employee details to populate an employee profile.

If no employee detail page exists yet, make the interaction visually ready for the future module without fabricating additional information.

---

# 13. PAGINATION

The supplied source ends with:

**svg1 of 22**

Treat the supplied pagination information as source data.

If this represents the current pagination state, display:

**1 of 22**

exactly.

Do not invent the total number of employee records beyond the supplied value.

Do not fabricate additional pages of employee data.

The visible records should remain the exact 10 supplied records.

---

# 14. EMPTY / MISSING DATA

Where information is not supplied, do not invent it.

Use a clean empty state such as an em dash or existing NotchHR missing-data treatment only where necessary.

However, do not replace supplied values with placeholders.

---

# 15. DESIGN SYSTEM

Use the existing NotchHR Design System.

### Typography

**Poppins**

### Brand colors

**#440F7C** — Primary Purple

**#D62196** — Accent Magenta

**#FFFFFF** — White

Use the project's existing neutral/text colors and tokens rather than inventing new brand colors.

Do not introduce gradients.

Do not introduce arbitrary colors.

Do not redesign the NotchHR brand.

---

# 16. VISUAL DESIGN

The page should feel like a premium enterprise HR management application.

Prioritize:

* Compact table rows
* Strong alignment
* Clear column hierarchy
* Excellent whitespace
* Consistent avatars
* Clean status badges
* Subtle borders
* Appropriate card elevation
* Easy scanning
* Professional interaction states

Avoid:

* Oversized employee cards
* Excessive whitespace
* Huge avatars
* Decorative illustrations
* Unnecessary charts
* Unnecessary statistics
* Gradient backgrounds
* Excessive purple
* Excessive magenta
* Visual clutter

The employee records should be the focus.

---

# 17. PAGE WIDTH & ALIGNMENT

Use the existing application shell and content width.

Do not allow the employee table to become excessively narrow.

The table should use the available content width efficiently.

Avoid the common problem where the page content sits on one side while leaving a huge empty area on the opposite side.

The Employee directory should feel balanced across the full available workspace.

---

# 18. RESPONSIVE DESIGN

### Desktop

Use a full-width employee directory with all important columns visible.

### Tablet

Prioritize:

Employee → Status → Profile → Staff ID → Email → Actions

Collapse lower-priority information appropriately without deleting the underlying data.

### Mobile

Use a responsive employee-list/card treatment that preserves access to all supplied information.

Do not simply shrink the desktop table until it becomes unreadable.

---

# 19. FUNCTIONAL DEMO

Make the page functional.

The following should work:

* Employee search
* Status filtering
* Employee row interactions
* Pagination interaction where applicable
* View employee action where an existing route exists
* Navigation to all Employee sub-modules
* Active navigation state
* Responsive behavior

Use the supplied employee records as the demo dataset.

Do not create fake employees to make the interface appear more populated.

---

# 20. FINAL DESIGN INTENT

This should become the **production-quality All Employees directory for NotchHR**.

The final interface should feel:

**Modern + compact + enterprise + highly usable + unmistakably NotchHR.**

Use the supplied screenshot only as a reference for the legacy information architecture.

Use the **current NotchHR Design System** for the actual design.

### ABSOLUTE DATA RULE

**NO ADDITION.**

**NO SUBTRACTION.**

**NO REWRITING.**

**NO INVENTED EMPLOYEES.**

**NO INVENTED SALARIES.**

**NO INVENTED STAFF IDs.**

**NO INVENTED EMAILS.**

**NO INVENTED PROFILE DATA.**

**NO CHANGES TO THE SUPPLIED DATA.**

The supplied data is the single source of truth.
