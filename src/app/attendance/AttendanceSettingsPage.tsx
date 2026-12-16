import { useEffect, useMemo, useState, type FormEvent, type KeyboardEvent } from "react";
import { Building2, Check, ChevronsUpDown, MapPin, Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "../components/ui/button";
import { Checkbox } from "../components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "../components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Switch } from "../components/ui/switch";
import { TableCell, TableRow } from "../components/ui/table";
import { toast } from "../lib/toast";
import type { ViewMode } from "../tokens";
import { ORGANISATION_NAME, newId, useAttendance, type BranchLocation, type GeoLocation, type ShiftBlock } from "./attendanceData";
import { DataTable, PageFrame, SectionTitle, Surface, TEXT, cellText } from "./attendanceUi";
import { RowActions } from "./AttendanceListPage";

const FALLBACK_TIMEZONES = ["UTC"];
function timezoneOptions(): string[] {
  try {
    const supported = (Intl as unknown as { supportedValuesOf?: (key: string) => string[] }).supportedValuesOf?.("timeZone");
    return supported?.length ? supported : FALLBACK_TIMEZONES;
  } catch {
    return FALLBACK_TIMEZONES;
  }
}

function SettingRow({ id, label, description, checked, onChange, disabled }: { id: string; label: string; description?: string; checked: boolean; onChange: (value: boolean) => void; disabled?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border border-border p-3">
      <div className="min-w-0">
        <Label htmlFor={id} className="text-[12px] font-semibold" style={{ color: TEXT }}>{label}</Label>
        {description && <p className="mt-0.5 text-[11px] leading-relaxed" style={{ color: TEXT }}>{description}</p>}
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} disabled={disabled} className="mt-0.5" />
    </div>
  );
}

// Boundary set-up for the head office or a branch. Values are entered by the administrator; none are assumed.
function LocationDialog({ open, title, branchOptions, initial, onOpenChange, onSave }: {
  open: boolean;
  title: string;
  branchOptions?: string[];
  initial: (GeoLocation & { branch?: string }) | null;
  onOpenChange: (open: boolean) => void;
  onSave: (location: GeoLocation & { branch: string }) => void;
}) {
  const [branch, setBranch] = useState("");
  const [address, setAddress] = useState("");
  const [radius, setRadius] = useState("");
  const [accuracy, setAccuracy] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setBranch(initial?.branch ?? "");
    setAddress(initial?.address ?? "");
    setRadius(initial ? String(initial.radius) : "");
    setAccuracy(initial ? String(initial.accuracy) : "");
    setError("");
  }, [open, initial]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (branchOptions && !branch) return setError("Select a branch.");
    if (!address.trim()) return setError("Address is required.");
    const radiusValue = Number(radius);
    const accuracyValue = Number(accuracy);
    if (!radius || !Number.isFinite(radiusValue) || radiusValue <= 0) return setError("Boundary radius must be a positive number of metres.");
    if (!accuracy || !Number.isFinite(accuracyValue) || accuracyValue <= 0) return setError("GPS accuracy must be a positive number of metres.");
    onSave({ branch, address: address.trim().replace(/\s+/g, " "), radius: radiusValue, accuracy: accuracyValue });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">{title}</DialogTitle>
          <DialogDescription className="text-xs">Set the office address, the boundary employees must be inside, and the GPS accuracy required for a mobile clock-in.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4" noValidate>
          {branchOptions && (
            <div className="grid gap-1.5">
              <Label htmlFor="geo-branch" className="text-xs">Branch <span className="text-destructive">*</span></Label>
              <Select value={branch} onValueChange={value => { setBranch(value); setError(""); }}>
                <SelectTrigger id="geo-branch" className="w-full text-xs"><SelectValue placeholder="Select branch" /></SelectTrigger>
                <SelectContent>{branchOptions.map(name => <SelectItem key={name} value={name} className="text-xs">{name}</SelectItem>)}</SelectContent>
              </Select>
              {branchOptions.length === 0 && <p className="text-[10px]" style={{ color: TEXT }}>Every branch already has a location.</p>}
            </div>
          )}
          <div className="grid gap-1.5">
            <Label htmlFor="geo-address" className="text-xs">Address <span className="text-destructive">*</span></Label>
            <Input id="geo-address" value={address} maxLength={200} placeholder="Enter office address" onChange={event => { setAddress(event.target.value); setError(""); }} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="geo-radius" className="text-xs">Boundary Radius (m) <span className="text-destructive">*</span></Label>
              <Input id="geo-radius" type="number" min={1} value={radius} placeholder="e.g. 100" onChange={event => { setRadius(event.target.value); setError(""); }} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="geo-accuracy" className="text-xs">GPS Accuracy (m) <span className="text-destructive">*</span></Label>
              <Input id="geo-accuracy" type="number" min={1} value={accuracy} placeholder="e.g. 50" onChange={event => { setAccuracy(event.target.value); setError(""); }} />
            </div>
          </div>
          {error && <p className="text-xs text-destructive" role="alert">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">Save Location</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ShiftBlockDialog({ open, block, onOpenChange }: { open: boolean; block: ShiftBlock | null; onOpenChange: (open: boolean) => void }) {
  const { state, updateSettings } = useAttendance();
  const [name, setName] = useState("");
  const [employeeIds, setEmployeeIds] = useState<string[]>([]);
  const [error, setError] = useState("");
  const used = new Set(state.settings.shiftBlocks.filter(item => item.id !== block?.id).map(item => item.name));
  const names = state.settings.shiftBlockNames.filter(item => !used.has(item));

  useEffect(() => {
    if (!open) return;
    setName(block?.name ?? "");
    setEmployeeIds(block?.employeeIds ?? []);
    setError("");
  }, [open, block]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!name) return setError("Select a shift block name.");
    if (employeeIds.length === 0) return setError("Select at least one employee.");
    const saved: ShiftBlock = { id: block?.id ?? newId("block"), name, employeeIds };
    updateSettings({ shiftBlocks: block ? state.settings.shiftBlocks.map(item => item.id === saved.id ? saved : item) : [...state.settings.shiftBlocks, saved] });
    toast.success(block ? "Shift block updated." : "Shift block created.");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">{block ? "Edit Shift Block" : "Add Shift Block"}</DialogTitle>
          <DialogDescription className="text-xs">Choose a shift block name and the employees assigned to it.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4" noValidate>
          <div className="grid gap-1.5">
            <Label htmlFor="block-name" className="text-xs">Shift Block Name <span className="text-destructive">*</span></Label>
            <Select value={name} onValueChange={value => { setName(value); setError(""); }}>
              <SelectTrigger id="block-name" className="w-full text-xs"><SelectValue placeholder="Select shift block name" /></SelectTrigger>
              <SelectContent>{names.map(item => <SelectItem key={item} value={item} className="text-xs">{item}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <fieldset className="grid gap-2">
            <legend className="mb-1 text-xs font-medium">Employees <span className="text-destructive">*</span></legend>
            {state.roster.map(employee => (
              <label key={employee.id} className="flex items-center gap-2 text-[12px]" style={{ color: TEXT }}>
                <Checkbox checked={employeeIds.includes(employee.id)} onCheckedChange={checked => { setEmployeeIds(current => checked ? [...current, employee.id] : current.filter(id => id !== employee.id)); setError(""); }} />
                {employee.name}
              </label>
            ))}
          </fieldset>
          {error && <p className="text-xs text-destructive" role="alert">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">{block ? "Save Changes" : "Save Shift Block"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AttendanceSettingsPage({ viewMode, onModuleHome, onOpenDevices, organisationBranches, navigationControl, horizontalNavigation }: {
  viewMode: ViewMode;
  onModuleHome: () => void;
  onOpenDevices: () => void;
  organisationBranches: string[];
  navigationControl?: React.ReactNode;
  horizontalNavigation?: React.ReactNode;
}) {
  const { state, updateSettings } = useAttendance();
  const settings = state.settings;
  const [timezoneOpen, setTimezoneOpen] = useState(false);
  const [blockName, setBlockName] = useState("");
  const [blockNameError, setBlockNameError] = useState("");
  const [blockDialog, setBlockDialog] = useState<{ block: ShiftBlock | null } | null>(null);
  const [headOfficeDialog, setHeadOfficeDialog] = useState(false);
  const [branchDialog, setBranchDialog] = useState<{ location: BranchLocation | null } | null>(null);
  const timezones = useMemo(timezoneOptions, []);
  const [timezoneQuery, setTimezoneQuery] = useState("");
  const filteredTimezones = useMemo(() => {
    const query = timezoneQuery.trim().toLowerCase().replace(/\s+/g, "_");
    return query ? timezones.filter(zone => zone.toLowerCase().includes(query)) : timezones;
  }, [timezones, timezoneQuery]);
  const nameOf = (id: string) => state.roster.find(employee => employee.id === id)?.name ?? "Unknown employee";
  const configuredBranches = new Set(settings.branchLocations.map(item => item.branch));

  const saveToggle = (patch: Partial<typeof settings>, message: string) => {
    updateSettings(patch);
    toast.success(message);
  };

  const addBlockName = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    const value = blockName.trim().replace(/\s+/g, " ");
    if (!value) return setBlockNameError("Enter a shift block name.");
    if (settings.shiftBlockNames.some(item => item.toLowerCase() === value.toLowerCase())) return setBlockNameError(`"${value}" has already been added.`);
    updateSettings({ shiftBlockNames: [...settings.shiftBlockNames, value] });
    setBlockName("");
    setBlockNameError("");
    toast.success("Shift block name added.");
  };

  const removeBlockName = (value: string) => {
    if (settings.shiftBlocks.some(block => block.name === value)) return toast.error(`"${value}" is used by a shift block. Delete that shift block first.`);
    if (state.templates.some(template => template.categoryName === value)) return toast.error(`"${value}" is used as a shift template category.`);
    updateSettings({ shiftBlockNames: settings.shiftBlockNames.filter(item => item !== value) });
    toast.success("Shift block name removed.");
  };

  const twoColumn = { gridTemplateColumns: viewMode === "desktop" ? "repeat(2, minmax(0, 1fr))" : "1fr" };

  return (
    <PageFrame
      crumb="Attendance Settings"
      onModuleHome={onModuleHome}
      title="Attendance Settings"
      description="Configure shift assignment, timezone, shift blocks, clock-in devices and geofencing."
      viewMode={viewMode}
      navigationControl={navigationControl}
      horizontalNavigation={horizontalNavigation}
    >
      <div className="grid gap-4" style={twoColumn}>
        <Surface>
          <SectionTitle title="Manager Can Assign Shift" info="Turn this on to let managers choose when their team works. Turn it off to stop them." description="Allow line managers to assign shifts to the employees who report to them." />
          <SettingRow id="manager-assign" label="Manager Can Assign Shift" checked={settings.managerCanAssignShift} onChange={value => saveToggle({ managerCanAssignShift: value }, value ? "Managers can now assign shifts." : "Managers can no longer assign shifts.")} />
        </Surface>

        <Surface>
          <SectionTitle title="Set Timezone" info="Choose where your clock is. This makes sure work times match the time in your country." description="Timezone used for shift times and attendance records." />
          <Popover open={timezoneOpen} onOpenChange={setTimezoneOpen}>
            <PopoverTrigger asChild>
              <Button type="button" variant="outline" role="combobox" aria-expanded={timezoneOpen} aria-label="Select timezone" className="h-9 w-full justify-between text-xs font-normal">
                <span className="truncate" style={{ color: TEXT }}>{settings.timezone ?? "Select timezone"}</span><ChevronsUpDown className="size-3.5 opacity-60" />
              </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-[--radix-popover-trigger-width] min-w-64 p-0 font-['Poppins']">
              <div className="border-b border-border p-2">
                <Input value={timezoneQuery} onChange={event => setTimezoneQuery(event.target.value)} placeholder="Search timezone" aria-label="Search timezone" className="h-8 text-xs" autoFocus />
              </div>
              <div className="max-h-64 overflow-y-auto p-1" role="listbox" aria-label="Timezones">
                {filteredTimezones.length === 0 && <p className="py-4 text-center text-xs" style={{ color: TEXT }}>No timezone found.</p>}
                {filteredTimezones.map(zone => (
                  <button key={zone} type="button" role="option" aria-selected={settings.timezone === zone} className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-muted" style={{ color: TEXT }} onClick={() => {
                    updateSettings({ timezone: zone });
                    setTimezoneOpen(false);
                    setTimezoneQuery("");
                    toast.success(`Timezone set to ${zone}.`);
                  }}>
                    <Check className={`size-3.5 flex-shrink-0 ${settings.timezone === zone ? "opacity-100" : "opacity-0"}`} />{zone}
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>
          <p className="mt-2 text-[11px]" style={{ color: TEXT }}>Saved timezone: <strong>{settings.timezone ?? "Not set"}</strong></p>
        </Surface>
      </div>

      <div className="grid gap-4" style={twoColumn}>
        <Surface>
          <SectionTitle title="Manage Shift Block Names" info="A shift block is a group of people who work at the same time. Type a name for the group here, like “Night Team”, and press Enter." />
          <Label htmlFor="shift-block-name" className="text-xs" style={{ color: TEXT }}>Shift Block Name</Label>
          <Input id="shift-block-name" value={blockName} maxLength={60} placeholder="Enter shift block name" className="mt-1.5 text-xs" aria-describedby="shift-block-hint" onChange={event => { setBlockName(event.target.value); setBlockNameError(""); }} onKeyDown={addBlockName} />
          <p id="shift-block-hint" className="mt-1 text-[10px]" style={{ color: TEXT }}>Press enter to add</p>
          {blockNameError && <p className="mt-1 text-xs text-destructive" role="alert">{blockNameError}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            {settings.shiftBlockNames.length === 0 && <span className="text-[11px]" style={{ color: TEXT }}>No shift block names added.</span>}
            {settings.shiftBlockNames.map(item => (
              <span key={item} className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/50 py-0.5 pl-2.5 pr-1 text-[11px]" style={{ color: TEXT }}>
                {item}
                <button type="button" className="flex size-5 items-center justify-center rounded-full hover:bg-muted" aria-label={`Remove ${item}`} onClick={() => removeBlockName(item)}><X className="size-3" /></button>
              </span>
            ))}
          </div>
        </Surface>

        <Surface>
          <SectionTitle
            title="Manage Shift Blocks"
            info="Put people into the groups you named. The list shows each group and who is in it."
            description="You will be able to assign employees to shift blocks created"
            action={<Button type="button" size="sm" variant="soft" disabled={settings.shiftBlockNames.length === 0} onClick={() => setBlockDialog({ block: null })}><Plus /> Add Shift Block</Button>}
          />
          {settings.shiftBlockNames.length === 0 && settings.shiftBlocks.length === 0 && <p className="mb-2 text-[11px]" style={{ color: TEXT }}>Add a shift block name first, then create a shift block from it.</p>}
          <DataTable headers={["#", "Shift Block", "Employees", "Action"]} minWidth={420} rowCount={settings.shiftBlocks.length} emptyMessage="No shift blocks created">
            {settings.shiftBlocks.map((block, index) => (
              <TableRow key={block.id}>
                <TableCell className="px-4 text-[10px]">{index + 1}</TableCell>
                <TableCell {...cellText(true)}>{block.name}</TableCell>
                <TableCell {...cellText()}>{block.employeeIds.map(nameOf).join(", ")}</TableCell>
                <TableCell className="px-4 text-right">
                  <RowActions label={`Actions for ${block.name}`} items={[
                    { label: "Edit Shift Block", icon: Pencil, onSelect: () => setBlockDialog({ block }) },
                    { label: "Delete Shift Block", icon: Trash2, destructive: true, onSelect: () => { updateSettings({ shiftBlocks: settings.shiftBlocks.filter(item => item.id !== block.id) }); toast.success("Shift block deleted."); } },
                  ]} />
                </TableCell>
              </TableRow>
            ))}
          </DataTable>
        </Surface>
      </div>

      <Surface>
        <SectionTitle
          title="Clock In Device Settings"
          info="Choose if people can use more than one machine or phone to clock in. The box below shows how many machines you have."
          description="Configure clock in device settings for your organization. Setup who can clock in with different clock in devices"
        />
        <SettingRow id="multiple-devices" label="Allow Clock In From Multiple Device" checked={settings.allowMultipleDevices} onChange={value => saveToggle({ allowMultipleDevices: value }, value ? "Clock in from multiple devices allowed." : "Clock in from multiple devices turned off.")} />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3">
          <div className="min-w-0 text-[11px]" style={{ color: TEXT }}>
            <span className="font-semibold">Registered devices: {state.devices.length}</span>
            <span className="block">{state.devices.length ? state.devices.map(device => `${device.name} (${device.location})`).join(" · ") : "No devices have been added to the Devices List."}</span>
          </div>
          <Button type="button" size="sm" variant="soft" onClick={onOpenDevices}>Manage Devices</Button>
        </div>
      </Surface>

      <Surface>
        <SectionTitle title="Geofenced Clock-In" info="Think of it as an invisible circle around the office. When it is on, people can only clock in with a phone when they are inside the circle." description="Set up approved office locations for mobile clock-ins. Each location will have its own boundary and GPS accuracy rule." />
        <SettingRow
          id="geofencing"
          label="Require employees to clock in at the office"
          description="Turn this on to use geofencing. Each location is then enabled or disabled on its own."
          checked={settings.geofencing}
          onChange={value => saveToggle({ geofencing: value }, value ? "Geofenced clock-in turned on." : "Geofenced clock-in turned off.")}
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3">
          <div className="flex min-w-0 items-start gap-2.5">
            <span className="flex size-8 flex-shrink-0 items-center justify-center rounded-md bg-muted"><Building2 className="size-4" style={{ color: TEXT }} /></span>
            <div className="min-w-0 text-[11px]" style={{ color: TEXT }}>
              <p><strong>{ORGANISATION_NAME}</strong> — Head office is enforced on its own, like a branch.</p>
              <p className="mt-0.5 flex items-center gap-1"><MapPin className="size-3" />{settings.headOffice ? `${settings.headOffice.address} · ${settings.headOffice.radius} m boundary · ${settings.headOffice.accuracy} m GPS accuracy` : "Location not set"}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Switch
              checked={settings.headOfficeEnabled}
              disabled={!settings.geofencing || !settings.headOffice}
              onCheckedChange={value => saveToggle({ headOfficeEnabled: value }, value ? "Head office geofencing enabled." : "Head office geofencing disabled.")}
              aria-label="Head office geofencing"
            />
            <Button type="button" size="sm" variant="soft" onClick={() => setHeadOfficeDialog(true)}>{settings.headOffice ? "Edit Location" : "Set Location"}</Button>
          </div>
        </div>
      </Surface>

      <Surface>
        <SectionTitle
          title="Branches"
          info="Your other offices. Each line shows one office, and if people must be there to clock in."
          description="Turn on geofenced clock-in above to enable or disable individual locations. You can still configure each boundary in the meantime."
          action={<Button type="button" size="sm" variant="soft" disabled={organisationBranches.every(name => configuredBranches.has(name))} onClick={() => setBranchDialog({ location: null })}><Plus /> Add Branch Location</Button>}
        />
        <DataTable headers={["#", "Branch", "Address", "Geofencing Status", "Action"]} minWidth={700} rowCount={settings.branchLocations.length} emptyMessage="No branch locations found" emptyDetail="Add a branch location to set its boundary and GPS accuracy rule.">
          {settings.branchLocations.map((location, index) => (
            <TableRow key={location.id}>
              <TableCell className="px-4 text-[10px]">{index + 1}</TableCell>
              <TableCell {...cellText(true)}>{location.branch}</TableCell>
              <TableCell {...cellText()}>{location.address}<span className="block text-[9px]">{location.radius} m boundary · {location.accuracy} m GPS accuracy</span></TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={location.enabled}
                    disabled={!settings.geofencing}
                    aria-label={`Geofencing for ${location.branch}`}
                    onCheckedChange={value => saveToggle({ branchLocations: settings.branchLocations.map(item => item.id === location.id ? { ...item, enabled: value } : item) }, `${location.branch} geofencing ${value ? "enabled" : "disabled"}.`)}
                  />
                  <span className="text-[10px]" style={{ color: TEXT }}>{location.enabled ? "Enabled" : "Disabled"}</span>
                </div>
              </TableCell>
              <TableCell className="px-4 text-right">
                <RowActions label={`Actions for ${location.branch}`} items={[
                  { label: "Edit Location", icon: Pencil, onSelect: () => setBranchDialog({ location }) },
                  { label: "Delete Location", icon: Trash2, destructive: true, onSelect: () => { updateSettings({ branchLocations: settings.branchLocations.filter(item => item.id !== location.id) }); toast.success("Branch location deleted."); } },
                ]} />
              </TableCell>
            </TableRow>
          ))}
        </DataTable>
      </Surface>

      <ShiftBlockDialog open={Boolean(blockDialog)} block={blockDialog?.block ?? null} onOpenChange={open => { if (!open) setBlockDialog(null); }} />
      <LocationDialog
        open={headOfficeDialog}
        title={`${ORGANISATION_NAME} — Head Office`}
        initial={settings.headOffice}
        onOpenChange={setHeadOfficeDialog}
        onSave={({ address, radius, accuracy }) => { updateSettings({ headOffice: { address, radius, accuracy } }); toast.success("Head office location saved."); }}
      />
      <LocationDialog
        open={Boolean(branchDialog)}
        title={branchDialog?.location ? "Edit Branch Location" : "Add Branch Location"}
        branchOptions={organisationBranches.filter(name => !configuredBranches.has(name) || name === branchDialog?.location?.branch)}
        initial={branchDialog?.location ?? null}
        onOpenChange={open => { if (!open) setBranchDialog(null); }}
        onSave={location => {
          const existing = branchDialog?.location;
          updateSettings({
            branchLocations: existing
              ? settings.branchLocations.map(item => item.id === existing.id ? { ...item, ...location } : item)
              : [...settings.branchLocations, { ...location, id: newId("geo"), enabled: false }],
          });
          toast.success("Branch location saved.");
        }}
      />
    </PageFrame>
  );
}
