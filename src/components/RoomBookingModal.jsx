import React, { useState, useEffect, useMemo } from 'react';
import {
  UserPlus,
  BedDouble,
  Calendar,
  Phone,
  IndianRupee,
  CheckCircle2,
  AlertCircle,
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

const ID_PROOF_TYPES = [
  'Aadhaar Card',
  'Voter ID',
  'Passport',
  'Driving License',
  'PAN Card',
];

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

export default function RoomBookingModal({
  isOpen,
  onClose,
  availableRooms = [],
  rooms = [],
  bookings = [],
  preselectedRoomNumber,
  channels = [],
  onCreateBooking,
}) {
  const bookingSources = useMemo(() => {
    const base = ['Walk-in', 'Phone Call', 'Corporate'];
    const dynamic = channels
      .filter((c) => c.active !== false && c.id !== 'DIRECT')
      .map((c) => c.label)
      .filter(Boolean);
    return Array.from(new Set([...base, ...dynamic]));
  }, [channels]);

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
  const [companyName, setCompanyName] = useState('');
  const [companyGstin, setCompanyGstin] = useState('');
  const [concession, setConcession] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const dateAvailableRooms = useMemo(() => {
    const sourceRooms = (rooms.length > 0 ? rooms : availableRooms).filter(
      (r) => r.type !== 'Hall'
    );
    if (!checkIn || !checkOut) return sourceRooms;

    const blockedSet = new Set();
    bookings.forEach((b) => {
      if (b.status !== 'Checked-In' && b.status !== 'Confirmed') return;
      if (b.checkIn < checkOut && b.checkOut > checkIn) {
        blockedSet.add(b.roomNumber);
      }
    });

    return sourceRooms.filter((r) => {
      if (blockedSet.has(r.number)) return false;
      if (r.status === 'Cleaning/Maintenance' && checkIn <= TODAY_ISO) return false;
      return true;
    });
  }, [rooms, availableRooms, bookings, checkIn, checkOut]);

  useEffect(() => {
    if (isOpen) {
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
      setCompanyName('');
      setCompanyGstin('');
      setConcession('');
      setNotes('');
      setError('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    if (
      preselectedRoomNumber &&
      dateAvailableRooms.some((r) => r.number === preselectedRoomNumber)
    ) {
      setRoomNumber(preselectedRoomNumber);
    } else if (!dateAvailableRooms.some((r) => r.number === roomNumber)) {
      setRoomNumber(dateAvailableRooms[0]?.number || '');
    }
  }, [isOpen, preselectedRoomNumber, dateAvailableRooms, roomNumber]);

  const guestsCount = guests.length;

  const handleGuestsCountChange = (rawVal) => {
    const parsed = parseInt(rawVal, 10);
    const count = Number.isNaN(parsed) ? 1 : Math.min(2, Math.max(1, parsed));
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
    () => dateAvailableRooms.find((r) => r.number === roomNumber) || null,
    [dateAvailableRooms, roomNumber]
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
      companyName: companyName.trim(),
      companyGstin: companyGstin.trim().toUpperCase(),
      sourceLabel,
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-[calc(100vw-1rem)] overflow-y-auto overflow-x-hidden p-0 sm:max-w-2xl">
        <DialogHeader className="border-b bg-muted/30 px-4 py-3.5 pr-14 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <UserPlus className="size-4" />
            </div>
            <div className="text-left">
              <DialogTitle className="text-sm font-semibold">
                New Walk-in / Room Booking
              </DialogTitle>
              <DialogDescription className="text-[11px]">
                Assigns guest room immediately &amp; syncs inventory across OTAs
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleRoomSubmit} className="min-w-0 space-y-3.5 px-4 py-4 sm:px-6 sm:py-5">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="size-4" />
              <AlertDescription className="text-xs">{error}</AlertDescription>
            </Alert>
          )}

          {dateAvailableRooms.length === 0 ? (
            <Alert className="border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-300">
              <AlertCircle className="size-4" />
              <AlertDescription className="text-xs">
                All guest rooms are booked or under maintenance for {checkIn} to{' '}
                {checkOut}. Try changing Check-In / Check-Out dates.
              </AlertDescription>
            </Alert>
          ) : (
            <>
              <div className="min-w-0 space-y-1.5">
                <Label
                  htmlFor="booking-room"
                  className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground"
                >
                  <BedDouble className="size-3.5 text-primary" />
                  <span>
                    Select Available Room ({dateAvailableRooms.length} ready for selected dates)
                  </span>
                </Label>
                <Select value={roomNumber} onValueChange={setRoomNumber}>
                  <SelectTrigger id="booking-room" className="h-8 w-full min-w-0 text-xs">
                    <SelectValue placeholder="Choose a room" />
                  </SelectTrigger>
                  <SelectContent>
                    {dateAvailableRooms.map((room) => (
                      <SelectItem key={room.id} value={room.number} className="text-xs">
                        Room {room.number} — {room.type} ({room.floor}) •{' '}
                        {formatINR(room.pricePerNight)}/night
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="min-w-0 space-y-1.5">
                  <Label
                    htmlFor="checkin-date"
                    className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground"
                  >
                    <Calendar className="size-3 text-muted-foreground" />
                    <span>Check-in Date</span>
                  </Label>
                  <div className="flex min-w-0 gap-2">
                    <Input
                      id="checkin-date"
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="h-8 min-w-0 flex-1 text-xs"
                    />
                    <Select value={checkInTime} onValueChange={setCheckInTime}>
                      <SelectTrigger className="h-8 w-[104px] shrink-0 text-xs">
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

                <div className="min-w-0 space-y-1.5">
                  <Label
                    htmlFor="checkout-date"
                    className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground"
                  >
                    <Calendar className="size-3 text-muted-foreground" />
                    <span>Check-out Date</span>
                  </Label>
                  <div className="flex min-w-0 gap-2">
                    <Input
                      id="checkout-date"
                      type="date"
                      value={checkOut}
                      min={checkIn}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="h-8 min-w-0 flex-1 text-xs"
                    />
                    <Select
                      value={checkOutTime}
                      onValueChange={setCheckOutTime}
                    >
                      <SelectTrigger className="h-8 w-[104px] shrink-0 text-xs">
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

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="min-w-0 space-y-1.5">
                  <Label htmlFor="booking-source" className="text-[11px] font-medium text-muted-foreground">
                    Booking Source
                  </Label>
                  <Select value={sourceLabel} onValueChange={setSourceLabel}>
                    <SelectTrigger
                      id="booking-source"
                      className="h-8 w-full text-xs"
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

                <div className="min-w-0 space-y-1.5">
                  <Label htmlFor="booking-status" className="text-[11px] font-medium text-muted-foreground">
                    Check-in Status
                  </Label>
                  <Select
                    value={bookingStatus}
                    onValueChange={setBookingStatus}
                  >
                    <SelectTrigger
                      id="booking-status"
                      className="h-8 w-full text-xs"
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
                  <Label htmlFor="payment-status" className="text-[11px] font-medium text-muted-foreground">
                    Payment Status
                  </Label>
                  <Select
                    value={paymentStatus}
                    onValueChange={(val) => {
                      setPaymentStatus(val);
                      if (val !== 'Paid') {
                        setConcession('0');
                      }
                    }}
                  >
                    <SelectTrigger
                      id="payment-status"
                      className="h-8 w-full text-xs"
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

                <div className="space-y-1.5">
                  <Label htmlFor="guests-count-stepper" className="text-[11px] font-medium text-muted-foreground">
                    Guests (Max 2)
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
                      disabled={guestsCount >= 2}
                      aria-label="Add guest"
                      title="Add guest (Max 2)"
                    >
                      <Plus className="size-3.5" />
                    </Button>
                  </div>
                </div>
              </div>

              <div className="space-y-3 rounded-xl border bg-muted/30 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-semibold">
                    <IdCard className="size-3.5 text-primary" />
                    <span>Guest ID Proof Details</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-[11px]">
                      {guestsCount} / 2 {guestsCount === 1 ? 'Guest' : 'Guests'}
                    </Badge>
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={() => handleGuestsCountChange(guestsCount + 1)}
                      disabled={guestsCount >= 2}
                      className="h-6 gap-1 text-[11px]"
                    >
                      <Plus className="size-3" />
                      Add Guest
                    </Button>
                  </div>
                </div>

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

              <div className="grid grid-cols-1 gap-3 rounded-lg border bg-muted/20 p-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="booking-company-name" className="text-[11px] font-medium text-muted-foreground">
                    Organization / Company Name (Optional)
                  </Label>
                  <Input
                    id="booking-company-name"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Enter company / organization name"
                    className="h-8 bg-background text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="booking-company-gstin" className="text-[11px] font-medium text-muted-foreground">
                    Organization GSTIN (Optional)
                  </Label>
                  <Input
                    id="booking-company-gstin"
                    type="text"
                    maxLength={15}
                    value={companyGstin}
                    onChange={(e) => setCompanyGstin(e.target.value.toUpperCase())}
                    placeholder="15-digit GSTIN (for B2B bill)"
                    className="h-8 bg-background font-mono text-xs uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {paymentStatus === 'Paid' && (
                  <div className="space-y-1.5">
                    <Label htmlFor="booking-concession" className="text-[11px] font-medium text-muted-foreground">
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
                      className="h-8 text-xs"
                    />
                  </div>
                )}

                <div className={`space-y-1.5 ${paymentStatus !== 'Paid' ? 'sm:col-span-2' : ''}`}>
                  <Label htmlFor="booking-notes" className="text-[11px] font-medium text-muted-foreground">
                    Front Desk Notes (Optional)
                  </Label>
                  <Input
                    id="booking-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Enter notes"
                    className="h-8 text-xs"
                  />
                </div>

                {paymentStatus === 'Paid' && (
                  <div className="sm:col-span-2 rounded-lg border bg-muted/20 p-3">
                    <PaymentModeFields
                      paymentMode={paymentMode}
                      transactionId={transactionId}
                      onChangeMode={setPaymentMode}
                      onChangeTransactionId={setTransactionId}
                      compact
                      idPrefix="rb-pay"
                    />
                  </div>
                )}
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
                      {appliedConcession > 0 ? 'Final Total' : 'Estimated Total'}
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
              disabled={dateAvailableRooms.length === 0}
              className="gap-1.5"
            >
              <CheckCircle2 className="size-4" />
              Confirm &amp; Check In Room
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
