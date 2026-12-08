// Bonuses, Deductions, Benefits and Tax Relief: one employee-level list per module, backed by
// individual records. Manual entry and spreadsheet import use the same fields and validation
// and save to the same store (compensationStore.ts).
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import {
  AlertTriangle, ArrowLeft, Check, CheckCircle2, ChevronLeft, ChevronRight, Download, Edit3, Eye, FileSpreadsheet, FileText, Filter, Grid2X2, List, Loader2,
  MoreHorizontal, MoreVertical, Paperclip, Plus, Search, Trash2, Upload, X, XCircle,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router";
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
  addCompensationRecords, deleteCompensationRecord, duplicateKey, evidenceDataUrl, findImportedFile, recordImportedFile, recordItemCount, storeEvidence, totalsByEmployee, updateCompensationRecord, useCompensationRecords,
  type CompensationKind, type CompensationRecord, type EmployeeTotal, type EvidenceFile,
} from "./compensationStore";
import { useEmployees } from "./employeeStore";
import type { EmployeeProfileReference } from "./employeeProfileNavigation";
import { downloadXlsxTemplate } from "./employeeTemplate";
import { toast } from "./lib/toast";
import { formatKobo, koboToInput, parseKobo } from "./money";
import { fileFingerprint, parseSheetDate, readSpreadsheet } from "./spreadsheetReader";
import { KpiCardLabel, StructureOverviewOverall, StructureOverviewStrength, StructureRecentCard, StructureRecentGrid, StructureRecentSection } from "./StructureOverviewSections";
import { C, KPI_CARD_RADIUS, type ViewMode } from "./tokens";
import { useScreenViewMode } from "./attendance-concept/ui/kit";
import { FORMER_EMPLOYEES, fullName, type Employee } from "./workforce";
import { TAX_RELIEF_TYPES } from "./employeeProfileData";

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

// ─── Field help, following the Add Department form ──────────────────────────────────────────

type FieldHelp = { type: string; amount: string } & Partial<Record<FieldKey, string>>;
const FIELD_HELP: Record<CompensationKind, FieldHelp> = {
  bonuses: { type: "A short name for this bonus, such as its kind.", amount: "The bonus amount in naira, up to two decimal places.", startDate: "The date this bonus takes effect." },
  deductions: { type: "A short name for what is being deducted.", amount: "The amount deducted, in naira, up to two decimal places.", startDate: "When this deduction starts.", endDate: "When this deduction ends. It can’t be before the Start Date." },
  "tax-relief": { type: "Pick the kind of relief. NHIA and NHIS are health insurance schemes. NHF is the National Housing Fund.", amount: "The relief amount in naira, up to two decimal places.", taxYear: "The four-digit tax year this relief applies to, e.g. 2026.", reference: "Any reference for this relief, such as a policy or certificate number." },
  benefits: { type: "A short name for the kind of benefit.", amount: "The benefit amount in naira, up to two decimal places.", provider: "Who provides this benefit, if there is a provider.", startDate: "When this benefit starts.", endDate: "When this benefit ends. It can’t be before the Start Date." },
};

/** Tax Relief evidence uses the same document types as other NotchHR supporting documents (Transfers). */
const EVIDENCE_ACCEPT = ".pdf,.doc,.docx";
const EVIDENCE_PATTERN = /\.(pdf|doc|docx)$/i;
const formatFileSize = (bytes: number) => bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

function downloadEvidence(evidence: EvidenceFile) {
  const url = evidenceDataUrl(evidence.id);
  if (!url) { toast.error(`${evidence.name} is no longer available in this browser session.`); return; }
  const link = document.createElement("a");
  link.href = url;
  link.download = evidence.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function FieldNote({ id, children }: { id?: string; children: ReactNode }) {
  return <p id={id} className="text-[9px]" style={{ color: C.tertiary400 }}>{children}</p>;
}

function PageTopBar({ crumbs, current, onBack, backLabel, viewMode, navigationControl, horizontalNavigation }: {
  crumbs: Array<{ label: string; onClick: () => void }>; current: string; onBack: () => void; backLabel: string;
  viewMode: ViewMode; navigationControl?: ReactNode; horizontalNavigation?: ReactNode;
}) {
  return (
    <div className={`flex-shrink-0 ${viewMode === "mobile" ? "px-3" : "px-6"} py-2`} style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}>
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <nav className="flex min-w-0 flex-wrap items-center gap-1.5" aria-label="Breadcrumb">
          <Button type="button" variant="soft" size="sm" className="mr-1 rounded-full px-3 text-[11px]" onClick={onBack} aria-label={backLabel}><ArrowLeft /> Back</Button>
          {crumbs.map(crumb => (
            <span key={crumb.label} className="flex items-center gap-1.5">
              <Button type="button" variant="ghost" size="sm" className="h-7 px-1.5 text-[10px]" onClick={crumb.onClick}>{crumb.label}</Button>
              <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            </span>
          ))}
          <span className="text-[12px] font-bold" style={{ color: C.tertiary400 }} aria-current="page">{current}</span>
        </nav>
        {navigationControl}
      </div>
      {horizontalNavigation}
    </div>
  );
}

// ─── Add / edit one record (full page) ──────────────────────────────────────────────────────

function CompensationRecordFormPage({ kind, record, presetEmployeeId, onCancel, onSaved, onModuleHome, onEmployeeHome, viewMode: previewMode, navigationControl, horizontalNavigation }: {
  kind: CompensationKind;
  record: CompensationRecord | null;
  presetEmployeeId?: number;
  onCancel: () => void;
  onSaved: (employeeId: number) => void;
  onModuleHome: () => void;
  onEmployeeHome: () => void;
  viewMode: ViewMode;
  navigationControl?: ReactNode;
  horizontalNavigation?: ReactNode;
}) {
  const config = COMPENSATION_MODULES[kind];
  const help = FIELD_HELP[kind];
  const viewMode = useScreenViewMode(previewMode);
  const isMobile = viewMode === "mobile";
  const employees = useEmployees();
  const options = useMemo(() => [...employees].sort((a, b) => fullName(a).localeCompare(fullName(b))), [employees]);
  const [values, setValues] = useState<EntryInput>(() => record
    ? { employeeId: String(record.employeeId), type: record.type, amount: koboToInput(record.amountKobo), reason: record.reason ?? "", startDate: record.startDate ?? "", endDate: record.endDate ?? "", taxYear: record.taxYear ?? "", reference: record.reference ?? "", provider: record.provider ?? "" }
    : { employeeId: presetEmployeeId ? String(presetEmployeeId) : "", type: "", amount: "", reason: "" });
  const [taxable, setTaxable] = useState<"" | "yes" | "no">(record?.taxable === undefined ? "" : record.taxable ? "yes" : "no");
  const [debitGlCode, setDebitGlCode] = useState(record?.debitGlCode ?? "");
  const [evidence, setEvidence] = useState<EvidenceFile | undefined>(record?.evidence);
  const [newEvidence, setNewEvidence] = useState<File | null>(null);
  const [evidenceError, setEvidenceError] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const selectedEmployee = employees.find(employee => String(employee.id) === values.employeeId);
  const selectedNotes = selectedEmployee ? employeeNotes(selectedEmployee) : [];
  const noun = config.noun.toLowerCase();
  const isTaxRelief = kind === "tax-relief";
  const set = (key: keyof EntryInput, value: string) => { setValues(current => ({ ...current, [key]: value })); setErrors([]); };
  const title = record ? `Edit ${config.noun}` : `Add ${config.noun}`;

  const pickEvidence = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = "";
    if (!file) return;
    if (!EVIDENCE_PATTERN.test(file.name)) { setEvidenceError("Select a PDF, DOC, or DOCX document."); return; }
    setNewEvidence(file);
    setEvidenceError("");
    setErrors([]);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const result = validateEntry(config, { ...values, employeeId: selectedEmployee?.staffId ?? values.employeeId }, employees);
    if (!values.employeeId) result.errors.splice(0, 1, "Select an employee.");
    // Supporting evidence is needed for every new tax relief. Earlier records without it can still be edited.
    if (isTaxRelief && !record && !newEvidence) result.errors.push("Evidence is required. Attach the supporting document.");
    if (result.errors.length || !result.record) { setErrors(result.errors); return; }
    setSaving(true);
    try {
      const stored = newEvidence ? await storeEvidence(newEvidence) : evidence;
      const extras: Partial<CompensationRecord> = {
        ...(kind === "bonuses" ? { taxable: taxable === "" ? undefined : taxable === "yes", debitGlCode: debitGlCode.trim().slice(0, 60) || undefined } : {}),
        ...(isTaxRelief ? { evidence: stored } : {}),
      };
      if (record) {
        // A field left blank is omitted from the values; send it as cleared so the saved value is removed.
        const cleared = Object.fromEntries(config.fields.map(field => [field.key, undefined]));
        updateCompensationRecord(kind, record.id, { ...cleared, reason: undefined, ...result.record, ...extras });
        toast.success(`${config.noun} record updated.`);
      } else {
        addCompensationRecords(kind, [{ ...result.record, ...extras, source: "Manual" }]);
        toast.success(`${config.noun} record added for ${result.record.employeeName}.`);
      }
      onSaved(result.record.employeeId);
    } catch {
      setErrors(["The evidence file could not be read. Try attaching it again."]);
      setSaving(false);
    }
  };

  const columns = isMobile ? "grid-cols-1" : viewMode === "tablet" ? "grid-cols-2" : "grid-cols-3";
  const shownEvidence = newEvidence ? { name: newEvidence.name, size: newEvidence.size } : evidence;
  return (
    <div className="h-full min-h-0 flex flex-col font-['Poppins']" style={{ background: C.bg }}>
      <PageTopBar
        crumbs={[{ label: "Employee", onClick: onEmployeeHome }, { label: config.title, onClick: onModuleHome }]}
        current={record ? `Edit ${config.noun}` : `New ${config.noun}`} onBack={onCancel} backLabel="Go back without saving"
        viewMode={viewMode} navigationControl={navigationControl} horizontalNavigation={horizontalNavigation} />
      <form onSubmit={submit} className={`flex-1 min-h-0 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`} noValidate aria-label={title}>
        <div className="mb-4">
          <h1 className="text-[18px] font-bold leading-tight" style={{ color: C.tertiary400 }}>{title}</h1>
          <p className="text-[11px] mt-1" style={{ color: C.tertiary400 }}>
            {record ? `Update this ${noun} record. The employee’s ${config.countLabel.toLowerCase()} and ${config.amountLabel.toLowerCase()} update from their records.` : `Record one ${noun} for an employee. To add many at once, use ${config.uploadLabel}.`}
          </p>
        </div>

        <section className="rounded-2xl border border-border p-4 mb-4" style={{ background: C.white }}>
          <div className="text-[13px] font-bold mb-4" style={{ color: C.tertiary400 }}>{config.noun} Information</div>
          {record?.historicalCount && <p className="mb-4 rounded-lg border border-border p-2 text-[10px]" style={{ color: C.tertiary400 }}>This record is one total for {record.historicalCount} older {record.historicalCount === 1 ? "item" : "items"}. Editing it changes the amount, not the number of items.</p>}
          <div className={`grid gap-4 [&>*]:min-w-0 ${columns}`}>
            <div className="grid gap-2 content-start">
              <Label htmlFor="record-employee" className="text-[10px]">Employee <span className="text-destructive">*</span></Label>
              <EmployeePicker employees={options} value={values.employeeId} onChange={id => set("employeeId", id)} invalid={errors.some(error => /employee/i.test(error))} />
              <FieldNote>{selectedNotes.length > 0 && selectedEmployee ? `Note: ${fullName(selectedEmployee)} is recorded as: ${selectedNotes.join(", ")}.` : `The employee this ${noun} belongs to, chosen from current employee records.`}</FieldNote>
            </div>
            <div className="grid gap-2 content-start">
              <Label htmlFor="record-department" className="text-[10px]">Department</Label>
              <Input id="record-department" value={selectedEmployee ? (selectedEmployee.department || "No Department") : ""} placeholder="Select an employee first" readOnly aria-readonly="true" />
              <FieldNote>Filled in from the selected employee’s record, so it always matches their profile.</FieldNote>
            </div>
            <div className="grid gap-2 content-start">
              <Label htmlFor="record-type" className="text-[10px]">{config.typeLabel}</Label>
              {kind === "tax-relief" ? (
                // Relief types come from the Employee Profile (Salary and Benefits → Tax Relief).
                // A record saved earlier with another type keeps it as an option, so nothing is lost on edit.
                <Select value={values.type || undefined} onValueChange={value => set("type", value)}>
                  <SelectTrigger id="record-type" className="w-full" aria-label={config.typeLabel}><SelectValue placeholder="Choose a relief type" /></SelectTrigger>
                  <SelectContent>
                    {TAX_RELIEF_TYPES.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                    {values.type && !(TAX_RELIEF_TYPES as readonly string[]).includes(values.type) && <SelectItem value={values.type}>{values.type} (saved earlier)</SelectItem>}
                  </SelectContent>
                </Select>
              ) : (
                <Input id="record-type" value={values.type} maxLength={120} placeholder={`Type ${config.typeLabel.toLowerCase()}`} onChange={event => set("type", event.target.value)} />
              )}
              <FieldNote>{help.type}</FieldNote>
            </div>
            <div className="grid gap-2 content-start">
              <Label htmlFor="record-amount" className="text-[10px]">{AMOUNT_HEADER} (₦) <span className="text-destructive">*</span></Label>
              <Input id="record-amount" inputMode="decimal" placeholder="e.g. 150,000.00" value={values.amount} onChange={event => set("amount", event.target.value)} aria-invalid={errors.some(error => error.startsWith(AMOUNT_HEADER))} />
              <FieldNote>{help.amount}</FieldNote>
            </div>
            {config.fields.map(field => (
              <div key={field.key} className="grid gap-2 content-start">
                <Label htmlFor={`record-${field.key}`} className="text-[10px]">{field.label}</Label>
                <Input id={`record-${field.key}`} type={field.kind === "date" ? "date" : "text"} inputMode={field.kind === "year" ? "numeric" : undefined} maxLength={field.kind === "year" ? 4 : 120}
                  placeholder={field.kind === "year" ? "e.g. 2026" : field.kind === "text" ? `Type ${field.label.toLowerCase()}` : undefined} value={values[field.key] ?? ""} onChange={event => set(field.key, event.target.value)} />
                {help[field.key] && <FieldNote>{help[field.key]}</FieldNote>}
              </div>
            ))}
            {kind === "bonuses" && (
              <>
                <div className="grid gap-2 content-start">
                  <Label htmlFor="record-taxable" className="text-[10px]">Taxable</Label>
                  <Select value={taxable || "unset"} onValueChange={value => setTaxable(value === "unset" ? "" : value as "yes" | "no")}>
                    <SelectTrigger id="record-taxable" className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent className="font-['Poppins']">
                      <SelectItem value="unset">Not recorded</SelectItem>
                      <SelectItem value="yes">Yes</SelectItem>
                      <SelectItem value="no">No</SelectItem>
                    </SelectContent>
                  </Select>
                  <FieldNote>Whether this bonus is taxable. Leave as Not recorded if you don’t know.</FieldNote>
                </div>
                <div className="grid gap-2 content-start">
                  <Label htmlFor="record-gl" className="text-[10px]">Debit GL Code</Label>
                  <Input id="record-gl" value={debitGlCode} maxLength={60} placeholder="Type debit GL code" onChange={event => setDebitGlCode(event.target.value)} />
                  <FieldNote>The general ledger code this bonus is charged to, if one is used.</FieldNote>
                </div>
              </>
            )}
          </div>

          <div className="grid gap-2 mt-4">
            <Label htmlFor="record-reason" className="text-[10px]">{REASON_HEADER}</Label>
            <Textarea id="record-reason" rows={3} maxLength={500} value={values.reason} placeholder={`Why this ${noun} is being recorded`} onChange={event => set("reason", event.target.value)} className="text-xs" />
            <FieldNote>Shown in the employee’s {config.nounPlural.toLowerCase()} table. Up to 500 characters.</FieldNote>
          </div>

          {isTaxRelief && (
            <div className="grid gap-2 mt-4">
              <Label className="text-[10px]">Evidence {!record && <span className="text-destructive">*</span>}</Label>
              <div className={`flex flex-wrap items-center gap-2 rounded-xl border border-dashed p-3 ${errors.some(error => error.startsWith("Evidence")) ? "border-destructive" : "border-border"}`}>
                <Input ref={fileRef} type="file" accept={EVIDENCE_ACCEPT} className="sr-only" onChange={pickEvidence} aria-label="Choose evidence document" />
                <FileText className="size-4 flex-shrink-0" style={{ color: C.purple }} aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate text-[10px]" style={{ color: C.tertiary400 }} data-testid="evidence-name">
                  {shownEvidence ? `${shownEvidence.name} · ${formatFileSize(shownEvidence.size)}${newEvidence && evidence ? " (replaces the current file when you save)" : ""}` : "No document attached"}
                </span>
                {evidence && !newEvidence && <Button type="button" variant="ghost" size="sm" onClick={() => downloadEvidence(evidence)}><Download /> Download</Button>}
                {newEvidence && <Button type="button" variant="ghost" size="sm" onClick={() => setNewEvidence(null)}><X /> Remove</Button>}
                <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}><Upload /> {shownEvidence ? "Replace File" : "Browse File"}</Button>
              </div>
              {evidenceError ? <p className="text-[10px] text-destructive" role="alert">{evidenceError}</p> : <FieldNote>The supporting document for this relief: PDF, DOC or DOCX.{record && !record.evidence ? " This record has no evidence yet; you can attach it now." : ""}</FieldNote>}
            </div>
          )}

          {errors.length > 0 && (
            <Alert variant="destructive" className="mt-4"><XCircle /><AlertDescription className="text-xs"><ul className="list-disc pl-4">{errors.map(error => <li key={error}>{error}</li>)}</ul></AlertDescription></Alert>
          )}
        </section>

        <div className={`rounded-2xl border border-border p-4 flex ${isMobile ? "flex-col-reverse" : "items-center justify-between"} gap-3`} style={{ background: C.white }}>
          <p className="text-[10px]" style={{ color: C.tertiary400 }}>Saving records the {noun} only; it does not approve or pay it. Stored in this browser session for the prototype.</p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? <Loader2 className="animate-spin" /> : <Check />} {record ? "Save Changes" : `Add ${config.noun}`}</Button>
          </div>
        </div>
      </form>
    </div>
  );
}

// ─── One employee's individual records (full page) ─────────────────────────────────────────

type RecordColumn = "createdAt" | "reason" | "amount" | "type" | "taxable" | "status" | "duration" | "debitGlCode" | "provider" | "taxYear" | "reference" | "evidence";
/** Bonus columns follow the Test environment; the others show the fields each module actually records. */
const RECORD_COLUMNS: Record<CompensationKind, RecordColumn[]> = {
  bonuses: ["createdAt", "reason", "amount", "type", "taxable", "status", "duration", "debitGlCode"],
  deductions: ["createdAt", "reason", "amount", "type", "duration"],
  "tax-relief": ["createdAt", "reason", "amount", "type", "taxYear", "reference", "evidence"],
  benefits: ["createdAt", "reason", "amount", "type", "provider", "duration"],
};
const COLUMN_LABEL: Record<RecordColumn, string> = {
  createdAt: "Created At", reason: "Reason", amount: "Amount", type: "Type", taxable: "Taxable", status: "Status", duration: "Duration",
  debitGlCode: "Debit GL Code", provider: "Provider", taxYear: "Tax Year", reference: "Reference", evidence: "Evidence",
};
const RECORD_PAGE_SIZES = [10, 25, 50, 100];
const muted = (text: string) => <span className="text-muted-foreground">{text}</span>;

function durationText(kind: CompensationKind, record: CompensationRecord) {
  const start = record.startDate ? formatDate(record.startDate) : "";
  const end = record.endDate ? formatDate(record.endDate) : "";
  if (start && end) return `${start} – ${end}`;
  if (start) return kind === "bonuses" ? `Effective ${start}` : `From ${start}`;
  if (end) return `Until ${end}`;
  return "";
}

function recordCell(kind: CompensationKind, column: RecordColumn, record: CompensationRecord): ReactNode {
  switch (column) {
    case "createdAt": return record.createdAt ? formatDate(record.createdAt) : muted("Not recorded");
    case "reason": return record.reason ? <span className="block max-w-[220px] truncate" title={record.reason}>{record.reason}</span> : muted("—");
    case "amount": return <span className="font-semibold">{formatKobo(record.amountKobo)}</span>;
    case "type": return record.historicalCount || record.type ? recordTypeText(record) : muted("Not recorded");
    case "taxable": return record.taxable === undefined ? muted("Not recorded") : record.taxable ? "Yes" : "No";
    // No bonus status is recorded in this prototype; creating a record does not mean it is approved or paid.
    case "status": return muted("Not recorded");
    case "duration": return durationText(kind, record) || muted("—");
    case "debitGlCode": return record.debitGlCode || muted("—");
    case "provider": return record.provider || muted("—");
    case "taxYear": return record.taxYear || muted("—");
    case "reference": return record.reference || muted("—");
    case "evidence": return record.evidence
      ? <Button type="button" variant="ghost" size="sm" className="h-7 max-w-[200px] px-1.5 text-[10px]" onClick={() => downloadEvidence(record.evidence!)} title={`Download ${record.evidence.name}`} aria-label={`Download evidence ${record.evidence.name}`}><Paperclip /> <span className="truncate">{record.evidence.name}</span></Button>
      : muted("No evidence");
  }
}

function EmployeeCompensationRecordsPage({ kind, employeeId, onBackToSummary, onEmployeeHome, onAdd, onEdit, onViewEmployee, viewMode: previewMode, navigationControl, horizontalNavigation }: {
  kind: CompensationKind;
  employeeId: number;
  onBackToSummary: () => void;
  onEmployeeHome: () => void;
  onAdd: () => void;
  onEdit: (record: CompensationRecord) => void;
  onViewEmployee?: (employee: EmployeeProfileReference) => void;
  viewMode: ViewMode;
  navigationControl?: ReactNode;
  horizontalNavigation?: ReactNode;
}) {
  const config = COMPENSATION_MODULES[kind];
  const viewMode = useScreenViewMode(previewMode);
  const isMobile = viewMode === "mobile";
  const allRecords = useCompensationRecords(kind);
  const employees = useEmployees();
  const employee = employees.find(item => item.id === employeeId);
  const records = useMemo(() => allRecords.filter(record => record.employeeId === employeeId), [allRecords, employeeId]);
  // The same calculation as the summary list, so the two always agree.
  const total = totalsByEmployee(records)[0];
  const name = employee ? fullName(employee) : records[0]?.employeeName ?? "Employee";
  const department = employee?.department ?? records[0]?.department ?? "";
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [deleting, setDeleting] = useState<CompensationRecord | null>(null);
  const columns = RECORD_COLUMNS[kind];
  const types = useMemo(() => [...new Set(records.map(recordTypeText))].sort(), [records]);
  const filtered = useMemo(() => {
    const query = normalise(search);
    return records.filter(record => (typeFilter === "all" || recordTypeText(record) === typeFilter)
      && (!query || normalise([record.type, record.reason, formatKobo(record.amountKobo), record.reference, record.provider, record.taxYear, record.debitGlCode, record.evidence?.name].filter(Boolean).join(" ")).includes(query)));
  }, [records, search, typeFilter]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRecords = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const allOnPageSelected = pageRecords.length > 0 && pageRecords.every(record => selected.has(record.id));
  const filtersActive = Boolean(search) || typeFilter !== "all";
  useEffect(() => { setPage(1); }, [search, typeFilter, pageSize]);
  // Selections only refer to records that still exist.
  useEffect(() => { setSelected(current => new Set([...current].filter(id => records.some(record => record.id === id)))); }, [records]);
  const toggle = (id: string) => setSelected(current => { const next = new Set(current); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  const togglePage = () => setSelected(current => { const next = new Set(current); pageRecords.forEach(record => allOnPageSelected ? next.delete(record.id) : next.add(record.id)); return next; });
  const first = filtered.length ? (safePage - 1) * pageSize + 1 : 0;
  const last = Math.min(filtered.length, safePage * pageSize);

  return (
    <div className="h-full min-h-0 flex flex-col font-['Poppins']" style={{ background: C.bg }}>
      <PageTopBar
        crumbs={[{ label: "Employee", onClick: onEmployeeHome }, { label: config.title, onClick: onBackToSummary }]}
        current={name} onBack={onBackToSummary} backLabel={`Back to ${config.title}`}
        viewMode={viewMode} navigationControl={navigationControl} horizontalNavigation={horizontalNavigation} />
      <div className={`flex-1 min-h-0 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`}>
        <div className={`flex ${isMobile ? "flex-col" : "items-start justify-between"} gap-4 mb-4`}>
          <div className="flex min-w-0 items-center gap-3">
            <EmployeeAvatar name={name} className="size-11" />
            <div className="min-w-0">
              <h1 className="text-[18px] font-bold leading-tight" style={{ color: C.tertiary400 }}>{name}’s {config.nounPlural}</h1>
              <p className="text-[11px] mt-1" style={{ color: C.tertiary400 }}>Individual {config.noun.toLowerCase()} records for this employee. {department || "No Department"}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {onViewEmployee && <Button type="button" size="sm" variant="outline" onClick={() => onViewEmployee({ name, department })}><Eye /> View Profile</Button>}
            <Button type="button" size="sm" onClick={onAdd}><Plus /> Add {config.noun}</Button>
          </div>
        </div>

        <div className="grid gap-1.5 mb-4" style={{ gridTemplateColumns: isMobile ? "repeat(2, minmax(0, 1fr))" : "repeat(3, minmax(0, 1fr))" }} aria-label="Employee summary">
          {[
            { label: config.countLabel, value: String(total?.count ?? 0), info: `How many ${config.nounPlural.toLowerCase()} this person has. An older total counts every ${config.noun.toLowerCase()} in it.` },
            { label: config.amountLabel, value: formatKobo(total?.totalKobo ?? 0), info: `All of this person’s ${config.noun.toLowerCase()} money added up.` },
            { label: "Records", value: String(records.length), info: "The number of rows in the table below. An older total is one row." },
          ].map(stat => (
            <div key={stat.label} className={`relative flex min-w-0 flex-col justify-center ${KPI_CARD_RADIUS.inner} border bg-white p-3 pr-6`} style={{ borderColor: "var(--c-border-solid)" }}>
              <div className="mb-1.5 truncate text-[18px] font-bold leading-none" style={{ color: C.tertiary400 }}>{stat.value}</div>
              <KpiCardLabel label={stat.label} info={stat.info} />
            </div>
          ))}
        </div>

        <section className="rounded-2xl border border-border" style={{ background: C.white }} aria-label={`${config.nounPlural} records`}>
          <div className={`flex ${isMobile ? "flex-col items-stretch" : "items-center justify-between"} gap-2 border-b border-border px-4 py-3`}>
            <div className="flex flex-wrap items-center gap-2">
              <Select value={String(pageSize)} onValueChange={value => setPageSize(Number(value))}>
                <SelectTrigger size="sm" className="w-20 text-xs" aria-label="Rows per page"><SelectValue /></SelectTrigger>
                <SelectContent className="font-['Poppins']">{RECORD_PAGE_SIZES.map(size => <SelectItem key={size} value={String(size)}>{size}</SelectItem>)}</SelectContent>
              </Select>
              <span className="text-[9px]" style={{ color: C.tertiary400 }}>rows per page</span>
              {selected.size > 0 && (
                <span className="flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-[10px]" style={{ color: C.tertiary400 }} aria-live="polite">
                  {selected.size} selected
                  <Button type="button" variant="ghost" size="icon" className="size-5 rounded-full" onClick={() => setSelected(new Set())} aria-label="Clear selection"><X className="size-3" /></Button>
                </span>
              )}
            </div>
            <div className={`flex ${isMobile ? "flex-col" : "items-center"} gap-2`}>
              <div className={`relative ${isMobile ? "w-full" : "w-56"}`}>
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 pointer-events-none" style={{ color: C.tertiary400 }} />
                <Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search records" className="h-8 pl-9 text-xs" aria-label={`Search ${name}’s ${config.nounPlural.toLowerCase()}`} />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger size="sm" className={`${isMobile ? "w-full" : "w-44"} text-xs`} aria-label="Filter by type"><Filter className="size-3.5" /><SelectValue /></SelectTrigger>
                <SelectContent className="font-['Poppins']"><SelectItem value="all">All Types</SelectItem>{types.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}</SelectContent>
              </Select>
              {filtersActive && <Button type="button" variant="ghost" size="sm" className="text-xs" onClick={() => { setSearch(""); setTypeFilter("all"); }}><X /> Clear</Button>}
            </div>
          </div>
          <div className="overflow-x-auto">
            <Table className="min-w-[860px]" aria-label={`${config.nounPlural} for ${name}`}>
              <TableHeader><TableRow>
                <TableHead className="w-10 px-4"><Checkbox checked={allOnPageSelected} onCheckedChange={togglePage} aria-label="Select all records on this page" disabled={!pageRecords.length} /></TableHead>
                {columns.map(column => <TableHead key={column} className={`text-[10px] ${column === "amount" ? "text-right" : ""}`}>{COLUMN_LABEL[column]}</TableHead>)}
                <TableHead className="px-4 text-[10px] text-right">Action</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {pageRecords.map(record => (
                  <TableRow key={record.id} data-state={selected.has(record.id) ? "selected" : undefined}>
                    <TableCell className="px-4"><Checkbox checked={selected.has(record.id)} onCheckedChange={() => toggle(record.id)} aria-label={`Select ${config.noun.toLowerCase()} of ${formatKobo(record.amountKobo)}`} /></TableCell>
                    {columns.map(column => <TableCell key={column} className={`text-[10px] ${column === "amount" ? "text-right" : ""}`}>{recordCell(kind, column, record)}</TableCell>)}
                    <TableCell className="px-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button type="button" variant="ghost" size="icon" className="size-7" aria-label={`Actions for ${config.noun.toLowerCase()} of ${formatKobo(record.amountKobo)}`}><MoreVertical /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-36 font-['Poppins']">
                          <DropdownMenuItem onSelect={() => onEdit(record)}><Edit3 /> Edit</DropdownMenuItem>
                          <DropdownMenuItem variant="destructive" onSelect={() => setDeleting(record)}><Trash2 /> Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {pageRecords.length === 0 && (
                  <TableRow><TableCell colSpan={columns.length + 2} className="h-32 text-center text-xs text-muted-foreground">
                    {records.length === 0 ? `${name} has no ${config.nounPlural.toLowerCase()} recorded. Use Add ${config.noun} to record one.` : "No records match your search or filter."}
                  </TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          <div className={`flex ${isMobile ? "flex-col" : "items-center justify-between"} gap-3 border-t border-border px-4 py-3`}>
            <span className="text-[9px]" style={{ color: C.tertiary400 }}>Showing {first}–{last} of {filtered.length} {filtered.length === 1 ? "record" : "records"}</span>
            <div className="flex items-center gap-1">
              <Button type="button" variant="soft" size="sm" disabled={safePage <= 1} onClick={() => setPage(value => Math.max(1, value - 1))}><ChevronLeft /> Previous</Button>
              <span className="text-[10px] font-semibold px-1">{safePage} of {totalPages}</span>
              <Button type="button" variant="soft" size="sm" disabled={safePage >= totalPages} onClick={() => setPage(value => Math.min(totalPages, value + 1))}>Next <ChevronRight /></Button>
            </div>
          </div>
        </section>
      </div>

      <AlertDialog open={Boolean(deleting)} onOpenChange={open => { if (!open) setDeleting(null); }}>
        <AlertDialogContent className="font-['Poppins']">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {config.noun}?</AlertDialogTitle>
            <AlertDialogDescription>
              Delete the {deleting?.type ? `${deleting.type} ` : ""}{config.noun.toLowerCase()} of {deleting ? formatKobo(deleting.amountKobo) : ""} for {name}?{deleting?.evidence ? ` Its evidence (${deleting.evidence.name}) will be deleted too.` : ""} The employee's {config.countLabel.toLowerCase()} and {config.amountLabel.toLowerCase()} will be updated. This cannot be undone.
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

// ─── Routes inside a module: /{module}, /{module}/new, /{module}/employee/{id}, /{module}/employee/{id}/edit/{recordId}

export function CompensationModulePage(props: {
  kind: CompensationKind;
  onBack: () => void;
  onViewEmployee?: (employee: EmployeeProfileReference) => void;
  openUploadOnMount?: boolean;
  onInitialUploadHandled?: () => void;
  viewMode?: ViewMode;
  navigationControl?: ReactNode;
  horizontalNavigation?: ReactNode;
}) {
  const { kind, onBack, onViewEmployee, viewMode = "desktop", navigationControl, horizontalNavigation } = props;
  const location = useLocation();
  const navigate = useNavigate();
  const records = useCompensationRecords(kind);
  const base = `/${location.pathname.split("/").filter(Boolean)[0] ?? ""}`;
  const parts = location.pathname.slice(base.length).split("/").filter(Boolean);
  const employeesPath = (id: number) => `${base}/employee/${id}`;
  const openedInApp = Boolean((location.state as { openedInApp?: boolean } | null)?.openedInApp);
  const go = (path: string) => navigate(path, { state: { openedInApp: true } });
  const toSummary = () => navigate(base);
  const layout = { viewMode, navigationControl, horizontalNavigation };

  if (parts[0] === "new" || (parts[0] === "employee" && parts[2] === "edit")) {
    const record = parts[2] === "edit" ? records.find(item => item.id === decodeURIComponent(parts[3] ?? "")) ?? null : null;
    const presetEmployeeId = parts[0] === "employee" ? Number(parts[1]) : Number(new URLSearchParams(location.search).get("employee")) || undefined;
    if (parts[2] === "edit" && !record) {
      return (
        <div className="h-full flex items-center justify-center font-['Poppins']">
          <div className="text-center">
            <div className="text-sm font-semibold">This record no longer exists</div>
            <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => navigate(employeesPath(Number(parts[1])), { replace: true })}>Back to the employee’s records</Button>
          </div>
        </div>
      );
    }
    const from = (location.state as { from?: string } | null)?.from;
    return (
      <CompensationRecordFormPage key={location.key} kind={kind} record={record} presetEmployeeId={presetEmployeeId}
        onCancel={() => (openedInApp ? navigate(-1) : toSummary())}
        onSaved={employeeId => (openedInApp && from === employeesPath(employeeId) ? navigate(-1) : navigate(employeesPath(employeeId), { replace: true, state: { openedInApp } }))}
        onModuleHome={toSummary} onEmployeeHome={onBack} {...layout} />
    );
  }
  if (parts[0] === "employee" && parts[1]) {
    const employeeId = Number(parts[1]);
    const here = employeesPath(employeeId);
    return (
      <EmployeeCompensationRecordsPage kind={kind} employeeId={employeeId}
        onBackToSummary={() => (openedInApp ? navigate(-1) : toSummary())} onEmployeeHome={onBack}
        onAdd={() => navigate(`${base}/new?employee=${employeeId}`, { state: { openedInApp: true, from: here } })}
        onEdit={record => navigate(`${here}/edit/${encodeURIComponent(record.id)}`, { state: { openedInApp: true, from: here } })}
        onViewEmployee={onViewEmployee} {...layout} />
    );
  }
  return (
    <CompensationSummaryPage {...props}
      onOpenEmployee={id => go(employeesPath(id))}
      onAdd={employeeId => go(employeeId ? `${base}/new?employee=${employeeId}` : `${base}/new`)} />
  );
}

// ─── The module page ────────────────────────────────────────────────────────────────────────

/** The employee-level summary: one row per employee, with counts and totals worked out from their records. */
function CompensationSummaryPage({ kind, onBack, onViewEmployee, onOpenEmployee, onAdd, openUploadOnMount = false, onInitialUploadHandled, viewMode = "desktop", navigationControl, horizontalNavigation }: {
  kind: CompensationKind;
  onOpenEmployee: (employeeId: number) => void;
  onAdd: (employeeId?: number) => void;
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
  const grandTotal = totals.reduce((sum, total) => sum + BigInt(total.totalKobo), 0n);

  useEffect(() => { setPage(1); }, [search, department]);
  useEffect(() => { if (page > totalPages) setPage(totalPages); }, [page, totalPages]);
  useEffect(() => {
    if (openUploadOnMount) { setUploadOpen(true); onInitialUploadHandled?.(); }
  }, [openUploadOnMount, onInitialUploadHandled]);

  const changeView = (view: "grid" | "list") => { setPresentation(view); sessionStorage.setItem(config.viewStorageKey, view); };
  const openProfile = (total: EmployeeTotal) => onViewEmployee?.({ name: total.employeeName, department: total.department });
  const rowActions = (total: EmployeeTotal) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button type="button" variant="soft" size="icon" className="size-7" aria-label={`Actions for ${total.employeeName}`}><MoreHorizontal /></Button></DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 font-['Poppins']">
        <DropdownMenuItem onSelect={() => onOpenEmployee(total.employeeId)}><Eye /> View {config.nounPlural}</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onAdd(total.employeeId)}><Plus /> Add {config.noun}</DropdownMenuItem>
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
            <Button type="button" size="sm" variant="outline" onClick={() => onAdd()}><Plus /> Add {config.noun}</Button>
            <Button type="button" size="sm" onClick={() => setUploadOpen(true)}><Upload /> {config.uploadLabel}</Button>
          </div>
        </div>

        <StructureOverviewOverall items={overviewItems} itemLabel="Employees" valueLabel={`${config.noun} Records`} assignedLabel={`Employees (With ${config.nounPlural})`} unassignedLabel={`Employees (No ${config.noun})`} viewMode={viewMode}
          tips={{
            total: `How many ${config.nounPlural.toLowerCase()} people have. An older total counts every ${config.noun.toLowerCase()} in it.`,
            items: `People with at least one ${config.noun.toLowerCase()} record on this page.`,
            assigned: `People with one or more ${config.nounPlural.toLowerCase()}.`,
            unassigned: `People on this list with no ${config.nounPlural.toLowerCase()} yet.`,
          }} />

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
                  actions={rowActions(total)} onOpen={() => onOpenEmployee(total.employeeId)} />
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
        <span className="text-[10px]" style={{ color: C.tertiary300 }}>{config.countLabel}: {records.reduce((sum, record) => sum + recordItemCount(record), 0)} · {config.amountLabel}: {formatKobo(total)}</span>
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
