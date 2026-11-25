# ADMIN DATA SOURCE OF TRUTH
Extracted from: `/workspaces/default/code/src/app/App.tsx`
Extraction method: Full file read (lines 0–3238), no paraphrasing.

---

## 1. ADMIN PROFILE DATA
**HARDCODED / MOCKED**

| Field       | Value                      |
|-------------|----------------------------|
| Name        | Amaka Eze                  |
| Title       | Eng. Manager               |
| Role        | Verified Admin             |
| Email       | amaka.eze@notchhr.io       |
| Department  | Engineering                |
| Status      | Active (shown with green shield badge) |
| Initials    | AE (fallback, derived from name split) |
| Avatar      | `imgAmakaEze` imported from `@/imports/Container/ef1c31dd034290602d3c7199ea9a323fa2848b55.png` |

Profile is displayed in the `ProfileDropdown` component and the header profile button. The admin user is identified as `"Amaka Eze"` both in the EMPLOYEES array and in the hardcoded header/profile references.

Header branding text: `"Admin Workspace"` / version `"v2.1"` / Help panel subtitle: `"NotchHR Admin · v2.1"`

---

## 2. ORGANISATION DATA
**HARDCODED / MOCKED**

| Field            | Value                 |
|------------------|-----------------------|
| Org Name         | NotchHR Demo Org      |
| Employee Count   | 248                   |
| Role of admin    | Admin                 |
| Setup progress   | 34% complete (orgState === 3) |
| Logo image       | `imgLogo` imported from `@/imports/Header/1e98815916c2da691000efb84bd865b81ff2aff7.png` |
| Logo alt text    | `"NotchHR"`           |

Org context displayed in ProfileDropdown:
- Label: `"NotchHR Demo Org"`
- Sub: `"Admin · 248 employees"`

No org IDs, country, plan, or multi-org array found. `NOT PRESENT IN CURRENT ADMIN`.

---

## 3. DASHBOARD CARD DATA
**HARDCODED / MOCKED**

### 3a. KPI Cards (rendered via `KPICard` component)

| Label             | Value | Trend   | Compare        | Status        | TrendUp |
|-------------------|-------|---------|----------------|---------------|---------|
| Total Employees   | 248   | +12.5%  | vs last month  | Growing       | true    |
| Active Employees  | 231   | +8.3%   | vs last month  | Healthy       | true    |
| Total Departments | 12    | +2      | this quarter   | Expanding     | true    |
| New Hires         | 18    | +6      | vs last month  | On Track      | true    |
| Exits             | 5     | -2      | vs last month  | Low Attrition | false   |

### 3b. Workforce Growth Card

- Title: `"Workforce Growth"`
- Sub-label: `"Headcount trend over time"`
- Default filter: `{ mode: "preset", preset: "6M" }`
- Y-axis labels visible in Figma SVG layout: `200`, `230`, `259`
- X-axis month labels visible: `Feb`, `Mar`, `Apr`, `May`, `Jun`, `Jul`
- Chart uses imported SVG paths from `@/imports/Card/svg-ifc41k8sc7`

### 3c. Payroll Overview Card

- Title: `"Payroll Overview"`
- **Wallet Balance**: `₦12,450,000` (or `₦••••••••` when privacy toggled)
- **Payroll Value**: `₦42.5M`
- **Emp. Payments**: `228`
- **Failed Payments**: `3`
- **Upcoming Payroll**: `Jun 28`
- Footer stat: `"Payroll Runs: 6 this year"`
- CTA button label: `"Run Payroll"`
- Card gradient: `linear-gradient(171.141deg, rgb(68,15,124) 0%, rgb(214,33,150) 100%)`
- Privacy toggle: `payPrivacy` state (default false)
- Chart SVG imported from `@/imports/Card-1/svg-a91i4he0b8`

### 3d. Attendance Overview Card

- Title: `"Attendance Overview"`
- Donut chart center label: `"78%"` / `"Present"`
- Total employees used for bar calculation: `239`
- Data: see Section 8 (ATTENDANCE_DATA)

### 3e. Workforce by Department Card

- Title: `"Workforce by Department"`
- Donut chart center label: `"248"` / `"Total"`
- Default year filter: current year (from `useState(NOW_Y)`)
- Data: see Section 9 (DEPT_DATA)

### 3f. Workforce Demographics Card

- Title: `"Workforce Demographics"`
- Default filter: `"gender"`
- Footer text: `"248 employees across 12 departments and 6 locations"`
- Data: see `DEMO_DATA_MAP` in Section 22

### 3g. Pending Approvals Card

Title: `"Pending Approvals"` — link: `"View All"`

Data from `PENDING_APPROVALS`:

| Type           | Count |
|----------------|-------|
| Annual Leave   | 14    |
| Expense Claims | 8     |
| Remote Work    | 6     |

### 3h. Quick Actions Card

Title: `"Quick Actions"` — displays first 6 of 8 items from `QUICK_ACTIONS` (see Section 22).

### 3i. Workforce Highlights Card

Title: `"Workforce Highlights"` — link: `"View All"`

Tabs: `Birthdays`, `Events`, `Anniversaries`, `Holidays`

**Birthdays tab data** (HARDCODED inline JSX):

| Name          | Role             | Date   | Days Away |
|---------------|------------------|--------|-----------|
| Amaka Eze     | Eng. Manager     | Jul 18 | 28        |
| Daniel Eze    | Data Analyst     | Jul 22 | 32        |
| Sarah Mensah  | Product Manager  | Aug 3  | 44        |
| Tolu Fashola  | Marketing Lead   | Aug 15 | 56        |

**Events tab data** (HARDCODED inline JSX):

| Title                    | Date   | Time     | Dept       |
|--------------------------|--------|----------|------------|
| Q2 Town Hall             | Jun 25 | 10:00 AM | All Staff  |
| Design Workshop          | Jun 27 | 2:00 PM  | Design     |
| Quarterly Board Review   | Jun 30 | 9:00 AM  | Leadership |

**Anniversaries tab data** (HARDCODED inline JSX):

| Name          | Role              | Years | Date   |
|---------------|-------------------|-------|--------|
| Emeka Peters  | Data Analyst      | 3     | Jun 22 |
| Grace Okafor  | Frontend Engineer | 5     | Jun 30 |
| James Obi     | Backend Engineer  | 2     | Jul 10 |

**Holidays tab data** (HARDCODED inline JSX):

| Name             | Date        | Type    |
|------------------|-------------|---------|
| Eid el-Kabir     | Jun 28–29   | Federal |
| Independence Day | Oct 1       | Federal |
| Christmas Day    | Dec 25      | Federal |
| New Year's Day   | Jan 1 2026  | Federal |

### 3j. Leave Summary Card

- Title: `"Leave Summary"`
- Donut chart center label: `"73"` / `"Total"`
- Data: see LEAVE_DATA in Section 7

**Leave stats** (HARDCODED inline JSX):

| Label                      | Value    | Trend  |
|----------------------------|----------|--------|
| Leave Requests This Month  | 18       | +3     |
| Avg Leave Duration         | 4.2 days | –      |
| Pending Approval           | 14       | High   |

### 3k. Add Module Card

- Title: `"Add Module"`
- Empty state text: `"Personalise your dashboard"` / `"Add modules to display the tools and insights most relevant to your team."`
- Footer text: `"10 modules available"` (derived from `AVAILABLE_MODULES.length`)
- CTA buttons: `"Browse Modules"` / `"Browse more modules"`

### 3l. Mini Calendar

- Default displayed month: `5` (June, 0-indexed)
- Default year: `2025`
- "Today" highlighted: day `20`
- Events listed: see `CAL_EVENTS` in Section 22

---

## 4. EMPLOYEE / WORKFORCE DATA
**HARDCODED / MOCKED**

Array: `EMPLOYEES` (10 entries)

| Name            | Role               | Department  | Status    | Avatar Color Token |
|-----------------|--------------------|-------------|-----------|-------------------|
| Shola Adeleke   | Product Designer   | Design      | Active    | C.magenta         |
| John Adewale    | Frontend Engineer  | Engineering | Active    | C.purple          |
| Grace Okafor    | HR Analyst         | HR & Admin  | On Leave  | C.tertiary400     |
| Natalie Cooper  | UI Designer        | Design      | Active    | C.purple300       |
| James Obi       | Backend Engineer   | Engineering | Active    | C.purple          |
| Sarah Mensah    | Product Manager    | Product     | Active    | C.magenta         |
| Emeka Peters    | Data Analyst       | Engineering | Remote    | C.tertiary        |
| Amaka Eze       | Eng. Manager       | Engineering | Active    | C.purple          |
| Daniel Eze      | DevOps Engineer    | Engineering | Active    | C.purple800       |
| Tolu Fashola    | Marketing Lead     | Marketing   | Active    | C.magenta800      |

No employee IDs, join dates, or salary data in the EMPLOYEES array.

**Photo references** (`PHOTOS` record — canonical Figma photos):

| Name            | Import Path                                                         |
|-----------------|---------------------------------------------------------------------|
| Shola Adeleke   | `@/imports/Container/fda1e665cd8341dd505fa7fe47f485267dfc3b7a.png` |
| Amaka Eze       | `@/imports/Container/ef1c31dd034290602d3c7199ea9a323fa2848b55.png` |
| James Obi       | `@/imports/Container/d39b03e775500a624a1620429fd0ce5782790727.png` |
| Natalie Cooper  | `@/imports/Container/70964767bb4dc9a8eb997aad4d4d8f6b3c28de91.png` |
| Sarah Mensah    | `@/imports/Container/76e81a4acccd1056bd99ed8ac478e57f8bc4ab00.png` |
| Emeka Peters    | `@/imports/Container/45117ee3ba95911cad4edd05182f4318f85e865c.png` |
| Daniel Eze      | `@/imports/Container/b4953a8a87fa83a4aae78a24418b31dae70b445b.png` |
| John Adewale    | `@/imports/Container/7bad42766e0427b95355fef80f17f616cba1dc20.png` |
| Grace Okafor    | `@/imports/Container/b0024ad4f59ab209f96381e70cc4a9a1c3691b01.png` |

---

## 5. HEADCOUNT DATA
**HARDCODED / MOCKED**

### `GROWTH_DATA_FULL` — Full 13-month series

| Month | Year | Employees |
|-------|------|-----------|
| Jul   | 2025 | 178       |
| Aug   | 2025 | 185       |
| Sep   | 2025 | 190       |
| Oct   | 2025 | 196       |
| Nov   | 2025 | 201       |
| Dec   | 2025 | 204       |
| Jan   | 2026 | 198       |
| Feb   | 2026 | 205       |
| Mar   | 2026 | 211       |
| Apr   | 2026 | 220       |
| May   | 2026 | 238       |
| Jun   | 2026 | 248       |
| Jul   | 2026 | 254       |

### `GROWTH_DATA` — Default 6-month slice (last 6 of full array)
`GROWTH_DATA_FULL.slice(-6)` → Feb 2026 to Jul 2026: 205, 211, 220, 238, 248, 254

### Filter years available: `FILTER_YEARS = [2022, 2023, 2024, 2025, 2026]`

### KPI summary totals:
- Total Employees: **248**
- Active Employees: **231**
- New Hires (month): **18**
- Exits (month): **5**
- Total Departments: **12**

---

## 6. PAYROLL DATA
**HARDCODED / MOCKED**

| Field             | Value         |
|-------------------|---------------|
| Wallet Balance    | ₦12,450,000   |
| Payroll Value     | ₦42.5M        |
| Emp. Payments     | 228           |
| Failed Payments   | 3             |
| Upcoming Payroll  | Jun 28        |
| Payroll Runs      | 6 this year   |

### Month/Year filter options:

`PAYROLL_MONTHS = ["January","February","March","April","May","June"]`

`PAYROLL_YEARS  = ["2023","2024","2025"]`

Default period: `{ month: NOW_M, year: NOW_Y }` (current calendar month/year at runtime).

No payslip records, salary bands, or individual employee pay data present.

---

## 7. LEAVE DATA
**HARDCODED / MOCKED**

### `LEAVE_DATA` array

| Name     | Value | Color Token  |
|----------|-------|--------------|
| Annual   | 42    | C.purple     |
| Sick     | 18    | C.magenta    |
| Maternity| 8     | C.purple300  |
| Unpaid   | 5     | C.tertiary300|

Total (donut label): `73`

### Leave summary stats (inline JSX):

| Metric                     | Value    | Trend   |
|----------------------------|----------|---------|
| Leave Requests This Month  | 18       | +3      |
| Avg Leave Duration         | 4.2 days | –       |
| Pending Approval           | 14       | High    |

### PENDING_APPROVALS (includes leave):

| Type         | Count |
|--------------|-------|
| Annual Leave | 14    |

No individual leave request records (names, dates, status per request). `NOT PRESENT IN CURRENT ADMIN`.

---

## 8. ATTENDANCE DATA
**HARDCODED / MOCKED**

### `ATTENDANCE_DATA` array

| Name      | Value | Color Token  |
|-----------|-------|--------------|
| Present   | 193   | S.success500 |
| Late      | 25    | S.warning500 |
| Very Late | 8     | S.warning600 |
| Absent    | 13    | S.error500   |

Sum used for bar widths: `239`

Donut center label: `"78%"` / `"Present"`

No per-employee attendance records. `NOT PRESENT IN CURRENT ADMIN`.

---

## 9. DEPARTMENT DATA
**HARDCODED / MOCKED**

### `DEPT_DATA` array

| Name        | Employee Count | Color Token  |
|-------------|---------------|--------------|
| Engineering | 84            | C.purple     |
| Product     | 52            | C.magenta    |
| Design      | 45            | C.purple300  |
| Marketing   | 37            | C.tertiary400|
| HR & Admin  | 30            | C.tertiary   |

Total for percentage calc: `248`

No department IDs, heads, or performance scores in this array. Department head references come only from EMPLOYEES array (Amaka Eze = Eng. Manager).

---

## 10. PERFORMANCE DATA
**NOT PRESENT IN CURRENT ADMIN**

No `PERFORMANCE_DATA`, KPI goals, appraisal records, or ratings arrays found in App.tsx.

---

## 11. NOTIFICATION DATA
**HARDCODED / MOCKED**

Array: `NOTIFS` (5 entries)

| id | type     | read  | title                           | body                                                                                           | time       | icon         |
|----|----------|-------|---------------------------------|-----------------------------------------------------------------------------------------------|------------|--------------|
| 1  | approval | false | Leave request approved          | Your annual leave for Jun 28–Jul 2 has been approved by Amaka Eze.                            | 2 min ago  | CheckCircle2 |
| 2  | alert    | false | Payroll run due in 3 days       | June payroll run is scheduled for Jun 28. 228 employees pending payment.                      | 1 hr ago   | AlertCircle  |
| 3  | info     | false | New employee onboarded          | Kemi Adeyemi has completed onboarding and is now Active.                                      | 3 hrs ago  | UserPlus     |
| 4  | approval | true  | Expense claim submitted         | Tolu Fashola submitted an expense claim of ₦45,000 for review.                               | Yesterday  | DollarSign   |
| 5  | info     | true  | System maintenance scheduled    | Planned downtime on Sun Jul 6, 1:00–3:00 AM WAT. Save your work beforehand.                 | 2 days ago | Info         |

Unread count hardcoded in header: `const unreadCount = 3;`

Grouping logic: Today = items with "min" or "hr" in time; Yesterday = "Yesterday"; Earlier = "day" in time.

---

## 12. ANNOUNCEMENT DATA
**NOT PRESENT IN CURRENT ADMIN**

No standalone `ANNOUNCEMENTS` array found.

Calendar events (`CAL_EVENTS`) serve as the closest equivalent — see Section 22.

---

## 13. APP LAUNCHER / MODULE DATA
**HARDCODED / MOCKED**

Array: `NAV_GROUPS` (4 groups, 9 items total)

### Group: Core HR
| Label      | Icon           | Description                   |
|------------|----------------|-------------------------------|
| Dashboard  | LayoutDashboard| Org overview & KPIs           |
| Employees  | Users          | Manage your workforce         |
| Attendance | Calendar       | Track daily attendance        |
| Leave      | Clock          | Leave requests & balances     |

### Group: Finance
| Label   | Icon       | Description                  |
|---------|------------|------------------------------|
| Payroll | DollarSign | Process salaries & payslips  |

### Group: Talent
| Label       | Icon      | Description               |
|-------------|-----------|---------------------------|
| Recruitment | Briefcase | Job openings & candidates |
| Performance | Award     | Goals & appraisals        |

### Group: Admin
| Label    | Icon     | Description        |
|----------|----------|--------------------|
| Reports  | BarChart2| Analytics & exports|
| Settings | Settings | Org configuration  |

No `id` or `color` field on NAV_GROUPS items — only `icon`, `label`, `desc`.

---

## 14. PROFILE MENU DATA
**HARDCODED / MOCKED**

Defined inside `ProfileDropdown` component.

### MENU_PRIMARY
| Icon     | Label            | Sub                        |
|----------|------------------|----------------------------|
| User     | My Profile       | View & edit your profile   |
| Settings | Account Settings | Security & preferences     |

### MENU_SECONDARY
| Icon       | Label              | Sub                        |
|------------|--------------------|----------------------------|
| CreditCard | Billing & Plans    | Subscription & usage       |
| BellIcon   | Notification Prefs | Alerts & digest settings   |

### Sign Out
- Label: `"Sign Out"`
- Icon: LogOut

### Profile header (gradient section):
- Name: `"Amaka Eze"`
- Badge: `"Verified Admin"`
- Email: `"amaka.eze@notchhr.io"`

### Organisation section:
- Name: `"NotchHR Demo Org"`
- Sub: `"Admin · 248 employees"`

---

## 15. HELP & SUPPORT DATA
**HARDCODED / MOCKED**

### `HELP_TOPICS` array (Guides tab)

| Icon          | Label           | Sub                          |
|---------------|-----------------|------------------------------|
| BookMarked    | Documentation   | Guides & API reference       |
| MessageCircle | Live Chat       | Talk to our support team     |
| Zap           | What's New      | Latest features & updates    |
| BookOpen      | Video Tutorials | Step-by-step walkthroughs    |

### `HELP_FAQS` array (FAQ tab)

1. `"How do I add a new employee?"`
2. `"How do I process payroll?"`
3. `"How do I configure leave policies?"`
4. `"How do I export attendance reports?"`

### Contact Options (Contact Us tab — defined inline inside HelpPanel)

| Icon          | Label      | Sub                      | Action      |
|---------------|------------|--------------------------|-------------|
| MessageCircle | Live Chat  | Talk to our support team | Open Chat   |
| Send          | Email Us   | support@notchhr.io       | Send Email  |
| BookOpen      | View Docs  | Guides & API reference   | Open Docs   |

Panel footer: `"support@notchhr.io"` · status badge: `"Online"`

Panel title: `"Help & Support"` · subtitle: `"NotchHR Admin · v2.1"`

Tabs: `"Guides"`, `"FAQ"`, `"Contact Us"`

---

## 16. SEARCH DATA
**HARDCODED / MOCKED**

### `SEARCH_RECENTS_DATA` (5 entries — Recent Searches)

| Label                 | Context                            |
|-----------------------|------------------------------------|
| Shola Adeleke         | Employee · Product Designer        |
| Annual Leave Policy   | Policy Document · HR               |
| July Payslip          | Payroll · July 2025                |
| Performance Review    | Performance · Q2 2025              |
| Engineering Dept      | Department · 84 employees          |

### `SEARCH_ACTIONS_DATA` (6 entries — Quick Actions in search panel)

| Label           | Icon         |
|-----------------|--------------|
| Apply for Leave | Clock        |
| Download Payslip| FileText     |
| Clock In        | CheckCircle2 |
| Submit Expense  | DollarSign   |
| Add Employee    | UserPlus     |
| Generate Report | BarChart2    |

### `SEARCH_MODULES` (derived — not a static const)

Computed as: `NAV_GROUPS.flatMap((g) => g.items.map((i) => ({ ...i, group: g.group })))`
→ All 9 NAV_GROUPS items flattened with their group name appended.

Search placeholder text: `"Search employees, documents, modules, actions…"`

Footer text: `"NotchHR Global Search"`

---

## 17. LANGUAGE DATA
**HARDCODED / MOCKED**

Array: `LANGUAGES` (5 entries)

| Code | Flag | Label     | Sub            |
|------|------|-----------|----------------|
| EN   | 🇬🇧  | English   | United Kingdom |
| FR   | 🇫🇷  | Français  | France         |
| NG   | 🇳🇬  | Pidgin    | Nigeria        |
| AR   | 🇸🇦  | العربية   | Arabic         |
| PT   | 🇧🇷  | Português | Brazil         |

Default active language: `"EN"` (from `useState("EN")`)

Footer note: `"More languages coming soon"`

---

## 18. WORKSPACE DATA
**NOT PRESENT IN CURRENT ADMIN**

No `WS_FLAT_DEFAULT`, `WS_MULTI_KEY`, `WS_ACTIVE_KEY`, `ALL_WS_MODULES`, `CARD_SPAN_DEFAULT`, `CARD_SPAN_MIN`, or `CARD_SPAN_MAX` constants found.

Card ordering is done via inline `cardStyle(order, tabletSpan, desktopSpan)` function calls with hardcoded ordinal arguments. See Section 22 for card order values.

---

## 19. PLAN DATA
**NOT PRESENT IN CURRENT ADMIN**

No plan names, plan IDs, or `PLAN_MODULES` access-control maps found.

---

## 20. PERMISSION / ROLE DATA
**HARDCODED / MOCKED**

### `ORG_STATES` — Presentation bar employee-state toggle

| value | label                   | sub          |
|-------|-------------------------|--------------|
| 1     | Active Employee         | Full Data    |
| 2     | Newly Onboarded         | No Data      |
| 3     | Onboarding In Progress  | (empty)      |

This drives the dashboard's empty-state / full-data rendering branches.

No ACL arrays, role permission matrices, or user group definitions found.

---

## 21. FINANCIAL DATA
**HARDCODED / MOCKED**

| Description                   | Value         | Currency |
|-------------------------------|---------------|----------|
| Wallet Balance                | 12,450,000    | ₦        |
| Payroll Value                 | 42,500,000    | ₦ (42.5M)|
| Expense claim (notification)  | 45,000        | ₦        |

Privacy-masked display: `"₦••••••••"` (wallet) or `"•••••"` (payroll value).

Currency symbol `₦` (Nigerian Naira) is used throughout. No ISO currency code constant defined.

---

## 22. ALL OTHER DATA

### Brand Color Tokens — `C` object (HARDCODED / MOCKED)

| Token       | Value     |
|-------------|-----------|
| purple      | #440f7c   |
| purple100   | #f0e8f9   |
| purple200   | #d8c0ef   |
| purple300   | #b990e4   |
| purple800   | #2a0a4a   |
| magenta     | #d62196   |
| magenta100  | #fce8f5   |
| magenta200  | #f8c5e8   |
| magenta800  | #8b1260   |
| tertiary50  | #faf8fc   |
| tertiary100 | #f4f0f9   |
| tertiary200 | #c2b8cc   |
| tertiary300 | #9b90aa   |
| tertiary400 | #7a6e8e   |
| tertiary    | #5e5873   |
| tertiary600 | #4d4262   |
| tertiary700 | #3d3452   |
| tertiary800 | #2d2640   |
| tertiary900 | #1e192e   |
| white       | #ffffff   |
| bg          | #f4f0f9   |

### Status Color Tokens — `S` object (HARDCODED / MOCKED)

| Token      | Value   |
|------------|---------|
| success    | #14532d |
| success50  | #f0fdf4 |
| success100 | #dcfce7 |
| success500 | #22c55e |
| success600 | #16a34a |
| error      | #7f1d1d |
| error50    | #fef2f2 |
| error100   | #fee2e2 |
| error500   | #ef4444 |
| error600   | #dc2626 |
| warning    | #78350f |
| warning50  | #fffbeb |
| warning100 | #fef3c7 |
| warning500 | #f59e0b |
| warning600 | #d97706 |
| info       | #1e3a8a |
| info50     | #eff6ff |
| info100    | #dbeafe |
| info500    | #3b82f6 |
| info600    | #2563eb |

### `AVAILABLE_MODULES` — Add Module picker (HARDCODED / MOCKED)

| id          | label                  | desc                                                    |
|-------------|------------------------|---------------------------------------------------------|
| performance | Performance Reviews    | Track goals, appraisals & feedback cycles               |
| recruitment | Recruitment Pipeline   | Manage open roles, applicants & hiring stages           |
| training    | Training & Dev         | Assign learning paths and track completions             |
| travel      | Travel & Expense       | Submit and approve travel claims & expenses             |
| assets      | Asset Management       | Track, assign and manage company assets                 |
| surveys     | Survey Tools           | Create pulse surveys and gather team feedback           |
| shifts      | Shift Scheduling       | Build rosters and manage shift patterns                 |
| onboarding  | Onboarding Tracker     | Guide new hires through every onboarding step           |
| analytics   | HR Analytics           | Deep workforce insights, trends and reports             |
| compliance  | Compliance Hub         | Manage HR policies and regulatory obligations           |

Count: 10 modules total.

### `PENDING_APPROVALS` (HARDCODED / MOCKED)

| Type           | Count |
|----------------|-------|
| Annual Leave   | 14    |
| Expense Claims | 8     |
| Remote Work    | 6     |

### `QUICK_ACTIONS` (HARDCODED / MOCKED) — all 8 items

| Label              | Icon       |
|--------------------|------------|
| Add Employee       | UserPlus   |
| Process Payroll    | DollarSign |
| Create Department  | Building2  |
| Generate Report    | BarChart2  |
| Bulk Import        | Upload     |
| Send Announcement  | Send       |
| Manage Leave       | Clock      |
| View Reports       | FileText   |

Dashboard only displays first 6 (`QUICK_ACTIONS.slice(0, 6)`).

### `ONBOARDING_STEPS` (HARDCODED / MOCKED)

| Label                  | Done  | Pct (%) |
|------------------------|-------|---------|
| Organisation Profile   | true  | 100     |
| Department Setup       | true  | 100     |
| Employee Import        | false | 65      |
| Payroll Configuration  | false | 40      |
| Leave Policies         | false | 20      |
| Approval Workflow      | false | 10      |
| Attendance Rules       | false | 0       |
| Holiday Calendar       | false | 0       |
| Policy Upload          | false | 0       |
| Pending Invitations    | false | 0       |

Overall setup shown in header (orgState === 3): `"34% complete"`

### `CAL_EVENTS` (HARDCODED / MOCKED) — Mini Calendar events

| Day | Label        | Color Token |
|-----|--------------|-------------|
| 5   | Town Hall    | C.purple    |
| 12  | Democracy Day| C.purple800 |
| 18  | Amaka B-day  | C.magenta   |
| 20  | Payroll Run  | C.magenta800|
| 25  | Board Meeting| C.purple    |
| 28  | Eid el-Kabir | C.tertiary  |

Calendar default month: `5` (June), year: `2025`. Today = day `20`.

### `DEMO_DATA_MAP` — Workforce Demographics (HARDCODED / MOCKED)

**gender:**
| Name   | Value (%) | Color Token |
|--------|-----------|-------------|
| Male   | 58        | C.purple    |
| Female | 40        | C.magenta   |
| Other  | 2         | C.purple300 |

**age:**
| Name  | Value (%) | Color Token  |
|-------|-----------|--------------|
| 18–25 | 22        | C.purple     |
| 26–35 | 41        | C.magenta    |
| 36–45 | 27        | C.purple300  |
| 46+   | 10        | C.tertiary400|

**location:**
| Name   | Value (%) | Color Token |
|--------|-----------|-------------|
| Lagos  | 52        | C.purple    |
| Abuja  | 31        | C.magenta   |
| Remote | 17        | C.purple300 |

**employment:**
| Name      | Value (%) | Color Token |
|-----------|-----------|-------------|
| Full-time | 71        | C.purple    |
| Contract  | 21        | C.magenta   |
| Intern    | 8         | C.purple300 |

### `DEMO_CATEGORY_LABEL` map

| Key        | Label      |
|------------|------------|
| gender     | Gender     |
| age        | Age        |
| location   | Location   |
| employment | Employment |

### `DEPT_DATA` (repeated here for completeness — see Section 9)

### `ATTENDANCE_DATA` (repeated here for completeness — see Section 8)

### `LEAVE_DATA` (repeated here for completeness — see Section 7)

### `ORG_STATES` — Presentation bar states

| value | label                   | sub         |
|-------|-------------------------|-------------|
| 1     | Active Employee         | Full Data   |
| 2     | Newly Onboarded         | No Data     |
| 3     | Onboarding In Progress  | (empty)     |

### `DEVICES` — Resolution toggle in Presentation bar

| value   | label   | sub    |
|---------|---------|--------|
| desktop | Desktop | 1440px |
| tablet  | Tablet  | 768px  |
| mobile  | Mobile  | (none) |

### Card ordering in CSS grid (desktop 12-col layout)

Calls to `cardStyle(order, tabletSpan, desktopSpan)`:

| Card                        | CSS order | Tablet span | Desktop span |
|-----------------------------|-----------|-------------|--------------|
| Workforce Growth            | 1         | 3           | 4            |
| Payroll Overview            | 2         | 3           | 4            |
| Attendance Overview         | 5         | 3           | 3            |
| Workforce by Department     | 4         | 3           | 4            |
| Workforce Demographics      | 6         | 3           | 3            |
| Pending Approvals           | 7         | 3           | 3            |
| Quick Actions               | 8         | 2           | 3            |
| Workforce Highlights        | 9         | 4           | 6            |
| Leave Summary               | 10        | 3           | 3            |
| Add Module                  | 11        | 3           | 3            |

### UI/Panel constants

| Constant       | Value                                                                                  |
|----------------|----------------------------------------------------------------------------------------|
| OVERLAY_GAP    | 8 (px between header bottom and every panel top)                                       |
| PANEL_SHADOW   | `"0 12px 48px rgba(68,15,124,0.16), 0 2px 8px rgba(68,15,124,0.08)"`                 |
| PANEL_BORDER   | `"1px solid rgba(68,15,124,0.13)"`                                                    |
| PANEL_GRADIENT | `"linear-gradient(135deg, #f0e8f9 0%, #fce8f5 100%)"`                                |

### `PAYROLL_MONTHS` and `PAYROLL_YEARS` (filter dropdowns)

`PAYROLL_MONTHS = ["January","February","March","April","May","June"]`

`PAYROLL_YEARS  = ["2023","2024","2025"]`

### `FILTER_YEARS` (year picker for Workforce by Department)

`FILTER_YEARS = [2022, 2023, 2024, 2025, 2026]`

### WG_MONTHS / WG_MONTH_FULL (shared month name arrays)

`WG_MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]`

`WG_MONTH_FULL = ["January","February","March","April","May","June","July","August","September","October","November","December"]`

---

## 23. DATA ORIGIN TABLE

| Data Object           | Source Type        | Notes                                             |
|-----------------------|--------------------|---------------------------------------------------|
| GROWTH_DATA_FULL      | Hardcoded / Mocked | Static array; no API or localStorage              |
| GROWTH_DATA           | Hardcoded / Mocked | Derived slice of GROWTH_DATA_FULL                 |
| DEPT_DATA             | Hardcoded / Mocked | Static array                                      |
| ATTENDANCE_DATA       | Hardcoded / Mocked | Static array                                      |
| DEMO_DATA_MAP         | Hardcoded / Mocked | Static nested object                              |
| LEAVE_DATA            | Hardcoded / Mocked | Static array                                      |
| EMPLOYEES             | Hardcoded / Mocked | Static array                                      |
| PHOTOS                | Static (imports)   | PNG imports from Figma design exports             |
| CAL_EVENTS            | Hardcoded / Mocked | Static array                                      |
| ONBOARDING_STEPS      | Hardcoded / Mocked | Static array                                      |
| NAV_GROUPS            | Hardcoded / Mocked | Static array                                      |
| AVAILABLE_MODULES     | Hardcoded / Mocked | Static array                                      |
| NOTIFS                | Hardcoded / Mocked | Static array; mutable via useState (dismiss, markAll) |
| PENDING_APPROVALS     | Hardcoded / Mocked | Static array                                      |
| QUICK_ACTIONS         | Hardcoded / Mocked | Static array                                      |
| LANGUAGES             | Hardcoded / Mocked | Static array                                      |
| HELP_TOPICS           | Hardcoded / Mocked | Static array                                      |
| HELP_FAQS             | Hardcoded / Mocked | Static array                                      |
| SEARCH_RECENTS_DATA   | Hardcoded / Mocked | Static array                                      |
| SEARCH_ACTIONS_DATA   | Hardcoded / Mocked | Static array                                      |
| SEARCH_MODULES        | Derived / Static   | Computed from NAV_GROUPS at module load           |
| ORG_STATES            | Hardcoded / Mocked | Static array                                      |
| DEVICES               | Hardcoded / Mocked | Static array                                      |
| FILTER_YEARS          | Hardcoded / Mocked | Static array                                      |
| PAYROLL_MONTHS        | Hardcoded / Mocked | Static array                                      |
| PAYROLL_YEARS         | Hardcoded / Mocked | Static array                                      |
| C (brand tokens)      | Hardcoded / Static | Design system constants                           |
| S (status tokens)     | Hardcoded / Static | Design system constants                           |
| Admin profile         | Hardcoded / Mocked | Inline in ProfileDropdown JSX                     |
| KPI card values       | Hardcoded / Mocked | Inline JSX props                                  |
| Payroll card values   | Hardcoded / Mocked | Inline JSX string literals                        |
| Leave stats           | Hardcoded / Mocked | Inline JSX array                                  |
| Birthday/Event data   | Hardcoded / Mocked | Inline JSX arrays in Workforce Highlights card    |
| Holiday data          | Hardcoded / Mocked | Inline JSX array in Workforce Highlights card     |
| Anniversary data      | Hardcoded / Mocked | Inline JSX array in Workforce Highlights card     |
| DEMO_CATEGORY_LABEL   | Hardcoded / Mocked | Static typed record                               |

No localStorage, sessionStorage, API calls, or dynamic data fetching found anywhere in App.tsx.

---

## 24. FINAL DATA REGISTRY TABLE

| Data Object           | Type                        | Purpose                                           | Source                  | Status                |
|-----------------------|-----------------------------|---------------------------------------------------|-------------------------|-----------------------|
| GROWTH_DATA_FULL      | Array (13 objects)          | Headcount trend for Workforce Growth chart         | Hardcoded               | Active / In use       |
| GROWTH_DATA           | Array (6 objects)           | Default 6M slice for growth chart                  | Derived (slice)         | Active / In use       |
| DEPT_DATA             | Array (5 objects)           | Department headcount donut + bar chart             | Hardcoded               | Active / In use       |
| ATTENDANCE_DATA       | Array (4 objects)           | Attendance breakdown donut chart                   | Hardcoded               | Active / In use       |
| DEMO_DATA_MAP         | Record (4 keys × arrays)    | Workforce demographics pie chart                   | Hardcoded               | Active / In use       |
| DEMO_CATEGORY_LABEL   | Record (4 keys)             | Demographic filter label mapping                   | Hardcoded               | Active / In use       |
| LEAVE_DATA            | Array (4 objects)           | Leave type breakdown donut chart                   | Hardcoded               | Active / In use       |
| EMPLOYEES             | Array (10 objects)          | Employee directory + search results                | Hardcoded               | Active / In use       |
| PHOTOS                | Record (9 name→img)         | Canonical employee avatar images                   | Static imports (Figma)  | Active / In use       |
| CAL_EVENTS            | Array (6 objects)           | Mini calendar event markers                        | Hardcoded               | Active / In use       |
| ONBOARDING_STEPS      | Array (10 objects)          | Setup progress tracking                            | Hardcoded               | Active / In use       |
| NAV_GROUPS            | Array (4 groups, 9 items)   | App Launcher panel + search module index           | Hardcoded               | Active / In use       |
| AVAILABLE_MODULES     | Array (10 objects)          | Add Module picker panel                            | Hardcoded               | Active / In use       |
| NOTIFS                | Array (5 objects)           | Notifications panel                                | Hardcoded               | Active / mutable      |
| PENDING_APPROVALS     | Array (3 objects)           | Pending Approvals card                             | Hardcoded               | Active / In use       |
| QUICK_ACTIONS         | Array (8 objects)           | Quick Actions card (first 6 shown)                 | Hardcoded               | Active / In use       |
| LANGUAGES             | Array (5 objects)           | Language selector dropdown                         | Hardcoded               | Active / In use       |
| HELP_TOPICS           | Array (4 objects)           | Help panel Guides tab                              | Hardcoded               | Active / In use       |
| HELP_FAQS             | Array (4 strings)           | Help panel FAQ tab                                 | Hardcoded               | Active / In use       |
| SEARCH_RECENTS_DATA   | Array (5 objects)           | Search panel recent searches                       | Hardcoded               | Active / In use       |
| SEARCH_ACTIONS_DATA   | Array (6 objects)           | Search panel quick actions column                  | Hardcoded               | Active / In use       |
| SEARCH_MODULES        | Derived array               | Search module results                              | Computed from NAV_GROUPS| Active / In use       |
| ORG_STATES            | Array (3 objects)           | Presentation bar org state toggle                  | Hardcoded               | Active / In use       |
| DEVICES               | Array (3 objects)           | Presentation bar resolution toggle                 | Hardcoded               | Active / In use       |
| FILTER_YEARS          | Array (5 numbers)           | Year picker for dept chart filter                  | Hardcoded               | Active / In use       |
| PAYROLL_MONTHS        | Array (6 strings)           | Payroll month filter options                       | Hardcoded               | Declared, not rendered|
| PAYROLL_YEARS         | Array (3 strings)           | Payroll year filter options                        | Hardcoded               | Declared, not rendered|
| WG_MONTHS             | Array (12 strings)          | Month picker month labels (abbreviated)            | Hardcoded               | Active / In use       |
| WG_MONTH_FULL         | Array (12 strings)          | Month picker month labels (full)                   | Hardcoded               | Active / In use       |
| C (brand tokens)      | Object (21 keys)            | Global color design system                         | Hardcoded               | Active / In use       |
| S (status tokens)     | Object (20 keys)            | Status/semantic color system                       | Hardcoded               | Active / In use       |
| PANEL_SHADOW          | String constant             | Shared panel drop-shadow CSS value                 | Hardcoded               | Active / In use       |
| PANEL_BORDER          | String constant             | Shared panel border CSS value                      | Hardcoded               | Active / In use       |
| PANEL_GRADIENT        | String constant             | Shared panel gradient header CSS value             | Hardcoded               | Active / In use       |
| OVERLAY_GAP           | Number constant (8)         | Spacing between header bottom and any panel top    | Hardcoded               | Active / In use       |
| Admin profile         | Inline JSX literals         | Profile dropdown header identity                   | Hardcoded               | Active / In use       |
| KPI values            | Inline JSX string props     | 5 KPI card metrics                                 | Hardcoded               | Active / In use       |
| Payroll card values   | Inline JSX string literals  | Wallet balance, payroll value, emp count etc.      | Hardcoded               | Active / In use       |
| Leave stats           | Inline JSX array            | 3 leave summary rows                               | Hardcoded               | Active / In use       |
| Birthday data         | Inline JSX array (4 items)  | Workforce Highlights Birthdays tab                 | Hardcoded               | Active / In use       |
| Events data           | Inline JSX array (3 items)  | Workforce Highlights Events tab                    | Hardcoded               | Active / In use       |
| Anniversaries data    | Inline JSX array (3 items)  | Workforce Highlights Anniversaries tab             | Hardcoded               | Active / In use       |
| Holiday data          | Inline JSX array (4 items)  | Workforce Highlights Holidays tab                  | Hardcoded               | Active / In use       |
| Contact options       | Inline JSX array (3 items)  | Help panel Contact Us tab                          | Hardcoded               | Active / In use       |
| unreadCount           | Number constant (3)         | Notification bell badge count                      | Hardcoded               | Active / In use       |
| Org setup %           | Inline JSX string ("34%")   | Header setup progress bar (orgState === 3)         | Hardcoded               | Active / In use       |
