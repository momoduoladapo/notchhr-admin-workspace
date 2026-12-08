// Volunteering dialogs, with the fields, labels and buttons of the Test captures:
// "Set Up a Category", "Create Volunteering Event" and "Create Event". Form conventions follow the
// Attendance shift dialogs (Employee Module standard).
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { Button } from "../components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Switch } from "../components/ui/switch";
import { Textarea } from "../components/ui/textarea";
import { useEmployees } from "../employeeStore";
import { toast } from "../lib/toast";
import { C } from "../tokens";
import { fullName } from "../workforce";
import { UserPicker } from "../events/eventsUi";
import {
  ALL_EMPLOYEES, eligibilityLabel, eligibilityOptions, formatDate, formatMinutes, formatTime, useVolunteering, volunteeringActions,
  type Category, type EventRequest, type VolunteeringEvent,
} from "./volunteeringData";

const TEXT = C.tertiary400;
const CONTENT = "max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-2xl";
type Errors = Record<string, string>;

export function Field({ id, label, required, error, hint, children, className = "" }: { id: string; label: string; required?: boolean; error?: string; hint?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div className={`grid content-start gap-1.5 ${className}`}>
      <Label htmlFor={id} className="text-xs" style={{ color: C.tertiary800 }}>{label}{required && <span className="text-destructive"> *</span>}</Label>
      {children}
      {hint && <p className="text-[10px] leading-relaxed" style={{ color: TEXT }}>{hint}</p>}
      {error && <p className="text-xs text-destructive" role="alert">{error}</p>}
    </div>
  );
}

// ─── Set Up a Category ────────────────────────────────────────────────────────
export function CategoryDialog({ open, editing, onClose }: { open: boolean; editing?: Category | null; onClose: () => void }) {
  const { categories } = useVolunteering();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [active, setActive] = useState(true);
  const [errors, setErrors] = useState<Errors>({});
  useEffect(() => { if (open) { setName(editing?.name ?? ""); setDescription(editing?.description ?? ""); setActive(editing?.active ?? true); setErrors({}); } }, [open, editing]);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: Errors = {};
    if (!name.trim()) next.name = "Category Name is required.";
    else if (categories.some(item => item.id !== editing?.id && item.name.trim().toLowerCase() === name.trim().toLowerCase())) next.name = "A category with this name already exists.";
    if (!description.trim()) next.description = "Category Description is required.";
    setErrors(next);
    if (Object.keys(next).length) return;
    volunteeringActions.saveCategory({ name: name.trim(), description: description.trim(), active }, editing?.id);
    toast.success(editing ? "Category updated" : "Category created");
    onClose();
  };
  return (
    <Dialog open={open} onOpenChange={next => { if (!next) onClose(); }}>
      <DialogContent className="font-['Poppins'] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">{editing ? "Edit Category" : "Set Up a Category"}</DialogTitle>
          <DialogDescription className="text-xs">Fields marked * are required.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="grid gap-4">
          <Field id="category-name" label="Category Name" required error={errors.name}><Input id="category-name" value={name} onChange={e => setName(e.target.value)} placeholder="Enter Category Name" className="text-xs" aria-invalid={Boolean(errors.name)} /></Field>
          <Field id="category-description" label="Category Description" required error={errors.description}><Textarea id="category-description" value={description} onChange={e => setDescription(e.target.value)} className="min-h-20 text-xs" aria-invalid={Boolean(errors.description)} /></Field>
          <div className="flex items-center justify-between gap-3">
            <span><Label htmlFor="category-active" className="text-xs" style={{ color: C.tertiary800 }}>Status</Label><span className="block text-[10px]" style={{ color: TEXT }}>{active ? "Category is Active" : "Category is Inactive"}</span></span>
            <Switch id="category-active" checked={active} onCheckedChange={setActive} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">{editing ? "Save Changes" : "Submit"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Create Volunteering Event / Create Event ─────────────────────────────────
type Draft = {
  name: string; categoryId: string; eligibility: string; employeeIds: number[]; location: string; description: string;
  startDate: string; endDate: string; startTime: string; endTime: string; hours: string; minutes: string;
};
const emptyDraft = (): Draft => ({ name: "", categoryId: "", eligibility: ALL_EMPLOYEES, employeeIds: [], location: "", description: "", startDate: "", endDate: "", startTime: "", endTime: "", hours: "0", minutes: "0" });

/** Checks a draft. `forDraft` only needs a name, so unfinished events can be saved. */
export function validateEventDraft(draft: Draft, mode: "open" | "assigned", forDraft: boolean): Errors {
  const errors: Errors = {};
  if (!draft.name.trim()) errors.name = "Event Name is required.";
  const hours = Number(draft.hours || 0); const minutes = Number(draft.minutes || 0);
  if (!Number.isInteger(hours) || hours < 0 || hours > 999) errors.budget = "Hours must be a whole number from 0 to 999.";
  else if (!Number.isInteger(minutes) || minutes < 0 || minutes > 59) errors.budget = "Minutes must be a whole number from 0 to 59.";
  if (forDraft) return errors;
  if (mode === "assigned" && draft.employeeIds.length === 0) errors.employeeIds = "Select at least one employee.";
  if (!draft.categoryId) errors.categoryId = "Category is required.";
  if (mode === "open" && !draft.eligibility) errors.eligibility = "Choose who is eligible for this event.";
  if (!draft.location.trim()) errors.location = "Proposed Location is required.";
  if (!draft.description.trim()) errors.description = "Event Description is required.";
  if (!draft.startDate) errors.startDate = "Proposed Start Date is required.";
  if (!draft.endDate) errors.endDate = "Proposed End Date is required.";
  else if (draft.startDate && draft.endDate < draft.startDate) errors.endDate = "Proposed End Date cannot be before the Start Date.";
  if (!draft.startTime) errors.startTime = "Proposed Start Time is required.";
  if (!draft.endTime) errors.endTime = "Proposed End Time is required.";
  else if (draft.startTime && draft.startDate && draft.startDate === draft.endDate && draft.endTime <= draft.startTime) errors.endTime = "Proposed End Time must be after the Start Time on a one-day event.";
  return errors;
}

export function EventDialog({ open, mode, editing, editingGroup, onClose }: {
  open: boolean; mode: "open" | "assigned"; editing?: VolunteeringEvent | null; editingGroup?: EventRequest[] | null; onClose: () => void;
}) {
  const { categories } = useVolunteering();
  const employees = useEmployees();
  const eligibility = useMemo(() => eligibilityOptions(employees), [employees]);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [errors, setErrors] = useState<Errors>({});
  useEffect(() => {
    if (!open) return;
    setErrors({});
    const source = editing ?? editingGroup?.[0];
    if (!source) { setDraft(emptyDraft()); return; }
    setDraft({
      name: source.name, categoryId: source.categoryId, eligibility: editing?.eligibility ?? ALL_EMPLOYEES, employeeIds: editingGroup?.map(item => item.employeeId) ?? [],
      location: source.location, description: source.description, startDate: source.startDate, endDate: source.endDate, startTime: source.startTime, endTime: source.endTime,
      hours: String(Math.floor(source.budgetedMinutes / 60)), minutes: String(source.budgetedMinutes % 60),
    });
  }, [open, editing, editingGroup]);
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft(current => ({ ...current, [key]: value }));
  // Only active categories can be chosen; a category already on the record stays visible.
  const choices = categories.filter(item => item.active || item.id === draft.categoryId);
  const title = mode === "open" ? (editing ? "Edit Volunteering Event" : "Create Volunteering Event") : (editingGroup ? "Edit Event" : "Create Event");

  const save = (asDraft: boolean) => {
    const next = validateEventDraft(draft, mode, asDraft);
    setErrors(next);
    if (Object.keys(next).length) return;
    const common = {
      name: draft.name.trim(), categoryId: draft.categoryId, location: draft.location.trim(), description: draft.description.trim(),
      startDate: draft.startDate, endDate: draft.endDate, startTime: draft.startTime, endTime: draft.endTime,
      budgetedMinutes: Number(draft.hours || 0) * 60 + Number(draft.minutes || 0),
    };
    if (mode === "open") volunteeringActions.saveEvent({ ...common, eligibility: draft.eligibility, draft: asDraft }, editing?.id);
    else {
      if (asDraft && draft.employeeIds.length === 0) { setErrors({ employeeIds: "Select at least one employee to save this event." }); return; }
      volunteeringActions.saveRequestGroup({ ...common, status: asDraft ? "Draft" : "Approved" }, draft.employeeIds, editingGroup?.[0]?.groupId);
    }
    toast.success(asDraft ? "Saved as draft" : editing || editingGroup ? "Event updated" : "Event created");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={next => { if (!next) onClose(); }}>
      <DialogContent className={CONTENT}>
        <DialogHeader>
          <DialogTitle className="text-base">{title}</DialogTitle>
          <DialogDescription className="text-xs">Fields marked * are required. Save as Draft needs only the event name.</DialogDescription>
        </DialogHeader>
        <form onSubmit={event => { event.preventDefault(); save(false); }} noValidate className="grid gap-4 sm:grid-cols-2">
          {mode === "assigned" && (
            <Field id="event-employees" label="Select Specific Employees" required error={errors.employeeIds}>
              <UserPicker id="event-employees" employees={employees} value={draft.employeeIds} onChange={value => set("employeeIds", value)} placeholder="Select employees" />
            </Field>
          )}
          <Field id="event-name" label="Event Name" required error={errors.name}><Input id="event-name" value={draft.name} onChange={e => set("name", e.target.value)} placeholder="Enter event name" className="text-xs" aria-invalid={Boolean(errors.name)} /></Field>
          <Field id="event-category" label="Category" required error={errors.categoryId}>
            {choices.length === 0 ? (
              <div id="event-category" className="flex min-h-9 items-center rounded-md border border-dashed border-input px-3 text-xs" style={{ color: TEXT }}>No active categories yet. Set one up in Categories first.</div>
            ) : (
              <div className="relative">
                <Select value={draft.categoryId || undefined} onValueChange={value => set("categoryId", value)}>
                  <SelectTrigger id="event-category" className="w-full pr-9 text-xs" aria-invalid={Boolean(errors.categoryId)}><SelectValue placeholder="Select a category" /></SelectTrigger>
                  <SelectContent>{choices.map(item => <SelectItem key={item.id} value={item.id} className="text-xs">{item.name}{item.active ? "" : " (inactive)"}</SelectItem>)}</SelectContent>
                </Select>
                {draft.categoryId && <button type="button" className="absolute right-8 top-1/2 -translate-y-1/2 rounded p-0.5 hover:bg-accent" aria-label="Clear category" onClick={() => set("categoryId", "")}><X className="size-3.5" style={{ color: TEXT }} /></button>}
              </div>
            )}
          </Field>
          {mode === "open" && (
            <Field id="event-eligibility" label="Who is eligible for this event?" required error={errors.eligibility}>
              <Select value={draft.eligibility} onValueChange={value => set("eligibility", value)}>
                <SelectTrigger id="event-eligibility" className="w-full text-xs"><SelectValue /></SelectTrigger>
                <SelectContent className="max-h-72">{eligibility.map(option => <SelectItem key={option.value} value={option.value} className="text-xs">{option.label}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
          )}
          <Field id="event-location" label="Proposed Location" required error={errors.location} className={mode === "open" ? "sm:col-span-2" : ""}><Input id="event-location" value={draft.location} onChange={e => set("location", e.target.value)} placeholder="Enter event location" className="text-xs" aria-invalid={Boolean(errors.location)} /></Field>
          <Field id="event-description" label="Event Description" required error={errors.description} className="sm:col-span-2"><Textarea id="event-description" value={draft.description} onChange={e => set("description", e.target.value)} className="min-h-20 text-xs" aria-invalid={Boolean(errors.description)} /></Field>
          <Field id="event-start-date" label="Proposed Start Date" required error={errors.startDate}><Input id="event-start-date" type="date" value={draft.startDate} onChange={e => set("startDate", e.target.value)} className="text-xs" aria-invalid={Boolean(errors.startDate)} /></Field>
          <Field id="event-end-date" label="Proposed End Date" required error={errors.endDate}><Input id="event-end-date" type="date" min={draft.startDate || undefined} value={draft.endDate} onChange={e => set("endDate", e.target.value)} className="text-xs" aria-invalid={Boolean(errors.endDate)} /></Field>
          <Field id="event-start-time" label="Proposed Start Time" required error={errors.startTime}><Input id="event-start-time" type="time" value={draft.startTime} onChange={e => set("startTime", e.target.value)} className="text-xs" aria-invalid={Boolean(errors.startTime)} /></Field>
          <Field id="event-end-time" label="Proposed End Time" required error={errors.endTime}><Input id="event-end-time" type="time" value={draft.endTime} onChange={e => set("endTime", e.target.value)} className="text-xs" aria-invalid={Boolean(errors.endTime)} /></Field>
          <Field id="event-hours" label="Budgeted Time" error={errors.budget} className="sm:col-span-2">
            <div className="flex items-center gap-2">
              <span className="relative"><Input id="event-hours" type="number" min={0} value={draft.hours} onChange={e => set("hours", e.target.value)} className="w-24 pr-9 text-xs" aria-label="Budgeted hours" /><span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-semibold" style={{ color: TEXT }}>hrs</span></span>
              <span style={{ color: TEXT }}>:</span>
              <span className="relative"><Input type="number" min={0} max={59} value={draft.minutes} onChange={e => set("minutes", e.target.value)} className="w-24 pr-10 text-xs" aria-label="Budgeted minutes" /><span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-semibold" style={{ color: TEXT }}>mins</span></span>
            </div>
          </Field>
          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="button" variant="outline" onClick={() => save(true)}>Save as Draft</Button>
            <Button type="submit">{editing || editingGroup ? "Save Changes" : "Create Event"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── View ─────────────────────────────────────────────────────────────────────
export type ViewTarget = { kind: "category"; record: Category } | { kind: "event"; record: VolunteeringEvent } | { kind: "request"; record: EventRequest };

export function ViewDialog({ target, onClose }: { target: ViewTarget | null; onClose: () => void }) {
  const { categories, requests } = useVolunteering();
  const employees = useEmployees();
  const categoryName = (id: string) => categories.find(item => item.id === id)?.name ?? "—";
  let rows: Array<[string, string]> = [];
  if (target?.kind === "category") rows = [["Category Name", target.record.name], ["Category Description", target.record.description], ["Status", target.record.active ? "Active" : "Inactive"], ["Date Created", formatDate(target.record.createdAt)]];
  else if (target) {
    const r = target.record;
    const groupId = target.kind === "request" ? target.record.groupId : "";
    const people = target.kind === "request" ? requests.filter(item => item.groupId === groupId).map(item => employees.find(e => e.id === item.employeeId)).filter(Boolean).map(e => fullName(e!)).join(", ") : "";
    rows = [
      ["Event Name", r.name], ["Category", categoryName(r.categoryId)],
      target.kind === "event" ? ["Who is eligible", eligibilityLabel(target.record.eligibility)] : ["Employees", people],
      ["Proposed Location", r.location || "—"], ["Event Description", r.description || "—"],
      ["Proposed Dates", `${formatDate(r.startDate)} – ${formatDate(r.endDate)}`], ["Proposed Time", `${formatTime(r.startTime)} – ${formatTime(r.endTime)}`],
      ["Budgeted Time", formatMinutes(r.budgetedMinutes)], ["Created By", r.createdBy], ["Created At", formatDate(r.createdAt)],
    ];
  }
  return (
    <Dialog open={Boolean(target)} onOpenChange={next => { if (!next) onClose(); }}>
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-lg">
        <DialogHeader><DialogTitle className="text-base">{target?.kind === "category" ? "Category" : "Event"}</DialogTitle><DialogDescription className="text-xs">{target?.record.name}</DialogDescription></DialogHeader>
        <dl className="grid gap-3 text-xs">{rows.map(([label, value]) => <div key={label} className="grid gap-0.5"><dt className="text-[10px]" style={{ color: TEXT }}>{label}</dt><dd className="whitespace-pre-wrap break-words" style={{ color: C.tertiary800 }}>{value}</dd></div>)}</dl>
        <DialogFooter><Button type="button" onClick={onClose}>Close</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
