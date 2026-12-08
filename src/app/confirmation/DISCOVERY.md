# Confirmation module: discovery brief (HR Admin first)

Updated 8 Dec 2026. First discovery: 6 Dec 2026. Nothing has been built yet; this brief is the scope for review.

Sources:
- **Figma:** file `8TFODZCi8a1Eg06d4t0VSZ`, section "Confirmation Module" (`96:14553`), 16 frames. They are the authority for the existing module's screens, fields and dialogs.
- **Business rules:** the user's decisions of 8 Dec 2026 (section 1).
- **Employee data:** the shared 250-person workforce in `src/app/workforce.ts`.

---

## 1. Confirmed business rules (8 Dec 2026)

1. Completing six months of probation makes an employee **eligible** for confirmation. It does **not** confirm them.
2. Confirmation needs a formal evaluation and HR approval.
3. The employee's manager prepares and submits a performance evaluation report in the Employee Workspace. **That is a later phase and is not built now.**
4. HR prepares its own assessment in the HR Admin workspace.
5. HR reviews both reports and makes the final decision.
6. Only HR's recorded decision changes the employee's status to **Confirmed** or **Not confirmed**.
7. Neither the manager's report nor the six-month milestone confirms anyone automatically.

---

## 2. HR Admin screens and workflows to build

The menu labels below are the ones in Test: Dashboard, Policies, Evaluations.

| Route | Screen (Figma frames) | What it shows |
|---|---|---|
| `/confirmation` | Dashboard (96:13848; dialogs 96:10584, 96:11337, 96:12140, 96:12911) | "Analytics" heading; buttons **Create Evaluation Policy**, **Create Evaluation Confirmation Question**, **Confirm Employee**; Year select; cards Total Employees, Total Employees Due, Confirmed Employee, Pending Confirmation; "Employee Statistics Chart" (Confirmed Employees, Pending Confirmations, Employees Due); "Confirmed Employees" table |
| `/confirmation/policies` | Policies (96:10015; dialog 96:9213) | "All Policies", **Create New Policy**; rows per page, Search, Filter; columns #, Applies To, For, Next Review Date, Actions |
| `/confirmation/evaluations` | Evaluations (96:2885 to 96:8610) | **Create Confirmation Evaluation Question**; four tabs (below) |

Evaluations tabs:

| Tab | Columns in Figma |
|---|---|
| Evaluation Questions | #, Evaluation Question Title, Date Created, Actions |
| Pending Evaluations | #, Employee Name, Date of Request, Department, Job Role, Status, Confirmation Feedback; By Status filter |
| Confirmed Employees | #, Employee Name, Date of Confirmation, Department, Job Role, Status, Overall Score, Confirmation Feedback; By Score filter; Action menu |
| Unconfirmed Employees | #, Employee Name, Department, Job Role, Status, View Profile; By Status filter |

Dialogs:
- **Create Evaluation Policy:**
  - Applies to*, Minimum score required (%)*;
  - "Length of employment time before confirmation": Length*, DD/MM/YY*, Enforce* (Yes/No);
  - On Confirmation*, Enforce*;
  - What happens when employee Fails a confirmation*, Enforce*;
  - Next Policy Review Date*, Upload Evidence*;
  - **Save and Preview**.
- **Create Confirmation Evaluation Question:** Question Title*, Total Weight ("must be 100"), repeating Question* and Weight(%)* rows with Remove, **+ Add a new question**, **Save and Continue**. The rule is enforced: weights must total exactly 100 before saving.
- **Check eligibility for confirmation:** opened by **Confirm Employee**. Figma shows one unlabelled input. Proposed: choose an employee, then see their probation end date and confirmation state, and open an evaluation if they're eligible.

### HR workflow

1. **See who is eligible.** Fulltime, current, active employees whose probation has ended and who have no decision recorded.
2. **Open an evaluation** with Confirm Employee, then Check eligibility. The employee moves to Pending Evaluations.
3. **Manager report.** Shows "Not submitted" until the Employee Workspace phase exists. No manager reports are ever made up.
4. **HR assessment.** HR answers the chosen evaluation question set, adds comments, and saves a draft or submits.
5. **Review.** HR sees both reports side by side; the manager's side is honestly empty for now.
6. **Decide.** HR records Confirmed or Not confirmed, with a feedback note and a date. Only this changes the status.
7. **See outcomes** on the Confirmed Employees and Unconfirmed Employees tabs and the Dashboard.

Starting state: no policies, question sets, evaluations or decisions. Everything shown is created by the user in the session. No scores, reports or decisions are generated.

---

## 3. Data needed from the employee records

Fields already in `Employee` (`workforce.ts`) that the module uses:
- `id`, `firstName`, `lastName`, `staffId`, `avatar`;
- `department`, `branch`, `jobRole`, `cadre`, `team`, `division`, `businessUnit` (for "Applies to" and filters);
- `category` (Fulltime / Outsourced), `status` (Active / Inactive);
- `joinDate`, `probationEnd` (join date plus 6 months), `exitDate`;
- `managerId` (who would submit the manager report).

The shared store (`employeeStore.ts`) gives current values after edits.

### Where the 250 current employees stand (checked 8 Dec 2026, app date 25 Nov 2026)

| Group | Count | Notes |
|---|---|---|
| Fulltime, probation still running | 18 | Ends 8 Dec 2026 to 20 May 2027; 2 end within 30 days |
| Fulltime, probation ended | 173 | 11 of them are now inactive; some ended as far back as 2019 |
| Outsourced, no probation date | 59 | `probationEnd` is empty for every Outsourced employee |
| No line manager recorded | 6 | Their manager report can never arrive |

### Data gaps (not filled in by guesswork)

1. **No confirmation decisions exist in the data.** The 173 people whose probation ended are shown today as "Confirmed" only because of an automatic rule (section 5). Under the new rules, none of them has a recorded HR decision.
2. **Outsourced staff have no probation date**, so the app can't say whether they are ever eligible.
3. **No record of evaluations, reports or scores** exists anywhere.

---

## 4. Proposed data structure (ready for manager reports later)

One session store, `src/app/confirmation/confirmationStore.ts`, using the same `useSyncExternalStore` and `sessionStorage` pattern as the other modules. It holds only records the user creates.

```ts
type ConfirmationPolicy = {
  id: string; appliesTo: { kind: string; values: string[] };   // options still to be supplied
  minimumScore: number;                                         // %
  length: { amount: number; unit: string; enforce: boolean };
  onConfirmation: { action: string; enforce: boolean };
  onFailure: { action: string; enforce: boolean };
  nextReviewDate: string; uploadEvidence: string; createdOn: string;
};

type QuestionSet = {
  id: string; title: string; createdOn: string;
  questions: { id: string; text: string; weight: number }[];   // weights total 100
};

type EvaluationReport = {
  author: "manager" | "hr";
  authorEmployeeId: number | null;
  state: "not-submitted" | "draft" | "submitted";
  submittedOn: string | null;
  answers: { questionId: string; score: number | null; comment: string }[];
  overallScore: number | null;    // formula still to be approved
  summary: string;
};

type ConfirmationCase = {
  id: string; employeeId: number;
  policyId: string | null; questionSetId: string;
  openedOn: string;               // "Date of Request"
  reports: { manager: EvaluationReport; hr: EvaluationReport };
  decision: null | {
    outcome: "Confirmed" | "Not confirmed";
    decidedOn: string; feedback: string;
    managerReportState: EvaluationReport["state"];   // records what HR had in front of them
  };
};
```

Each case has a **manager report slot from day one**, set to `not-submitted`. Later, the Employee Workspace only needs to write into `reports.manager`; the HR screens, statuses and decision step stay as they are.

### How each status is worked out

| Status | Rule |
|---|---|
| Probation ongoing | `probationEnd` is after today |
| Eligible for confirmation | Probation ended, no open case, no decision |
| Pending evaluation | Case open; the required reports aren't all submitted |
| Pending HR decision | Required reports submitted; no decision yet |
| Confirmed | HR recorded Confirmed |
| Not confirmed | HR recorded Not confirmed |
| Not applicable / No probation date | No `probationEnd` (currently every Outsourced employee); waiting for decision N3 |

These rules live in one place (`confirmationRules.ts`) so the Employee module and the Concept read the same answer.

---

## 5. Employee module integration points

These contradict the new rules today. **None will be changed without approval.**

| # | Location | What it does now | Proposed change |
|---|---|---|---|
| E1 | `workforce.ts:405-407` `probationStatus()` | Returns "Confirmed" as soon as probation ends | Return "Probation ended"; confirmation state comes from the Confirmation rules |
| E2 | `workforce.ts:511-513` | Generates a "Confirmation" event ("Probation completed") for every ended probation | Stop generating them; count recorded HR decisions instead |
| E3 | `EmployeeModule.tsx:363, 471` Confirmations KPI | Counts the generated events; tooltip "passed their first six months and became permanent" | Count HR decisions in the chosen period; reword the tooltip |
| E4 | `employeeProfileData.ts:226` and `EmployeeProfilePage.tsx:572, 1039` profile badge | Confirmed / Unconfirmed / Not applicable from the automatic rule | Show the statuses from section 4 |
| E5 | `EmployeeProfilePage.tsx:1098, 1797-1827` "Confirm Employee" action | Sets "Confirmed" in the page only, with no evaluation, and it's lost on reload | Replace with "Open in Confirmation", which goes to the employee's case |
| E6 | `AllEmployeesPage.tsx:226, 503, 1300-1305` bulk "Confirm employees" | Shows a success message and saves nothing | Remove it, or send the selected people to Confirmation to open evaluations |
| E7 | `EmployeeModule.tsx:491` "Probation Completion" alert | Probation reviews due within 30 days | Consistent with the rules; optionally link to Confirmation |

Not affected: `employeeHistory.ts` and `events/eventsData.ts` read only Promotion events, and the Events reminder-email hint (`events/eventDialogs.tsx:270`) is unaffected.

---

## 6. Business questions

### Needed now (they block the HR Admin build)

- **N1. People whose probation ended before this module.** 173 people, some from 2019, have no recorded decision. Options:
  - **(a)** Treat everyone whose probation ended before a cut-off date as "Confirmed before records", a separate label that isn't counted as a module decision.
  - **(b)** Show all 173 as Eligible.
  - **(c)** You supply the real list.

  Recommendation: (a) if that matches reality; otherwise (b).
- **N2. Deciding without a manager report.** In this phase the manager report can't be submitted. May HR decide anyway, with the decision recording "manager report not submitted"? If not, nobody can be confirmed until the Employee Workspace phase. Recommendation: allow it and record the fact.
- **N3. Outsourced staff.** They have no probation date. Are they outside Confirmation (Not applicable), or do they need a probation date?
- **N4. Inactive employees.** Should they be left out of the eligible and pending lists? Recommendation: leave them out, but keep their decisions visible.
- **N5. Who opens an evaluation.** Should HR open it manually through Confirm Employee, as Figma suggests, or should it open automatically when probation ends? Recommendation: HR opens it manually.
- **N6. HR assessment scoring.** What scale does HR use per question (for example 0-100%, or 1-5)? Is the overall score the weighted total compared with the policy's minimum %? Without this, the Overall Score column and the minimum score stay blank.
- **N7. Choosing the question set.** Does HR pick one when opening an evaluation, is it tied to a policy, or is there one global set? Recommendation: HR picks it when opening.
- **N8. Policy dropdown options.** Test shows none of them:
  - Applies to (all employees, department, branch, job role, cadre?);
  - the units behind "DD/MM/YY";
  - On Confirmation;
  - What happens when employee fails;
  - Upload Evidence.

  Until they're supplied, those selects would show "Options not yet defined" and the policy can't be saved.
- **N9. Policy length versus six months.** Does a policy's "Length of employment" replace the fixed six months for the people it applies to? Recommendation: keep six months for now and store the policy length.

### Can wait for the manager submission phase

- **L1.** The manager report form: is it the same question set as HR's, and what scale?
- **L2.** Whether a missing manager line (6 people) means HR alone decides.
- **L3.** Reminders and deadlines for managers.
- **L4.** What happens after Not confirmed (extend probation, terminate). This needs N8's "fails" options; for now only the decision is recorded and nothing is changed automatically.
- **L5.** Whether a decision can be reversed, and who sees the feedback.
- **L6.** Employee-side visibility of the outcome.

---

## 7. Figma details that remain unclear

1. **"Unconfirmed Employees":** does it mean "decided: Not confirmed", or everyone not yet confirmed? The single row ("Esther Sos", status "Unconfirmed") doesn't settle it.
2. **The Dashboard cards:** what exactly do "Total Employees", "Total Employees Due" and "Pending Confirmation" count? Test shows Total Employees 2 while the lists hold 1 person. Proposed meanings:
   - Total Employees: everyone in the confirmation population;
   - Total Employees Due: eligible;
   - Pending Confirmation: open cases.
3. **The Year select:** does it filter the cards, or only the chart?
4. **The Check eligibility input:** it has no label. Is it an employee search, a staff ID or a date?
5. **"For" in the Policies table:** meaning unknown.
6. **"Upload Evidence":** a select, not a file upload; purpose unknown.
7. **The ">" control** on the Confirmed tab, the **Action menu** contents, and the row **Actions** on Policies and Questions.
8. **Where "Save and Preview" and "Save and Continue" lead:** not captured.
9. **Status values in the "By Status" filters:** not captured.
10. **Naming:** the Dashboard button says "Create Evaluation Confirmation Question", the dialog says "Create Confirmation Evaluation Question", and the sidebar says "Evaluations" while the breadcrumb says "Questions". Test labels are kept as captured unless told otherwise.
11. **Missing screens:** the HR assessment form, the review screen and the decision screen aren't in the 16 frames. They are needed by the approved rules and will follow existing NotchHR patterns.

---

## 8. Concept (after the existing module)

| Route | Page | Pattern |
|---|---|---|
| `/confirmation/concept/overview` | Due soon, pending evaluation, pending HR decision, recent decisions | Employee Overview dashboard standard |
| `/confirmation/concept/employees` | Everyone in scope, filtered by department, branch, job role, status, probation end date and score band | Attendance Concept inner page with faceted filters |
| `/confirmation/concept/evaluations` | Cases, with manager and HR reports side by side and the decision | Concept inner page |
| `/confirmation/concept/policies` | Policies | Concept inner page |
| `/confirmation/concept/questions` | Question sets with a live weight total | Concept inner page |

**Proposal:** the Concept reads the **same store** as the existing module, so it never needs made-up reports, scores or decisions. "View Concept" and "View Existing Module" links go between matching pages.

---

## 9. Files

**New:**
- `src/app/confirmation/`: `confirmationRules.ts`, `confirmationStore.ts`, `confirmationDialogs.tsx`, `ConfirmationModule.tsx`;
- later, `src/app/confirmation-concept/`.

**Edited** (additions only):
- `src/app/App.tsx`: views and routes; `/confirmation/concept` is checked before `/confirmation`;
- `src/app/moduleExperiences.ts`: module and Concept links.

**Only with approval:** the Employee integration points in section 5.

**Checks:**
- a new browser test for Confirmation;
- the full regression set at 1440, 390 and 360 px;
- the build and type check (baseline 12 errors).
