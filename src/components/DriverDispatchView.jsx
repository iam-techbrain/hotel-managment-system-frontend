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
} from 'lucide-react';
import { TODAY_ISO } from '@/data/mockHotelData';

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

    onCreateTrip({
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
    });
    setIsDispatchOpen(false);
  };

  const filteredTrips = useMemo(() => {
    if (statusFilter === 'All') return trips;
    return trips.filter((t) => t.status === statusFilter);
  }, [trips, statusFilter]);

  const counts = useMemo(() => {
    return {
      enRoute: trips.filter((t) => t.status === 'En Route').length,
      pickedUp: trips.filter((t) => t.status === 'Picked Up').length,
      completed: trips.filter((t) => t.status === 'Completed').length,
      availableDrivers: drivers.filter((d) => d.attendanceStatus === 'Present')
        .length,
    };
  }, [trips, drivers]);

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

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                En Route Now
              </span>
              <Navigation className="size-4 text-amber-600" />
            </div>
            <p className="mt-2 text-2xl font-bold">{counts.enRoute}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Drivers heading to pickup/drop point
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Guest Onboard
              </span>
              <Car className="size-4 text-blue-600" />
            </div>
            <p className="mt-2 text-2xl font-bold">{counts.pickedUp}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Picked up &amp; arriving soon
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Completed Trips
              </span>
              <CheckCircle2 className="size-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-bold">{counts.completed}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Safely reached hotel or destination
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Drivers Present
              </span>
              <UserCheck className="size-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold">
              {counts.availableDrivers} / {drivers.length}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Managed via Staff Attendance
            </p>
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
            <div className="flex flex-wrap gap-1.5">
              {['All', ...TRIP_STATUSES].map((st) => (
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
                  <TableHead>Driver &amp; Vehicle</TableHead>
                  <TableHead>Room &amp; Guest</TableHead>
                  <TableHead>Trip &amp; Route</TableHead>
                  <TableHead>Dispatch</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTrips.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="py-8 text-center text-sm text-muted-foreground"
                    >
                      No driver trips found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTrips.map((trip) => (
                    <TableRow key={trip.id}>
                      <TableCell>
                        <div className="font-semibold">{trip.driverName}</div>
                        <div className="text-xs text-muted-foreground">
                          {trip.vehicleInfo}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 font-semibold">
                          <Badge variant="secondary" className="text-[11px]">
                            <BedDouble className="mr-1 size-3" />
                            Room {trip.roomNumber}
                          </Badge>
                          <span>{trip.guestName}</span>
                        </div>
                        {trip.guestPhone && (
                          <div className="mt-0.5 text-xs text-muted-foreground">
                            {trip.guestPhone}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="min-w-[240px] max-w-sm whitespace-normal">
                        <Badge variant="outline" className="mb-1 text-[10px]">
                          {trip.tripType}
                        </Badge>
                        <div className="flex items-start gap-1 text-xs">
                          <MapPin className="mt-0.5 size-3 shrink-0 text-primary" />
                          <span>
                            {trip.pickupLocation} → {trip.dropLocation}
                          </span>
                        </div>
                        {trip.notes && (
                          <p className="mt-0.5 text-[11px] text-muted-foreground">
                            {trip.notes}
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="text-xs whitespace-nowrap">
                        <div className="font-medium">
                          {formatFullDate(trip.tripDate)}
                        </div>
                        <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                          <Clock className="size-3" />
                          {trip.dispatchTime}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={TRIP_STATUS_BADGE[trip.status] || ''}
                        >
                          {trip.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex flex-wrap justify-end gap-1">
                          {onEditTrip && (
                            <Button
                              size="xs"
                              variant="outline"
                              onClick={() => onEditTrip(trip)}
                              className="gap-1"
                            >
                              <Pencil className="size-3" />
                              Edit
                            </Button>
                          )}
                          {onDeleteTrip && (
                            <Button
                              size="xs"
                              variant="outline"
                              onClick={() => onDeleteTrip(trip)}
                              className="gap-1 border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400"
                            >
                              <Trash2 className="size-3" />
                              Delete
                            </Button>
                          )}
                          {trip.status === 'En Route' && (
                            <Button
                              size="xs"
                              variant="outline"
                              onClick={() =>
                                onUpdateTripStatus(trip.id, 'Picked Up')
                              }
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
                            >
                              Complete
                            </Button>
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
      )}

      {/* Dispatch Modal */}
      <Dialog open={isDispatchOpen} onOpenChange={setIsDispatchOpen}>
        <DialogContent className="sm:max-w-lg">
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
    </div>
  );
}
