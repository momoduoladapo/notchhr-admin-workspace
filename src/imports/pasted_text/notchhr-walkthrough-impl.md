# NOTCHHR FINAL WALKTHROUGH IMPLEMENTATION

Make one final implementation of the NotchHR product walkthrough system.

**This is a walkthrough task only. Do not redesign, restructure, or restyle the existing product.**

The existing Employee Workspace and Admin Workspace designs are already approved. Preserve them exactly.

---

## 1. ONE WALKTHROUGH SYSTEM

Use **one shared walkthrough component/system** across NotchHR.

The walkthrough must automatically use the correct guide based on the authenticated user's role.

### HR Admin

Show the **Admin Workspace walkthrough**.

### Employee

Show the **Employee Workspace walkthrough**.

Do not create two visually different walkthrough systems.

Only the walkthrough content and highlighted UI targets should change according to the user's role.

---

# 2. AUTH / LOGIN SCREEN

The walkthrough must also be available from the authentication/login experience.

After authentication, determine the user's role and launch the appropriate walkthrough.

### HR Admin login

The HR Admin must receive the **Admin walkthrough**.

Do NOT show the Employee walkthrough to an HR Admin.

### Employee login

The employee must receive the **Employee walkthrough**.

Do NOT show the Admin walkthrough to an Employee.

The auth-screen walkthrough must use the **same walkthrough content, styling, positioning, navigation and interaction pattern** as the corresponding Workspace walkthrough.

Do not create a separate auth walkthrough design.

---

# 3. HR ADMIN WALKTHROUGH

The Admin walkthrough should explain the actual Admin Workspace that already exists.

Guide the HR Admin through the real interface in a logical order:

1. **Admin Dashboard**

   * Explain that this is the organisation overview.
   * Highlight the KPI cards and organisation-level information.

2. **Global Search / Workspace Navigation**

   * Explain how the HR Admin can navigate and find information.

3. **Workforce**

   * Explain employee/workforce management.
   * Highlight the existing employee management entry point.

4. **Onboarding**

   * Explain that the HR Admin can add an employee individually or bulk upload employees.
   * Use the existing onboarding flow.
   * Do not invent additional onboarding steps.

5. **Attendance**

   * Highlight the existing Attendance area.
   * Explain that attendance configuration and attendance information are available to the HR Admin.

6. **Payroll**

   * Highlight the existing Payroll area.
   * Explain wallet/payroll functionality using the existing interface.

7. **Leave**

   * Highlight the existing Leave functionality.

8. **Approvals**

   * Highlight the existing Pending Approvals area where applicable.

9. **Workforce Insights**

   * Highlight the existing workforce analytics/demographic/department information already present on the dashboard.

10. **Quick Actions**

    * Explain the existing Quick Actions available to the HR Admin.

11. **Profile / Account**

    * Highlight the HR Admin's profile/account controls.

12. **Notifications / Help / App Launcher**

    * Explain only the controls that already exist in the current interface.

---

# 4. EMPLOYEE WALKTHROUGH

Preserve the Employee Workspace walkthrough that has already been established.

The Employee walkthrough must focus on the employee's actual workspace and not expose Admin functionality.

Use the existing Employee Workspace areas and components.

The walkthrough should explain the employee's:

* Workspace overview
* My Workplace
* Attendance
* Leave
* Payslip/pay information
* Requests
* Tasks/actions
* Documents
* Goals/KPIs
* Relevant employee information
* Existing navigation and account controls

Only highlight elements that actually exist in the current Employee Workspace.

---

# 5. IMPORTANT WALKTHROUGH RULES

The walkthrough must:

* highlight the actual UI element being explained
* use the existing component wherever possible
* use the existing NotchHR design system
* use the existing typography
* use the existing colours
* use the existing spacing
* use the existing button style
* use the existing overlay/tour treatment
* maintain the current product layout

Do not redesign the underlying screen to accommodate the walkthrough.

The walkthrough should adapt to the interface, not the other way around.

---

# 6. DO NOT INVENT PRODUCT FEATURES

This is extremely important.

Do NOT generate:

* new dashboard cards
* new onboarding steps
* new modules
* new menus
* new settings
* new analytics
* new workflows
* new navigation
* fake data
* fake metrics
* fake HR processes
* additional setup checklists
* duplicate onboarding sections

Only describe functionality that already exists in the current NotchHR implementation.

The **five existing onboarding steps are the only onboarding steps**:

1. Set Up Organization
2. Add Employees
3. Configure Attendance
4. Set up Payroll
5. Add Additional Admin

Do not create another onboarding process.

---

# 7. EMPTY / NEW ORGANISATION STATE

Respect the existing empty-state logic.

When an HR Admin has just created an organisation and has not yet added employees:

* keep the existing KPI cards as standalone empty-state KPI cards
* keep the existing dashboard-ready illustration
* keep the existing Add Employee action
* keep the existing Import Employees in Bulk action
* keep the existing five onboarding cards

Do not replace the empty state with a newly invented walkthrough screen.

The walkthrough should explain the existing interface.

---

# 8. AFTER EMPLOYEE UPLOAD

When employees have been added, the Admin walkthrough must automatically work with the populated Admin Dashboard.

Do not create another dashboard.

The existing cards should simply transition from their empty state to their populated state according to the existing product logic.

For example:

* Attendance can expose **Configure Attendance** when attendance has not yet been configured.
* Payroll can expose **Create Wallet** when the organisation has employees but has not created its wallet.
* After the wallet is created, the existing Payroll card can show the wallet balance and **Create Payroll** action.
* Other modules should expose their existing empty or populated states.

Do not add unrelated content just because a module is empty.

---

# 9. WALKTHROUGH BEHAVIOUR

The walkthrough should:

* appear only when appropriate for the user
* be dismissible
* support Next / Back
* clearly show the current step
* allow the user to Skip
* finish cleanly
* not trap the user
* not block normal navigation unnecessarily
* remember completion so the user is not repeatedly forced through it

If the user chooses to replay the walkthrough, replay the same role-specific walkthrough.

---

# 10. ROLE CONTEXT IS CRITICAL

The HR Admin interface must always be described using **HR/Admin terminology**.

Do not use Employee terminology when the user is an HR Admin.

For example:

**Admin:**
"Manage your workforce, attendance, payroll, leave and approvals."

**Employee:**
"View your attendance, leave, payslips, requests and workplace information."

The walkthrough must never confuse the two roles.

---

# 11. FINAL CONSTRAINT

Do NOT make any visual redesign.

Do NOT change the existing Admin Workspace.

Do NOT change the existing Employee Workspace.

Do NOT change the existing dashboard cards.

Do NOT change the existing onboarding cards.

Do NOT add a sidebar.

Do NOT create new UI just for the walkthrough.

Do NOT generate additional product content.

**Only implement/fix the walkthrough system and make it role-aware.**

The final result should be:

**Login → authenticate → detect role → launch correct walkthrough → highlight the existing workspace → finish walkthrough → user continues into the existing product.**

One walkthrough system.

Two role-specific guides.

Existing design preserved.
