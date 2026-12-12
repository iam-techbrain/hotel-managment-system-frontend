import React, { useState, useMemo } from 'react';
import {
  AlertTriangle,
  Wrench,
  CheckCircle2,
  Clock,
  Plus,
  BedDouble,
  UserCog,
  Pencil,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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

const COMPLAINT_CATEGORIES = [
  'AC / Cooling',
  'Housekeeping',
  'Plumbing / Water',
  'Wi-Fi / TV',
  'Food & Dining',
  'Noise / Other',
];

const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
const STATUSES = ['Open', 'In Progress', 'Resolved'];

const PRIORITY_BADGE = {
  Low: 'border-slate-200 bg-slate-50 text-slate-700',
  Medium: 'border-amber-200 bg-amber-50 text-amber-800',
  High: 'border-orange-200 bg-orange-50 text-orange-800',
  Urgent: 'border-rose-200 bg-rose-50 text-rose-700',
};

const STATUS_BADGE = {
  Open: 'border-rose-200 bg-rose-50 text-rose-700',
  'In Progress': 'border-amber-200 bg-amber-50 text-amber-800',
  Resolved: 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

export default function ComplaintsView({
  complaints,
  rooms,
  bookings,
  staff,
  readOnly = false,
  onCreateComplaint,
  onUpdateComplaintStatus,
  onEditComplaint,
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [roomNumber, setRoomNumber] = useState('201');
  const [guestName, setGuestName] = useState('');
  const [category, setCategory] = useState(COMPLAINT_CATEGORIES[0]);
  const [priority, setPriority] = useState('High');
  const [assignedTo, setAssignedTo] = useState('');
  const [description, setDescription] = useState('');

  // Resolve modal
  const [resolvingItem, setResolvingItem] = useState(null);
  const [resolutionNote, setResolutionNote] = useState('');

  const activeBookingsByRoom = useMemo(() => {
    const map = {};
    bookings.forEach((b) => {
      if (b.status === 'Checked-In' || b.status === 'Confirmed') {
        if (!map[b.roomNumber] || b.status === 'Checked-In') {
          map[b.roomNumber] = b;
        }
      }
    });
    return map;
  }, [bookings]);

  const counts = useMemo(() => {
    return {
      open: complaints.filter((c) => c.status === 'Open').length,
      inProgress: complaints.filter((c) => c.status === 'In Progress').length,
      urgent: complaints.filter(
        (c) =>
          (c.priority === 'Urgent' || c.priority === 'High') &&
          c.status !== 'Resolved'
      ).length,
      resolved: complaints.filter((c) => c.status === 'Resolved').length,
    };
  }, [complaints]);

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return complaints;
    return complaints.filter((c) => c.status === statusFilter);
  }, [complaints, statusFilter]);

  const openNewDialog = () => {
    const firstRoom =
      rooms.find((r) => r.status === 'Occupied') || rooms[0];
    const rNum = firstRoom?.number || '201';
    setRoomNumber(rNum);
    setGuestName(activeBookingsByRoom[rNum]?.guestName || '');
    setCategory(COMPLAINT_CATEGORIES[0]);
    setPriority('High');
    setAssignedTo(
      staff.find((s) => String(s.role || '').toLowerCase() === 'maintenance')
        ?.name ||
      staff[0]?.name ||
      ''
    );
    setDescription('');
    setIsAddOpen(true);
  };

  const handleRoomChange = (val) => {
    setRoomNumber(val);
    if (activeBookingsByRoom[val]) {
      setGuestName(activeBookingsByRoom[val].guestName);
    }
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!roomNumber || !guestName.trim() || !description.trim()) return;
    onCreateComplaint({
      roomNumber,
      guestName: guestName.trim(),
      category,
      priority,
      assignedTo,
      description: description.trim(),
      status: 'Open',
      createdAt: `2026-12-04 ${new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })}`,
      resolutionNote: '',
    });
    setIsAddOpen(false);
  };

  const handleConfirmResolve = (e) => {
    e.preventDefault();
    if (!resolvingItem) return;
    onUpdateComplaintStatus(
      resolvingItem.id,
      'Resolved',
      resolutionNote.trim() || 'Issue fixed & verified by staff',
      resolvingItem.assignedTo
    );
    setResolvingItem(null);
    setResolutionNote('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight">
            {readOnly ? 'My Assigned Complaints' : 'Guest Complaints & Maintenance Issues'}
          </h2>
          <p className="text-xs text-muted-foreground">
            {readOnly
              ? 'View-only list of complaints or issues assigned to you'
              : 'Log room/hall complaints, assign staff & track resolution status'}
          </p>
        </div>
        {!readOnly && (
          <Button size="sm" onClick={openNewDialog} className="gap-1.5">
            <Plus className="size-4" />
            Log Complaint / Issue
          </Button>
        )}
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Open Issues
              </span>
              <AlertTriangle className="size-4 text-rose-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-rose-600">
              {counts.open}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Waiting for staff action
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                In Progress
              </span>
              <Wrench className="size-4 text-amber-600" />
            </div>
            <p className="mt-2 text-2xl font-bold">{counts.inProgress}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Assigned staff currently fixing
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                High / Urgent Active
              </span>
              <Clock className="size-4 text-orange-600" />
            </div>
            <p className="mt-2 text-2xl font-bold">{counts.urgent}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Needs immediate attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Resolved
              </span>
              <CheckCircle2 className="size-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-emerald-600">
              {counts.resolved}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Closed &amp; verified
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">Issue Tracker</CardTitle>
              <CardDescription>
                Assign technician/housekeeping &amp; record resolution notes
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['All', ...STATUSES].map((st) => (
                <Button
                  key={st}
                  size="xs"
                  variant={statusFilter === st ? 'default' : 'outline'}
                  onClick={() => setStatusFilter(st)}
                >
                  {st}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ticket &amp; Room</TableHead>
                  <TableHead>Category &amp; Priority</TableHead>
                  <TableHead>Complaint Details</TableHead>
                  <TableHead>Assigned To</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="py-8 text-center text-sm text-muted-foreground"
                    >
                      No complaints or issues found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="flex items-center gap-1.5 font-semibold">
                          <Badge variant="secondary" className="text-[11px]">
                            <BedDouble className="mr-1 size-3" />
                            {item.roomNumber}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {item.id}
                          </span>
                        </div>
                        <div className="mt-1 text-sm font-medium">
                          {item.guestName}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          {item.createdAt}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-xs mb-1">
                          {item.category}
                        </div>
                        <Badge
                          variant="outline"
                          className={PRIORITY_BADGE[item.priority] || ''}
                        >
                          {item.priority}
                        </Badge>
                      </TableCell>
                      <TableCell className="min-w-[240px] max-w-sm whitespace-normal">
                        <p className="text-xs leading-relaxed">
                          {item.description}
                        </p>
                        {item.resolutionNote && (
                          <p className="mt-1 text-[11px] text-emerald-700 dark:text-emerald-400">
                            Resolution: {item.resolutionNote}
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="text-xs">
                        {item.assignedTo ? (
                          <span className="inline-flex items-center gap-1 font-medium">
                            <UserCog className="size-3.5 text-muted-foreground" />
                            {item.assignedTo}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">Unassigned</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={STATUS_BADGE[item.status] || ''}
                        >
                          {item.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex flex-wrap justify-end gap-1">
                          {readOnly ? (
                            <span className="text-[11px] text-muted-foreground">
                              View Only
                            </span>
                          ) : (
                            <>
                              {item.status === 'Open' && (
                                <Button
                                  size="xs"
                                  variant="outline"
                                  onClick={() =>
                                    onUpdateComplaintStatus(
                                      item.id,
                                      'In Progress',
                                      item.resolutionNote,
                                      item.assignedTo
                                    )
                                  }
                                >
                                  Start Work
                                </Button>
                              )}
                              {item.status !== 'Resolved' && (
                                <Button
                                  size="xs"
                                  onClick={() => {
                                    setResolvingItem(item);
                                    setResolutionNote(item.resolutionNote || '');
                                  }}
                                >
                                  Resolve
                                </Button>
                              )}
                              {onEditComplaint && (
                                <Button
                                  size="xs"
                                  variant="outline"
                                  onClick={() => onEditComplaint(item)}
                                  className="gap-1"
                                >
                                  <Pencil className="size-3" />
                                  Edit
                                </Button>
                              )}
                            </>
                          )}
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

      {/* Add Complaint Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Log Guest Complaint / Maintenance Issue</DialogTitle>
            <DialogDescription>
              Record a room or facility issue and assign a staff member.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="min-w-0 space-y-1.5">
                <Label>Room / Area</Label>
                <Select value={roomNumber} onValueChange={handleRoomChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {rooms.map((r) => (
                      <SelectItem key={r.number} value={r.number}>
                        Room {r.number} ({r.floor})
                      </SelectItem>
                    ))}
                    <SelectItem value="1st Floor Hall">
                      1st Floor Celebration Hall
                    </SelectItem>
                    <SelectItem value="Cafeteria">Cafeteria / Dining</SelectItem>
                    <SelectItem value="Lobby">Lobby / Parking</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cmp-guest">Guest / Reporter Name</Label>
                <Input
                  id="cmp-guest"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Guest or staff name"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="min-w-0 space-y-1.5">
                <Label>Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {COMPLAINT_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="min-w-0 space-y-1.5">
                <Label>Priority</Label>
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITIES.map((p) => (
                      <SelectItem key={p} value={p}>
                        {p}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="min-w-0 space-y-1.5">
                <Label>Assign Staff</Label>
                <Select value={assignedTo} onValueChange={setAssignedTo}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Assign" />
                  </SelectTrigger>
                  <SelectContent>
                    {staff.map((s) => (
                      <SelectItem key={s.id} value={s.name}>
                        {s.name} ({s.role})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cmp-desc">Issue Description</Label>
              <Input
                id="cmp-desc"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what needs fixing or attention..."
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
              <Button type="submit">Submit Issue</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Resolve Dialog */}
      <Dialog
        open={Boolean(resolvingItem)}
        onOpenChange={(open) => !open && setResolvingItem(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Resolve Ticket {resolvingItem?.id}</DialogTitle>
            <DialogDescription>
              Room / Area: {resolvingItem?.roomNumber} •{' '}
              {resolvingItem?.category}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleConfirmResolve} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="resolve-note">Resolution Note</Label>
              <Input
                id="resolve-note"
                required
                value={resolutionNote}
                onChange={(e) => setResolutionNote(e.target.value)}
                placeholder="Enter resolution note"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setResolvingItem(null)}
              >
                Cancel
              </Button>
              <Button type="submit">Mark Resolved</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
