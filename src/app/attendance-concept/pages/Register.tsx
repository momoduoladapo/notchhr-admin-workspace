import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import type { ViewMode } from "../../tokens";
import type { DayRecord } from "../data/types";
import { formatClock, formatDate, formatDuration } from "../calc/format";
import { ALL, STATUS_ORDER, inPopulation, summarise } from "../calc/metrics";
import { DEMO_DATE, PERIOD_START } from "../calc/schedule";
import { useConcept } from "../state/conceptStore";
import { EmployeeDrawer, flagLabels } from "../ui/EmployeeDrawer";
import { Card, EmployeeCell, FlagChip, INK, LEAD, Pager, SortHeader, StatusChip, TEXT, Td, Th, usePaged, type SortState } from "../ui/kit";
import { shiftTimes } from "../data/shifts";

type SortKey = "employee" | "date" | "department" | "status" | "firstIn" | "worked" | "expected";

export function Register({ viewMode }: { viewMode: ViewMode }) {
  const { engine, periodRecords, population, filters, matchesStatus, focus, setFocus, period } = useConcept();
  const [search, setSearch] = useState(() => focus.registerSearch ?? "");
  const [sort, setSort] = useState<SortState<SortKey>>({ key: "date", direction: "desc" });
  const [open, setOpen] = useState<DayRecord | null>(() => (focus.registerRecordKey ? engine.days.find(r => r.key === focus.registerRecordKey) ?? null : null));
  const date = focus.registerDate ?? null;
  // A drill-down from another page narrows this page only, on top of the global filters.
  const drill = focus.drill ?? null;
  const inDrill = (r: DayRecord) => {
    if (!drill) return true;
    const e = engine.employeeById.get(r.employeeId)!;
    return (!drill.statuses?.length || drill.statuses.includes(r.status)) && (!drill.departments?.length || drill.departments.includes(e.department))
      && (!drill.branches?.length || drill.branches.includes(e.branch)) && (!drill.categories?.length || drill.categories.includes(e.category));
  };

  const base = useMemo(() => date
    ? engine.days.filter(r => r.date === date && r.category !== "not-employed" && inPopulation(engine.employeeById.get(r.employeeId)!, population))
    : periodRecords, [date, engine, periodRecords, population]);
  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = base.filter(r => matchesStatus(r) && inDrill(r) && (!query || (() => {
      const e = engine.employeeById.get(r.employeeId)!;
      return e.name.toLowerCase().includes(query) || e.staffId.toLowerCase().includes(query) || e.department.toLowerCase().includes(query) || e.branch.toLowerCase().includes(query);
    })()));
    const name = (r: DayRecord) => engine.employeeById.get(r.employeeId)!.name;
    const value = (r: DayRecord): string | number => {
      switch (sort.key) {
        case "employee": return name(r);
        case "date": return r.date;
        case "department": return engine.employeeById.get(r.employeeId)!.department;
        case "status": return STATUS_ORDER.indexOf(r.status);
        case "firstIn": return r.firstIn ?? -1;
        case "worked": return r.workedMinutes;
        case "expected": return r.expectedMinutes;
      }
    };
    const direction = sort.direction === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const va = value(a), vb = value(b);
      const primary = typeof va === "number" && typeof vb === "number" ? va - vb : String(va).localeCompare(String(vb));
      return primary * direction || name(a).localeCompare(name(b)) || a.date.localeCompare(b.date);
    });
  }, [base, search, sort, matchesStatus, engine, drill]); // eslint-disable-line react-hooks/exhaustive-deps
  const paged = usePaged(rows, 25, `${search}|${filters.statuses.join()}|${JSON.stringify(drill)}|${date}|${sort.key}|${sort.direction}|${period.from}|${period.to}|${JSON.stringify(population)}`);
  const totals = useMemo(() => summarise(rows), [rows]);
  const isMobile = viewMode === "mobile";

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <Card padded={false}>
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border p-3">
          <div className="flex flex-wrap items-end gap-2">
            <label className="grid gap-1">
              <span className="text-[12px] font-medium" style={{ color: TEXT }}>Search</span>
              <Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Name, staff ID, department or branch" className="h-8 w-72 max-w-full text-[12px]" aria-label="Search the register" />
            </label>
            <label className="grid gap-1">
              <span className="text-[12px] font-medium" style={{ color: TEXT }}>Single date</span>
              <Input type="date" min={PERIOD_START} max={DEMO_DATE} value={date ?? ""} onChange={event => setFocus({ ...focus, registerDate: event.target.value || null })} className="h-8 w-40 text-[12px]" aria-label="Show a single date" />
            </label>
            {date && <Button type="button" variant="ghost" size="sm" className="h-8 text-[12px]" onClick={() => setFocus({ ...focus, registerDate: null })}><X /> Whole period</Button>}
            {drill && (
              <span className="flex h-8 items-center gap-1 self-end rounded-lg px-2.5 text-[12px] font-semibold" style={{ background: "var(--c-purple100)", color: LEAD }} role="status">
                Showing: {drill.label}
                <button type="button" className="ml-1 rounded p-0.5 hover:bg-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={`Clear the filter ${drill.label}`} onClick={() => setFocus({ ...focus, drill: null })}><X className="size-3.5" /></button>
              </span>
            )}
          </div>
          <p className="text-[12px]" style={{ color: TEXT }}>
            {date ? <>Showing <b style={{ color: INK }}>{formatDate(date, true)}</b>{date === DEMO_DATE && " (today, in progress)"}</> : <>Showing the reporting period</>} ·{" "}
            {totals.records.toLocaleString()} rows · {totals.expected.toLocaleString()} working days: {totals.onTime.toLocaleString()} on time, {totals.late.toLocaleString()} late, {totals.absent.toLocaleString()} absent
          </p>
        </div>

        {isMobile ? (
          <ul className="divide-y divide-border">
            {paged.rows.map(r => {
              const employee = engine.employeeById.get(r.employeeId)!;
              return (
                <li key={r.key}>
                  <button type="button" onClick={() => setOpen(r)} className="grid w-full gap-1.5 p-3 text-left hover:bg-muted/30">
                    <span className="flex items-center justify-between gap-2"><EmployeeCell employee={employee} /><StatusChip status={r.status} /></span>
                    <span className="text-[12px]" style={{ color: TEXT }}>{formatDate(r.date, true)} · {r.shift ? `${r.shift.name} ${shiftTimes(r.shift)}` : "No shift"} · In {formatClock(r.firstIn)} · Out {r.hasOpenSession ? "open" : formatClock(r.lastOut)} · {formatDuration(r.workedMinutes)}</span>
                    {flagLabels(r).length > 0 && <span className="flex flex-wrap gap-1">{flagLabels(r).map(flag => <FlagChip key={flag.label} label={flag.label} tone={flag.tone} />)}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1240px]">
              <thead className="border-b border-border bg-muted/30">
                <tr>
                  <SortHeader label="Employee" sortKey="employee" sort={sort} onSort={setSort} />
                  <SortHeader label="Department / Branch" sortKey="department" sort={sort} onSort={setSort} />
                  <Th>Type</Th>
                  <SortHeader label="Shift date" sortKey="date" sort={sort} onSort={setSort} />
                  <Th>Shift</Th>
                  <SortHeader label="First in" sortKey="firstIn" sort={sort} onSort={setSort} />
                  <Th>Last out</Th>
                  <Th align="right">Clock-ins</Th>
                  <SortHeader label="Expected" sortKey="expected" sort={sort} onSort={setSort} align="right" />
                  <SortHeader label="Actual" sortKey="worked" sort={sort} onSort={setSort} align="right" />
                  <Th align="right">Break</Th>
                  <SortHeader label="Status" sortKey="status" sort={sort} onSort={setSort} />
                  <Th>Exceptions</Th>
                </tr>
              </thead>
              <tbody>
                {paged.rows.map(r => {
                  const employee = engine.employeeById.get(r.employeeId)!;
                  const flags = flagLabels(r).filter(flag => !flag.label.startsWith("Shift ") && flag.label !== "Corrected");
                  return (
                    <tr key={r.key} className="cursor-pointer border-b border-border hover:bg-muted/30" onClick={() => setOpen(r)}>
                      <Td><EmployeeCell employee={employee} sub={employee.staffId} onClick={() => setOpen(r)} /></Td>
                      <Td><span className="block">{employee.department}</span><span className="block text-[12px]" style={{ color: TEXT }}>{employee.branch}</span></Td>
                      <Td>{employee.category}</Td>
                      <Td className="whitespace-nowrap">{formatDate(r.date, true)}</Td>
                      <Td className="whitespace-nowrap">{r.shift ? <><span className="block">{r.shift.name}</span><span className="block text-[12px]">{shiftTimes(r.shift)}{r.overridden ? ` · ${r.overridden.kind === "Swap" ? "swapped" : "changed"} for this day` : ""}</span></> : <span style={{ color: TEXT }}>No shift</span>}</Td>
                      <Td className="whitespace-nowrap tabular-nums">{formatClock(r.firstIn)}</Td>
                      <Td className="whitespace-nowrap tabular-nums">{r.hasOpenSession ? (r.flags.missingClockOut ? <span className="font-semibold" style={{ color: "var(--s-error)" }}>Missing</span> : "Still in") : formatClock(r.lastOut)}</Td>
                      <Td align="right">{r.sessions.length || "—"}</Td>
                      <Td align="right">{formatDuration(r.expectedMinutes)}</Td>
                      <Td align="right">{formatDuration(r.workedMinutes)}</Td>
                      <Td align="right">{formatDuration(r.breakMinutes)}</Td>
                      <Td><StatusChip status={r.status} />{r.corrected && <span className="mt-0.5 block text-[12px]" style={{ color: TEXT }}>Corrected</span>}</Td>
                      <Td><span className="flex max-w-56 flex-wrap gap-1">{flags.length ? flags.map(flag => <FlagChip key={flag.label} label={flag.label} tone={flag.tone} />) : <span style={{ color: TEXT }}>—</span>}</span></Td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {paged.total === 0 && <p className="p-6 text-center text-[13px]" style={{ color: TEXT }}>No records match these filters{filters.statuses.length > 0 ? ` with status “${filters.statuses.join(", ")}”` : ""}.</p>}
        <Pager paged={paged} label="rows" />
      </Card>
      <EmployeeDrawer open={Boolean(open)} employeeId={open?.employeeId ?? null} date={open?.date ?? null} onClose={() => setOpen(null)} />
    </div>
  );
}
