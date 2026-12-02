import { useEffect, useState, type FormEvent } from "react";
import { Moon, Plus, Trash2 } from "lucide-react";
import { Button } from "../components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { toast } from "../lib/toast";
import {
  formatDay, formatTime, isOvernight, localIsoToday, newId, useAttendance,
  type ShiftFor, type ShiftTemplate, type ShiftType,
} from "./attendanceData";
import { TEXT } from "./attendanceUi";

const NO_CATEGORY = "__none__";

export function shiftTimes(template: Pick<ShiftTemplate, "start" | "end">) {
  return `${formatTime(template.start)} – ${formatTime(template.end)}${isOvernight(template) ? " (overnight)" : ""}`;
}

export function ShiftTemplateDialog({ open, template, onOpenChange }: { open: boolean; template: ShiftTemplate | null; onOpenChange: (open: boolean) => void }) {
  const { state, update } = useAttendance();
  const [name, setName] = useState("");
  const [type, setType] = useState<ShiftType>("Regular");
  const [shiftFor, setShiftFor] = useState<ShiftFor>("Employees");
  const [category, setCategory] = useState(NO_CATEGORY);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [error, setError] = useState("");
  const blockNames = state.settings.shiftBlockNames;

  useEffect(() => {
    if (!open) return;
    setName(template?.name ?? "");
    setType(template?.type ?? "Regular");
    setShiftFor(template?.shiftFor ?? "Employees");
    setCategory(template?.categoryName || NO_CATEGORY);
    setStart(template?.start ?? "");
    setEnd(template?.end ?? "");
    setError("");
  }, [open, template]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const cleanName = name.trim().replace(/\s+/g, " ");
    if (!cleanName) return setError("Template Name is required.");
    if (state.templates.some(item => item.id !== template?.id && item.name.toLowerCase() === cleanName.toLowerCase())) return setError("A shift template with this name already exists.");
    if (!start || !end) return setError("Shift Start and Shift End are required.");
    if (start === end) return setError("Shift Start and Shift End cannot be the same time.");
    if (shiftFor === "Shift Block" && category === NO_CATEGORY) return setError("Select the shift block this template is for.");
    const saved: ShiftTemplate = {
      id: template?.id ?? newId("shift"),
      name: cleanName,
      type,
      shiftFor,
      categoryName: category === NO_CATEGORY ? "" : category,
      start,
      end,
      createdAt: template?.createdAt ?? localIsoToday(),
    };
    update("templates", current => template ? current.map(item => item.id === saved.id ? saved : item) : [saved, ...current]);
    toast.success(template ? "Shift template updated." : "Shift template created.");
    onOpenChange(false);
  };

  const field = (id: string, label: string, control: React.ReactNode, required = true) => (
    <div className="grid gap-1.5">
      <Label htmlFor={id} className="text-xs">{label}{required && <span className="text-destructive"> *</span>}</Label>
      {control}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base">{template ? "Edit Shift Template" : "Create Shift Template"}</DialogTitle>
          <DialogDescription className="text-xs">Saved templates can be assigned to employees from Calendar & Assignment.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4" noValidate>
          {field("shift-name", "Template Name", <Input id="shift-name" value={name} maxLength={80} placeholder="Enter template name" onChange={event => { setName(event.target.value); setError(""); }} />)}
          <div className="grid gap-4 sm:grid-cols-2">
            {field("shift-type", "Type", (
              <Select value={type} onValueChange={value => setType(value as ShiftType)}>
                <SelectTrigger id="shift-type" className="w-full text-xs"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="Regular" className="text-xs">Regular</SelectItem><SelectItem value="Call-in" className="text-xs">Call-in</SelectItem></SelectContent>
              </Select>
            ))}
            {field("shift-for", "Shift For", (
              <Select value={shiftFor} onValueChange={value => { setShiftFor(value as ShiftFor); setError(""); }}>
                <SelectTrigger id="shift-for" className="w-full text-xs"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="Employees" className="text-xs">Employees</SelectItem><SelectItem value="Shift Block" className="text-xs">Shift Block</SelectItem></SelectContent>
              </Select>
            ))}
          </div>
          {field("shift-category", "Category Name", (
            <Select value={category} onValueChange={value => { setCategory(value); setError(""); }}>
              <SelectTrigger id="shift-category" className="w-full text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value={NO_CATEGORY} className="text-xs">No category</SelectItem>
                {blockNames.map(blockName => <SelectItem key={blockName} value={blockName} className="text-xs">{blockName}</SelectItem>)}
              </SelectContent>
            </Select>
          ), shiftFor === "Shift Block")}
          {blockNames.length === 0 && <p className="-mt-2 text-[10px]" style={{ color: TEXT }}>Category names come from the shift block names in Attendance Settings.</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            {field("shift-start", "Shift Start", <Input id="shift-start" type="time" value={start} onChange={event => { setStart(event.target.value); setError(""); }} />)}
            {field("shift-end", "Shift End", <Input id="shift-end" type="time" value={end} onChange={event => { setEnd(event.target.value); setError(""); }} />)}
          </div>
          {start && end && start !== end && isOvernight({ start, end }) && (
            <p className="-mt-2 flex items-center gap-1.5 text-[10px]" style={{ color: TEXT }}><Moon className="size-3" /> This shift ends the next day and is marked as overnight.</p>
          )}
          {error && <p className="text-xs text-destructive" role="alert">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">{template ? "Save Changes" : "Create Template"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Assign a shift template to an employee on a date. Used by the calendar (date fixed)
// and by Employee Attendance Rate (employee fixed).
export function AssignShiftDialog({ open, date: fixedDate, employeeId: fixedEmployee, onOpenChange, onCreateTemplate }: {
  open: boolean;
  date?: string | null;
  employeeId?: string | null;
  onOpenChange: (open: boolean) => void;
  onCreateTemplate: () => void;
}) {
  const { state, update } = useAttendance();
  const [date, setDate] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setDate(fixedDate ?? "");
    setEmployeeId(fixedEmployee ?? "");
    setTemplateId("");
    setError("");
  }, [open, fixedDate, fixedEmployee]);

  const dayAssignments = date ? state.assignments.filter(item => item.date === date) : [];
  const nameOf = (id: string) => state.roster.find(employee => employee.id === id)?.name ?? "Unknown employee";
  const templateOf = (id: string) => state.templates.find(template => template.id === id);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!date) return setError("Select a date.");
    if (!employeeId) return setError("Select an employee.");
    if (!templateId) return setError("Select a shift.");
    if (state.assignments.some(item => item.date === date && item.employeeId === employeeId)) return setError(`${nameOf(employeeId)} already has a shift on ${formatDay(date)}.`);
    update("assignments", current => [...current, { id: newId("assign"), date, employeeId, templateId }]);
    toast.success(`Shift assigned to ${nameOf(employeeId)} on ${formatDay(date)}.`);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">Assign Shift</DialogTitle>
          <DialogDescription className="text-xs">{fixedDate ? formatDay(fixedDate) : fixedEmployee ? nameOf(fixedEmployee) : "Choose a date, employee and shift."}</DialogDescription>
        </DialogHeader>

        {fixedDate && (
          <div className="rounded-lg border border-border p-3">
            <div className="mb-2 text-[11px] font-semibold" style={{ color: TEXT }}>Assigned Employee</div>
            {dayAssignments.length === 0 ? <p className="text-[11px]" style={{ color: TEXT }}>None</p> : (
              <ul className="grid gap-1.5">
                {dayAssignments.map(item => {
                  const template = templateOf(item.templateId);
                  return (
                    <li key={item.id} className="flex items-center justify-between gap-2 text-[11px]" style={{ color: TEXT }}>
                      <span className="min-w-0"><span className="font-semibold">{nameOf(item.employeeId)}</span>{template && <span className="block text-[10px]">{template.name} · {shiftTimes(template)}</span>}</span>
                      <Button type="button" variant="ghost" size="icon" className="size-7" aria-label={`Remove ${nameOf(item.employeeId)} from ${formatDay(item.date)}`} onClick={() => {
                        update("assignments", current => current.filter(assignment => assignment.id !== item.id));
                        toast.success("Assignment removed.");
                      }}><Trash2 className="size-3.5" /></Button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {state.templates.length === 0 ? (
          <div className="grid gap-3 rounded-lg border border-dashed border-border p-4 text-center">
            <p className="text-[11px]" style={{ color: TEXT }}>No shift templates have been created yet. Create a shift template before assigning employees.</p>
            <Button type="button" size="sm" className="mx-auto" onClick={() => { onOpenChange(false); onCreateTemplate(); }}><Plus /> Create Shift Template</Button>
          </div>
        ) : (
          <form onSubmit={submit} className="grid gap-4" noValidate>
            {!fixedDate && (
              <div className="grid gap-1.5">
                <Label htmlFor="assign-date" className="text-xs">Date <span className="text-destructive">*</span></Label>
                <Input id="assign-date" type="date" value={date} onChange={event => { setDate(event.target.value); setError(""); }} />
              </div>
            )}
            {!fixedEmployee && (
              <div className="grid gap-1.5">
                <Label htmlFor="assign-employee" className="text-xs">Employee <span className="text-destructive">*</span></Label>
                <Select value={employeeId} onValueChange={value => { setEmployeeId(value); setError(""); }}>
                  <SelectTrigger id="assign-employee" className="w-full text-xs"><SelectValue placeholder="Select employee" /></SelectTrigger>
                  <SelectContent>{state.roster.map(employee => (
                    <SelectItem key={employee.id} value={employee.id} className="text-xs" disabled={dayAssignments.some(item => item.employeeId === employee.id)}>{employee.name}</SelectItem>
                  ))}</SelectContent>
                </Select>
              </div>
            )}
            <div className="grid gap-1.5">
              <Label htmlFor="assign-shift" className="text-xs">Shift <span className="text-destructive">*</span></Label>
              <Select value={templateId} onValueChange={value => { setTemplateId(value); setError(""); }}>
                <SelectTrigger id="assign-shift" className="w-full text-xs"><SelectValue placeholder="Select shift" /></SelectTrigger>
                <SelectContent>{state.templates.map(template => (
                  <SelectItem key={template.id} value={template.id} className="text-xs">{template.name} · {shiftTimes(template)}</SelectItem>
                ))}</SelectContent>
              </Select>
            </div>
            {error && <p className="text-xs text-destructive" role="alert">{error}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit">Save Assignment</Button>
            </DialogFooter>
          </form>
        )}
        {state.templates.length === 0 && (
          <DialogFooter><Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button></DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
