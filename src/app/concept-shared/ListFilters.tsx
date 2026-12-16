// ─── NotchHR list filters: the All Employees filter pattern for every Concept list ──
// Replaces the Concepts' sidebar / side-panel facet filters. As on All Employees (AllEmployeesPage.tsx): a "Filter"
// button in the list toolbar row opens a filter panel in the content area (a grid of filters, "N filters applied",
// Clear filters). Multi-select uses the Employee Overview's own MultiFilter. Pages keep registering their facets with
// `useFacets` (volunteering-concept/facets), so every list keeps the same filters and filtering rules as before.
import { useContext, useState } from "react";
import { ChevronDown, Filter, X } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { MultiFilter } from "../EmployeeModule";
import { C } from "../tokens";
import { FacetContext, activeCount, type FacetGroup, type Selection } from "../volunteering-concept/facets";

const rangeOf = (values: string[]) => ({ from: values.find(v => v.startsWith("from:"))?.slice(5) ?? "", to: values.find(v => v.startsWith("to:"))?.slice(3) ?? "" });

function DateFilter({ group, selected, onChange }: { group: FacetGroup; selected: string[]; onChange: (values: string[]) => void }) {
  const { from, to } = rangeOf(selected);
  const set = (next: { from: string; to: string }) => onChange([...(next.from ? [`from:${next.from}`] : []), ...(next.to ? [`to:${next.to}`] : [])]);
  return (
    <div className="grid grid-cols-2 gap-2">
      <label className="grid gap-0.5 text-[10px]" style={{ color: C.tertiary400 }}>{group.label} from<Input type="date" value={from} max={to || undefined} onChange={e => set({ from: e.target.value, to })} className="h-8 text-[11px]" /></label>
      <label className="grid gap-0.5 text-[10px]" style={{ color: C.tertiary400 }}>{group.label} to<Input type="date" value={to} min={from || undefined} onChange={e => set({ from, to: e.target.value })} className="h-8 text-[11px]" /></label>
    </div>
  );
}

/** The filter panel body: one control per facet, then "N filters applied" and Clear filters. */
export function ListFilterPanel({ groups, selection, onChange }: { groups: FacetGroup[]; selection: Selection; onChange: (next: Selection) => void }) {
  const count = activeCount(selection);
  const set = (key: string, values: string[]) => onChange({ ...selection, [key]: values });
  return (
    <div className="grid gap-3 rounded-xl border border-border p-3 sm:grid-cols-2 lg:grid-cols-4" style={{ background: C.white }} data-list-filters>
      {groups.map(group => group.kind === "date"
        ? <DateFilter key={group.key} group={group} selected={selection[group.key] ?? []} onChange={v => set(group.key, v)} />
        : (
          <div key={group.key} className="grid gap-0.5 text-[10px]" style={{ color: C.tertiary400 }}>
            <span>{group.label}</span>
            <MultiFilter label={group.label} options={group.options.map(o => o.value)} selected={selection[group.key] ?? []} onChange={v => set(group.key, v)} emptyText="No options for the current results." />
          </div>
        ))}
      <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-4">
        <span className="text-[10px]" style={{ color: C.tertiary400 }} aria-live="polite">{count ? `${count} filters applied` : "Select one or more filters to refine the table."}</span>
        <Button type="button" variant="ghost" size="sm" className="ml-auto" disabled={!count} onClick={() => onChange({})}><X /> Clear filters ({count})</Button>
      </div>
    </div>
  );
}

/**
 * Module-level list filters: a toolbar row with the All Employees "Filter" button and the applied selections, and
 * the filter panel below it. Renders nothing on pages without facets.
 */
export function ListFilters() {
  const { groups, selection, setSelection } = useContext(FacetContext);
  const [open, setOpen] = useState(false);
  if (!groups.length) return null;
  const count = activeCount(selection);
  const chips = Object.entries(selection).flatMap(([key, values]) => {
    const group = groups.find(g => g.key === key);
    if (!group || !values.length) return [];
    if (group.kind === "date") { const { from, to } = rangeOf(values); return [{ key, value: "range", label: `${group.label}: ${from || "…"} – ${to || "…"}`, remove: () => setSelection({ ...selection, [key]: [] }) }]; }
    return values.map(value => ({ key, value, label: group.options.find(o => o.value === value)?.label ?? value, remove: () => setSelection({ ...selection, [key]: values.filter(v => v !== value) }) }));
  });
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border p-2" style={{ background: C.white }}>
        <Button type="button" variant="soft" size="sm" onClick={() => setOpen(o => !o)} aria-expanded={open}>
          <Filter /> Filter{count ? ` (${count})` : ""} <ChevronDown className={open ? "rotate-180" : ""} />
        </Button>
        {chips.map(chip => (
          <Button key={`${chip.key}-${chip.value}`} type="button" variant="soft" size="sm" className="h-6 max-w-48 px-2 text-[11px]" onClick={chip.remove} aria-label={`Remove filter ${chip.label}`}>
            <span className="truncate">{chip.label}</span> ×
          </Button>
        ))}
        {count > 0 && <Button type="button" variant="ghost" size="sm" className="ml-auto h-7 text-[11px]" onClick={() => setSelection({})}>Clear all</Button>}
      </div>
      {open && <ListFilterPanel groups={groups} selection={selection} onChange={setSelection} />}
    </div>
  );
}
