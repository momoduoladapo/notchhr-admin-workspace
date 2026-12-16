// Payroll dialogs, as drawn in Figma: Audit Payroll panel, Export, Delete (payroll and salary scheme), attachment
// download, Payroll Variance setup (Basic / Advanced), Add Payroll Budget, Transfer / Withdraw with Add Beneficiary,
// Topup Balance, Transaction Breakdown, the Payment Log "Are you sure" pop-up, the 13th Month payment breakdown and
// the Save progress for a salary scheme. Nothing here exports a file, moves money or sends an OTP: the drawn screens
// are shown and the local sample list is updated where the design defines it.
import { useEffect, useState } from "react";
import { CircleCheckBig, Plus, Search, TriangleAlert } from "lucide-react";
import { Button } from "../components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Progress } from "../components/ui/progress";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "../components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import {
  AUDIT_ENTRY, AVAILABLE_BALANCE, BANKS, BENEFICIARIES, BREAKDOWN_ROWS, VARIANCE_MONTHS, VARIANCE_PAYROLLS, YEARS,
  getPayroll, naira, payrollActions, usePayroll, type PayrollKind,
} from "./payrollData";
import { FOCUS, PINK, SimpleSelect, TEXT, art, pinkBtn, purpleBtn } from "./payrollUi";

export type PayrollDialog = null
  | { kind: "audit" } | { kind: "export" } | { kind: "attachment" }
  | { kind: "delete-record"; record: PayrollKind; id: string; label: string }
  | { kind: "delete-scheme"; id: string; label: string }
  | { kind: "variance"; onLoad: () => void }
  | { kind: "add-budget" } | { kind: "transfer" } | { kind: "topup" }
  | { kind: "transaction"; id: string } | { kind: "payment-log"; action: "Retry" | "Refund"; id: string }
  | { kind: "breakdown"; name: string } | { kind: "save-scheme"; onSaved: () => void };
type SetDialog = (dialog: PayrollDialog) => void;
const BOX = "max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-md";
const WIDE = "max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-3xl";

function Head({ title, description }: { title: string; description?: string }) {
  return (
    <DialogHeader className="border-b border-border pb-3 pr-8 text-left">
      <DialogTitle className="text-base font-medium" style={{ color: TEXT }}>{title}</DialogTitle>
      <DialogDescription className={description ? "text-xs" : "sr-only"} style={{ color: TEXT }}>{description ?? title}</DialogDescription>
    </DialogHeader>
  );
}
function Field({ label, id, error, children, hint }: { label: string; id: string; error?: string; children: React.ReactNode; hint?: React.ReactNode }) {
  return (
    <div className="grid min-w-0 gap-1.5">
      <Label htmlFor={id} className="text-[12px] font-normal" style={{ color: TEXT }}>{label}</Label>
      {children}
      {hint}
      {error && <p className="text-[11px] text-[var(--s-error)]" role="alert">{error}</p>}
    </div>
  );
}
const DEMO = "Demonstration only: no file, payment or message is created.";
function DemoNote({ children = DEMO }: { children?: React.ReactNode }) {
  return <p className="rounded bg-muted px-2 py-1.5 text-[10px]" style={{ color: TEXT }}>{children}</p>;
}

/** Timed progress ("Deleting" → "Deleted", "Downloading" → "Downloaded"). */
function useProgress(running: boolean, onDone?: () => void, ms = 1200) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!running) { setValue(0); return; }
    const started = Date.now();
    const timer = window.setInterval(() => {
      const v = Math.min(100, Math.round(((Date.now() - started) / ms) * 100));
      setValue(v);
      if (v >= 100) { window.clearInterval(timer); onDone?.(); }
    }, 60);
    return () => window.clearInterval(timer);
  }, [running]); // eslint-disable-line react-hooks/exhaustive-deps
  return value;
}
function ProgressBlock({ value, active, done }: { value: number; active: string; done: string }) {
  return (
    <div className="grid gap-2" role="status" aria-live="polite">
      <div className="flex justify-between text-[12px]" style={{ color: TEXT }}><span>{value >= 100 ? done : active}</span><span>{value}%</span></div>
      <Progress value={value} aria-label={value >= 100 ? done : active} />
    </div>
  );
}
function Success({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="grid justify-items-center gap-3 py-4 text-center">
      <CircleCheckBig className="size-12 text-[var(--s-success)]" aria-hidden="true" />
      <p className="text-[15px] font-semibold" style={{ color: TEXT }} role="status">{title}</p>
      <div className="flex flex-wrap justify-center gap-2">{children}</div>
    </div>
  );
}

// ─── Audit panel ──────────────────────────────────────────────────────────────
function AuditPanel({ onClose }: { onClose: () => void }) {
  return (
    <Sheet open onOpenChange={o => !o && onClose()}>
      <SheetContent side="right" className="w-full max-w-[372px] overflow-y-auto font-['Poppins'] sm:max-w-[372px]">
        <SheetHeader>
          <SheetTitle style={{ color: TEXT }}>View Payroll Audit</SheetTitle>
          <SheetDescription className="text-xs">All payroll activities are logged here</SheetDescription>
        </SheetHeader>
        <div className="grid gap-4 px-4 pb-6">
          <img src={art.audit} alt="" className="mx-auto h-36 w-auto object-contain" />
          <h3 className="text-[13px] font-semibold" style={{ color: TEXT }}>Recent Activities</h3>
          <ol className="grid gap-3">
            {Array.from({ length: 6 }, (_, i) => (
              <li key={i} className="flex gap-2 text-[11px] leading-relaxed" style={{ color: TEXT }}>
                <span className="mt-1.5 size-2 flex-shrink-0 rounded-full bg-[var(--s-success)]" aria-hidden="true" />{AUDIT_ENTRY}
              </li>
            ))}
          </ol>
          <DemoNote>Sample activities from the design. They are not a record of changes made in this session.</DemoNote>
        </div>
      </SheetContent>
    </Sheet>
  );
}

// ─── Progress dialogs (Export, attachment, delete) ────────────────────────────
function DownloadDialog({ title, onClose }: { title: string; onClose: () => void }) {
  const value = useProgress(true);
  return (
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent className={BOX}>
        <Head title={title} />
        <ProgressBlock value={value} active="Downloading" done="Downloaded" />
        <DemoNote>Demonstration only: no file is downloaded.</DemoNote>
      </DialogContent>
    </Dialog>
  );
}

function DeleteDialog({ title, question, active, onConfirm, onClose }: { title: string; question: string; active: string; onConfirm: () => void; onClose: () => void }) {
  const [running, setRunning] = useState(false);
  const value = useProgress(running, () => { onConfirm(); window.setTimeout(onClose, 500); });
  return (
    <Dialog open onOpenChange={o => !o && !running && onClose()}>
      <DialogContent className={BOX}>
        <Head title={running ? active : title} description={running ? undefined : question} />
        {running ? <ProgressBlock value={value} active="Deleting" done="Deleted" /> : (
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" size="sm" {...pinkBtn} onClick={() => setRunning(true)}>Yes, Delete</Button>
            <Button type="button" size="sm" {...purpleBtn} onClick={onClose}>No, Don't</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ─── Payroll Variance setup ───────────────────────────────────────────────────
function VarianceDialog({ onLoad, onClose }: { onLoad: () => void; onClose: () => void }) {
  const [mode, setMode] = useState<"Basic" | "Advanced">("Basic");
  const [year, setYear] = useState("2023");
  const [month, setMonth] = useState("April");
  const [loaded, setLoaded] = useState(false);
  const [extra, setExtra] = useState<string[]>([]);
  const [from, setFrom] = useState({ year: "2023", month: "April" });
  const [to, setTo] = useState({ year: "2023", month: "May" });
  return (
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent className={BOX}>
        <Head title={`${mode} Payroll Variance Setup`} description="Select Payroll to compare with" />
        <div className="flex gap-4 text-[12px]" role="radiogroup" aria-label="Variance type" style={{ color: TEXT }}>
          {(["Basic", "Advanced"] as const).map(m => (
            <label key={m} className="inline-flex items-center gap-1.5"><input type="radio" name="variance-mode" className="accent-[#440f7c]" checked={mode === m} onChange={() => setMode(m)} />{m}</label>
          ))}
        </div>
        {mode === "Basic" ? (
          <div className="grid gap-3">
            <div className="grid grid-cols-2 gap-2">
              <Field label="Select Year" id="pv-year"><SimpleSelect id="pv-year" label="Select Year" value={year} options={YEARS.slice(0, 1)} onChange={setYear} className="w-full" /></Field>
              <Field label="Select Month" id="pv-month"><SimpleSelect id="pv-month" label="Select Month" value={month} options={VARIANCE_MONTHS} onChange={setMonth} className="w-full" /></Field>
            </div>
            {loaded && extra.map((value, i) => (
              <div key={i} className="flex items-end gap-2">
                <div className="flex-1"><Field label="Select Payroll" id={`pv-payroll-${i}`}><SimpleSelect id={`pv-payroll-${i}`} label="Select Payroll" value={value} options={VARIANCE_PAYROLLS} onChange={v => setExtra(extra.map((x, j) => (j === i ? v : x)))} className="w-full" /></Field></div>
                <Button type="button" variant="ghost" size="sm" className="h-8 text-xs" style={{ color: PINK }} onClick={() => setExtra(extra.filter((_, j) => j !== i))}>Remove</Button>
              </div>
            ))}
            <button type="button" className={`justify-self-start rounded text-[12px] ${FOCUS}`} style={{ color: PINK }} onClick={() => { setLoaded(true); setExtra([...extra, ""]); }}><Plus className="mr-1 inline size-3" />Add New</button>
            {!loaded
              ? <Button type="button" size="sm" {...purpleBtn} onClick={() => { setLoaded(true); if (!extra.length) setExtra([""]); }}>Load Payroll Variance</Button>
              : <Button type="button" size="sm" {...purpleBtn} onClick={() => { onLoad(); onClose(); }}>View Payroll Variance</Button>}
          </div>
        ) : (
          <div className="grid gap-3">
            {[["From", from, setFrom], ["To", to, setTo]].map(([label, v, set]) => {
              const value = v as typeof from; const update = set as typeof setFrom;
              return (
                <fieldset key={label as string} className="grid gap-2">
                  <legend className="mb-1 text-[12px] font-semibold" style={{ color: TEXT }}>{label as string}</legend>
                  <div className="grid grid-cols-2 gap-2">
                    <SimpleSelect label={`${label} year`} value={value.year} options={YEARS.slice(0, 1)} onChange={year => update({ ...value, year })} className="w-full" />
                    <SimpleSelect label={`${label} month`} value={value.month} options={["April", "May"]} onChange={month => update({ ...value, month })} className="w-full" />
                  </div>
                </fieldset>
              );
            })}
            <Button type="button" size="sm" {...purpleBtn} disabled title="The design does not say what Download produces">Download</Button>
            <DemoNote>Download is drawn without a destination, so it is not active.</DemoNote>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ─── Budget, transfer, topup ──────────────────────────────────────────────────
const amountOf = (text: string) => { const n = Number(text.replace(/[₦,\s]/g, "")); return text.trim() && Number.isFinite(n) ? n : NaN; };

function AddBudgetDialog({ onClose }: { onClose: () => void }) {
  const [item, setItem] = useState("");
  const [amount, setAmount] = useState("");
  const [done, setDone] = useState(false);
  const [tried, setTried] = useState(false);
  const value = amountOf(amount);
  const errors = { item: item.trim() ? "" : "Enter a budget item", amount: Number.isNaN(value) || value <= 0 ? "Enter an amount greater than 0" : "" };
  const ready = !errors.item && !errors.amount;
  return (
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent className={WIDE}>
        <Head title={done ? "Budget Created" : "Add Payroll Budget"} />
        {done ? <Success title="Budget Created"><Button type="button" size="sm" {...purpleBtn} onClick={onClose}>Close</Button></Success> : (
          <form className="grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_200px]" noValidate onSubmit={e => { e.preventDefault(); setTried(true); if (!ready) return; payrollActions.addBudget(item, value); setDone(true); }}>
            <div className="grid gap-3">
              <Field label="Budget Item" id="pb-item" error={tried ? errors.item : ""}><Input id="pb-item" value={item} onChange={e => setItem(e.target.value)} placeholder="Enter Budget Item" className="h-9 text-xs" aria-invalid={tried && !!errors.item} /></Field>
              <Field label="Budget Amount" id="pb-amount" error={tried ? errors.amount : ""}><Input id="pb-amount" inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Enter Budget Amount" className="h-9 text-xs" aria-invalid={tried && !!errors.amount} /></Field>
              <Button type="submit" size="sm" {...purpleBtn} style={{ ...purpleBtn.style, opacity: ready ? 1 : 0.6 }}>Save</Button>
            </div>
            <img src={art.budget} alt="" className="mx-auto hidden h-40 w-auto object-contain sm:block" />
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

function TransferDialog({ onClose, setDialog, onViewAll }: { onClose: () => void; setDialog: SetDialog; onViewAll: () => void }) {
  const [f, setF] = useState({ amount: "", beneficiary: "", narration: "", reference: "", pin: "", otp: "" });
  const [otp, setOtp] = useState<"idle" | "sending" | "sent">("idle");
  const [tried, setTried] = useState(false);
  const [doneId, setDoneId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  useEffect(() => { if (otp !== "sending") return; const t = window.setTimeout(() => setOtp("sent"), 900); return () => window.clearTimeout(t); }, [otp]);
  const value = amountOf(f.amount);
  const errors = {
    amount: Number.isNaN(value) || value <= 0 ? "Enter an amount greater than 0" : "",
    beneficiary: f.beneficiary ? "" : "Select a beneficiary",
    pin: f.pin.trim() ? "" : "Enter your pin",
    otp: f.otp.trim() ? "" : "Enter the OTP",
  };
  const ready = Object.values(errors).every(e => !e);
  const set = (key: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [key]: e.target.value });
  if (adding) return <AddBeneficiaryDialog onClose={() => setAdding(false)} />;
  return (
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent className={WIDE}>
        <Head title={doneId ? "Transfer Successful" : "Start New Transfer"} />
        {doneId ? (
          <Success title="Transfer Successful">
            <Button type="button" size="sm" {...pinkBtn} onClick={() => setDialog({ kind: "transaction", id: doneId })}>View</Button>
            <Button type="button" size="sm" {...purpleBtn} onClick={() => { onClose(); onViewAll(); }}>View All Transactions</Button>
          </Success>
        ) : (
          <form className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_220px]" noValidate onSubmit={e => {
            e.preventDefault(); setTried(true); if (!ready) return;
            payrollActions.addTransaction("Debit", value, f.narration.trim() || "Transfer");
            setDoneId(getPayroll().transactions[0].id);
          }}>
            <div className="grid gap-3">
              <Field label="Amount" id="tr-amount" error={tried ? errors.amount : ""} hint={<p className="text-[10px]" style={{ color: TEXT }}>Available Balance: {AVAILABLE_BALANCE}</p>}>
                <Input id="tr-amount" inputMode="decimal" value={f.amount} onChange={set("amount")} placeholder="Amount To Withdraw" className="h-9 text-xs" aria-invalid={tried && !!errors.amount} />
              </Field>
              <Field label="Beneficiary" id="tr-ben" error={tried ? errors.beneficiary : ""}>
                <SimpleSelect id="tr-ben" label="Beneficiary" placeholder="Select Beneficiary" value={f.beneficiary} options={BENEFICIARIES} onChange={beneficiary => setF({ ...f, beneficiary })} className="w-full" invalid={tried && !!errors.beneficiary} />
              </Field>
              <button type="button" className={`justify-self-start rounded text-[12px] ${FOCUS}`} style={{ color: PINK }} onClick={() => setAdding(true)}>+Add Beneficiary</button>
              <Field label="Narration" id="tr-nar"><Input id="tr-nar" value={f.narration} onChange={set("narration")} placeholder="Brief Description" className="h-9 text-xs" /></Field>
              <Field label="Reference" id="tr-ref"><Input id="tr-ref" value={f.reference} onChange={set("reference")} placeholder="Reference" className="h-9 text-xs" /></Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Pin" id="tr-pin" error={tried ? errors.pin : ""}><Input id="tr-pin" type="password" autoComplete="off" value={f.pin} onChange={set("pin")} placeholder="Pin" className="h-9 text-xs" aria-invalid={tried && !!errors.pin} /></Field>
                <Field label="OTP" id="tr-otp" error={tried ? errors.otp : ""}><Input id="tr-otp" autoComplete="one-time-code" value={f.otp} onChange={set("otp")} placeholder="OTP" className="h-9 text-xs" aria-invalid={tried && !!errors.otp} /></Field>
              </div>
              <div className="grid gap-1">
                <button type="button" className={`justify-self-start rounded text-[12px] ${FOCUS}`} style={{ color: PINK }} disabled={otp === "sending"} onClick={() => setOtp("sending")}>{otp === "sending" ? "+Sending OTP" : "+Get OTP"}</button>
                {otp === "sent" && <p className="text-[11px]" role="status" style={{ color: TEXT }}>OTP has been sent to your registered phone number and email address</p>}
              </div>
              <DemoNote>Demonstration only: no OTP is sent and no money moves. Any pin and OTP are accepted.</DemoNote>
              <Button type="submit" size="sm" {...purpleBtn}>Transfer</Button>
            </div>
            <img src={art.transfer} alt="" className="mx-auto hidden h-48 w-auto object-contain sm:block" />
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

function AddBeneficiaryDialog({ onClose }: { onClose: () => void }) {
  const [account, setAccount] = useState("");
  const [bank, setBank] = useState("");
  return (
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent className={BOX}>
        <Head title="Add Beneficiary" />
        <div className="grid gap-3">
          <Field label="Account Number" id="ab-acc"><Input id="ab-acc" inputMode="numeric" value={account} onChange={e => setAccount(e.target.value)} placeholder="Account Number" className="h-9 text-xs" /></Field>
          <Field label="Bank" id="ab-bank"><SimpleSelect id="ab-bank" label="Bank" placeholder="Select Bank" value={bank} options={BANKS} onChange={setBank} className="w-full" /></Field>
          <DemoNote>The design has no save button for a new beneficiary, so nothing is added.</DemoNote>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function TopupDialog({ onClose }: { onClose: () => void }) {
  const [amount, setAmount] = useState("");
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState(false);
  const value = amountOf(amount);
  const error = Number.isNaN(value) ? "Enter an amount" : value < 100 ? "Minimum topup amount is NGN100" : "";
  return (
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent className={BOX}>
        <Head title={done ? "Topup Successful" : "Topup Balance"} />
        {done ? <Success title="Topup Successful"><Button type="button" size="sm" {...purpleBtn} onClick={onClose}>Close</Button></Success> : (
          <form className="grid gap-3" noValidate onSubmit={e => { e.preventDefault(); setTried(true); if (error) return; payrollActions.addTransaction("Topup", value, "Topup"); setDone(true); }}>
            <p className="flex items-center gap-1.5 text-[11px]" style={{ color: TEXT }}><TriangleAlert className="size-3.5" style={{ color: PINK }} aria-hidden="true" />Minimum topup amount is NGN100</p>
            <Field label="Amount" id="tu-amount" error={tried ? error : ""}><Input id="tu-amount" inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Write amount to topup" className="h-9 text-xs" aria-invalid={tried && !!error} /></Field>
            <DemoNote>Demonstration only: no payment is taken.</DemoNote>
            <Button type="submit" size="sm" {...purpleBtn}>Save</Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

function TransactionDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const { transactions } = usePayroll();
  const t = transactions.find(x => x.id === id);
  return (
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent className={BOX}>
        <Head title="Transaction Breakdown" />
        {t ? (
          <dl className="grid gap-2 text-[12px]" style={{ color: TEXT }}>
            {[["Amount", naira(t.amount)], ["Type", t.type], ["Description", t.description], ["Date Sent", t.created]].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 border-b border-border pb-2"><dt>{k}</dt><dd className="text-right font-medium">{v}</dd></div>
            ))}
          </dl>
        ) : <p className="text-xs" style={{ color: TEXT }}>This transaction is no longer in the list.</p>}
      </DialogContent>
    </Dialog>
  );
}

function ConfirmDialog({ action, onClose }: { action: "Retry" | "Refund"; onClose: () => void }) {
  const [done, setDone] = useState(false);
  return (
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent className={BOX}>
        <Head title="Are you sure" description="Once initiated, this process is not reversible" />
        {done ? (
          <div className="grid gap-3"><DemoNote>{`Demonstration only: the ${action.toLowerCase()} was not sent and the payment log is unchanged.`}</DemoNote><Button type="button" size="sm" {...purpleBtn} onClick={onClose}>Close</Button></div>
        ) : (
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" size="sm" {...pinkBtn} onClick={() => setDone(true)}>Yes, Do it</Button>
            <Button type="button" size="sm" {...purpleBtn} onClick={onClose}>No, Don't</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function BreakdownDialog({ name, onClose }: { name: string; onClose: () => void }) {
  const [term, setTerm] = useState("");
  const rows = BREAKDOWN_ROWS.filter(([year, amount]) => !term.trim() || `${year} ${naira(amount)}`.includes(term.trim()));
  return (
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent className={BOX}>
        <Head title={`13 Month Payment Breakdown For ${name}`} />
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2" style={{ color: TEXT }} />
          <Input value={term} onChange={e => setTerm(e.target.value)} placeholder="Search" aria-label="Search breakdown" className="h-8 pl-9 text-xs" />
        </div>
        <div className="overflow-x-auto rounded-md border border-border">
          <Table aria-label="Payment breakdown">
            <TableHeader><TableRow><TableHead className="text-[11px]" style={{ color: TEXT }}>Year</TableHead><TableHead className="text-[11px]" style={{ color: TEXT }}>Amount</TableHead></TableRow></TableHeader>
            <TableBody>
              {rows.map(([year, amount], i) => <TableRow key={i}><TableCell className="text-[11px]" style={{ color: TEXT }}>{year}</TableCell><TableCell className="text-[11px]" style={{ color: TEXT }}>{naira(amount)}</TableCell></TableRow>)}
              {!rows.length && <TableRow><TableCell colSpan={2} className="text-center text-[11px]" style={{ color: TEXT }}>No payments found</TableCell></TableRow>}
            </TableBody>
          </Table>
        </div>
        <p className="text-[10px]" style={{ color: TEXT }}>Sample values from the design; they are the same for every employee.</p>
      </DialogContent>
    </Dialog>
  );
}

function SaveSchemeDialog({ onSaved, onClose }: { onSaved: () => void; onClose: () => void }) {
  const value = useProgress(true, () => window.setTimeout(() => { onClose(); onSaved(); }, 700));
  return (
    <Dialog open onOpenChange={() => undefined}>
      <DialogContent className={BOX}>
        <Head title="Save a document" />
        <ProgressBlock value={value} active="Saving" done="Saved" />
      </DialogContent>
    </Dialog>
  );
}

export function PayrollDialogs({ dialog, setDialog, onViewTransactions }: { dialog: PayrollDialog; setDialog: SetDialog; onViewTransactions: () => void }) {
  if (!dialog) return null;
  const close = () => setDialog(null);
  switch (dialog.kind) {
    case "audit": return <AuditPanel onClose={close} />;
    case "export": return <DownloadDialog title="Exporting Document" onClose={close} />;
    case "attachment": return <DownloadDialog title="Downloading Document" onClose={close} />;
    case "delete-record": return <DeleteDialog title={`Delete ${dialog.record === "payroll" ? "Payroll" : dialog.record === "thirteenth" ? "13th Month Payroll" : "Non Payroll"}`} question={`Delete ${dialog.label}?`} active="Deleting Payroll" onConfirm={() => payrollActions.deleteRecord(dialog.record, dialog.id)} onClose={close} />;
    case "delete-scheme": return <DeleteDialog title="Delete Salary Scheme" question={`Delete ${dialog.label}?`} active="Deleting Salary Scheme" onConfirm={() => payrollActions.deleteScheme(dialog.id)} onClose={close} />;
    case "variance": return <VarianceDialog onLoad={dialog.onLoad} onClose={close} />;
    case "add-budget": return <AddBudgetDialog onClose={close} />;
    case "transfer": return <TransferDialog onClose={close} setDialog={setDialog} onViewAll={onViewTransactions} />;
    case "topup": return <TopupDialog onClose={close} />;
    case "transaction": return <TransactionDialog id={dialog.id} onClose={close} />;
    case "payment-log": return <ConfirmDialog action={dialog.action} onClose={close} />;
    case "breakdown": return <BreakdownDialog name={dialog.name} onClose={close} />;
    case "save-scheme": return <SaveSchemeDialog onSaved={dialog.onSaved} onClose={close} />;
    default: return null;
  }
}
