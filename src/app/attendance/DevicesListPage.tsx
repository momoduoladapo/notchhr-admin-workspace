import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "../components/ui/alert-dialog";
import { Button } from "../components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { TableCell, TableRow } from "../components/ui/table";
import { toast } from "../lib/toast";
import type { ViewMode } from "../tokens";
import { DEVICE_TYPES, formatDay, localIsoToday, newId, useAttendance, type Device, type DeviceType } from "./attendanceData";
import { DataTable, PageFrame, SearchBox, SectionTitle, Surface, TEXT, TablePagination, cellText, usePagination } from "./attendanceUi";
import { RowActions } from "./AttendanceListPage";

function DeviceFormDialog({ open, device, onOpenChange }: { open: boolean; device: Device | null; onOpenChange: (open: boolean) => void }) {
  const { state, update } = useAttendance();
  const [form, setForm] = useState({ name: "", serialNumber: "", location: "" });
  const [deviceType, setDeviceType] = useState<DeviceType | "">("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setForm({ name: device?.name ?? "", serialNumber: device?.serialNumber ?? "", location: device?.location ?? "" });
    setDeviceType(device?.deviceType ?? "");
    setError("");
  }, [open, device]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const clean = (value: string) => value.trim().replace(/\s+/g, " ");
    const name = clean(form.name);
    const serialNumber = clean(form.serialNumber);
    const location = clean(form.location);
    if (!name) return setError("Device Name is required.");
    if (!deviceType) return setError("Device Type is required.");
    if (!serialNumber) return setError("Serial Number is required.");
    if (!location) return setError("Location is required.");
    if (state.devices.some(item => item.id !== device?.id && item.serialNumber.toLowerCase() === serialNumber.toLowerCase())) return setError("A device with this serial number is already registered.");
    const saved: Device = { id: device?.id ?? newId("device"), name, deviceType, serialNumber, location, createdAt: device?.createdAt ?? localIsoToday() };
    update("devices", current => device ? current.map(item => item.id === saved.id ? saved : item) : [saved, ...current]);
    toast.success(device ? "Device updated." : "Device added.");
    onOpenChange(false);
  };

  const field = (key: keyof typeof form, label: string, placeholder: string) => (
    <div className="grid gap-1.5">
      <Label htmlFor={`device-${key}`} className="text-xs">{label} <span className="text-destructive">*</span></Label>
      <Input id={`device-${key}`} value={form[key]} maxLength={100} placeholder={placeholder} onChange={event => { setForm(current => ({ ...current, [key]: event.target.value })); setError(""); }} />
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto font-['Poppins'] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">{device ? "Edit Device" : "Add Device"}</DialogTitle>
          <DialogDescription className="text-xs">Register a clock-in device. This records the device details only; it does not connect to the device.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4" noValidate>
          {field("name", "Device Name", "Enter device name")}
          <div className="grid gap-1.5">
            <Label htmlFor="device-type" className="text-xs">Device Type <span className="text-destructive">*</span></Label>
            <Select value={deviceType || undefined} onValueChange={value => { setDeviceType(value as DeviceType); setError(""); }}>
              <SelectTrigger id="device-type" className="w-full"><SelectValue placeholder="Select device type" /></SelectTrigger>
              <SelectContent className="z-[9500] font-['Poppins']">{DEVICE_TYPES.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          {field("serialNumber", "Serial Number", "Enter serial number")}
          {field("location", "Location", "Enter device location")}
          {error && <p className="text-xs text-destructive" role="alert">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">{device ? "Save Changes" : "Save Device"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function DevicesListPage({ viewMode, onModuleHome, navigationControl, horizontalNavigation }: {
  viewMode: ViewMode;
  onModuleHome: () => void;
  navigationControl?: React.ReactNode;
  horizontalNavigation?: React.ReactNode;
}) {
  const { state, update } = useAttendance();
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Device | null>(null);
  const [viewing, setViewing] = useState<Device | null>(null);
  const [deleting, setDeleting] = useState<Device | null>(null);
  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query ? state.devices.filter(device => [device.name, device.deviceType ?? "", device.serialNumber, device.location].some(value => value.toLowerCase().includes(query))) : state.devices;
  }, [state.devices, search]);
  const pagination = usePagination(rows);

  return (
    <PageFrame
      crumb="Devices List"
      onModuleHome={onModuleHome}
      title="Devices List"
      description="Clock-in devices registered for your organisation."
      actions={<Button type="button" size="sm" className="h-8 text-[10px]" onClick={() => { setEditing(null); setFormOpen(true); }}><Plus /> Add Device</Button>}
      viewMode={viewMode}
      navigationControl={navigationControl}
      horizontalNavigation={horizontalNavigation}
    >
      <Surface>
        <SectionTitle title="All Devices" info="These are the machines people use to say “I am here” when they get to work. Each line is one machine and where it is kept." description="Every clock-in device registered for your organisation." action={<SearchBox value={search} onChange={value => { setSearch(value); pagination.setPage(1); }} placeholder="Search devices" viewMode={viewMode} />} />
        <DataTable
          headers={["#", "Date", "Device Name", "Device Type", "Serial Number", "Location", "Action"]}
          minWidth={720}
          rowCount={rows.length}
          emptyMessage={state.devices.length ? "No devices match your search" : "No devices found"}
          emptyDetail={state.devices.length ? undefined : "Use Add Device to register a clock-in device."}
        >
          {pagination.pageRows.map((device, index) => (
            <TableRow key={device.id}>
              <TableCell className="px-4 text-[10px]">{pagination.offset + index + 1}</TableCell>
              <TableCell {...cellText()}>{formatDay(device.createdAt)}</TableCell>
              <TableCell {...cellText(true)}>{device.name}</TableCell>
              <TableCell {...cellText()}>{device.deviceType ?? "Not set"}</TableCell>
              <TableCell {...cellText()}>{device.serialNumber}</TableCell>
              <TableCell {...cellText()}>{device.location}</TableCell>
              <TableCell className="px-4 text-right">
                <RowActions label={`Actions for ${device.name}`} items={[
                  { label: "View Device", icon: Eye, onSelect: () => setViewing(device) },
                  { label: "Edit Device", icon: Pencil, onSelect: () => { setEditing(device); setFormOpen(true); } },
                  { label: "Delete Device", icon: Trash2, destructive: true, onSelect: () => setDeleting(device) },
                ]} />
              </TableCell>
            </TableRow>
          ))}
        </DataTable>
        <TablePagination pagination={pagination} viewMode={viewMode} />
      </Surface>

      <DeviceFormDialog open={formOpen} device={editing} onOpenChange={setFormOpen} />
      <Dialog open={Boolean(viewing)} onOpenChange={open => { if (!open) setViewing(null); }}>
        <DialogContent className="font-['Poppins'] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Device Details</DialogTitle>
            <DialogDescription className="text-xs">Registered clock-in device.</DialogDescription>
          </DialogHeader>
          {viewing && (
            <div className="grid gap-2 rounded-xl border border-border p-4 text-xs" style={{ color: TEXT }}>
              {[["Device Name", viewing.name], ["Device Type", viewing.deviceType ?? "Not set"], ["Serial Number", viewing.serialNumber], ["Location", viewing.location], ["Date Added", formatDay(viewing.createdAt)]].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4"><span>{label}</span><span className="text-right font-semibold">{value}</span></div>
              ))}
            </div>
          )}
          <DialogFooter><Button type="button" variant="outline" onClick={() => setViewing(null)}>Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <AlertDialog open={Boolean(deleting)} onOpenChange={open => { if (!open) setDeleting(null); }}>
        <AlertDialogContent className="font-['Poppins']">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Device?</AlertDialogTitle>
            <AlertDialogDescription>Delete {deleting?.name}? Existing attendance records keep their history but will no longer show this device name.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => {
              if (deleting) { update("devices", current => current.filter(item => item.id !== deleting.id)); toast.success("Device deleted."); }
              setDeleting(null);
            }}>Delete Device</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageFrame>
  );
}
