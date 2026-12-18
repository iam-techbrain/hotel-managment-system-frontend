import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Phone,
  IndianRupee,
  CheckCircle2,
  AlertCircle,
  PartyPopper,
  Users,
  IdCard,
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
import { BANQUET_HALL, TODAY_ISO, formatINR } from '@/data/mockHotelData';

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

const createEmptyHost = () => ({
  name: '',
  phone: '',
  idType: 'Aadhaar Card',
  idNumber: '',
});

export default function HallBookingModal({
  isOpen,
  onClose,
  hallRooms = [],
  preselectedRoomNumber,
  onCreateHallBooking,
}) {
  const [hallRoomNumber, setHallRoomNumber] = useState('101');
  const [eventName, setEventName] = useState('');
  const [eventType, setEventType] = useState(BANQUET_HALL.eventTypes[0]);
  const [hallSourceLabel, setHallSourceLabel] = useState('Walk-in');
  const [hallHosts, setHallHosts] = useState([
    createEmptyHost(),
    createEmptyHost(),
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
      const initialHall =
        preselectedRoomNumber &&
        hallRooms.some((h) => h.number === preselectedRoomNumber)
          ? hallRooms.find((h) => h.number === preselectedRoomNumber)
          : hallRooms[0];
      setHallRoomNumber(initialHall?.number || '101');
      setEventName('');
      setEventType(BANQUET_HALL.eventTypes[0]);
      setHallSourceLabel('Walk-in');
      setHallHosts([createEmptyHost(), createEmptyHost()]);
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
  }, [isOpen, preselectedRoomNumber, hallRooms]);

  const updateHallHost = (index, field, value) => {
    setHallHosts((prev) =>
      prev.map((h, i) => (i === index ? { ...h, [field]: value } : h))
    );
  };

  const baseHallAmount = Math.max(0, Number(hallAmount) || 0);
  const appliedHallConcession = Math.min(
    baseHallAmount,
    Math.max(0, Number(hallConcession) || 0)
  );
  const finalHallTotal = Math.max(0, baseHallAmount - appliedHallConcession);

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
              <PartyPopper className="size-5" />
            </div>
            <div className="text-left">
              <DialogTitle className="text-base">
                Book Marriage / Birthday Hall
              </DialogTitle>
              <DialogDescription className="text-xs">
                {BANQUET_HALL.name} • Max {BANQUET_HALL.capacity} Guests
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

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
                    <SelectItem
                      key={h.number}
                      value={h.number}
                      className="text-xs"
                    >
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
                <SelectTrigger
                  id="time-slot"
                  className="w-full bg-background text-xs"
                >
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
            <Select value={hallSourceLabel} onValueChange={setHallSourceLabel}>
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
              idPrefix="hb-pay"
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
      </DialogContent>
    </Dialog>
  );
}
