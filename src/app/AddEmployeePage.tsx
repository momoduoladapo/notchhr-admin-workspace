import { LIGHT_HOVER_SCOPE, OVERLAY_HOVER_SCOPE } from "./components/interactionTheme";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  FileSpreadsheet,
  Loader2,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Button } from "./components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./components/ui/collapsible";
import { Input } from "./components/ui/input";
import { Label } from "./components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "./components/ui/popover";
import { RadioGroup, RadioGroupItem } from "./components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./components/ui/select";
import { Textarea } from "./components/ui/textarea";
import { toast } from "./lib/toast";
import type { BranchRecord } from "./branches";
import type { BusinessUnitRecord } from "./businessUnits";
import type { DivisionRecord } from "./divisions";
import { downloadEmployeeTemplate } from "./employeeTemplate";
import { employmentTypeOf } from "./employmentType";
import { EMPLOYEES } from "./workforce";
import { DEFAULT_CADRES, stepLabel, type CadreRecord } from "./cadres";
import { C, S, type ViewMode } from "./tokens";
import { useScreenViewMode } from "./attendance-concept/ui/kit";

type Option = { value: string; label: string };
type FormState = Record<string, string>;
type FormErrors = Record<string, string>;
type VerificationState = "idle" | "loading" | "success" | "error";
type CustomFieldRow = {
  id: string;
  label: string;
  value: string;
};
type EmployeeEntry = {
  id: string;
  form: FormState;
  errors: FormErrors;
  customFields: CustomFieldRow[];
  salaryOpen: boolean;
  bankVerification: VerificationState;
  bankMessage: string;
};

const LICENSE_OPTIONS = ["HR Basic", "HR Premium", "HR Essentials", "HR Standard"].map(value => ({ value, label: value }));
const BANK_OPTIONS = [
  "Access Bank",
  "Guaranty Trust Bank (GTBank)",
  "Zenith Bank",
  "United Bank for Africa (UBA)",
  "First Bank of Nigeria",
  "Fidelity Bank",
  "Stanbic IBTC Bank",
  "Union Bank",
  "Wema Bank",
  "First City Monument Bank (FCMB)",
].map(value => ({ value, label: value }));
const RELATIONSHIPS = ["Spouse", "Parent", "Sibling", "Child", "Guardian", "Relative", "Friend"].map(value => ({ value, label: value }));
const GENDERS = ["Female", "Male", "Non-binary", "Prefer not to say"].map(value => ({ value, label: value }));
const RELIGIONS = ["Christianity", "Islam", "Traditional", "Other", "Prefer not to say"].map(value => ({ value, label: value }));
const MARITAL_STATUSES = ["Single", "Married", "Divorced", "Widowed", "Separated"].map(value => ({ value, label: value }));
// Staff category, chosen in Personal Information (saved as `staffCategory`; separate from the record's Fulltime/Outsourced category).
const STAFF_CATEGORIES = ["Interns", "Management Trainees", "Permanent Staffs"].map(value => ({ value, label: value }));
const EMPLOYEE_TYPES: Array<[string, string]> = [["Full-time Employee", "Fulltime Employee"], ["Outsourced Employee", "Outsourced Employee"]];
// Readable form text: 12px labels, 13px field text and options, 40px fields. Applied to inputs and text areas across the form.
const FIELD_TEXT = "[&_input[data-slot=input]]:h-[40px] [&_input[data-slot=input]]:text-[13px] [&_textarea]:text-[13px] [&_button[data-slot=button]]:text-[13px]";
const OPTION_TEXT = "text-[13px] py-2";
const SALARY_SCHEMES = ["Standard Grade A", "Management Scale", "Executive Package", "Entry Grade Scheme"].map(value => ({ value, label: value }));
const TAX_AUTHORITIES = ["Lagos State Internal Revenue Service", "Federal Inland Revenue Service", "FCT Internal Revenue Service"].map(value => ({ value, label: value }));
const PFAS = ["ARM Pension", "Leadway Pensure", "Stanbic IBTC Pension", "Trustfund Pensions", "Premium Pension"].map(value => ({ value, label: value }));
// Job roles already used in the organisation; a new title can also be typed.
const JOB_ROLE_OPTIONS = [...new Set(EMPLOYEES.map(employee => employee.jobRole).filter(Boolean))].sort();
const SOCIAL_FIELDS: Array<[string, string, string]> = [["linkedin", "LinkedIn", "linkedin.com"], ["facebook", "Facebook", "facebook.com"], ["instagram", "Instagram", "instagram.com"], ["tiktok", "TikTok", "tiktok.com"], ["x", "X", "x.com"]];
const SALARY_KEYS = ["annualSalary", "cadre", "cadreStep", "cadreLevel", "salaryScheme", "taxAuthority", "taxId", "rsaId", "pfa"];

let entrySequence = 1;
let customFieldSequence = 1;
function createCustomField(label = "", value = ""): CustomFieldRow {
  const id = `custom-field-${customFieldSequence}`;
  customFieldSequence += 1;
  return { id, label, value };
}

function createEntry(): EmployeeEntry {
  const id = `employee-entry-${entrySequence}`;
  entrySequence += 1;
  return {
    id,
    form: { employeeType: "Full-time Employee" },
    errors: {},
    customFields: [createCustomField("PHONE NUMBER")],
    salaryOpen: false,
    bankVerification: "idle",
    bankMessage: "",
  };
}

function RequiredMark() {
  return <span className="text-destructive">*</span>;
}

function Field({ id, label, required, error, children }: { id?: string; label: string; required?: boolean; error?: string; children: ReactNode }) {
  return (
    <div className="grid gap-2 min-w-0 content-start">
      <Label htmlFor={id} className="text-[12px] font-semibold leading-snug" style={{ color: C.tertiary800 }}>{label} {required && <RequiredMark />}</Label>
      {children}
      {error && <p className="text-[11.5px] text-destructive" role="alert">{error}</p>}
    </div>
  );
}

function SearchableSelect({ label, placeholder, searchPlaceholder, options, value, onChange, required, error, emptyText = "No options found." }: {
  label: string;
  placeholder: string;
  searchPlaceholder: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  error?: string;
  emptyText?: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const selected = options.find(option => option.value === value);
  const filtered = options.filter(option => option.label.toLowerCase().includes(search.toLowerCase()));
  return (
    <Field label={label} required={required} error={error}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button type="button" variant="outline" className={`h-[40px] w-full justify-between px-3 text-[13px] font-normal ${error ? "border-destructive" : ""}`} aria-invalid={Boolean(error)}>
            <span className={selected ? "truncate" : "truncate text-muted-foreground"}>{selected?.label ?? placeholder}</span>
            <ChevronRight className="size-4 rotate-90" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className={`w-[var(--radix-popover-trigger-width)] p-2 font-['Poppins'] ${OVERLAY_HOVER_SCOPE}`}>
          <div className="relative mb-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 pointer-events-none" style={{ color: C.tertiary400 }} />
            <Input value={search} onChange={event => setSearch(event.target.value)} placeholder={searchPlaceholder} className="h-9 pl-9 text-[13px]" />
          </div>
          <div className="max-h-60 overflow-y-auto grid gap-1">
            {filtered.map(option => (
              <Button key={option.value} type="button" variant={value === option.value ? "secondary" : "ghost"} className="h-9 justify-start text-[13px] font-normal" onClick={() => {
                onChange(option.value);
                setOpen(false);
                setSearch("");
              }}>
                {value === option.value && <Check className="size-3.5" />}
                {option.label}
              </Button>
            ))}
            {filtered.length === 0 && <div className="px-3 py-7 text-center text-[12px] text-muted-foreground">{emptyText}</div>}
          </div>
        </PopoverContent>
      </Popover>
    </Field>
  );
}

function SelectField({ label, placeholder, options, value, onChange, required, error }: {
  label: string;
  placeholder: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  error?: string;
}) {
  return (
    <Field label={label} required={required} error={error}>
      <Select value={value || undefined} onValueChange={onChange}>
        <SelectTrigger className={`h-[40px] data-[size=default]:h-[40px] w-full text-[13px] ${error ? "border-destructive" : ""}`} aria-invalid={Boolean(error)} aria-label={label}><SelectValue placeholder={placeholder} /></SelectTrigger>
        <SelectContent className="font-['Poppins']">{options.map(option => <SelectItem key={option.value} value={option.value} className={OPTION_TEXT}>{option.label}</SelectItem>)}</SelectContent>
      </Select>
    </Field>
  );
}

function SectionCard({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-border p-4 sm:p-5" style={{ background: C.white }}>
      <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b border-border">
        <h3 className="text-[15px] font-semibold" style={{ color: C.tertiary800 }}>{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

function validateEntry(entry: EmployeeEntry, editing = false) {
  const next: FormErrors = {};
  const required: Array<[string, string]> = [
    ["employeeType", "Employee Type is required."],
    ["license", "Employee License is required."],
    ["firstName", "First Name is required."],
    ["lastName", "Last Name is required."],
    ["companyEmail", "Company email is required."],
    ["phone", "Phone number is required."],
    ["dateOfBirth", "Date of Birth is required."],
    ["gender", "Gender is required."],
    ["employmentDate", "Employment Date is required."],
  ];
  // Two setups, as in NotchHR Test: Outsourced employees have a Cost of Hire instead of salary and bank details
  // (they are paid by their vendor); every other employee gives bank details.
  if (entry.form.employeeType === "Outsourced Employee") {
    // Existing outsourced records hold no Cost of Hire, so editing one does not demand it (to be confirmed).
    if (!editing) required.push(["costOfHire", "Cost of Hire is required."]);
  } else {
    required.push(["bankName", "Bank Name is required."], ["accountNumber", "Account Number is required."]);
  }
  if (entry.form.employeeType === "Full-time Employee" && entry.salaryOpen) {
    required.push(["annualSalary", "Annual Salary is required."]);
  }
  required.forEach(([key, message]) => {
    if (!(entry.form[key] ?? "").trim()) next[key] = message;
  });
  if (!next.costOfHire && entry.form.employeeType === "Outsourced Employee" && (entry.form.costOfHire ?? "").trim() && !/^d+(.d{1,2})?$/.test((entry.form.costOfHire ?? "").trim())) next.costOfHire = "Enter a valid amount.";
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  ["companyEmail", "personalEmail", "nextEmail", "beneficiaryEmail"].forEach(key => {
    if (entry.form[key] && !emailPattern.test(entry.form[key])) next[key] = "Enter a valid email.";
  });
  const phonePattern = /^\+?[0-9\s()-]{7,20}$/;
  ["phone", "nextPhone", "beneficiaryPhone"].forEach(key => {
    if (entry.form[key] && !phonePattern.test(entry.form[key])) next[key] = "Enter a valid phone number.";
  });
  if (entry.form.accountNumber && !/^[0-9]{10}$/.test(entry.form.accountNumber)) next.accountNumber = "Enter a valid 10-digit account number.";
  SOCIAL_FIELDS.forEach(([key]) => {
    if (entry.form[key] && !/^https?:\/\/\S+\.\S+/.test(entry.form[key])) next[key] = "Enter a full web address starting with https://";
  });
  return next;
}

type NamedRecord = { id: string; name: string };

function EmployeeEntryForm({ entry, index, viewMode, branches, divisions, businessUnits, departments, teams, cadres, otherTeams = [], onChange, onAddEntry, manage = false }: {
  entry: EmployeeEntry;
  index: number;
  viewMode: ViewMode;
  branches: BranchRecord[];
  divisions: DivisionRecord[];
  businessUnits: BusinessUnitRecord[];
  departments: NamedRecord[];
  teams: NamedRecord[];
  cadres: CadreRecord[];
  onChange: (entry: EmployeeEntry) => void;
  onAddEntry: () => void;
  /** Edit mode: one existing employee, so no extra employee rows. */
  manage?: boolean;
  /** Edit mode: the employee's other team memberships, which this form leaves unchanged. */
  otherTeams?: string[];
}) {
  const isMobile = viewMode === "mobile";
  const fieldGrid = isMobile ? "grid-cols-1" : viewMode === "tablet" ? "grid-cols-2" : "grid-cols-4";
  const { form, errors } = entry;
  const patch = (values: Partial<EmployeeEntry>) => onChange({ ...entry, ...values });
  const setValue = (key: string, value: string) => {
    const nextForm = { ...form, [key]: value };
    const nextErrors = errors[key] ? { ...errors, [key]: "" } : errors;
    patch({ form: nextForm, errors: nextErrors });
  };
  const setBankValue = (key: string, value: string) => {
    patch({
      form: { ...form, [key]: value },
      errors: errors[key] ? { ...errors, [key]: "" } : errors,
      bankVerification: "idle",
      bankMessage: "",
    });
  };
  const updateCustomField = (id: string, values: Partial<Omit<CustomFieldRow, "id">>) => {
    patch({
      customFields: entry.customFields.map(field => field.id === id ? { ...field, ...values } : field),
    });
  };
  const addCustomField = () => {
    patch({ customFields: [...entry.customFields, createCustomField()] });
  };
  const removeCustomField = (id: string) => {
    if (entry.customFields.length === 1) return;
    patch({ customFields: entry.customFields.filter(field => field.id !== id) });
  };
  const fieldId = (name: string) => `${entry.id}-${name}`;
  const inputProps = (key: string) => ({
    value: form[key] ?? "",
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => setValue(key, event.target.value),
    "aria-invalid": Boolean(errors[key]),
  });
  const selectOptions = (records: Array<{ id: string; name: string }>) => records.map(record => ({ value: record.id, label: record.name }));
  const isFullTime = form.employeeType === "Full-time Employee";
  const isOutsourced = form.employeeType === "Outsourced Employee";
  // Cadres and steps come from the Cadre module. A value saved earlier that is no longer configured stays selectable, so existing records are kept.
  const cadreOptions = [...cadres].sort((a, b) => a.level - b.level).map(cadre => ({ value: cadre.name, label: cadre.name }));
  if (form.cadre && !cadreOptions.some(option => option.value === form.cadre)) cadreOptions.push({ value: form.cadre, label: form.cadre });
  const selectedCadre = cadres.find(cadre => cadre.name === form.cadre);
  const cadreSteps = (selectedCadre?.steps ?? []).map(step => ({ value: step.name, label: stepLabel(step) }));
  if (form.cadreStep && !cadreSteps.some(option => option.value === form.cadreStep)) cadreSteps.push({ value: form.cadreStep, label: form.cadreStep });

  const setEmployeeType = (employeeType: string) => {
    const nextForm = { ...form, employeeType };
    if (employeeType === "Outsourced Employee") SALARY_KEYS.forEach(key => delete nextForm[key]);
    patch({ form: nextForm, salaryOpen: employeeType === "Outsourced Employee" ? false : entry.salaryOpen, errors: { ...errors, employeeType: "", annualSalary: "" } });
  };

  const verifyBankAccount = () => {
    const nextErrors = { ...errors };
    if (!form.bankName) nextErrors.bankName = "Select a bank before verification.";
    if (!/^[0-9]{10}$/.test(form.accountNumber ?? "")) nextErrors.accountNumber = "Enter a valid 10-digit account number.";
    if (nextErrors.bankName || nextErrors.accountNumber) {
      patch({ errors: nextErrors, bankVerification: "error", bankMessage: "Correct the bank details and try again." });
      return;
    }
    patch({ errors: nextErrors, bankVerification: "loading", bankMessage: "Checking account details…" });
    globalThis.setTimeout(() => {
      if (form.accountNumber === "0000000000") {
        onChange({ ...entry, errors: nextErrors, bankVerification: "error", bankMessage: "This account could not be verified. Check the details and try again." });
      } else {
        const accountName = `${form.firstName ?? "Amaka"} ${form.lastName ?? "Eze"}`.trim().toUpperCase();
        onChange({ ...entry, errors: nextErrors, bankVerification: "success", bankMessage: `Account verified: ${accountName}` });
      }
    }, 900);
  };

  return (
    <div className={`grid gap-4 ${FIELD_TEXT}`}>
      <div className={`grid gap-4 ${viewMode === "desktop" ? "grid-cols-4" : "grid-cols-1"}`}>
        <section className={`rounded-xl border border-border p-4 sm:p-5 ${viewMode === "desktop" ? "col-span-3" : ""}`} style={{ background: C.white }}>
          <h3 className="text-[15px] font-semibold mb-4" style={{ color: C.tertiary800 }}>Employee Type</h3>
          <Field label="Select Employee Type" required error={errors.employeeType}>
            {/* Each option is a bordered, clickable tile with a large radio; the chosen tile is filled and outlined in the brand colour. */}
            <RadioGroup value={form.employeeType ?? ""} onValueChange={setEmployeeType} aria-label="Employee Type" className={`grid gap-3 ${isMobile ? "grid-cols-1" : "grid-cols-2 max-w-[560px]"}`}>
              {EMPLOYEE_TYPES.map(([value, label]) => {
                const checked = form.employeeType === value;
                return (
                  <Label key={value} className={`flex items-center gap-3 min-h-12 rounded-xl border-2 px-4 py-3 text-[13px] cursor-pointer transition-colors ${checked
                    ? "font-semibold border-[var(--c-purple)] bg-[var(--c-purple100)] text-[color:var(--c-purple)] dark:border-selected-border dark:bg-selected dark:text-primary-text"
                    : "font-medium border-border hover:border-[var(--c-purple200)] hover:bg-muted"}`} style={checked ? undefined : { color: C.tertiary800 }}>
                    <RadioGroupItem value={value} className="size-[20px] border-2 border-[var(--c-tertiary300)] bg-[var(--c-white)] data-[state=checked]:border-[var(--c-purple)] dark:data-[state=checked]:border-primary-text [&_svg]:size-[10px] [&_svg]:fill-[var(--c-purple)] [&_svg]:text-[var(--c-purple)] dark:[&_svg]:fill-primary-text dark:[&_svg]:text-primary-text" />
                    {label}
                  </Label>
                );
              })}
            </RadioGroup>
          </Field>
        </section>
        <section id={fieldId("license-section")} data-license-section className="scroll-mt-4 rounded-xl border border-border p-4 sm:p-5" style={{ background: C.white }}>
          <h3 className="text-[15px] font-semibold mb-4" style={{ color: C.tertiary800 }}>Employee License</h3>
          <SelectField label="Choose Organisation License" placeholder="Select license" options={LICENSE_OPTIONS} value={form.license ?? ""} onChange={value => setValue("license", value)} required error={errors.license} />
        </section>
      </div>

      <SectionCard title="Personal Information">
        <div className={`grid gap-x-4 gap-y-4 ${fieldGrid}`}>
          <SelectField label="Title" placeholder="Enter title" options={["Mr", "Mrs", "Miss", "Dr", "Prof"].map(value => ({ value, label: value }))} value={form.title ?? ""} onChange={value => setValue("title", value)} />
          <Field id={fieldId("first-name")} label="First Name" required error={errors.firstName}><Input id={fieldId("first-name")} placeholder="Type first name" {...inputProps("firstName")} /></Field>
          <Field id={fieldId("middle-name")} label="Middle Name"><Input id={fieldId("middle-name")} placeholder="Type middle name" {...inputProps("middleName")} /></Field>
          <Field id={fieldId("last-name")} label="Last Name" required error={errors.lastName}><Input id={fieldId("last-name")} placeholder="Type last name" {...inputProps("lastName")} /></Field>
          <Field id={fieldId("company-email")} label="Employee Email (Company)" required error={errors.companyEmail}><Input id={fieldId("company-email")} type="email" placeholder="Type email address" {...inputProps("companyEmail")} /></Field>
          <Field id={fieldId("personal-email")} label="Employee Email (Personal)" error={errors.personalEmail}><Input id={fieldId("personal-email")} type="email" placeholder="Type email address" {...inputProps("personalEmail")} /></Field>
          <Field id={fieldId("phone")} label="Phone number" required error={errors.phone}><Input id={fieldId("phone")} type="tel" placeholder="Insert phone number" {...inputProps("phone")} /></Field>
          <Field id={fieldId("date-of-birth")} label="Date of Birth" required error={errors.dateOfBirth}><Input id={fieldId("date-of-birth")} type="date" {...inputProps("dateOfBirth")} /></Field>
          <SelectField label="Gender" placeholder="Select gender" options={GENDERS} value={form.gender ?? ""} onChange={value => setValue("gender", value)} required error={errors.gender} />
          <SelectField label="Religion" placeholder="Select religion" options={RELIGIONS} value={form.religion ?? ""} onChange={value => setValue("religion", value)} />
          <SelectField label="Marital Status" placeholder="Select marital status" options={MARITAL_STATUSES} value={form.maritalStatus ?? ""} onChange={value => setValue("maritalStatus", value)} />
          <Field id={fieldId("children")} label="Number of Children"><Input id={fieldId("children")} type="number" min="0" placeholder="Enter number of children" {...inputProps("children")} /></Field>
          {/* Always shown; it does not depend on Marital Status. */}
          <Field id={fieldId("wedding-anniversary")} label="Wedding Anniversary Date"><Input id={fieldId("wedding-anniversary")} type="date" {...inputProps("weddingAnniversary")} /></Field>
          <SelectField label="Category" placeholder="Select category" options={STAFF_CATEGORIES} value={form.staffCategory ?? ""} onChange={value => setValue("staffCategory", value)} />
        </div>
      </SectionCard>

      <SectionCard title="Work Information">
        <div className={`grid gap-x-4 gap-y-4 ${fieldGrid}`}>
          <SearchableSelect label="Department" placeholder="Select department" searchPlaceholder="Search departments" options={selectOptions(departments)} value={form.department ?? ""} onChange={value => setValue("department", value)} emptyText="No departments available." />
          <Field id={fieldId("job-role")} label="Job Role"><Input id={fieldId("job-role")} placeholder="Select or type job role" list={fieldId("job-role-options")} {...inputProps("jobRole")} /><datalist id={fieldId("job-role-options")}>{JOB_ROLE_OPTIONS.map(role => <option key={role} value={role} />)}</datalist></Field>
          <SearchableSelect label="Team" placeholder="Select team" searchPlaceholder="Search teams" options={selectOptions(teams)} value={form.team ?? ""} onChange={value => setValue("team", value)} emptyText="No teams available." />
          {otherTeams.length > 0 && <p className="self-end pb-2 text-[11.5px] leading-snug" style={{ color: C.tertiary600 }}>Also in {otherTeams.join(", ")}. Changing Team here does not affect {otherTeams.length === 1 ? "that team" : "those teams"}.</p>}
          <SearchableSelect label="Branch" placeholder="Select branch" searchPlaceholder="Search branches" options={selectOptions(branches)} value={form.branch ?? ""} onChange={value => setValue("branch", value)} emptyText="No branches available." />
          <SearchableSelect label="Division" placeholder="Select division" searchPlaceholder="Search divisions" options={selectOptions(divisions)} value={form.division ?? ""} onChange={value => setValue("division", value)} emptyText="No divisions available." />
          <SearchableSelect label="Business Unit" placeholder="Select business unit" searchPlaceholder="Search business units" options={selectOptions(businessUnits)} value={form.businessUnit ?? ""} onChange={value => setValue("businessUnit", value)} emptyText="No business units available." />
        </div>
      </SectionCard>

      <SectionCard title="Employment Data">
        <div className={`grid gap-x-4 gap-y-4 ${fieldGrid}`}>
          <Field id={fieldId("employment-date")} label="Employment Date" required error={errors.employmentDate}><Input id={fieldId("employment-date")} type="date" {...inputProps("employmentDate")} /></Field>
          <Field id={fieldId("staff-id")} label="Staff ID"><Input id={fieldId("staff-id")} placeholder="Enter staff ID" {...inputProps("staffId")} /></Field>
        </div>
      </SectionCard>

      <SectionCard title="Compensation Information">
        <div className="grid gap-5">
          {isFullTime && (
            <div>
              <div className="flex items-center justify-between gap-3 mb-3">
                <h4 className="text-[13.5px] font-semibold" style={{ color: C.tertiary800 }}>Salary Data</h4>
                <Button type="button" variant={entry.salaryOpen ? "outline" : "default"} className={entry.salaryOpen ? "h-[40px] px-4" : "h-[40px] px-4 font-semibold shadow-sm bg-[var(--c-purple)] text-white hover:bg-[var(--c-purple)]/90 dark:bg-[var(--c-magenta)] dark:text-[var(--c-magenta900)] dark:hover:bg-[var(--c-magenta)]/90"} onClick={() => patch({ salaryOpen: !entry.salaryOpen })}>{entry.salaryOpen ? <ChevronDown /> : <Plus />} {entry.salaryOpen ? "Collapse Salary Data" : "Add Salary Data"}</Button>
              </div>
              {entry.salaryOpen ? (
                <div className={`grid gap-x-4 gap-y-4 ${isMobile ? "grid-cols-1" : "grid-cols-2"}`}>
                  <Field id={fieldId("annual-salary")} label="Annual Salary" required error={errors.annualSalary}><Input id={fieldId("annual-salary")} type="number" min="0" placeholder="Enter annual salary" {...inputProps("annualSalary")} /></Field>
                  <SearchableSelect label="Cadre" placeholder="Select cadre" searchPlaceholder="Search cadres" options={cadreOptions} value={form.cadre ?? ""} onChange={value => patch({ form: { ...form, cadre: value, cadreStep: "" }, errors: { ...errors, cadre: "", cadreStep: "" } })} />
                  <SearchableSelect label="Cadre Step" placeholder="Select cadre step" searchPlaceholder="Search cadre steps" options={cadreSteps} value={form.cadreStep ?? ""} onChange={value => setValue("cadreStep", value)} emptyText={form.cadre ? (selectedCadre?.steps.length ? "No steps found." : "This cadre has no steps yet. Add steps in Cadre.") : "Select a cadre first."} />
                  <SearchableSelect label="Salary Scheme" placeholder="Select salary scheme" searchPlaceholder="Search salary schemes" options={SALARY_SCHEMES} value={form.salaryScheme ?? ""} onChange={value => setValue("salaryScheme", value)} />
                  <SearchableSelect label="Tax Authority" placeholder="Select tax authority" searchPlaceholder="Search tax authorities" options={TAX_AUTHORITIES} value={form.taxAuthority ?? ""} onChange={value => setValue("taxAuthority", value)} />
                  <Field id={fieldId("tax-id")} label="Tax ID"><Input id={fieldId("tax-id")} placeholder="Enter Tax ID" {...inputProps("taxId")} /></Field>
                  <Field id={fieldId("rsa-id")} label="RSA ID"><Input id={fieldId("rsa-id")} placeholder="Enter RSA ID" {...inputProps("rsaId")} /></Field>
                  <SearchableSelect label="PFA" placeholder="Select PFA" searchPlaceholder="Search PFAs" options={PFAS} value={form.pfa ?? ""} onChange={value => setValue("pfa", value)} />
                </div>
              ) : <p className="text-[12px]" style={{ color: C.tertiary600 }}>Salary information is optional and can be added now or later.</p>}
            </div>
          )}
          {isOutsourced && (
            <div className={`grid gap-x-4 gap-y-4 ${isMobile ? "grid-cols-1" : "grid-cols-2"}`}>
              <Field id={fieldId("cost-of-hire")} label="Cost of Hire" required={!manage} error={errors.costOfHire}><Input id={fieldId("cost-of-hire")} type="number" min="0" step="0.01" placeholder="Enter cost of hire" {...inputProps("costOfHire")} /></Field>
            </div>
          )}
          {!isOutsourced && (
          <div className={isFullTime ? "border-t border-border pt-4" : ""}>
            <h4 className="text-[13.5px] font-semibold mb-3" style={{ color: C.tertiary800 }}>Bank Account Details</h4>
            <div className={`grid gap-x-4 gap-y-4 ${isMobile ? "grid-cols-1" : "grid-cols-2"}`}>
              <SearchableSelect label="Bank Name" placeholder="Select bank" searchPlaceholder="Search banks" options={BANK_OPTIONS} value={form.bankName ?? ""} onChange={value => setBankValue("bankName", value)} required error={errors.bankName} emptyText="No banks found." />
              <Field id={fieldId("account-number")} label="Account Number" required error={errors.accountNumber}><Input id={fieldId("account-number")} inputMode="numeric" placeholder="Enter account number" value={form.accountNumber ?? ""} onChange={event => setBankValue("accountNumber", event.target.value.replace(/\D/g, "").slice(0, 10))} aria-invalid={Boolean(errors.accountNumber)} /></Field>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Button type="button" variant="outline" size="sm" disabled={entry.bankVerification === "loading"} onClick={verifyBankAccount}>
                {entry.bankVerification === "loading" ? <Loader2 className="animate-spin" /> : <CheckCircle2 />} Verify Account Number
              </Button>
            </div>
            {entry.bankMessage && (
              <div className="mt-3 rounded-lg border px-3 py-2 text-[12px] font-medium" role="status" style={{
                background: entry.bankVerification === "success" ? S.success50 : entry.bankVerification === "loading" ? C.purple100 : S.error50,
                borderColor: entry.bankVerification === "success" ? S.success100 : entry.bankVerification === "loading" ? C.purple200 : S.error100,
                color: entry.bankVerification === "success" ? S.success : entry.bankVerification === "loading" ? C.purple : S.error,
              }}>{entry.bankMessage}</div>
            )}
          </div>
          )}
        </div>
      </SectionCard>

      <SectionCard title="Identification Data">
        <div className={`grid gap-x-4 gap-y-4 ${isMobile ? "grid-cols-1" : "grid-cols-2"}`}>
          <Field id={fieldId("bvn")} label="Bank Verification Number"><Input id={fieldId("bvn")} inputMode="numeric" placeholder="Enter bank verification number" {...inputProps("bvn")} /></Field>
          <Field id={fieldId("nin")} label="National Identification Number"><Input id={fieldId("nin")} inputMode="numeric" placeholder="Enter national identification number" {...inputProps("nin")} /></Field>
        </div>
      </SectionCard>

      <SectionCard title="Next-of-Kin Information">
        <div className={`grid gap-4 ${isMobile ? "grid-cols-1" : "grid-cols-2"}`}>
          <Field id={fieldId("next-first-name")} label="First Name"><Input id={fieldId("next-first-name")} placeholder="Type first name" {...inputProps("nextFirstName")} /></Field>
          <Field id={fieldId("next-last-name")} label="Last Name"><Input id={fieldId("next-last-name")} placeholder="Type last name" {...inputProps("nextLastName")} /></Field>
          <SearchableSelect label="Relationship" placeholder="Select Relationship" searchPlaceholder="Search relationships" options={RELATIONSHIPS} value={form.nextRelationship ?? ""} onChange={value => setValue("nextRelationship", value)} />
          <Field id={fieldId("next-phone")} label="Phone Number" error={errors.nextPhone}><Input id={fieldId("next-phone")} type="tel" placeholder="Insert phone number" {...inputProps("nextPhone")} /></Field>
          <Field id={fieldId("next-email")} label="Email" error={errors.nextEmail}><Input id={fieldId("next-email")} type="email" placeholder="Enter email" {...inputProps("nextEmail")} /></Field>
          <Field id={fieldId("next-address")} label="Address"><Textarea id={fieldId("next-address")} placeholder="Enter address" value={form.nextAddress ?? ""} onChange={event => setValue("nextAddress", event.target.value)} className="min-h-9" /></Field>
        </div>
      </SectionCard>

      <SectionCard title="Beneficiary Information">
        <div className={`grid gap-4 ${isMobile ? "grid-cols-1" : "grid-cols-2"}`}>
          <Field id={fieldId("beneficiary-first-name")} label="First Name"><Input id={fieldId("beneficiary-first-name")} placeholder="Type first name" {...inputProps("beneficiaryFirstName")} /></Field>
          <Field id={fieldId("beneficiary-last-name")} label="Last Name"><Input id={fieldId("beneficiary-last-name")} placeholder="Type last name" {...inputProps("beneficiaryLastName")} /></Field>
          <SearchableSelect label="Relationship" placeholder="Select Relationship" searchPlaceholder="Search relationships" options={RELATIONSHIPS} value={form.beneficiaryRelationship ?? ""} onChange={value => setValue("beneficiaryRelationship", value)} />
          <Field id={fieldId("beneficiary-phone")} label="Phone Number" error={errors.beneficiaryPhone}><Input id={fieldId("beneficiary-phone")} type="tel" placeholder="Insert phone number" {...inputProps("beneficiaryPhone")} /></Field>
          <Field id={fieldId("beneficiary-email")} label="Email" error={errors.beneficiaryEmail}><Input id={fieldId("beneficiary-email")} type="email" placeholder="Enter email" {...inputProps("beneficiaryEmail")} /></Field>
          <Field id={fieldId("beneficiary-address")} label="Address"><Textarea id={fieldId("beneficiary-address")} placeholder="Enter Address" value={form.beneficiaryAddress ?? ""} onChange={event => setValue("beneficiaryAddress", event.target.value)} className="min-h-9" /></Field>
        </div>
      </SectionCard>

      <SectionCard title="Social Profiles">
        <div className={`grid gap-4 ${isMobile ? "grid-cols-1" : "grid-cols-2"}`}>
          {SOCIAL_FIELDS.map(([key, label, host]) => (
            <Field key={key} id={fieldId(key)} label={label} error={errors[key]}><Input id={fieldId(key)} type="url" placeholder={`https://${host}/profile`} {...inputProps(key)} /></Field>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Custom Fields">
        <div className="grid gap-3">
          {entry.customFields.map((customField, customFieldIndex) => (
            <div
              key={customField.id}
              className={`grid items-end gap-3 rounded-xl border border-border p-3 ${isMobile ? "grid-cols-1" : "grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"}`}
              style={{ background: C.white }}
            >
              <Field id={fieldId(`${customField.id}-label`)} label={`Field ${customFieldIndex + 1} label`}>
                <Input
                  id={fieldId(`${customField.id}-label`)}
                  value={customField.label}
                  onChange={event => updateCustomField(customField.id, { label: event.target.value })}
                  placeholder="e.g. PHONE NUMBER"
                />
              </Field>
              <Field id={fieldId(`${customField.id}-value`)} label="Field value">
                <Input
                  id={fieldId(`${customField.id}-value`)}
                  value={customField.value}
                  onChange={event => updateCustomField(customField.id, { value: event.target.value })}
                  placeholder={customField.label ? `Enter ${customField.label.toLowerCase()}` : "Enter field value"}
                />
              </Field>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={entry.customFields.length === 1}
                onClick={() => removeCustomField(customField.id)}
                aria-label={`Remove custom field row ${customFieldIndex + 1}`}
                className={isMobile ? "justify-self-end" : ""}
              >
                <Trash2 style={{ color: entry.customFields.length === 1 ? C.tertiary200 : S.error }} />
              </Button>
            </div>
          ))}
          <Button type="button" variant="outline" className="w-full border-dashed" onClick={addCustomField}>
            <Plus /> Add Additional Row
          </Button>
        </div>
      </SectionCard>

      {!manage && <>
        <Button type="button" variant="outline" className="w-full border-dashed" onClick={onAddEntry}><Plus /> Add Additional Employee Row</Button>
        <p className="text-[11.5px] text-center" style={{ color: C.tertiary600 }}>Employee {index + 1} is kept in this form while you add another entry.</p>
      </>}
    </div>
  );
}

/** Values from the employee form, keyed by field name (plus the chosen branch, division and business-unit names). */
export type EmployeeFormValues = Record<string, string>;

/**
 * The single employee form. Without `edit` it adds employees; with `edit` it opens the same form
 * prefilled for one existing employee and saves back to that record.
 */
export function AddEmployeePage({ branches, divisions, businessUnits, departments = [], teams = [], cadres = DEFAULT_CADRES, onCancel, onComplete, edit, bulkUploadMode = false, viewMode = "desktop", navigationControl, horizontalNavigation }: {
  branches: BranchRecord[];
  divisions: DivisionRecord[];
  businessUnits: BusinessUnitRecord[];
  departments?: NamedRecord[];
  teams?: NamedRecord[];
  /** Configured cadres and their steps, from the Cadre module. */
  cadres?: CadreRecord[];
  onCancel: () => void;
  onComplete: () => void;
  /** Edit an existing employee: the current values, and what to do with the saved values. */
  edit?: { employeeName: string; values: EmployeeFormValues; otherTeams?: string[]; onSave: (values: EmployeeFormValues) => void; /** "license": open scrolled to the Employee License field (Manage License). */ focus?: "license" };
  bulkUploadMode?: boolean;
  viewMode?: ViewMode;
  navigationControl?: ReactNode;
  horizontalNavigation?: ReactNode;
}) {
  const initialEntry = useRef(edit ? (() => {
    const entry = createEntry();
    const form = Object.fromEntries(Object.entries(edit.values).filter(([key, value]) => value && !["branchName", "divisionName", "businessUnitName", "departmentName", "teamName", "cadreLevel"].includes(key) && !key.startsWith("custom:"))) as FormState;
    const custom = Object.entries(edit.values).filter(([key, value]) => key.startsWith("custom:") && value).map(([key, value]) => createCustomField(key.slice(7), value));
    return { ...entry, form: { ...entry.form, ...form }, customFields: custom.length ? custom : entry.customFields, salaryOpen: Boolean(form.annualSalary) };
  })() : createEntry()).current;
  const editing = Boolean(edit);
  const editFocus = edit?.focus;
  // Manage License: the same edit form, scrolled to the Employee License field with the licence picker focused.
  useEffect(() => {
    if (editFocus !== "license") return;
    const frame = requestAnimationFrame(() => {
      const section = document.querySelector<HTMLElement>("[data-license-section]");
      section?.scrollIntoView({ block: "start", behavior: "smooth" });
      section?.querySelector<HTMLElement>("[data-slot='select-trigger'], button")?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [editFocus]);
  const [entries, setEntries] = useState<EmployeeEntry[]>([initialEntry]);
  const [expandedEntryId, setExpandedEntryId] = useState(initialEntry.id);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [uploadState, setUploadState] = useState<"idle" | "uploading" | "uploaded" | "error">("idle");
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  // Follows the preview size, or the real screen width when no preview size is set (as the sidebar does).
  const screenMode = useScreenViewMode(viewMode);
  const isMobile = screenMode === "mobile";

  const updateEntry = (updated: EmployeeEntry) => setEntries(current => current.map(entry => entry.id === updated.id ? updated : entry));
  const addEntry = () => {
    const next = createEntry();
    setEntries(current => [...current, next]);
    setExpandedEntryId(next.id);
  };
  const removeEntry = (id: string) => {
    setEntries(current => {
      const next = current.filter(entry => entry.id !== id);
      if (expandedEntryId === id) setExpandedEntryId(next[0]?.id ?? "");
      return next;
    });
  };

  const chooseFile = (selected: File | undefined) => {
    if (!selected) return;
    if (!selected.name.toLowerCase().endsWith(".xlsx")) {
      setFile(null);
      setFileError("Select a valid XLSX file.");
      setUploadState("idle");
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    setFile(selected);
    setFileError("");
    setUploadState("idle");
  };
  const removeFile = () => {
    setFile(null);
    setFileError("");
    setUploadState("idle");
    if (fileRef.current) fileRef.current.value = "";
  };
  const uploadFile = () => {
    if (!file) return;
    setFileError("");
    setUploadState("uploading");
    globalThis.setTimeout(() => {
      if (file.name.toLowerCase().includes("error")) {
        setUploadState("error");
        setFileError("The file could not be uploaded. Check the file and try again.");
        return;
      }
      setUploadState("uploaded");
      toast.success("Employee data file uploaded.");
    }, 800);
  };

  const uploadPanel = (
    <SectionCard title={bulkUploadMode ? "Bulk Employees Upload" : "Optional Mode of Invitation"}>
      <div className="rounded-xl border border-dashed border-border p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3 mb-3">
          <div>
            <div className="text-[13.5px] font-semibold" style={{ color: C.tertiary800 }}>Upload Employee Data</div>
            <p className="text-[12px] mt-1" style={{ color: C.tertiary600 }}>
              Complete the NotchHR template and upload it as an XLSX file.
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={downloadEmployeeTemplate}><Download /> Download Template</Button>
        </div>
        <Input ref={fileRef} type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className="hidden" onChange={event => chooseFile(event.target.files?.[0])} aria-label="Choose XLSX employee data file" />
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl" style={{ background: C.purple100 }}><FileSpreadsheet className="size-4" style={{ color: C.purple }} /></div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13px] font-semibold">{file?.name ?? "No XLSX file selected"}</div>
            <p className="text-[12px] mt-1" style={{ color: uploadState === "uploaded" ? S.success : uploadState === "error" ? S.error : C.tertiary400 }}>
              {uploadState === "uploaded"
                ? "Upload complete."
                : uploadState === "uploading"
                  ? "Uploading…"
                  : uploadState === "error"
                    ? "Upload failed. Replace the file or retry."
                    : "Select the completed NotchHR employee template."}
            </p>
            {fileError && <p className="text-[11.5px] text-destructive mt-1" role="alert">{fileError}</p>}
          </div>
          <Button type="button" variant="outline" size="sm" disabled={uploadState === "uploading"} onClick={() => fileRef.current?.click()}><Upload /> {file ? "Replace File" : "Select XLSX File"}</Button>
          {file && <Button type="button" variant="ghost" size="sm" disabled={uploadState === "uploading"} onClick={removeFile}><X /> Remove</Button>}
          {file && uploadState !== "uploaded" && (
            <Button type="button" size="sm" disabled={uploadState === "uploading"} onClick={uploadFile}>
              {uploadState === "uploading" ? <Loader2 className="animate-spin" /> : <Upload />}
              {uploadState === "uploading" ? "Uploading…" : uploadState === "error" ? "Retry Upload" : "Upload"}
            </Button>
          )}
        </div>
      </div>
    </SectionCard>
  );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const validated = entries.map(entry => ({ ...entry, errors: validateEntry(entry, editing) }));
    setEntries(validated);
    const firstInvalid = validated.find(entry => Object.keys(entry.errors).length > 0);
    if (firstInvalid) {
      setExpandedEntryId(firstInvalid.id);
      toast.error("Please correct the highlighted fields in each employee entry.");
      return;
    }
    setSubmitting(true);
    globalThis.setTimeout(() => {
      setSubmitting(false);
      if (edit) {
        const entry = entries[0];
        const nameOf = (records: Array<{ id: string; name: string }>, id = "") => records.find(record => record.id === id)?.name ?? "";
        edit.onSave({
          ...entry.form,
          branchName: nameOf(branches, entry.form.branch),
          divisionName: nameOf(divisions, entry.form.division),
          businessUnitName: nameOf(businessUnits, entry.form.businessUnit),
          departmentName: nameOf(departments, entry.form.department),
          teamName: nameOf(teams, entry.form.team),
          cadreLevel: cadres.find(cadre => cadre.name === entry.form.cadre)?.steps.find(step => step.name === entry.form.cadreStep)?.level ?? "",
          ...Object.fromEntries(entry.customFields.filter(field => field.label.trim() && field.value.trim()).map(field => ["custom:" + field.label.trim(), field.value.trim()])),
        });
        toast.success(`${edit.employeeName}'s record was updated.`);
      } else {
        toast.success(`${entries.length} employee ${entries.length === 1 ? "entry" : "entries"} submitted successfully.`);
      }
      onComplete();
    }, 600);
  };

  return (
    <div className={`h-full min-h-0 flex flex-col font-['Poppins'] text-foreground ${LIGHT_HOVER_SCOPE}`} style={{ background: C.bg }}>
      <div className={`flex-shrink-0 ${isMobile ? "px-3" : "px-6"} py-2`} style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 min-w-0">
            <Button type="button" variant="ghost" size="sm" onClick={onCancel}><ArrowLeft /> Back</Button>
            <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            <span className="text-[12px] font-bold" style={{ color: C.tertiary400 }}>{bulkUploadMode ? "Bulk Employees Upload" : editing ? "Edit Employee" : "Add Employee"}</span>
          </div>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>

      {bulkUploadMode ? (
        <div className={`flex-1 min-h-0 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`}>
          <div className="mb-4">
            <div className="text-[20px] font-bold leading-tight" style={{ color: C.tertiary800 }}>Bulk Employees Upload</div>
            <p className="text-[13px] mt-1.5" style={{ color: C.tertiary600 }}>Download the employee template, complete it offline, and upload the XLSX file.</p>
          </div>
          <div className="grid gap-4">
            {uploadPanel}
            <div className="flex justify-end rounded-xl border border-border p-3" style={{ background: C.white }}>
              <Button type="button" variant="outline" onClick={onCancel}>Back to Employee Overview</Button>
            </div>
          </div>
        </div>
      ) : (
      <form onSubmit={submit} className={`flex-1 min-h-0 overflow-y-auto ${FIELD_TEXT} ${isMobile ? "p-3" : "p-5"}`} noValidate>
        <div className="mb-4">
          <div className="text-[20px] font-bold leading-tight" style={{ color: C.tertiary800 }}>{editing ? "Edit Employee" : "Add Employee"}</div>
          <p className="text-[13px] mt-1.5" style={{ color: C.tertiary600 }}>{editing ? `Update ${edit!.employeeName}'s record. Saving changes this employee; it does not create a new one.` : "Complete one or more independent employee entries, then submit them together."}</p>
        </div>

        <div className="grid gap-4">
          {entries.map((entry, index) => {
            const expanded = expandedEntryId === entry.id;
            const name = `${entry.form.firstName ?? ""} ${entry.form.lastName ?? ""}`.trim();
            const summary = name || entry.form.companyEmail || "Details not started";
            const errorCount = Object.values(entry.errors).filter(Boolean).length;
            return (
              <Collapsible key={entry.id} open={expanded} onOpenChange={open => setExpandedEntryId(open ? entry.id : "")} className="overflow-hidden rounded-2xl border border-border" style={{ background: C.white }}>
                <div className="flex items-center gap-2 border-b border-border px-3 py-2">
                  <CollapsibleTrigger asChild>
                    <Button type="button" variant="ghost" className="h-auto min-w-0 flex-1 justify-start px-2 py-2 text-left">
                      <ChevronDown className={`size-4 flex-shrink-0 transition-transform ${expanded ? "rotate-180" : ""}`} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[14px] font-bold" style={{ color: C.tertiary800 }}>{editing ? edit!.employeeName : `Employee ${index + 1}`}</span>
                        <span className="block truncate text-[12px] font-normal mt-0.5" style={{ color: C.tertiary600 }}>{summary} · {entry.form.employeeType ? `${employmentTypeOf(entry.form.employeeType)} Employee` : "Select employee type"}</span>
                      </span>
                      {errorCount > 0 && <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-[11px] text-destructive">{errorCount} errors</span>}
                    </Button>
                  </CollapsibleTrigger>
                  {index > 0 && <Button type="button" variant="ghost" size="icon" onClick={() => removeEntry(entry.id)} aria-label={`Remove employee ${index + 1}`}><Trash2 /></Button>}
                </div>
                <CollapsibleContent>
                  <div className={`grid gap-4 ${isMobile ? "p-3" : "p-4"}`}>
                    <EmployeeEntryForm entry={entry} index={index} viewMode={screenMode} branches={branches} divisions={divisions} businessUnits={businessUnits} departments={departments} teams={teams} cadres={cadres} otherTeams={edit?.otherTeams} onChange={updateEntry} onAddEntry={addEntry} manage={editing} />
                  </div>
                </CollapsibleContent>
              </Collapsible>
            );
          })}

          {!editing && uploadPanel}

          <div className={`rounded-xl border border-border p-3 flex ${isMobile ? "flex-col-reverse" : "items-center justify-between"} gap-3`} style={{ background: C.white }}>
            <p className="text-[12px]" style={{ color: C.tertiary600 }}>Required fields are marked with an asterisk. Submissions are saved in this browser session.</p>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
              <Button type="submit" disabled={submitting}>{submitting ? <Loader2 className="animate-spin" /> : <CheckCircle2 />} {submitting ? (editing ? "Saving…" : "Submitting…") : editing ? "Save Changes" : entries.length > 1 ? `Add ${entries.length} Employees` : "Add Employee"}</Button>
            </div>
          </div>
        </div>
      </form>
      )}
    </div>
  );
}
