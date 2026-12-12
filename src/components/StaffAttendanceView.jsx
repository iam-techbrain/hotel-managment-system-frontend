import React, { useState, useMemo } from 'react';
import { formatRoleLabel } from '@/store/useHotelStore';
import {
  Users,
  UserCheck,
  UserX,
  Car,
  Phone,
  Clock,
  CheckCircle2,
  Filter,
  CalendarDays,
  Download,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const STAFF_ROLES = ['admin', 'front-desk', 'driver', 'chef'];

const ATTENDANCE_OPTIONS = ['Present', 'Half-Day', 'Absent', 'On Leave'];

const ATTENDANCE_BADGE_CLASS = {
  Present:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300',
  'Half-Day':
    'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/60 dark:text-amber-300',
  Absent:
    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/60 dark:text-rose-300',
  'On Leave':
    'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

const CELL_STYLE = {
  Present:
    'bg-emerald-500/15 text-emerald-700 border-emerald-300 hover:bg-emerald-500/25 dark:text-emerald-300 dark:border-emerald-700',
  'Half-Day':
    'bg-amber-500/15 text-amber-800 border-amber-300 hover:bg-amber-500/25 dark:text-amber-300 dark:border-amber-700',
  Absent:
    'bg-rose-500/15 text-rose-700 border-rose-300 hover:bg-rose-500/25 dark:text-rose-300 dark:border-rose-700',
  'On Leave':
    'bg-slate-500/15 text-slate-700 border-slate-300 hover:bg-slate-500/25 dark:text-slate-300 dark:border-slate-600',
};

const SHORT_CODE = {
  Present: 'P',
  'Half-Day': 'HD',
  Absent: 'A',
  'On Leave': 'L',
};

function getDaysInMonth(monthStr) {
  const [y, m] = (monthStr || '2026-12').split('-').map(Number);
  if (!y || !m) return 31;
  return new Date(y, m, 0).getDate();
}

function formatMonthLabel(monthStr) {
  const [y, m] = (monthStr || '2026-12').split('-').map(Number);
  if (!y || !m) return monthStr;
  return new Date(y, m - 1, 1).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });
}

export default function StaffAttendanceView({
  staff = [],
  monthlyAttendance = [],
  onUpdateAttendance,
  readOnly = false,
}) {
  const todayIso = new Date().toISOString().split('T')[0];
  const [subTab, setSubTab] = useState('monthly');
  const [selectedDate, setSelectedDate] = useState(todayIso);
  const [selectedMonth, setSelectedMonth] = useState(todayIso.slice(0, 7));
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const activeMonth = subTab === 'monthly' ? selectedMonth : selectedDate.slice(0, 7);
  const activeDay = selectedDate.slice(8, 10);
  const daysCount = getDaysInMonth(selectedMonth);
  const dayNumbers = useMemo(
    () =>
      Array.from({ length: daysCount }, (_, idx) =>
        String(idx + 1).padStart(2, '0')
      ),
    [daysCount]
  );

  const monthlyMapByStaff = useMemo(() => {
    const map = {};
    monthlyAttendance.forEach((row) => {
      if (row.month === activeMonth) {
        map[row.staffId] = row;
      }
    });
    return map;
  }, [monthlyAttendance, activeMonth]);

  const enrichedStaff = useMemo(() => {
    return staff.map((member) => {
      const monthRow = monthlyMapByStaff[member.id];
      const dayEntry = monthRow?.records?.[activeDay];
      const dayStatus =
        dayEntry?.status ||
        (member.attendanceDate === selectedDate
          ? member.attendanceStatus
          : 'Unmarked');
      const dayCheckIn =
        dayEntry?.checkInTime ??
        (member.attendanceDate === selectedDate ? member.checkInTime : '');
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
  }, [staff, monthlyMapByStaff, activeDay, selectedDate]);

  const summary = useMemo(() => {
    const present = enrichedStaff.filter((s) => s.dayStatus === 'Present').length;
    const halfDay = enrichedStaff.filter((s) => s.dayStatus === 'Half-Day').length;
    const absent = enrichedStaff.filter(
      (s) => s.dayStatus === 'Absent' || s.dayStatus === 'On Leave'
    ).length;
    const driversTotal = enrichedStaff.filter(
      (s) => String(s.role || '').toLowerCase() === 'driver'
    ).length;
    const driversPresent = enrichedStaff.filter(
      (s) =>
        String(s.role || '').toLowerCase() === 'driver' &&
        s.dayStatus === 'Present'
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
      const matchRole =
        roleFilter === 'All' ||
        String(member.role || '').toLowerCase() === roleFilter.toLowerCase();
      const matchStatus =
        statusFilter === 'All' || member.dayStatus === statusFilter;
      const matchSearch =
        !q ||
        member.name.toLowerCase().includes(q) ||
        member.role.toLowerCase().includes(q) ||
        (member.phone || '').toLowerCase().includes(q) ||
        (member.vehicleAssigned || '').toLowerCase().includes(q);
      return matchRole && matchStatus && matchSearch;
    });
  }, [enrichedStaff, roleFilter, statusFilter, searchQuery]);

  const handleCycleDayAttendance = (member, dayStr) => {
    if (readOnly) return;
    const currentStatus = member.monthRow?.records?.[dayStr]?.status || '';
    const idx = ATTENDANCE_OPTIONS.indexOf(currentStatus);
    const nextStatus =
      ATTENDANCE_OPTIONS[(idx + 1) % ATTENDANCE_OPTIONS.length];
    onUpdateAttendance(member.id, nextStatus, `${selectedMonth}-${dayStr}`);
  };

  const handleExportReport = () => {
    const headers = [
      'Staff ID',
      'Name',
      'Role',
      'Shift',
      'Month',
      'Present',
      'Half-Day',
      'Absent',
      'On Leave',
      'Payable Days',
      ...dayNumbers.map((d) => `${activeMonth}-${d}`),
    ];
    const rows = filteredStaff.map((member) => {
      const m = member.monthRow;
      const payable = m.presentCount + m.halfDayCount * 0.5;
      const dayCells = dayNumbers.map(
        (d) => SHORT_CODE[m.records?.[d]?.status] || '-'
      );
      return [
        member.id,
        member.name,
        member.role,
        member.shift || 'Full Day',
        activeMonth,
        m.presentCount,
        m.halfDayCount,
        m.absentCount,
        m.onLeaveCount,
        payable,
        ...dayCells,
      ]
        .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
        .join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-report-${activeMonth}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight">
            {readOnly ? 'My Attendance Register' : 'Month-wise Staff Attendance Register'}
          </h2>
          <p className="text-xs text-muted-foreground">
            {readOnly
              ? 'View-only: Your monthly attendance record (marked by Admin / Front Desk).'
              : `Click any date cell (01–${daysCount}) to mark or update attendance, or export the monthly CSV report.`}
          </p>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={handleExportReport}
          className="gap-1.5"
        >
          <Download className="size-4" />
          Export Monthly Report (CSV)
        </Button>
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
              {formatMonthLabel(activeMonth)}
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
            <p className="mt-2 text-2xl font-bold text-emerald-600">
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
            <p className="mt-2 text-2xl font-bold text-rose-600">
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
              <Car className="size-4 text-indigo-600" />
            </div>
            <p className="mt-2 text-2xl font-bold">
              {summary.driversPresent} / {summary.driversTotal}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Synced with Driver Dispatch
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={subTab} onValueChange={setSubTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="monthly">
            Month-wise Muster Roll ({formatMonthLabel(selectedMonth)})
          </TabsTrigger>
          <TabsTrigger value="report">Attendance Report</TabsTrigger>
        </TabsList>

        {/* TAB 1: Month-wise Clickable Attendance Grid */}
        <TabsContent value="monthly">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base">
                    {formatMonthLabel(selectedMonth)} — Attendance Sheet
                  </CardTitle>
                  <CardDescription>
                    {readOnly
                      ? 'View-only monthly attendance status (P / HD / A / L)'
                      : 'Click any day box to cycle: P (Present) → HD (Half-Day) → A (Absent) → L (On Leave)'}
                  </CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {!readOnly && (
                    <>
                      <Input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search staff..."
                        className="h-9 w-40 text-xs"
                      />
                      <Select value={roleFilter} onValueChange={setRoleFilter}>
                        <SelectTrigger className="h-9 w-36 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="All">All Roles</SelectItem>
                          {STAFF_ROLES.map((r) => (
                            <SelectItem key={r} value={r}>
                              {formatRoleLabel(r)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </>
                  )}
                  <div className="flex items-center gap-1.5">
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
              </div>

              {/* Legend */}
              <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block rounded border border-emerald-300 bg-emerald-500/15 px-1.5 py-0.5 font-semibold text-emerald-700">
                    P
                  </span>
                  Present
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block rounded border border-amber-300 bg-amber-500/15 px-1.5 py-0.5 font-semibold text-amber-800">
                    HD
                  </span>
                  Half-Day
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block rounded border border-rose-300 bg-rose-500/15 px-1.5 py-0.5 font-semibold text-rose-700">
                    A
                  </span>
                  Absent
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block rounded border border-slate-300 bg-slate-500/15 px-1.5 py-0.5 font-semibold text-slate-700">
                    L
                  </span>
                  On Leave
                </span>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="border-t">
                <Table className="w-full">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[140px] px-3 text-xs">
                        Staff Member
                      </TableHead>
                      {dayNumbers.map((d) => {
                        const isToday = `${selectedMonth}-${d}` === todayIso;
                        return (
                          <TableHead
                            key={d}
                            className={`px-[1px] text-center text-[10px] ${
                              isToday
                                ? 'bg-primary/10 font-bold text-primary'
                                : ''
                            }`}
                          >
                            {Number(d)}
                          </TableHead>
                        );
                      })}
                      <TableHead className="px-1.5 text-center text-[11px] text-emerald-700">
                        P
                      </TableHead>
                      <TableHead className="px-1.5 text-center text-[11px] text-amber-700">
                        HD
                      </TableHead>
                      <TableHead className="px-1.5 text-center text-[11px] text-rose-700">
                        A
                      </TableHead>
                      <TableHead className="px-1.5 text-center text-[11px]">
                        L
                      </TableHead>
                      <TableHead className="px-2 text-center text-[11px] font-bold">
                        Pay
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStaff.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={dayNumbers.length + 6}
                          className="py-8 text-center text-sm text-muted-foreground"
                        >
                          No staff members match the current filter.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredStaff.map((member) => {
                        const m = member.monthRow;
                        const payable = m.presentCount + m.halfDayCount * 0.5;
                        return (
                          <TableRow key={member.id}>
                            <TableCell className="px-3 py-2">
                              <div className="truncate max-w-[130px] font-semibold text-xs">
                                {member.name}
                              </div>
                              <div className="truncate max-w-[130px] text-[10px] text-muted-foreground">
                                {formatRoleLabel(member.role)}
                              </div>
                            </TableCell>
                            {dayNumbers.map((d) => {
                              const status = m.records?.[d]?.status || '';
                              const code = SHORT_CODE[status] || '·';
                              const cellCls =
                                CELL_STYLE[status] ||
                                'border-dashed border-border/70 text-muted-foreground hover:bg-muted';
                              return (
                                <TableCell key={d} className="px-[1px] py-1.5 text-center">
                                  <button
                                    type="button"
                                    disabled={readOnly}
                                    onClick={() =>
                                      handleCycleDayAttendance(member, d)
                                    }
                                    title={
                                      readOnly
                                        ? `${member.name} (${selectedMonth}-${d}): ${status || 'Unmarked'}`
                                        : `${member.name} (${selectedMonth}-${d}): ${status || 'Unmarked'} — Click to mark`
                                    }
                                    className={`h-6 w-[21px] rounded border text-[9px] font-semibold leading-none transition-colors ${cellCls} ${
                                      readOnly ? 'cursor-default' : ''
                                    }`}
                                  >
                                    {code}
                                  </button>
                                </TableCell>
                              );
                            })}
                            <TableCell className="px-1.5 text-center font-bold text-xs text-emerald-600">
                              {m.presentCount}
                            </TableCell>
                            <TableCell className="px-1.5 text-center font-bold text-xs text-amber-600">
                              {m.halfDayCount}
                            </TableCell>
                            <TableCell className="px-1.5 text-center font-bold text-xs text-rose-600">
                              {m.absentCount}
                            </TableCell>
                            <TableCell className="px-1.5 text-center font-bold text-xs text-slate-600 dark:text-slate-300">
                              {m.onLeaveCount}
                            </TableCell>
                            <TableCell className="px-2 text-center font-bold text-xs">
                              {payable}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 2: Monthly & Date-wise Attendance Report */}
        <TabsContent value="report">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base">
                    Attendance Report — {formatMonthLabel(selectedMonth)}
                  </CardTitle>
                  <CardDescription>
                    Month-wise &amp; date-wise summary of Present, Half-Day, Absent, On Leave, and Payable Days
                  </CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search staff..."
                    className="h-9 w-40 text-xs"
                  />
                  <Select value={roleFilter} onValueChange={setRoleFilter}>
                    <SelectTrigger className="h-9 w-36 text-xs">
                      <Filter className="mr-1.5 size-3.5 text-muted-foreground" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All Roles</SelectItem>
                      {STAFF_ROLES.map((r) => (
                        <SelectItem key={r} value={r}>
                          {formatRoleLabel(r)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    type="month"
                    value={selectedMonth}
                    onChange={(e) => {
                      if (e.target.value) setSelectedMonth(e.target.value);
                    }}
                    className="h-9 w-40 text-xs"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleExportReport}
                    className="h-9 gap-1.5 text-xs"
                  >
                    <Download className="size-3.5" />
                    Export CSV
                  </Button>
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
                      <TableHead className="text-center">Attendance %</TableHead>
                      <TableHead>Date-wise Log</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStaff.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={9}
                          className="py-8 text-center text-sm text-muted-foreground"
                        >
                          No staff members match the current filter.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredStaff.map((member) => {
                        const m = member.monthRow;
                        const payable = m.presentCount + m.halfDayCount * 0.5;
                        const totalMarked =
                          m.presentCount +
                          m.halfDayCount +
                          m.absentCount +
                          m.onLeaveCount;
                        const pct =
                          totalMarked > 0
                            ? Math.round((payable / totalMarked) * 100)
                            : 0;
                        const sortedDays = Object.entries(m.records || {}).sort(
                          ([a], [b]) => a.localeCompare(b)
                        );
                        return (
                          <TableRow key={member.id}>
                            <TableCell>
                              <div className="font-semibold">{member.name}</div>
                              <div className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                                <Phone className="size-3" />
                                <span>{member.phone}</span>
                                <span>• {member.shift || 'Full Day'}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary" className="gap-1 text-xs">
                                {String(member.role || '').toLowerCase() === 'driver' && (
                                  <Car className="size-3" />
                                )}
                                {formatRoleLabel(member.role)}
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
                            <TableCell className="text-center">
                              <Badge variant="outline" className="text-xs">
                                {pct}%
                              </Badge>
                            </TableCell>
                            <TableCell className="min-w-[200px] max-w-sm whitespace-normal">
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
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
