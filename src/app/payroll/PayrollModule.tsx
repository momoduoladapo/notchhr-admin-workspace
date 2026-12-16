// NotchHR Payroll test module at /payroll: the original Figma Payroll design (file 8TFODZCi8a1Eg06d4t0VSZ, Payments
// section, MyXalary). It uses the Employee navigation shell and shared components, like the other test modules.
// Allowances and Remittances (also in the Payments section) are not part of this module. There is no Concept.
//
// Corrections to the prototype: the Payroll Budget page is titled "Payroll Budget" (drawn "Payroll History") and its
// breadcrumb reads Payroll Budget (drawn "Payment Log"); breadcrumbs on Transactions, Payment Log and View Payroll lead
// to their own parents (the prototype sends them to Create Payroll); the pager's Next goes forward (wired to Back).
import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { BookOpen, CalendarClock, ClipboardList, Coins, LayoutDashboard, Receipt, ScrollText, Wallet } from "lucide-react";
import { EmployeeHorizontalNavigation, EmployeeNavigationShell, type EmployeeNavigationPreference, type NavigationItem } from "../EmployeeNavigation";
import type { ViewMode } from "../tokens";
import { useScreenViewMode } from "../attendance-concept/ui/kit";
import { EventsFrame } from "../events/eventsUi";
import { findRecord } from "./payrollData";
import { PayrollDialogs, type PayrollDialog } from "./payrollDialogs";
import { BudgetPage, PaymentLogPage, RecordList, SchemeList, TransactionsPage, ViewRecord, viewTitle } from "./payrollPages";
import { PayrollDashboard } from "./payrollDashboard";
import { payrollNavFor, payrollPath, payrollRouteFromPath, type PayrollNavId, type PayrollRoute } from "./payrollRoutes";
import { CreateScheme, PayrollWizard } from "./payrollWizards";

export const PAYROLL_NAV: Array<NavigationItem & { id: PayrollNavId }> = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "history", label: "Payroll History", icon: ClipboardList },
  { id: "thirteenth", label: "13th Month", icon: CalendarClock },
  { id: "non-payroll", label: "Non Payroll", icon: Coins },
  { id: "salary-scheme", label: "Salary Scheme", icon: BookOpen },
  { id: "budget", label: "Payroll Budget", icon: Wallet },
  { id: "transactions", label: "Transactions", icon: Receipt },
  { id: "payment-log", label: "Payment Log", icon: ScrollText },
];
export const PAYROLL_DESCRIPTION = "Sample data from the design. It is separate from your employee and salary records; nothing is paid, exported or sent.";
const LIST_LABEL: Record<PayrollNavId, string> = { dashboard: "Payroll", history: "Payroll History", thirteenth: "13th Month", "non-payroll": "Non Payroll", "salary-scheme": "Salary Scheme", budget: "Payroll Budget", transactions: "Transactions", "payment-log": "Payment Log" };

type Crumb = { label: string; onClick?: () => void };
function crumbsFor(route: PayrollRoute, go: (r: PayrollRoute) => void, toDashboard: () => void): Crumb[] {
  if (route.page === "dashboard") return [{ label: "Dashboard", onClick: toDashboard }, { label: "Payroll" }];
  // Figma starts with "Payments"; it is left out because the Payments section is not built and the shared breadcrumb
  // would mark a crumb without a link as the current page.
  const base: Crumb[] = [{ label: "Payroll", onClick: () => go({ page: "dashboard" }) }];
  if (route.page === "create") {
    if (route.kind === "payroll") return [...base, { label: "Create Payroll" }];
    if (route.kind === "thirteenth") return [...base, { label: "13th Month", onClick: () => go({ page: "thirteenth" }) }, { label: "Create 13 Month Payroll" }];
    return [...base, { label: "Payroll History", onClick: () => go({ page: "history" }) }, { label: "Non Payroll", onClick: () => go({ page: "non-payroll" }) }, { label: "Create Non Payroll" }];
  }
  if (route.page === "view") {
    const record = findRecord(route.kind, route.id);
    const parent = payrollNavFor(route);
    return [...base, { label: LIST_LABEL[parent], onClick: () => go({ page: parent }) }, { label: record ? viewTitle(record) : "Not found" }];
  }
  if (route.page === "create-scheme") return [...base, { label: "Salary Scheme", onClick: () => go({ page: "salary-scheme" }) }, { label: "Create Salary Scheme" }];
  if (route.page === "thirteenth" || route.page === "non-payroll") return [...base, { label: "Payroll History", onClick: () => go({ page: "history" }) }, { label: LIST_LABEL[route.page] }];
  return [...base, { label: LIST_LABEL[route.page] }];
}

export function PayrollModule({ viewMode: previewViewMode, navigationPreference, navigationControl }: {
  viewMode: ViewMode; navigationPreference: EmployeeNavigationPreference; navigationControl?: React.ReactNode;
}) {
  const viewMode = useScreenViewMode(previewViewMode);
  const location = useLocation();
  const routerNavigate = useNavigate();
  const route = payrollRouteFromPath(location.pathname);
  const [dialog, setDialog] = useState<PayrollDialog>(null);
  const go = (next: PayrollRoute) => { setDialog(null); routerNavigate(payrollPath(next)); };
  const active = payrollNavFor(route);
  const onNav = (id: string) => go({ page: id as PayrollNavId });
  const scheme = route.page === "salary-scheme" || route.page === "create-scheme";
  const props = { viewMode, go, openDialog: setDialog };
  // Wizards keep their steps in local state; the key restarts a wizard when it is opened again from a menu.
  const key = `${location.pathname}${location.key}`;
  return (
    <EmployeeNavigationShell preference={navigationPreference} activeItem={active} onNavigate={onNav} viewMode={viewMode} items={PAYROLL_NAV} menuLabel="Payroll">
      <EventsFrame crumbs={crumbsFor(route, go, () => routerNavigate("/dashboard"))} title={scheme ? "Salary Scheme" : "Payroll"} description={PAYROLL_DESCRIPTION} viewMode={viewMode} navigationControl={navigationControl}
        horizontalNavigation={navigationPreference === "horizontal" ? <EmployeeHorizontalNavigation activeItem={active} onNavigate={onNav} items={PAYROLL_NAV} /> : null}>
        <div key={key} data-payroll-page={route.page}>
          {route.page === "dashboard" && <PayrollDashboard {...props} />}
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
      </EventsFrame>
      <PayrollDialogs dialog={dialog} setDialog={setDialog} onViewTransactions={() => go({ page: "transactions" })} />
    </EmployeeNavigationShell>
  );
}
