// Bonuses, Deductions, Benefits and Tax Relief: one employee-level list per module, backed by
// individual records. Manual entry and spreadsheet import use the same fields and validation
// and save to the same store (compensationStore.ts).
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import {
  AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, Download, Edit3, Eye, FileSpreadsheet, Grid2X2, List, Loader2,
  MoreHorizontal, Plus, Search, Trash2, Upload, X, XCircle,
} from "lucide-react";
import { BackButton } from "./components/BackButton";
import { EmployeeAvatar } from "./components/EmployeeAvatar";
import { OVERLAY_HOVER_SCOPE } from "./components/interactionTheme";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "./components/ui/alert-dialog";
import { Alert, AlertDescription } from "./components/ui/alert";
import { Button } from "./components/ui/button";
import { Checkbox } from "./components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./components/ui/dropdown-menu";
import { Input } from "./components/ui/input";
import { Label } from "./components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "./components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./components/ui/table";
import { Textarea } from "./components/ui/textarea";
import {
  addCompensationRecords, deleteCompensationRecord, duplicateKey, findImportedFile, recordImportedFile, totalsByEmployee, updateCompensationRecord, useCompensationRecords,
  type CompensationKind, type CompensationRecord, type EmployeeTotal,
} from "./compensationStore";
import { useEmployees } from "./employeeStore";
import type { EmployeeProfileReference } from "./employeeProfileNavigation";
import { downloadXlsxTemplate } from "./employeeTemplate";
import { toast } from "./lib/toast";
import { formatKobo, koboToInput, parseKobo } from "./money";
import { fileFingerprint, parseSheetDate, readSpreadsheet } from "./spreadsheetReader";
import { StructureOverviewOverall, StructureOverviewStrength, StructureRecentCard, StructureRecentGrid, StructureRecentSection } from "./StructureOverviewSections";
import { C, type ViewMode } from "./tokens";
import { FORMER_EMPLOYEES, fullName, type Employee } from "./workforce";

type FieldKey = "startDate" | "endDate" | "taxYear" | "reference" | "provider";
type FieldConfig = { key: FieldKey; label: string; kind: "date" | "year" | "text" };

type ModuleConfig = {
  title: string;
  noun: string;
  nounPlural: string;
  typeLabel: string;
  countLabel: string;
  amountLabel: string;
  uploadLabel: string;
  description: string;
  sheetName: string;
  fileName: string;
  viewStorageKey: string;
  /** Extra fields, in template column order. Provider sits before Amount in the benefit template. */
  fields: FieldConfig[];
  fieldsBeforeAmount?: FieldKey[];
};

export const COMPENSATION_MODULES: Record<CompensationKind, ModuleConfig> = {
  bonuses: {
    title: "Bonuses", noun: "Bonus", nounPlural: "Bonuses", typeLabel: "Bonus Type", countLabel: "Bonus Count", amountLabel: "Amount Earned", uploadLabel: "Upload Bonuses",
    description: "Review bonus records by employee, add individual bonuses or upload them in bulk.", sheetName: "Bonuses", fileName: "notchhr-bonuses-template.xlsx", viewStorageKey: "notchhr-bonuses-view",
    fields: [{ key: "startDate", label: "Effective Date", kind: "date" }],
  },
  deductions: {
    title: "Deductions", noun: "Deduction", nounPlural: "Deductions", typeLabel: "Deduction Type", countLabel: "Deduction Count", amountLabel: "Total Deduction", uploadLabel: "Upload Deduction",
    description: "Review deduction records by employee, add individual deductions or upload them in bulk.", sheetName: "Deductions", fileName: "notchhr-deductions-template.xlsx", viewStorageKey: "notchhr-deductions-view",
    fields: [{ key: "startDate", label: "Start Date", kind: "date" }, { key: "endDate", label: "End Date", kind: "date" }],
  },
  "tax-relief": {
    title: "Tax Relief", noun: "Tax Relief", nounPlural: "Tax Reliefs", typeLabel: "Relief Type", countLabel: "Relief Count", amountLabel: "Amount Earned", uploadLabel: "Upload Relief",
    description: "Review tax relief records by employee, add individual reliefs or upload them in bulk.", sheetName: "Tax Relief", fileName: "notchhr-tax-relief-template.xlsx", viewStorageKey: "notchhr-tax-reliefs-view",
    fields: [{ key: "taxYear", label: "Tax Year", kind: "year" }, { key: "reference", label: "Reference", kind: "text" }],
  },
  benefits: {
    title: "Benefits", noun: "Benefit", nounPlural: "Benefits", typeLabel: "Benefit Type", countLabel: "Benefit Count", amountLabel: "Amount Earned", uploadLabel: "Upload Benefits",
    description: "Review benefit records by employee, add individual benefits or upload them in bulk.", sheetName: "Benefits", fileName: "notchhr-benefits-template.xlsx", viewStorageKey: "notchhr-benefits-view",
    fields: [{ key: "provider", label: "Provider", kind: "text" }, { key: "startDate", label: "Start Date", kind: "date" }, { key: "endDate", label: "End Date", kind: "date" }],
    fieldsBeforeAmount: ["provider"],
  },
};

const ID_HEADER = "Employee ID";
const NAME_HEADER = "Employee Full Name";
const AMOUNT_HEADER = "Amount";
const REASON_HEADER = "Reason";

/** Template columns, in the order the NotchHR templates use. */
export function templateHeaders(config: ModuleConfig) {
  const before = config.fields.filter(field => config.fieldsBeforeAmount?.includes(field.key)).map(field => field.label);
  const after = config.fields.filter(field => !config.fieldsBeforeAmount?.includes(field.key)).map(field => field.label);
  return [ID_HEADER, NAME_HEADER, config.typeLabel, ...before, AMOUNT_HEADER, ...after, REASON_HEADER];
}

/** How a record's type reads in lists: historical totals say how many items they cover. */
const recordTypeText = (record: CompensationRecord) => record.historicalCount
  ? `Historical total (${record.historicalCount} ${record.historicalCount === 1 ? "item" : "items"})`
  : record.type || "Not recorded";
const sourceText = (record: CompensationRecord) => record.historicalCount ? "Historical total" : record.source === "Spreadsheet" ? "Spreadsheet upload" : "Manual entry";

const formatDate = (value?: string) => {
  if (!value) return "—";
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(date);
};

// ─── Validation shared by the form and the spreadsheet import ──────────────────────────────

export type EntryInput = { employeeId: string; employeeName?: string; type: string; amount: string; reason: string } & Partial<Record<FieldKey, string>>;
type EntryResult = { errors: string[]; notes: string[]; record?: Omit<CompensationRecord, "id" | "createdAt" | "source" | "fileName"> };

const normalise = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();

/**
 * Any current employee can have a record; whether inactive or Outsourced employees should be excluded is not confirmed,
 * so they are only noted. Former (exited) employees are not part of the current employee records used here.
 */
export const employeeNotes = (employee: Employee) => [
  ...(employee.status !== "Active Employee" ? ["Inactive employee"] : []),
  ...(employee.category === "Outsourced" ? ["Outsourced employee"] : []),
];
const FORMER_BY_STAFF_ID = new Map(FORMER_EMPLOYEES.map(employee => [employee.staffId.toLowerCase(), employee]));

function findEmployee(employees: Employee[], identifier: string) {
  const text = identifier.trim();
  if (!text) return undefined;
  return employees.find(employee => employee.staffId.toLowerCase() === text.toLowerCase()) ?? (/^\d+$/.test(text) ? employees.find(employee => employee.id === Number(text)) : undefined);
}

export function validateEntry(config: ModuleConfig, input: EntryInput, employees: Employee[]): EntryResult {
  const errors: string[] = [];
  const notes: string[] = [];
  const employee = findEmployee(employees, input.employeeId);
  if (!input.employeeId.trim()) errors.push(`${ID_HEADER} is required.`);
  else if (!employee) errors.push(FORMER_BY_STAFF_ID.has(input.employeeId.trim().toLowerCase())
    ? `${input.employeeId.trim()} belongs to a former employee (${fullName(FORMER_BY_STAFF_ID.get(input.employeeId.trim().toLowerCase())!)}), who is not in the current employee records.`
    : `No employee has the ${ID_HEADER} "${input.employeeId.trim()}".`);
  else {
    if (input.employeeName?.trim() && normalise(input.employeeName) !== normalise(fullName(employee))) errors.push(`${NAME_HEADER} "${input.employeeName.trim()}" does not match ${input.employeeId.trim()} (${fullName(employee)}).`);
    notes.push(...employeeNotes(employee));
  }
  const amount = parseKobo(input.amount);
  if (!input.amount.trim()) errors.push(`${AMOUNT_HEADER} is required.`);
  else if (amount === null) errors.push(`${AMOUNT_HEADER} "${input.amount.trim()}" is not a valid amount. Use numbers with up to two decimal places.`);
  else if (amount === 0n) errors.push(`${AMOUNT_HEADER} must be greater than zero.`);
  else if (amount > BigInt(Number.MAX_SAFE_INTEGER)) errors.push(`${AMOUNT_HEADER} is too large.`);
  const values: Partial<Record<FieldKey, string>> = {};
  config.fields.forEach(field => {
    const raw = (input[field.key] ?? "").trim();
    if (!raw) return;
    if (field.kind === "date") {
      const date = parseSheetDate(raw);
      if (date === null) errors.push(`${field.label} "${raw}" is not a valid date. Use YYYY-MM-DD or DD/MM/YYYY.`);
      else values[field.key] = date;
    } else if (field.kind === "year") {
      if (!/^\d{4}$/.test(raw)) errors.push(`${field.label} "${raw}" must be a four-digit year.`);
      else values[field.key] = raw;
    } else values[field.key] = raw.slice(0, 120);
  });
  if (values.startDate && values.endDate && values.endDate < values.startDate) errors.push("End Date cannot be before Start Date.");
  if (errors.length || !employee || amount === null) return { errors, notes };
  return {
    errors,
    notes,
    record: { employeeId: employee.id, employeeName: fullName(employee), department: employee.department, type: input.type.trim().slice(0, 120), amountKobo: Number(amount), reason: input.reason.trim().slice(0, 500) || undefined, ...values },
  };
}

// ─── Small pieces ───────────────────────────────────────────────────────────────────────────

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return <div className="flex justify-between gap-4"><span className="text-muted-foreground">{label}</span><span className="text-right font-medium break-words">{value}</span></div>;
}

function EmployeePicker({ employees, value, onChange, invalid }: { employees: Employee[]; value: string; onChange: (id: string) => void; invalid?: boolean }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const selected = employees.find(employee => String(employee.id) === value);
  const query = normalise(search);
  const matches = employees.filter(employee => !query || normalise(`${fullName(employee)} ${employee.staffId} ${employee.department}`).includes(query)).slice(0, 60);
  return (
    <Popover open={open} onOpenChange={next => { setOpen(next); if (!next) setSearch(""); }}>
      <PopoverTrigger asChild>
        <Button id="record-employee" type="button" variant="outline" className="w-full justify-between text-xs font-normal" aria-invalid={invalid} aria-label={selected ? `Employee: ${fullName(selected)}` : "Select employee"}>
          <span className="truncate">{selected ? `${fullName(selected)} · ${selected.staffId}` : "Select employee"}</span>
          <ChevronRight className="rotate-90 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] p-2 font-['Poppins']">
        <Input autoFocus value={search} onChange={event => setSearch(event.target.value)} placeholder="Search by name, Staff ID or department" className="h-8 text-xs" aria-label="Search employees" />
        <div className="mt-2 max-h-60 overflow-y-auto" role="listbox" aria-label="Employees">
          {matches.map(employee => (
            <button key={employee.id} type="button" role="option" aria-selected={String(employee.id) === value} onClick={() => { onChange(String(employee.id)); setOpen(false); setSearch(""); }}
              className="flex w-full flex-col items-start rounded-md px-2 py-1.5 text-left text-xs hover:bg-accent focus-visible:bg-accent focus-visible:outline-none">
              <span className="font-medium">{fullName(employee)}</span>
              <span className="text-[10px] text-muted-foreground">{[employee.staffId, employee.department || "No Department", ...employeeNotes(employee)].join(" · ")}</span>
            </button>
          ))}
          {matches.length === 0 && <p className="px-2 py-4 text-center text-xs text-muted-foreground">No employees match your search.</p>}
        </div>
      </PopoverContent>
    </Popover>
  );
}

// ─── Add / edit one record ──────────────────────────────────────────────────────────────────

function RecordFormDialog({ config, open, record, presetEmployeeId, onOpenChange, onSave }: {
  config: ModuleConfig;
  open: boolean;
  record: CompensationRecord | null;
  presetEmployeeId?: number;
  onOpenChange: (open: boolean) => void;
  onSave: (values: NonNullable<EntryResult["record"]>) => void;
}) {
  const employees = useEmployees();
  const [values, setValues] = useState<EntryInput>({ employeeId: "", type: "", amount: "", reason: "" });
  const [errors, setErrors] = useState<string[]>([]);
  const options = useMemo(() => [...employees].sort((a, b) => fullName(a).localeCompare(fullName(b))), [employees]);
  const selectedEmployee = employees.find(employee => String(employee.id) === values.employeeId);
  const selectedNotes = selectedEmployee ? employeeNotes(selectedEmployee) : [];
  useEffect(() => {
    if (!open) return;
    setErrors([]);
    setValues(record
      ? { employeeId: String(record.employeeId), type: record.type, amount: koboToInput(record.amountKobo), reason: record.reason ?? "", startDate: record.startDate ?? "", endDate: record.endDate ?? "", taxYear: record.taxYear ?? "", reference: record.reference ?? "", provider: record.provider ?? "" }
      : { employeeId: presetEmployeeId ? String(presetEmployeeId) : "", type: "", amount: "", reason: "" });
  }, [open, record, presetEmployeeId]);
  const set = (key: keyof EntryInput, value: string) => { setValues(current => ({ ...current, [key]: value })); setErrors([]); };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const result = validateEntry(config, { ...values, employeeId: values.employeeId ? (employees.find(employee => String(employee.id) === values.employeeId)?.staffId ?? values.employeeId) : "" }, employees);
    if (!values.employeeId) result.errors.splice(0, 1, "Select an employee.");
    if (result.errors.length || !result.record) { setErrors(result.errors); return; }
    onSave(result.record);
  };
  const noun = config.noun.toLowerCase();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`font-['Poppins'] sm:max-w-lg ${OVERLAY_HOVER_SCOPE}`}>
        <DialogHeader>
          <DialogTitle className="text-base">{record ? `Edit ${config.noun}` : `Add ${config.noun}`}</DialogTitle>
          <DialogDescription className="text-xs">{record ? `Update this ${noun} record.` : `Add one ${noun} for an employee. To add many at once, use ${config.uploadLabel}.`}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4" noValidate>
          <div className="grid gap-1.5">
            <Label htmlFor="record-employee" className="text-[11px]">Employee <span className="text-destructive">*</span></Label>
            <EmployeePicker employees={options} value={values.employeeId} onChange={id => set("employeeId", id)} invalid={errors.some(error => /employee/i.test(error))} />
            {selectedNotes.length > 0 && <p className="text-[10px] text-muted-foreground">Note: {selectedEmployee ? fullName(selectedEmployee) : ""} is recorded as: {selectedNotes.join(", ")}.</p>}
          </div>
          {record?.historicalCount && <p className="rounded-lg border border-border p-2 text-[10px]" style={{ color: C.tertiary400 }}>This is a historical total for {record.historicalCount} {record.historicalCount === 1 ? "item" : "items"}. It stays one record; editing changes the total, not the item count.</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="record-type" className="text-[11px]">{config.typeLabel}</Label>
              <Input id="record-type" value={values.type} maxLength={120} onChange={event => set("type", event.target.value)} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="record-amount" className="text-[11px]">{AMOUNT_HEADER} (₦) <span className="text-destructive">*</span></Label>
              <Input id="record-amount" inputMode="decimal" placeholder="e.g. 150,000.00" value={values.amount} onChange={event => set("amount", event.target.value)} />
            </div>
            {config.fields.map(field => (
              <div key={field.key} className="grid gap-1.5">
                <Label htmlFor={`record-${field.key}`} className="text-[11px]">{field.label}</Label>
                <Input id={`record-${field.key}`} type={field.kind === "date" ? "date" : "text"} inputMode={field.kind === "year" ? "numeric" : undefined} maxLength={field.kind === "year" ? 4 : 120}
                  placeholder={field.kind === "year" ? "e.g. 2026" : undefined} value={values[field.key] ?? ""} onChange={event => set(field.key, event.target.value)} />
              </div>
            ))}
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="record-reason" className="text-[11px]">{REASON_HEADER}</Label>
            <Textarea id="record-reason" rows={3} maxLength={500} value={values.reason} onChange={event => set("reason", event.target.value)} className="text-xs" />
          </div>
          {errors.length > 0 && (
            <Alert variant="destructive"><XCircle /><AlertDescription className="text-xs"><ul className="list-disc pl-4">{errors.map(error => <li key={error}>{error}</li>)}</ul></AlertDescription></Alert>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">{record ? "Save Changes" : `Add ${config.noun}`}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Spreadsheet upload ─────────────────────────────────────────────────────────────────────

type PreviewRow = { row: number; input: EntryInput; errors: string[]; notes: string[]; duplicate: "" | "existing" | "file"; record?: NonNullable<EntryResult["record"]> };
type UploadStep = "select" | "reading" | "preview" | "done";

const HEADER_ALIASES: Record<string, string> = { "staff id": ID_HEADER.toLowerCase(), description: REASON_HEADER.toLowerCase() };

function UploadDialog({ kind, config, open, onOpenChange }: { kind: CompensationKind; config: ModuleConfig; open: boolean; onOpenChange: (open: boolean) => void }) {
  const employees = useEmployees();
  const existing = useCompensationRecords(kind);
  const inputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<UploadStep>("select");
  const [file, setFile] = useState<File | null>(null);
  const [fingerprint, setFingerprint] = useState("");
  const [fileError, setFileError] = useState("");
  const [notes, setNotes] = useState<string[]>([]);
  const [rows, setRows] = useState<PreviewRow[]>([]);
  const [includeDuplicates, setIncludeDuplicates] = useState(false);
  const [issuesOnly, setIssuesOnly] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState<{ imported: number; skipped: PreviewRow[] } | null>(null);
  const headers = templateHeaders(config);

  useEffect(() => {
    if (open) return;
    setStep("select"); setFile(null); setFingerprint(""); setFileError(""); setNotes([]); setRows([]); setIncludeDuplicates(false); setIssuesOnly(false); setConfirming(false); setResult(null);
  }, [open]);

  const analyse = async (selected: File) => {
    setStep("reading"); setFileError(""); setNotes([]); setRows([]);
    try {
      const sheet = await readSpreadsheet(selected);
      const headerIndex = sheet.findIndex(row => row.some(cell => cell.trim()));
      if (headerIndex < 0) throw new Error("The spreadsheet is empty. Add the template headers and at least one row.");
      const header = sheet[headerIndex].map(cell => { const key = cell.trim().toLowerCase(); return HEADER_ALIASES[key] ?? key; });
      const column = (name: string) => header.indexOf(name.toLowerCase());
      const missing = [ID_HEADER, AMOUNT_HEADER].filter(name => column(name) < 0);
      if (missing.length) throw new Error(`The spreadsheet is missing the required ${missing.length === 1 ? "column" : "columns"}: ${missing.join(", ")}. Download the template and use its headers.`);
      const known = new Set(headers.map(item => item.toLowerCase()));
      const unknown = sheet[headerIndex].filter((cell, index) => cell.trim() && !known.has(header[index]));
      const nextNotes = unknown.length ? [`These columns are not part of the template and will be ignored: ${unknown.join(", ")}.`] : [];
      const missingOptional = headers.filter(name => column(name) < 0 && name !== ID_HEADER && name !== AMOUNT_HEADER);
      if (missingOptional.length) nextNotes.push(`These template columns were not found and will be left empty: ${missingOptional.join(", ")}.`);
      const cell = (row: string[], name: string) => { const index = column(name); return index < 0 ? "" : (row[index] ?? "").trim(); };
      const existingKeys = new Set(existing.filter(record => !record.historicalCount).map(duplicateKey));
      const seen = new Set<string>();
      const parsed: PreviewRow[] = [];
      sheet.slice(headerIndex + 1).forEach((row, offset) => {
        if (!row.some(value => value && value.trim())) return;
        const input: EntryInput = { employeeId: cell(row, ID_HEADER), employeeName: cell(row, NAME_HEADER), type: cell(row, config.typeLabel), amount: cell(row, AMOUNT_HEADER), reason: cell(row, REASON_HEADER) };
        config.fields.forEach(field => { input[field.key] = cell(row, field.label); });
        const checked = validateEntry(config, input, employees);
        let duplicate: PreviewRow["duplicate"] = "";
        if (checked.record) {
          const key = duplicateKey(checked.record);
          duplicate = existingKeys.has(key) ? "existing" : seen.has(key) ? "file" : "";
          seen.add(key);
        }
        parsed.push({ row: headerIndex + offset + 2, input, errors: checked.errors, notes: checked.notes, duplicate, record: checked.record });
      });
      if (!parsed.length) throw new Error("The spreadsheet has headers but no rows to import.");
      const fileKey = await fileFingerprint(selected);
      const previous = findImportedFile(kind, fileKey);
      if (previous) nextNotes.unshift(`This file was already imported on ${new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(previous.importedAt))} (${previous.count} ${previous.count === 1 ? "record" : "records"}). Matching rows are marked as possible duplicates.`);
      setFingerprint(fileKey); setNotes(nextNotes); setRows(parsed); setStep("preview");
    } catch (error) {
      setFileError(error instanceof Error ? error.message : "The spreadsheet could not be read.");
      setStep("select");
    }
  };

  const chooseFile = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] ?? null;
    event.target.value = "";
    if (!selected) return;
    const name = selected.name.toLowerCase();
    if (!name.endsWith(".xlsx") && !name.endsWith(".csv")) { setFile(null); setFileError("Select an XLSX or CSV spreadsheet file."); return; }
    setFile(selected);
    void analyse(selected);
  };

  const invalid = rows.filter(row => row.errors.length);
  const duplicates = rows.filter(row => !row.errors.length && row.duplicate);
  const importable = rows.filter(row => row.record && !row.errors.length && (includeDuplicates || !row.duplicate));
  const shownRows = issuesOnly ? rows.filter(row => row.errors.length || row.duplicate) : rows;
  const plural = (count: number) => `${count} ${config.noun.toLowerCase()} ${count === 1 ? "record" : "records"}`;

  const runImport = () => {
    const created = addCompensationRecords(kind, importable.map(row => ({ ...row.record!, source: "Spreadsheet" as const, fileName: file?.name })));
    if (fingerprint && file) recordImportedFile(kind, { fingerprint, fileName: file.name, importedAt: new Date().toISOString(), count: created.length });
    setResult({ imported: created.length, skipped: rows.filter(row => !importable.includes(row)) });
    setConfirming(false);
    setStep("done");
    toast.success(`${plural(created.length)} imported.`);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={next => { if (step !== "reading") onOpenChange(next); }}>
        <DialogContent className={`font-['Poppins'] ${step === "preview" || step === "done" ? "sm:max-w-4xl" : "sm:max-w-lg"} ${OVERLAY_HOVER_SCOPE}`}>
          <DialogHeader>
            <DialogTitle className="text-base">{config.uploadLabel}</DialogTitle>
            <DialogDescription className="text-xs">
              {step === "preview" ? `Review the rows from ${file?.name}. Only valid rows are imported.` : step === "done" ? "Import complete." : `Add ${config.nounPlural.toLowerCase()} for several employees at once using the NotchHR ${config.sheetName} template.`}
            </DialogDescription>
          </DialogHeader>

          {(step === "select" || step === "reading") && (
            <div className="grid gap-4">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-border p-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold">1. Download the template</div>
                  <div className="mt-1 text-[10px] text-muted-foreground">Columns: {headers.join(", ")}. {ID_HEADER} (the employee's Staff ID) and {AMOUNT_HEADER} are required.</div>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => downloadXlsxTemplate({ headers, sheetName: config.sheetName, fileName: config.fileName })}><Download /> Download Template</Button>
              </div>
              <div className="rounded-xl border border-dashed border-border p-5 text-center">
                <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-xl" style={{ background: C.purple100 }}>
                  {step === "reading" ? <Loader2 className="size-5 animate-spin" style={{ color: C.purple }} /> : <FileSpreadsheet className="size-5" style={{ color: C.purple }} />}
                </div>
                <div className="text-xs font-semibold">2. {step === "reading" ? `Checking ${file?.name}…` : "Select the completed spreadsheet"}</div>
                <div className="mt-1 text-[10px] text-muted-foreground">Accepted file types: XLSX, CSV</div>
                <Input ref={inputRef} type="file" accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv" onChange={chooseFile} className="sr-only" aria-label={`Choose ${config.noun.toLowerCase()} spreadsheet`} />
                <Button type="button" variant="outline" size="sm" className="mt-4" disabled={step === "reading"} onClick={() => inputRef.current?.click()}><Upload /> Select File</Button>
              </div>
              {fileError && <Alert variant="destructive"><XCircle /><AlertDescription className="text-xs">{fileError}</AlertDescription></Alert>}
            </div>
          )}

          {step === "preview" && (
            <div className="grid min-h-0 gap-3">
              <div className="grid gap-2 sm:grid-cols-4">
                {([["Rows", rows.length, ""], ["Ready to import", importable.length, "text-[color:var(--c-success,#28C76F)]"], ["Rows with errors", invalid.length, invalid.length ? "text-destructive" : ""], ["Possible duplicates", duplicates.length, ""]] as const).map(([label, value, tone]) => (
                  <div key={label} className="rounded-xl border border-border p-3"><div className="text-[10px] text-muted-foreground">{label}</div><div className={`text-base font-bold ${tone}`}>{value}</div></div>
                ))}
              </div>
              {notes.map(note => <Alert key={note}><AlertTriangle /><AlertDescription className="text-xs">{note}</AlertDescription></Alert>)}
              {invalid.length > 0 && <Alert variant="destructive"><XCircle /><AlertDescription className="text-xs">{invalid.length} {invalid.length === 1 ? "row has" : "rows have"} errors and will not be imported. Correct {invalid.length === 1 ? "it" : "them"} in the spreadsheet and upload the corrected rows again.</AlertDescription></Alert>}
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <label className="flex items-center gap-2"><Checkbox checked={issuesOnly} onCheckedChange={value => setIssuesOnly(value === true)} aria-label="Show only rows with issues" /> Show only rows with issues</label>
                {duplicates.length > 0 && <label className="flex items-center gap-2"><Checkbox checked={includeDuplicates} onCheckedChange={value => setIncludeDuplicates(value === true)} aria-label="Import possible duplicates" /> Import possible duplicates as separate records</label>}
              </div>
              <div className="max-h-[42vh] overflow-auto rounded-xl border border-border">
                <Table aria-label="Import preview">
                  <TableHeader><TableRow>
                    <TableHead className="text-[10px]">Row</TableHead><TableHead className="text-[10px]">Employee</TableHead><TableHead className="text-[10px]">{config.typeLabel}</TableHead>
                    <TableHead className="text-[10px] text-right">{AMOUNT_HEADER}</TableHead><TableHead className="text-[10px]">Status</TableHead>
                  </TableRow></TableHeader>
                  <TableBody>
                    {shownRows.map(row => (
                      <TableRow key={row.row}>
                        <TableCell className="text-[10px]">{row.row}</TableCell>
                        <TableCell className="text-[10px]"><div className="font-medium">{row.record?.employeeName ?? (row.input.employeeName || "—")}</div><div className="text-muted-foreground">{row.input.employeeId || "No Employee ID"}</div></TableCell>
                        <TableCell className="text-[10px]">{row.input.type || "—"}</TableCell>
                        <TableCell className="text-[10px] text-right">{row.record ? formatKobo(row.record.amountKobo) : (row.input.amount || "—")}</TableCell>
                        <TableCell className="text-[10px]">
                          {row.errors.length ? (
                            <div className="text-destructive"><span className="font-semibold">Not imported</span><ul className="list-disc pl-4">{row.errors.map(error => <li key={error}>{error}</li>)}</ul></div>
                          ) : row.duplicate ? (
                            <span className="font-medium" style={{ color: C.tertiary400 }}>Possible duplicate: {row.duplicate === "existing" ? `matches an existing ${config.noun.toLowerCase()} record` : "repeats an earlier row in this file"}{includeDuplicates ? " (will be imported)" : " (skipped)"}</span>
                          ) : <span><span className="font-semibold text-[color:var(--c-success,#28C76F)]">Ready</span>{row.notes.length > 0 && <span className="block text-muted-foreground">Note: {row.notes.join(", ")}</span>}</span>}
                        </TableCell>
                      </TableRow>
                    ))}
                    {shownRows.length === 0 && <TableRow><TableCell colSpan={5} className="h-20 text-center text-xs text-muted-foreground">No rows with issues.</TableCell></TableRow>}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {step === "done" && result && (
            <div className="grid gap-3">
              <Alert><CheckCircle2 /><AlertDescription className="text-xs">{plural(result.imported)} imported from {file?.name}.</AlertDescription></Alert>
              {result.skipped.length > 0 && (
                <div className="rounded-xl border border-border p-3 text-xs">
                  <div className="font-semibold">{result.skipped.length} {result.skipped.length === 1 ? "row was" : "rows were"} not imported</div>
                  <ul className="mt-2 max-h-48 list-disc overflow-y-auto pl-4 text-[11px]">
                    {result.skipped.map(row => <li key={row.row}>Row {row.row}: {row.errors.length ? row.errors.join(" ") : "Possible duplicate, skipped."}</li>)}
                  </ul>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            {step === "preview" && <Button type="button" variant="ghost" onClick={() => { setStep("select"); setRows([]); setNotes([]); setFile(null); }}><X /> Choose Another File</Button>}
            <Button type="button" variant="outline" disabled={step === "reading"} onClick={() => onOpenChange(false)}>{step === "done" ? "Close" : "Cancel"}</Button>
            {step === "preview" && <Button type="button" disabled={!importable.length} onClick={() => setConfirming(true)}><Upload /> Import {importable.length} {importable.length === 1 ? "Record" : "Records"}</Button>}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent className="font-['Poppins']">
          <AlertDialogHeader>
            <AlertDialogTitle>Import {config.nounPlural}?</AlertDialogTitle>
            <AlertDialogDescription>
              You are about to import {plural(importable.length)} for {new Set(importable.map(row => row.record!.employeeId)).size} {new Set(importable.map(row => row.record!.employeeId)).size === 1 ? "employee" : "employees"}, totalling {formatKobo(importable.reduce((total, row) => total + BigInt(row.record!.amountKobo), 0n))}.
              {rows.length - importable.length > 0 ? ` ${rows.length - importable.length} ${rows.length - importable.length === 1 ? "row" : "rows"} will not be imported.` : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={runImport}>Import</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

// ─── Record views ───────────────────────────────────────────────────────────────────────────

function RecordDetailDialog({ config, record, onOpenChange, onEdit, onDelete }: { config: ModuleConfig; record: CompensationRecord | null; onOpenChange: (open: boolean) => void; onEdit: () => void; onDelete: () => void }) {
  return (
    <Dialog open={Boolean(record)} onOpenChange={onOpenChange}>
      <DialogContent className={`font-['Poppins'] sm:max-w-md ${OVERLAY_HOVER_SCOPE}`}>
        <DialogHeader>
          <DialogTitle className="text-base">{config.noun} Details</DialogTitle>
          <DialogDescription className="text-xs">{record?.employeeName}</DialogDescription>
        </DialogHeader>
        {record && (
          <div className="grid gap-3 rounded-xl border border-border p-4 text-xs">
            <DetailRow label="Employee" value={record.employeeName} />
            <DetailRow label="Department" value={record.department || "No Department"} />
            <DetailRow label={config.typeLabel} value={record.type || "Not recorded"} />
            {record.historicalCount && <DetailRow label="Recorded As" value={`A total for ${record.historicalCount} ${record.historicalCount === 1 ? "item" : "items"}. The individual items were not recorded.`} />}
            <DetailRow label={AMOUNT_HEADER} value={<span className="font-semibold">{formatKobo(record.amountKobo)}</span>} />
            {config.fields.map(field => <DetailRow key={field.key} label={field.label} value={field.kind === "date" ? formatDate(record[field.key]) : (record[field.key] || "—")} />)}
            <DetailRow label="Added By" value={record.source === "Spreadsheet" && !record.historicalCount ? `Spreadsheet upload${record.fileName ? ` (${record.fileName})` : ""}` : sourceText(record)} />
            {record.createdAt && <DetailRow label="Added On" value={formatDate(record.createdAt)} />}
            {record.updatedAt && <DetailRow label="Last Updated" value={formatDate(record.updatedAt)} />}
            <div className="grid gap-1 border-t border-border pt-3">
              <span className="text-muted-foreground">{REASON_HEADER}</span>
              <span className={record.reason ? "font-medium whitespace-pre-wrap break-words" : "italic text-muted-foreground"}>{record.reason || "No reason recorded."}</span>
            </div>
          </div>
        )}
        <DialogFooter>
          <Button type="button" variant="ghost" className="text-destructive" onClick={onDelete}><Trash2 /> Delete</Button>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
          <Button type="button" onClick={onEdit}><Edit3 /> Edit</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function RecordMenu({ config, record, onView, onEdit, onDelete }: { config: ModuleConfig; record: CompensationRecord; onView: () => void; onEdit: () => void; onDelete: () => void }) {
  const label = `${config.noun} of ${formatKobo(record.amountKobo)}`;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button type="button" variant="soft" size="icon" className="size-7" aria-label={`Actions for ${label}`}><MoreHorizontal /></Button></DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44 font-['Poppins']">
        <DropdownMenuItem onSelect={onView}><Eye /> View {config.noun}</DropdownMenuItem>
        <DropdownMenuItem onSelect={onEdit}><Edit3 /> Edit {config.noun}</DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onSelect={onDelete}><Trash2 /> Delete {config.noun}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function EmployeeRecordsDialog({ config, total, onOpenChange, onAdd, onView, onEdit, onDelete, onViewProfile }: {
  config: ModuleConfig; total: EmployeeTotal | null; onOpenChange: (open: boolean) => void; onAdd: () => void;
  onView: (record: CompensationRecord) => void; onEdit: (record: CompensationRecord) => void; onDelete: (record: CompensationRecord) => void; onViewProfile?: () => void;
}) {
  const dateField = config.fields.find(field => field.kind === "date" || field.kind === "year");
  return (
    <Dialog open={Boolean(total)} onOpenChange={onOpenChange}>
      <DialogContent className={`font-['Poppins'] sm:max-w-3xl ${OVERLAY_HOVER_SCOPE}`}>
        <DialogHeader>
          <DialogTitle className="text-base">{config.nounPlural}: {total?.employeeName}</DialogTitle>
          <DialogDescription className="text-xs">{total?.department || "No Department"} · {config.countLabel}: {total?.count ?? 0} · {config.amountLabel}: {formatKobo(total?.totalKobo ?? 0)}</DialogDescription>
        </DialogHeader>
        <div className="max-h-[55vh] overflow-auto rounded-xl border border-border">
          <Table aria-label={`${config.nounPlural} for ${total?.employeeName ?? "employee"}`}>
            <TableHeader><TableRow>
              <TableHead className="text-[10px]">{config.typeLabel}</TableHead>
              <TableHead className="text-[10px] text-right">{AMOUNT_HEADER}</TableHead>
              {dateField && <TableHead className="text-[10px]">{dateField.label}</TableHead>}
              <TableHead className="text-[10px]">Added By</TableHead>
              <TableHead className="text-[10px] text-right">Action</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {total?.records.map(record => (
                <TableRow key={record.id}>
                  <TableCell className="text-[11px] font-medium">{recordTypeText(record)}</TableCell>
                  <TableCell className="text-[11px] text-right font-semibold">{formatKobo(record.amountKobo)}</TableCell>
                  {dateField && <TableCell className="text-[10px]">{dateField.kind === "date" ? formatDate(record[dateField.key]) : (record[dateField.key] || "—")}</TableCell>}
                  <TableCell className="text-[10px]">{sourceText(record)}</TableCell>
                  <TableCell className="text-right"><RecordMenu config={config} record={record} onView={() => onView(record)} onEdit={() => onEdit(record)} onDelete={() => onDelete(record)} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <DialogFooter>
          {onViewProfile && <Button type="button" variant="ghost" onClick={onViewProfile}>View Profile</Button>}
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
          <Button type="button" onClick={onAdd}><Plus /> Add {config.noun}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── The module page ────────────────────────────────────────────────────────────────────────

export function CompensationModulePage({ kind, onBack, onViewEmployee, openUploadOnMount = false, onInitialUploadHandled, viewMode = "desktop", navigationControl, horizontalNavigation }: {
  kind: CompensationKind;
  onBack: () => void;
  onViewEmployee?: (employee: EmployeeProfileReference) => void;
  openUploadOnMount?: boolean;
  onInitialUploadHandled?: () => void;
  viewMode?: ViewMode;
  navigationControl?: ReactNode;
  horizontalNavigation?: ReactNode;
}) {
  const config = COMPENSATION_MODULES[kind];
  const records = useCompensationRecords(kind);
  const employees = useEmployees();
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("all");
  const [presentation, setPresentation] = useState<"grid" | "list">(() => sessionStorage.getItem(config.viewStorageKey) === "list" ? "list" : "grid");
  const [page, setPage] = useState(1);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [formState, setFormState] = useState<{ record: CompensationRecord | null; employeeId?: number } | null>(null);
  const [viewingEmployee, setViewingEmployee] = useState<number | null>(null);
  const [viewingRecordId, setViewingRecordId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<CompensationRecord | null>(null);
  const isMobile = viewMode === "mobile";
  const pageSize = 6;

  // Names and departments follow the current employee record.
  const totals = useMemo(() => {
    const byId = new Map(employees.map(employee => [employee.id, employee]));
    return totalsByEmployee(records).map(total => {
      const employee = byId.get(total.employeeId);
      return employee ? { ...total, employeeName: fullName(employee), department: employee.department } : total;
    }).sort((a, b) => a.employeeName.localeCompare(b.employeeName));
  }, [records, employees]);
  const departments = useMemo(() => [...new Set(totals.map(total => total.department).filter(Boolean))].sort(), [totals]);
  const filtered = useMemo(() => {
    const query = normalise(search);
    return totals.filter(total => (department === "all" || total.department === department)
      && (!query || normalise(`${total.employeeName} ${total.department} ${total.records.map(record => `${record.type} ${record.reason ?? ""}`).join(" ")}`).includes(query)));
  }, [totals, search, department]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageTotals = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const overviewItems = totals.map(total => ({ id: String(total.employeeId), name: total.employeeName, value: total.count }));
  const viewingTotal = viewingEmployee === null ? null : totals.find(total => total.employeeId === viewingEmployee) ?? null;
  const viewingRecord = viewingRecordId ? records.find(record => record.id === viewingRecordId) ?? null : null;
  const grandTotal = totals.reduce((sum, total) => sum + BigInt(total.totalKobo), 0n);

  useEffect(() => { setPage(1); }, [search, department]);
  useEffect(() => { if (page > totalPages) setPage(totalPages); }, [page, totalPages]);
  useEffect(() => {
    if (openUploadOnMount) { setUploadOpen(true); onInitialUploadHandled?.(); }
  }, [openUploadOnMount, onInitialUploadHandled]);
  // Close the employee's list once their last record is deleted.
  useEffect(() => { if (viewingEmployee !== null && !viewingTotal) setViewingEmployee(null); }, [viewingEmployee, viewingTotal]);

  const changeView = (view: "grid" | "list") => { setPresentation(view); sessionStorage.setItem(config.viewStorageKey, view); };
  const save = (values: NonNullable<EntryResult["record"]>) => {
    if (formState?.record) {
      // A field left blank is omitted from the values; send it as cleared so the saved value is removed.
      const cleared = Object.fromEntries(config.fields.map(field => [field.key, undefined]));
      updateCompensationRecord(kind, formState.record.id, { ...cleared, ...values });
      toast.success(`${config.noun} record updated.`);
    } else {
      addCompensationRecords(kind, [{ ...values, source: "Manual" }]);
      toast.success(`${config.noun} record added for ${values.employeeName}.`);
    }
    setFormState(null);
  };
  const openProfile = (total: EmployeeTotal) => onViewEmployee?.({ name: total.employeeName, department: total.department });
  const rowActions = (total: EmployeeTotal) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button type="button" variant="soft" size="icon" className="size-7" aria-label={`Actions for ${total.employeeName}`}><MoreHorizontal /></Button></DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 font-['Poppins']">
        <DropdownMenuItem onSelect={() => setViewingEmployee(total.employeeId)}><Eye /> View {config.nounPlural}</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => setFormState({ record: null, employeeId: total.employeeId })}><Plus /> Add {config.noun}</DropdownMenuItem>
        {onViewEmployee && <DropdownMenuItem onSelect={() => openProfile(total)}><Eye /> View Profile</DropdownMenuItem>}
      </DropdownMenuContent>
    </DropdownMenu>
  );
  const emptyText = totals.length === 0 ? `No ${config.nounPlural.toLowerCase()} have been recorded yet. Add one or upload a spreadsheet.` : `No ${config.nounPlural.toLowerCase()} match your search.`;

  return (
    <div className="h-full min-h-0 flex flex-col font-['Poppins']" style={{ background: C.bg }}>
      <div className={`flex-shrink-0 ${isMobile ? "px-3" : "px-6"} py-2`} style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5">
            <BackButton showLabel className="mr-1" />
            <Button type="button" variant="ghost" size="sm" className="h-7 px-1.5 text-[10px]" onClick={onBack}>Employee</Button>
            <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            <span className="text-[12px] font-bold" style={{ color: C.tertiary400 }}>{config.title}</span>
          </div>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>

      <div className={`flex-1 min-h-0 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`}>
        <div className={`flex ${isMobile ? "flex-col" : "items-start justify-between"} gap-4 mb-4`}>
          <div>
            <div className="text-[18px] font-bold" style={{ color: C.tertiary400 }}>{config.title}</div>
            <p className="text-[11px] mt-1" style={{ color: C.tertiary400 }}>{config.description}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" onClick={() => setFormState({ record: null })}><Plus /> Add {config.noun}</Button>
            <Button type="button" size="sm" onClick={() => setUploadOpen(true)}><Upload /> {config.uploadLabel}</Button>
          </div>
        </div>

        <StructureOverviewOverall items={overviewItems} itemLabel="Employees" valueLabel={`${config.noun} Records`} assignedLabel={`Employees (With ${config.nounPlural})`} unassignedLabel={`Employees (No ${config.noun})`} viewMode={viewMode} />

        <StructureRecentSection
          title={`Employee ${config.nounPlural}`}
          description={`${totals.length} ${totals.length === 1 ? "employee" : "employees"} · ${records.length} ${records.length === 1 ? "record" : "records"} · ${formatKobo(grandTotal)} in total`}
          viewMode={viewMode}
          controls={(
            <div className={`flex ${isMobile ? "w-full flex-col" : "items-center"} gap-2`}>
              <div className={`relative ${isMobile ? "w-full" : "w-56"}`}>
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 pointer-events-none" style={{ color: C.tertiary400 }} />
                <Input value={search} onChange={event => setSearch(event.target.value)} placeholder={`Search ${config.nounPlural.toLowerCase()}`} className="h-8 pl-9 text-xs" aria-label={`Search ${config.nounPlural.toLowerCase()}`} />
              </div>
              <Select value={department} onValueChange={setDepartment}>
                <SelectTrigger size="sm" className={`${isMobile ? "w-full" : "w-44"} text-xs`} aria-label="Filter by department"><SelectValue /></SelectTrigger>
                <SelectContent className="font-['Poppins']"><SelectItem value="all">All Departments</SelectItem>{departments.map(item => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
              </Select>
              <div className="flex items-center gap-1 rounded-lg border border-border p-1" role="group" aria-label={`${config.noun} record view`}>
                <Button type="button" size="icon" variant={presentation === "grid" ? "soft" : "ghost"} className="size-7" onClick={() => changeView("grid")} aria-label="Grid View" aria-pressed={presentation === "grid"}><Grid2X2 /></Button>
                <Button type="button" size="icon" variant={presentation === "list" ? "soft" : "ghost"} className="size-7" onClick={() => changeView("list")} aria-label="List View" aria-pressed={presentation === "list"}><List /></Button>
              </div>
            </div>
          )}
        >
          {presentation === "grid" ? (
            <StructureRecentGrid viewMode={viewMode}>
              {pageTotals.map(total => (
                <StructureRecentCard key={total.employeeId} name={total.employeeName}
                  summary={`${total.count} ${total.count === 1 ? config.noun.toLowerCase() : config.nounPlural.toLowerCase()}`}
                  metadata={`${total.department || "No Department"} · ${formatKobo(total.totalKobo)}`}
                  actions={rowActions(total)} onOpen={() => setViewingEmployee(total.employeeId)} />
              ))}
              {pageTotals.length === 0 && <div className="col-span-full py-12 text-center text-xs text-muted-foreground">{emptyText}</div>}
            </StructureRecentGrid>
          ) : (
            <div className="overflow-x-auto">
              <Table className="min-w-[760px]" aria-label={`${config.title} by employee`}>
                <TableHeader><TableRow>
                  <TableHead className="w-12 px-4 text-[10px]">#</TableHead>
                  <TableHead className="text-[10px]">Employee Name</TableHead>
                  <TableHead className="text-[10px]">Department</TableHead>
                  <TableHead className="text-[10px] text-center">{config.countLabel}</TableHead>
                  <TableHead className="text-[10px] text-right">{config.amountLabel}</TableHead>
                  <TableHead className="px-4 text-[10px] text-right">Action</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {pageTotals.map((total, index) => (
                    <TableRow key={total.employeeId}>
                      <TableCell className="px-4 text-[10px]">{(safePage - 1) * pageSize + index + 1}</TableCell>
                      <TableCell>
                        <div role="link" tabIndex={0} onClick={() => openProfile(total)} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openProfile(total); } }} className="flex cursor-pointer items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                          <EmployeeAvatar name={total.employeeName} className="size-8" />
                          <span className="text-[11px] font-semibold">{total.employeeName}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-[10px]">{total.department || "No Department"}</TableCell>
                      <TableCell className="text-[10px] text-center">{total.count}</TableCell>
                      <TableCell className="text-[10px] text-right">{formatKobo(total.totalKobo)}</TableCell>
                      <TableCell className="px-4 text-right">{rowActions(total)}</TableCell>
                    </TableRow>
                  ))}
                  {pageTotals.length === 0 && <TableRow><TableCell colSpan={6} className="h-32 text-center text-xs text-muted-foreground">{emptyText}</TableCell></TableRow>}
                </TableBody>
              </Table>
            </div>
          )}

          <div className={`-mx-4 -mb-4 mt-4 flex ${isMobile ? "flex-col" : "items-center justify-between"} gap-3 border-t border-border px-4 py-3`}>
            <span className="text-[9px]" style={{ color: C.tertiary400 }}>{pageSize} employees per page</span>
            <div className="flex items-center gap-1">
              <Button type="button" variant="soft" size="sm" disabled={safePage <= 1} onClick={() => setPage(value => Math.max(1, value - 1))}><ChevronLeft /> Previous</Button>
              <span className="text-[10px] font-semibold px-1">{safePage} of {totalPages}</span>
              <Button type="button" variant="soft" size="sm" disabled={safePage >= totalPages} onClick={() => setPage(value => Math.min(totalPages, value + 1))}>Next <ChevronRight /></Button>
            </div>
          </div>
        </StructureRecentSection>
        <StructureOverviewStrength items={overviewItems} title={`${config.noun} Distribution`} description={`${config.noun} records by employee.`} valueLabel={`${config.noun} Records`} viewMode={viewMode} />
      </div>

      <UploadDialog kind={kind} config={config} open={uploadOpen} onOpenChange={setUploadOpen} />
      <EmployeeRecordsDialog config={config} total={viewingTotal} onOpenChange={open => { if (!open) setViewingEmployee(null); }}
        onAdd={() => viewingTotal && setFormState({ record: null, employeeId: viewingTotal.employeeId })}
        onView={record => setViewingRecordId(record.id)} onEdit={record => setFormState({ record })} onDelete={setDeleting}
        onViewProfile={onViewEmployee && viewingTotal ? () => openProfile(viewingTotal) : undefined} />
      <RecordDetailDialog config={config} record={viewingRecord} onOpenChange={open => { if (!open) setViewingRecordId(null); }}
        onEdit={() => { if (viewingRecord) { setFormState({ record: viewingRecord }); setViewingRecordId(null); } }}
        onDelete={() => { if (viewingRecord) { setDeleting(viewingRecord); setViewingRecordId(null); } }} />
      <RecordFormDialog config={config} open={Boolean(formState)} record={formState?.record ?? null} presetEmployeeId={formState?.employeeId}
        onOpenChange={open => { if (!open) setFormState(null); }} onSave={save} />
      <AlertDialog open={Boolean(deleting)} onOpenChange={open => { if (!open) setDeleting(null); }}>
        <AlertDialogContent className="font-['Poppins']">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {config.noun}?</AlertDialogTitle>
            <AlertDialogDescription>
              Delete the {deleting?.type ? `${deleting.type} ` : ""}{config.noun.toLowerCase()} of {deleting ? formatKobo(deleting.amountKobo) : ""} for {deleting?.employeeName}? The employee's {config.countLabel.toLowerCase()} and {config.amountLabel.toLowerCase()} will be updated. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => { if (deleting) { deleteCompensationRecord(kind, deleting.id); toast.success(`${config.noun} record deleted.`); } setDeleting(null); }}>Delete {config.noun}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/**
 * The employee's records from the Bonuses, Deductions, Benefits or Tax Relief module, shown on
 * the employee profile below the existing payment records (which keep their own statuses).
 */
export function ProfileCompensationRecords({ kind, employeeId }: { kind: CompensationKind; employeeId: number }) {
  const config = COMPENSATION_MODULES[kind];
  const records = useCompensationRecords(kind).filter(record => record.employeeId === employeeId);
  if (!records.length) return null;
  const total = records.reduce((sum, record) => sum + BigInt(record.amountKobo), 0n);
  const dateField = config.fields.find(field => field.kind === "date" || field.kind === "year");
  return (
    <div className="mt-3 rounded-xl border border-border" aria-label={`${config.title} module records`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2">
        <span className="text-[10px] font-semibold" style={{ color: C.tertiary400 }}>{config.title} records</span>
        <span className="text-[10px]" style={{ color: C.tertiary300 }}>{config.countLabel}: {records.length} · {config.amountLabel}: {formatKobo(total)}</span>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader><TableRow>
            <TableHead className="text-[9px]">{config.typeLabel}</TableHead>
            <TableHead className="text-[9px] text-right">{AMOUNT_HEADER}</TableHead>
            {dateField && <TableHead className="text-[9px]">{dateField.label}</TableHead>}
            <TableHead className="text-[9px]">{REASON_HEADER}</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {records.map(record => (
              <TableRow key={record.id}>
                <TableCell className="text-[10px]">{recordTypeText(record)}</TableCell>
                <TableCell className="text-[10px] text-right font-semibold">{formatKobo(record.amountKobo)}</TableCell>
                {dateField && <TableCell className="text-[10px]">{dateField.kind === "date" ? formatDate(record[dateField.key]) : (record[dateField.key] || "—")}</TableCell>}
                <TableCell className="max-w-[240px] truncate text-[10px]" title={record.reason}>{record.reason || "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
