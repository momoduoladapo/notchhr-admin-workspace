// Payroll wizards from Figma: Create Payroll, Create 13 Month Payroll and Non Payroll (1 Payroll Month, 2 Employees
// Due, 3 Payment Date, 4 Finish, then "… Created"), and Create Salary Scheme. The step circles are shown as drawn
// (not buttons); Back and Next move between steps. Finish adds the payroll to its list for this session only.
import { useMemo, useState } from "react";
import { CircleCheckBig, Plus, TriangleAlert, Upload } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import type { ViewMode } from "../tokens";
import {
  ATTACHMENT_EXAMPLE, DRAWN_PAYMENT_DATE, DRAWN_TOTAL_SALARY, EMPLOYEES, MONTHS, NON_PAYROLL_ROWS, PAY_COLUMNS, PENSION_OPTIONS, SCHEME_TYPES, STEP3_BONUS, TAX_OPTIONS, YEARS,
  emptySchemeDraft, isoToDrawn, naira, payValue, payrollActions, type PayColumn, type PayrollKind, type SchemeDraft,
} from "./payrollData";
import type { PayrollDialog } from "./payrollDialogs";
import { ColumnToggle, VarianceTable, branchNote, employeeRows } from "./payrollPages";
import type { PayrollRoute } from "./payrollRoutes";
import { Card, DataTable, Figure, FOCUS, PINK, PURPLE, SimpleSelect, Stepper, TEXT, Toggle, amountSort, art, figureCols, pinkBtn, purpleBtn, usePayList, ListToolbar, ListPager } from "./payrollUi";

type WizardProps = { kind: PayrollKind; viewMode: ViewMode; go: (route: PayrollRoute) => void; openDialog: (dialog: PayrollDialog) => void };
const STEPS = ["Payroll Month", "Employees Due", "Payment Date", "Finish"];
const SALARY_ITEMS = ["Basic", "Transport", "Housing"];

function Field({ label, id, error, children, required = false }: { label: string; id: string; error?: string; children: React.ReactNode; required?: boolean }) {
  return (
    <div className="grid min-w-0 gap-1.5">
      <Label htmlFor={id} className="text-[12px] font-normal" style={{ color: TEXT }}>{label}{required && <span aria-hidden="true"> *</span>}</Label>
      {children}
      {error && <p className="text-[11px] text-[var(--s-error)]" role="alert">{error}</p>}
    </div>
  );
}
function FilePick({ id, file, setFile, accept = ".pdf,.doc,.xls,.xlsx,.docx", error }: { id: string; file: string; setFile: (name: string) => void; accept?: string; error?: string }) {
  return (
    <Field label="Attach a File (pdf, doc, xls, xlsx, docx)" id={id} error={error}>
      <label htmlFor={id} className={`flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-border px-3 py-2 text-xs focus-within:ring-2 focus-within:ring-ring`} style={{ color: TEXT }}>
        <Upload className="size-4" style={{ color: PURPLE }} aria-hidden="true" />
        <span className="truncate">{file || "Upload a file"}</span>
        <input id={id} type="file" accept={accept} className="sr-only" onChange={e => setFile(e.target.files?.[0]?.name ?? "")} />
      </label>
      <span className="text-[10px]" style={{ color: TEXT }}>Only the file name is kept (for example {ATTACHMENT_EXAMPLE}); nothing is uploaded.</span>
    </Field>
  );
}
const WizardFrame = ({ children, art: image, viewMode }: { children: React.ReactNode; art?: string; viewMode: ViewMode }) => (
  <div className={`grid gap-6 ${image && viewMode === "desktop" ? "grid-cols-[minmax(0,1fr)_280px]" : "grid-cols-1"}`}>
    <div className="min-w-0">{children}</div>
    {image && viewMode === "desktop" && <img src={image} alt="" className="mx-auto h-64 w-auto self-center object-contain" />}
  </div>
);
const Nav = ({ onBack, next, onNext }: { onBack?: () => void; next: string; onNext: () => void }) => (
  <div className="mt-5 flex flex-wrap justify-end gap-2">
    {onBack && <Button type="button" size="sm" {...pinkBtn} onClick={onBack}>Back</Button>}
    <Button type="button" size="sm" {...purpleBtn} onClick={onNext}>{next}</Button>
  </div>
);

// ─── Make Payment (Once / Split Payment: By Batch or By Percentage) ──────────
function MakePayment() {
  const [mode, setMode] = useState("");
  const [split, setSplit] = useState<"By Batch" | "By Percentage">("By Batch");
  const [count, setCount] = useState("1");
  const [dates, setDates] = useState<string[]>(["", "", "", ""]);
  const [percent, setPercent] = useState("");
  return (
    <div className="grid gap-2">
      <SimpleSelect label="Make Payment" value={mode} options={["Once", "Split Payment"]} onChange={setMode} className="w-40" />
      {mode === "Split Payment" && (
        <div className="grid gap-2 rounded-md border border-border p-3 text-[12px]" style={{ color: TEXT }}>
          <div className="flex gap-4" role="radiogroup" aria-label="Split payment">
            {(["By Batch", "By Percentage"] as const).map(m => <label key={m} className="inline-flex items-center gap-1.5"><input type="radio" name="split" className="accent-[#440f7c]" checked={split === m} onChange={() => setSplit(m)} />{m}</label>)}
          </div>
          {split === "By Batch" ? (
            <>
              <Field label="No of Splits" id="mp-splits"><SimpleSelect id="mp-splits" label="No of Splits" value={count} options={["1", "2", "3", "4"]} onChange={setCount} className="w-24" /></Field>
              {Array.from({ length: Number(count) }, (_, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="w-16 text-[11px]">Batch {String.fromCharCode(65 + i)}</span>
                  <Input type="date" aria-label={`Batch ${String.fromCharCode(65 + i)} date`} title="Provide Date" value={dates[i]} onChange={e => setDates(dates.map((d, j) => (j === i ? e.target.value : d)))} className="h-8 w-40 text-xs" />
                </div>
              ))}
            </>
          ) : (
            <Field label="Percentage" id="mp-percent"><Input id="mp-percent" inputMode="decimal" value={percent} onChange={e => setPercent(e.target.value)} placeholder="Percentage" className="h-8 w-32 text-xs" /></Field>
          )}
          <p className="text-[10px]">The split is kept on this screen only; the design does not show it on later steps.</p>
        </div>
      )}
    </div>
  );
}

// ─── Wizards ──────────────────────────────────────────────────────────────────
type Step1 = { year: string; month: string; scheme: string; start: string; end: string; comment: string; file: string; paymentType: "Salary Percentage" | "Custom Upload"; salaryItem: string; percent: string };
const EMPTY1: Step1 = { year: "", month: "", scheme: "", start: "", end: "", comment: "", file: "", paymentType: "Salary Percentage", salaryItem: "", percent: "" };

export function PayrollWizard({ kind, viewMode, go, openDialog }: WizardProps) {
  const [step, setStep] = useState(1);
  const [s1, setS1] = useState<Step1>(EMPTY1);
  const [tried, setTried] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(() => new Set(EMPLOYEES.map(e => e.name)));
  const [stepError, setStepError] = useState("");
  const [hidden, setHidden] = useState<Set<PayColumn>>(new Set());
  const [branch, setBranch] = useState<string | null>(null);
  const [variance, setVariance] = useState(false);
  const [showVariance, setShowVariance] = useState(false);
  const [payDate, setPayDate] = useState("");
  const [instant, setInstant] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);
  const label = kind === "payroll" ? "Payroll" : kind === "thirteenth" ? "13 Month Payroll" : "Non Payroll";

  const errors1 = {
    year: s1.year ? "" : "Select the payroll year",
    month: s1.month ? "" : "Select the payroll month",
    scheme: kind !== "payroll" || s1.scheme ? "" : "Select the scheme type",
    salaryItem: kind !== "thirteenth" || s1.paymentType !== "Salary Percentage" || s1.salaryItem ? "" : "Select a salary item",
    percent: kind !== "thirteenth" || s1.paymentType !== "Salary Percentage" || (s1.percent.trim() && Number(s1.percent) > 0 && Number(s1.percent) <= 100) ? "" : "Enter a percentage from 1 to 100",
    file: kind === "thirteenth" && s1.paymentType === "Custom Upload" && !s1.file ? "Attach the completed template" : "",
    dates: s1.start && s1.end && s1.end < s1.start ? "End Date must be on or after Start Date" : "",
  };
  const e1 = (k: keyof typeof errors1) => (tried ? errors1[k] : "");
  const set1 = (key: keyof Step1) => (value: string) => setS1({ ...s1, [key]: value });
  const chosen = EMPLOYEES.filter(e => selected.has(e.name));
  const paymentDateText = payDate ? `${isoToDrawn(payDate)} - ${isoToDrawn(payDate)}` : "Not set";

  const next = () => {
    if (step === 1) { setTried(true); if (Object.values(errors1).some(Boolean)) return; }
    if (step === 2 && chosen.length === 0) { setStepError("Select at least one employee"); return; }
    setStepError("");
    if (step === 4) {
      const id = payrollActions.addRecord(kind, { year: s1.year, month: s1.month, scheme: s1.scheme || undefined, paymentDate: payDate ? paymentDateText : "", instant, employees: chosen.map(e => e.name), description: s1.comment || undefined, file: s1.file || undefined });
      setCreatedId(id);
      return;
    }
    setStep(step + 1);
  };
  const back = () => { setStepError(""); setStep(step - 1); };

  if (createdId) {
    return (
      <Card label={`${label} Created`} className="grid justify-items-center gap-3 py-10 text-center">
        <CircleCheckBig className="size-14 text-[var(--s-success)]" aria-hidden="true" />
        <p className="text-[16px] font-semibold" style={{ color: TEXT }} role="status">{label} Created</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button type="button" size="sm" {...pinkBtn} onClick={() => go({ page: "view", kind, id: createdId })}>View Payroll</Button>
          <Button type="button" size="sm" {...purpleBtn} onClick={() => go({ page: kind === "payroll" ? "history" : kind === "thirteenth" ? "thirteenth" : "non-payroll" })}>
            {kind === "payroll" ? "View Payroll History" : kind === "thirteenth" ? "View 13 Month Payroll" : "View Non Payroll"}
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card label={`Create ${label}`}>
      <Stepper steps={STEPS} current={step} viewMode={viewMode} />
      {step === 1 && (
        <WizardFrame art={art.wizard} viewMode={viewMode}>
          <form className="grid gap-4" noValidate onSubmit={e => { e.preventDefault(); next(); }}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Payroll year?" id="w-year" required error={e1("year")}><SimpleSelect id="w-year" label="Payroll year" placeholder="Select Year" value={s1.year} options={YEARS} onChange={set1("year")} className="w-full" invalid={!!e1("year")} /></Field>
              <Field label="Payroll is for what month?" id="w-month" required error={e1("month")}><SimpleSelect id="w-month" label="Payroll month" placeholder="Select Month" value={s1.month} options={MONTHS} onChange={set1("month")} className="w-full" invalid={!!e1("month")} /></Field>
            </div>
            {kind === "payroll" && (
              <>
                <Field label="Payroll is for what scheme type ?" id="w-scheme" required error={e1("scheme")}><SimpleSelect id="w-scheme" label="Scheme type" placeholder="Select Scheme" value={s1.scheme} options={SCHEME_TYPES} onChange={set1("scheme")} className="w-full" invalid={!!e1("scheme")} /></Field>
                <fieldset className="grid gap-2">
                  <legend className="mb-1.5 text-[12px]" style={{ color: TEXT }}>Payroll is for what date range?</legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Input type="date" aria-label="Start Date" title="Provide Start Date" value={s1.start} onChange={e => set1("start")(e.target.value)} className="h-9 text-xs" />
                    <Input type="date" aria-label="End Date" title="Provide End Date" value={s1.end} onChange={e => set1("end")(e.target.value)} className="h-9 text-xs" aria-invalid={!!e1("dates")} />
                  </div>
                  {e1("dates") && <p className="text-[11px] text-[var(--s-error)]" role="alert">{e1("dates")}</p>}
                </fieldset>
              </>
            )}
            {kind === "thirteenth" && (
              <fieldset className="grid gap-2">
                <legend className="mb-1.5 text-[12px]" style={{ color: TEXT }}>Payment Type <span aria-hidden="true">*</span></legend>
                <div className="flex flex-wrap gap-4 text-[12px]" style={{ color: TEXT }}>
                  {(["Salary Percentage", "Custom Upload"] as const).map(t => <label key={t} className="inline-flex items-center gap-1.5"><input type="radio" name="pay-type" className="accent-[#440f7c]" checked={s1.paymentType === t} onChange={() => setS1({ ...s1, paymentType: t })} />{t}</label>)}
                </div>
              </fieldset>
            )}
            <Field label={kind === "payroll" ? "Please leave a comment (optional)" : "Payment Description"} id="w-comment">
              <Textarea id="w-comment" value={s1.comment} onChange={e => set1("comment")(e.target.value)} placeholder="Enter Comment" className="min-h-20 text-xs" />
            </Field>
            {kind === "thirteenth" && s1.paymentType === "Salary Percentage" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Salary Item" id="w-item" required error={e1("salaryItem")}><SimpleSelect id="w-item" label="Salary Item" placeholder="Select Salary Item" value={s1.salaryItem} options={SALARY_ITEMS} onChange={set1("salaryItem")} className="w-full" invalid={!!e1("salaryItem")} /></Field>
                <Field label="Payment Percentage" id="w-percent" required error={e1("percent")}><Input id="w-percent" inputMode="decimal" value={s1.percent} onChange={e => set1("percent")(e.target.value)} placeholder="Enter Percentage" className="h-9 text-xs" aria-invalid={!!e1("percent")} /></Field>
              </div>
            )}
            {(kind === "payroll" || kind === "non-payroll" || s1.paymentType === "Custom Upload") && <FilePick id="w-file" file={s1.file} setFile={set1("file")} error={e1("file")} />}
            {kind !== "payroll" && (kind === "non-payroll" || s1.paymentType === "Custom Upload") && (
              <Button type="button" variant="link" size="sm" className="h-7 justify-self-start px-0 text-xs" disabled title="The design does not include the template file">Download Template</Button>
            )}
            <div className="flex justify-end"><Button type="submit" size="sm" {...purpleBtn}>Next</Button></div>
          </form>
        </WizardFrame>
      )}
      {step === 2 && (
        <>
          {kind === "payroll" && (
            <div className="mb-3 flex flex-wrap items-start gap-3">
              <ColumnToggle label="Toggle Table Columns" hidden={hidden} setHidden={setHidden} branch={branch} setBranch={setBranch} />
              <MakePayment />
              <Toggle label="Payroll Variance View" checked={variance} onChange={on => { setVariance(on); if (on) openDialog({ kind: "variance", onLoad: () => setShowVariance(true) }); else setShowVariance(false); }} />
            </div>
          )}
          {branchNote(branch)}
          {kind === "payroll" && showVariance
            ? <VarianceTable columns={PAY_COLUMNS.filter(c => !hidden.has(c))} />
            : <EmployeesDue kind={kind} viewMode={viewMode} hidden={hidden} selected={selected} setSelected={setSelected} />}
          {stepError && <p className="mt-2 text-[11px] text-[var(--s-error)]" role="alert">{stepError}</p>}
          <Nav onBack={back} next="Next" onNext={next} />
        </>
      )}
      {step === 3 && (
        <WizardFrame art={art.wizard} viewMode={viewMode}>
          <div className="grid gap-4">
            <div className="grid gap-3 sm:grid-cols-[minmax(0,240px)_auto] sm:items-end">
              <Field label="Payment Date" id="w-paydate"><Input id="w-paydate" type="date" title="Provide Start Date" value={payDate} onChange={e => setPayDate(e.target.value)} className="h-9 text-xs" /></Field>
              {kind === "payroll" && <label className="inline-flex items-center gap-2 text-[12px]" style={{ color: TEXT }}><input type="checkbox" className="size-3.5 accent-[#440f7c]" checked={instant} onChange={e => setInstant(e.target.checked)} />Instant Payment</label>}
            </div>
            {kind === "payroll" && instant && <p className="flex items-center gap-1.5 text-[11px]" style={{ color: PINK }} role="note"><TriangleAlert className="size-3.5" aria-hidden="true" />Payments are not reversible and usually take about 30 mins process.</p>}
            <Totals kind={kind} count={chosen.length} viewMode={viewMode} />
            <SelectedTable kind={kind} names={chosen.map(e => e.name)} viewMode={viewMode} />
          </div>
          <Nav onBack={back} next="Next" onNext={next} />
        </WizardFrame>
      )}
      {step === 4 && (
        <>
          <div className="grid gap-3" style={figureCols(viewMode, kind === "payroll" ? 4 : 3)}>
            <Figure label="Total Selection" value={String(chosen.length)} tone="purple" />
            <Figure label={kind === "payroll" ? "Total Salary to be Paid" : "Total Amount to be Paid"} value={naira(DRAWN_TOTAL_SALARY)} tone="pink" />
            <Figure label="Payment Date" value={payDate ? paymentDateText : "Not set"} />
            {kind === "payroll" && <Figure label="Payment Type" value={instant ? "Instant" : "Not instant"} />}
          </div>
          <p className="mt-2 text-[10px]" style={{ color: TEXT }}>The total is the figure drawn in the design ({naira(DRAWN_TOTAL_SALARY)}); the design does not say how it is worked out. The example Payment Date drawn is {DRAWN_PAYMENT_DATE}.</p>
          <Nav onBack={back} next="Finish" onNext={next} />
        </>
      )}
    </Card>
  );
}

function Totals({ kind, count, viewMode }: { kind: PayrollKind; count: number; viewMode: ViewMode }) {
  return (
    <div className="grid gap-3" style={figureCols(viewMode, 2)}>
      <Figure label="Total Selection" value={String(count)} tone="purple" />
      <Figure label={kind === "payroll" ? "Total Salary to be Paid" : "Total Amount to be Paid"} value={naira(DRAWN_TOTAL_SALARY)} tone="pink" />
    </div>
  );
}

function EmployeesDue({ kind, viewMode, hidden, selected, setSelected }: { kind: PayrollKind; viewMode: ViewMode; hidden: Set<PayColumn>; selected: Set<string>; setSelected: (s: Set<string>) => void }) {
  const rows = useMemo(() => employeeRows(), []);
  const list = usePayList(rows, { search: r => r.name, filters: kind === "thirteenth" ? [amountSort("By Amount", () => 5000), { label: "By Name", options: ["A to Z", "Z to A"], sort: (a, b, v) => (v === "A to Z" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)) }] : [] });
  const selection = {
    selected,
    toggle: (id: string) => { const next = new Set(selected); if (next.has(id)) next.delete(id); else next.add(id); setSelected(next); },
    toggleAll: (on: boolean) => { const next = new Set(selected); list.pageRows.forEach(r => (on ? next.add(r.id) : next.delete(r.id))); setSelected(next); },
  };
  const shown = PAY_COLUMNS.filter(c => !hidden.has(c));
  const npRow = (name: string) => NON_PAYROLL_ROWS.find(r => r.name === name)!;
  return (
    <>
      <ListToolbar list={list} viewMode={viewMode} label="Employee filters" />
      {kind === "payroll" ? (
        <DataTable caption="Employees due" rows={list.pageRows} rowLabel={r => r.name} selection={selection} empty="No employees found" minWidth={940}
          columns={[{ label: "Name", cell: r => r.name }, ...shown.map(c => ({ label: c, cell: (r: (typeof rows)[number]) => naira(payValue(r, c)) }))]} />
      ) : kind === "thirteenth" ? (
        <DataTable caption="Employees due" rows={list.pageRows} rowLabel={r => r.name} selection={selection} empty="No employees found" minWidth={420}
          columns={[{ label: "Name", cell: r => r.name }, { label: "Amount", cell: () => naira(5000) }]} />
      ) : (
        <DataTable caption="Employees due" rows={list.pageRows} rowLabel={r => r.name} selection={selection} empty="No employees found" minWidth={1100}
          columns={[
            { label: "Name", cell: r => r.name }, { label: "Amount", cell: r => naira(npRow(r.name).amount) }, { label: "Bank Name", cell: r => npRow(r.name).bank },
            { label: "Bank Code", cell: r => npRow(r.name).code }, { label: "Account No", cell: r => npRow(r.name).account }, { label: "Account Name", cell: r => npRow(r.name).accountName },
            { label: "Remark", cell: r => npRow(r.name).remark }, { label: "ID", cell: r => npRow(r.name).idNo }, { label: "Reason", cell: r => npRow(r.name).reason },
          ]} />
      )}
      <ListPager list={list} label="employees" />
      <p className="mt-1 text-[10px]" style={{ color: TEXT }}>{selected.size} selected. Sample employees from the design; they are not your employee records.</p>
    </>
  );
}

function SelectedTable({ kind, names, viewMode }: { kind: PayrollKind; names: string[]; viewMode: ViewMode }) {
  const rows = employeeRows(names);
  const list = usePayList(rows, { search: r => r.name });
  return (
    <div>
      <ListToolbar list={list} viewMode={viewMode} showOrder={false} label="Selected employee filters" />
      {kind === "payroll" ? (
        <DataTable caption="Selected employees" rows={list.pageRows} rowLabel={r => r.name} empty="No employees selected" minWidth={560}
          columns={[{ label: "Name", cell: r => r.name }, { label: "Gross Amount", cell: r => naira(r.gross) }, { label: "Net Amount", cell: r => naira(r.net) }, { label: "Bonus", cell: () => naira(STEP3_BONUS) }]} />
      ) : (
        <DataTable caption="Selected employees" rows={list.pageRows} rowLabel={r => r.name} empty="No employees selected" minWidth={360}
          columns={[{ label: "Name", cell: r => r.name }, { label: "Amount", cell: () => naira(280000) }]} />
      )}
      <ListPager list={list} label="employees" />
    </div>
  );
}

// ─── Create Salary Scheme ─────────────────────────────────────────────────────
export function CreateScheme({ viewMode, go, openDialog }: Omit<WizardProps, "kind">) {
  const [d, setD] = useState<SchemeDraft>(emptySchemeDraft);
  const [tried, setTried] = useState(false);
  const pctError = (v: string) => (v.trim() === "" || Number.isNaN(Number(v)) || Number(v) < 0 || Number(v) > 100 ? "Enter a number from 0 to 100" : "");
  const errors = {
    name: d.name.trim() ? "" : "Enter the name of the scheme",
    tax: d.taxOn && !d.tax ? "Select a tax" : "",
    pension: d.pensionOn && !d.pension ? "Select a pension" : "",
    items: [...d.items, ...d.nonMonthly].some(i => !i.name.trim() || pctError(i.percent)) ? "Each item needs a name and a percentage from 0 to 100" : "",
  };
  const e = (k: keyof typeof errors) => (tried ? errors[k] : "");
  const text = { color: TEXT };
  const itemRows = (key: "items" | "nonMonthly", fixed: number) => d[key].map((item, i) => (
    <div key={item.id} className="grid grid-cols-[minmax(0,1fr)_96px_auto] items-center gap-2">
      {i < fixed ? <span className="text-[12px]" style={text}>{item.name}</span>
        : <Input aria-label={`${key === "items" ? "Payroll item" : "Non-monthly allowance"} ${i + 1} name`} value={item.name} onChange={ev => setD({ ...d, [key]: d[key].map(x => (x.id === item.id ? { ...x, name: ev.target.value } : x)) })} placeholder="Item name" className="h-8 text-xs" />}
      <Input aria-label={`${item.name || "Item"} % of ${d.derivedFrom}`} inputMode="decimal" value={item.percent} onChange={ev => setD({ ...d, [key]: d[key].map(x => (x.id === item.id ? { ...x, percent: ev.target.value } : x)) })} className="h-8 text-xs" />
      {i >= fixed ? <Button type="button" variant="ghost" size="sm" className="h-8 text-xs" style={{ color: PINK }} onClick={() => setD({ ...d, [key]: d[key].filter(x => x.id !== item.id) })}>Remove</Button> : <span />}
    </div>
  ));
  const payRadios = (key: "leavePay" | "medicalPay", options: string[]) => (
    <div className="flex flex-wrap gap-3 text-[11px]" style={text} role="radiogroup" aria-label={key === "leavePay" ? "Leave payment" : "Medical payment"}>
      {options.map(o => <label key={o} className="inline-flex items-center gap-1.5"><input type="radio" name={key} className="accent-[#440f7c]" checked={d[key] === o} onChange={() => setD({ ...d, [key]: o })} />{o}</label>)}
    </div>
  );
  return (
    <Card label="Create Salary Scheme">
      <button type="button" className={`mb-3 rounded text-[12px] hover:underline ${FOCUS}`} style={{ color: PURPLE }} onClick={() => go({ page: "salary-scheme" })}>← Back</button>
      <WizardFrame art={art.scheme} viewMode={viewMode}>
        <form className="grid gap-4" noValidate onSubmit={ev => {
          ev.preventDefault(); setTried(true);
          if (Object.values(errors).some(Boolean)) return;
          openDialog({ kind: "save-scheme", onSaved: () => { payrollActions.addScheme(d); go({ page: "salary-scheme" }); } });
        }}>
          <h2 className="text-[16px] font-semibold" style={text}>Create Salary Scheme</h2>
          <Field label="Scheme Name" id="sc-name" error={e("name")}><Input id="sc-name" value={d.name} onChange={ev => setD({ ...d, name: ev.target.value })} placeholder="Enter Name of Scheme" className="h-9 text-xs" aria-invalid={!!e("name")} /></Field>
          <fieldset>
            <legend className="mb-1.5 text-[12px]" style={text}>All Allowances are derived from</legend>
            <div className="flex flex-wrap gap-4 text-[12px]" style={text}>
              {SCHEME_TYPES.map(t => <label key={t} className="inline-flex items-center gap-1.5"><input type="radio" name="derived" className="accent-[#440f7c]" checked={d.derivedFrom === t} onChange={() => setD({ ...d, derivedFrom: t })} />{t}</label>)}
            </div>
          </fieldset>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="grid gap-2">
              <label className="inline-flex items-center gap-2 text-[12px]" style={text}><input type="checkbox" className="size-3.5 accent-[#440f7c]" checked={d.taxOn} onChange={ev => setD({ ...d, taxOn: ev.target.checked })} />Enable Tax For this Scheme</label>
              {d.taxOn && <Field label="Tax" id="sc-tax" error={e("tax")}><SimpleSelect id="sc-tax" label="Tax" placeholder="Select Tax" value={d.tax} options={TAX_OPTIONS} onChange={tax => setD({ ...d, tax })} className="w-full" invalid={!!e("tax")} /></Field>}
            </div>
            <div className="grid gap-2">
              <label className="inline-flex items-center gap-2 text-[12px]" style={text}><input type="checkbox" className="size-3.5 accent-[#440f7c]" checked={d.pensionOn} onChange={ev => setD({ ...d, pensionOn: ev.target.checked })} />Enable Pension For this Scheme</label>
              {d.pensionOn && <Field label="Pension" id="sc-pension" error={e("pension")}><SimpleSelect id="sc-pension" label="Pension" placeholder="Select Pension" value={d.pension} options={PENSION_OPTIONS} onChange={pension => setD({ ...d, pension })} className="w-full" invalid={!!e("pension")} /></Field>}
            </div>
          </div>
          <div className="grid gap-2">
            <div className="grid grid-cols-[minmax(0,1fr)_96px_auto] gap-2 border-b border-border pb-1 text-[12px] font-semibold" style={text}><span>Salary Items</span><span>% of {d.derivedFrom}</span><span /></div>
            {itemRows("items", 3)}
            <div className="grid grid-cols-[minmax(0,1fr)_96px] items-center gap-2">
              <label className="inline-flex items-center gap-2 text-[12px]" style={text}><input type="checkbox" className="size-3.5 accent-[#440f7c]" checked={d.leaveOn} onChange={ev => setD({ ...d, leaveOn: ev.target.checked })} />Leave</label>
              <Input aria-label={`Leave % of ${d.derivedFrom}`} inputMode="decimal" value={d.leave} disabled={!d.leaveOn} onChange={ev => setD({ ...d, leave: ev.target.value })} className="h-8 text-xs" />
            </div>
            {d.leaveOn && payRadios("leavePay", ["Pay With Payroll", "Paid Annually"])}
            <div className="grid grid-cols-[minmax(0,1fr)_96px] items-center gap-2">
              <label className="inline-flex items-center gap-2 text-[12px]" style={text}><input type="checkbox" className="size-3.5 accent-[#440f7c]" checked={d.medicalOn} onChange={ev => setD({ ...d, medicalOn: ev.target.checked })} />Medical</label>
              <Input aria-label={`Medical % of ${d.derivedFrom}`} inputMode="decimal" value={d.medical} disabled={!d.medicalOn} onChange={ev => setD({ ...d, medical: ev.target.value })} className="h-8 text-xs" />
            </div>
            {d.medicalOn && payRadios("medicalPay", ["Pay With Payroll", "Paid Annually/Pay To HMO"])}
            <div className="flex flex-wrap gap-4 pt-1">
              {(["nhf", "nhis", "nsitf"] as const).map(k => <label key={k} className="inline-flex items-center gap-2 text-[12px]" style={text}><input type="checkbox" className="size-3.5 accent-[#440f7c]" checked={d[k]} onChange={ev => setD({ ...d, [k]: ev.target.checked })} />{k.toUpperCase()}</label>)}
            </div>
            {d.nonMonthly.length > 0 && <p className="pt-2 text-[12px] font-semibold" style={text}>Non-monthly Allowances</p>}
            {itemRows("nonMonthly", 0)}
            {e("items") && <p className="text-[11px] text-[var(--s-error)]" role="alert">{e("items")}</p>}
            <div className="flex flex-wrap gap-4">
              <button type="button" className={`rounded text-[12px] ${FOCUS}`} style={{ color: PINK }} onClick={() => setD({ ...d, nonMonthly: [...d.nonMonthly, { id: `nm-${Date.now()}`, name: "", percent: "0" }] })}><Plus className="mr-1 inline size-3" />Add Non-monthly Allowance</button>
              <button type="button" className={`rounded text-[12px] ${FOCUS}`} style={{ color: PINK }} onClick={() => setD({ ...d, items: [...d.items, { id: `pi-${Date.now()}`, name: "", percent: "0" }] })}><Plus className="mr-1 inline size-3" />Add Payroll Items</button>
            </div>
          </div>
          <div className="flex justify-end"><Button type="submit" size="sm" {...purpleBtn}>Save</Button></div>
        </form>
      </WizardFrame>
    </Card>
  );
}
