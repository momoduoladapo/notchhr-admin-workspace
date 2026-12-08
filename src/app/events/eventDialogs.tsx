// Create / edit / view dialogs for the Events module, following the Attendance shift dialogs
// (Employee Module form conventions). Fields and labels follow the Test captures.
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { CalendarDays, X } from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "../components/ui/alert-dialog";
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
import {
  ALL_EMPLOYEES_SCOPE, HOLIDAY_CATEGORIES, eventsActions, formatDate, formatDateTime, formatTime, parseReminderPeriods, plainText, sanitizeHtml, scopeLabel, scopeOptions, useEvents,
  type AnniversarySettings, type CompanyEvent, type EventTemplate, type HolidayCategory, type PublicHoliday,
} from "./eventsData";
import { RichTextEditor, TEXT, UserPicker } from "./eventsUi";

const CONTENT = "max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-lg";
type Errors = Record<string, string>;

function Field({ id, label, required, error, hint, children }: { id: string; label: string; required?: boolean; error?: string; hint?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id} className="text-xs" style={{ color: C.tertiary800 }}>{label}{required && <span className="text-destructive"> *</span>}</Label>
      {children}
      {hint && <p className="text-[10px] leading-relaxed" style={{ color: TEXT }}>{hint}</p>}
      {error && <p className="text-xs text-destructive" role="alert">{error}</p>}
    </div>
  );
}

/** Template select with a clear button, as in the captures. Lists the Event Templates created in this module. */
function TemplateSelect({ id, value, onChange, templates, placeholder = "Select Template", invalid }: { id: string; value: string; onChange: (id: string) => void; templates: EventTemplate[]; placeholder?: string; invalid?: boolean }) {
  if (!templates.length) {
    return <div id={id} className="flex h-9 items-center rounded-md border border-dashed border-input px-3 text-xs" style={{ color: TEXT }} aria-invalid={invalid || undefined}>No templates yet. Create one in Event Templates first.</div>;
  }
  return (
    <div className="relative">
      <Select value={value || undefined} onValueChange={onChange}>
        <SelectTrigger id={id} className="w-full pr-9 text-xs" aria-invalid={invalid || undefined}><SelectValue placeholder={placeholder} /></SelectTrigger>
        <SelectContent>{templates.map(template => <SelectItem key={template.id} value={template.id} className="text-xs">{template.name}</SelectItem>)}</SelectContent>
      </Select>
      {value && <button type="button" className="absolute right-8 top-1/2 -translate-y-1/2 rounded p-0.5 hover:bg-accent" aria-label="Clear template" onClick={() => onChange("")}><X className="size-3.5" style={{ color: TEXT }} /></button>}
    </div>
  );
}

function ScopeSelect({ id, value, onChange }: { id: string; value: string; onChange: (scope: string) => void }) {
  const employees = useEmployees();
  const options = useMemo(() => scopeOptions(employees), [employees]);
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} className="w-full text-xs"><SelectValue /></SelectTrigger>
      <SelectContent className="max-h-72">{options.map(option => <SelectItem key={option.value} value={option.value} className="text-xs">{option.label}</SelectItem>)}</SelectContent>
    </Select>
  );
}

function Illustration() {
  return <div className="flex justify-center py-1" aria-hidden="true"><span className="flex size-14 items-center justify-center rounded-full" style={{ background: C.purple100 }}><CalendarDays className="size-7" style={{ color: C.purple }} /></span></div>;
}

const required = (values: Record<string, string>, labels: Record<string, string>) => {
  const errors: Errors = {};
  for (const [key, label] of Object.entries(labels)) if (!String(values[key] ?? "").trim()) errors[key] = `${label} is required.`;
  return errors;
};

// ─── Company Event ────────────────────────────────────────────────────────────
type EventDraft = Omit<CompanyEvent, "id" | "createdAt">;
const emptyEvent = (): EventDraft => ({ name: "", templateId: "", description: "", scope: ALL_EMPLOYEES_SCOPE, location: "", startDate: "", endDate: "", startTime: "", endTime: "", notifyAt: "" });

export function CompanyEventDialog({ open, editing, onClose }: { open: boolean; editing?: CompanyEvent | null; onClose: () => void }) {
  const { templates } = useEvents();
  const [draft, setDraft] = useState<EventDraft>(emptyEvent);
  const [errors, setErrors] = useState<Errors>({});
  useEffect(() => { if (open) { setDraft(editing ? { ...editing } : emptyEvent()); setErrors({}); } }, [open, editing]);
  const set = <K extends keyof EventDraft>(key: K, value: EventDraft[K]) => setDraft(current => ({ ...current, [key]: value }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next = required(draft, { name: "Name", templateId: "Template", description: "Description", scope: "Assign Event To", location: "Location", startDate: "Start Date", endDate: "End Date", startTime: "Start Time", endTime: "End Time", notifyAt: "Notification Date and Time" });
    if (!next.endDate && draft.startDate && draft.endDate < draft.startDate) next.endDate = "End Date cannot be before Start Date.";
    if (!next.endTime && draft.startDate && draft.startDate === draft.endDate && draft.endTime <= draft.startTime) next.endTime = "End Time must be after Start Time on a single-day event.";
    setErrors(next);
    if (Object.keys(next).length) return;
    eventsActions.saveEvent({ ...draft, name: draft.name.trim(), description: draft.description.trim(), location: draft.location.trim() }, editing?.id);
    toast.success(editing ? "Company event updated" : "Company event created");
    onClose();
  };
  return (
    <Dialog open={open} onOpenChange={next => { if (!next) onClose(); }}>
      <DialogContent className={CONTENT}>
        <DialogHeader>
          <DialogTitle className="text-base">{editing ? "Edit Company Event" : "Create Company Event"}</DialogTitle>
          <DialogDescription className="text-xs">Fields marked * are required.</DialogDescription>
        </DialogHeader>
        <Illustration />
        <form onSubmit={submit} noValidate className="grid gap-4">
          <Field id="event-name" label="Name" required error={errors.name}><Input id="event-name" value={draft.name} onChange={e => set("name", e.target.value)} className="text-xs" aria-invalid={Boolean(errors.name)} /></Field>
          <Field id="event-template" label="Select Template" required error={errors.templateId}><TemplateSelect id="event-template" value={draft.templateId} onChange={value => set("templateId", value)} templates={templates} invalid={Boolean(errors.templateId)} /></Field>
          <Field id="event-description" label="Description" required error={errors.description}><Textarea id="event-description" value={draft.description} onChange={e => set("description", e.target.value)} className="min-h-20 text-xs" aria-invalid={Boolean(errors.description)} /></Field>
          <Field id="event-scope" label="Assign Event To" required error={errors.scope}><ScopeSelect id="event-scope" value={draft.scope} onChange={value => set("scope", value)} /></Field>
          <Field id="event-location" label="Location" required error={errors.location}><Input id="event-location" value={draft.location} onChange={e => set("location", e.target.value)} className="text-xs" aria-invalid={Boolean(errors.location)} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="event-start-date" label="Start Date" required error={errors.startDate}><Input id="event-start-date" type="date" value={draft.startDate} onChange={e => set("startDate", e.target.value)} className="text-xs" aria-invalid={Boolean(errors.startDate)} /></Field>
            <Field id="event-end-date" label="End Date" required error={errors.endDate}><Input id="event-end-date" type="date" min={draft.startDate || undefined} value={draft.endDate} onChange={e => set("endDate", e.target.value)} className="text-xs" aria-invalid={Boolean(errors.endDate)} /></Field>
            <Field id="event-start-time" label="Start Time" required error={errors.startTime}><Input id="event-start-time" type="time" value={draft.startTime} onChange={e => set("startTime", e.target.value)} className="text-xs" aria-invalid={Boolean(errors.startTime)} /></Field>
            <Field id="event-end-time" label="End Time" required error={errors.endTime}><Input id="event-end-time" type="time" value={draft.endTime} onChange={e => set("endTime", e.target.value)} className="text-xs" aria-invalid={Boolean(errors.endTime)} /></Field>
          </div>
          <Field id="event-notify" label="Notification Date and Time" required error={errors.notifyAt}><Input id="event-notify" type="datetime-local" value={draft.notifyAt} onChange={e => set("notifyAt", e.target.value)} className="text-xs" aria-invalid={Boolean(errors.notifyAt)} /></Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">{editing ? "Save Changes" : "Submit"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Public Holiday ───────────────────────────────────────────────────────────
type HolidayDraft = Omit<PublicHoliday, "id" | "createdAt">;
const emptyHoliday = (): HolidayDraft => ({ name: "", templateId: "", description: "", scope: ALL_EMPLOYEES_SCOPE, startDate: "", endDate: "", notifyAt: "" });

/** `withCategory` is used by the Events Concept only; the existing form has no category field. */
export function PublicHolidayDialog({ open, editing, onClose, withCategory = false }: { open: boolean; editing?: PublicHoliday | null; onClose: () => void; withCategory?: boolean }) {
  const { templates } = useEvents();
  const [draft, setDraft] = useState<HolidayDraft>(emptyHoliday);
  const [errors, setErrors] = useState<Errors>({});
  useEffect(() => { if (open) { setDraft(editing ? { ...editing } : emptyHoliday()); setErrors({}); } }, [open, editing]);
  const set = <K extends keyof HolidayDraft>(key: K, value: HolidayDraft[K]) => setDraft(current => ({ ...current, [key]: value }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next = required(draft as unknown as Record<string, string>, { name: "Name", templateId: "Template", description: "Description", scope: "Assign Event To", startDate: "Start Date", endDate: "End Date", notifyAt: "Notification Date and Time", ...(withCategory ? { category: "Holiday Category" } : {}) });
    if (!next.endDate && draft.startDate && draft.endDate < draft.startDate) next.endDate = "End Date cannot be before Start Date.";
    setErrors(next);
    if (Object.keys(next).length) return;
    eventsActions.saveHoliday({ ...draft, name: draft.name.trim(), description: draft.description.trim() }, editing?.id);
    toast.success(editing ? "Public holiday updated" : "Public holiday created");
    onClose();
  };
  return (
    <Dialog open={open} onOpenChange={next => { if (!next) onClose(); }}>
      <DialogContent className={CONTENT}>
        <DialogHeader>
          <DialogTitle className="text-base">{editing ? "Edit Public Holiday" : "Create Public Holiday"}</DialogTitle>
          <DialogDescription className="text-xs">Fields marked * are required.</DialogDescription>
        </DialogHeader>
        <Illustration />
        <form onSubmit={submit} noValidate className="grid gap-4">
          <Field id="holiday-name" label="Name" required error={errors.name}><Input id="holiday-name" value={draft.name} onChange={e => set("name", e.target.value)} className="text-xs" aria-invalid={Boolean(errors.name)} /></Field>
          {withCategory && (
            <Field id="holiday-category" label="Holiday Category" required error={errors.category}>
              <Select value={draft.category} onValueChange={value => set("category", value as HolidayCategory)}>
                <SelectTrigger id="holiday-category" className="w-full text-xs" aria-invalid={Boolean(errors.category)}><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>{HOLIDAY_CATEGORIES.map(category => <SelectItem key={category} value={category} className="text-xs">{category} Holiday</SelectItem>)}</SelectContent>
              </Select>
            </Field>
          )}
          <Field id="holiday-template" label="Select Template" required error={errors.templateId}><TemplateSelect id="holiday-template" value={draft.templateId} onChange={value => set("templateId", value)} templates={templates} invalid={Boolean(errors.templateId)} /></Field>
          <Field id="holiday-description" label="Description" required error={errors.description}><Textarea id="holiday-description" value={draft.description} onChange={e => set("description", e.target.value)} className="min-h-20 text-xs" aria-invalid={Boolean(errors.description)} /></Field>
          <Field id="holiday-scope" label="Assign Event To" required error={errors.scope}><ScopeSelect id="holiday-scope" value={draft.scope} onChange={value => set("scope", value)} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="holiday-start-date" label="Start Date" required error={errors.startDate}><Input id="holiday-start-date" type="date" value={draft.startDate} onChange={e => set("startDate", e.target.value)} className="text-xs" aria-invalid={Boolean(errors.startDate)} /></Field>
            <Field id="holiday-end-date" label="End Date" required error={errors.endDate}><Input id="holiday-end-date" type="date" min={draft.startDate || undefined} value={draft.endDate} onChange={e => set("endDate", e.target.value)} className="text-xs" aria-invalid={Boolean(errors.endDate)} /></Field>
          </div>
          <Field id="holiday-notify" label="Notification Date and Time" required error={errors.notifyAt}><Input id="holiday-notify" type="datetime-local" value={draft.notifyAt} onChange={e => set("notifyAt", e.target.value)} className="text-xs" aria-invalid={Boolean(errors.notifyAt)} /></Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">{editing ? "Save Changes" : "Submit"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Event Template ───────────────────────────────────────────────────────────
export function TemplateDialog({ open, editing, onClose }: { open: boolean; editing?: EventTemplate | null; onClose: () => void }) {
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [editorKey, setEditorKey] = useState(0);
  useEffect(() => { if (open) { setName(editing?.name ?? ""); setBody(editing?.body ?? ""); setErrors({}); setEditorKey(key => key + 1); } }, [open, editing]);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: Errors = {};
    if (!name.trim()) next.name = "Template Name is required.";
    if (!plainText(body)) next.body = "Message Body is required.";
    setErrors(next);
    if (Object.keys(next).length) return;
    eventsActions.saveTemplate({ name: name.trim(), body: sanitizeHtml(body) }, editing?.id);
    toast.success(editing ? "Event template updated" : "Event template created");
    onClose();
  };
  return (
    <Dialog open={open} onOpenChange={next => { if (!next) onClose(); }}>
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-base">{editing ? "Edit Event Template" : "Create Event Template"}</DialogTitle>
          <DialogDescription className="text-xs">Fields marked * are required.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="grid gap-4">
          <Field id="template-name" label="Template Name" required error={errors.name}><Input id="template-name" value={name} onChange={e => setName(e.target.value)} className="text-xs" aria-invalid={Boolean(errors.name)} /></Field>
          <Field id="template-body" label="Message Body" required error={errors.body}><RichTextEditor key={editorKey} id="template-body" value={body} onChange={setBody} invalid={Boolean(errors.body)} /></Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">{editing ? "Save Changes" : "Submit"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Anniversary Templates ────────────────────────────────────────────────────
const EMPTY_ANNIVERSARY: AnniversarySettings = { dobTemplateId: "", employmentTemplateId: "", weddingTemplateId: "", adminReminders: false, reminderRecipients: [], promotionReminders: true, promotionTemplateId: "", promotionPeriods: "", designatedRecipients: [] };

export function AnniversaryDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { templates, anniversary } = useEvents();
  const employees = useEmployees();
  const [draft, setDraft] = useState<AnniversarySettings>(EMPTY_ANNIVERSARY);
  const [errors, setErrors] = useState<Errors>({});
  useEffect(() => { if (open) { setDraft({ ...EMPTY_ANNIVERSARY, ...(anniversary ?? {}) }); setErrors({}); } }, [open, anniversary]);
  const set = <K extends keyof AnniversarySettings>(key: K, value: AnniversarySettings[K]) => setDraft(current => ({ ...current, [key]: value }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next = required(draft as unknown as Record<string, string>, { dobTemplateId: "Date of Birth Template", employmentTemplateId: "Employment Date Template", promotionTemplateId: "Promotion template" });
    const periods = parseReminderPeriods(draft.promotionPeriods);
    if (periods.error) next.promotionPeriods = periods.error;
    setErrors(next);
    if (Object.keys(next).length) return;
    eventsActions.saveAnniversary({ ...draft, promotionPeriods: periods.periods.join(", "), promotionReminders: periods.periods.length > 0 });
    toast.success("Anniversary templates saved");
    onClose();
  };
  const box = "grid gap-4 rounded border p-4";
  return (
    <Dialog open={open} onOpenChange={next => { if (!next) onClose(); }}>
      <DialogContent className={CONTENT}>
        <DialogHeader>
          <DialogTitle className="text-base">Anniversary Templates</DialogTitle>
          <DialogDescription className="text-xs">Choose the templates used for anniversary notifications. Fields marked * are required.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="grid gap-4">
          <Field id="anniv-dob" label="Date of Birth Template" required error={errors.dobTemplateId}><TemplateSelect id="anniv-dob" value={draft.dobTemplateId} onChange={value => set("dobTemplateId", value)} templates={templates} placeholder="Select Date of Birth Template" invalid={Boolean(errors.dobTemplateId)} /></Field>
          <Field id="anniv-employment" label="Employment Date Template" required error={errors.employmentTemplateId}><TemplateSelect id="anniv-employment" value={draft.employmentTemplateId} onChange={value => set("employmentTemplateId", value)} templates={templates} placeholder="Select Employment Date Template" invalid={Boolean(errors.employmentTemplateId)} /></Field>
          <Field id="anniv-wedding" label="Wedding Anniversary Template"><TemplateSelect id="anniv-wedding" value={draft.weddingTemplateId} onChange={value => set("weddingTemplateId", value)} templates={templates} placeholder="Select Wedding Anniversary Template" /></Field>
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="anniv-admin" className="text-xs" style={{ color: C.tertiary800 }}>Enable Reminders for Admins</Label>
            <Switch id="anniv-admin" checked={draft.adminReminders} onCheckedChange={value => set("adminReminders", value)} />
          </div>
          <fieldset className={box} style={{ borderColor: "#e4e6f6" }}>
            <legend className="px-1 text-[11px]" style={{ color: TEXT }}>Promotion reminders</legend>
            <Field id="anniv-promotion" label="Promotion template" required error={errors.promotionTemplateId}><TemplateSelect id="anniv-promotion" value={draft.promotionTemplateId} onChange={value => set("promotionTemplateId", value)} templates={templates} placeholder="Select promotion template" invalid={Boolean(errors.promotionTemplateId)} /></Field>
            <Field id="anniv-periods" label="Promotion reminder periods (days before)" error={errors.promotionPeriods}
              hint="Enter up to 20 unique day offsets between 1 and 3650, separated by commas. Leave blank to disable promotion reminders.">
              <Input id="anniv-periods" value={draft.promotionPeriods} onChange={e => set("promotionPeriods", e.target.value)} placeholder="e.g. 30, 7" className="text-xs" aria-invalid={Boolean(errors.promotionPeriods)} />
            </Field>
          </fieldset>
          <fieldset className={box} style={{ borderColor: "#e4e6f6" }}>
            <legend className="px-1 text-[11px]" style={{ color: TEXT }}>Reminder email recipients</legend>
            <Field id="anniv-recipients" label="Designated recipients"
              hint={<>Selected users receive probation, confirmation, and promotion reminder emails.<br />The employee’s line manager always receives these reminders and confirmation notices.</>}>
              <UserPicker id="anniv-recipients" employees={employees} value={draft.designatedRecipients} onChange={value => set("designatedRecipients", value)} />
            </Field>
          </fieldset>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">Submit</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── View and delete ──────────────────────────────────────────────────────────
export type ViewTarget = { kind: "event"; record: CompanyEvent } | { kind: "holiday"; record: PublicHoliday } | { kind: "template"; record: EventTemplate };

export function ViewRecordDialog({ target, onClose }: { target: ViewTarget | null; onClose: () => void }) {
  const { templates } = useEvents();
  const templateName = (id: string) => templates.find(item => item.id === id)?.name ?? "Template removed";
  const rows: Array<[string, React.ReactNode]> = !target ? [] : target.kind === "event" ? [
    ["Name", target.record.name], ["Template", templateName(target.record.templateId)], ["Description", target.record.description], ["Assignment Scope", scopeLabel(target.record.scope)],
    ["Location", target.record.location], ["Start", `${formatDate(target.record.startDate)}, ${formatTime(target.record.startTime)}`], ["End", `${formatDate(target.record.endDate)}, ${formatTime(target.record.endTime)}`], ["Notification", formatDateTime(target.record.notifyAt)],
  ] : target.kind === "holiday" ? [
    ["Name", target.record.name], ...(target.record.category ? [["Category", `${target.record.category} Holiday`] as [string, string]] : []), ["Template", templateName(target.record.templateId)], ["Description", target.record.description],
    ["Assignment Scope", scopeLabel(target.record.scope)], ["Start Date", formatDate(target.record.startDate)], ["End Date", formatDate(target.record.endDate)], ["Notification", formatDateTime(target.record.notifyAt)],
  ] : [
    ["Template Name", target.record.name], ["Creation Date", formatDate(target.record.createdAt)],
    ["Message Body", <div className="rounded border border-border p-2 [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5" dangerouslySetInnerHTML={{ __html: sanitizeHtml(target.record.body) }} />],
  ];
  const title = target?.kind === "event" ? "Company Event" : target?.kind === "holiday" ? "Public Holiday" : "Event Template";
  return (
    <Dialog open={Boolean(target)} onOpenChange={next => { if (!next) onClose(); }}>
      <DialogContent className={CONTENT}>
        <DialogHeader><DialogTitle className="text-base">{title}</DialogTitle><DialogDescription className="text-xs">{target?.record.name}</DialogDescription></DialogHeader>
        <dl className="grid gap-3 text-xs">
          {rows.map(([label, value]) => <div key={label} className="grid gap-0.5"><dt className="text-[10px]" style={{ color: TEXT }}>{label}</dt><dd className="whitespace-pre-wrap break-words" style={{ color: C.tertiary800 }}>{value}</dd></div>)}
        </dl>
        <DialogFooter><Button type="button" onClick={onClose}>Close</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ConfirmDelete({ open, title, description, onConfirm, onClose }: { open: boolean; title: string; description: string; onConfirm: () => void; onClose: () => void }) {
  return (
    <AlertDialog open={open} onOpenChange={next => { if (!next) onClose(); }}>
      <AlertDialogContent className="font-['Poppins']">
        <AlertDialogHeader><AlertDialogTitle className="text-base">{title}</AlertDialogTitle><AlertDialogDescription className="text-xs">{description}</AlertDialogDescription></AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction className="bg-destructive text-white hover:bg-destructive/90" onClick={onConfirm}>Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
