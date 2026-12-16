// ─── NotchHR Payroll Concept ──────────────────────────────────────────────────
// Proposed Payroll experience at /payroll/concept, in the Employee / Attendance Concept design language
// (concept-shared/ConceptFrame). New, employee-linked pages:
//  - Overview: global filters (department, branch, employment type, reporting period) over the employee pay records;
//    every card, chart and table recomputes from those records.
//  - Employee Pay: one month's pay records per employee, or one person's pay history (?employee=<id>, used by the
//    employee profile). People link to their employee profile.
// The Payroll test module's runs, wizards, schemes, budget, transactions and payment log are reused unchanged under
// Concept addresses, so every function of /payroll (which is not changed) is still here.
import { useCallback, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { UserRoundSearch } from "lucide-react";
import { Button } from "../components/ui/button";
import { type EmployeeNavigationPreference, type NavigationItem } from "../EmployeeNavigation";
import { type ViewMode } from "../tokens";
import { findRecord } from "../payroll/payrollData";
import { PayrollDialogs, type PayrollDialog } from "../payroll/payrollDialogs";
import { PAYROLL_NAV } from "../payroll/PayrollModule";
import { BudgetPage, PaymentLogPage, RecordList, SchemeList, TransactionsPage, ViewRecord, viewTitle } from "../payroll/payrollPages";
import { payrollNavFor, payrollPath, payrollRouteFromPath, type PayrollNavId, type PayrollRoute } from "../payroll/payrollRoutes";
import { CreateScheme, PayrollWizard } from "../payroll/payrollWizards";
import { ConceptFrame, useEmployeeFilterPanel, type Crumb } from "../concept-shared/ConceptFrame";
import { ORG_FILTERS, OverviewFilterPanel, useOverviewFilters } from "../concept-shared/OverviewFilters";
import { EmployeePayPage, PayrollOverview } from "./pages";
import { useScreenViewMode } from "../attendance-concept/ui/kit";

export const PAYROLL_CONCEPT_BASE = "/payroll/concept";
const EMPLOYEE_PAY = "employee-pay";
type ConceptRoute = PayrollRoute | { page: typeof EMPLOYEE_PAY };
const subPath = (path: string) => (path.startsWith(PAYROLL_CONCEPT_BASE) ? path.slice(PAYROLL_CONCEPT_BASE.length) : "");
/** Concept address → the test module's route (the same pages, one level deeper), or Employee Pay. */
export const payrollConceptRouteFromPath = (path: string): ConceptRoute =>
  subPath(path).replace(/\/$/, "") === `/${EMPLOYEE_PAY}` ? { page: EMPLOYEE_PAY } : payrollRouteFromPath(`/payroll${subPath(path)}`);
export const payrollConceptPath = (route: ConceptRoute) =>
  route.page === EMPLOYEE_PAY ? `${PAYROLL_CONCEPT_BASE}/${EMPLOYEE_PAY}` : payrollPath(route).replace(/^\/payroll/, PAYROLL_CONCEPT_BASE);

const NAV: NavigationItem[] = [PAYROLL_NAV[0], { id: EMPLOYEE_PAY, label: "Employee Pay", icon: UserRoundSearch }, ...PAYROLL_NAV.slice(1)];
const META: Record<PayrollNavId | typeof EMPLOYEE_PAY, { title: string; description: string }> = {
  dashboard: { title: "Payroll", description: "Gross payroll from your employee records: who was paid, what it cost and where payments failed. Use the filters to focus on part of the organisation or a period." },
  [EMPLOYEE_PAY]: { title: "Employee Pay", description: "Monthly gross pay for each employee, with their payment status. Open a person's pay history or their employee profile." },
  history: { title: "Payroll History", description: "Every payroll run, its approval and payment status." },
  thirteenth: { title: "13th Month", description: "Year-end 13th month payrolls." },
  "non-payroll": { title: "Non Payroll", description: "Payments made outside the regular payroll." },
  "salary-scheme": { title: "Salary Scheme", description: "Pay structures used to build payrolls." },
  budget: { title: "Payroll Budget", description: "Planned salary and related expenses." },
  transactions: { title: "Transactions", description: "Wallet top-ups, credits and debits." },
  "payment-log": { title: "Payment Log", description: "Salary disbursements and their status." },
};
/** The test module's pages keep their own sample records (from the design), separate from employee pay. */
const TEST_NOTE = " Sample records from the design, separate from your employee pay records; nothing is paid, exported or sent.";

function pageTitle(route: ConceptRoute, go: (r: ConceptRoute) => void): { title: string; crumbs: Crumb[] } {
  if (route.page === "create") {
    if (route.kind === "payroll") return { title: "Create Payroll", crumbs: [] };
    if (route.kind === "thirteenth") return { title: "Create 13 Month Payroll", crumbs: [{ label: "13th Month", onClick: () => go({ page: "thirteenth" }) }] };
    return { title: "Create Non Payroll", crumbs: [{ label: "Non Payroll", onClick: () => go({ page: "non-payroll" }) }] };
  }
  if (route.page === "view") {
    const record = findRecord(route.kind, route.id);
    const parent = payrollNavFor(route);
    return { title: record ? viewTitle(record) : "Not found", crumbs: [{ label: META[parent].title, onClick: () => go({ page: parent }) }] };
  }
  if (route.page === "create-scheme") return { title: "Create Salary Scheme", crumbs: [{ label: "Salary Scheme", onClick: () => go({ page: "salary-scheme" }) }] };
  return { title: META[route.page].title, crumbs: [] };
}

export function PayrollConceptModule({ viewMode: previewViewMode, navigationPreference, navigationControl }: {
  viewMode: ViewMode; navigationPreference: EmployeeNavigationPreference; navigationControl?: React.ReactNode;
}) {
  const location = useLocation();
  const viewMode = useScreenViewMode(previewViewMode); // as the Test module: phones and tablets get their own layout
  const routerNavigate = useNavigate();
  const route = payrollConceptRouteFromPath(location.pathname);
  const [dialog, setDialog] = useState<PayrollDialog>(null);
  const filterPanel = useEmployeeFilterPanel("notchhr-payroll-overview-filters-panel");
  const filters = useOverviewFilters("notchhr-payroll-concept-filters-v1", ORG_FILTERS);
  const go = (next: ConceptRoute) => { setDialog(null); routerNavigate(payrollConceptPath(next)); };
  const goTest = go as (r: PayrollRoute) => void;
  const openPay = useCallback((query?: string) => routerNavigate(`${PAYROLL_CONCEPT_BASE}/${EMPLOYEE_PAY}${query ? `?${query}` : ""}`), [routerNavigate]);
  const active = route.page === EMPLOYEE_PAY ? EMPLOYEE_PAY : payrollNavFor(route);
  const props = { viewMode, go: goTest, openDialog: setDialog };
  const { title, crumbs } = pageTitle(route, go);
  const testPage = route.page !== "dashboard" && route.page !== EMPLOYEE_PAY;
  const description = route.page === "dashboard" || route.page === EMPLOYEE_PAY ? META[route.page].description
    : `${META[active as PayrollNavId].description}${TEST_NOTE}`;
  // Wizards keep their steps in local state; the key restarts a wizard when it is opened again from a menu.
  const key = `${location.pathname}${location.key}`;

  return (
    <>
      <ConceptFrame moduleLabel="Payroll" moduleId="payroll" items={NAV} page={active} onNavigate={id => go({ page: id } as ConceptRoute)} overviewId="dashboard"
        crumbs={crumbs} title={title} description={description} viewMode={viewMode} navigationPreference={navigationPreference} navigationControl={navigationControl}
        filters={<OverviewFilterPanel state={filters} scopeLabel="Employee pay records" onPopoverOpenChange={filterPanel.onPopoverOpenChange} />} filterPanel={filterPanel} filtersApplied={filters.activeCount > 0 || !filters.defaultRange}
        actions={route.page === "dashboard" ? <>
          <Button type="button" variant="outline" size="sm" onClick={() => openPay()}>Employee Pay</Button>
          <Button type="button" size="sm" onClick={() => go({ page: "create", kind: "payroll" })}>Create Payroll</Button>
        </> : undefined}>
        <div key={key} data-payroll-page={route.page} data-payroll-concept className={testPage ? "[&_section]:rounded-xl [&_[data-figure]]:rounded-lg [&_[data-figure]]:!bg-white" : "grid grid-cols-[minmax(0,1fr)] gap-5"}>
          {route.page === "dashboard" && <PayrollOverview filters={filters} openPay={openPay} />}
          {route.page === EMPLOYEE_PAY && <EmployeePayPage />}
          {route.page === "history" && <RecordList kind="payroll" {...props} />}
          {route.page === "thirteenth" && <RecordList kind="thirteenth" {...props} />}
          {route.page === "non-payroll" && <RecordList kind="non-payroll" {...props} />}
          {route.page === "salary-scheme" && <SchemeList {...props} />}
          {route.page === "budget" && <BudgetPage {...props} />}
          {route.page === "transactions" && <TransactionsPage {...props} />}
          {route.page === "payment-log" && <PaymentLogPage {...props} />}
          {route.page === "create" && <PayrollWizard kind={route.kind} {...props} />}
          {route.page === "view" && <ViewRecord kind={route.kind} id={route.id} {...props} />}
          {route.page === "create-scheme" && <CreateScheme {...props} />}
        </div>
      </ConceptFrame>
      <PayrollDialogs dialog={dialog} setDialog={setDialog} onViewTransactions={() => go({ page: "transactions" })} />
    </>
  );
}
