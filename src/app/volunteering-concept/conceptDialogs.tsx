// Volunteering Concept forms. Same fields, required markers and the same two save actions
// (Save as Draft, Create Event) as the Test forms; reorganised into short labelled sections, and the two
// Test entry points (Create Volunteering Event, Create Event) open the same form with the right
// "Who takes part" choice already selected.
import { useEffect, useMemo, useState, type FormEvent } from "react";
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
import { UserPicker } from "../events/eventsUi";
import { Segmented } from "../attendance-concept/ui/kit";
import { ALL_EMPLOYEES, eligibilityOptions } from "../volunteering/volunteeringData";
import { Field, validateEventDraft } from "../volunteering/volunteeringDialogs";
import { conceptActions, useConceptState, type CCategory, type CEvent } from "./conceptStore";

const TEXT = C.tertiary400;
type Errors = Record<string, string>;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <fieldset className="grid gap-3 rounded-lg border border-border p-3 sm:grid-cols-2"><legend className="px-1 text-[12px] font-semibold" style={{ color: TEXT }}>{title}</legend>{children}</fieldset>;
}

export function ConceptEventDialog({ open, initialKind, editing, onClose }: { open: boolean; initialKind: CEvent["kind"]; editing?: CEvent | null; onClose: () => void }) {
  const { categories, participation } = useConceptState();
  const employees = useEmployees();
  const eligibility = useMemo(() => eligibilityOptions(employees), [employees]);
  const [kind, setKind] = useState<CEvent["kind"]>(initialKind);
  const [draft, setDraft] = useState({ name: "", categoryId: "", eligibility: ALL_EMPLOYEES, employeeIds: [] as number[], location: "", description: "", startDate: "", endDate: "", startTime: "", endTime: "", hours: "0", minutes: "0" });
  const [errors, setErrors] = useState<Errors>({});
  useEffect(() => {
    if (!open) return;
    setErrors({}); setKind(editing?.kind ?? initialKind);
    setDraft(editing ? {
      name: editing.name, categoryId: editing.categoryId, eligibility: editing.eligibility, employeeIds: participation.filter(item => item.eventId === editing.id && item.source === "Admin").map(item => item.employeeId),
      location: editing.location, description: editing.description, startDate: editing.startDate, endDate: editing.endDate, startTime: editing.startTime, endTime: editing.endTime,
      hours: String(Math.floor(editing.budgetedMinutes / 60)), minutes: String(editing.budgetedMinutes % 60),
    } : { name: "", categoryId: "", eligibility: ALL_EMPLOYEES, employeeIds: [], location: "", description: "", startDate: "", endDate: "", startTime: "", endTime: "", hours: "0", minutes: "0" });
  }, [open, editing, initialKind]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = <K extends keyof typeof draft>(key: K, value: (typeof draft)[K]) => setDraft(current => ({ ...current, [key]: value }));
  const choices = categories.filter(item => item.active || item.id === draft.categoryId);
  const save = (asDraft: boolean) => {
    const next = validateEventDraft(draft, kind, asDraft);
    if (asDraft && kind === "assigned" && draft.employeeIds.length === 0) next.employeeIds = "Select at least one employee to save this event.";
    setErrors(next);
    if (Object.keys(next).length) return;
    conceptActions.saveEvent({
      name: draft.name.trim(), categoryId: draft.categoryId, kind, eligibility: kind === "open" ? draft.eligibility : ALL_EMPLOYEES, location: draft.location.trim(), description: draft.description.trim(),
      startDate: draft.startDate, endDate: draft.endDate, startTime: draft.startTime, endTime: draft.endTime, budgetedMinutes: Number(draft.hours || 0) * 60 + Number(draft.minutes || 0), draft: asDraft,
    }, kind === "assigned" ? draft.employeeIds : [], editing?.id);
    toast.success(asDraft ? "Saved as draft" : editing ? "Event updated" : kind === "open" ? "Volunteering event created. Eligible employees can now apply." : `Event created for ${draft.employeeIds.length} employee${draft.employeeIds.length > 1 ? "s" : ""}`);
    onClose();
  };
  return (
    <Dialog open={open} onOpenChange={next => { if (!next) onClose(); }}>
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-[16px]">{editing ? "Edit event" : kind === "open" ? "Create Volunteering Event" : "Create Event"}</DialogTitle>
          <DialogDescription className="text-[12px]">Fields marked * are required. Save as Draft needs only the event name.</DialogDescription>
        </DialogHeader>
        <form onSubmit={(event: FormEvent) => { event.preventDefault(); save(false); }} noValidate className="grid gap-4">
          <Section title="Who takes part">
            <div className="sm:col-span-2"><Segmented label="Who takes part" value={kind} onChange={setKind} options={[{ value: "open", label: "Open to eligible employees" }, { value: "assigned", label: "Specific employees" }]} /></div>
            {kind === "open" ? (
              <Field id="c-eligibility" label="Who is eligible for this event?" required className="sm:col-span-2" hint="Eligible employees see the event and can apply. You approve each application.">
                <Select value={draft.eligibility} onValueChange={value => set("eligibility", value)}>
                  <SelectTrigger id="c-eligibility" className="w-full text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent className="max-h-72">{eligibility.map(option => <SelectItem key={option.value} value={option.value} className="text-xs">{option.label}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
            ) : (
              <Field id="c-employees" label="Select Specific Employees" required error={errors.employeeIds} className="sm:col-span-2" hint="The selected employees are added as approved volunteers.">
                <UserPicker id="c-employees" employees={employees} value={draft.employeeIds} onChange={value => set("employeeIds", value)} placeholder="Select employees" />
              </Field>
            )}
          </Section>
          <Section title="About the event">
            <Field id="c-name" label="Event Name" required error={errors.name}><Input id="c-name" value={draft.name} onChange={e => set("name", e.target.value)} placeholder="Enter event name" className="text-xs" /></Field>
            <Field id="c-category" label="Category" required error={errors.categoryId}>
              <Select value={draft.categoryId || undefined} onValueChange={value => set("categoryId", value)}>
                <SelectTrigger id="c-category" className="w-full text-xs"><SelectValue placeholder="Select a category" /></SelectTrigger>
                <SelectContent>{choices.map(item => <SelectItem key={item.id} value={item.id} className="text-xs">{item.name}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field id="c-description" label="Event Description" required error={errors.description} className="sm:col-span-2"><Textarea id="c-description" value={draft.description} onChange={e => set("description", e.target.value)} className="min-h-16 text-xs" /></Field>
          </Section>
          <Section title="When and where">
            <Field id="c-location" label="Proposed Location" required error={errors.location} className="sm:col-span-2"><Input id="c-location" value={draft.location} onChange={e => set("location", e.target.value)} placeholder="Enter event location" className="text-xs" /></Field>
            <Field id="c-start-date" label="Proposed Start Date" required error={errors.startDate}><Input id="c-start-date" type="date" value={draft.startDate} onChange={e => set("startDate", e.target.value)} className="text-xs" /></Field>
            <Field id="c-end-date" label="Proposed End Date" required error={errors.endDate}><Input id="c-end-date" type="date" min={draft.startDate || undefined} value={draft.endDate} onChange={e => set("endDate", e.target.value)} className="text-xs" /></Field>
            <Field id="c-start-time" label="Proposed Start Time" required error={errors.startTime}><Input id="c-start-time" type="time" value={draft.startTime} onChange={e => set("startTime", e.target.value)} className="text-xs" /></Field>
            <Field id="c-end-time" label="Proposed End Time" required error={errors.endTime}><Input id="c-end-time" type="time" value={draft.endTime} onChange={e => set("endTime", e.target.value)} className="text-xs" /></Field>
            <Field id="c-hours" label="Budgeted Time" error={errors.budget} className="sm:col-span-2" hint="The time each volunteer is expected to give.">
              <div className="flex items-center gap-2">
                <Input id="c-hours" type="number" min={0} value={draft.hours} onChange={e => set("hours", e.target.value)} className="w-20 text-xs" aria-label="Budgeted hours" /><span className="text-[11px]" style={{ color: TEXT }}>hrs</span>
                <Input type="number" min={0} max={59} value={draft.minutes} onChange={e => set("minutes", e.target.value)} className="w-20 text-xs" aria-label="Budgeted minutes" /><span className="text-[11px]" style={{ color: TEXT }}>mins</span>
              </div>
            </Field>
          </Section>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="button" variant="outline" onClick={() => save(true)}>Save as Draft</Button>
            <Button type="submit">{editing ? "Save Changes" : "Create Event"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ConceptCategoryDialog({ open, editing, onClose }: { open: boolean; editing?: CCategory | null; onClose: () => void }) {
  const { categories } = useConceptState();
  const [name, setName] = useState(""); const [description, setDescription] = useState(""); const [active, setActive] = useState(true);
  const [errors, setErrors] = useState<Errors>({});
  useEffect(() => { if (open) { setName(editing?.name ?? ""); setDescription(editing?.description ?? ""); setActive(editing?.active ?? true); setErrors({}); } }, [open, editing]);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: Errors = {};
    if (!name.trim()) next.name = "Category Name is required.";
    else if (categories.some(item => item.id !== editing?.id && item.name.toLowerCase() === name.trim().toLowerCase())) next.name = "A category with this name already exists.";
    if (!description.trim()) next.description = "Category Description is required.";
    setErrors(next); if (Object.keys(next).length) return;
    conceptActions.saveCategory({ name: name.trim(), description: description.trim(), active }, editing?.id);
    toast.success(editing ? "Category updated" : "Category created"); onClose();
  };
  return (
    <Dialog open={open} onOpenChange={next => { if (!next) onClose(); }}>
      <DialogContent className="font-['Poppins'] sm:max-w-md">
        <DialogHeader><DialogTitle className="text-[16px]">{editing ? "Edit category" : "Set Up a Category"}</DialogTitle><DialogDescription className="text-[12px]">Fields marked * are required.</DialogDescription></DialogHeader>
        <form onSubmit={submit} noValidate className="grid gap-4">
          <Field id="cc-name" label="Category Name" required error={errors.name}><Input id="cc-name" value={name} onChange={e => setName(e.target.value)} placeholder="Enter Category Name" className="text-xs" /></Field>
          <Field id="cc-description" label="Category Description" required error={errors.description}><Textarea id="cc-description" value={description} onChange={e => setDescription(e.target.value)} className="min-h-20 text-xs" /></Field>
          <div className="flex items-center justify-between"><span><Label htmlFor="cc-active" className="text-xs">Status</Label><span className="block text-[11px]" style={{ color: TEXT }}>{active ? "Category is Active" : "Category is Inactive"}</span></span><Switch id="cc-active" checked={active} onCheckedChange={setActive} /></div>
          <DialogFooter><Button type="button" variant="outline" onClick={onClose}>Cancel</Button><Button type="submit">{editing ? "Save Changes" : "Submit"}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ReasonDialog({ open, count, onConfirm, onClose }: { open: boolean; count: number; onConfirm: (reason: string) => void; onClose: () => void }) {
  const [reason, setReason] = useState(""); const [error, setError] = useState("");
  useEffect(() => { if (open) { setReason(""); setError(""); } }, [open]);
  return (
    <Dialog open={open} onOpenChange={next => { if (!next) onClose(); }}>
      <DialogContent className="font-['Poppins'] sm:max-w-md">
        <DialogHeader><DialogTitle className="text-[16px]">Decline {count} request{count > 1 ? "s" : ""}?</DialogTitle><DialogDescription className="text-[12px]">The reason is shown to the employee.</DialogDescription></DialogHeader>
        <Field id="decline-reason" label="Reason" required error={error}><Textarea id="decline-reason" value={reason} onChange={e => setReason(e.target.value)} className="min-h-20 text-xs" /></Field>
        <DialogFooter><Button type="button" variant="outline" onClick={onClose}>Cancel</Button><Button type="button" onClick={() => { if (!reason.trim()) { setError("Enter a reason."); return; } onConfirm(reason.trim()); }}>Decline</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
