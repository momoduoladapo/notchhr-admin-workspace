import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, Check, ChevronRight, X } from "lucide-react";
import { EmployeeAvatar } from "./components/EmployeeAvatar";
import { EmployeePickerField, HeadPicker, type PickerNote } from "./EmployeePicker";
import { isActiveEmployee, useEmployees } from "./employeeStore";
import { EMPLOYEES, fullName } from "./workforce";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Label } from "./components/ui/label";
import { toast } from "./lib/toast";
import { C, type ViewMode } from "./tokens";
import { useScreenViewMode } from "./attendance-concept/ui/kit";

/** Records shared by Branches, Business Units, Divisions and Teams. */
/** `headId` is the employee who leads it (Head of Branch, Head of Team, …); unset means not assigned. */
export type StructureRecord = { id: string; name: string; dateAdded: string; employeeIds: string[]; headId?: string };

/** The head's name, or "Not assigned" if none is set or they are no longer an active member. */
export function structureHeadName(record: Pick<StructureRecord, "employeeIds" | "headId">): string {
  if (!record.headId || !record.employeeIds.includes(record.headId) || !isActiveEmployee(record.headId)) return "Not assigned";
  const head = EMPLOYEES.find(employee => String(employee.id) === record.headId);
  return head ? fullName(head) : "Not assigned";
}

/** Wording for one structure. Field help is adapted to that structure, following Add Department. */
export type StructureFormCopy = {
  /** e.g. "Branch", "Business Unit". */
  singular: string;
  /** Breadcrumb label of the listing page, e.g. "Branch", "Setup Teams". */
  listingLabel: string;
  /** Prefix for new record ids, e.g. "branch". */
  idPrefix: string;
  addIntro: string;
  editIntro: string;
  nameHelp: string;
  namePlaceholder: string;
  employeesHelp: string;
  /** e.g. "Head of Branch". */
  headLabel: string;
  headHelp: string;
};

export const STRUCTURE_FORM_COPY = {
  branch: {
    singular: "Branch",
    listingLabel: "Branch",
    idPrefix: "branch",
    addIntro: "Create a branch, give it a name, and choose the employees who work from it.",
    editIntro: "Update the branch name and the employees who work from it.",
    nameHelp: "The office or location this branch stands for, e.g. Lagos Head Office. Each branch name must be unique.",
    namePlaceholder: "Type branch name",
    employeesHelp: "People who work from this branch. Each person has one branch, so choosing someone from another branch moves them here when you save.",
    headLabel: "Head of Branch",
    headHelp: "Choose the person who leads this branch. Only active people in this branch can be chosen.",
  },
  businessUnit: {
    singular: "Business Unit",
    listingLabel: "Business Unit",
    idPrefix: "business-unit",
    addIntro: "Create a business unit, give it a name, and choose the employees who belong to it.",
    editIntro: "Update the business unit name and the employees who belong to it.",
    nameHelp: "The area of business this unit covers, e.g. Digital Products. Each business unit name must be unique.",
    namePlaceholder: "Type business unit name",
    employeesHelp: "People who belong to this business unit. Each person has one business unit, so choosing someone from another moves them here when you save.",
    headLabel: "Head of Business Unit",
    headHelp: "Choose the person who leads this business unit. Only active people in it can be chosen.",
  },
  division: {
    singular: "Division",
    listingLabel: "Division",
    idPrefix: "division",
    addIntro: "Create a division, give it a name, and choose the employees who belong to it.",
    editIntro: "Update the division name and the employees who belong to it.",
    nameHelp: "The name of the division, e.g. Commercial. Each division name must be unique.",
    namePlaceholder: "Type division name",
    employeesHelp: "People who belong to this division. Each person has one division, so choosing someone from another moves them here when you save.",
    headLabel: "Head of Division",
    headHelp: "Choose the person who leads this division. Only active people in it can be chosen.",
  },
  team: {
    singular: "Team",
    listingLabel: "Setup Teams",
    idPrefix: "team",
    addIntro: "Create a team, give it a name, and choose the employees who work in it.",
    editIntro: "Update the team name and the employees who work in it.",
    nameHelp: "The name people use for this team, e.g. Service Desk. Each team name must be unique.",
    namePlaceholder: "Type team name",
    employeesHelp: "People who work in this team. Someone can be in more than one team.",
    headLabel: "Head of Team",
    headHelp: "Choose the person who leads this team. Only active people in this team can be chosen.",
  },
} satisfies Record<string, StructureFormCopy>;

/**
 * Full-page Add/Edit form for Branches, Business Units, Divisions and Teams.
 * Add and Edit share this one layout; only the mode (empty vs prefilled, create vs update) differs.
 * Employees are chosen with the shared EmployeePicker (the same one Departments use); each page passes
 * a note for people who would move from another group, so its own assignment rule stays visible.
 */
export function StructureFormPage({
  copy,
  record,
  existing,
  employeeNote,
  onCancel,
  onSave,
  viewMode: previewMode = "desktop",
  navigationControl,
  horizontalNavigation,
}: {
  copy: StructureFormCopy;
  /** The record being edited, or null to add a new one. */
  record: StructureRecord | null;
  /** All records of this structure, used for the unique-name rule. */
  existing: StructureRecord[];
  /** Extra line in the picker, e.g. who is in another branch and will move here. */
  employeeNote?: PickerNote;
  onCancel: () => void;
  onSave: (record: StructureRecord) => void;
  viewMode?: ViewMode;
  navigationControl?: ReactNode;
  horizontalNavigation?: ReactNode;
}) {
  const viewMode = useScreenViewMode(previewMode);
  const editing = Boolean(record);
  const [name, setName] = useState(record?.name ?? "");
  const [employeeIds, setEmployeeIds] = useState<string[]>(record?.employeeIds ?? []);
  const [headId, setHeadId] = useState<string | null>(record?.headId ?? null);
  const [error, setError] = useState("");
  const employees = useEmployees();
  const memberIds = useMemo(() => [...new Set(employeeIds)].map(Number), [employeeIds]);
  // The head must be an active member; if they are removed or inactive, the field goes back to "Not assigned".
  const validHead = headId !== null && employees.some(employee => String(employee.id) === headId && memberIds.includes(employee.id) && employee.status === "Active Employee") ? headId : null;
  const chosen = useMemo(() => employees.filter(employee => memberIds.includes(employee.id)), [employees, memberIds]);
  const removeEmployee = (id: number) => setEmployeeIds(current => current.filter(item => item !== String(id)));
  const isMobile = viewMode === "mobile";
  const lower = copy.singular.toLowerCase();
  const fieldId = `${copy.idPrefix}-name`;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const normalizedName = name.trim().replace(/\s+/g, " ");
    if (!normalizedName) {
      setError(`${copy.singular} Name is required.`);
      return;
    }
    if (existing.some(item => item.id !== record?.id && item.name.toLowerCase() === normalizedName.toLowerCase())) {
      setError(`A ${lower} with this name already exists.`);
      return;
    }
    const currentDate = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date());
    onSave({
      id: record?.id ?? `${copy.idPrefix}-${Date.now()}`,
      name: normalizedName,
      employeeIds: [...new Set(employeeIds)],
      dateAdded: record?.dateAdded ?? currentDate,
      ...(validHead ? { headId: validHead } : {}),
    });
    toast.success(editing ? `${copy.singular} updated successfully.` : `${copy.singular} added successfully.`);
  };

  return (
    <div className="h-full min-h-0 flex flex-col font-['Poppins']" style={{ background: C.bg }}>
      <div className={`flex-shrink-0 ${isMobile ? "px-3" : "px-6"} py-2`} style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
            <Button type="button" variant="soft" size="sm" className="mr-1 rounded-full px-3 text-[11px]" onClick={onCancel} aria-label={`Back to ${copy.listingLabel}`}>
              <ArrowLeft /> Back
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={onCancel} className="h-7 px-1.5 text-[10px]">{copy.listingLabel}</Button>
            <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            <span className="text-[12px] font-bold" style={{ color: C.tertiary400 }}>{editing ? `Edit ${copy.singular}` : `New ${copy.singular}`}</span>
          </div>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>

      <form onSubmit={submit} className={`flex-1 min-h-0 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`} noValidate aria-label={editing ? `Edit ${copy.singular}` : `Add ${copy.singular}`}>
        <div className="mb-4">
          <h1 className="text-[18px] font-bold leading-tight" style={{ color: C.tertiary400 }}>{editing ? `Edit ${copy.singular}` : `Add ${copy.singular}`}</h1>
          <p className="text-[11px] mt-1" style={{ color: C.tertiary400 }}>{editing ? copy.editIntro : copy.addIntro}</p>
        </div>

        <section className="rounded-2xl border border-border p-4 mb-4" style={{ background: C.white }}>
          <div className="text-[13px] font-bold mb-4" style={{ color: C.tertiary400 }}>{copy.singular} Information</div>
          <div className={`grid gap-4 [&>*]:min-w-0 ${isMobile ? "grid-cols-1" : "grid-cols-2"}`}>
            <div className="grid gap-2 content-start">
              <Label htmlFor={fieldId} className="text-[10px]">{copy.singular} Name <span className="text-destructive">*</span></Label>
              <Input
                id={fieldId}
                value={name}
                onChange={event => {
                  setName(event.target.value);
                  if (error) setError("");
                }}
                placeholder={copy.namePlaceholder}
                maxLength={100}
                aria-invalid={Boolean(error)}
                aria-describedby={`${fieldId}-help`}
              />
              {error
                ? <p className="text-[10px] text-destructive" role="alert">{error}</p>
                : <p id={`${fieldId}-help`} className="text-[9px]" style={{ color: C.tertiary400 }}>{copy.nameHelp}</p>}
            </div>
            <div className="grid gap-2 content-start">
              <Label htmlFor={`${copy.idPrefix}-size`} className="text-[10px]">{copy.singular} Size</Label>
              <Input id={`${copy.idPrefix}-size`} value={new Set(employeeIds).size} readOnly aria-readonly="true" />
              <p className="text-[9px]" style={{ color: C.tertiary400 }}>Counts the people you choose. It updates by itself.</p>
            </div>
            <div className="grid gap-2 content-start">
              <Label htmlFor={`${copy.idPrefix}-employees`} className="text-[10px]">Add Employee(s)</Label>
              <EmployeePickerField id={`${copy.idPrefix}-employees`} selectedIds={memberIds} onConfirm={ids => setEmployeeIds(ids.map(String))} unitKind={lower} unitLabel={name.trim() || `this ${lower}`} note={employeeNote} viewMode={previewMode} />
              <p className="text-[9px]" style={{ color: C.tertiary400 }}>{copy.employeesHelp}</p>
            </div>
            <div className="grid gap-2 content-start">
              <Label htmlFor={`${copy.idPrefix}-head`} className="text-[10px]">{copy.headLabel}</Label>
              <HeadPicker id={`${copy.idPrefix}-head`} label={copy.headLabel} memberIds={memberIds} value={validHead === null ? null : Number(validHead)} onChange={id => setHeadId(id === null ? null : String(id))} />
              <p className="text-[9px]" style={{ color: C.tertiary400 }}>{copy.headHelp}</p>
            </div>
          </div>
          {chosen.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label={`People in this ${lower}`}>
              {chosen.map(employee => (
                <li key={employee.id} className="flex items-center gap-1 rounded-full border border-border py-1 pl-2.5 pr-1" style={{ background: C.tertiary50 }}>
                  <EmployeeAvatar name={fullName(employee)} className="size-5" />
                  <span className="text-[9px] font-medium">{fullName(employee)}</span>
                  <Button type="button" variant="ghost" size="icon" className="size-5 rounded-full" onClick={() => removeEmployee(employee.id)} aria-label={`Remove ${fullName(employee)}`}><X className="size-3" /></Button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className={`rounded-2xl border border-border p-4 flex ${isMobile ? "flex-col-reverse" : "items-center justify-between"} gap-3`} style={{ background: C.white }}>
          <p className="text-[10px]" style={{ color: C.tertiary400 }}>Changes are saved in this browser session.</p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
            <Button type="submit"><Check /> {editing ? "Save Changes" : `Create ${copy.singular}`}</Button>
          </div>
        </div>
      </form>
    </div>
  );
}
