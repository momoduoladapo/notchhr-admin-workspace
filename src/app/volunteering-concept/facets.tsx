// Faceted filters for the Volunteering Concept, placed as the Attendance Concept places its filters
// (inside the module sidebar, or beside the results) and refined in the way large result sets are
// usually narrowed: grouped attributes, multi-select checkboxes with result counts, a date range, search
// within long groups, visible selections that can be removed one by one, and Clear all. On mobile they
// open in a drawer with Apply and Reset.
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronRight, SlidersHorizontal, X } from "lucide-react";
import { Button } from "../components/ui/button";
import { Checkbox } from "../components/ui/checkbox";
import { Input } from "../components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "../components/ui/sheet";
import { C } from "../tokens";
import { formatDate } from "../volunteering/volunteeringData";

const TEXT = C.tertiary400;
export type FacetOption = { value: string; label: string; count: number };
export type FacetGroup = { key: string; label: string; options: FacetOption[]; kind?: "date" };
export type FacetDef = { key: string; label: string; values?: string[]; labelOf?: (value: string) => string; kind?: "date" };
export type Selection = Record<string, string[]>;

/** Page facets: groups (with counts) and the page's current selection. */
type FacetContextValue = { groups: FacetGroup[]; setGroups: (groups: FacetGroup[]) => void; selection: Selection; setSelection: (selection: Selection) => void };
export const FacetContext = createContext<FacetContextValue>({ groups: [], setGroups: () => {}, selection: {}, setSelection: () => {} });

// A date range is stored in the selection as "from:YYYY-MM-DD" and/or "to:YYYY-MM-DD".
const rangeOf = (values: string[]) => ({ from: values.find(v => v.startsWith("from:"))?.slice(5) ?? "", to: values.find(v => v.startsWith("to:"))?.slice(3) ?? "" });
const isRange = (values: string[]) => values.length > 0 && values.every(v => v.startsWith("from:") || v.startsWith("to:"));

/** Rows matching every selected facet. `pick` returns the value(s) a row has for a facet key. */
export function applyFacets<T>(rows: T[], selection: Selection, pick: (row: T, key: string) => string | string[], skip?: string) {
  return rows.filter(row => Object.entries(selection).every(([key, values]) => {
    if (key === skip || values.length === 0) return true;
    const value = pick(row, key);
    if (isRange(values)) {
      const { from, to } = rangeOf(values);
      const date = (Array.isArray(value) ? value[0] ?? "" : value).slice(0, 10);
      return (!from || date >= from) && (!to || date <= to);
    }
    return Array.isArray(value) ? value.some(v => values.includes(v)) : values.includes(value);
  }));
}

/**
 * Builds facet groups whose counts reflect the other selected facets (so a count is the number of results
 * the option would give), registers them with the shell, and returns the filtered rows.
 */
export function useFacets<T>(rows: T[], defs: FacetDef[], pick: (row: T, key: string) => string | string[]) {
  const { setGroups, selection } = useContext(FacetContext);
  const groups = useMemo<FacetGroup[]>(() => defs.map(def => {
    if (def.kind === "date") return { key: def.key, label: def.label, options: [], kind: "date" as const };
    const base = applyFacets(rows, selection, pick, def.key);
    const counts = new Map<string, number>();
    base.forEach(row => { const v = pick(row, def.key); (Array.isArray(v) ? v : [v]).forEach(item => counts.set(item, (counts.get(item) ?? 0) + 1)); });
    const values = def.values ?? [...new Set(rows.flatMap(row => { const v = pick(row, def.key); return Array.isArray(v) ? v : [v]; }))].sort();
    const selected = selection[def.key] ?? [];
    return { key: def.key, label: def.label, options: values.map(value => ({ value, label: def.labelOf?.(value) ?? value, count: counts.get(value) ?? 0 })).filter(option => option.count > 0 || selected.includes(option.value)) };
  }), [rows, selection, defs, pick]);
  const signature = JSON.stringify(groups);
  useEffect(() => { setGroups(groups); }, [signature]); // eslint-disable-line react-hooks/exhaustive-deps
  return useMemo(() => applyFacets(rows, selection, pick), [rows, selection, pick]);
}

export const activeCount = (selection: Selection) => Object.values(selection).reduce((sum, values) => sum + (isRange(values) ? 1 : values.length), 0);

function Heading({ label, count, open, onToggle }: { label: string; count: number; open: boolean; onToggle: () => void }) {
  return (
    <button type="button" className="flex w-full items-center justify-between py-1.5 text-left text-[12px] font-semibold" style={{ color: TEXT }} aria-expanded={open} onClick={onToggle}>
      <span>{label}{count ? ` · ${count}` : ""}</span>{open ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
    </button>
  );
}

function DateGroup({ group, selected, onChange }: { group: FacetGroup; selected: string[]; onChange: (values: string[]) => void }) {
  const [open, setOpen] = useState(true);
  const { from, to } = rangeOf(selected);
  const set = (next: { from: string; to: string }) => onChange([...(next.from ? [`from:${next.from}`] : []), ...(next.to ? [`to:${next.to}`] : [])]);
  const id = `facet-${group.key}`;
  return (
    <div className="min-w-0 border-b border-border pb-2 last:border-0">
      <Heading label={group.label} count={from || to ? 1 : 0} open={open} onToggle={() => setOpen(!open)} />
      {open && (
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1.5">
          <label htmlFor={`${id}-from`} className="grid gap-0.5 text-[11px]" style={{ color: TEXT }}>From<Input id={`${id}-from`} type="date" value={from} max={to || undefined} onChange={e => set({ from: e.target.value, to })} className="h-8 text-xs" /></label>
          <label htmlFor={`${id}-to`} className="grid gap-0.5 text-[11px]" style={{ color: TEXT }}>To<Input id={`${id}-to`} type="date" value={to} min={from || undefined} onChange={e => set({ from, to: e.target.value })} className="h-8 text-xs" /></label>
        </div>
      )}
    </div>
  );
}

function Group({ group, selected, onChange }: { group: FacetGroup; selected: string[]; onChange: (values: string[]) => void }) {
  const [open, setOpen] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [query, setQuery] = useState("");
  const searching = query.trim().length > 0;
  const matching = searching ? group.options.filter(option => option.label.toLowerCase().includes(query.trim().toLowerCase())) : group.options;
  const visible = showAll || searching ? matching : matching.slice(0, 6);
  return (
    <div className="min-w-0 border-b border-border pb-2 last:border-0">
      <Heading label={group.label} count={selected.length} open={open} onToggle={() => setOpen(!open)} />
      {open && (
        <ul className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-0.5">
          {group.options.length > 6 && <li className="pb-1"><Input value={query} onChange={e => setQuery(e.target.value)} placeholder={`Find ${group.label.toLowerCase()}`} aria-label={`Search ${group.label}`} className="h-8 text-xs" /></li>}
          {matching.length === 0 && <li className="py-1 text-[11px]" style={{ color: TEXT }}>{group.options.length ? "No matches" : "No options for the current results"}</li>}
          {visible.map(option => {
            const checked = selected.includes(option.value);
            const inputId = `facet-${group.key}-${option.value}`.replace(/[^a-zA-Z0-9-]/g, "-");
            return (
              <li key={option.value} className="flex min-w-0 items-center gap-2 rounded px-1 py-1 hover:bg-muted/60">
                <Checkbox id={inputId} checked={checked} onCheckedChange={next => onChange(next === true ? [...selected, option.value] : selected.filter(value => value !== option.value))} />
                <label htmlFor={inputId} className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 text-[12px]" style={{ color: TEXT }}>
                  <span className="truncate">{option.label}</span><span className="flex-shrink-0 tabular-nums text-[11px] opacity-80">{option.count}</span>
                </label>
              </li>
            );
          })}
          {!searching && matching.length > 6 && <li><Button type="button" variant="ghost" size="sm" className="h-7 px-1 text-[11px]" onClick={() => setShowAll(!showAll)}>{showAll ? "Show fewer" : `Show all ${matching.length}`}</Button></li>}
        </ul>
      )}
    </div>
  );
}

/** The filter panel. Changes apply immediately unless used in the mobile drawer (staged). */
export function FacetPanel({ groups, selection, onChange, title = "Filters", staged = false }: { groups: FacetGroup[]; selection: Selection; onChange: (selection: Selection) => void; title?: string; staged?: boolean }) {
  const count = activeCount(selection);
  if (!groups.length) return null;
  const chips = Object.entries(selection).flatMap(([key, values]) => {
    const group = groups.find(g => g.key === key);
    if (isRange(values)) {
      const { from, to } = rangeOf(values);
      return [{ id: `${key}-range`, label: `${group?.label ?? key}: ${from ? formatDate(from) : "any"} – ${to ? formatDate(to) : "any"}`, remove: () => onChange({ ...selection, [key]: [] }) }];
    }
    return values.map(value => ({ id: `${key}-${value}`, label: group?.options.find(o => o.value === value)?.label ?? value, remove: () => onChange({ ...selection, [key]: values.filter(v => v !== value) }) }));
  });
  return (
    <section aria-label="Filters" className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2 font-['Poppins']">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-semibold" style={{ color: TEXT }}>{title}</span>
        {!staged && <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-[12px]" disabled={!count} onClick={() => onChange({})}>Clear all</Button>}
      </div>
      {chips.length > 0 && (
        <div className="flex flex-wrap gap-1.5" aria-label="Selected filters">
          {chips.map(chip => (
            <Button key={chip.id} type="button" variant="soft" size="sm" className="h-7 max-w-full px-2 text-[12px]" aria-label={`Remove filter ${chip.label}`} onClick={chip.remove}>
              <span className="truncate">{chip.label}</span><X className="size-3" />
            </Button>
          ))}
        </div>
      )}
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1">
        {groups.map(group => group.kind === "date"
          ? <DateGroup key={group.key} group={group} selected={selection[group.key] ?? []} onChange={values => onChange({ ...selection, [group.key]: values })} />
          : <Group key={group.key} group={group} selected={selection[group.key] ?? []} onChange={values => onChange({ ...selection, [group.key]: values })} />)}
      </div>
    </section>
  );
}

/** Mobile: a labelled Filters button with the active count, opening a drawer with staged Apply / Reset. */
export function MobileFilters() {
  const { groups, selection, setSelection } = useContext(FacetContext);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Selection>(selection);
  useEffect(() => { if (open) setDraft(selection); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!groups.length) return null;
  const count = activeCount(selection);
  return (
    <>
      <Button type="button" variant="outline" size="sm" className="h-9 w-full justify-center" onClick={() => setOpen(true)} aria-haspopup="dialog"><SlidersHorizontal /> Filters{count ? ` (${count})` : ""}</Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="flex w-[min(88vw,340px)] flex-col font-['Poppins']">
          <SheetHeader><SheetTitle className="text-base">Filters</SheetTitle><SheetDescription className="text-xs">Choose filters, then apply them.</SheetDescription></SheetHeader>
          <div className="min-h-0 flex-1 overflow-y-auto px-4"><FacetPanel groups={groups} selection={draft} onChange={setDraft} title="Refine results" staged /></div>
          <SheetFooter className="flex-row gap-2">
            <Button type="button" variant="outline" className="flex-1" onClick={() => setDraft({})}>Reset</Button>
            <Button type="button" className="flex-1" onClick={() => { setSelection(draft); setOpen(false); }}>Apply</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
