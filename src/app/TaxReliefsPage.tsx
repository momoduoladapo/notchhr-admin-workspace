import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  Grid2X2,
  List,
  Search,
  Upload,
} from "lucide-react";
import { Alert, AlertDescription } from "./components/ui/alert";
import { EmployeeAvatar } from "./components/EmployeeAvatar";
import type { EmployeeProfileReference } from "./employeeProfileNavigation";
import { Button } from "./components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./components/ui/dialog";
import { Input } from "./components/ui/input";
import { Progress } from "./components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./components/ui/table";
import { toast } from "./lib/toast";
import { C, type ViewMode } from "./tokens";
import { SpreadsheetUploadDialog } from "./SpreadsheetUploadDialog";
import {
  StructureOverviewOverall,
  StructureOverviewStrength,
  StructureRecentCard,
  StructureRecentGrid,
  StructureRecentSection,
  StructureRecentViewAction,
} from "./StructureOverviewSections";

type ReliefRecord = {
  id: number;
  employeeName: string;
  department: string;
  reliefCount: number;
  amountEarned: string;
};

export const RELIEF_RECORDS: ReliefRecord[] = [
  { id: 1, employeeName: "Stanley Nduaguibe", department: "No department", reliefCount: 1, amountEarned: "49000000" },
  { id: 2, employeeName: "UmohHR HR", department: "No department", reliefCount: 1, amountEarned: "49000000" },
  { id: 3, employeeName: "Victoria Adeniji", department: "QA and Deployment", reliefCount: 1, amountEarned: "67000000" },
  { id: 4, employeeName: "Stanley Nduaguibe", department: "SALES", reliefCount: 1, amountEarned: "3400000" },
  { id: 5, employeeName: "Fayokemi Adeniji", department: "No department", reliefCount: 1, amountEarned: "108400000" },
  { id: 6, employeeName: "kehinde rufai", department: "People and culture", reliefCount: 1, amountEarned: "37000000" },
  { id: 7, employeeName: "SIMEONOye2 Adeniji", department: "MOBILE", reliefCount: 1, amountEarned: "20200000" },
  { id: 8, employeeName: "SimeonAdeb Oyebola22", department: "No department", reliefCount: 1, amountEarned: "32800000" },
  { id: 9, employeeName: "Odunayo Oseni", department: "No department", reliefCount: 1, amountEarned: "77200000" },
  { id: 10, employeeName: "Umoh Onboarding", department: "DEVELOPMENT", reliefCount: 1, amountEarned: "71800000" },
  { id: 11, employeeName: "Employee record with no name supplied", department: "No department", reliefCount: 1, amountEarned: "75400000" },
];

const TOTAL_RELIEF_COUNT = 19;

function formatAmount(value: string) {
  return value.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function UploadReliefsDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    if (!open) {
      setFile(null);
      setError("");
      setProgress(0);
      setUploading(false);
      setComplete(false);
    }
  }, [open]);

  useEffect(() => {
    if (!uploading) return;
    const timer = window.setInterval(() => {
      setProgress(current => {
        const next = Math.min(100, current + 20);
        if (next === 100) {
          window.clearInterval(timer);
          window.setTimeout(() => {
            setUploading(false);
            setComplete(true);
            toast.success("Relief file uploaded successfully.");
          }, 250);
        }
        return next;
      });
    }, 180);
    return () => window.clearInterval(timer);
  }, [uploading]);

  const chooseFile = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] ?? null;
    event.target.value = "";
    if (!selected) return;
    if (!selected.name.toLowerCase().endsWith(".xlsx")) {
      setFile(null);
      setComplete(false);
      setError("Please select a valid .xlsx spreadsheet file.");
      return;
    }
    setFile(selected);
    setError("");
    setComplete(false);
    setProgress(0);
  };

  return (
    <Dialog open={open} onOpenChange={openValue => {
      if (!uploading) onOpenChange(openValue);
    }}>
      <DialogContent className="font-['Poppins'] sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base">Upload Reliefs</DialogTitle>
          <DialogDescription className="text-xs">
            Upload tax relief records using a supported Excel spreadsheet file.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          <div className="rounded-xl border border-dashed border-border p-5 text-center">
            <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-xl" style={{ background: C.purple100 }}>
              <FileSpreadsheet className="size-5" style={{ color: C.purple }} />
            </div>
            <div className="text-xs font-semibold" style={{ color: C.tertiary800 }}>
              {file ? file.name : "Select a relief spreadsheet"}
            </div>
            <div className="mt-1 text-[9px]" style={{ color: C.tertiary400 }}>Accepted file type: .xlsx</div>
            <Input
              ref={inputRef}
              type="file"
              accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              onChange={chooseFile}
              className="sr-only"
              aria-label="Choose relief spreadsheet"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-4"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
            >
              <Upload /> {file ? "Replace File" : "Browse File"}
            </Button>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription className="text-xs">{error}</AlertDescription>
            </Alert>
          )}

          {uploading && (
            <div className="grid gap-2" aria-live="polite">
              <div className="flex items-center justify-between text-[10px]">
                <span>Uploading {file?.name}</span>
                <span className="font-semibold">{progress}%</span>
              </div>
              <Progress value={progress} aria-label={`Upload progress ${progress}%`} />
            </div>
          )}

          {complete && (
            <Alert>
              <CheckCircle2 />
              <AlertDescription className="text-xs">Upload complete. The relief file is ready for processing.</AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" disabled={uploading} onClick={() => onOpenChange(false)}>
            {complete ? "Close" : "Cancel"}
          </Button>
          {!complete && (
            <Button
              type="button"
              disabled={!file || uploading}
              onClick={() => {
                setError("");
                setProgress(0);
                setUploading(true);
              }}
            >
              <Upload /> {uploading ? "Uploading..." : "Upload"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function TaxReliefsPage({
  onBack,
  onViewEmployee,
  openUploadOnMount = false,
  onInitialUploadHandled,
  viewMode = "desktop",
  navigationControl,
  horizontalNavigation,
}: {
  onBack: () => void;
  onViewEmployee?: (employee: EmployeeProfileReference) => void;
  openUploadOnMount?: boolean;
  onInitialUploadHandled?: () => void;
  viewMode?: ViewMode;
  navigationControl?: React.ReactNode;
  horizontalNavigation?: React.ReactNode;
}) {
  const [search, setSearch] = useState("");
  const [presentation, setPresentation] = useState<"grid" | "list">(() =>
    sessionStorage.getItem("notchhr-tax-reliefs-view") === "list" ? "list" : "grid"
  );
  const [page, setPage] = useState(1);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [viewingRecord, setViewingRecord] = useState<ReliefRecord | null>(null);
  const isMobile = viewMode === "mobile";
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return RELIEF_RECORDS;
    return RELIEF_RECORDS.filter(record =>
      `${record.employeeName} ${record.department} ${record.reliefCount} ${record.amountEarned} ${formatAmount(record.amountEarned)}`
        .toLowerCase()
        .includes(query)
    );
  }, [search]);
  const pageSize = 6;
  const recordPageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const totalPages = search.trim() ? recordPageCount : Math.max(recordPageCount, Math.ceil(TOTAL_RELIEF_COUNT / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRecords = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const overviewItems = RELIEF_RECORDS.map(record => ({ id: String(record.id), name: record.employeeName, value: record.reliefCount }));
  const changeView = (view: "grid" | "list") => {
    setPresentation(view);
    sessionStorage.setItem("notchhr-tax-reliefs-view", view);
  };

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);
  useEffect(() => {
    if (openUploadOnMount) {
      setUploadOpen(true);
      onInitialUploadHandled?.();
    }
  }, [openUploadOnMount, onInitialUploadHandled]);

  return (
    <div className="h-full min-h-0 flex flex-col font-['Poppins']" style={{ background: C.bg }}>
      <div className={`flex-shrink-0 ${isMobile ? "px-3" : "px-6"} py-2`} style={{ background: C.white, borderBottom: "1px solid var(--c-border-solid)" }}>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5">
            <Button type="button" variant="ghost" size="sm" className="h-7 px-1.5 text-[10px]" onClick={onBack}>Employee</Button>
            <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            <span className="text-[12px] font-bold" style={{ color: C.tertiary800 }}>Tax Reliefs</span>
          </div>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>

      <div className={`flex-1 min-h-0 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`}>
        <div className={`flex ${isMobile ? "flex-col" : "items-start justify-between"} gap-4 mb-4`}>
          <div>
            <div className="text-[18px] font-bold" style={{ color: C.tertiary800 }}>Tax Reliefs</div>
            <p className="text-[11px] mt-1" style={{ color: C.tertiary400 }}>Review tax-relief coverage, recent uploads, and employee relief activity.</p>
          </div>
          <Button type="button" size="sm" onClick={() => setUploadOpen(true)}><Upload /> Upload Reliefs</Button>
        </div>

        <StructureOverviewOverall items={overviewItems} itemLabel="Employees" valueLabel="Relief Entries" assignedLabel="Employees (With Reliefs)" unassignedLabel="Employees (No Relief)" viewMode={viewMode} />

        <StructureRecentSection
          title="Recently Uploaded Tax Reliefs"
          description="The latest employee tax-relief records available for review."
          viewMode={viewMode}
          controls={(
            <div className={`flex ${isMobile ? "w-full flex-col" : "items-center"} gap-2`}>
              <div className={`relative ${isMobile ? "w-full" : "w-64"}`}>
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 pointer-events-none" style={{ color: C.tertiary400 }} />
                <Input value={search} onChange={event => { setSearch(event.target.value); setPage(1); }} placeholder="Search reliefs" className="h-8 pl-9 text-xs" />
              </div>
              <div className="flex items-center gap-1 rounded-lg border border-border bg-white p-1" role="group" aria-label="Tax relief record view">
                <Button type="button" size="icon" variant={presentation === "grid" ? "soft" : "ghost"} className="size-7" onClick={() => changeView("grid")} aria-label="Grid View" aria-pressed={presentation === "grid"}><Grid2X2 /></Button>
                <Button type="button" size="icon" variant={presentation === "list" ? "soft" : "ghost"} className="size-7" onClick={() => changeView("list")} aria-label="List View" aria-pressed={presentation === "list"}><List /></Button>
              </div>
            </div>
          )}
        >
          {presentation === "grid" ? (
            <StructureRecentGrid viewMode={viewMode}>
              {pageRecords.map(record => (
                <StructureRecentCard
                  key={record.id}
                  name={record.employeeName}
                  summary={`${record.reliefCount} relief ${record.reliefCount === 1 ? "entry" : "entries"}`}
                  metadata={`${record.department} · ${formatAmount(record.amountEarned)}`}
                  actions={<StructureRecentViewAction name={record.employeeName} onView={() => setViewingRecord(record)} />}
                  onOpen={() => onViewEmployee?.({ name: record.employeeName, department: record.department })}
                />
              ))}
              {pageRecords.length === 0 && <div className="col-span-full py-12 text-center text-xs text-muted-foreground">{search.trim() ? "No relief records match your search." : "Record details for this page were not supplied."}</div>}
            </StructureRecentGrid>
          ) : (
          <div className="overflow-x-auto">
            <Table className="min-w-[760px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12 px-4 text-[10px]">#</TableHead>
                  <TableHead className="text-[10px]">Employee Name</TableHead>
                  <TableHead className="text-[10px]">Department</TableHead>
                  <TableHead className="text-[10px] text-center">Relief Count</TableHead>
                  <TableHead className="text-[10px] text-right">Amount Earned</TableHead>
                  <TableHead className="px-4 text-[10px] text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageRecords.map(record => (
                  <TableRow key={record.id}>
                    <TableCell className="px-4 text-[10px]">{record.id}</TableCell>
                    <TableCell>
                      <div role="link" tabIndex={0} onClick={() => onViewEmployee?.({ name: record.employeeName, department: record.department })} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onViewEmployee?.({ name: record.employeeName, department: record.department }); } }} className="flex cursor-pointer items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        <EmployeeAvatar name={record.employeeName} className="size-8" />
                        <span className="text-[11px] font-semibold">{record.employeeName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-[10px]">{record.department}</TableCell>
                    <TableCell className="text-[10px] text-center">{record.reliefCount}</TableCell>
                    <TableCell className="text-[10px] text-right">{formatAmount(record.amountEarned)}</TableCell>
                    <TableCell className="px-4 text-right"><StructureRecentViewAction name={record.employeeName} onView={() => setViewingRecord(record)} /></TableCell>
                  </TableRow>
                ))}
                {pageRecords.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="h-32 text-center text-xs text-muted-foreground">
                      {search.trim()
                        ? "No relief records match your search."
                        : "Record details for this page were not supplied."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          )}

          <div className={`-mx-4 -mb-4 mt-4 flex ${isMobile ? "flex-col" : "items-center justify-between"} gap-3 border-t border-border px-4 py-3`}>
            <span className="text-[9px]" style={{ color: C.tertiary400 }}>{pageSize} records per page</span>
            <div className="flex items-center gap-1">
              <Button type="button" variant="soft" size="sm" disabled={safePage <= 1} onClick={() => setPage(value => Math.max(1, value - 1))}><ChevronLeft /> Previous</Button>
              <Button type="button" variant="soft" size="icon" className="size-8">{safePage}</Button>
              <span className="text-[10px] font-semibold px-1">{safePage} of {totalPages}</span>
              <Button type="button" variant="soft" size="sm" disabled={safePage >= totalPages} onClick={() => setPage(value => Math.min(totalPages, value + 1))}>Next <ChevronRight /></Button>
            </div>
          </div>
        </StructureRecentSection>
        <StructureOverviewStrength items={overviewItems} title="Tax Relief Strength" description="Available relief-entry distribution by employee." valueLabel="Relief Entries" viewMode={viewMode} />
      </div>

      <SpreadsheetUploadDialog kind="tax-relief" open={uploadOpen} onOpenChange={setUploadOpen} />

      <Dialog open={Boolean(viewingRecord)} onOpenChange={open => {
        if (!open) setViewingRecord(null);
      }}>
        <DialogContent className="font-['Poppins'] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Relief Record</DialogTitle>
            <DialogDescription className="text-xs">Read-only details for this uploaded relief record.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 rounded-xl border border-border p-4 text-xs">
            <div className="flex justify-between gap-4"><span className="text-muted-foreground">Employee</span><span className="font-semibold text-right">{viewingRecord?.employeeName}</span></div>
            <div className="flex justify-between gap-4"><span className="text-muted-foreground">Department</span><span className="font-medium text-right">{viewingRecord?.department}</span></div>
            <div className="flex justify-between gap-4"><span className="text-muted-foreground">Relief Count</span><span className="font-medium">{viewingRecord?.reliefCount}</span></div>
            <div className="flex justify-between gap-4"><span className="text-muted-foreground">Amount Earned</span><span className="font-semibold">{viewingRecord ? formatAmount(viewingRecord.amountEarned) : ""}</span></div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setViewingRecord(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
