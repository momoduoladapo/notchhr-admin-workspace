import { useState, type ReactNode } from "react";
import { BackButton } from "./components/BackButton";
import { ChevronRight } from "lucide-react";
import { Button } from "./components/ui/button";
import { EmployeePicker, type PickerNote } from "./EmployeePicker";
import { C, type ViewMode } from "./tokens";

// Page frame shared by every Manage Employees page.
export function ManageEmployeesLayout({ backLabel, trail, title, description, onBack, viewMode = "desktop", navigationControl, horizontalNavigation, children }: {
  backLabel: string;
  trail?: string;
  title: string;
  description: string;
  onBack: () => void;
  viewMode?: ViewMode;
  navigationControl?: ReactNode;
  horizontalNavigation?: ReactNode;
  children: ReactNode;
}) {
  const isMobile = viewMode === "mobile";
  return (
    <div className="flex h-full min-h-0 flex-col font-['Poppins']" style={{ background: C.bg }}>
      <div className={`flex-shrink-0 ${isMobile ? "px-3" : "px-6"} py-2`} style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-1.5">
            <BackButton showLabel className="mr-1" />
            <Button type="button" variant="ghost" size="sm" onClick={onBack}>{backLabel}</Button>
            <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            {trail && <>
              <span className="truncate text-[10px] font-medium" style={{ color: C.tertiary400 }}>{trail}</span>
              <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            </>}
            <span className="truncate text-[13px] font-bold" style={{ color: C.tertiary400 }}>Manage Employees</span>
          </div>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>
      <div className={`min-h-0 flex-1 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`}>
        <div className="mx-auto w-full max-w-[1440px]">
          <div className="mb-4">
            <h1 className="text-[18px] font-bold leading-tight" style={{ color: C.tertiary400 }}>{title}</h1>
            <p className="mt-1 text-[11px]" style={{ color: C.tertiary400 }}>{description}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

/**
 * Manage Employees for a department, branch, business unit, division or team.
 * Uses the shared EmployeePicker, so it works the same way as the Add and Edit forms.
 */
export function EmployeeAssignmentPage({ unitName, unitKind, initialIds, note, saveLabel, onSave, onBack, ...layout }: {
  unitName: string;
  unitKind: string;
  initialIds: number[];
  note?: PickerNote;
  saveLabel: string;
  onSave: (ids: number[]) => void;
  onBack: () => void;
  viewMode?: ViewMode;
  navigationControl?: ReactNode;
  horizontalNavigation?: ReactNode;
}) {
  const [selectedIds, setSelectedIds] = useState<number[]>(initialIds);
  return (
    <ManageEmployeesLayout backLabel={unitName} title="Manage Employees" description={`Choose who belongs to ${unitName}. Search by name or Staff ID, or use the filters.`} onBack={onBack} {...layout}>
      <section className="rounded-2xl border border-border p-4" style={{ background: C.white }}>
        <EmployeePicker selectedIds={selectedIds} onChange={setSelectedIds} unitKind={unitKind} note={note} viewMode={layout.viewMode} />
        <div className="mt-4 flex justify-end gap-2 border-t border-border pt-3">
          <Button type="button" variant="outline" size="sm" onClick={onBack}>Cancel</Button>
          <Button type="button" size="sm" onClick={() => onSave([...new Set(selectedIds)])}>{saveLabel}</Button>
        </div>
      </section>
    </ManageEmployeesLayout>
  );
}
