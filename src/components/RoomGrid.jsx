import React, { useState, useMemo } from 'react';
import {
  Filter,
  Sparkles,
  User,
  Calendar,
  BedDouble,
  Wrench,
  CheckCircle2,
  Clock,
  PartyPopper,
  Users,
  Plus,
  Maximize2,
  Wind,
  Tv,
  Lock,
  Layers,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import RoomAmenitiesBox, {
  AmenityIcon,
  DEFAULT_ROOM_AMENITIES,
} from '@/components/RoomAmenitiesBox';
import RoomImageInput from '@/components/RoomImageInput';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  BANQUET_HALL,
  TODAY_ISO,
  formatINR,
  formatShortDate,
} from '@/data/mockHotelData';
import { ChannelBadge, PaymentStatusBadge } from '@/components/ChannelBadge';

const TYPE_FILTERS = ['All', 'Deluxe', 'Premium Deluxe', 'Hall'];
const STATUS_FILTERS = [
  'All',
  'Available',
  'Occupied',
  'Reserved',
  'Cleaning/Maintenance',
];

const STATUS_CARD_STYLES = {
  Available: {
    card: 'border-emerald-300/80 hover:border-emerald-500 dark:border-emerald-500/35 dark:hover:border-emerald-400',
    badge:
      'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300',
    accentBar: 'bg-emerald-500',
  },
  Occupied: {
    card: 'border-rose-200 bg-rose-50/20 hover:border-rose-400 dark:border-rose-500/30 dark:bg-rose-950/15 dark:hover:border-rose-400',
    badge:
      'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-300',
    accentBar: 'bg-rose-500',
  },
  Reserved: {
    card: 'border-amber-200 bg-amber-50/20 hover:border-amber-400 dark:border-amber-500/30 dark:bg-amber-950/15 dark:hover:border-amber-400',
    badge:
      'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-300',
    accentBar: 'bg-amber-500',
  },
  'Cleaning/Maintenance': {
    card: 'border-border bg-muted/40 hover:border-muted-foreground/50',
    badge: 'border-border bg-muted text-muted-foreground',
    accentBar: 'bg-muted-foreground',
  },
};

function getFloorSortWeight(floor) {
  const lower = String(floor || '').toLowerCase();
  if (lower.includes('ground') || lower.startsWith('0')) return 0;
  const num = parseInt(lower, 10);
  if (!Number.isNaN(num)) return num;
  return 999;
}

export default function RoomGrid({
  rooms,
  bookings,
  customFloors = [],
  availableAmenities = DEFAULT_ROOM_AMENITIES,
  onSelectRoom,
  onOpenHallBooking,
  onOpenRoomBooking,
  onOpenBulkBooking,
  onAddRoom,
  onAddFloor,
  onEditRoom,
  onDeleteRoom,
}) {
  const [floorFilter, setFloorFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Add Floor modal state
  const [isAddFloorOpen, setIsAddFloorOpen] = useState(false);
  const [newFloorInput, setNewFloorInput] = useState('');

  // Add Room / Hall modal state
  const [isAddRoomOpen, setIsAddRoomOpen] = useState(false);
  const [roomFloorMode, setRoomFloorMode] = useState('existing');
  const [roomFloor, setRoomFloor] = useState('2nd Floor');
  const [customFloorName, setCustomFloorName] = useState('');
  const [roomNumberInput, setRoomNumberInput] = useState('');
  const [roomTypeInput, setRoomTypeInput] = useState('Deluxe');
  const [roomPriceInput, setRoomPriceInput] = useState('1200');
  const [roomStatusInput, setRoomStatusInput] = useState('Available');
  const [roomNoteInput, setRoomNoteInput] = useState('');
  const [roomImageInput, setRoomImageInput] = useState('');
  const [roomAmenitiesInput, setRoomAmenitiesInput] = useState(
    Array.isArray(availableAmenities) && availableAmenities.length > 0
      ? availableAmenities
      : DEFAULT_ROOM_AMENITIES
  );
  const [addRoomError, setAddRoomError] = useState('');

  const availableFloorNames = useMemo(() => {
    const set = new Set([
      ...rooms.map((r) => r.floor),
      ...customFloors,
    ]);
    return Array.from(set).sort((a, b) => {
      const diff = getFloorSortWeight(a) - getFloorSortWeight(b);
      return diff !== 0 ? diff : a.localeCompare(b);
    });
  }, [rooms, customFloors]);

  const floorFilters = useMemo(() => {
    const items = [{ id: 'All', label: 'All' }];
    availableFloorNames.forEach((f) => {
      const floorRooms = rooms.filter((r) => r.floor === f);
      const onlyHalls =
        floorRooms.length > 0 && floorRooms.every((r) => r.type === 'Hall');
      items.push({
        id: f,
        label: onlyHalls ? `${f} (Hall)` : f,
      });
    });
    return items;
  }, [availableFloorNames, rooms]);

  const bookingByRoom = useMemo(() => {
    const map = {};
    bookings.forEach((b) => {
      if (
        b.status === 'Checked-In' ||
        b.status === 'Confirmed' ||
        b.status === 'Booked'
      ) {
        if (
          !map[b.roomNumber] ||
          b.status === 'Checked-In' ||
          b.status === 'Booked'
        ) {
          map[b.roomNumber] = b;
        }
      }
    });
    return map;
  }, [bookings]);

  const hallBookings = useMemo(
    () =>
      bookings
        .filter(
          (b) =>
            (b.bookingKind === 'hall' || b.roomType === 'Hall' || b.roomNumber === '101') &&
            b.status !== 'Cancelled'
        )
        .map((b) => ({
          ...b,
          eventDate: b.checkIn,
          expectedGuests: b.guestsCount,
          timeSlot: b.timeSlot || `${b.checkInTime} – ${b.checkOutTime}`,
        })),
    [bookings]
  );

  const statusCounts = useMemo(() => {
    return {
      All: rooms.length,
      Available: rooms.filter((r) => r.status === 'Available').length,
      Occupied: rooms.filter((r) => r.status === 'Occupied').length,
      Reserved: rooms.filter((r) => r.status === 'Reserved').length,
      'Cleaning/Maintenance': rooms.filter(
        (r) => r.status === 'Cleaning/Maintenance'
      ).length,
    };
  }, [rooms]);

  // All Banquet Hall cards matching current filters (4-box merged wide cards)
  const filteredHallRooms = useMemo(() => {
    if (typeFilter !== 'All' && typeFilter !== 'Hall') return [];
    return rooms.filter((room) => {
      if (room.type !== 'Hall') return false;
      const matchFloor = floorFilter === 'All' || room.floor === floorFilter;
      const matchStatus =
        statusFilter === 'All' || room.status === statusFilter;
      return matchFloor && matchStatus;
    });
  }, [rooms, floorFilter, typeFilter, statusFilter]);

  const floorHasOnlyHalls = useMemo(() => {
    if (floorFilter === 'All') return false;
    const onFloor = rooms.filter((r) => r.floor === floorFilter);
    return onFloor.length > 0 && onFloor.every((r) => r.type === 'Hall');
  }, [rooms, floorFilter]);

  const showRooms = typeFilter !== 'Hall' && !floorHasOnlyHalls;

  const filteredRooms = useMemo(() => {
    if (!showRooms) return [];
    return rooms.filter((room) => {
      if (room.type === 'Hall') return false;
      const matchFloor = floorFilter === 'All' || room.floor === floorFilter;
      const matchType = typeFilter === 'All' || room.type === typeFilter;
      const matchStatus =
        statusFilter === 'All' || room.status === statusFilter;
      return matchFloor && matchType && matchStatus;
    });
  }, [rooms, floorFilter, typeFilter, statusFilter, showRooms]);

  const openAddRoomDialog = (preferredFloor) => {
    const defaultFloor =
      preferredFloor && preferredFloor !== 'All'
        ? preferredFloor
        : availableFloorNames.find((f) => f !== '1st Floor') ||
        availableFloorNames[0] ||
        '2nd Floor';
    setRoomFloorMode('existing');
    setRoomFloor(defaultFloor);
    setCustomFloorName('');
    setRoomNumberInput('');
    setRoomTypeInput('Deluxe');
    setRoomPriceInput('1200');
    setRoomStatusInput('Available');
    setRoomNoteInput('');
    setRoomImageInput('');
    setRoomAmenitiesInput(
      Array.isArray(availableAmenities) ? [...availableAmenities] : [...DEFAULT_ROOM_AMENITIES]
    );
    setAddRoomError('');
    setIsAddRoomOpen(true);
  };

  const handleRoomTypeSelect = (val) => {
    setRoomTypeInput(val);
    if (val === 'Deluxe') setRoomPriceInput('1200');
    else if (val === 'Premium Deluxe') setRoomPriceInput('1500');
    else if (val === 'Hall') setRoomPriceInput('45000');
  };

  const handleAddFloorSubmit = (e) => {
    e.preventDefault();
    const cleaned = newFloorInput.trim();
    if (!cleaned) return;
    onAddFloor?.(cleaned);
    setFloorFilter(cleaned);
    setTypeFilter('All');
    setNewFloorInput('');
    setIsAddFloorOpen(false);
  };

  const handleAddRoomSubmit = async (e) => {
    e.preventDefault();
    setAddRoomError('');
    const targetFloor =
      roomFloorMode === 'new' ? customFloorName.trim() : roomFloor;
    const cleanNum = roomNumberInput.trim();

    if (!targetFloor) {
      setAddRoomError('Please select or enter a floor name.');
      return;
    }
    if (!cleanNum) {
      setAddRoomError('Please enter a room or hall number (601, 205).');
      return;
    }
    if (rooms.some((r) => r.number.toLowerCase() === cleanNum.toLowerCase())) {
      setAddRoomError(`Room / Hall ${cleanNum} already exists.`);
      return;
    }

    const ok = await onAddRoom?.({
      number: cleanNum,
      floor: targetFloor,
      type: roomTypeInput,
      pricePerNight: Number(roomPriceInput) || 1000,
      status: roomStatusInput,
      housekeepingNote: roomNoteInput.trim(),
      amenities: roomTypeInput === 'Hall' ? [] : roomAmenitiesInput,
      imageUrl: roomImageInput,
    });

    if (ok !== false) {
      setIsAddRoomOpen(false);
      setFloorFilter(targetFloor);
      setTypeFilter('All');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Status Summary Pills */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight">Rooms List</h2>
          <p className="text-xs text-muted-foreground">
            Room inventory &amp; Banquet Halls across all floors
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="outline"
            className="gap-1.5 rounded-full border-emerald-200 bg-emerald-50 px-3 py-1 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300"
          >
            <span className="size-2 rounded-full bg-emerald-500" />
            Available ({statusCounts.Available})
          </Badge>
          <Badge
            variant="outline"
            className="gap-1.5 rounded-full border-rose-200 bg-rose-50 px-3 py-1 text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-300"
          >
            <span className="size-2 rounded-full bg-rose-500" />
            Occupied ({statusCounts.Occupied})
          </Badge>
          <Badge
            variant="outline"
            className="gap-1.5 rounded-full border-amber-200 bg-amber-50 px-3 py-1 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-300"
          >
            <span className="size-2 rounded-full bg-amber-500" />
            Reserved ({statusCounts.Reserved})
          </Badge>
          <Badge
            variant="outline"
            className="gap-1.5 rounded-full bg-muted px-3 py-1 text-muted-foreground"
          >
            <span className="size-2 rounded-full bg-muted-foreground" />
            Cleaning ({statusCounts['Cleaning/Maintenance']})
          </Badge>

          {onAddFloor && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setNewFloorInput('');
                setIsAddFloorOpen(true);
              }}
              className="h-8 gap-1.5 text-xs"
            >
              <Layers className="size-3.5" />
              Add Floor
            </Button>
          )}

          {onAddRoom && (
            <Button
              size="sm"
              onClick={() => openAddRoomDialog(floorFilter)}
              className="h-8 gap-1.5 text-xs"
            >
              <Plus className="size-3.5" />
              Add Room / Hall
            </Button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <Card className="py-3.5">
        <CardContent className="flex flex-wrap items-center gap-4 px-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
            <Filter className="size-4" />
            <span>Filters:</span>
          </div>

          {/* Floor Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-muted-foreground">
              Floor:
            </span>
            {floorFilters.map((floor) => {
              const active = floorFilter === floor.id;
              return (
                <Button
                  key={floor.id}
                  size="xs"
                  variant={active ? 'default' : 'secondary'}
                  onClick={() => {
                    setFloorFilter(floor.id);
                    const onThatFloor = rooms.filter(
                      (r) => r.floor === floor.id
                    );
                    if (
                      onThatFloor.length > 0 &&
                      onThatFloor.every((r) => r.type === 'Hall')
                    ) {
                      setTypeFilter('All');
                    } else if (floor.id !== 'All' && typeFilter === 'Hall') {
                      setTypeFilter('All');
                    }
                  }}
                  className="h-7 px-2.5 text-xs"
                >
                  {floor.label}
                </Button>
              );
            })}
          </div>

          <Separator
            orientation="vertical"
            className="hidden h-5 sm:block"
          />

          {/* Room Type Filter (always visible so user can switch back from Hall) */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-muted-foreground">
              Type:
            </span>
            {TYPE_FILTERS.map((type) => (
              <Button
                key={type}
                size="xs"
                variant={typeFilter === type ? 'default' : 'secondary'}
                onClick={() => {
                  setTypeFilter(type);
                  if (type !== 'Hall' && floorHasOnlyHalls) {
                    setFloorFilter('All');
                  }
                }}
                className="h-7 px-2.5 text-xs"
              >
                {type}
              </Button>
            ))}
          </div>

          {showRooms && (
            <>
              <Separator
                orientation="vertical"
                className="hidden h-5 sm:block"
              />

              {/* Status Filter Select */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  Status:
                </span>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger size="sm" className="h-8 w-44 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_FILTERS.map((st) => (
                      <SelectItem key={st} value={st} className="text-xs">
                        {st} ({statusCounts[st]})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Quick Booking Action Strip (Between Filters & Hall) */}
      {(onOpenRoomBooking || onOpenBulkBooking || onOpenHallBooking) && (
        <Card className="border-primary/20 bg-gradient-to-r from-primary/5 via-card to-card py-3 shadow-xs">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 px-4">
            <div className="flex items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <BedDouble className="size-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-foreground">
                  Quick Reservations &amp; Group Desk
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Book a single guest room, multi-room group stay, or celebration hall event directly.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onOpenRoomBooking && (
                <Button
                  size="sm"
                  onClick={onOpenRoomBooking}
                  className="h-8 gap-1.5 text-xs"
                >
                  <BedDouble className="size-3.5" />
                  Room Booking
                </Button>
              )}
              {onOpenBulkBooking && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={onOpenBulkBooking}
                  className="h-8 gap-1.5 border-primary/30 text-xs text-primary hover:bg-primary/5"
                >
                  <Layers className="size-3.5" />
                  Bulk Room Booking
                </Button>
              )}
              {onOpenHallBooking && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onOpenHallBooking()}
                  className="h-8 gap-1.5 text-xs"
                >
                  <PartyPopper className="size-3.5 text-primary" />
                  Hall Booking
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Banquet Hall Cards (4-Box Merged Full-Width Layout for EVERY Hall Room) */}
      {filteredHallRooms.map((hall) => {
        const eventsForHall = hallBookings
          .filter((ev) => ev.roomNumber === hall.number)
          .sort((a, b) => a.eventDate.localeCompare(b.eventDate));
        const displayedEvents =
          floorFilter === hall.floor || typeFilter === 'Hall'
            ? eventsForHall
            : eventsForHall.slice(0, 4);
        const todaysEvent = eventsForHall.find(
          (ev) => ev.eventDate === TODAY_ISO
        );

        return (
          <Card
            key={hall.id}
            className="gap-0 overflow-hidden border-primary/25 py-0"
          >
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4 border-b bg-primary/5 px-5 py-3.5">
              <div className="flex items-center gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                  <PartyPopper className="size-4" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle className="text-sm">
                      {hall.floor} —{' '}
                      {hall.number === '101'
                        ? 'Celebration Hall'
                        : hall.housekeepingNote || 'Banquet Hall'}
                    </CardTitle>
                    {todaysEvent ? (
                      <Badge
                        variant="outline"
                        className="rounded-full border-rose-200 bg-rose-50 text-[11px] text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-300"
                      >
                        Booked Today
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="rounded-full border-emerald-200 bg-emerald-50 text-[11px] text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300"
                      >
                        Available Today
                      </Badge>
                    )}
                  </div>
                  <CardDescription className="mt-0.5 text-xs">
                    Marriage &amp; Birthday • Max {BANQUET_HALL.capacity} Guests •{' '}
                    {formatINR(hall.pricePerNight)} / event
                  </CardDescription>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {onEditRoom && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onEditRoom(hall)}
                    className="gap-1.5"
                  >
                    <Pencil className="size-3.5" />
                    Edit Hall
                  </Button>
                )}
              </div>
            </CardHeader>

            {(floorFilter === hall.floor || typeFilter === 'Hall') && (
              <div className="flex flex-wrap items-center gap-1.5 border-b bg-muted/40 px-5 py-2.5">
                {BANQUET_HALL.amenities.map((amenity) => (
                  <Badge
                    key={amenity}
                    variant="outline"
                    className="rounded-md bg-background text-[11px] font-medium"
                  >
                    {amenity}
                  </Badge>
                ))}
              </div>
            )}

            <CardContent
              className={
                displayedEvents.length === 0
                  ? 'p-4'
                  : displayedEvents.length >= 4
                    ? 'grid grid-cols-1 gap-3 p-4 md:grid-cols-2 xl:grid-cols-4'
                    : 'grid grid-cols-1 gap-3 p-4 md:grid-cols-3'
              }
            >
              {displayedEvents.length === 0 ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed bg-muted/25 px-4 py-3 text-xs text-muted-foreground">
                  <span>
                    No events booked yet for {hall.floor} Celebration Hall.
                  </span>
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => onOpenHallBooking(hall.number)}
                  >
                    + Schedule Event
                  </Button>
                </div>
              ) : (
                displayedEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className={`flex flex-col justify-between rounded-xl border p-3.5 ${ev.eventDate === TODAY_ISO
                      ? 'border-primary/30 bg-primary/5'
                      : 'bg-muted/30'
                      }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <Badge
                          variant="outline"
                          className="rounded-md border-primary/30 bg-background text-[11px] text-primary"
                        >
                          {ev.eventType}
                        </Badge>
                        <span className="text-[11px] font-semibold text-muted-foreground">
                          {ev.eventDate === TODAY_ISO
                            ? 'Today'
                            : formatShortDate(ev.eventDate)}
                        </span>
                      </div>
                      <p className="mt-2 truncate text-sm font-bold">
                        {ev.eventName}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                        <Users className="size-3.5 shrink-0" />
                        <span>{ev.expectedGuests} Guests</span>
                        <span>•</span>
                        <span className="truncate">
                          {ev.timeSlot.split('(')[0].trim()}
                        </span>
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t pt-2.5 text-xs">
                      <span className="font-bold">{formatINR(ev.amount)}</span>
                      <PaymentStatusBadge status={ev.paymentStatus} />
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        );
      })}

      {/* Guest Rooms Grid (4-Column Layout) */}
      {showRooms && (
        <>
          {filteredRooms.length === 0 ? (
            <Card className="border-dashed py-12 text-center">
              <CardContent>
                <BedDouble className="mx-auto size-9 text-muted-foreground/50" />
                <p className="mt-2 text-sm font-semibold">
                  {floorFilter !== 'All'
                    ? `No rooms on ${floorFilter} yet`
                    : 'No rooms match the selected filters'}
                </p>
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  {onAddRoom && floorFilter !== 'All' && (
                    <Button
                      size="sm"
                      onClick={() => openAddRoomDialog(floorFilter)}
                      className="gap-1.5"
                    >
                      <Plus className="size-3.5" />
                      Add Room / Hall on {floorFilter}
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setFloorFilter('All');
                      setTypeFilter('All');
                      setStatusFilter('All');
                    }}
                  >
                    Reset All Filters
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredRooms.map((room) => {
                const styles =
                  STATUS_CARD_STYLES[room.status] ||
                  STATUS_CARD_STYLES.Available;
                const activeBooking = bookingByRoom[room.number];

                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => onSelectRoom(room)}
                    className={`group relative flex h-full flex-col overflow-hidden rounded-xl border bg-card p-4 text-left shadow-xs transition-all hover:shadow-md ${styles.card}`}
                  >
                    <div
                      className={`absolute inset-x-0 top-0 h-1 ${styles.accentBar}`}
                    />

                    {/* Section 1: Room Header */}
                    <div className="pt-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-bold tracking-tight">
                            {room.number}
                          </span>
                          <span className="text-[11px] font-medium text-muted-foreground">
                            {room.floor}
                          </span>
                        </div>

                        <Badge
                          variant="outline"
                          className={`rounded-full px-2.5 py-0.5 text-[11px] ${styles.badge}`}
                        >
                          {room.status === 'Cleaning/Maintenance'
                            ? 'Cleaning'
                            : room.status}
                        </Badge>
                      </div>

                      <div className="mt-2 flex h-6 items-center gap-1.5 overflow-hidden">
                        <Badge
                          variant={
                            room.type === 'Premium Deluxe'
                              ? 'outline'
                              : 'secondary'
                          }
                          className={`rounded-md text-[11px] whitespace-nowrap ${room.type === 'Premium Deluxe'
                            ? 'border-primary/30 bg-primary/10 text-primary'
                            : ''
                            }`}
                        >
                          {room.type}
                        </Badge>
                        {room.type === 'Premium Deluxe' && (
                          <Badge
                            variant="outline"
                            className="gap-1 truncate rounded-md border-sky-200 bg-sky-50 px-1.5 py-0.5 text-[10px] text-sky-700 dark:border-sky-500/30 dark:bg-sky-950/50 dark:text-sky-300"
                          >
                            <Maximize2 className="size-2.5 shrink-0" />
                            <span className="truncate">
                              Window • Extra Space
                            </span>
                          </Badge>
                        )}
                      </div>
                      {room.imageUrl && (
                        <div className="mt-2.5 overflow-hidden rounded-lg border bg-muted/30">
                          <img
                            src={room.imageUrl}
                            alt={`Room ${room.number}`}
                            className="h-24 w-full object-cover"
                          />
                        </div>
                      )}
                    </div>

                    {/* Section 2: Uniform Middle Content */}
                    <div className="mt-3 flex h-[64px] flex-col justify-center">
                      {room.status === 'Occupied' && activeBooking && (
                        <div className="flex h-full flex-col justify-between rounded-lg border border-rose-200/70 bg-background/80 px-3 py-2 dark:border-rose-500/20">
                          <div className="flex items-center gap-1.5 text-xs font-semibold">
                            <User className="size-3.5 shrink-0 text-rose-500" />
                            <span className="truncate">
                              {activeBooking.eventName || activeBooking.guestName}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                              <Calendar className="size-3 shrink-0" />
                              Out: {formatShortDate(activeBooking.checkOut)}
                            </span>
                            <ChannelBadge
                              channelKey={activeBooking.channel}
                              sourceLabel={activeBooking.sourceLabel}
                              compact
                            />
                          </div>
                        </div>
                      )}

                      {room.status === 'Reserved' && activeBooking && (
                        <div className="flex h-full flex-col justify-between rounded-lg border border-amber-200/70 bg-background/80 px-3 py-2 dark:border-amber-500/20">
                          <div className="flex items-center gap-1.5 text-xs font-semibold">
                            <Clock className="size-3.5 shrink-0 text-amber-500" />
                            <span className="truncate">
                              {activeBooking.guestName}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                              In: {formatShortDate(activeBooking.checkIn)}
                            </span>
                            <ChannelBadge
                              channelKey={activeBooking.channel}
                              sourceLabel={activeBooking.sourceLabel}
                              compact
                            />
                          </div>
                        </div>
                      )}

                      {room.status === 'Available' && (
                        <div className="flex h-full items-center gap-2 rounded-lg bg-emerald-50/60 px-3 py-2 text-xs text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300">
                          <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          <span className="line-clamp-2 text-[11px] font-medium leading-snug">
                            {room.housekeepingNote || 'Inspected & ready'}
                          </span>
                        </div>
                      )}

                      {room.status === 'Cleaning/Maintenance' && (
                        <div className="flex h-full items-center gap-2 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
                          <Wrench className="size-4 shrink-0" />
                          <span className="line-clamp-2 text-[11px] font-medium leading-snug">
                            {room.housekeepingNote ||
                              'Housekeeping in progress'}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Section 3: Amenities Strip */}
                    <div className="mt-3 flex min-h-[48px] flex-wrap content-start gap-1.5 border-t pt-2.5 text-[10px] font-medium text-muted-foreground">
                      {(Array.isArray(room.amenities) && room.amenities.length > 0
                        ? room.amenities
                        : DEFAULT_ROOM_AMENITIES
                      ).map((amenity) => (
                        <span
                          key={amenity}
                          className="inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5"
                        >
                          <AmenityIcon name={amenity} className="size-2.5" />
                          {amenity}
                        </span>
                      ))}
                    </div>

                    {/* Section 4: Price & Details Footer */}
                    <div className="mt-auto flex items-center justify-between border-t pt-2.5">
                      <div>
                        <span className="text-sm font-bold">
                          {formatINR(room.pricePerNight)}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {' '}
                          / night
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {onEditRoom && (
                          <span
                            role="button"
                            tabIndex={0}
                            onClick={(e) => {
                              e.stopPropagation();
                              onEditRoom(room);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                e.stopPropagation();
                                onEditRoom(room);
                              }
                            }}
                            className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground hover:border-primary/40 hover:text-primary"
                          >
                            <Pencil className="size-2.5" />
                            Edit
                          </span>
                        )}
                        {onDeleteRoom && (
                          <span
                            role="button"
                            tabIndex={0}
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteRoom(room.number);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                e.stopPropagation();
                                onDeleteRoom(room.number);
                              }
                            }}
                            className="inline-flex items-center gap-1 rounded border border-rose-200 px-1.5 py-0.5 text-[10px] font-medium text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400"
                            title="Delete Room"
                          >
                            <Trash2 className="size-2.5" />
                            Del
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary opacity-85 group-hover:opacity-100">
                          <Sparkles className="size-3" />
                          Details
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Add Floor Modal */}
      <Dialog open={isAddFloorOpen} onOpenChange={setIsAddFloorOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Layers className="size-4 text-primary" />
              Add New Floor
            </DialogTitle>
            <DialogDescription className="text-xs">
              Create a new floor tab (6th Floor, Ground Floor, Rooftop) to add rooms or a Banquet Hall.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddFloorSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="new-floor-name" className="text-xs">
                Floor Name *
              </Label>
              <Input
                id="new-floor-name"
                required
                value={newFloorInput}
                onChange={(e) => setNewFloorInput(e.target.value)}
                placeholder="Enter floor name (6th Floor, Ground Floor)"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddFloorOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Add Floor</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Room / Banquet Hall Modal */}
      <Dialog open={isAddRoomOpen} onOpenChange={setIsAddRoomOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <BedDouble className="size-4 text-primary" />
              Add Room or Banquet Hall
            </DialogTitle>
            <DialogDescription className="text-xs">
              Guest rooms appear in the 4-column grid; selecting &quot;Hall&quot; creates a 4-box merged Banquet Hall card.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddRoomSubmit} className="space-y-4">
            {addRoomError && (
              <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {addRoomError}
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Select Floor *</Label>
                <button
                  type="button"
                  onClick={() =>
                    setRoomFloorMode((m) =>
                      m === 'existing' ? 'new' : 'existing'
                    )
                  }
                  className="text-[11px] font-semibold text-primary hover:underline"
                >
                  {roomFloorMode === 'existing'
                    ? '+ Create New Floor'
                    : 'Choose Existing Floor'}
                </button>
              </div>
              {roomFloorMode === 'existing' ? (
                <Select value={roomFloor} onValueChange={setRoomFloor}>
                  <SelectTrigger className="w-full text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {availableFloorNames.map((fl) => (
                      <SelectItem key={fl} value={fl} className="text-xs">
                        {fl}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  required
                  value={customFloorName}
                  onChange={(e) => setCustomFloorName(e.target.value)}
                  placeholder="Enter floor name (6th Floor, Rooftop)"
                />
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="add-room-number" className="text-xs">
                  Room / Hall Number *
                </Label>
                <Input
                  id="add-room-number"
                  required
                  value={roomNumberInput}
                  onChange={(e) => setRoomNumberInput(e.target.value)}
                  placeholder={roomTypeInput === 'Hall' ? 'Enter hall number (601)' : 'Enter room number (205)'}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Room Type *</Label>
                <Select
                  value={roomTypeInput}
                  onValueChange={handleRoomTypeSelect}
                >
                  <SelectTrigger className="w-full text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Deluxe" className="text-xs">
                      Deluxe
                    </SelectItem>
                    <SelectItem value="Premium Deluxe" className="text-xs">
                      Premium Deluxe
                    </SelectItem>
                    <SelectItem value="Hall" className="text-xs">
                      Hall (4-Box Merged Card)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {roomTypeInput === 'Hall' && (
              <div className="rounded-lg border border-primary/25 bg-primary/5 px-3 py-2 text-[11px] text-primary">
                Banquet Hall cards automatically span full 4-box width across the floor (same layout as Room 101 • 1st Floor Hall).
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="add-room-price" className="text-xs">
                  {roomTypeInput === 'Hall'
                    ? 'Event Package Rate (₹) *'
                    : 'Nightly Tariff (₹) *'}
                </Label>
                <Input
                  id="add-room-price"
                  type="number"
                  min={500}
                  step={100}
                  required
                  value={roomPriceInput}
                  onChange={(e) => setRoomPriceInput(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Initial Status</Label>
                <Select
                  value={roomStatusInput}
                  onValueChange={setRoomStatusInput}
                >
                  <SelectTrigger className="w-full text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Available" className="text-xs">
                      Available
                    </SelectItem>
                    <SelectItem value="Cleaning/Maintenance" className="text-xs">
                      Cleaning/Maintenance
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {roomTypeInput !== 'Hall' && (
              <RoomAmenitiesBox
                value={roomAmenitiesInput}
                availableAmenities={availableAmenities}
                onChange={setRoomAmenitiesInput}
              />
            )}

            <RoomImageInput value={roomImageInput} onChange={setRoomImageInput} />

            <div className="space-y-1.5">
              <Label htmlFor="add-room-note" className="text-xs">
                {roomTypeInput === 'Hall'
                  ? 'Hall Name / Description'
                  : 'Housekeeping Note (Optional)'}
              </Label>
              <Input
                id="add-room-note"
                value={roomNoteInput}
                onChange={(e) => setRoomNoteInput(e.target.value)}
                placeholder={
                  roomTypeInput === 'Hall'
                    ? 'Enter hall name or description'
                    : 'Enter housekeeping note'
                }
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddRoomOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">
                {roomTypeInput === 'Hall' ? 'Save Banquet Hall' : 'Save Room'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
