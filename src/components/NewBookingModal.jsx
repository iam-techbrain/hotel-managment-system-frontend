import React, { useState, useEffect, useMemo } from 'react';
import {
  UserPlus,
  BedDouble,
  Calendar,
  Phone,
  IndianRupee,
  CheckCircle2,
  AlertCircle,
  PartyPopper,
  Users,
  IdCard,
  Plus,
  Minus,
  X,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import PaymentModeFields from '@/components/PaymentModeFields';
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
  addDaysIso,
  formatINR,
  calculateNights,
} from '@/data/mockHotelData';

const BOOKING_SOURCES = [
  'Walk-in',
  'Phone Call',
  'Corporate',
  'MakeMyTrip',
  'Agoda',
  'Goibibo',
  'Booking.com',
];
const HALL_SOURCES = [
  'Walk-in',
  'Phone Call',
  'Corporate',
  'Wedding Planner / Referral',
];
const ID_PROOF_TYPES = [
  'Aadhaar Card',
  'Voter ID',
  'Passport',
  'Driving License',
  'PAN Card',
];
const TIME_SLOTS = [
  'Morning (9:00 AM – 2:00 PM)',
  'Afternoon (12:00 PM – 4:30 PM)',
  'Evening (6:00 PM – 11:30 PM)',
  'Full Day (9:00 AM – 11:30 PM)',
  'Custom Time (Start – End)',
];
const CUSTOM_SLOT_VALUE = 'Custom Time (Start – End)';

function formatTime12h(hhmm) {
  if (!hhmm || !hhmm.includes(':')) return hhmm || '';
  const [hStr, mStr] = hhmm.split(':');
  const h24 = parseInt(hStr, 10);
  if (Number.isNaN(h24)) return hhmm;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${mStr} ${period}`;
}

function extractSlotTimes(slotStr) {
  const inside = slotStr.split('(')[1]?.replace(')', '') || '';
  const parts = inside.split('–').map((s) => s.trim());
  return {
    start: parts[0] || '06:00 PM',
    end: parts[1] || '11:30 PM',
  };
}
const CHECK_TIMES = [
  '06:00 AM',
  '07:00 AM',
  '08:00 AM',
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '01:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
  '05:00 PM',
  '06:00 PM',
  '07:00 PM',
  '08:00 PM',
  '09:00 PM',
  '10:00 PM',
  '11:00 PM',
  '12:00 AM',
  '01:00 AM',
  '02:00 AM',
  '03:00 AM',
  '04:00 AM',
  '05:00 AM',
];

const createEmptyGuest = () => ({
  name: '',
  phone: '',
  idType: 'Aadhaar Card',
  idNumber: '',
});

export default function NewBookingModal({
  isOpen,
  onClose,
  availableRooms,
  hallRooms = [],
  preselectedRoomNumber,
  initialMode = 'room',
  channels = [],
  onCreateBooking,
  onCreateHallBooking,
}) {
  const bookingSources = useMemo(() => {
    const base = ['Walk-in', 'Phone Call', 'Corporate'];
    const dynamic = channels
      .filter((c) => c.active !== false && c.id !== 'DIRECT')
      .map((c) => c.label);
    const merged = dynamic.length > 0 ? [...base, ...dynamic] : BOOKING_SOURCES;
    return Array.from(new Set(merged));
  }, [channels]);
  const [bookingMode, setBookingMode] = useState('room');

  // Room booking state
  const [roomNumber, setRoomNumber] = useState('');
  const [checkIn, setCheckIn] = useState(TODAY_ISO);
  const [checkOut, setCheckOut] = useState(() => addDaysIso(TODAY_ISO, 1));
  const [checkInTime, setCheckInTime] = useState('12:00 PM');
  const [checkOutTime, setCheckOutTime] = useState('11:00 AM');
  const [sourceLabel, setSourceLabel] = useState('Walk-in');
  const [bookingStatus, setBookingStatus] = useState('Checked-In');
  const [paymentStatus, setPaymentStatus] = useState('Paid');
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [transactionId, setTransactionId] = useState('');
  const [guests, setGuests] = useState([createEmptyGuest()]);
  const [concession, setConcession] = useState('');
  const [notes, setNotes] = useState('');

  // Banquet Hall (Marriage / Birthday) booking state — 2 hosts details
  const [hallRoomNumber, setHallRoomNumber] = useState('101');
  const [eventName, setEventName] = useState('');
  const [eventType, setEventType] = useState(BANQUET_HALL.eventTypes[0]);
  const [hallSourceLabel, setHallSourceLabel] = useState('Walk-in');
  const [hallHosts, setHallHosts] = useState([
    createEmptyGuest(),
    createEmptyGuest(),
  ]);
  const [eventDate, setEventDate] = useState(TODAY_ISO);
  const [hasHallEndDate, setHasHallEndDate] = useState(false);
  const [eventEndDate, setEventEndDate] = useState(TODAY_ISO);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[2]);
  const [hallStartTime, setHallStartTime] = useState('18:00');
  const [hallEndTime, setHallEndTime] = useState('23:30');
  const [expectedGuests, setExpectedGuests] = useState(150);
  const [hallAmount, setHallAmount] = useState(BANQUET_HALL.baseRatePerEvent);
  const [hallConcession, setHallConcession] = useState('');
  const [hallPaymentStatus, setHallPaymentStatus] = useState('Paid');
  const [hallPaymentMode, setHallPaymentMode] = useState('Cash');
  const [hallTransactionId, setHallTransactionId] = useState('');
  const [hallNotes, setHallNotes] = useState('');

  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setBookingMode(initialMode === 'hall' ? 'hall' : 'room');
      const initialRoom =
        preselectedRoomNumber &&
        availableRooms.some((r) => r.number === preselectedRoomNumber)
          ? preselectedRoomNumber
          : availableRooms[0]?.number || '';
      setRoomNumber(initialRoom);
      const initialHall =
        preselectedRoomNumber &&
        hallRooms.some((h) => h.number === preselectedRoomNumber)
          ? hallRooms.find((h) => h.number === preselectedRoomNumber)
          : hallRooms[0];
      setHallRoomNumber(initialHall?.number || '101');
      setCheckIn(TODAY_ISO);
      setCheckOut(addDaysIso(TODAY_ISO, 1));
      setCheckInTime('12:00 PM');
      setCheckOutTime('11:00 AM');
      setSourceLabel('Walk-in');
      setBookingStatus('Checked-In');
      setPaymentStatus('Paid');
      setPaymentMode('Cash');
      setTransactionId('');
      setGuests([createEmptyGuest()]);
      setConcession('');
      setNotes('');

      setEventName('');
      setEventType(BANQUET_HALL.eventTypes[0]);
      setHallSourceLabel('Walk-in');
      setHallHosts([createEmptyGuest(), createEmptyGuest()]);
      setEventDate(TODAY_ISO);
      setHasHallEndDate(false);
      setEventEndDate(TODAY_ISO);
      setTimeSlot(TIME_SLOTS[2]);
      setHallStartTime('18:00');
      setHallEndTime('23:30');
      setExpectedGuests(150);
      setHallAmount(
        initialHall?.pricePerNight || BANQUET_HALL.baseRatePerEvent
      );
      setHallConcession('');
      setHallPaymentStatus('Paid');
      setHallPaymentMode('Cash');
      setHallTransactionId('');
      setHallNotes('');

      setError('');
    }
  }, [isOpen, preselectedRoomNumber, availableRooms, initialMode]);

  const updateHallHost = (index, field, value) => {
    setHallHosts((prev) =>
      prev.map((h, i) => (i === index ? { ...h, [field]: value } : h))
    );
  };

  const guestsCount = guests.length;

  const handleGuestsCountChange = (rawVal) => {
    const parsed = parseInt(rawVal, 10);
    const count = Number.isNaN(parsed) ? 1 : Math.min(4, Math.max(1, parsed));
    setGuests((prev) => {
      if (prev.length === count) return prev;
      if (prev.length < count) {
        return [
          ...prev,
          ...Array.from({ length: count - prev.length }, createEmptyGuest),
        ];
      }
      return prev.slice(0, count);
    });
  };

  const updateGuest = (index, field, value) => {
    setGuests((prev) =>
      prev.map((g, i) => (i === index ? { ...g, [field]: value } : g))
    );
  };

  const removeGuest = (index) => {
    if (index === 0) return;
    setGuests((prev) => prev.filter((_, i) => i !== index));
  };

  const selectedRoom = useMemo(
    () => availableRooms.find((r) => r.number === roomNumber) || null,
    [availableRooms, roomNumber]
  );

  const nights = useMemo(
    () => calculateNights(checkIn, checkOut),
    [checkIn, checkOut]
  );

  const baseRoomTotal = useMemo(() => {
    if (!selectedRoom) return 0;
    return selectedRoom.pricePerNight * nights;
  }, [selectedRoom, nights]);

  const appliedConcession = useMemo(() => {
    const raw = Math.max(0, Number(concession) || 0);
    return Math.min(baseRoomTotal, raw);
  }, [concession, baseRoomTotal]);

  const estimatedTotal = useMemo(
    () => Math.max(0, baseRoomTotal - appliedConcession),
    [baseRoomTotal, appliedConcession]
  );

  const baseHallAmount = Math.max(0, Number(hallAmount) || 0);
  const appliedHallConcession = Math.min(
    baseHallAmount,
    Math.max(0, Number(hallConcession) || 0)
  );
  const finalHallTotal = Math.max(0, baseHallAmount - appliedHallConcession);

  const handleRoomSubmit = (e) => {
    e.preventDefault();
    if (!selectedRoom) {
      setError('Please select an available room.');
      return;
    }
    if (checkOut <= checkIn) {
      setError('Check-out date must be after the check-in date.');
      return;
    }
    if ((Number(concession) || 0) > baseRoomTotal) {
      setError('Concession cannot exceed the room total amount.');
      return;
    }

    for (let i = 0; i < guests.length; i += 1) {
      const g = guests[i];
      if (!g.name.trim()) {
        setError(`Please enter Guest ${i + 1} full name.`);
        return;
      }
      if (i === 0 && !g.phone.trim()) {
        setError('Please enter a contact phone number for Guest 1.');
        return;
      }
      if (!g.idNumber.trim()) {
        setError(`Please enter ${g.idType} number for Guest ${i + 1}.`);
        return;
      }
    }

    const primaryGuest = guests[0];
    const guestDetails = guests.map((g) => ({
      name: g.name.trim(),
      phone: g.phone.trim(),
      idType: g.idType,
      idNumber: g.idNumber.trim(),
    }));

    onCreateBooking({
      roomNumber: selectedRoom.number,
      roomType: selectedRoom.type,
      guestName: primaryGuest.name.trim(),
      phone: primaryGuest.phone.trim(),
      checkIn,
      checkOut,
      checkInTime,
      checkOutTime,
      nights,
      guestsCount: guests.length,
      guestDetails,
      baseAmount: baseRoomTotal,
      concession: appliedConcession,
      amount: estimatedTotal,
      status: bookingStatus,
      paymentStatus,
      paymentMode,
      transactionId: transactionId.trim(),
      sourceLabel,
      notes: notes.trim(),
    });
    onClose();
  };

  const handleHallSubmit = (e) => {
    e.preventDefault();
    if (!eventName.trim()) {
      setError('Please enter an event title (Wedding Sangeet, Birthday Party).');
      return;
    }

    for (let i = 0; i < hallHosts.length; i += 1) {
      const h = hallHosts[i];
      if (!h.name.trim()) {
        setError(`Please enter Person ${i + 1} full name.`);
        return;
      }
      if (!h.phone.trim()) {
        setError(`Please enter contact phone number for Person ${i + 1}.`);
        return;
      }
      if (!h.idNumber.trim()) {
        setError(`Please enter ${h.idType} number for Person ${i + 1}.`);
        return;
      }
    }

    if ((Number(hallConcession) || 0) > baseHallAmount) {
      setError('Concession cannot exceed the hall package amount.');
      return;
    }

    const effectiveEndDate =
      hasHallEndDate && eventEndDate >= eventDate ? eventEndDate : eventDate;
    if (hasHallEndDate && eventEndDate < eventDate) {
      setError('Hall end date cannot be before start date.');
      return;
    }

    const isCustomTime = timeSlot === CUSTOM_SLOT_VALUE;
    const formattedStart = formatTime12h(hallStartTime);
    const formattedEnd = formatTime12h(hallEndTime);
    const resolvedTimeSlot = isCustomTime
      ? `Custom (${formattedStart} – ${formattedEnd})`
      : timeSlot;
    const slotTimes = isCustomTime
      ? { start: formattedStart, end: formattedEnd }
      : extractSlotTimes(timeSlot);

    const hostDetails = hallHosts.map((h) => ({
      name: h.name.trim(),
      phone: h.phone.trim(),
      idType: h.idType,
      idNumber: h.idNumber.trim(),
    }));

    onCreateHallBooking({
      roomNumber: hallRoomNumber || '101',
      eventName: eventName.trim(),
      eventType,
      organizerName: hostDetails[0].name,
      phone: hostDetails[0].phone,
      sourceLabel: hallSourceLabel,
      hostDetails,
      eventDate,
      eventEndDate: effectiveEndDate,
      checkInTime: slotTimes.start,
      checkOutTime: slotTimes.end,
      timeSlot: resolvedTimeSlot,
      expectedGuests: Number(expectedGuests) || 100,
      baseAmount: baseHallAmount || BANQUET_HALL.baseRatePerEvent,
      concession: appliedHallConcession,
      amount: finalHallTotal || BANQUET_HALL.baseRatePerEvent,
      paymentStatus: hallPaymentStatus,
      paymentMode: hallPaymentMode,
      transactionId: hallTransactionId.trim(),
      notes: hallNotes.trim(),
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto p-0 sm:max-w-lg">
        <DialogHeader className="border-b bg-muted/30 px-6 py-4 pr-12">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              {bookingMode === 'hall' ? (
                <PartyPopper className="size-5" />
              ) : (
                <UserPlus className="size-5" />
              )}
            </div>
            <div className="text-left">
              <DialogTitle className="text-base">
                {bookingMode === 'hall'
                  ? 'Book Marriage / Birthday Hall'
                  : 'New Walk-in / Direct Booking'}
              </DialogTitle>
              <DialogDescription className="text-xs">
                {bookingMode === 'hall'
                  ? `${BANQUET_HALL.name} • Max ${BANQUET_HALL.capacity} Guests`
                  : 'Assigns room immediately & syncs inventory across OTAs'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Mode Switcher Tabs */}
        <div className="border-b px-6 py-2.5">
          <Tabs
            value={bookingMode}
            onValueChange={(val) => {
              setBookingMode(val);
              setError('');
            }}
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="room" className="gap-1.5 text-xs">
                <BedDouble className="size-3.5" />
                Guest Room ({availableRooms.length} Free)
              </TabsTrigger>
              <TabsTrigger value="hall" className="gap-1.5 text-xs">
                <PartyPopper className="size-3.5" />
                Marriage / Birthday Hall
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {bookingMode === 'room' ? (
          <form onSubmit={handleRoomSubmit} className="space-y-4 px-6 py-5">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="size-4" />
                <AlertDescription className="text-xs">{error}</AlertDescription>
              </Alert>
            )}

            {hallRooms.length > 1 && (
              <div className="space-y-1.5">
                <Label htmlFor="select-hall-room" className="text-xs">
                  Select Banquet Hall
                </Label>
                <Select
                  value={hallRoomNumber}
                  onValueChange={(val) => {
                    setHallRoomNumber(val);
                    const found = hallRooms.find((h) => h.number === val);
                    if (found?.pricePerNight) {
                      setHallAmount(found.pricePerNight);
                    }
                  }}
                >
                  <SelectTrigger id="select-hall-room" className="w-full text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {hallRooms.map((h) => (
                      <SelectItem key={h.number} value={h.number} className="text-xs">
                        Room {h.number} ({h.floor}) — {formatINR(h.pricePerNight)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {availableRooms.length === 0 ? (
              <Alert className="border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-300">
                <AlertCircle className="size-4" />
                <AlertDescription className="text-xs">
                  All 16 rooms are currently occupied, reserved, or under
                  cleaning. Mark a room as Available in the Live Room Grid to
                  accept new walk-ins.
                </AlertDescription>
              </Alert>
            ) : (
              <>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="booking-room"
                    className="flex items-center gap-1.5 text-xs"
                  >
                    <BedDouble className="size-3.5 text-primary" />
                    <span>
                      Select Available Room ({availableRooms.length} ready)
                    </span>
                  </Label>
                  <Select value={roomNumber} onValueChange={setRoomNumber}>
                    <SelectTrigger id="booking-room" className="w-full">
                      <SelectValue placeholder="Choose a room" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableRooms.map((room) => (
                        <SelectItem key={room.id} value={room.number}>
                          Room {room.number} — {room.type} ({room.floor}) •{' '}
                          {formatINR(room.pricePerNight)}/night
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="checkin-date"
                      className="flex items-center gap-1 text-xs"
                    >
                      <Calendar className="size-3 text-muted-foreground" />
                      <span>Check-in Date</span>
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        id="checkin-date"
                        type="date"
                        value={checkIn}
                        onChange={(e) => setCheckIn(e.target.value)}
                      />
                      <Select value={checkInTime} onValueChange={setCheckInTime}>
                        <SelectTrigger className="w-28 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {CHECK_TIMES.map((t) => (
                            <SelectItem key={t} value={t} className="text-xs">
                              {t}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="checkout-date"
                      className="flex items-center gap-1 text-xs"
                    >
                      <Calendar className="size-3 text-muted-foreground" />
                      <span>Check-out Date</span>
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        id="checkout-date"
                        type="date"
                        value={checkOut}
                        min={checkIn}
                        onChange={(e) => setCheckOut(e.target.value)}
                      />
                      <Select
                        value={checkOutTime}
                        onValueChange={setCheckOutTime}
                      >
                        <SelectTrigger className="w-28 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {CHECK_TIMES.map((t) => (
                            <SelectItem key={t} value={t} className="text-xs">
                              {t}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="booking-source" className="text-xs">
                      Booking Source
                    </Label>
                    <Select value={sourceLabel} onValueChange={setSourceLabel}>
                      <SelectTrigger
                        id="booking-source"
                        className="w-full text-xs"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {bookingSources.map((src) => (
                          <SelectItem key={src} value={src} className="text-xs">
                            {src}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="booking-status" className="text-xs">
                      Check-in Status
                    </Label>
                    <Select
                      value={bookingStatus}
                      onValueChange={setBookingStatus}
                    >
                      <SelectTrigger
                        id="booking-status"
                        className="w-full text-xs"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Checked-In" className="text-xs">
                          Checked-In (Arrived Now)
                        </SelectItem>
                        <SelectItem value="Confirmed" className="text-xs">
                          Confirmed (Upcoming Arrival)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="payment-status" className="text-xs">
                      Payment Status
                    </Label>
                    <Select
                      value={paymentStatus}
                      onValueChange={setPaymentStatus}
                    >
                      <SelectTrigger
                        id="payment-status"
                        className="w-full text-xs"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Paid" className="text-xs">
                          Paid (Online / Cash)
                        </SelectItem>
                        <SelectItem value="Pay at Hotel" className="text-xs">
                          Pay at Hotel
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {paymentStatus === 'Paid' && (
                    <div className="sm:col-span-2">
                      <PaymentModeFields
                        paymentMode={paymentMode}
                        transactionId={transactionId}
                        onChangeMode={setPaymentMode}
                        onChangeTransactionId={setTransactionId}
                        compact
                        idPrefix="room-pay"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <Label htmlFor="guests-count-stepper" className="text-xs">
                      Guests (Max 4)
                    </Label>
                    <div
                      id="guests-count-stepper"
                      className="flex h-9 items-center justify-between rounded-md border border-input bg-background px-1 shadow-xs"
                    >
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => handleGuestsCountChange(guestsCount - 1)}
                        disabled={guestsCount <= 1}
                        aria-label="Remove guest"
                        title="Remove guest"
                      >
                        <Minus className="size-3.5" />
                      </Button>
                      <span className="min-w-6 text-center text-sm font-semibold tabular-nums">
                        {guestsCount}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => handleGuestsCountChange(guestsCount + 1)}
                        disabled={guestsCount >= 4}
                        aria-label="Add guest"
                        title="Add guest (Max 4)"
                      >
                        <Plus className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Guest ID Proofs Section (1 row per guest) */}
                <div className="space-y-3 rounded-xl border bg-muted/30 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-semibold">
                      <IdCard className="size-3.5 text-primary" />
                      <span>Guest ID Proof Details</span>
                    </span>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-[11px]">
                        {guestsCount} / 4 {guestsCount === 1 ? 'Guest' : 'Guests'}
                      </Badge>
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => handleGuestsCountChange(guestsCount + 1)}
                        disabled={guestsCount >= 4}
                        className="h-6 gap-1 text-[11px]"
                      >
                        <Plus className="size-3" />
                        Add Guest
                      </Button>
                    </div>
                  </div>

                  {/* Guest Cards (Name + Phone + ID Proof per Guest) */}
                  {guests.map((guest, idx) => {
                    const guestNum = idx + 1;
                    const isPrimary = idx === 0;
                    return (
                      <div
                        key={guestNum}
                        className="space-y-2.5 rounded-lg border bg-background p-3"
                      >
                        <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
                          <span>
                            {isPrimary
                              ? 'Guest 1 (Primary)'
                              : `Guest ${guestNum} Details`}
                          </span>
                          {!isPrimary && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              onClick={() => removeGuest(idx)}
                              className="h-5 w-5 text-muted-foreground hover:text-destructive"
                              aria-label={`Remove Guest ${guestNum}`}
                              title={`Remove Guest ${guestNum}`}
                            >
                              <X className="size-3" />
                            </Button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          <div className="space-y-1">
                            <Label
                              htmlFor={`guest-${guestNum}-name`}
                              className="text-[11px]"
                            >
                              Guest Full Name *
                            </Label>
                            <Input
                              id={`guest-${guestNum}-name`}
                              type="text"
                              required
                              value={guest.name}
                              onChange={(e) =>
                                updateGuest(idx, 'name', e.target.value)
                              }
                              placeholder="Enter guest name"
                              className="h-8 text-xs"
                            />
                          </div>

                          <div className="space-y-1">
                            <Label
                              htmlFor={`guest-${guestNum}-phone`}
                              className="flex items-center gap-1 text-[11px]"
                            >
                              <Phone className="size-2.5 text-muted-foreground" />
                              <span>
                                Phone Number {isPrimary ? '*' : '(Optional)'}
                              </span>
                            </Label>
                            <Input
                              id={`guest-${guestNum}-phone`}
                              type="tel"
                              required={isPrimary}
                              value={guest.phone}
                              onChange={(e) =>
                                updateGuest(idx, 'phone', e.target.value)
                              }
                              placeholder="Enter phone number"
                              className="h-8 text-xs"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          <div className="space-y-1">
                            <Label
                              htmlFor={`guest-${guestNum}-id-type`}
                              className="text-[11px]"
                            >
                              ID Proof Type *
                            </Label>
                            <Select
                              value={guest.idType}
                              onValueChange={(val) =>
                                updateGuest(idx, 'idType', val)
                              }
                            >
                              <SelectTrigger
                                id={`guest-${guestNum}-id-type`}
                                className="h-8 w-full text-xs"
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {ID_PROOF_TYPES.map((type) => (
                                  <SelectItem
                                    key={type}
                                    value={type}
                                    className="text-xs"
                                  >
                                    {type}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-1">
                            <Label
                              htmlFor={`guest-${guestNum}-id-num`}
                              className="text-[11px]"
                            >
                              ID Number *
                            </Label>
                            <Input
                              id={`guest-${guestNum}-id-num`}
                              type="text"
                              required
                              value={guest.idNumber}
                              onChange={(e) =>
                                updateGuest(idx, 'idNumber', e.target.value)
                              }
                              placeholder="Enter ID number"
                              className="h-8 text-xs"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="booking-concession" className="text-xs">
                      Concession / Discount (₹)
                    </Label>
                    <Input
                      id="booking-concession"
                      type="number"
                      min={0}
                      max={baseRoomTotal || undefined}
                      step={50}
                      value={concession}
                      onChange={(e) => setConcession(e.target.value)}
                      placeholder="Enter concession amount"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="booking-notes" className="text-xs">
                      Front Desk Notes (Optional)
                    </Label>
                    <Input
                      id="booking-notes"
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Enter notes"
                    />
                  </div>
                </div>

                {selectedRoom && (
                  <div className="flex items-center justify-between rounded-xl border border-primary/20 bg-primary/5 px-4 py-3">
                    <div className="space-y-0.5 text-xs text-foreground">
                      <div className="flex items-center gap-2">
                        <IndianRupee className="size-4 text-primary" />
                        <span>
                          {nights} {nights === 1 ? 'Night' : 'Nights'} ×{' '}
                          {formatINR(selectedRoom.pricePerNight)} ={' '}
                          <strong className="font-semibold">
                            {formatINR(baseRoomTotal)}
                          </strong>
                        </span>
                      </div>
                      {appliedConcession > 0 && (
                        <p className="pl-6 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                          Concession Applied: -{formatINR(appliedConcession)}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <span className="block text-[11px] font-medium text-primary">
                        {appliedConcession > 0
                          ? 'Final Total'
                          : 'Estimated Total'}
                      </span>
                      <div className="flex items-baseline justify-end gap-1.5">
                        {appliedConcession > 0 && (
                          <span className="text-xs text-muted-foreground line-through">
                            {formatINR(baseRoomTotal)}
                          </span>
                        )}
                        <span className="text-base font-bold">
                          {formatINR(estimatedTotal)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            <DialogFooter className="border-t pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={availableRooms.length === 0}
                className="gap-1.5"
              >
                <CheckCircle2 className="size-4" />
                Confirm &amp; Check In Room
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <form onSubmit={handleHallSubmit} className="space-y-4 px-6 py-5">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="size-4" />
                <AlertDescription className="text-xs">{error}</AlertDescription>
              </Alert>
            )}

            {hallRooms.length > 1 && (
              <div className="space-y-1.5">
                <Label htmlFor="select-hall-room" className="text-xs">
                  Select Banquet Hall
                </Label>
                <Select
                  value={hallRoomNumber}
                  onValueChange={(val) => {
                    setHallRoomNumber(val);
                    const found = hallRooms.find((h) => h.number === val);
                    if (found?.pricePerNight) {
                      setHallAmount(found.pricePerNight);
                    }
                  }}
                >
                  <SelectTrigger id="select-hall-room" className="w-full text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {hallRooms.map((h) => (
                      <SelectItem key={h.number} value={h.number} className="text-xs">
                        Room {h.number} ({h.floor}) — {formatINR(h.pricePerNight)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="event-type" className="text-xs">
                  Occasion / Event Type
                </Label>
                <Select value={eventType} onValueChange={setEventType}>
                  <SelectTrigger id="event-type" className="w-full text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BANQUET_HALL.eventTypes.map((t) => (
                      <SelectItem key={t} value={t} className="text-xs">
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="event-name" className="text-xs">
                  Event Title *
                </Label>
                <Input
                  id="event-name"
                  type="text"
                  required
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  placeholder="Enter event title"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="space-y-2 rounded-lg border bg-muted/20 p-3">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <Label
                    htmlFor="event-date"
                    className="flex items-center gap-1 text-xs"
                  >
                    <Calendar className="size-3 text-muted-foreground" />
                    <span>{hasHallEndDate ? 'Start Date' : 'Event Date'}</span>
                  </Label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEventDate(TODAY_ISO);
                        if (eventEndDate < TODAY_ISO) {
                          setEventEndDate(TODAY_ISO);
                        }
                      }}
                      className="text-[11px] font-semibold text-primary hover:underline"
                    >
                      {eventDate === TODAY_ISO ? 'Today' : 'Set Today'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!hasHallEndDate) {
                          setHasHallEndDate(true);
                          if (eventEndDate < eventDate) {
                            setEventEndDate(eventDate);
                          }
                        } else {
                          setHasHallEndDate(false);
                          setEventEndDate(eventDate);
                        }
                      }}
                      className="rounded border border-primary/30 bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary hover:bg-primary/20"
                    >
                      {hasHallEndDate ? 'Single Day ×' : '+ End Date'}
                    </button>
                  </div>
                </div>
                <Input
                  id="event-date"
                  type="date"
                  value={eventDate}
                  onChange={(e) => {
                    const nextStart = e.target.value;
                    setEventDate(nextStart);
                    if (eventEndDate < nextStart) {
                      setEventEndDate(nextStart);
                    }
                  }}
                />
                {hasHallEndDate && (
                  <div className="space-y-1 pt-1">
                    <Label
                      htmlFor="event-end-date"
                      className="text-[11px] text-muted-foreground"
                    >
                      End Date
                    </Label>
                    <Input
                      id="event-end-date"
                      type="date"
                      value={eventEndDate}
                      min={eventDate}
                      onChange={(e) => setEventEndDate(e.target.value)}
                    />
                  </div>
                )}
              </div>

              <div className="min-w-0 space-y-2 rounded-lg border bg-muted/20 p-3">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="time-slot" className="truncate text-xs">
                    Hall Time Slot
                  </Label>
                  <button
                    type="button"
                    onClick={() =>
                      setTimeSlot((prev) =>
                        prev === CUSTOM_SLOT_VALUE
                          ? TIME_SLOTS[2]
                          : CUSTOM_SLOT_VALUE
                      )
                    }
                    className="shrink-0 whitespace-nowrap rounded border border-primary/30 bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary hover:bg-primary/20"
                  >
                    {timeSlot === CUSTOM_SLOT_VALUE
                      ? 'Use Preset ×'
                      : '+ Custom Time'}
                  </button>
                </div>
                <Select value={timeSlot} onValueChange={setTimeSlot}>
                  <SelectTrigger id="time-slot" className="w-full bg-background text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TIME_SLOTS.map((slot) => (
                      <SelectItem key={slot} value={slot} className="text-xs">
                        {slot}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {timeSlot === CUSTOM_SLOT_VALUE && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="space-y-1">
                      <Label
                        htmlFor="hall-start-time"
                        className="text-[11px] text-muted-foreground"
                      >
                        Start Time
                      </Label>
                      <Input
                        id="hall-start-time"
                        type="time"
                        value={hallStartTime}
                        onChange={(e) => setHallStartTime(e.target.value)}
                        className="h-8 bg-background text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label
                        htmlFor="hall-end-time"
                        className="text-[11px] text-muted-foreground"
                      >
                        End Time
                      </Label>
                      <Input
                        id="hall-end-time"
                        type="time"
                        value={hallEndTime}
                        onChange={(e) => setHallEndTime(e.target.value)}
                        className="h-8 bg-background text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="hall-source" className="text-xs">
                Booking Source (Kese Aaya)
              </Label>
              <Select
                value={hallSourceLabel}
                onValueChange={setHallSourceLabel}
              >
                <SelectTrigger id="hall-source" className="w-full text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {HALL_SOURCES.map((src) => (
                    <SelectItem key={src} value={src} className="text-xs">
                      {src}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Hall Host Details — 2 Persons with ID Proof */}
            <div className="space-y-3 rounded-xl border bg-muted/30 p-3.5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold">
                  <IdCard className="size-3.5 text-primary" />
                  <span>Hall Host &amp; Co-Host Details (2 Persons)</span>
                </span>
                <Badge variant="secondary" className="text-[11px]">
                  2 / 2 Contacts
                </Badge>
              </div>

              {hallHosts.map((host, idx) => {
                const personNum = idx + 1;
                return (
                  <div
                    key={personNum}
                    className="space-y-2.5 rounded-lg border bg-background p-3"
                  >
                    <div className="text-[11px] font-semibold text-muted-foreground">
                      {personNum === 1
                        ? 'Person 1 (Primary Host / Organizer)'
                        : 'Person 2 (Co-Host / Family Contact)'}
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <div className="space-y-1">
                        <Label
                          htmlFor={`hall-host-${personNum}-name`}
                          className="text-[11px]"
                        >
                          Full Name *
                        </Label>
                        <Input
                          id={`hall-host-${personNum}-name`}
                          type="text"
                          required
                          value={host.name}
                          onChange={(e) =>
                            updateHallHost(idx, 'name', e.target.value)
                          }
                          placeholder={
                            personNum === 1
                              ? 'Primary organizer name'
                              : 'Second person name'
                          }
                          className="h-8 text-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label
                          htmlFor={`hall-host-${personNum}-phone`}
                          className="flex items-center gap-1 text-[11px]"
                        >
                          <Phone className="size-2.5 text-muted-foreground" />
                          <span>Phone Number *</span>
                        </Label>
                        <Input
                          id={`hall-host-${personNum}-phone`}
                          type="tel"
                          required
                          value={host.phone}
                          onChange={(e) =>
                            updateHallHost(idx, 'phone', e.target.value)
                          }
                          placeholder="Enter phone number"
                          className="h-8 text-xs"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <div className="space-y-1">
                        <Label
                          htmlFor={`hall-host-${personNum}-id-type`}
                          className="text-[11px]"
                        >
                          ID Proof Type *
                        </Label>
                        <Select
                          value={host.idType}
                          onValueChange={(val) =>
                            updateHallHost(idx, 'idType', val)
                          }
                        >
                          <SelectTrigger
                            id={`hall-host-${personNum}-id-type`}
                            className="h-8 w-full text-xs"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ID_PROOF_TYPES.map((type) => (
                              <SelectItem
                                key={type}
                                value={type}
                                className="text-xs"
                              >
                                {type}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1">
                        <Label
                          htmlFor={`hall-host-${personNum}-id-num`}
                          className="text-[11px]"
                        >
                          ID Number *
                        </Label>
                        <Input
                          id={`hall-host-${personNum}-id-num`}
                          type="text"
                          required
                          value={host.idNumber}
                          onChange={(e) =>
                            updateHallHost(idx, 'idNumber', e.target.value)
                          }
                          placeholder="Enter ID number"
                          className="h-8 text-xs"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label
                  htmlFor="expected-guests"
                  className="flex items-center gap-1 text-xs"
                >
                  <Users className="size-3 text-muted-foreground" />
                  <span>Guests (Max {BANQUET_HALL.capacity})</span>
                </Label>
                <Input
                  id="expected-guests"
                  type="number"
                  min={20}
                  max={BANQUET_HALL.capacity}
                  value={expectedGuests}
                  onChange={(e) => setExpectedGuests(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="hall-amount" className="text-xs">
                  Package (₹)
                </Label>
                <Input
                  id="hall-amount"
                  type="number"
                  min={15000}
                  step={1000}
                  value={hallAmount}
                  onChange={(e) => setHallAmount(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="hall-payment" className="text-xs">
                  Payment
                </Label>
                <Select
                  value={hallPaymentStatus}
                  onValueChange={setHallPaymentStatus}
                >
                  <SelectTrigger id="hall-payment" className="w-full text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Paid" className="text-xs">
                      Paid (Online / Cash)
                    </SelectItem>
                    <SelectItem value="Pay at Hotel" className="text-xs">
                      Pay at Hotel
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {hallPaymentStatus === 'Paid' && (
              <PaymentModeFields
                paymentMode={hallPaymentMode}
                transactionId={hallTransactionId}
                onChangeMode={setHallPaymentMode}
                onChangeTransactionId={setHallTransactionId}
                compact
                idPrefix="hall-pay"
              />
            )}

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="hall-concession" className="text-xs">
                  Concession / Discount (₹)
                </Label>
                <Input
                  id="hall-concession"
                  type="number"
                  min={0}
                  max={baseHallAmount || undefined}
                  step={500}
                  value={hallConcession}
                  onChange={(e) => setHallConcession(e.target.value)}
                  placeholder="Enter concession amount"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="hall-notes" className="text-xs">
                  Decoration / Catering Notes
                </Label>
                <Input
                  id="hall-notes"
                  type="text"
                  value={hallNotes}
                  onChange={(e) => setHallNotes(e.target.value)}
                  placeholder="Enter notes"
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-primary/20 bg-primary/5 px-4 py-3">
              <div className="space-y-0.5 text-xs text-foreground">
                <div className="flex items-center gap-2">
                  <IndianRupee className="size-4 text-primary" />
                  <span>
                    Package Rate:{' '}
                    <strong className="font-semibold">
                      {formatINR(baseHallAmount)}
                    </strong>
                  </span>
                </div>
                {appliedHallConcession > 0 && (
                  <p className="pl-6 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    Concession Applied: -{formatINR(appliedHallConcession)}
                  </p>
                )}
              </div>
              <div className="text-right">
                <span className="block text-[11px] font-medium text-primary">
                  Final Hall Total
                </span>
                <div className="flex items-baseline justify-end gap-1.5">
                  {appliedHallConcession > 0 && (
                    <span className="text-xs text-muted-foreground line-through">
                      {formatINR(baseHallAmount)}
                    </span>
                  )}
                  <span className="text-base font-bold">
                    {formatINR(finalHallTotal)}
                  </span>
                </div>
              </div>
            </div>

            <DialogFooter className="border-t pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" className="gap-1.5">
                <CheckCircle2 className="size-4" />
                Confirm Hall Booking
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
