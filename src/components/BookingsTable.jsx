import React, { useState, useMemo } from 'react';
import {
  Search,
  ArrowUpDown,
  LogIn,
  LogOut,
  XCircle,
  Phone,
  BookOpenCheck,
  Receipt,
  Calendar,
  PartyPopper,
  Users,
  IdCard,
  Clock,
  CheckCircle2,
  BedDouble,
  Pencil,
  Trash2,
  Layers,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import DateFilterBar from '@/components/DateFilterBar';
import { matchesDateRange } from '@/lib/dateFilter';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import {
  CHANNELS,
  TODAY_ISO,
  formatINR,
  formatShortDate,
} from '@/data/mockHotelData';
import {
  ChannelBadge,
  BookingStatusBadge,
  PaymentStatusBadge,
} from '@/components/ChannelBadge';

const CHANNEL_FILTER_OPTIONS = [
  { value: 'ALL', label: 'All Channels' },
  { value: 'MMT', label: 'MakeMyTrip' },
  { value: 'AGODA', label: 'Agoda' },
  { value: 'GOIBIBO', label: 'Goibibo' },
  { value: 'BOOKING', label: 'Booking.com' },
  { value: 'DIRECT', label: 'Walk-in / Direct' },
];

const STATUS_FILTER_OPTIONS = [
  'All Statuses',
  'Confirmed',
  'Checked-In',
  'Booked',
  'Checked-Out',
  'Cancelled',
];

export default function BookingsTable({
  bookings = [],
  onCheckIn,
  onCheckOut,
  onCancelBooking,
  onMarkRoomPaid,
  onSelectRoomByNumber,
  onGenerateBill,
  onOpenHallBooking,
  onOpenBulkBooking,
  onOpenGroupBill,
  onEditBooking,
  onDeleteBooking,
}) {
  const [bookingScope, setBookingScope] = useState('all'); // 'all' | 'rooms' | 'hall'
  const [searchQuery, setSearchQuery] = useState('');
  const [channelFilter, setChannelFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [dateFilter, setDateFilter] = useState({
    mode: 'today',
    customDate: TODAY_ISO,
  });
  const [sortConfig, setSortConfig] = useState({
    key: 'sortDate',
    direction: 'desc',
  });
  const [inspectRecord, setInspectRecord] = useState(null);

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction:
        prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  // Normalize unified Room + Hall (Room 101) Bookings from single bookings array
  const { unifiedRows, roomCount, hallCount } = useMemo(() => {
    let rCount = 0;
    let hCount = 0;
    const rows = bookings.map((b) => {
      const isHall =
        b.bookingKind === 'hall' ||
        b.roomNumber === '101' ||
        b.roomType === 'Hall';
      if (isHall) {
        hCount += 1;
        return {
          kind: 'hall',
          id: b.id,
          code: b.code || b.id,
          displayName: b.guestName,
          eventName: b.eventName || b.notes || 'Hall Event',
          eventType: b.eventType || 'Banquet Event',
          phone: b.phone,
          channel: b.channel || 'DIRECT',
          sourceLabel: b.sourceLabel || 'Walk-in',
          locationLabel: `Room ${b.roomNumber || '101'} (Hall)`,
          roomNumber: b.roomNumber || '101',
          subTypeLabel: b.eventType || 'Banquet Hall',
          sortDate: b.checkIn,
          eventDate: b.checkIn,
          eventEndDate: b.checkOut || b.checkIn,
          daysCount: b.nights || 1,
          timeSlot: b.timeSlot || `${b.checkInTime} – ${b.checkOutTime}`,
          expectedGuests: b.guestsCount,
          peopleCount: b.guestDetails?.length || 2,
          peopleDetails:
            b.guestDetails && b.guestDetails.length > 0
              ? b.guestDetails
              : [
                  {
                    name: b.guestName,
                    phone: b.phone,
                    idType: 'Primary Host',
                    idNumber: '—',
                  },
                ],
          baseAmount: b.baseAmount ?? b.amount,
          concession: b.concession ?? 0,
          amount: b.amount,
          paymentStatus: b.paymentStatus,
          status: b.status,
          notes: b.notes || '',
          isTodayEvent: b.checkIn === TODAY_ISO && b.status !== 'Cancelled',
          raw: b,
        };
      }

      rCount += 1;
      return {
        kind: 'room',
        id: b.id,
        code: b.code || b.id,
        displayName: b.guestName,
        phone: b.phone,
        channel: b.channel,
        sourceLabel: b.sourceLabel || CHANNELS[b.channel]?.name || 'Direct',
        locationLabel: `Room ${b.roomNumber}`,
        roomNumber: b.roomNumber,
        subTypeLabel:
          b.roomType === 'Premium Deluxe' ? 'Prem. Deluxe' : b.roomType,
        sortDate: b.checkIn,
        checkIn: b.checkIn,
        checkOut: b.checkOut,
        checkInTime: b.checkInTime || '12:00 PM',
        checkOutTime: b.checkOutTime || '11:00 AM',
        nights: b.nights,
        groupId: b.groupId || '',
        groupName: b.groupName || '',
        paymentMode: b.paymentMode || 'Cash',
        transactionId: b.transactionId || '',
        peopleCount: b.guestsCount || b.guestDetails?.length || 1,
        peopleDetails:
          b.guestDetails && b.guestDetails.length > 0
            ? b.guestDetails
            : [
                {
                  name: b.guestName,
                  phone: b.phone,
                  idType: 'Front Desk Verified',
                  idNumber: '—',
                },
              ],
        baseAmount: b.baseAmount ?? b.amount,
        concession: b.concession ?? 0,
        amount: b.amount,
        paymentStatus: b.paymentStatus,
        status: b.status,
        notes: b.notes || '',
        isArrivingToday: b.checkIn === TODAY_ISO && b.status === 'Confirmed',
        raw: b,
      };
    });

    return { unifiedRows: rows, roomCount: rCount, hallCount: hCount };
  }, [bookings]);

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = unifiedRows.filter((row) => {
      if (bookingScope === 'rooms' && row.kind !== 'room') return false;
      if (bookingScope === 'hall' && row.kind !== 'hall') return false;

      const matchesQuery =
        !q ||
        row.displayName.toLowerCase().includes(q) ||
        row.id.toLowerCase().includes(q) ||
        row.locationLabel.toLowerCase().includes(q) ||
        (row.eventName || '').toLowerCase().includes(q) ||
        (row.eventType || '').toLowerCase().includes(q) ||
        (row.groupId || '').toLowerCase().includes(q) ||
        (row.groupName || '').toLowerCase().includes(q) ||
        (row.transactionId || '').toLowerCase().includes(q) ||
        row.phone.toLowerCase().includes(q);

      const matchesChannel =
        channelFilter === 'ALL' || row.channel === channelFilter;

      const matchesStatus =
        statusFilter === 'All Statuses' || row.status === statusFilter;

      const matchesDate = matchesDateRange(row.sortDate, dateFilter);

      return matchesQuery && matchesChannel && matchesStatus && matchesDate;
    });

    return [...filtered].sort((a, b) => {
      const { key, direction } = sortConfig;
      let valA = a[key];
      let valB = b[key];

      if (key === 'amount') {
        valA = Number(valA);
        valB = Number(valB);
      } else {
        valA = String(valA || '').toLowerCase();
        valB = String(valB || '').toLowerCase();
      }

      if (valA < valB) return direction === 'asc' ? -1 : 1;
      if (valA > valB) return direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [unifiedRows, bookingScope, searchQuery, channelFilter, statusFilter, dateFilter, sortConfig]);

  const totalFilteredRevenue = useMemo(
    () =>
      filteredAndSorted
        .filter((b) => b.status !== 'Cancelled')
        .reduce((sum, b) => sum + b.amount, 0),
    [filteredAndSorted]
  );

  const SortHead = ({ label, sortKey }) => (
    <TableHead
      className="cursor-pointer select-none whitespace-nowrap text-xs font-medium text-muted-foreground hover:text-foreground"
      onClick={() => handleSort(sortKey)}
    >
      <div className="inline-flex items-center gap-1">
        <span>{label}</span>
        <ArrowUpDown
          className={`size-3 shrink-0 ${
            sortConfig.key === sortKey
              ? 'text-primary'
              : 'text-muted-foreground/60'
          }`}
        />
      </div>
    </TableHead>
  );

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight">
            Bookings List (Rooms + Banquet Hall)
          </h2>
          <p className="text-xs text-muted-foreground">
            Unified reservations table for guest rooms (max 2 guests) &amp; 1st floor hall events (2 hosts)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onOpenBulkBooking && (
            <Button
              size="sm"
              onClick={onOpenBulkBooking}
              className="h-8 gap-1.5"
            >
              <Layers className="size-3.5" />
              Bulk Booking
            </Button>
          )}
          {onOpenHallBooking && (
            <Button
              size="sm"
              variant="outline"
              onClick={onOpenHallBooking}
              className="h-8 gap-1.5"
            >
              <PartyPopper className="size-3.5 text-primary" />
              Book Hall
            </Button>
          )}
          <div className="flex h-8 items-center gap-3 rounded-lg border bg-card px-3 text-xs shadow-xs">
            <span className="text-muted-foreground">
              <strong className="text-foreground">
                {filteredAndSorted.length}
              </strong>{' '}
              bookings
            </span>
            <Separator orientation="vertical" className="h-4" />
            <span className="text-muted-foreground">
              Total:{' '}
              <strong className="font-bold text-foreground">
                {formatINR(totalFilteredRevenue)}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* Scope Tabs + Search & Filters Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={bookingScope} onValueChange={setBookingScope}>
          <TabsList>
            <TabsTrigger value="all" className="text-xs">
              All ({unifiedRows.length})
            </TabsTrigger>
            <TabsTrigger value="rooms" className="gap-1 text-xs">
              <BedDouble className="size-3.5" />
              Room Bookings ({roomCount})
            </TabsTrigger>
            <TabsTrigger value="hall" className="gap-1 text-xs">
              <PartyPopper className="size-3.5" />
              Hall 101 ({hallCount})
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <Card className="py-3.5">
        <CardContent className="flex flex-wrap items-center gap-3 px-4">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search guest, event title, booking ID, or room..."
              className="h-8 pl-9 text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <DateFilterBar filter={dateFilter} onChange={setDateFilter} />
            <Select value={channelFilter} onValueChange={setChannelFilter}>
              <SelectTrigger
                size="sm"
                aria-label="Filter by Channel"
                className="h-8 w-40 text-xs"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CHANNEL_FILTER_OPTIONS.map((opt) => (
                  <SelectItem
                    key={opt.value}
                    value={opt.value}
                    className="text-xs"
                  >
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger
                size="sm"
                aria-label="Filter by Booking Status"
                className="h-8 w-36 text-xs"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_FILTER_OPTIONS.map((status) => (
                  <SelectItem key={status} value={status} className="text-xs">
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Unified Data Table */}
      <Card className="overflow-hidden py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <SortHead label="Guest / Event & ID" sortKey="displayName" />
              <SortHead label="Source" sortKey="channel" />
              <SortHead label="Room / Hall & Timing" sortKey="locationLabel" />
              <SortHead label="Amount & Status" sortKey="amount" />
              <TableHead className="whitespace-nowrap text-right text-xs font-medium text-muted-foreground">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAndSorted.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="px-6 py-12 text-center">
                  <BookOpenCheck className="mx-auto size-8 text-muted-foreground/50" />
                  <p className="mt-2 text-sm font-semibold">
                    No matching reservations found
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Try clearing your search query or switching filters.
                  </p>
                  {(searchQuery ||
                    channelFilter !== 'ALL' ||
                    statusFilter !== 'All Statuses' ||
                    bookingScope !== 'all') && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-3"
                      onClick={() => {
                        setBookingScope('all');
                        setSearchQuery('');
                        setChannelFilter('ALL');
                        setStatusFilter('All Statuses');
                      }}
                    >
                      Clear Filters
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ) : (
              filteredAndSorted.map((row) => (
                <TableRow
                  key={row.id}
                  className={row.kind === 'hall' ? 'bg-primary/[0.03]' : undefined}
                >
                  {/* Column 1: Guest/Event + ID + People Details button */}
                  <TableCell className="min-w-[210px] max-w-[260px] py-3.5 align-middle whitespace-normal">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge
                        variant="secondary"
                        className="rounded px-1.5 py-0 font-mono text-[10px] font-bold"
                      >
                        #{row.code || row.id}
                      </Badge>
                      {row.kind === 'hall' ? (
                        <Badge
                          variant="outline"
                          className="border-primary/30 bg-primary/10 px-1.5 py-0 text-[10px] text-primary"
                        >
                          <PartyPopper className="mr-1 size-2.5" />
                          Hall Event
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="px-1.5 py-0 text-[10px]"
                        >
                          Room
                        </Badge>
                      )}
                      {row.isArrivingToday && (
                        <Badge className="bg-amber-500 px-1.5 py-0 text-[10px] text-white">
                          Arriving Today
                        </Badge>
                      )}
                      {row.isTodayEvent && (
                        <Badge className="bg-primary px-1.5 py-0 text-[10px] text-primary-foreground">
                          Today
                        </Badge>
                      )}
                    </div>

                    {row.kind === 'hall' ? (
                      <div className="mt-1.5 flex items-center gap-2.5">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                          {(row.displayName || 'H').slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-foreground">
                            {row.eventName}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Host: {row.displayName}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-1.5 flex items-center gap-2.5">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                          {(row.displayName || 'G')
                            .split(' ')
                            .map((w) => w[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-foreground">
                            {row.displayName}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {row.phone}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      {row.kind === 'hall' && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="size-3 shrink-0" />
                          {row.phone}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setInspectRecord(row)}
                        className="inline-flex items-center gap-1 rounded border border-border bg-muted/60 px-1.5 py-0.5 text-[10px] font-semibold text-foreground hover:bg-muted"
                        title="View guest / host ID details"
                      >
                        <IdCard className="size-3 text-primary" />
                        {row.kind === 'hall'
                          ? `${row.peopleCount} Hosts`
                          : `${row.peopleCount} / 2 Guests`}
                      </button>
                    </div>
                  </TableCell>

                  {/* Column 2: Source (Kese Aaya) */}
                  <TableCell className="whitespace-nowrap py-3.5 align-middle">
                    <ChannelBadge
                      channelKey={row.channel}
                      sourceLabel={row.sourceLabel}
                      compact
                    />
                  </TableCell>

                  {/* Column 3: Room / Hall & Timing */}
                  <TableCell className="min-w-[230px] max-w-[290px] py-3.5 align-middle whitespace-normal">
                    {row.kind === 'room' ? (
                      <button
                        type="button"
                        onClick={() => onSelectRoomByNumber(row.roomNumber)}
                        className="group text-left"
                      >
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-bold text-primary group-hover:underline">
                            {row.locationLabel}
                          </span>
                          <Badge
                            variant="secondary"
                            className="rounded px-1.5 py-0 text-[10px]"
                          >
                            {row.subTypeLabel}
                          </Badge>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1 text-xs font-medium text-muted-foreground">
                          <Calendar className="size-3 shrink-0" />
                          <span>
                            {formatShortDate(row.checkIn)} –{' '}
                            {formatShortDate(row.checkOut)}
                          </span>
                          <span>•</span>
                          <span>
                            {row.nights}{' '}
                            {row.nights === 1 ? 'Night' : 'Nights'}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
                          <Clock className="size-3 shrink-0" />
                          <span>
                            {row.checkInTime} → {row.checkOutTime}
                          </span>
                        </div>
                      </button>
                    ) : (
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-bold text-primary">
                            1st Floor Celebration Hall
                          </span>
                          <Badge
                            variant="outline"
                            className="border-primary/30 bg-background px-1.5 py-0 text-[10px] text-primary"
                          >
                            {row.eventType}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted-foreground">
                          <Calendar className="size-3 shrink-0" />
                          <span>
                            {row.eventEndDate &&
                            row.eventEndDate !== row.eventDate
                              ? `${formatShortDate(row.eventDate)} – ${formatShortDate(row.eventEndDate)} (${row.daysCount} Days)`
                              : row.eventDate === TODAY_ISO
                                ? 'Today (04 Dec)'
                                : formatShortDate(row.eventDate)}
                          </span>
                          <span>•</span>
                          <Users className="size-3 shrink-0" />
                          <span>{row.expectedGuests} Guests</span>
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                          <Clock className="size-3 shrink-0" />
                          <span>{row.timeSlot}</span>
                        </div>
                      </div>
                    )}
                  </TableCell>

                  {/* Column 4: Amount, Concession & Payment/Booking Status */}
                  <TableCell className="whitespace-nowrap py-3.5 align-middle">
                    <div className="text-sm font-bold">
                      {formatINR(row.amount)}
                    </div>
                    {row.concession > 0 && (
                      <div className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                        Base {formatINR(row.baseAmount)} − Conc{' '}
                        {formatINR(row.concession)}
                      </div>
                    )}
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <PaymentStatusBadge status={row.paymentStatus} />
                      <BookingStatusBadge status={row.status} />
                      {row.groupId && (
                        <Badge
                          variant="secondary"
                          onClick={() => setSearchQuery(row.groupId)}
                          className="cursor-pointer text-[10px] font-semibold"
                          title={`Filter group ${row.groupName || row.groupId}`}
                        >
                          {row.groupId}
                        </Badge>
                      )}
                      {row.paymentMode && (
                        <span className="text-[10px] text-muted-foreground">
                          {row.paymentMode}
                          {row.transactionId ? ` (${row.transactionId})` : ''}
                        </span>
                      )}
                      {row.hasDriver && (
                        <Badge
                          variant="outline"
                          className="border-indigo-200 bg-indigo-50 text-[10px] text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-950/50 dark:text-indigo-300"
                        >
                          Driver
                        </Badge>
                      )}
                      {row.hasCanteen && (
                        <Badge
                          variant="outline"
                          className="border-amber-200 bg-amber-50 text-[10px] text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-300"
                        >
                          Canteen
                        </Badge>
                      )}
                    </div>
                  </TableCell>

                  {/* Column 5: Actions */}
                  <TableCell className="whitespace-nowrap py-3.5 text-right align-middle">
                    <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                      {row.kind === 'room' ? (
                        <>
                          {row.groupId && onOpenGroupBill && (
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={() => onOpenGroupBill(row.groupId)}
                              className="h-7 gap-1 border-primary/40 px-2 text-primary hover:bg-primary/5"
                            >
                              <Layers className="size-3 shrink-0" />
                              Group Bill
                            </Button>
                          )}

                          {row.status === 'Confirmed' && (
                            <Button
                              size="xs"
                              onClick={() => onCheckIn(row.id)}
                              className="h-7 gap-1 px-2.5 bg-emerald-600 text-white hover:bg-emerald-700"
                            >
                              <LogIn className="size-3 shrink-0" />
                              Check In
                            </Button>
                          )}

                          {row.status === 'Checked-In' && (
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={() => onCheckOut(row.id)}
                              className="h-7 gap-1 px-2.5 border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-600 dark:hover:text-white"
                            >
                              <LogOut className="size-3 shrink-0" />
                              Check Out
                            </Button>
                          )}

                          {row.paymentStatus === 'Pay at Hotel' &&
                            row.status !== 'Cancelled' &&
                            onMarkRoomPaid && (
                              <Button
                                variant="outline"
                                size="xs"
                                onClick={() => onMarkRoomPaid(row.id)}
                                className="h-7 gap-1 px-2.5 border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white"
                              >
                                <CheckCircle2 className="size-3 shrink-0" />
                                Mark Paid
                              </Button>
                            )}

                          {row.status !== 'Cancelled' && (
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={() => onGenerateBill(row.id)}
                              className="h-7 gap-1 px-2.5 border-primary/30 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground"
                              title="Generate Room Bill"
                            >
                              <Receipt className="size-3 shrink-0" />
                              Bill
                            </Button>
                          )}

                          {onEditBooking && (
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={() => onEditBooking(row)}
                              className="h-7 w-7 p-0"
                              title="Edit Booking"
                            >
                              <Pencil className="size-3.5" />
                            </Button>
                          )}

                          {onDeleteBooking && (
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={() => onDeleteBooking(row)}
                              className="h-7 w-7 p-0 border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400"
                              title="Delete Booking"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          )}

                          {row.groupId && onOpenGroupBill && (
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={() => onOpenGroupBill(row.groupId)}
                              className="h-7 gap-1 border-primary/40 px-2 text-primary hover:bg-primary/5"
                            >
                              <Layers className="size-3 shrink-0" />
                              Group Bill
                            </Button>
                          )}

                          {row.status === 'Confirmed' && (
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={() => onCancelBooking(row.id)}
                              className="h-7 w-7 p-0 text-muted-foreground hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                              title="Cancel Booking"
                            >
                              <XCircle className="size-3.5" />
                            </Button>
                          )}
                        </>
                      ) : (
                        <>
                          {row.paymentStatus === 'Pay at Hotel' &&
                            row.status !== 'Cancelled' &&
                            onMarkRoomPaid && (
                              <Button
                                variant="outline"
                                size="xs"
                                onClick={() => onMarkRoomPaid(row.id)}
                                className="w-24 gap-1 border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white"
                              >
                                <CheckCircle2 className="size-3 shrink-0" />
                                Mark Paid
                              </Button>
                            )}

                          {row.status !== 'Cancelled' && (
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={() => onGenerateBill(row.id)}
                              className="h-7 gap-1 px-2.5 border-primary/30 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground"
                              title="Generate Hall Bill"
                            >
                              <Receipt className="size-3 shrink-0" />
                              Bill
                            </Button>
                          )}

                          {onEditBooking && (
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={() => onEditBooking(row)}
                              className="h-7 w-7 p-0"
                              title="Edit Hall Booking"
                            >
                              <Pencil className="size-3.5" />
                            </Button>
                          )}

                          {onDeleteBooking && (
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={() => onDeleteBooking(row)}
                              className="h-7 w-7 p-0 border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400"
                              title="Delete Hall Booking"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          )}

                          {row.status !== 'Cancelled' &&
                            onCancelBooking && (
                              <Button
                                variant="outline"
                                size="xs"
                                onClick={() => onCancelBooking(row.id)}
                                className="h-7 gap-1 px-2.5 text-muted-foreground hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                              >
                                <XCircle className="size-3 shrink-0" />
                                Cancel
                              </Button>
                            )}
                          {row.status === 'Cancelled' &&
                            !onEditBooking &&
                            !onDeleteBooking && (
                              <span className="text-xs text-muted-foreground">
                                —
                              </span>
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
      </Card>

      {/* Guest / Hall Host Details Dialog */}
      <Dialog
        open={Boolean(inspectRecord)}
        onOpenChange={(open) => !open && setInspectRecord(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <IdCard className="size-4 text-primary" />
              {inspectRecord?.kind === 'hall'
                ? `Hall Host Details (#${inspectRecord?.id})`
                : `Room ${inspectRecord?.roomNumber} Guest Details (#${inspectRecord?.id})`}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {inspectRecord?.kind === 'hall'
                ? `${inspectRecord?.eventName} • ${inspectRecord?.eventType} (${inspectRecord?.timeSlot})`
                : `${inspectRecord?.checkIn} (${inspectRecord?.checkInTime}) → ${inspectRecord?.checkOut} (${inspectRecord?.checkOutTime})`}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2.5">
            {(inspectRecord?.peopleDetails || []).map((person, idx) => (
              <div
                key={`${inspectRecord?.id}-${idx}`}
                className="rounded-lg border bg-muted/30 p-3 text-xs"
              >
                <div className="flex items-center justify-between font-semibold">
                  <span>
                    {inspectRecord?.kind === 'hall'
                      ? idx === 0
                        ? 'Person 1 (Primary Host)'
                        : 'Person 2 (Co-Host)'
                      : idx === 0
                        ? 'Guest 1 (Primary)'
                        : `Guest ${idx + 1}`}
                    : {person.name}
                  </span>
                  <Badge variant="outline" className="text-[10px]">
                    {person.idType}
                  </Badge>
                </div>
                <div className="mt-1 flex flex-wrap gap-3 text-muted-foreground">
                  {person.phone && <span>Phone: {person.phone}</span>}
                  <span>ID No: {person.idNumber || '—'}</span>
                </div>
              </div>
            ))}

            {inspectRecord?.notes && (
              <div className="rounded-md border bg-background p-2.5 text-xs text-muted-foreground">
                <strong className="text-foreground">Notes:</strong>{' '}
                {inspectRecord.notes}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
