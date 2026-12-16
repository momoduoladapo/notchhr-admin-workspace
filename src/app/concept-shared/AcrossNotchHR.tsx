// ─── "Across NotchHR" on the employee profile ─────────────────────────────────
// Additive section on /all-employees/:id: this person's records in each module Concept, read from the same
// employee-linked records the Concepts use, with links that open the module page narrowed to this person
// (?employee=<id>). The module pages link back here through their person cells, and the browser Back returns.
import { useNavigate } from "react-router";
import { ArrowRight } from "lucide-react";
import { C } from "../tokens";
import { type Employee } from "../workforce";
import { isDue } from "../confirmation/confirmationData";
import { formatNaira, payRecordsFor, payrollPersonPath } from "../payroll-concept/payrollRecords";
import { MODULE_LINKS } from "./moduleLinks";

type Row = { module: string; summary: string; detail?: string; path: string; action: string; items?: Array<{ label: string; meta: string; path: string }> };

export function AcrossNotchHR({ employee }: { employee: Employee }) {
  const navigate = useNavigate();
  const pay = payRecordsFor(employee.id);
  const failed = pay.filter(r => r.status === "Failed").length;
  const rows: Row[] = [
    pay.length
      ? { module: "Payroll", summary: `${pay.length} monthly pay records · latest ${formatNaira(pay[0].gross)} gross (${pay[0].status})`, detail: failed ? `${failed} failed payment${failed === 1 ? "" : "s"}` : undefined, path: payrollPersonPath(employee.id), action: "Open pay history" }
      : { module: "Payroll", summary: employee.category === "Outsourced" ? "Outsourced: paid by their vendor, so no NotchHR pay records." : "No pay records.", path: payrollPersonPath(employee.id), action: "Open Employee Pay" },
    { module: "Confirmation", summary: employee.status === "Active Employee" ? (isDue(employee) ? "Due for confirmation: probation has ended." : employee.probationEnd ? `Probation ends ${employee.probationEnd}.` : "No probation on record.") : `Status: ${employee.status}.`, path: "/confirmation/concept/evaluations", action: "Open Evaluations" },
    ...MODULE_LINKS.flatMap(link => link(employee.id)),
  ];
  return (
    <section className="rounded-2xl border border-border p-4" style={{ background: C.white }} aria-labelledby="across-notchhr-title" data-across-notchhr>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="across-notchhr-title" className="text-[12px] font-bold" style={{ color: C.tertiary400 }}>Across NotchHR</h2>
        <span className="text-[10px]" style={{ color: C.tertiary400 }}>This person's records in the module Concepts (demo records linked to the employee directory).</span>
      </div>
      <ul className="divide-y divide-border">
        {rows.map(row => (
          <li key={row.module} className="grid gap-1 py-2.5 sm:grid-cols-[140px_minmax(0,1fr)_auto] sm:items-center sm:gap-3">
            <strong className="text-[11px]" style={{ color: C.tertiary400 }}>{row.module}</strong>
            <span className="min-w-0 text-[11px]" style={{ color: C.tertiary400 }}>
              {row.summary}{row.detail && <span className="font-semibold"> · {row.detail}</span>}
              {row.items && row.items.length > 0 && (
                <span className="mt-1 flex flex-wrap gap-1.5">
                  {row.items.map(item => (
                    <button key={item.path + item.label} type="button" onClick={() => navigate(item.path)} className="rounded-md border border-border px-2 py-0.5 text-[10px] hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      {item.label} <span className="opacity-80">· {item.meta}</span>
                    </button>
                  ))}
                </span>
              )}
            </span>
            <button type="button" onClick={() => navigate(row.path)} className="inline-flex items-center gap-1 justify-self-start rounded text-[11px] font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" style={{ color: "var(--c-purple)" }}
              aria-label={`${row.action} in ${row.module}`}>
              {row.action} <ArrowRight className="size-3" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
