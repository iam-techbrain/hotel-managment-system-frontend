import React, { useState, useMemo } from 'react';
import {
  Users,
  UserCheck,
  UserX,
  Car,
  Plus,
  Phone,
  Clock,
  CheckCircle2,
  Filter,
  CalendarDays,
  Pencil,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const STAFF_ROLES = [
  'Driver',
  'Front Desk',
  'Housekeeping',
  'Chef',
  'Waiter',
  'Maintenance',
  'Security',
  'Manager',
];

const SHIFTS = [
  'Morning A (6AM–2PM)',
  'Day B (2PM–10PM)',
  'Night C (10PM–6AM)',
];

const ATTENDANCE_OPTIONS = ['Present', 'Half-Day', 'Absent', 'On Leave'];

const SHORT_CODE = {
  Present: 'P',
  'Half-Day': 'HD',
  Absent: 'A',
  'On Leave': 'L',
};

const ATTENDANCE_BADGE_CLASS = {
  Present:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300',
  'Half-Day':
    'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-300',
  Absent:
    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-300',
  'On Leave':
    'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

export default function StaffAttendanceView({
  isAdmin = false,
  staff,
  monthlyAttendance = [],
  onAddStaff,
  onUpdateAttendance,
  onEditStaff,
}) {
  const [subTab, setSubTab] = useState('daily');
  const [selectedDate, setSelectedDate] = useState('2026-12-04');
  const [selectedMonth, setSelectedMonth] = useState('2026-12');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('Driver');
  const [shift, setShift] = useState(SHIFTS[0]);
  const [attendanceStatus, setAttendanceStatus] = useState('Present');
  const [vehicleAssigned, setVehicleAssigned] = useState('');
  const [notes, setNotes] = useState('');

  const activeDailyMonth = selectedDate.slice(0, 7);
  const activeDailyDay = selectedDate.slice(8, 10);

  const monthlyMapByStaff = useMemo(() => {
    const map = {};
    monthlyAttendance.forEach((row) => {
      const targetMonth = subTab === 'monthly' ? selectedMonth : activeDailyMonth;
      if (row.month === targetMonth) {
        map[row.staffId] = row;
      }
    });
    return map;
  }, [monthlyAttendance, subTab, selectedMonth, activeDailyMonth]);

  const enrichedStaff = useMemo(() => {
    return staff.map((member) => {
      const monthRow = monthlyMapByStaff[member.id];
      const dayEntry = monthRow?.records?.[activeDailyDay];
      const dayStatus =
        dayEntry?.status ||
        (selectedDate === member.attendanceDate
          ? member.attendanceStatus
          : 'Unmarked');
      const dayCheckIn =
        dayEntry?.checkInTime ??
        (selectedDate === member.attendanceDate ? member.checkInTime : '');

      return {
        ...member,
        dayStatus,
        dayCheckIn,
        monthRow: monthRow || {
          presentCount: 0,
          halfDayCount: 0,
          absentCount: 0,
          onLeaveCount: 0,
          records: {},
        },
      };
    });
  }, [staff, monthlyMapByStaff, activeDailyDay, selectedDate]);

  const summary = useMemo(() => {
    const present = enrichedStaff.filter(
      (s) => s.dayStatus === 'Present'
    ).length;
    const halfDay = enrichedStaff.filter(
      (s) => s.dayStatus === 'Half-Day'
    ).length;
    const absent = enrichedStaff.filter(
      (s) => s.dayStatus === 'Absent' || s.dayStatus === 'On Leave'
    ).length;
    const driversTotal = enrichedStaff.filter((s) => s.role === 'Driver').length;
    const driversPresent = enrichedStaff.filter(
      (s) => s.role === 'Driver' && s.dayStatus === 'Present'
    ).length;
    return {
      total: enrichedStaff.length,
      present,
      halfDay,
      absent,
      driversTotal,
      driversPresent,
    };
  }, [enrichedStaff]);

  const filteredStaff = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedStaff.filter((member) => {
      const matchRole = roleFilter === 'All' || member.role === roleFilter;
      const matchStatus =
        statusFilter === 'All' || member.dayStatus === statusFilter;
      const matchSearch =
        !q ||
        member.name.toLowerCase().includes(q) ||
        member.role.toLowerCase().includes(q) ||
        member.phone.toLowerCase().includes(q) ||
        (member.vehicleAssigned || '').toLowerCase().includes(q);
      return matchRole && matchStatus && matchSearch;
    });
  }, [enrichedStaff, roleFilter, statusFilter, searchQuery]);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    onAddStaff({
      name: name.trim(),
      phone: phone.trim(),
      role,
      shift,
      attendanceStatus,
      attendanceDate: selectedDate,
      checkInTime:
        attendanceStatus === 'Present' || attendanceStatus === 'Half-Day'
          ? new Date().toLocaleTimeString('en-IN', {
              hour: '2-digit',
              minute: '2-digit',
            })
          : '',
      vehicleAssigned: role === 'Driver' ? vehicleAssigned.trim() : '',
      notes: notes.trim(),
    });
    setName('');
    setPhone('');
    setRole('Driver');
    setShift(SHIFTS[0]);
    setAttendanceStatus('Present');
    setVehicleAssigned('');
    setNotes('');
    setIsAddOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight">
            Staff &amp; Monthly Attendance Register
          </h2>
          <p className="text-xs text-muted-foreground">
            Daily attendance updates monthly Present, Half-Day, Absent &amp; On Leave counts with day-wise JSON
          </p>
        </div>
        {isAdmin && (
          <Button size="sm" onClick={() => setIsAddOpen(true)} className="gap-1.5">
            <Plus className="size-4" />
            Add Staff / Driver
          </Button>
        )}
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Total Staff
              </span>
              <Users className="size-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold">{summary.total}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              All departments including Drivers
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Present ({selectedDate})
              </span>
              <UserCheck className="size-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {summary.present}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {summary.halfDay} half-day logged
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Absent / On Leave
              </span>
              <UserX className="size-4 text-rose-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-rose-600 dark:text-rose-400">
              {summary.absent}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              On {selectedDate}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Drivers On Duty
              </span>
              <Car className="size-4 text-amber-600" />
            </div>
            <p className="mt-2 text-2xl font-bold">
              {summary.driversPresent} / {summary.driversTotal}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Synced with Driver Dispatch module
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={subTab} onValueChange={setSubTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="daily">Daily Attendance Sheet</TabsTrigger>
          <TabsTrigger value="monthly">
            Monthly Register (4 Counts + JSON)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="daily">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base">
                    Daily Attendance Sheet
                  </CardTitle>
                  <CardDescription>
                    Pick a date to mark Present, Half-Day, Absent, or On Leave — monthly counts update automatically
                  </CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <CalendarDays className="size-4 text-muted-foreground" />
                    <Input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val) {
                          setSelectedDate(val);
                          setSelectedMonth(val.slice(0, 7));
                        }
                      }}
                      className="h-9 w-38 text-xs"
                    />
                  </div>
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name, vehicle..."
                    className="h-9 w-44 text-xs"
                  />
                  <Select value={roleFilter} onValueChange={setRoleFilter}>
                    <SelectTrigger className="h-9 w-36 text-xs">
                      <Filter className="mr-1.5 size-3.5 text-muted-foreground" />
                      <SelectValue placeholder="Role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All Roles</SelectItem>
                      {STAFF_ROLES.map((r) => (
                        <SelectItem key={r} value={r}>
                          {r}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="h-9 w-34 text-xs">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All Status</SelectItem>
                      {ATTENDANCE_OPTIONS.map((st) => (
                        <SelectItem key={st} value={st}>
                          {st}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Staff Member</TableHead>
                      <TableHead>Role &amp; Vehicle</TableHead>
                      <TableHead>Month Tally ({activeDailyMonth})</TableHead>
                      <TableHead>Check-In</TableHead>
                      <TableHead>Status ({selectedDate})</TableHead>
                      <TableHead className="text-right">
                        Mark Attendance
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStaff.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          className="py-8 text-center text-sm text-muted-foreground"
                        >
                          No staff members match the selected filter.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredStaff.map((member) => (
                        <TableRow key={member.id}>
                          <TableCell>
                            <div className="font-semibold">{member.name}</div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Phone className="size-3" />
                              {member.phone} • {member.shift}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                member.role === 'Driver' ? 'default' : 'secondary'
                              }
                              className="text-[11px]"
                            >
                              {member.role === 'Driver' && (
                                <Car className="mr-1 size-3" />
                              )}
                              {member.role}
                            </Badge>
                            {member.vehicleAssigned && (
                              <p className="mt-1 text-[11px] text-muted-foreground">
                                {member.vehicleAssigned}
                              </p>
                            )}
                          </TableCell>
                          <TableCell className="whitespace-nowrap">
                            <div className="flex flex-nowrap items-center gap-1 text-[11px] font-medium">
                              <Badge
                                variant="outline"
                                className="border-emerald-200 bg-emerald-50 text-emerald-700"
                              >
                                P: {member.monthRow.presentCount}
                              </Badge>
                              <Badge
                                variant="outline"
                                className="border-amber-200 bg-amber-50 text-amber-800"
                              >
                                HD: {member.monthRow.halfDayCount}
                              </Badge>
                              <Badge
                                variant="outline"
                                className="border-rose-200 bg-rose-50 text-rose-700"
                              >
                                A: {member.monthRow.absentCount}
                              </Badge>
                              <Badge
                                variant="outline"
                                className="border-slate-200 bg-slate-100 text-slate-700"
                              >
                                L: {member.monthRow.onLeaveCount}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell className="text-xs">
                            {member.dayCheckIn ? (
                              <span className="inline-flex items-center gap-1 font-medium">
                                <Clock className="size-3 text-emerald-600" />
                                {member.dayCheckIn}
                              </span>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={
                                ATTENDANCE_BADGE_CLASS[member.dayStatus] || ''
                              }
                            >
                              {member.dayStatus}
                            </Badge>
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-right">
                            <div className="flex flex-nowrap justify-end gap-1">
                              {onEditStaff && (
                                <Button
                                  size="xs"
                                  variant="outline"
                                  className="h-7 gap-1 px-2 text-[11px]"
                                  onClick={() => onEditStaff(member)}
                                >
                                  <Pencil className="size-3" />
                                  Edit
                                </Button>
                              )}
                              {ATTENDANCE_OPTIONS.map((st) => (
                                <Button
                                  key={st}
                                  size="xs"
                                  variant={
                                    member.dayStatus === st
                                      ? 'default'
                                      : 'outline'
                                  }
                                  className="h-7 px-2 text-[11px]"
                                  onClick={() =>
                                    onUpdateAttendance(
                                      member.id,
                                      st,
                                      selectedDate
                                    )
                                  }
                                >
                                  {st === 'Present' &&
                                    member.dayStatus === st && (
                                      <CheckCircle2 className="mr-1 size-3" />
                                    )}
                                  {st}
                                </Button>
                              ))}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monthly">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base">
                    Monthly Attendance Register (`staff_attendance`)
                  </CardTitle>
                  <CardDescription>
                    1 row per staff per month — stores Present, Half-Day, Absent &amp; On Leave counts + daily JSON log
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Label htmlFor="month-picker" className="text-xs">
                    Month:
                  </Label>
                  <Input
                    id="month-picker"
                    type="month"
                    value={selectedMonth}
                    onChange={(e) => {
                      if (e.target.value) setSelectedMonth(e.target.value);
                    }}
                    className="h-9 w-40 text-xs"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Staff Member</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead className="text-center">Present</TableHead>
                      <TableHead className="text-center">Half-Day</TableHead>
                      <TableHead className="text-center">Absent</TableHead>
                      <TableHead className="text-center">On Leave</TableHead>
                      <TableHead className="text-center">Payable Days</TableHead>
                      <TableHead>Day-wise Log (`attendance_json`)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {enrichedStaff.map((member) => {
                      const m = member.monthRow;
                      const payable = m.presentCount + m.halfDayCount * 0.5;
                      const sortedDays = Object.entries(m.records || {}).sort(
                        ([a], [b]) => a.localeCompare(b)
                      );
                      return (
                        <TableRow key={member.id}>
                          <TableCell>
                            <div className="font-semibold">{member.name}</div>
                            <div className="text-xs text-muted-foreground">
                              {member.id} • {selectedMonth}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="text-[11px]">
                              {member.role}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center font-bold text-emerald-600">
                            {m.presentCount}
                          </TableCell>
                          <TableCell className="text-center font-bold text-amber-600">
                            {m.halfDayCount}
                          </TableCell>
                          <TableCell className="text-center font-bold text-rose-600">
                            {m.absentCount}
                          </TableCell>
                          <TableCell className="text-center font-bold text-slate-600 dark:text-slate-300">
                            {m.onLeaveCount}
                          </TableCell>
                          <TableCell className="text-center font-bold">
                            {payable}
                          </TableCell>
                          <TableCell className="min-w-[220px] max-w-sm whitespace-normal">
                            {sortedDays.length === 0 ? (
                              <span className="text-xs text-muted-foreground">
                                No days marked for {selectedMonth}
                              </span>
                            ) : (
                              <div className="flex flex-wrap gap-1">
                                {sortedDays.map(([dayNum, info]) => (
                                  <Badge
                                    key={dayNum}
                                    variant="outline"
                                    title={`${selectedMonth}-${dayNum}: ${info.status}${info.checkInTime ? ` (${info.checkInTime})` : ''}`}
                                    className={`px-1.5 py-0.5 text-[10px] ${
                                      ATTENDANCE_BADGE_CLASS[info.status] || ''
                                    }`}
                                  >
                                    {dayNum}:{' '}
                                    {SHORT_CODE[info.status] || info.status}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Staff Modal */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Staff Member</DialogTitle>
            <DialogDescription>
              Choose &quot;Driver&quot; under Role to assign a hotel vehicle and enable pickup dispatch.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="staff-name">Full Name</Label>
                <Input
                  id="staff-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter full name"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="staff-phone">Phone Number</Label>
                <Input
                  id="staff-phone"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter phone number"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="min-w-0 space-y-1.5">
                <Label>Role</Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STAFF_ROLES.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="min-w-0 space-y-1.5">
                <Label>Shift</Label>
                <Select value={shift} onValueChange={setShift}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SHIFTS.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="min-w-0 space-y-1.5">
                <Label title={`Attendance (${selectedDate})`}>Attendance</Label>
                <Select
                  value={attendanceStatus}
                  onValueChange={setAttendanceStatus}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ATTENDANCE_OPTIONS.map((st) => (
                      <SelectItem key={st} value={st}>
                        {st}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {role === 'Driver' && (
              <div className="space-y-1.5 rounded-lg border bg-muted/40 p-3">
                <Label htmlFor="staff-vehicle">
                  Assigned Vehicle (for Driver Role)
                </Label>
                <Input
                  id="staff-vehicle"
                  value={vehicleAssigned}
                  onChange={(e) => setVehicleAssigned(e.target.value)}
                  placeholder="Enter vehicle number & model"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="staff-notes">Notes (Optional)</Label>
              <Input
                id="staff-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Floor responsibility or special duty"
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Save Staff Member</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
