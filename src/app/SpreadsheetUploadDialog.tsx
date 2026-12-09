import { OVERLAY_HOVER_SCOPE } from "./components/interactionTheme";
import { useEffect, useRef, useState, type ChangeEvent } from "react"
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Upload,
  X,
  XCircle,
} from "lucide-react"
import { Alert, AlertDescription } from "./components/ui/alert"
import { Button } from "./components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./components/ui/dialog"
import { Input } from "./components/ui/input"
import { downloadXlsxTemplate } from "./employeeTemplate"
import { toast } from "./lib/toast"
import { C } from "./tokens"

export type SpreadsheetUploadKind = "bonuses" | "deductions" | "tax-relief" | "benefits"

const UPLOAD_CONFIG: Record<SpreadsheetUploadKind, {
  title: string
  singular: string
  description: string
  sheetName: string
  fileName: string
  headers: string[]
}> = {
  bonuses: {
    title: "Upload Bonuses",
    singular: "bonus",
    description:
      "Upload employee bonus records using the NotchHR bonus template.",
    sheetName: "Bonuses",
    fileName: "notchhr-bonuses-template.xlsx",
    headers: [
      "Employee ID",
      "Employee Full Name",
      "Bonus Type",
      "Amount",
      "Effective Date",
      "Description",
    ],
  },
  deductions: {
    title: "Upload Deductions",
    singular: "deduction",
    description:
      "Upload employee deduction records using the NotchHR deduction template.",
    sheetName: "Deductions",
    fileName: "notchhr-deductions-template.xlsx",
    headers: [
      "Employee ID",
      "Employee Full Name",
      "Deduction Type",
      "Amount",
      "Start Date",
      "End Date",
      "Description",
    ],
  },
  "tax-relief": {
    title: "Upload Tax Relief",
    singular: "tax relief",
    description:
      "Upload employee tax relief records using the NotchHR tax-relief template.",
    sheetName: "Tax Relief",
    fileName: "notchhr-tax-relief-template.xlsx",
    headers: [
      "Employee ID",
      "Employee Full Name",
      "Relief Type",
      "Amount",
      "Tax Year",
      "Reference",
      "Description",
    ],
  },
  benefits: {
    title: "Upload Benefits",
    singular: "benefit",
    description:
      "Upload employee benefit records using the NotchHR benefit template.",
    sheetName: "Benefits",
    fileName: "notchhr-benefits-template.xlsx",
    headers: [
      "Employee ID",
      "Employee Full Name",
      "Benefit Type",
      "Provider",
      "Amount",
      "Start Date",
      "End Date",
    ],
  },
}

type UploadState = "idle" | "uploading" | "success" | "error"

export function SpreadsheetUploadDialog({
  kind,
  open,
  onOpenChange,
}: {
  kind: SpreadsheetUploadKind
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const config = UPLOAD_CONFIG[kind]
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState("")
  const [uploadState, setUploadState] = useState<UploadState>("idle")

  useEffect(() => {
    if (!open) {
      setFile(null)
      setError("")
      setUploadState("idle")
    }
  }, [open, kind])

  const removeFile = () => {
    setFile(null)
    setError("")
    setUploadState("idle")
    if (inputRef.current) inputRef.current.value = ""
  }

  const chooseFile = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] ?? null
    event.target.value = ""
    if (!selected) return
    if (!selected.name.toLowerCase().endsWith(".xlsx")) {
      setFile(null)
      setUploadState("idle")
      setError("Select a valid XLSX spreadsheet file.")
      return
    }
    setFile(selected)
    setError("")
    setUploadState("idle")
  }

  const uploadFile = () => {
    if (!file) {
      setError("Select an XLSX file before uploading.")
      return
    }
    setError("")
    setUploadState("uploading")
    globalThis.setTimeout(() => {
      if (file.name.toLowerCase().includes("error")) {
        setUploadState("error")
        setError(
          `The ${config.singular} file could not be uploaded. Check that it uses the template, then try again.`,
        )
        return
      }
      setUploadState("success")
      toast.success(`The ${config.singular} file was uploaded.`)
    }, 900)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (uploadState !== "uploading") onOpenChange(nextOpen)
      }}
    >
      <DialogContent className={`font-['Poppins'] sm:max-w-lg ${OVERLAY_HOVER_SCOPE}`}>
        <DialogHeader>
          <DialogTitle className="text-base">{config.title}</DialogTitle>
          <DialogDescription className="text-xs">
            {config.description}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border p-3">
            <div className="min-w-0">
              <div className="text-xs font-semibold">
                NotchHR {config.sheetName} Template
              </div>
              <div className="mt-1 text-xs text-muted-foreground">
                XLSX with the required {config.singular} columns.
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                downloadXlsxTemplate({
                  headers: config.headers,
                  sheetName: config.sheetName,
                  fileName: config.fileName,
                })
              }
            >
              <Download /> Download Template
            </Button>
          </div>

          <div className="rounded-xl border border-dashed border-border p-5 text-center">
            <div
              className="mx-auto mb-3 flex size-10 items-center justify-center rounded-xl"
              style={{ background: C.purple100 }}
            >
              <FileSpreadsheet className="size-5" style={{ color: C.purple }} />
            </div>
            <div className="truncate text-xs font-semibold">
              {file?.name ?? `Select a ${config.singular} spreadsheet`}
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              Accepted file type: XLSX
            </div>
            <Input
              ref={inputRef}
              type="file"
              accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              onChange={chooseFile}
              className="sr-only"
              aria-label={`Choose ${config.singular} spreadsheet`}
            />
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploadState === "uploading"}
                onClick={() => inputRef.current?.click()}
              >
                <Upload /> {file ? "Replace File" : "Select XLSX File"}
              </Button>
              {file && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={uploadState === "uploading"}
                  onClick={removeFile}
                >
                  <X /> Remove
                </Button>
              )}
            </div>
          </div>

          {uploadState === "uploading" && (
            <Alert>
              <Loader2 className="animate-spin" />
              <AlertDescription className="text-xs">
                Uploading {file?.name}…
              </AlertDescription>
            </Alert>
          )}
          {uploadState === "success" && (
            <Alert>
              <CheckCircle2 />
              <AlertDescription className="text-xs">
                Upload complete. The {config.singular} file is ready for
                processing.
              </AlertDescription>
            </Alert>
          )}
          {(error || uploadState === "error") && (
            <Alert variant="destructive">
              <XCircle />
              <AlertDescription className="text-xs">{error}</AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={uploadState === "uploading"}
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
          <Button
            type="button"
            disabled={!file || uploadState === "uploading"}
            onClick={uploadFile}
          >
            {uploadState === "uploading" ? (
              <Loader2 className="animate-spin" />
            ) : (
              <Upload />
            )}
            {uploadState === "uploading"
              ? "Uploading…"
              : uploadState === "error"
                ? "Retry Upload"
                : "Upload"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
