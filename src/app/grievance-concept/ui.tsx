// Small shared pieces for the Grievance Concept: status chips, labelled values, form fields, dialog shells, employee
// pickers and the record history. Built on the Attendance Concept kit and shadcn components.
import { useMemo, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { Button } from "../components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "../components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { OVERLAY_HOVER_SCOPE } from "../components/interactionTheme";
import { C, S } from "../tokens";
import { TEXT } from "../attendance-concept/ui/kit";
import { PersonCell, useDirectory, type Employee } from "../concept-shared/people";
import { formatDate, fullName } from "../workforce";
import type { HistoryEntry } from "./records";

export const fmtDate = (iso: string | undefined) => (iso && /^\d{4}-\d{2}-\d{2}$/.test(iso) ? formatDate(iso) : iso ?? "—");
/** "17:30" → "5:30 pm", as the test module writes times. */
export const fmtTime = (t: string) => { if (!/^\d{2}:\d{2}$/.test(t)) return t; const [h, m] = t.split(":").map(Number); return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`; };

// ─── Status chips (colour + text, never colour alone) ─────────────────────────
type Tone = "success" | "warning" | "error" | "info" | "neutral" | "brand";
const TONE: Record<Tone, { bg: string; fg: string }> = {
  success: { bg: S.success50, fg: S.success }, warning: { bg: S.warning50, fg: S.warning }, error: { bg: S.error50, fg: S.error },
  info: { bg: S.info50, fg: S.info }, neutral: { bg: C.tertiary100, fg: C.tertiary }, brand: { bg: C.purple100, fg: "var(--ov-lead, var(--c-purple))" },
};
const STATUS_TONE: Record<string, Tone> = {
  Pending: "warning", Acknowledged: "info", Escalated: "error", Dismissed: "neutral", Responded: "brand", Resolved: "success",
  Assigned: "success", Unassigned: "warning", Active: "info", Inactive: "neutral", Pushed: "brand",
};
export function StatusChip({ status }: { status: string }) {
  const t = TONE[STATUS_TONE[status] ?? "neutral"];
  return <span className="inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: t.bg, color: t.fg }}>{status}</span>;
}
export const STATUS_COLOR: Record<string, string> = {
  Pending: S.warning, Acknowledged: S.info, Escalated: S.error, Dismissed: C.tertiary300, Responded: C.purple, Resolved: S.success, Assigned: S.success, Unassigned: S.warning,
};

// ─── Read-only values ─────────────────────────────────────────────────────────
export function Labelled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-semibold" style={{ color: TEXT }}>{label}</dt>
      <dd className="mt-0.5 break-words text-[12px]" style={{ color: TEXT }}>{children}</dd>
    </div>
  );
}

// ─── Form pieces ──────────────────────────────────────────────────────────────
export function Field({ label, id, error, required, hint, children }: { label: string; id: string; error?: string; required?: boolean; hint?: string; children: React.ReactNode }) {
  return (
    <div className="grid min-w-0 gap-1.5">
      <Label htmlFor={id} className="text-xs" style={{ color: TEXT }}>{label}{required && <span aria-hidden="true" className="text-destructive">*</span>}</Label>
      {children}
      {hint && !error && <span className="text-[11px]" style={{ color: TEXT }}>{hint}</span>}
      {error && <span id={`${id}-error`} className="text-[11px] text-destructive" role="alert">{error}</span>}
    </div>
  );
}

export function SimpleSelect({ id, value, onChange, options, placeholder, invalid, label }: {
  id?: string; value: string; onChange: (v: string) => void; options: readonly string[]; placeholder: string; invalid?: boolean; label?: string;
}) {
  return (
    <Select value={value || undefined} onValueChange={onChange}>
      <SelectTrigger id={id} className="h-9 w-full text-xs" aria-invalid={invalid || undefined} aria-label={label}><SelectValue placeholder={placeholder} /></SelectTrigger>
      <SelectContent className="z-[9500]">{options.map(o => <SelectItem key={o} value={o} className="text-xs">{o}</SelectItem>)}</SelectContent>
    </Select>
  );
}

export function ChipGroup({ options, value, onChange, label }: { options: readonly string[]; value: string[]; onChange: (v: string[]) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map(o => {
        const on = value.includes(o);
        return (
          <Button key={o} type="button" size="sm" variant={on ? "soft" : "outline"} aria-pressed={on} className="h-7 rounded-full px-2.5 text-[11px]" onClick={() => onChange(on ? value.filter(x => x !== o) : [...value, o])}>
            {on && <Check className="size-3" />}{o}
          </Button>
        );
      })}
    </div>
  );
}

export function RadioRow({ name, value, onChange, options, label, error }: { name: string; value: string; onChange: (v: string) => void; options: string[]; label: string; error?: string }) {
  return (
    <fieldset className="grid gap-1.5">
      <legend className="mb-1 text-xs" style={{ color: TEXT }}>{label}</legend>
      <div className="flex flex-wrap gap-4">{options.map(o => (
        <label key={o} className="inline-flex items-center gap-1.5 text-[12px]" style={{ color: TEXT }}><input type="radio" name={name} value={o} checked={value === o} onChange={() => onChange(o)} className="accent-[#440F7C]" />{o}</label>
      ))}</div>
      {error && <span className="text-[11px] text-destructive" role="alert">{error}</span>}
    </fieldset>
  );
}

/** Pick one employee from the directory (current employees), or from a given list of ids. */
export function EmployeePicker({ id, value, onChange, invalid, only, exclude = [], placeholder = "Select employee" }: {
  id: string; value: number | null; onChange: (id: number | null) => void; invalid?: boolean; only?: number[]; exclude?: number[]; placeholder?: string;
}) {
  const dir = useDirectory();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const pool = useMemo(() => {
    const base: Employee[] = only ? only.map(i => dir.get(i)).filter((e): e is Employee => Boolean(e)) : dir.employees;
    return base.filter(e => !exclude.includes(e.id));
  }, [dir, only, exclude]);
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pool.filter(e => !q || [fullName(e), e.staffId, e.department, e.jobRole].some(v => v.toLowerCase().includes(q))).slice(0, 40);
  }, [pool, query]);
  const selected = value !== null ? dir.get(value) : undefined;
  return (
    <Popover open={open} onOpenChange={o => { setOpen(o); if (!o) setQuery(""); }}>
      <PopoverTrigger asChild>
        <Button id={id} type="button" variant="outline" className="h-auto min-h-9 w-full justify-between px-2.5 py-1.5 text-left text-xs font-normal" aria-invalid={invalid || undefined} aria-haspopup="listbox">
          {selected ? <PersonCell employee={selected} link={false} /> : <span className="text-muted-foreground">{placeholder}</span>}
          <ChevronDown className="size-3.5 opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className={`z-[9500] w-[min(22rem,calc(100vw-2rem))] p-2 font-['Poppins'] ${OVERLAY_HOVER_SCOPE}`}>
        {!only && (
          <div className="relative mb-2">
            <Search className="pointer-events-none absolute left-2 top-1/2 size-3.5 -translate-y-1/2 opacity-60" />
            <Input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="Search name, staff ID or department" className="h-8 pl-7 text-xs" aria-label="Search employees" />
          </div>
        )}
        <div className="max-h-64 overflow-y-auto" role="listbox" aria-label="Employees">
          {matches.length === 0 && <p className="p-2 text-[12px]" style={{ color: TEXT }}>No employees match.</p>}
          {matches.map(e => (
            <button key={e.id} type="button" role="option" aria-selected={e.id === value} onClick={() => { onChange(e.id); setOpen(false); setQuery(""); }}
              className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <PersonCell employee={e} link={false} />{e.id === value && <Check className="size-3.5" />}
            </button>
          ))}
        </div>
        {!only && pool.length > matches.length && <p className="mt-1 px-1 text-[11px]" style={{ color: TEXT }}>Showing {matches.length} of {pool.length}. Search to narrow.</p>}
      </PopoverContent>
    </Popover>
  );
}

/** Several employees (Multi Party cases). */
export function EmployeesPicker({ id, value, onChange, invalid, exclude = [] }: { id: string; value: number[]; onChange: (ids: number[]) => void; invalid?: boolean; exclude?: number[] }) {
  const dir = useDirectory();
  return (
    <div className="grid gap-2">
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Selected offenders">
          {value.map(v => (
            <li key={v}>
              <Button type="button" variant="soft" size="sm" className="h-7 px-2 text-[11px]" onClick={() => onChange(value.filter(x => x !== v))} aria-label={`Remove ${dir.name(v)}`}>{dir.name(v)} <X className="size-3" /></Button>
            </li>
          ))}
        </ul>
      )}
      <EmployeePicker id={id} value={null} onChange={pick => { if (pick !== null && !value.includes(pick)) onChange([...value, pick]); }} invalid={invalid} exclude={[...exclude, ...value]} placeholder={value.length ? "Add another offender" : "Select offenders"} />
    </div>
  );
}

// ─── Dialog shells ────────────────────────────────────────────────────────────
export function FormDialog({ title, description, onClose, onSubmit, submitLabel, children, wide = false, destructive = false }: {
  title: string; description?: React.ReactNode; onClose: () => void; onSubmit: () => void; submitLabel: string; children?: React.ReactNode; wide?: boolean; destructive?: boolean;
}) {
  return (
    <Dialog open onOpenChange={o => { if (!o) onClose(); }}>
      <DialogContent className={`max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] ${wide ? "sm:max-w-2xl" : "sm:max-w-md"}`}>
        <DialogHeader className="text-left">
          <DialogTitle className="text-base" style={{ color: TEXT }}>{title}</DialogTitle>
          <DialogDescription className={description ? "text-xs" : "sr-only"} style={{ color: TEXT }}>{description ?? title}</DialogDescription>
        </DialogHeader>
        <form className="grid gap-4" noValidate onSubmit={e => { e.preventDefault(); onSubmit(); }}>
          {children}
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant={destructive ? "destructive" : "default"}>{submitLabel}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── History ──────────────────────────────────────────────────────────────────
export function History({ entries }: { entries: HistoryEntry[] }) {
  if (!entries.length) return <p className="text-[12px]" style={{ color: TEXT }}>No actions yet.</p>;
  const ordered = entries.map((e, i) => ({ ...e, i })).reverse();
  return (
    <ol className="grid gap-0" aria-label="Record history">
      {ordered.map(e => (
        <li key={e.i} className="relative grid grid-cols-[14px_minmax(0,1fr)] gap-3 pb-3 last:pb-0">
          <span className="relative flex justify-center" aria-hidden="true">
            <span className="mt-1 size-2.5 rounded-full border-2" style={{ borderColor: "var(--ov-lead, var(--c-purple))", background: C.white }} />
            <span className="absolute top-4 bottom-[-12px] w-px bg-border" />
          </span>
          <span className="min-w-0">
            <span className="block text-[12px] font-semibold" style={{ color: TEXT }}>{e.action}</span>
            {e.detail && <span className="block break-words text-[11px]" style={{ color: TEXT }}>{e.detail}</span>}
            <span className="block text-[11px]" style={{ color: TEXT }}>{fmtDate(e.date)}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** A labelled person on a record page; "Not on record" when the role is empty. */
export function PersonField({ label, employee, empty }: { label: string; employee: Employee | undefined; empty?: string }) {
  return (
    <div className="min-w-0">
      <span className="mb-1 block text-[11px] font-semibold" style={{ color: TEXT }}>{label}</span>
      {employee ? <PersonCell employee={employee} sub={`${employee.jobRole} · ${employee.department}`} /> : <span className="text-[12px]" style={{ color: TEXT }}>{empty ?? "Not on record"}</span>}
    </div>
  );
}
