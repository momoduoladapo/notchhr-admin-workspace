import { useMemo, useRef, useState, type FormEvent } from "react"
import { BackButton } from "./components/BackButton";
import {
  Bold,
  Check,
  ChevronLeft,
  ChevronRight,
  Italic,
  List as ListIcon,
  ListOrdered,
  Plus,
  Search,
  Trash2,
  UserPlus,
  X,
} from "lucide-react"
import { Button } from "./components/ui/button"
import { Checkbox } from "./components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./components/ui/dialog"
import { Input } from "./components/ui/input"
import { Label } from "./components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./components/ui/table"
import { toast } from "./lib/toast"
import { C, type ViewMode } from "./tokens"
import { departmentEmployeeIds, departmentNote, getDepartmentInitials, type DepartmentRecord } from "./departments"
import { EmployeePickerField, HeadPicker } from "./EmployeePicker"
import { isActiveEmployee } from "./employeeStore"
import { EmployeeAvatar } from "./components/EmployeeAvatar"
import type { EmployeeProfileReference } from "./employeeProfileNavigation"
import { EMPLOYEES } from "./workforce"
import { useScreenViewMode } from "./attendance-concept/ui/kit"

type OrganisationEmployee = {
  id: number
  name: string
  jobRole: string
  branch: string
  department: string
  isDemo?: boolean
}

const MOCK_EMPLOYEES: OrganisationEmployee[] = EMPLOYEES.map((employee) => ({
  id: employee.id,
  name: `${employee.firstName} ${employee.lastName}`,
  jobRole: employee.jobRole,
  branch: employee.branch,
  department: employee.department,
}))
const EMPLOYEES_PER_PAGE = 10

const MOCK_JOB_ROLES = [
  "Department Manager",
  "Product Manager",
  "Software Engineer",
  "Quality Assurance Engineer",
  "Business Analyst",
  "Operations Specialist",
  "Customer Support Specialist",
  "Marketing Executive",
  "Finance Officer",
  "People Operations Partner",
  "Legal Counsel",
  "Data Analyst",
] as const

function RoleSelector({
  roles,
  onAdd,
}: {
  roles: string[]
  onAdd: (role: string) => void
}) {
  const [search, setSearch] = useState("")
  const filtered = MOCK_JOB_ROLES.filter(
    (role) =>
      role.toLowerCase().includes(search.toLowerCase()) &&
      !roles.includes(role),
  )

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="w-full justify-between font-normal"
        >
          <span className="flex items-center gap-2">
            <Search className="size-4" />
            Search and select job roles
          </span>
          <ChevronRight className="size-4 rotate-90" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[var(--radix-popover-trigger-width)] p-2"
      >
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search job roles"
          className="h-8 text-xs mb-2"
        />
        <div className="max-h-56 overflow-y-auto grid gap-1">
          {filtered.map((role) => (
            <Button
              key={role}
              type="button"
              variant="ghost"
              className="justify-start h-8 text-xs"
              onClick={() => onAdd(role)}
            >
              <Plus className="size-3.5" /> {role}
            </Button>
          ))}
          {filtered.length === 0 && (
            <div className="px-3 py-6 text-center text-xs text-muted-foreground">
              No available roles found.
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

function RichTextEditor({
  value,
  onChange,
  invalid,
}: {
  value: string
  onChange: (value: string) => void
  invalid: boolean
}) {
  const editorRef = useRef<HTMLDivElement>(null)
  const command = (name: string, commandValue?: string) => {
    editorRef.current?.focus()
    document.execCommand(name, false, commandValue)
    onChange(editorRef.current?.innerHTML ?? "")
  }

  return (
    <div
      className={`rounded-lg border overflow-hidden ${
        invalid ? "border-destructive" : "border-input"
      }`}
    >
      <div
        className="flex items-center gap-1 flex-wrap p-1.5 border-b border-border"
        style={{ background: C.tertiary50 }}
      >
        <Select
          defaultValue="p"
          onValueChange={(value) => command("formatBlock", value)}
        >
          <SelectTrigger size="sm" className="w-28 border-0 bg-transparent">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="p">Paragraph</SelectItem>
            <SelectItem value="h2">Heading 2</SelectItem>
            <SelectItem value="h3">Heading 3</SelectItem>
          </SelectContent>
        </Select>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => command("bold")}
          aria-label="Bold"
        >
          <Bold />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => command("italic")}
          aria-label="Italic"
        >
          <Italic />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => command("insertUnorderedList")}
          aria-label="Bulleted list"
        >
          <ListIcon />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => command("insertOrderedList")}
          aria-label="Numbered list"
        >
          <ListOrdered />
        </Button>
      </div>
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Department Description"
        data-placeholder="Describe the department, its purpose, and responsibilities."
        className="min-h-36 px-3 py-3 text-xs outline-none bg-input-background empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground"
        dangerouslySetInnerHTML={{ __html: value }}
        onInput={(event) => onChange(event.currentTarget.innerHTML)}
      />
    </div>
  )
}

/**
 * Add Department, and Edit Department when `initial` is given: the same fields either way,
 * including the Head of Department (HOD).
 */
export function AddDepartmentPage({
  departments,
  initial,
  onCreate,
  onCancel,
  viewMode: previewMode = "desktop",
  navigationControl,
  horizontalNavigation,
  onViewEmployee,
}: {
  departments: DepartmentRecord[]
  /** The department being edited. Omit to add a new department. */
  initial?: DepartmentRecord
  onCreate: (department: DepartmentRecord) => void
  onCancel: () => void
  viewMode?: ViewMode
  navigationControl?: React.ReactNode
  horizontalNavigation?: React.ReactNode
  onViewEmployee?: (employee: EmployeeProfileReference) => void
}) {
  // Follow the real screen width as well as the preview switch, so phones get the one-column form.
  const viewMode = useScreenViewMode(previewMode)
  const editing = Boolean(initial)
  const [name, setName] = useState(initial?.name ?? "")
  const [description, setDescription] = useState(initial?.description ?? "")
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<number[]>(() => (initial ? departmentEmployeeIds(initial) : []))
  const [roles, setRoles] = useState<string[]>(initial?.jobRoles ?? [])
  const [manualRole, setManualRole] = useState("")
  const [assignments, setAssignments] = useState<Record<number, string>>(() =>
    Object.fromEntries(Object.entries(initial?.employeeAssignments ?? {}).filter(([, role]) => role).map(([id, role]) => [Number(id), role])),
  )
  // Head of Department: chosen from the department's active employees.
  const [hodId, setHodId] = useState<number | null>(() => {
    if (!initial?.manager) return null
    return MOCK_EMPLOYEES.find((employee) => employee.name === initial.manager && departmentEmployeeIds(initial).includes(employee.id))?.id ?? null
  })
  const [errors, setErrors] = useState<{
    name?: string
    description?: string
    role?: string
  }>({})
  const isMobile = viewMode === "mobile"
  const selectedEmployees = useMemo(
    () =>
      MOCK_EMPLOYEES.filter((employee) =>
        selectedEmployeeIds.includes(employee.id),
      ),
    [selectedEmployeeIds],
  )

  const hodOptions = selectedEmployees.filter((employee) => isActiveEmployee(employee.id))
  const toggleEmployee = (employeeId: number) => {
    setSelectedEmployeeIds((current) => {
      if (current.includes(employeeId)) {
        if (hodId === employeeId) setHodId(null)
        setAssignments((existing) => {
          const next = { ...existing }
          delete next[employeeId]
          return next
        })
        return current.filter((id) => id !== employeeId)
      }
      return [...current, employeeId]
    })
  }

  const addRole = (rawRole: string) => {
    const role = rawRole.trim().replace(/\s+/g, " ")
    if (!role) {
      setErrors((current) => ({
        ...current,
        role: "Enter a job role title before adding it.",
      }))
      return
    }
    if (
      roles.some((existing) => existing.toLowerCase() === role.toLowerCase())
    ) {
      setErrors((current) => ({
        ...current,
        role: "This job role has already been added.",
      }))
      return
    }
    setRoles((current) => [...current, role])
    setManualRole("")
    setErrors((current) => ({ ...current, role: undefined }))
  }

  const removeRole = (role: string) => {
    setRoles((current) => current.filter((item) => item !== role))
    setAssignments((current) =>
      Object.fromEntries(
        Object.entries(current).filter(
          ([, assignedRole]) => assignedRole !== role,
        ),
      ),
    )
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const normalizedName = name.trim().replace(/\s+/g, " ")
    const plainDescription = description
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/g, " ")
      .trim()
    const nextErrors: typeof errors = {}
    if (!normalizedName) nextErrors.name = "Department Name is required."
    else if (
      departments.some(
        (department) =>
          department.id !== initial?.id &&
          department.name.toLowerCase() === normalizedName.toLowerCase(),
      )
    ) {
      nextErrors.name = "A department with this name already exists."
    }
    // Departments created before descriptions existed can be edited without adding one.
    if (!plainDescription && !(editing && !initial?.description))
      nextErrors.description = "Department Description is required."
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      toast.error("Please correct the highlighted fields.")
      return
    }

    const assignmentEntries = Object.fromEntries(
      selectedEmployees.map((employee) => [
        String(employee.id),
        assignments[employee.id] ?? "",
      ]),
    )
    const manager = hodOptions.find((employee) => employee.id === hodId)?.name ?? null
    onCreate({
      ...initial,
      id: initial?.id ?? `department-${Date.now()}`,
      name: normalizedName,
      initials: getDepartmentInitials(normalizedName),
      employeeCount: selectedEmployees.length,
      manager,
      createdAt: initial ? initial.createdAt : new Date().toISOString(),
      description,
      jobRoles: roles,
      employeeIds: selectedEmployeeIds,
      employeeAssignments: assignmentEntries,
    })
    toast.success(editing ? `${normalizedName} was updated.` : `${normalizedName} was added successfully.`)
  }

  return (
    <div
      className="h-full min-h-0 flex flex-col font-['Poppins']"
      style={{ background: C.bg }}
    >
      <div
        className={`flex-shrink-0 ${isMobile ? "px-3" : "px-6"} py-2`}
        style={{
          background: C.white,
          borderBottom: "1px solid var(--c-border-solid)",
        }}
      >
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 min-w-0">
            <BackButton showLabel className="mr-1" />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onCancel}
              className="h-7 px-1.5 text-[10px]"
            >
              Department Dashboard
            </Button>
            <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onCancel}
              className="h-7 px-1.5 text-[10px]"
            >
              All Departments
            </Button>
            <ChevronRight size={9} style={{ color: C.tertiary200 }} />
            <span
              className="text-[12px] font-bold"
              style={{ color: C.tertiary400 }}
            >
              {editing ? "Edit Department" : "New Department"}
            </span>
          </div>
          {navigationControl}
        </div>
        {horizontalNavigation}
      </div>

      <form
        onSubmit={submit}
        className={`flex-1 min-h-0 overflow-y-auto ${isMobile ? "p-3" : "p-5"}`}
        noValidate
      >
        <div className="mb-4">
          <div
            className="text-[18px] font-bold leading-tight"
            style={{ color: C.tertiary400 }}
          >
            {editing ? "Edit Department" : "Add Department"}
          </div>
          <p className="text-[11px] mt-1" style={{ color: C.tertiary400 }}>
            {editing
              ? "Update the department details, employees, Head of Department, job roles and role assignments."
              : "Create a department, select employees, choose the Head of Department, define job roles, and complete role assignments."}
          </p>
        </div>

        <section
          className="rounded-2xl border border-border p-4 mb-4"
          style={{ background: C.white }}
        >
          <div
            className="text-[13px] font-bold mb-4"
            style={{ color: C.tertiary400 }}
          >
            Department Information
          </div>
          <div
            // Cells may shrink below their content (e.g. a long HOD name), so no field spills out of the card.
            className={`grid gap-4 [&>*]:min-w-0 ${
              isMobile
                ? "grid-cols-1"
                : viewMode === "tablet"
                  ? "grid-cols-2"
                  : "grid-cols-4"
            }`}
          >
            <div className="grid gap-2">
              <Label htmlFor="new-department-name" className="text-[10px]">
                Department Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="new-department-name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value)
                  if (errors.name)
                    setErrors((current) => ({ ...current, name: undefined }))
                }}
                placeholder="Type department name"
                maxLength={80}
                aria-invalid={Boolean(errors.name)}
              />
              {errors.name && (
                <p className="text-[10px] text-destructive" role="alert">
                  {errors.name}
                </p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="department-size" className="text-[10px]">
                Department Size
              </Label>
              <Input
                id="department-size"
                value={selectedEmployees.length}
                readOnly
                aria-readonly="true"
              />
              <p className="text-[9px]" style={{ color: C.tertiary400 }}>
                Updates automatically from selected employees.
              </p>
            </div>
            <div className="grid gap-2">
              <Label className="text-[10px]">Add Employee(s)</Label>
              <EmployeePickerField
                id="department-employees"
                selectedIds={selectedEmployeeIds}
                unitKind="department"
                unitLabel={name.trim() || "this department"}
                note={departmentNote(departments, initial?.id)}
                viewMode={previewMode}
                onConfirm={(ids) => {
                  setSelectedEmployeeIds(ids)
                  if (hodId !== null && !ids.includes(hodId)) setHodId(null)
                }}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="department-hod" className="text-[10px]">
                Head of Department (HOD)
              </Label>
              <HeadPicker
                id="department-hod"
                label="Head of Department (HOD)"
                memberIds={selectedEmployeeIds}
                value={hodId}
                onChange={setHodId}
              />
              <p className="text-[9px]" style={{ color: C.tertiary400 }}>
                Choose the person who leads this department. Only active people in this department can be chosen.
              </p>
            </div>
          </div>

          {selectedEmployees.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {selectedEmployees.map((employee) => (
                <div
                  key={employee.id}
                  className="flex items-center gap-2 rounded-full border border-border pl-3 pr-1 py-1"
                  style={{ background: C.tertiary50 }}
                >
                  <Button type="button" variant="ghost" onClick={() => onViewEmployee?.({ name: employee.name, jobRole: employee.jobRole, department: employee.department, branch: employee.branch })} className="h-auto gap-2 rounded-full p-0 hover:bg-transparent">
                    <EmployeeAvatar name={employee.name} className="size-6" />
                    <span className="text-[10px] font-medium" style={{ color: C.tertiary400 }}>{employee.name}</span>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-6 rounded-full"
                    onClick={() => toggleEmployee(employee.id)}
                    aria-label={`Remove ${employee.name}`}
                  >
                    <X className="size-3" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          <div className="grid gap-2 mt-4">
            <Label className="text-[10px]">
              Department Description <span className="text-destructive">*</span>
            </Label>
            <RichTextEditor
              value={description}
              onChange={(value) => {
                setDescription(value)
                if (errors.description)
                  setErrors((current) => ({
                    ...current,
                    description: undefined,
                  }))
              }}
              invalid={Boolean(errors.description)}
            />
            {errors.description && (
              <p className="text-[10px] text-destructive" role="alert">
                {errors.description}
              </p>
            )}
          </div>
        </section>

        <section
          className="rounded-2xl border border-border p-4 mb-4"
          style={{ background: C.white }}
        >
          <div
            className="text-[13px] font-bold mb-4"
            style={{ color: C.tertiary400 }}
          >
            Department Job Roles & Employee Information
          </div>
          <div
            className={`grid gap-4 ${
              viewMode === "desktop" ? "grid-cols-2" : "grid-cols-1"
            }`}
          >
            <div className="rounded-xl border border-border p-3">
              <div className="grid gap-2 mb-3">
                <Label className="text-[10px]">
                  Search & Select Department Roles
                </Label>
                <RoleSelector roles={roles} onAdd={addRole} />
              </div>
              <div className="grid gap-2 mb-3">
                <Label htmlFor="manual-job-role" className="text-[10px]">
                  Specify Job Role
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="manual-job-role"
                    value={manualRole}
                    onChange={(event) => {
                      setManualRole(event.target.value)
                      if (errors.role)
                        setErrors((current) => ({
                          ...current,
                          role: undefined,
                        }))
                    }}
                    placeholder="Job Role Title"
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault()
                        addRole(manualRole)
                      }
                    }}
                  />
                  <Button type="button" onClick={() => addRole(manualRole)}>
                    <Plus /> Add
                  </Button>
                </div>
                {errors.role && (
                  <p className="text-[10px] text-destructive" role="alert">
                    {errors.role}
                  </p>
                )}
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-[10px]">
                      Job Role Title
                    </TableHead>
                    <TableHead className="text-[10px] text-right">
                      Action
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {roles.map((role) => (
                    <TableRow key={role}>
                      <TableCell className="text-[10px] font-medium">
                        {role}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-7"
                          onClick={() => removeRole(role)}
                          aria-label={`Remove ${role}`}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {roles.length === 0 && (
                <div
                  className="py-6 text-center text-[10px]"
                  style={{ color: C.tertiary400 }}
                >
                  No department <strong>JOB ROLES</strong> specified for this
                  department!
                </div>
              )}
            </div>

            <div className="rounded-xl border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-[10px]">Full Name</TableHead>
                    <TableHead className="text-[10px]">Job Role</TableHead>
                    <TableHead className="text-[10px] text-right">
                      Action
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedEmployees.map((employee) => (
                    <TableRow key={employee.id}>
                      <TableCell>
                        <div role="link" tabIndex={0} onClick={() => onViewEmployee?.({ name: employee.name, jobRole: employee.jobRole, department: employee.department, branch: employee.branch })} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onViewEmployee?.({ name: employee.name, jobRole: employee.jobRole, department: employee.department, branch: employee.branch }); } }} className="flex cursor-pointer items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                          <EmployeeAvatar name={employee.name} className="size-8" />
                          <div>
                            <div className="text-[10px] font-semibold" style={{ color: C.tertiary400 }}>{employee.name}</div>
                            <div className="text-[8px] mt-0.5" style={{ color: C.tertiary400 }}>
                              {employee.isDemo ? "Dummy record — not an actual organisation employee" : employee.jobRole}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Select
                          value={assignments[employee.id] || undefined}
                          onValueChange={(role) =>
                            setAssignments((current) => ({
                              ...current,
                              [employee.id]: role,
                            }))
                          }
                          disabled={roles.length === 0}
                        >
                          <SelectTrigger size="sm" className="min-w-40">
                            <SelectValue
                              placeholder={
                                roles.length ? "Assign role" : "Add roles first"
                              }
                            />
                          </SelectTrigger>
                          <SelectContent>
                            {roles.map((role) => (
                              <SelectItem key={role} value={role}>
                                {role}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-7"
                          onClick={() => toggleEmployee(employee.id)}
                          aria-label={`Remove ${employee.name}`}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {selectedEmployees.length === 0 && (
                <div
                  className="py-10 text-center text-[10px]"
                  style={{ color: C.tertiary400 }}
                >
                  No Data
                </div>
              )}
            </div>
          </div>
        </section>

        <div
          className={`rounded-2xl border border-border p-4 flex ${
            isMobile ? "flex-col-reverse" : "items-center justify-between"
          } gap-3`}
          style={{ background: C.white }}
        >
          <p className="text-[10px]" style={{ color: C.tertiary400 }}>
            All information is stored in frontend session state for this
            prototype.
          </p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit">
              <Check /> {editing ? "Save Changes" : "Create Department"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
