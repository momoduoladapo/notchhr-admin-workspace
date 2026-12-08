// Setup Salary (Gross): a full page opened from the employee profile. Monthly and Annual Gross update as
// amounts and settings change, and the salary is saved only after the user confirms the amount.
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, ChevronRight, Plus, Trash2 } from "lucide-react";
import { useScreenViewMode } from "./attendance-concept/ui/kit";
import { OVERLAY_HOVER_SCOPE } from "./components/interactionTheme";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "./components/ui/alert-dialog";
import { Button } from "./components/ui/button";
import { Checkbox } from "./components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./components/ui/dialog";
import { Input } from "./components/ui/input";
import { Label } from "./components/ui/label";
import { RadioGroup, RadioGroupItem } from "./components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./components/ui/table";
import { toast } from "./lib/toast";
import { formatKobo } from "./money";
import {
  DEFAULT_PENSION_TYPE, SALARY_ITEMS, addPensionType, blankItem, calculateSalary, compatibilityFields, deletePensionType, parseRate, pensionTypeLabel, usePensionTypes,
  OPTIONAL_SALARY_ITEMS, isSalaryItemEnabled, type SalaryItemKey, type SalaryItemSetting, type SalarySetup,
} from "./salarySetup";
import { C, type ViewMode } from "./tokens";

export type SalaryPayment = { method: string; bank: string; accountNumber: string };
export type SalarySetupResult = {
  setup: SalarySetup;
  /** Monthly amounts in naira for the existing salary record; they add up to Monthly Gross. */
  monthly: { basic: number; housing: number; transport: number; other: number };
  payment: SalaryPayment;
};

type Draft = Omit<SalarySetup, "monthlyGrossKobo" | "annualGrossKobo">;

const toDraft = (setup: SalarySetup | undefined, fallback: Partial<Record<SalaryItemKey, string>>): Draft => setup
  ? { country: setup.country, enableTax: setup.enableTax, taxType: setup.taxType, enablePension: setup.enablePension, pensionTypeId: setup.pensionTypeId, enableNHF: setup.enableNHF, enableNHIS: setup.enableNHIS, enableNSITF: setup.enableNSITF, items: { ...setup.items } }
  : {
    country: "Nigeria", enableTax: false, taxType: "PAYE", enablePension: false, pensionTypeId: DEFAULT_PENSION_TYPE.id, enableNHF: false, enableNHIS: false, enableNSITF: false,
    items: Object.fromEntries(SALARY_ITEMS.map(item => [item.key, OPTIONAL_SALARY_ITEMS.includes(item.key) ? { ...blankItem(fallback[item.key] ?? ""), enabled: false } : blankItem(fallback[item.key] ?? "")])) as Record<SalaryItemKey, SalaryItemSetting>,
  };

/**
 * Leave and Medical start unticked. A setup saved before the tick box existed keeps an item ticked only if it
 * holds a non-zero amount, so its saved gross does not change.
 */
const withOptionalFlags = (draft: Draft): Draft => ({
  ...draft,
  items: Object.fromEntries(SALARY_ITEMS.map(({ key }) => {
    const item = draft.items[key];
    if (!OPTIONAL_SALARY_ITEMS.includes(key) || typeof item.enabled === "boolean") return [key, item];
    return [key, { ...item, enabled: Boolean(item.value.trim()) && Number(item.value.replace(/,/g, "")) !== 0 }];
  })) as Record<SalaryItemKey, SalaryItemSetting>,
});

function CheckField({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-center gap-2 text-[11px] font-medium">
      <Checkbox id={id} checked={checked} onCheckedChange={value => onChange(value === true)} />
      {label}
    </label>
  );
}

function CustomPensionTypeDialog({ open, onOpenChange, onCreated }: { open: boolean; onOpenChange: (open: boolean) => void; onCreated: (id: string) => void }) {
  const types = usePensionTypes();
  const [employer, setEmployer] = useState("");
  const [employee, setEmployee] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { if (open) { setEmployer(""); setEmployee(""); setError(""); } }, [open]);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const firstRate = parseRate(employer), secondRate = parseRate(employee);
    if (firstRate === null || secondRate === null) { setError("Enter both contribution rates as percentages from 0 to 100, with up to two decimal places."); return; }
    if (types.some(type => type.firstRate === firstRate && type.secondRate === secondRate)) { setError(`${pensionTypeLabel({ firstRate, secondRate })} already exists.`); return; }
    const created = addPensionType(firstRate, secondRate);
    toast.success(`${pensionTypeLabel(created)} created.`);
    onCreated(created.id);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`font-['Poppins'] sm:max-w-md ${OVERLAY_HOVER_SCOPE}`}>
        <DialogHeader>
          <DialogTitle className="text-base">Create Custom Pension Type</DialogTitle>
          <DialogDescription className="text-xs">Enter the two contribution rates, in the same order as {pensionTypeLabel(DEFAULT_PENSION_TYPE)}.</DialogDescription>
        </DialogHeader>
        <form className="grid gap-4" onSubmit={submit} noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="pension-employer" className="text-[11px]">First Rate (%) <span className="text-destructive">*</span></Label>
              <Input id="pension-employer" inputMode="decimal" placeholder="e.g. 10" value={employer} onChange={event => { setEmployer(event.target.value); setError(""); }} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="pension-employee" className="text-[11px]">Second Rate (%) <span className="text-destructive">*</span></Label>
              <Input id="pension-employee" inputMode="decimal" placeholder="e.g. 8" value={employee} onChange={event => { setEmployee(event.target.value); setError(""); }} />
            </div>
          </div>
          {parseRate(employer) !== null && parseRate(employee) !== null && <p className="text-[11px]" style={{ color: C.tertiary400 }}>Shown as: <span className="font-semibold">{pensionTypeLabel({ firstRate: parseRate(employer)!, secondRate: parseRate(employee)! })}</span></p>}
          {error && <p className="text-xs text-destructive" role="alert">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">Create Pension Type</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function PensionTypesDialog({ open, selectedId, onOpenChange, onUse }: { open: boolean; selectedId: string; onOpenChange: (open: boolean) => void; onUse: (id: string) => void }) {
  const types = usePensionTypes();
  const [deleting, setDeleting] = useState<string | null>(null);
  const deletingType = types.find(type => type.id === deleting);
  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className={`font-['Poppins'] sm:max-w-lg ${OVERLAY_HOVER_SCOPE}`}>
          <DialogHeader>
            <DialogTitle className="text-base">Pension Types</DialogTitle>
            <DialogDescription className="text-xs">All pension contribution types available for salary setup.</DialogDescription>
          </DialogHeader>
          <div className="overflow-x-auto rounded-xl border border-border">
            <Table aria-label="Pension types">
              <TableHeader><TableRow>
                <TableHead className="text-[10px]">Pension Type</TableHead>
                <TableHead className="text-[10px] text-center">First Rate</TableHead>
                <TableHead className="text-[10px] text-center">Second Rate</TableHead>
                <TableHead className="text-[10px] text-right">Action</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {types.map(type => (
                  <TableRow key={type.id}>
                    <TableCell className="text-[11px] font-medium">{pensionTypeLabel(type)}{!type.custom && <span className="ml-1 text-[10px] text-muted-foreground">(Default)</span>}</TableCell>
                    <TableCell className="text-[10px] text-center">{type.firstRate}%</TableCell>
                    <TableCell className="text-[10px] text-center">{type.secondRate ? `${type.secondRate}%` : "—"}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button type="button" size="sm" variant={type.id === selectedId ? "soft" : "outline"} className="h-7 text-[10px]" disabled={type.id === selectedId} onClick={() => onUse(type.id)}>{type.id === selectedId ? "Selected" : "Use"}</Button>
                        {type.custom && <Button type="button" size="icon" variant="ghost" className="size-7 text-destructive" disabled={type.id === selectedId} onClick={() => setDeleting(type.id)} aria-label={`Delete ${pensionTypeLabel(type)}`}><Trash2 /></Button>}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <DialogFooter><Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <AlertDialog open={Boolean(deleting)} onOpenChange={value => { if (!value) setDeleting(null); }}>
        <AlertDialogContent className="font-['Poppins']">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Pension Type?</AlertDialogTitle>
            <AlertDialogDescription>Delete {deletingType ? pensionTypeLabel(deletingType) : ""}? Salaries already saved with it keep their settings.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => { if (deleting) deletePensionType(deleting); setDeleting(null); }}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export function SetupSalaryPage({ employeeName, setup, fallback, legacyOtherKobo = 0n, payment, onCancel, onSave, onAllEmployees, viewMode: previewMode = "desktop", navigationControl, horizontalNavigation }: {
  employeeName: string;
  setup?: SalarySetup;
  /** Starting values (naira, per month) when the employee has no saved Setup Salary yet. */
  fallback: Partial<Record<SalaryItemKey, string>>;
  /** Existing Other Allowances per month, in kobo. Shown and counted once, never edited or moved into another item. */
  legacyOtherKobo?: bigint;
  payment: SalaryPayment;
  /** Back and Cancel: return to the employee profile without saving. */
  onCancel: () => void;
  onSave: (result: SalarySetupResult) => void;
  onAllEmployees?: () => void;
  viewMode?: ViewMode;
  navigationControl?: ReactNode;
  horizontalNavigation?: ReactNode;
}) {
  const viewMode = useScreenViewMode(previewMode);
  const isMobile = viewMode === "mobile";
  const pensionTypes = usePensionTypes();
  // The page opens fresh each time, so the draft starts from the saved setup.
  const [draft, setDraft] = useState<Draft>(() => withOptionalFlags(toDraft(setup, fallback)));
  const [paymentDraft, setPaymentDraft] = useState<SalaryPayment>(payment);
  const [errors, setErrors] = useState<string[]>([]);
  const [confirming, setConfirming] = useState(false);
  const [creatingPension, setCreatingPension] = useState(false);
  const [viewingPensions, setViewingPensions] = useState(false);

  const totals = useMemo(() => calculateSalary(draft.items, legacyOtherKobo), [draft.items, legacyOtherKobo]);
  const setItem = (key: SalaryItemKey, values: Partial<SalaryItemSetting>) => { setDraft(current => ({ ...current, items: { ...current.items, [key]: { ...current.items[key], ...values } } })); setErrors([]); };
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft(current => ({ ...current, [key]: value }));
  const selectedPension = pensionTypes.find(type => type.id === draft.pensionTypeId);

  const requestSave = (event: FormEvent) => {
    event.preventDefault();
    const next: string[] = [];
    totals.invalid.forEach(key => next.push(`${SALARY_ITEMS.find(item => item.key === key)!.label}: enter a valid amount (numbers with up to two decimal places).`));
    if (!totals.invalid.length && totals.annual === 0n) next.push("Enter at least one payable salary amount.");
    if (paymentDraft.accountNumber && !/^\d{10}$/.test(paymentDraft.accountNumber)) next.push("Account Number must be 10 digits.");
    if (draft.enablePension && !selectedPension) next.push("Select a pension type.");
    setErrors(next);
    if (!next.length) setConfirming(true);
  };

  // Leave and Medical have a tick box beside their name: unticked (the default) keeps their inputs closed.
  const itemLabel = (key: SalaryItemKey, label: string) => OPTIONAL_SALARY_ITEMS.includes(key)
    ? <label className="flex cursor-pointer items-center gap-2 text-[11px] font-semibold"><Checkbox checked={draft.items[key].enabled === true} onCheckedChange={value => setItem(key, { enabled: value === true })} aria-label={`Enable ${label}`} />{label}</label>
    : <span className="text-[11px] font-semibold">{label}</span>;
  const itemChecks = (key: SalaryItemKey, label: string, item: SalaryItemSetting, enabled: boolean, bare = false) => ([
    ["taxable", "Taxable"], ["pensionable", "Pensionable"], ["notPayable", "Not Payable"], ["derived", "Derived Value"],
  ] as const).map(([field, name]) => {
    const box = <Checkbox key={field} checked={item[field]} disabled={!enabled} onCheckedChange={value => setItem(key, { [field]: value === true })} aria-label={`${label} ${name.toLowerCase()}`} />;
    return bare ? box : <label key={field} className="flex items-center gap-1.5 text-[10px]">{box}{name}</label>;
  });
  const frequencyControl = (key: SalaryItemKey, label: string, frequencies: readonly SalaryItemSetting["frequency"][], item: SalaryItemSetting, enabled: boolean) => (
    <RadioGroup value={frequencies.includes(item.frequency) ? item.frequency : "Monthly"} disabled={!enabled} onValueChange={value => setItem(key, { frequency: value as SalaryItemSetting["frequency"] })}
      className="flex flex-wrap gap-x-3 gap-y-1.5" aria-label={`${label} frequency`}>
      {frequencies.map(frequency => (
        <label key={frequency} className="flex cursor-pointer items-center gap-1.5 text-[10px] whitespace-nowrap">
          <RadioGroupItem value={frequency} aria-label={`${label} ${frequency}`} className="border-primary/60" /> {frequency}
        </label>
      ))}
    </RadioGroup>
  );
  const annualText = (key: SalaryItemKey, invalid: boolean, enabled: boolean, item: SalaryItemSetting) =>
    !enabled ? "Not included" : invalid ? <span className="text-destructive">Invalid amount</span> : item.notPayable ? "Not payable" : formatKobo(totals.perItem[key]);

  const proceed = () => {
    const monthly = compatibilityFields(totals);
    const toNaira = (kobo: bigint) => Number(kobo) / 100;
    onSave({
      setup: { ...draft, legacyOtherMonthlyKobo: totals.legacyMonthly.toString(), monthlyGrossKobo: totals.monthly.toString(), annualGrossKobo: totals.annual.toString() },
      monthly: { basic: toNaira(monthly.basic), housing: toNaira(monthly.housing), transport: toNaira(monthly.transport), other: toNaira(monthly.other) },
      payment: { ...paymentDraft, bank: paymentDraft.bank.trim() },
    });
    setConfirming(false);
  };

  return (
    <>
      <div className={`flex h-full min-h-0 flex-col font-['Poppins'] ${OVERLAY_HOVER_SCOPE}`} style={{ background: C.bg, color: C.tertiary400 }}>
        <div className={`flex-shrink-0 ${isMobile ? "px-3" : "px-6"} py-2`} style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav className="flex min-w-0 flex-wrap items-center gap-1.5" aria-label="Breadcrumb">
              <Button type="button" variant="ghost" size="sm" onClick={onCancel}><ArrowLeft /> Back</Button>
              {!isMobile && onAllEmployees && <><button type="button" onClick={onAllEmployees} className="text-[10px] font-medium" style={{ color: C.tertiary400 }}>All Employees</button><ChevronRight size={9} style={{ color: C.tertiary200 }} /></>}
              {!isMobile && <><button type="button" onClick={onCancel} className="text-[10px] font-medium" style={{ color: C.tertiary400 }}>{employeeName}</button><ChevronRight size={9} style={{ color: C.tertiary200 }} /></>}
              <span className="truncate text-[12px] font-bold" style={{ color: C.tertiary400 }}>Setup Salary</span>
            </nav>
            {navigationControl}
          </div>
          {horizontalNavigation}
        </div>
        <main className={`flex-1 min-h-0 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`}>
          <div className="mx-auto max-w-[1440px]">
          <div className="mb-4">
            <h1 className="text-[18px] font-bold leading-tight" style={{ color: C.tertiary400 }}>Setup Salary (Gross)</h1>
            <p className="mt-1 text-[11px]" style={{ color: C.tertiary400 }}>{employeeName}</p>
          </div>
          <form className="grid min-w-0 gap-4" onSubmit={requestSave} noValidate>
            <div className="grid gap-4 rounded-xl border border-border bg-white p-4 md:grid-cols-[200px_minmax(0,1fr)]">
              <div className="grid content-start gap-1.5">
                <Label htmlFor="salary-country" className="text-[11px]">Country</Label>
                <Select value={draft.country} onValueChange={() => set("country", "Nigeria")}>
                  <SelectTrigger id="salary-country" className="w-full text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent className="font-['Poppins']"><SelectItem value="Nigeria">Nigeria</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="grid content-start gap-2">
                  <CheckField id="salary-enable-tax" label="Enable Tax" checked={draft.enableTax} onChange={value => set("enableTax", value)} />
                  <div className="grid gap-1.5">
                    <Label htmlFor="salary-tax-type" className="text-[10px] text-muted-foreground">Tax Type</Label>
                    <Select value={draft.taxType} disabled={!draft.enableTax} onValueChange={() => set("taxType", "PAYE")}>
                      <SelectTrigger id="salary-tax-type" className="w-full text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent className="font-['Poppins']"><SelectItem value="PAYE">PAYE</SelectItem></SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid content-start gap-2">
                  <CheckField id="salary-enable-pension" label="Enable Pension" checked={draft.enablePension} onChange={value => set("enablePension", value)} />
                  <div className="grid gap-1.5">
                    <Label htmlFor="salary-pension-type" className="text-[10px] text-muted-foreground">Pension Type</Label>
                    <Select value={selectedPension ? draft.pensionTypeId : undefined} disabled={!draft.enablePension} onValueChange={value => { if (value) set("pensionTypeId", value); }}>
                      <SelectTrigger id="salary-pension-type" className="w-full text-xs"><SelectValue placeholder="Select pension type" /></SelectTrigger>
                      <SelectContent className="font-['Poppins']">{pensionTypes.map(type => <SelectItem key={type.id} value={type.id}>{pensionTypeLabel(type)}</SelectItem>)}</SelectContent>
                    </Select>
                    <div className="flex flex-wrap gap-x-3">
                      <Button type="button" variant="link" size="sm" className="h-auto p-0 text-[10px]" onClick={() => setCreatingPension(true)}><Plus className="size-3" /> Create Custom Pension Type</Button>
                      <Button type="button" variant="link" size="sm" className="h-auto p-0 text-[10px]" onClick={() => setViewingPensions(true)}>View All</Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="min-w-0 rounded-xl border border-border bg-white">
              <div className="border-b border-border px-4 py-2.5 text-xs font-semibold" style={{ color: C.tertiary400 }}>Salary Items</div>
              {/* No scroll area of its own: the items grow with the page. Phones show one card per item. */}
              {isMobile ? (
                <div className="grid gap-2 p-3" role="table" aria-label="Salary items">
                  {SALARY_ITEMS.map(({ key, label, frequencies }) => {
                    const item = draft.items[key];
                    const enabled = isSalaryItemEnabled(key, item);
                    const invalid = totals.invalid.includes(key);
                    return (
                      <div key={key} role="row" className="grid gap-2 rounded-lg border border-border p-3">
                        <div className="flex items-center justify-between gap-2">{itemLabel(key, label)}<span className="text-[11px] font-medium" style={{ color: item.notPayable || !enabled ? C.tertiary200 : C.tertiary400 }}>{annualText(key, invalid, enabled, item)}</span></div>
                        <Input inputMode="decimal" value={item.value} placeholder="0.00" aria-label={`${label} value`} aria-invalid={invalid} disabled={!enabled} className="h-8 text-xs" onChange={event => setItem(key, { value: event.target.value })} />
                        <div className="flex flex-wrap gap-x-4 gap-y-2">
                          {itemChecks(key, label, item, enabled)}
                        </div>
                        {frequencyControl(key, label, frequencies, item, enabled)}
                      </div>
                    );
                  })}
                  {legacyOtherKobo > 0n && <div className="rounded-lg border border-border p-3 text-[11px]" aria-label="Other Allowances (existing)"><span className="font-semibold">Other Allowances</span> · {formatKobo(legacyOtherKobo, false)} per month · {formatKobo(totals.legacyAnnual)} per year. Kept as recorded.</div>}
                </div>
              ) : (
                <table className="w-full table-auto caption-bottom text-sm" aria-label="Salary items">
                  <TableHeader><TableRow>
                    <TableHead className="text-[10px]">Salary Item</TableHead>
                    <TableHead className="text-[10px]">Value (₦)</TableHead>
                    <TableHead className="text-[10px] text-center">Taxable</TableHead>
                    <TableHead className="text-[10px] text-center">Pensionable</TableHead>
                    <TableHead className="text-[10px] text-center">Not Payable</TableHead>
                    <TableHead className="text-[10px]">Frequency</TableHead>
                    <TableHead className="text-[10px] text-center">Derived Value</TableHead>
                    <TableHead className="text-[10px] text-right">Annual Amount</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {SALARY_ITEMS.map(({ key, label, frequencies }) => {
                      const item = draft.items[key];
                      const enabled = isSalaryItemEnabled(key, item);
                      const invalid = totals.invalid.includes(key);
                      const [taxable, pensionable, notPayable, derived] = itemChecks(key, label, item, enabled, true);
                      return (
                        <TableRow key={key}>
                          <TableCell className="whitespace-normal">{itemLabel(key, label)}</TableCell>
                          <TableCell className="min-w-[110px] whitespace-normal">
                            <Input inputMode="decimal" value={item.value} placeholder="0.00" aria-label={`${label} value`} aria-invalid={invalid} disabled={!enabled} className="h-8 text-xs"
                              onChange={event => setItem(key, { value: event.target.value })} />
                          </TableCell>
                          <TableCell className="text-center">{taxable}</TableCell>
                          <TableCell className="text-center">{pensionable}</TableCell>
                          <TableCell className="text-center">{notPayable}</TableCell>
                          <TableCell className="whitespace-normal">{frequencyControl(key, label, frequencies, item, enabled)}</TableCell>
                          <TableCell className="text-center">{derived}</TableCell>
                          <TableCell className="text-right text-[11px] font-medium" style={{ color: item.notPayable || !enabled ? C.tertiary200 : C.tertiary400 }}>
                            {annualText(key, invalid, enabled, item)}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    {legacyOtherKobo > 0n && (
                      <TableRow aria-label="Other Allowances (existing)">
                        <TableCell className="whitespace-normal text-[11px] font-semibold">Other Allowances <span className="block text-[9px] font-normal text-muted-foreground">From the existing salary</span></TableCell>
                        <TableCell className="text-[11px]">{formatKobo(legacyOtherKobo, false)} <span className="text-[9px] text-muted-foreground">per month</span></TableCell>
                        <TableCell colSpan={5} className="whitespace-normal text-[10px] text-muted-foreground">Kept as recorded. Not configured in Setup Salary (Gross).</TableCell>
                        <TableCell className="text-right text-[11px] font-medium" style={{ color: C.tertiary400 }}>{formatKobo(totals.legacyAnnual)}</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </table>
              )}
              <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-border px-4 py-3">
                <CheckField id="salary-enable-nhf" label="Enable NHF" checked={draft.enableNHF} onChange={value => set("enableNHF", value)} />
                <CheckField id="salary-enable-nhis" label="Enable NHIS" checked={draft.enableNHIS} onChange={value => set("enableNHIS", value)} />
                <CheckField id="salary-enable-nsitf" label="Enable NSITF" checked={draft.enableNSITF} onChange={value => set("enableNSITF", value)} />
              </div>
            </div>

            <div className="grid gap-3 rounded-xl border border-border bg-white p-4 sm:grid-cols-2" aria-live="polite">
              <div><div className="text-[10px] font-semibold" style={{ color: C.tertiary300 }}>Monthly Gross</div><div className="break-all text-lg font-bold" style={{ color: C.purple }} data-testid="monthly-gross">{formatKobo(totals.monthly)}</div></div>
              <div><div className="text-[10px] font-semibold" style={{ color: C.tertiary300 }}>Annual Gross</div><div className="break-all text-lg font-bold" style={{ color: C.purple }} data-testid="annual-gross">{formatKobo(totals.annual)}</div></div>
            </div>

            <div className="rounded-xl border border-border bg-white p-4">
              <div className="mb-3 text-xs font-semibold" style={{ color: C.tertiary400 }}>Payment Details</div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="salary-method" className="text-[11px]">Payment Method</Label>
                  <Select value={paymentDraft.method} onValueChange={value => { if (value) setPaymentDraft(current => ({ ...current, method: value })); }}>
                    <SelectTrigger id="salary-method" className="w-full text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent className="font-['Poppins']"><SelectItem value="Bank Transfer">Bank Transfer</SelectItem><SelectItem value="Payroll Wallet">Payroll Wallet</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="salary-bank" className="text-[11px]">Bank</Label>
                  <Input id="salary-bank" value={paymentDraft.bank} placeholder="Enter bank name" onChange={event => setPaymentDraft(current => ({ ...current, bank: event.target.value }))} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="salary-account" className="text-[11px]">Account Number</Label>
                  <Input id="salary-account" inputMode="numeric" value={paymentDraft.accountNumber} placeholder="10-digit account number" onChange={event => setPaymentDraft(current => ({ ...current, accountNumber: event.target.value.replace(/\D/g, "").slice(0, 10) }))} />
                </div>
              </div>
            </div>

            {errors.length > 0 && <div className="rounded-xl border border-destructive/40 p-3 text-xs text-destructive" role="alert"><ul className="list-disc pl-4">{errors.map(error => <li key={error}>{error}</li>)}</ul></div>}
            <div className="flex flex-wrap justify-end gap-2">
              <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
          </div>
        </main>
      </div>

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent className="font-['Poppins']">
          <AlertDialogHeader>
            <AlertDialogTitle>Save Salary?</AlertDialogTitle>
            <AlertDialogDescription>You are about to save the sum of <span className="font-semibold" style={{ color: C.tertiary400 }}>{formatKobo(totals.annual)}</span> as Annual Salary</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={proceed}>Proceed</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <CustomPensionTypeDialog open={creatingPension} onOpenChange={setCreatingPension} onCreated={id => { set("pensionTypeId", id); setCreatingPension(false); }} />
      <PensionTypesDialog open={viewingPensions} selectedId={draft.pensionTypeId} onOpenChange={setViewingPensions} onUse={id => { set("pensionTypeId", id); setViewingPensions(false); }} />
    </>
  );
}
