import React, { useState, useMemo } from 'react';
import {
  Car,
  MapPin,
  Navigation,
  Plus,
  CheckCircle2,
  Clock,
  BedDouble,
  Phone,
  UserCheck,
  Pencil,
  Calendar,
  Trash2,
  Share2,
  Download,
  Copy,
  Check,
  MessageCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { TODAY_ISO, formatINR } from '@/data/mockHotelData';
import DateFilterBar from '@/components/DateFilterBar';
import { matchesDateRange } from '@/lib/dateFilter';
import { generateDriverShareCard } from '@/lib/driverShareCard';
import PaymentModeFields from '@/components/PaymentModeFields';

function formatFullDate(isoDate) {
  if (!isoDate) return '—';
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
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

const TRIP_TYPES = [
  'Airport Pickup',
  'Railway Pickup',
  'Local Pickup',
  'Drop-Off',
  'Sightseeing',
];

const TRIP_STATUSES = ['En Route', 'Picked Up', 'Completed', 'Cancelled'];

const TRIP_STATUS_BADGE = {
  'En Route':
    'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-300',
  'Picked Up':
    'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-950/50 dark:text-blue-300',
  Completed:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300',
  Cancelled:
    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-300',
};

export default function DriverDispatchView({
  trips,
  staff,
  rooms,
  bookings,
  pmsSettings,
  isDriverView = false,
  viewMode = 'all',
  onCreateTrip,
  onUpdateTripStatus,
  onEditTrip,
  onDeleteTrip,
}) {
  const hotelLocation = pmsSettings?.hotelAddress
    ? `${pmsSettings?.hotelName || 'Hotel'}, ${pmsSettings.hotelAddress}`
    : pmsSettings?.hotelName || 'Hotel Delta Dream, Indiranagar';
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState({
    mode: 'today',
    customDate: TODAY_ISO,
  });
  const [isDispatchOpen, setIsDispatchOpen] = useState(false);

  const drivers = useMemo(
    () => staff.filter((s) => String(s.role || '').toLowerCase() === 'driver'),
    [staff]
  );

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

  const [driverId, setDriverId] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [tripType, setTripType] = useState('Airport Pickup');
  const [pickupLocation, setPickupLocation] = useState(
    'Kempegowda International Airport (T1)'
  );
  const [dropLocation, setDropLocation] = useState(hotelLocation);
  const [tripDate, setTripDate] = useState(TODAY_ISO);
  const [dispatchTime, setDispatchTime] = useState(() =>
    new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    })
  );
  const [notes, setNotes] = useState('');
  const [isFree, setIsFree] = useState(true);
  const [tripAmount, setTripAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [transactionId, setTransactionId] = useState('');
  const [shareTrip, setShareTrip] = useState(null);
  const [shareCard, setShareCard] = useState(null);
  const [copiedCard, setCopiedCard] = useState(false);

  const getDriverPhone = (trip) => {
    if (trip?.driverPhone) return trip.driverPhone;
    const found = staff.find(
      (s) =>
        s.id === trip?.driverId ||
        String(s.name || '').toLowerCase() ===
          String(trip?.driverName || '').toLowerCase()
    );
    return found?.phone || '';
  };

  const handleOpenShare = async (trip) => {
    setShareTrip(trip);
    setCopiedCard(false);
    try {
      const card = await generateDriverShareCard({
        hotelName: pmsSettings?.hotelName || 'Hotel Delta Dream',
        hotelPhone: '+91 74884 63288',
        trip,
        driverPhone: getDriverPhone(trip),
      });
      setShareCard(card);
    } catch {
      toast.error('Failed to generate driver card image');
    }
  };

  const handleDownloadCard = () => {
    if (!shareCard?.dataUrl || !shareTrip) return;
    const a = document.createElement('a');
    a.href = shareCard.dataUrl;
    a.download = `driver-pass-${shareTrip.id}.png`;
    a.click();
    toast.success('Driver card image downloaded');
  };

  const handleCopyCardImage = async () => {
    if (!shareCard?.blob) return;
    try {
      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([
          new window.ClipboardItem({ 'image/png': shareCard.blob }),
        ]);
        setCopiedCard(true);
        setTimeout(() => setCopiedCard(false), 1800);
        toast.success('Image copied! Paste directly in WhatsApp.');
      } else {
        handleDownloadCard();
      }
    } catch {
      handleDownloadCard();
    }
  };

  const handleShareWhatsApp = async () => {
    if (!shareTrip) return;
    const hotelTitle = pmsSettings?.hotelName || 'Hotel Delta Dream';
    const simpleText = `${hotelTitle} - Driver Allocated`;

    if (shareCard?.blob && navigator.share && navigator.canShare) {
      const file = new File([shareCard.blob], `driver-pass-${shareTrip.id}.png`, {
        type: 'image/png',
      });
      if (navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: simpleText,
            text: simpleText,
          });
          return;
        } catch {
          // User cancelled or unsupported — fall through to WhatsApp link
        }
      }
    }

    const digits = String(shareTrip.guestPhone || '').replace(/\D/g, '');
    const waPhone =
      digits.length === 10 ? `91${digits}` : digits.length >= 11 ? digits : '';
    const waUrl = waPhone
      ? `https://wa.me/${waPhone}?text=${encodeURIComponent(simpleText)}`
      : `https://wa.me/?text=${encodeURIComponent(simpleText)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const openDispatchDialog = () => {
    const firstPresentDriver =
      drivers.find((d) => d.attendanceStatus === 'Present') || drivers[0];
    setDriverId(firstPresentDriver?.id || '');

    const firstRoom =
      rooms.find((r) => r.status === 'Reserved' || r.status === 'Occupied') ||
      rooms[0];
    const rNum = firstRoom?.number || '';
    setRoomNumber(rNum);

    const booking = activeBookingsByRoom[rNum];
    setGuestName(booking?.guestName || '');
    setGuestPhone(booking?.phone || '');
    setTripType('Airport Pickup');
    setPickupLocation('Kempegowda International Airport (T1)');
    setDropLocation(hotelLocation);
    setTripDate(TODAY_ISO);
    setDispatchTime(
      new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })
    );
    setNotes('');
    setIsFree(true);
    setTripAmount('');
    setPaymentMode('Cash');
    setTransactionId('');
    setIsDispatchOpen(true);
  };

  const handleRoomChange = (val) => {
    setRoomNumber(val);
    const booking = activeBookingsByRoom[val];
    if (booking) {
      setGuestName(booking.guestName);
      setGuestPhone(booking.phone || '');
    }
  };

  const handleTripTypeChange = (val) => {
    setTripType(val);
    if (val === 'Drop-Off') {
      setPickupLocation(hotelLocation);
      setDropLocation('');
    } else if (val === 'Airport Pickup') {
      setPickupLocation('Kempegowda International Airport (T1)');
      setDropLocation(hotelLocation);
    } else if (val === 'Railway Pickup') {
      setPickupLocation('KSR Bengaluru Railway Station');
      setDropLocation(hotelLocation);
    }
  };

  const handleSubmitTrip = (e) => {
    e.preventDefault();
    const selectedDriver = drivers.find((d) => d.id === driverId);
    if (!selectedDriver || !roomNumber || !guestName.trim()) return;

    const activeBooking = activeBookingsByRoom[roomNumber];
    onCreateTrip({
      bookingId: activeBooking?.id || '',
      driverId: selectedDriver.id,
      driverName: selectedDriver.name,
      vehicleInfo: selectedDriver.vehicleAssigned || 'Hotel Cab',
      roomNumber,
      guestName: guestName.trim(),
      guestPhone: guestPhone.trim(),
      tripType,
      pickupLocation: pickupLocation.trim(),
      dropLocation: dropLocation.trim(),
      dispatchTime:
        dispatchTime.trim() ||
        new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      tripDate: tripDate || TODAY_ISO,
      status: 'En Route',
      notes: notes.trim(),
      isFree,
      amount: isFree ? 0 : Math.max(0, Number(tripAmount) || 0),
      paymentMode: isFree ? 'Cash' : paymentMode,
      transactionId: isFree ? '' : transactionId.trim(),
    });
    setIsDispatchOpen(false);
  };

  const dateFilteredTrips = useMemo(
    () =>
      trips.filter((t) => {
        if (
          dateFilter.mode === 'today' &&
          (t.status === 'En Route' ||
            t.status === 'Scheduled' ||
            t.status === 'Dispatched')
        ) {
          return true;
        }
        return matchesDateRange(t.tripDate, dateFilter);
      }),
    [trips, dateFilter]
  );

  const filteredTrips = useMemo(() => {
    if (statusFilter === 'All') return dateFilteredTrips;
    return dateFilteredTrips.filter((t) => t.status === statusFilter);
  }, [dateFilteredTrips, statusFilter]);

  const counts = useMemo(() => {
    return {
      enRoute: dateFilteredTrips.filter((t) => t.status === 'En Route').length,
      pickedUp: dateFilteredTrips.filter((t) => t.status === 'Picked Up').length,
      completed: dateFilteredTrips.filter((t) => t.status === 'Completed').length,
      availableDrivers: drivers.filter((d) => d.attendanceStatus === 'Present')
        .length,
    };
  }, [dateFilteredTrips, drivers]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight">
            {isDriverView
              ? 'My Assigned Rides'
              : viewMode === 'allocation'
                ? 'Driver Allocation'
                : viewMode === 'trips'
                  ? 'Driver Bookings List'
                  : 'Driver & Guest Pickup Dispatch'}
          </h2>
          <p className="text-xs text-muted-foreground">
            {isDriverView
              ? 'View your assigned guest pickup & drop trips and update ride status'
              : viewMode === 'allocation'
                ? 'View available hotel drivers and dispatch them for guest pickups or drops'
                : 'Track all room-wise guest pickup & drop bookings'}
          </p>
        </div>
        {!isDriverView && viewMode !== 'trips' && (
          <Button
            size="sm"
            onClick={openDispatchDialog}
            disabled={drivers.length === 0}
            className="gap-1.5"
          >
            <Plus className="size-4" />
            Dispatch Driver
          </Button>
        )}
      </div>

      {/* Compact KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="py-3">
          <CardContent className="flex items-center justify-between gap-3 px-4">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">
                En Route Now
              </p>
              <p className="text-xl font-bold leading-tight">{counts.enRoute}</p>
            </div>
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600">
              <Navigation className="size-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="py-3">
          <CardContent className="flex items-center justify-between gap-3 px-4">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">
                Guest Onboard
              </p>
              <p className="text-xl font-bold leading-tight">{counts.pickedUp}</p>
            </div>
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600">
              <Car className="size-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="py-3">
          <CardContent className="flex items-center justify-between gap-3 px-4">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">
                Completed Trips
              </p>
              <p className="text-xl font-bold leading-tight">{counts.completed}</p>
            </div>
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
              <CheckCircle2 className="size-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="py-3">
          <CardContent className="flex items-center justify-between gap-3 px-4">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">
                Drivers Present
              </p>
              <p className="text-xl font-bold leading-tight">
                {counts.availableDrivers} / {drivers.length}
              </p>
            </div>
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <UserCheck className="size-4" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Staff Driver Roster Strip */}
      {viewMode !== 'trips' && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">
              Hotel Drivers Roster (from Staff)
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {drivers.map((drv) => (
              <div
                key={drv.id}
                className="flex items-start justify-between gap-2 rounded-lg border bg-muted/30 p-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">{drv.name}</span>
                    <Badge
                      variant="outline"
                      className={
                        drv.attendanceStatus === 'Present'
                          ? 'border-emerald-200 bg-emerald-50 text-[10px] text-emerald-700'
                          : 'border-rose-200 bg-rose-50 text-[10px] text-rose-700'
                      }
                    >
                      {drv.attendanceStatus}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {drv.vehicleAssigned || 'No vehicle assigned'}
                  </p>
                  <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Phone className="size-3" /> {drv.phone} • {drv.shift}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Trips Table */}
      {viewMode !== 'allocation' && (
        <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">Driver Trips Log</CardTitle>
              <CardDescription>
                Room-wise guest pickup &amp; drop tracking
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <DateFilterBar filter={dateFilter} onChange={setDateFilter} />
              <div className="flex flex-wrap items-center gap-1.5">
                {['All', ...TRIP_STATUSES].map((st) => (
                <Button
                  key={st}
                  size="sm"
                  className="h-8 px-3 text-xs"
                  variant={statusFilter === st ? 'default' : 'outline'}
                  onClick={() => setStatusFilter(st)}
                >
                  {st}
                </Button>
              ))}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-xl border">
            <Table>
              <TableHeader className="bg-slate-50/90 dark:bg-muted/40">
                <TableRow>
                  <TableHead className="font-semibold text-foreground">Driver</TableHead>
                  <TableHead className="font-semibold text-foreground">Client &amp; Room</TableHead>
                  <TableHead className="font-semibold text-foreground">Route</TableHead>
                  <TableHead className="text-center font-semibold text-foreground">Fare</TableHead>
                  <TableHead className="font-semibold text-foreground">Schedule</TableHead>
                  <TableHead className="text-center font-semibold text-foreground">Status</TableHead>
                  <TableHead className="text-center font-semibold text-foreground">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTrips.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="py-8 text-center text-sm text-muted-foreground"
                    >
                      No driver trips found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTrips.map((trip) => {
                    const driverPhone = getDriverPhone(trip);
                    return (
                    <TableRow key={trip.id}>
                      <TableCell className="border-r border-border/50 text-left align-middle whitespace-nowrap">
                        <div className="flex flex-col items-start text-left">
                          <div className="text-xs font-bold text-foreground">
                            {trip.vehicleInfo || '—'}
                          </div>
                          <div className="mt-0.5 text-xs font-semibold text-foreground">
                            {trip.driverName}
                          </div>
                          {driverPhone && (
                            <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                              <Phone className="size-3" />
                              {driverPhone}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-left align-middle whitespace-nowrap">
                        <div className="flex flex-col items-start text-left">
                          <div className="text-xs font-medium text-muted-foreground">
                            Room {trip.roomNumber}
                          </div>
                          <div className="mt-0.5 text-xs font-bold text-foreground">
                            {trip.guestName}
                          </div>
                          {trip.guestPhone && (
                            <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                              <Phone className="size-3" />
                              {trip.guestPhone}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="min-w-[230px] max-w-[320px] align-middle whitespace-normal">
                        <div className="space-y-0.5 text-xs">
                          <div className="flex items-start gap-1">
                            <span className="shrink-0 font-semibold text-emerald-600 dark:text-emerald-400">
                              Pickup:
                            </span>
                            <span className="line-clamp-1 text-foreground">
                              {trip.pickupLocation}
                            </span>
                          </div>
                          <div className="flex items-start gap-1">
                            <span className="shrink-0 font-semibold text-rose-600 dark:text-rose-400">
                              Drop:
                            </span>
                            <span className="line-clamp-1 text-foreground">
                              {trip.dropLocation}
                            </span>
                          </div>
                        </div>
                        {trip.notes && (
                          <p className="mt-1 text-[11px] text-muted-foreground">
                            Note: {trip.notes}
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="text-center align-middle whitespace-nowrap">
                        {trip.isFree === false && Number(trip.amount) > 0 ? (
                          <div className="flex flex-col items-center gap-1">
                            <span className="inline-flex items-center rounded-lg bg-amber-100/90 px-3 py-1 font-mono text-xs font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                              {formatINR(trip.amount)}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                              {trip.paymentMode || 'Cash'}
                              {trip.transactionId ? ` (${trip.transactionId})` : ''}
                            </span>
                          </div>
                        ) : (
                          <span className="inline-flex items-center rounded-lg bg-emerald-100/80 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                            Free
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="align-middle text-xs whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                          <Calendar className="size-3.5 text-muted-foreground" />
                          <span>{formatFullDate(trip.tripDate)}</span>
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                          <Clock className="size-3.5" />
                          <span>{trip.dispatchTime}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center align-middle whitespace-nowrap">
                        <div className="flex flex-col items-center gap-1">
                          <Badge
                            variant="outline"
                            className={`gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${TRIP_STATUS_BADGE[trip.status] || ''}`}
                          >
                            {trip.status === 'Completed' && (
                              <Check className="size-3" />
                            )}
                            {trip.status}
                          </Badge>
                          {trip.status === 'En Route' && (
                            <Button
                              size="xs"
                              variant="outline"
                              onClick={() =>
                                onUpdateTripStatus(trip.id, 'Picked Up')
                              }
                              className="h-6 px-2 text-[10px]"
                            >
                              Mark Picked Up
                            </Button>
                          )}
                          {trip.status === 'Picked Up' && (
                            <Button
                              size="xs"
                              onClick={() =>
                                onUpdateTripStatus(trip.id, 'Completed')
                              }
                              className="h-6 px-2 text-[10px]"
                            >
                              Complete
                            </Button>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-center align-middle whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleOpenShare(trip)}
                            className="h-8 gap-1.5 rounded-lg border-border/80 px-3 text-xs font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-950/40"
                          >
                            <Share2 className="size-3.5 text-emerald-600" />
                            Share
                          </Button>
                          {onEditTrip && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onEditTrip(trip)}
                              className="h-8 gap-1.5 rounded-lg border-border/80 px-3 text-xs font-medium"
                            >
                              <Pencil className="size-3.5" />
                              Edit
                            </Button>
                          )}
                          {onDeleteTrip && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onDeleteTrip(trip)}
                              className="h-8 w-8 rounded-lg border-rose-200 p-0 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400"
                              aria-label="Delete trip"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          )}
                        </div>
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
      )}

      {/* Dispatch Modal */}
      <Dialog open={isDispatchOpen} onOpenChange={setIsDispatchOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Dispatch Driver for Room Guest</DialogTitle>
            <DialogDescription>
              Assign an available hotel driver to pick up or drop a guest.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitTrip} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="min-w-0 space-y-1.5">
                <Label>Select Driver</Label>
                <Select value={driverId} onValueChange={setDriverId}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choose driver" />
                  </SelectTrigger>
                  <SelectContent>
                    {drivers.map((d) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.name} ({d.attendanceStatus})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="min-w-0 space-y-1.5">
                <Label>Room Number</Label>
                <Select value={roomNumber} onValueChange={handleRoomChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choose room" />
                  </SelectTrigger>
                  <SelectContent>
                    {rooms.map((r) => {
                      const b = activeBookingsByRoom[r.number];
                      return (
                        <SelectItem key={r.number} value={r.number}>
                          Room {r.number}{' '}
                          {b ? `— ${b.guestName}` : `(${r.status})`}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="trip-guest">Guest Name</Label>
                <Input
                  id="trip-guest"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Guest full name"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="trip-phone">Guest Phone</Label>
                <Input
                  id="trip-phone"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="+91 ..."
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Trip Type</Label>
              <Select value={tripType} onValueChange={handleTripTypeChange}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TRIP_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="trip-pickup">Pickup Location</Label>
                <Input
                  id="trip-pickup"
                  required
                  value={pickupLocation}
                  onChange={(e) => setPickupLocation(e.target.value)}
                  placeholder="Airport / Station / Hotel"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="trip-drop">Drop Location</Label>
                <Input
                  id="trip-drop"
                  required
                  value={dropLocation}
                  onChange={(e) => setDropLocation(e.target.value)}
                  placeholder="Hotel Delta Dream / Destination"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="trip-date" className="flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-muted-foreground" />
                  <span>Trip Date</span>
                </Label>
                <Input
                  id="trip-date"
                  type="date"
                  required
                  value={tripDate}
                  onChange={(e) => setTripDate(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="trip-time" className="flex items-center gap-1.5">
                  <Clock className="size-3.5 text-muted-foreground" />
                  <span>Dispatch Time</span>
                </Label>
                <Input
                  id="trip-time"
                  required
                  value={dispatchTime}
                  onChange={(e) => setDispatchTime(e.target.value)}
                  placeholder="Enter time (05:30 PM)"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="trip-notes">Notes (Flight / Train No.)</Label>
              <Input
                id="trip-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Enter flight or train number (6E-214, Terminal 2)"
              />
            </div>

            <div className="space-y-3 rounded-lg border bg-muted/30 p-3.5">
              <label className="flex cursor-pointer items-center gap-2.5">
                <Checkbox
                  id="trip-is-free"
                  checked={isFree}
                  onCheckedChange={(checked) => {
                    const nextFree = Boolean(checked);
                    setIsFree(nextFree);
                    if (nextFree) setTripAmount('');
                  }}
                />
                <div className="space-y-0.5">
                  <span className="text-xs font-semibold">
                    Free / Complimentary Service
                  </span>
                  <p className="text-[11px] text-muted-foreground">
                    Uncheck if this ride is chargeable and should be added to the room bill.
                  </p>
                </div>
              </label>

              {!isFree && (
                <div className="space-y-3 pt-1">
                  <div className="space-y-1.5">
                    <Label htmlFor="trip-amount" className="text-xs">
                      Driver / Cab Charge Amount (₹) *
                    </Label>
                    <Input
                      id="trip-amount"
                      type="number"
                      min={1}
                      step={1}
                      required={!isFree}
                      value={tripAmount}
                      onChange={(e) => setTripAmount(e.target.value)}
                      placeholder="Enter cab charge amount (e.g. 500)"
                    />
                  </div>
                  <PaymentModeFields
                    paymentMode={paymentMode}
                    transactionId={transactionId}
                    onChangeMode={setPaymentMode}
                    onChangeTransactionId={setTransactionId}
                    compact
                    idPrefix="trip-pay"
                  />
                </div>
              )}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDispatchOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Confirm Dispatch</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* WhatsApp Driver Card Share Modal */}
      <Dialog
        open={Boolean(shareTrip)}
        onOpenChange={(open) => {
          if (!open) {
            setShareTrip(null);
            setShareCard(null);
          }
        }}
      >
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <MessageCircle className="size-4 text-emerald-600" />
              Share Driver Allocation Card
            </DialogTitle>
            <DialogDescription className="text-xs">
              Send this visual pass on WhatsApp with caption:{' '}
              <span className="font-semibold text-foreground">
                {pmsSettings?.hotelName || 'Hotel Delta Dream'} - Driver Allocated
              </span>
            </DialogDescription>
          </DialogHeader>

          {shareCard?.dataUrl && (
            <div className="overflow-hidden rounded-xl border bg-muted/30 p-2">
              <img
                src={shareCard.dataUrl}
                alt="Driver Allocation Card"
                className="mx-auto max-h-[420px] w-auto rounded-lg object-contain shadow-xs"
              />
            </div>
          )}

          <DialogFooter className="flex-wrap gap-2 sm:justify-between">
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleCopyCardImage}
                className="gap-1.5 text-xs"
              >
                {copiedCard ? (
                  <Check className="size-3.5 text-emerald-600" />
                ) : (
                  <Copy className="size-3.5" />
                )}
                {copiedCard ? 'Copied!' : 'Copy Image'}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleDownloadCard}
                className="gap-1.5 text-xs"
              >
                <Download className="size-3.5" />
                Download
              </Button>
            </div>
            <Button
              type="button"
              size="sm"
              onClick={handleShareWhatsApp}
              className="gap-1.5 bg-emerald-600 text-xs text-white hover:bg-emerald-700"
            >
              <MessageCircle className="size-3.5" />
              Share on WhatsApp
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
