// Shared Events UI. Pages follow the Employee Module structure through the Attendance helpers
// (imported, not modified); this file adds what Events needs on top: the Events page frame,
// the month calendar, the template editor and the company-user picker.
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlignCenter, AlignJustify, AlignLeft, AlignRight, Bold, Check, ChevronDown, ChevronRight, Code, Highlighter, Image as ImageIcon, Italic, Link2, List, ListOrdered, Palette, Quote, Strikethrough, Underline, X,
} from "lucide-react";
import { BackButton } from "../components/BackButton";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "../components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { C, type ViewMode } from "../tokens";
import type { Employee } from "../workforce";
import { fullName } from "../workforce";
import { MONTHS, PLACEHOLDERS, WEEKDAYS, coversDay, daysInMonth, isoDay, todayIso, yearOptions } from "./eventsData";

export const TEXT = C.tertiary400;

// ─── Page frame (Employee submodule header bar, with the Events crumb) ─────────
export function EventsFrame({ crumbs, title, description, actions, viewMode, navigationControl, horizontalNavigation, children }: {
  crumbs: Array<{ label: string; onClick?: () => void }>;
  title: string; description?: string; actions?: React.ReactNode; viewMode: ViewMode;
  navigationControl?: React.ReactNode; horizontalNavigation?: React.ReactNode; children: React.ReactNode;
}) {
  const isMobile = viewMode === "mobile";
  return (
    <div className="flex h-full min-h-0 flex-col font-['Poppins']" style={{ background: C.bg }}>
      <div className={`flex-shrink-0 ${isMobile ? "px-3" : "px-6"} py-2`} style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav className="flex items-center gap-1.5" aria-label="Breadcrumb">
            <BackButton showLabel className="mr-1" />
            {crumbs.map((crumb, index) => (
              <span key={crumb.label} className="flex items-center gap-1.5">
                {index > 0 && <ChevronRight size={9} style={{ color: C.tertiary200 }} />}
                {crumb.onClick
                  ? <Button type="button" variant="ghost" size="sm" className="h-7 px-1.5 text-[10px]" onClick={crumb.onClick}>{crumb.label}</Button>
                  : <span className="text-[12px] font-bold" style={{ color: C.tertiary800 }} aria-current="page">{crumb.label}</span>}
              </span>
            ))}
          </nav>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>
      <div className={`min-h-0 flex-1 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`}>
        <div className="mx-auto w-full max-w-[1440px]">
          <div className={`mb-4 flex flex-wrap ${isMobile ? "flex-col" : "items-start justify-between"} gap-4`}>
            <div className="min-w-0">
              <h1 className="text-[18px] font-bold leading-tight" style={{ color: C.tertiary800 }}>{title}</h1>
              {description && <p className="mt-1 text-[11px] leading-relaxed" style={{ color: TEXT }}>{description}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function EventsYearSelect({ value, onChange, label = "Year" }: { value: number; onChange: (year: number) => void; label?: string }) {
  return (
    <Select value={String(value)} onValueChange={next => onChange(Number(next))}>
      <SelectTrigger size="sm" className="w-24 text-xs" aria-label={label}><SelectValue /></SelectTrigger>
      <SelectContent>{yearOptions().map(year => <SelectItem key={year} value={String(year)} className="text-xs">{year}</SelectItem>)}</SelectContent>
    </Select>
  );
}
export function EventsMonthSelect({ value, onChange, label = "Month" }: { value: number; onChange: (month: number) => void; label?: string }) {
  return (
    <Select value={String(value)} onValueChange={next => onChange(Number(next))}>
      <SelectTrigger size="sm" className="w-32 text-xs" aria-label={label}><SelectValue /></SelectTrigger>
      <SelectContent>{MONTHS.map((month, index) => <SelectItem key={month} value={String(index)} className="text-xs">{month}</SelectItem>)}</SelectContent>
    </Select>
  );
}

// ─── Month calendar ───────────────────────────────────────────────────────────
export type CalendarItem = { id: string; label: string; start: string; end: string; colour: string; background: string; kind: string };

export function MonthCalendar({ year, monthIndex, items, viewMode, onSelectDay, selectedDay }: {
  year: number; monthIndex: number; items: CalendarItem[]; viewMode: ViewMode; onSelectDay?: (day: string) => void; selectedDay?: string;
}) {
  const today = todayIso();
  const leading = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
  const total = daysInMonth(year, monthIndex);
  const cells = [...Array(leading).fill(null), ...Array.from({ length: total }, (_, index) => index + 1)];
  while (cells.length % 7) cells.push(null);
  const compact = viewMode !== "desktop";
  return (
    <div className="overflow-hidden rounded-lg border border-border" role="grid" aria-label={`${MONTHS[monthIndex]} ${year}`}>
      <div className="grid grid-cols-7 border-b border-border" role="row" style={{ background: C.tertiary50 }}>
        {WEEKDAYS.map(day => (
          <div key={day} role="columnheader" className="px-1 py-2 text-center text-[9px] font-semibold tracking-wide" style={{ color: TEXT }}>
            {compact ? day.slice(0, 3).toUpperCase() : day.toUpperCase()}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((day, index) => {
          if (!day) return <div key={`blank-${index}`} className="border-b border-r border-border" style={{ minHeight: compact ? 52 : 96, background: C.tertiary50 }} aria-hidden="true" />;
          const iso = isoDay(year, monthIndex, day);
          const dayItems = items.filter(item => coversDay(item.start, item.end, iso));
          const isToday = iso === today;
          const isSelected = iso === selectedDay;
          const content = (
            <>
              <span className={`flex size-6 items-center justify-center rounded-full text-[10px] font-semibold ${isToday ? "text-white" : ""}`} style={{ background: isToday ? C.purple : "transparent", color: isToday ? "#fff" : TEXT }}>{day}</span>
              {compact ? (
                dayItems.length > 0 && <span className="mt-1 flex flex-wrap gap-0.5" aria-hidden="true">{dayItems.slice(0, 3).map(item => <span key={item.id} className="size-1.5 rounded-full" style={{ background: item.colour }} />)}</span>
              ) : (
                <span className="mt-1 grid w-full gap-0.5">
                  {dayItems.slice(0, 3).map(item => <span key={item.id} className="truncate rounded px-1 py-0.5 text-left text-[9px] font-medium" style={{ background: item.background, color: item.colour }} title={item.label}>{item.label}</span>)}
                  {dayItems.length > 3 && <span className="text-left text-[9px]" style={{ color: TEXT }}>+{dayItems.length - 3} more</span>}
                </span>
              )}
            </>
          );
          const label = `${day} ${MONTHS[monthIndex]} ${year}${isToday ? ", today" : ""}${dayItems.length ? `, ${dayItems.length} item${dayItems.length > 1 ? "s" : ""}` : ""}`;
          const style: React.CSSProperties = { minHeight: compact ? 52 : 96, background: isSelected ? C.purple100 : isToday ? "var(--c-purple100, #f3ecfa)" : C.white };
          return onSelectDay ? (
            <button key={iso} type="button" role="gridcell" aria-label={label} aria-selected={isSelected} onClick={() => onSelectDay(iso)} className="flex flex-col items-start border-b border-r border-border p-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring" style={style}>{content}</button>
          ) : (
            <div key={iso} role="gridcell" aria-label={label} className="flex flex-col items-start border-b border-r border-border p-1" style={style}>{content}</div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Template editor ──────────────────────────────────────────────────────────
const HEADINGS = [{ value: "p", label: "Normal" }, { value: "h1", label: "Heading 1" }, { value: "h2", label: "Heading 2" }, { value: "h3", label: "Heading 3" }];

export function RichTextEditor({ id, value, onChange, invalid, placeholders = true }: { id: string; value: string; onChange: (html: string) => void; invalid?: boolean; placeholders?: boolean }) {
  const editorRef = useRef<HTMLDivElement>(null);
  const rangeRef = useRef<Range | null>(null);
  const [panel, setPanel] = useState<null | "link" | "image">(null);
  const [url, setUrl] = useState("");
  // The editor owns its DOM; the initial value is written once.
  useEffect(() => { if (editorRef.current && editorRef.current.innerHTML !== value) editorRef.current.innerHTML = value; }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const saveRange = () => {
    const selection = window.getSelection();
    if (selection?.rangeCount && editorRef.current?.contains(selection.anchorNode)) rangeRef.current = selection.getRangeAt(0).cloneRange();
  };
  const restore = () => {
    editorRef.current?.focus();
    const selection = window.getSelection();
    if (rangeRef.current && selection) { selection.removeAllRanges(); selection.addRange(rangeRef.current); }
  };
  const run = (command: string, arg?: string) => {
    restore();
    document.execCommand("styleWithCSS", false, command === "hiliteColor" || command === "foreColor" ? "true" : "false");
    document.execCommand(command, false, arg);
    saveRange();
    onChange(editorRef.current?.innerHTML ?? "");
  };
  const insertCode = () => {
    restore();
    const text = window.getSelection()?.toString() || "code";
    document.execCommand("insertHTML", false, `<code>${text.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!))}</code>&nbsp;`);
    onChange(editorRef.current?.innerHTML ?? "");
  };
  const applyUrl = () => {
    const clean = url.trim();
    if (!/^https?:\/\//i.test(clean)) return;
    if (panel === "link") run("createLink", clean); else run("insertImage", clean);
    setPanel(null); setUrl("");
  };
  const tool = (label: string, Icon: React.ElementType, action: () => void) => (
    <Button key={label} type="button" variant="ghost" size="icon" className="size-7" aria-label={label} title={label} onMouseDown={event => event.preventDefault()} onClick={action}><Icon className="size-3.5" /></Button>
  );
  const colour = (label: string, Icon: React.ElementType, command: string) => (
    <label key={label} className="relative inline-flex size-7 cursor-pointer items-center justify-center rounded-md hover:bg-accent" title={label} onMouseDown={saveRange}>
      <Icon className="size-3.5" aria-hidden="true" />
      <input type="color" aria-label={label} className="absolute inset-0 cursor-pointer opacity-0" onChange={event => run(command, event.target.value)} />
    </label>
  );

  return (
    <div className={`rounded-md border ${invalid ? "border-destructive" : "border-input"}`}>
      <div className="flex flex-wrap items-center gap-0.5 border-b border-input p-1" role="toolbar" aria-label="Formatting">
        {tool("Bold", Bold, () => run("bold"))}
        {tool("Italic", Italic, () => run("italic"))}
        {tool("Underline", Underline, () => run("underline"))}
        {tool("Strikethrough", Strikethrough, () => run("strikeThrough"))}
        {tool("Code", Code, insertCode)}
        {tool("Quote", Quote, () => run("formatBlock", "blockquote"))}
        {tool("Numbered list", ListOrdered, () => run("insertOrderedList"))}
        {tool("Bulleted list", List, () => run("insertUnorderedList"))}
        <Select onValueChange={next => run("formatBlock", next)}>
          <SelectTrigger size="sm" className="h-7 w-28 text-[10px]" aria-label="Heading" onMouseDown={saveRange}><SelectValue placeholder="Normal" /></SelectTrigger>
          <SelectContent>{HEADINGS.map(item => <SelectItem key={item.value} value={item.value} className="text-xs">{item.label}</SelectItem>)}</SelectContent>
        </Select>
        {tool("Link", Link2, () => { saveRange(); setPanel("link"); })}
        {tool("Image", ImageIcon, () => { saveRange(); setPanel("image"); })}
        {colour("Text colour", Palette, "foreColor")}
        {colour("Background colour", Highlighter, "hiliteColor")}
        {tool("Align left", AlignLeft, () => run("justifyLeft"))}
        {tool("Align centre", AlignCenter, () => run("justifyCenter"))}
        {tool("Align right", AlignRight, () => run("justifyRight"))}
        {tool("Justify", AlignJustify, () => run("justifyFull"))}
      </div>
      {panel && (
        <div className="flex items-center gap-2 border-b border-input p-2">
          <Input autoFocus value={url} onChange={event => setUrl(event.target.value)} placeholder={panel === "link" ? "https://example.com" : "https://example.com/image.png"} aria-label={panel === "link" ? "Link address" : "Image address"} className="h-7 text-xs"
            onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); applyUrl(); } if (event.key === "Escape") setPanel(null); }} />
          <Button type="button" size="sm" className="h-7 text-[10px]" disabled={!/^https?:\/\//i.test(url.trim())} onClick={applyUrl}><Check /> {panel === "link" ? "Add link" : "Add image"}</Button>
          <Button type="button" variant="ghost" size="icon" className="size-7" aria-label="Cancel" onClick={() => setPanel(null)}><X /></Button>
        </div>
      )}
      <div
        id={id}
        ref={editorRef}
        role="textbox"
        aria-multiline="true"
        aria-label="Message Body"
        aria-invalid={invalid || undefined}
        contentEditable
        suppressContentEditableWarning
        data-placeholder="Say Something"
        className="events-editor min-h-40 px-3 py-2 text-xs leading-relaxed outline-none [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_h1]:text-lg [&_h1]:font-bold [&_h2]:text-base [&_h2]:font-bold [&_h3]:text-sm [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:underline empty:before:pointer-events-none empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground"
        style={{ color: C.tertiary800 }}
        onInput={() => onChange(editorRef.current?.innerHTML ?? "")}
        onKeyUp={saveRange}
        onMouseUp={saveRange}
        onBlur={saveRange}
      />
      {placeholders && (
        <div className="border-t border-input p-2">
          <p className="mb-1.5 text-[10px]" style={{ color: TEXT }}>Placeholders</p>
          <div className="flex flex-wrap gap-1">
            {PLACEHOLDERS.map(name => (
              <Button key={name} type="button" variant="soft" size="sm" className="h-6 px-2 font-mono text-[10px]" onMouseDown={event => event.preventDefault()} onClick={() => run("insertText", `{{ ${name} }}`)}>{`{{ ${name} }}`}</Button>
            ))}
          </div>
          <p className="mt-1.5 text-[10px]" style={{ color: TEXT }}>Unused placeholders will be ignored</p>
        </div>
      )}
    </div>
  );
}

// ─── Company user picker ──────────────────────────────────────────────────────
export function UserPicker({ id, employees, value, onChange, placeholder = "Select company users" }: { id: string; employees: readonly Employee[]; value: number[]; onChange: (ids: number[]) => void; placeholder?: string }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const byId = useMemo(() => new Map(employees.map(employee => [employee.id, employee])), [employees]);
  const matches = useMemo(() => {
    const text = query.trim().toLowerCase();
    return employees.filter(employee => !text || fullName(employee).toLowerCase().includes(text) || employee.email.toLowerCase().includes(text)).slice(0, 50);
  }, [employees, query]);
  const toggle = (employeeId: number) => onChange(value.includes(employeeId) ? value.filter(item => item !== employeeId) : [...value, employeeId]);
  return (
    <div className="grid gap-1.5">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button id={id} type="button" variant="outline" className="h-9 w-full justify-between text-xs font-normal" aria-haspopup="listbox">
            <span className="truncate" style={{ color: value.length ? C.tertiary800 : TEXT }}>{value.length ? `${value.length} user${value.length > 1 ? "s" : ""} selected` : placeholder}</span>
            <ChevronDown className="size-3.5 opacity-60" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] p-2 font-['Poppins']">
          <Input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search by name or email" aria-label="Search company users" className="mb-2 h-8 text-xs" />
          <ul className="max-h-56 overflow-y-auto" role="listbox" aria-multiselectable="true" aria-label="Company users">
            {matches.length === 0 && <li className="px-2 py-3 text-center text-[11px]" style={{ color: TEXT }}>No users match your search</li>}
            {matches.map(employee => {
              const selected = value.includes(employee.id);
              return (
                <li key={employee.id} role="option" aria-selected={selected}>
                  <button type="button" onClick={() => toggle(employee.id)} className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-[11px] hover:bg-accent">
                    <span className="flex size-4 flex-shrink-0 items-center justify-center rounded border border-input" style={{ background: selected ? C.purple : "transparent" }}>{selected && <Check className="size-3 text-white" />}</span>
                    <span className="min-w-0"><span className="block truncate font-medium" style={{ color: C.tertiary800 }}>{fullName(employee)}</span><span className="block truncate text-[10px]" style={{ color: TEXT }}>{employee.email}</span></span>
                  </button>
                </li>
              );
            })}
          </ul>
        </PopoverContent>
      </Popover>
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {value.map(employeeId => {
            const employee = byId.get(employeeId);
            return (
              <span key={employeeId} className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px]" style={{ background: C.purple100, color: C.purple }}>
                {employee ? fullName(employee) : `Employee ${employeeId}`}
                <button type="button" aria-label={`Remove ${employee ? fullName(employee) : employeeId}`} onClick={() => toggle(employeeId)}><X className="size-3" /></button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
