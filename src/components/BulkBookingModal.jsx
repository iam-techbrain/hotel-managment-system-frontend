import React, { useState, useMemo, useEffect } from 'react';
import { Layers, CheckSquare, Square, BedDouble } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import PaymentModeFields from '@/components/PaymentModeFields';
import { TODAY_ISO, formatINR } from '@/data/mockHotelData';

function addDays(isoDate, days) {
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export default function BulkBookingModal({
  isOpen,
  onClose,
  rooms = [],
  bookings = [],
  channels = [],
  onCreateBulkBooking,
}) {
  const activeChannels = useMemo(() => {
    const directFallback = [
      { id: 'DIRECT', label: 'Walk-in' },
      { id: 'PHONE', label: 'Phone Call' },
      { id: 'CORPORATE', label: 'Corporate' },
    ];
    const dynamic = channels.filter(
      (c) => c.active !== false && c.id !== 'DIRECT'
    );
    return [...directFallback, ...dynamic];
  }, [channels]);

  const [groupName, setGroupName] = useState('');
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [companyGstin, setCompanyGstin] = useState('');
  const [channel, setChannel] = useState(activeChannels[0]?.id || 'DIRECT');
  const [status, setStatus] = useState('Confirmed');
  const [checkIn, setCheckIn] = useState(TODAY_ISO);
  const [checkOut, setCheckOut] = useState(addDays(TODAY_ISO, 1));
  const [selectedRoomNums, setSelectedRoomNums] = useState([]);
  const [groupDiscount, setGroupDiscount] = useState(0);
  const [advanceAmount, setAdvanceAmount] = useState(0);
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [transactionId, setTransactionId] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setGroupName('');
      setGuestName('');
      setPhone('');
      setEmail('');
      setCompanyName('');
      setCompanyGstin('');
      setChannel(activeChannels[0]?.id || 'DIRECT');
      setStatus('Confirmed');
      setCheckIn(TODAY_ISO);
      setCheckOut(addDays(TODAY_ISO, 1));
      setSelectedRoomNums([]);
      setGroupDiscount(0);
      setAdvanceAmount(0);
      setPaymentMode('Cash');
      setTransactionId('');
      setNotes('');
    }
  }, [isOpen]);

  const nights = useMemo(() => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
    const diff = Math.round((end - start) / 86400000);
    return Math.max(1, diff);
  }, [checkIn, checkOut]);

  const guestRooms = useMemo(
    () =>
      rooms.filter(
        (r) =>
          r.type !== 'Hall' &&
          r.status !== 'Cleaning/Maintenance'
      ),
    [rooms]
  );

  const unavailableRoomSet = useMemo(() => {
    const blocked = new Set();
    bookings.forEach((b) => {
      if (b.status !== 'Confirmed' && b.status !== 'Checked-In') return;
      if (b.checkIn < checkOut && b.checkOut > checkIn) {
        blocked.add(b.roomNumber);
      }
    });
    return blocked;
  }, [bookings, checkIn, checkOut]);

  const availableRooms = useMemo(
    () => guestRooms.filter((r) => !unavailableRoomSet.has(r.number)),
    [guestRooms, unavailableRoomSet]
  );

  const selectedRoomsList = useMemo(
    () => availableRooms.filter((r) => selectedRoomNums.includes(r.number)),
    [availableRooms, selectedRoomNums]
  );

  const totals = useMemo(() => {
    const baseTotal = selectedRoomsList.reduce(
      (sum, r) => sum + (Number(r.pricePerNight) || 0) * nights,
      0
    );
    const disc = Math.max(0, Math.min(baseTotal, Number(groupDiscount) || 0));
    const netTotal = Math.max(0, baseTotal - disc);
    const adv = Math.max(0, Number(advanceAmount) || 0);
    const balance = Math.max(0, netTotal - adv);
    const paymentStatus =
      adv >= netTotal && netTotal > 0
        ? 'Paid'
        : adv > 0
          ? 'Partial'
          : 'Pending';
    return { baseTotal, disc, netTotal, adv, balance, paymentStatus };
  }, [selectedRoomsList, nights, groupDiscount, advanceAmount]);

  const toggleRoom = (num) => {
    setSelectedRoomNums((prev) =>
      prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num]
    );
  };

  const selectAllAvailable = () => {
    if (selectedRoomNums.length === availableRooms.length) {
      setSelectedRoomNums([]);
    } else {
      setSelectedRoomNums(availableRooms.map((r) => r.number));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedRoomsList.length === 0) {
      toast.error('Please select at least 1 available room.');
      return;
    }
    if (!guestName.trim() || !phone.trim()) {
      toast.error('Lead guest name and phone are required.');
      return;
    }

    setSubmitting(true);
    try {
      const chObj = channels.find((c) => c.id === channel);
      const count = selectedRoomsList.length;
      const perRoomDisc = Math.floor(totals.disc / count);
      let remDisc = totals.disc - perRoomDisc * count;

      const roomsPayload = selectedRoomsList.map((r) => {
        const baseAmount = (Number(r.pricePerNight) || 0) * nights;
        const extra = remDisc > 0 ? 1 : 0;
        if (remDisc > 0) remDisc -= 1;
        const concession = perRoomDisc + extra;
        const amount = Math.max(0, baseAmount - concession);
        return {
          roomNumber: r.number,
          roomType: r.type,
          guestsCount: Math.min(2, Number(r.maxGuests) || 2),
          baseAmount,
          concession,
          amount,
        };
      });

      await onCreateBulkBooking({
        groupName: groupName.trim() || `${guestName.trim()} Group`,
        guestName: guestName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        companyName: companyName.trim(),
        companyGstin: companyGstin.trim().toUpperCase(),
        channel,
        sourceLabel: chObj?.label || 'Walk-in',
        status,
        checkIn,
        checkOut,
        nights,
        rooms: roomsPayload,
        advanceAmount: totals.adv,
        paymentStatus: totals.paymentStatus,
        paymentMode,
        transactionId: transactionId.trim(),
        notes: notes.trim(),
      });
      onClose();
    } catch (err) {
      toast.error(err?.message || 'Failed to create bulk booking');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <Layers className="size-4 text-primary" />
            Bulk / Group Room Booking
          </DialogTitle>
          <DialogDescription className="text-xs">
            Book multiple rooms together for weddings, families, or corporate teams with group payment tracking
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="bulk-group-name" className="text-xs">
                Group / Event Name
              </Label>
              <Input
                id="bulk-group-name"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="Enter group or event name"
                className="h-8 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bulk-guest" className="text-xs">
                Lead Guest Name *
              </Label>
              <Input
                id="bulk-guest"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Enter lead guest name"
                className="h-8 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bulk-phone" className="text-xs">
                Lead Mobile No. *
              </Label>
              <Input
                id="bulk-phone"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter mobile number"
                className="h-8 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bulk-company-name" className="text-xs">
                Organization / Company Name
              </Label>
              <Input
                id="bulk-company-name"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Enter company name (optional)"
                className="h-8 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bulk-company-gstin" className="text-xs">
                Organization GSTIN
              </Label>
              <Input
                id="bulk-company-gstin"
                maxLength={15}
                value={companyGstin}
                onChange={(e) => setCompanyGstin(e.target.value.toUpperCase())}
                placeholder="15-digit GSTIN (optional)"
                className="h-8 font-mono text-xs uppercase"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bulk-checkin" className="text-xs">
                Check-In Date *
              </Label>
              <Input
                id="bulk-checkin"
                type="date"
                required
                value={checkIn}
                onChange={(e) => {
                  const nextIn = e.target.value;
                  setCheckIn(nextIn);
                  if (checkOut <= nextIn) setCheckOut(addDays(nextIn, 1));
                }}
                className="h-8 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bulk-checkout" className="text-xs">
                Check-Out Date * ({nights} Night{nights > 1 ? 's' : ''})
              </Label>
              <Input
                id="bulk-checkout"
                type="date"
                required
                min={addDays(checkIn, 1)}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="h-8 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Booking Channel</Label>
              <Select value={channel} onValueChange={setChannel}>
                <SelectTrigger size="sm" className="h-8 w-full text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {activeChannels.map((ch) => (
                    <SelectItem key={ch.id} value={ch.id} className="text-xs">
                      {ch.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Initial Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger size="sm" className="h-8 w-full text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Confirmed" className="text-xs">
                    Confirmed (Reserved)
                  </SelectItem>
                  <SelectItem value="Checked-In" className="text-xs">
                    Checked-In Now
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Multi-Room Picker */}
          <div className="space-y-2 rounded-lg border bg-muted/20 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <BedDouble className="size-4 text-primary" />
                Select Available Rooms ({selectedRoomNums.length} /{' '}
                {availableRooms.length} selected)
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={selectAllAvailable}
                className="h-7 gap-1 px-2.5 text-[11px]"
              >
                {selectedRoomNums.length === availableRooms.length &&
                availableRooms.length > 0 ? (
                  <>
                    <CheckSquare className="size-3" />
                    Clear All
                  </>
                ) : (
                  <>
                    <Square className="size-3" />
                    Select All Available
                  </>
                )}
              </Button>
            </div>

            {availableRooms.length === 0 ? (
              <p className="py-4 text-center text-xs text-muted-foreground">
                No guest rooms available for the selected dates.
              </p>
            ) : (
              <div className="grid max-h-44 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3">
                {availableRooms.map((r) => {
                  const checked = selectedRoomNums.includes(r.number);
                  return (
                    <label
                      key={r.number}
                      className={`flex cursor-pointer items-center justify-between rounded-md border px-2.5 py-2 text-xs transition ${
                        checked
                          ? 'border-primary bg-primary/5'
                          : 'bg-background hover:bg-muted/40'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() => toggleRoom(r.number)}
                        />
                        <div>
                          <div className="font-semibold">Room {r.number}</div>
                          <div className="text-[10px] text-muted-foreground">
                            {r.type}
                          </div>
                        </div>
                      </div>
                      <span className="font-mono text-[11px] font-semibold">
                        {formatINR(r.pricePerNight)}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          {/* Group Pricing, Advance & Payment Mode */}
          <div className="space-y-3 rounded-lg border bg-card p-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="bulk-discount" className="text-xs">
                  Group Discount (₹)
                </Label>
                <Input
                  id="bulk-discount"
                  type="number"
                  min={0}
                  max={totals.baseTotal}
                  value={groupDiscount}
                  onChange={(e) => setGroupDiscount(e.target.value)}
                  className="h-8 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="bulk-advance" className="text-xs">
                  Advance Paid Now (₹)
                </Label>
                <Input
                  id="bulk-advance"
                  type="number"
                  min={0}
                  value={advanceAmount}
                  onChange={(e) => setAdvanceAmount(e.target.value)}
                  className="h-8 text-xs"
                />
              </div>
            </div>

            {Number(advanceAmount) > 0 && (
              <PaymentModeFields
                paymentMode={paymentMode}
                transactionId={transactionId}
                onChangeMode={setPaymentMode}
                onChangeTransactionId={setTransactionId}
                compact
                idPrefix="bulk-pay"
              />
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-muted/40 px-3 py-2 text-xs">
              <div>
                <span>Rooms Total: </span>
                <strong className="font-mono">{formatINR(totals.netTotal)}</strong>
                {totals.adv > 0 && (
                  <span className="ml-3 text-emerald-700 dark:text-emerald-400">
                    Advance: <strong>{formatINR(totals.adv)}</strong> • Due:{' '}
                    <strong>{formatINR(totals.balance)}</strong>
                  </span>
                )}
              </div>
              <Badge variant="outline" className="text-[11px]">
                {totals.paymentStatus}
              </Badge>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="bulk-notes" className="text-xs">
              Notes (Optional)
            </Label>
            <Input
              id="bulk-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Enter notes (optional)"
              className="h-8 text-xs"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="h-8 text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting || selectedRoomsList.length === 0}
              className="h-8 text-xs"
            >
              {submitting
                ? 'Creating...'
                : `Confirm ${selectedRoomsList.length} Room${selectedRoomsList.length === 1 ? '' : 's'}`}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
