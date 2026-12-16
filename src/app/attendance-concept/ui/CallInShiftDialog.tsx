// Request Call In Shift: Employee Name*, Start Time*, End Time*, Date*, Reason For call in, Submit.
// Opened from the Attendance Overview and Shift Management (Create Call In Shift).
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "../../components/ui/popover";
import { Textarea } from "../../components/ui/textarea";
import { toast } from "../../lib/toast";
import { C } from "../../tokens";
import { DEMO_DATE } from "../calc/schedule";
import { useConcept } from "../state/conceptStore";
import { clock12, newSetupId, useShiftSetup } from "../state/shiftSetup";
import { TEXT } from "./kit";

const FIELD = "h-10 text-[13px]";
type Errors = Partial<Record<"employee" | "start" | "end" | "date", string>>;

export function CallInShiftDialog() {
  const { engine } = useConcept();
  const { callInOpen, setCallInOpen, addCallIn } = useShiftSetup();
  const [employeeId, setEmployeeId] = useState<number | null>(null);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [pickerOpen, setPickerOpen] = useState(false);
  const [query, setQuery] = useState("");
  useEffect(() => { if (callInOpen) { setEmployeeId(null); setStart(""); setEnd(""); setDate(""); setReason(""); setErrors({}); setQuery(""); } }, [callInOpen]);
  // People employed on the snapshot date can be called in.
  const people = useMemo(() => engine.dataset.employees.filter(e => e.joinDate <= DEMO_DATE && !(e.exitDate && e.exitDate < DEMO_DATE) && !(e.inactiveSince && e.inactiveSince <= DEMO_DATE)).sort((a, b) => a.name.localeCompare(b.name)), [engine]);
  const matches = useMemo(() => { const q = query.trim().toLowerCase(); return (q ? people.filter(e => e.name.toLowerCase().includes(q) || e.staffId.toLowerCase().includes(q) || e.department.toLowerCase().includes(q)) : people).slice(0, 50); }, [people, query]);
  const selected = employeeId === null ? null : engine.employeeById.get(employeeId) ?? null;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const e: Errors = {};
    if (!selected) e.employee = "Employee Name is required.";
    if (!start) e.start = "Start Time is required.";
    if (!end) e.end = "End Time is required.";
    else if (start && start === end) e.end = "End Time must differ from Start Time.";
    if (!date) e.date = "Date is required.";
    setErrors(e);
    if (Object.keys(e).length) { setTimeout(() => (document.querySelector("[data-call-in] [aria-invalid=true]") as HTMLElement | null)?.focus(), 0); return; }
    addCallIn({ id: newSetupId("call-in"), employeeId: selected!.id, date, start, end, reason: reason.trim(), status: "Pending", requestedOn: DEMO_DATE });
    toast.success(`Call in shift requested for ${selected!.name}, ${clock12(start)} – ${clock12(end)}.`);
    setCallInOpen(false);
  };
  const label = (id: string, text: string, required = true) => <Label htmlFor={id} className="text-[12px] font-semibold" style={{ color: C.tertiary800 }}>{text}{required && <span className="text-destructive"> *</span>}</Label>;
  const error = (id: string, text?: string) => text ? <p id={`${id}-error`} className="text-[11.5px] text-destructive" role="alert">{text}</p> : null;

  return (
    <Dialog open={callInOpen} onOpenChange={setCallInOpen}>
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-lg" data-call-in>
        <DialogHeader>
          <DialogTitle className="text-[16px]">Request Call In Shift</DialogTitle>
          <DialogDescription className="text-[12px]">Call an employee in to work outside their usual shift.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="grid gap-4">
          <div className="grid gap-1.5">
            {label("call-in-employee", "Employee Name")}
            <Popover open={pickerOpen} onOpenChange={setPickerOpen}>
              <PopoverTrigger asChild>
                <button id="call-in-employee" type="button" role="combobox" aria-expanded={pickerOpen} aria-invalid={Boolean(errors.employee) || undefined} aria-describedby={errors.employee ? "call-in-employee-error" : undefined}
                  className={`${FIELD} flex w-full items-center justify-between rounded-md border border-input bg-white px-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-[invalid=true]:border-destructive`}>
                  <span className={selected ? "" : "text-muted-foreground"}>{selected ? `${selected.name} · ${selected.staffId}` : "Select employee"}</span><ChevronDown className="size-4 opacity-60" aria-hidden="true" />
                </button>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] p-2 font-['Poppins']">
                <div className="relative mb-2">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 opacity-50" aria-hidden="true" />
                  <Input autoFocus value={query} onChange={event => setQuery(event.target.value)} placeholder="Search by name, staff ID or department" aria-label="Search employees" className="h-9 pl-8 text-[13px]" />
                </div>
                <ul role="listbox" aria-label="Employees" className="max-h-60 overflow-y-auto">
                  {matches.length === 0 ? <li className="px-2 py-3 text-[12px]" style={{ color: TEXT }}>No employees match “{query}”.</li> : matches.map(person => (
                    <li key={person.id} role="option" aria-selected={person.id === employeeId}>
                      <button type="button" className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-[13px] hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                        onClick={() => { setEmployeeId(person.id); setPickerOpen(false); setErrors(current => ({ ...current, employee: undefined })); }}>
                        <span className="min-w-0"><span className="block truncate font-semibold">{person.name}</span><span className="block truncate text-[11.5px]" style={{ color: TEXT }}>{person.staffId} · {person.department}</span></span>
                        {person.id === employeeId && <Check className="size-4 flex-shrink-0" aria-hidden="true" />}
                      </button>
                    </li>
                  ))}
                </ul>
                {matches.length === 50 && <p className="px-2 pt-1 text-[11px]" style={{ color: TEXT }}>Showing the first 50. Type to narrow the list.</p>}
              </PopoverContent>
            </Popover>
            {error("call-in-employee", errors.employee)}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              {label("call-in-start", "Start Time")}
              <Input id="call-in-start" type="time" value={start} onChange={event => { setStart(event.target.value); setErrors(current => ({ ...current, start: undefined, end: undefined })); }} aria-invalid={Boolean(errors.start) || undefined} aria-describedby={errors.start ? "call-in-start-error" : "call-in-start-hint"} className={FIELD} />
              {errors.start ? error("call-in-start", errors.start) : <p id="call-in-start-hint" className="text-[11.5px]" style={{ color: TEXT }}>For example, 8:00 AM</p>}
            </div>
            <div className="grid gap-1.5">
              {label("call-in-end", "End Time")}
              <Input id="call-in-end" type="time" value={end} onChange={event => { setEnd(event.target.value); setErrors(current => ({ ...current, end: undefined })); }} aria-invalid={Boolean(errors.end) || undefined} aria-describedby={errors.end ? "call-in-end-error" : "call-in-end-hint"} className={FIELD} />
              {errors.end ? error("call-in-end", errors.end) : <p id="call-in-end-hint" className="text-[11.5px]" style={{ color: TEXT }}>For example, 8:00 AM</p>}
            </div>
          </div>
          <div className="grid gap-1.5">
            {label("call-in-date", "Date")}
            <Input id="call-in-date" type="date" value={date} placeholder="mm/dd/yyyy" onChange={event => { setDate(event.target.value); setErrors(current => ({ ...current, date: undefined })); }} aria-invalid={Boolean(errors.date) || undefined} aria-describedby={errors.date ? "call-in-date-error" : undefined} className={FIELD} />
            {error("call-in-date", errors.date)}
          </div>
          <div className="grid gap-1.5">
            {label("call-in-reason", "Reason For call in", false)}
            <Textarea id="call-in-reason" value={reason} maxLength={300} rows={3} onChange={event => setReason(event.target.value)} className="text-[13px]" />
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => setCallInOpen(false)}>Cancel</Button>
            <Button type="submit">Submit</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
