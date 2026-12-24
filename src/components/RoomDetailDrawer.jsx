import React from 'react';
import {
  BedDouble,
  User,
  Phone,
  Mail,
  Calendar,
  CreditCard,
  CheckCircle2,
  LogIn,
  LogOut,
  Plus,
  Wrench,
  Sparkles,
  Receipt,
  IdCard,
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  ROOM_TYPES,
  formatINR,
  formatShortDate,
} from '@/data/mockHotelData';
import {
  ChannelBadge,
  BookingStatusBadge,
  PaymentStatusBadge,
} from '@/components/ChannelBadge';

export default function RoomDetailDrawer({
  room,
  booking,
  onClose,
  onMarkAvailable,
  onMarkCleaning,
  onCheckIn,
  onCheckOut,
  onBookRoom,
  onTogglePaymentStatus,
  onGenerateBill,
}) {
  const typeMeta = room
    ? ROOM_TYPES[room.type] || ROOM_TYPES.Deluxe
    : ROOM_TYPES.Deluxe;
  const isHall = Boolean(room && room.type === 'Hall');

  return (
    <Sheet open={Boolean(room)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="flex h-full max-h-screen w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-md"
      >
        {room && (
          <>
            <SheetHeader className="border-b px-6 py-4 pr-12">
              <div className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-bold text-primary">
                  {room.number}
                </div>
                <div>
                  <SheetTitle className="text-base">
                    {isHall
                      ? `Celebration Hall — ${room.number}`
                      : `Room ${room.number} — ${room.type}`}
                  </SheetTitle>
                  <SheetDescription className="text-xs">
                    {room.floor} • {typeMeta.sizeSqFt} sq.ft • Max{' '}
                    {typeMeta.maxGuests} Guests
                  </SheetDescription>
                </div>
              </div>
            </SheetHeader>

            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
              <div className="space-y-6">
                {/* Status & Rate Card */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border bg-muted/40 p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Current Status
                    </p>
                    <p className="mt-1 text-sm font-bold">{room.status}</p>
                  </div>
                  <div className="rounded-xl border bg-muted/40 p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {room.type === 'Hall' ? 'Event Package' : 'Nightly Tariff'}
                    </p>
                    <p className="mt-1 text-sm font-bold">
                      {formatINR(room.pricePerNight)}
                      <span className="text-xs font-normal text-muted-foreground">
                        {' '}
                        {room.type === 'Hall' ? '/ event' : '/ night'}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Guest & Booking Information */}
                {booking ? (
                  <Card className="gap-4 py-4">
                    <CardContent className="space-y-3 px-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                        <div>
                          <span className="text-xs font-semibold text-muted-foreground">
                            Booking ID
                          </span>
                          <p className="font-mono text-sm font-bold">
                            #{booking.id}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <ChannelBadge
                            channelKey={booking.channel}
                            sourceLabel={booking.sourceLabel}
                          />
                          <BookingStatusBadge status={booking.status} />
                        </div>
                      </div>

                      <div className="space-y-2.5 text-sm">
                        <div className="flex items-center gap-2.5">
                          <User className="size-4 text-muted-foreground" />
                          <span className="font-semibold">
                            {booking.guestName}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            ({booking.guestsCount}{' '}
                            {booking.guestsCount === 1 ? 'Guest' : 'Guests'})
                          </span>
                        </div>

                        <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
                          <Phone className="size-4" />
                          <span>{booking.phone}</span>
                        </div>

                        {booking.email && (
                          <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
                            <Mail className="size-4" />
                            <span>{booking.email}</span>
                          </div>
                        )}

                        <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
                          <Calendar className="size-4 shrink-0" />
                          <span>
                            {formatShortDate(booking.checkIn)} (
                            {booking.checkInTime || '12:00 PM'}) →{' '}
                            {formatShortDate(booking.checkOut)} (
                            {booking.checkOutTime || '11:00 AM'}) •{' '}
                            {booking.nights}{' '}
                            {booking.nights === 1 ? 'night' : 'nights'}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between rounded-xl bg-muted/60 p-3">
                          <div className="flex items-center gap-2">
                            <CreditCard className="size-4 text-muted-foreground" />
                            <div>
                              <p className="text-[11px] font-medium text-muted-foreground">
                                Total Folio Amount
                              </p>
                              <div className="flex items-baseline gap-2">
                                <p className="text-sm font-bold">
                                  {formatINR(booking.amount)}
                                </p>
                                {booking.concession > 0 && (
                                  <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                                    (Concession: -{formatINR(booking.concession)})
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <PaymentStatusBadge status={booking.paymentStatus} />
                            {booking.paymentStatus === 'Pay at Hotel' && (
                              <button
                                type="button"
                                onClick={() => onTogglePaymentStatus(booking.id)}
                                className="text-[11px] font-semibold text-primary hover:underline"
                              >
                                Mark as Paid
                              </button>
                            )}
                          </div>
                        </div>

                        {booking.guestDetails &&
                          booking.guestDetails.length > 0 && (
                            <div className="space-y-1.5 rounded-lg border bg-muted/40 p-2.5">
                              <p className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
                                <IdCard className="size-3.5 text-primary" />
                                <span>Guest ID Proofs</span>
                              </p>
                              <div className="space-y-1">
                                {booking.guestDetails.map((g, idx) => (
                                  <div
                                    key={`${g.name}-${idx}`}
                                    className="flex flex-wrap items-center justify-between gap-1 text-xs"
                                  >
                                    <span className="font-medium">
                                      {idx + 1}. {g.name}
                                      {g.phone ? (
                                        <span className="ml-1 text-[11px] font-normal text-muted-foreground">
                                          ({g.phone})
                                        </span>
                                      ) : null}
                                    </span>
                                    <Badge
                                      variant="outline"
                                      className="rounded px-1.5 py-0 text-[10px]"
                                    >
                                      {g.idType}: {g.idNumber}
                                    </Badge>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                        {booking.notes && (
                          <div className="rounded-lg border border-amber-200/70 bg-amber-50/70 px-3 py-2 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-200">
                            <strong className="font-semibold">
                              Front Desk Note:
                            </strong>{' '}
                            {booking.notes}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="rounded-xl border border-dashed bg-muted/40 p-5 text-center">
                    <BedDouble className="mx-auto size-7 text-muted-foreground" />
                    <p className="mt-2 text-sm font-semibold">
                      No Active Guest Assigned
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {room.housekeepingNote ||
                        'Room is ready for immediate allocation.'}
                    </p>
                  </div>
                )}

                <Separator />

                {/* Room Amenities & Facilities */}
                <div>
                  <div className="mb-2.5 flex items-center justify-between">
                    <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      <Sparkles className="size-3.5 text-primary" />
                      {isHall
                        ? 'Hall Facilities & Amenities'
                        : 'Room Facilities & Amenities'}
                    </h4>
                    <span className="text-[11px] font-semibold text-primary">
                      {typeMeta.spaceLabel}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {typeMeta.amenities.map((amenity) => (
                      <Badge
                        key={amenity}
                        variant="outline"
                        className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                          amenity.includes('Window') ||
                          amenity.includes('Spacious')
                            ? 'border-primary/30 bg-primary/10 text-primary'
                            : 'bg-muted/40 text-foreground'
                        }`}
                      >
                        {amenity}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border bg-muted/40 p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Housekeeping Log
                  </p>
                  <p className="mt-1 text-xs">{room.housekeepingNote}</p>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <SheetFooter className="border-t bg-muted/30 px-6 py-4">
              <div className="flex w-full flex-col gap-2">
                {room.status === 'Available' && (
                  <>
                    <Button
                      onClick={() => onBookRoom(room.number)}
                      className="w-full gap-2"
                    >
                      <Plus className="size-4" />
                      {isHall ? 'Book This Hall' : 'Book This Room'}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => onMarkCleaning(room.number)}
                      className="w-full gap-2 text-xs"
                    >
                      <Wrench className="size-3.5" />
                      Send to Housekeeping / Maintenance
                    </Button>
                  </>
                )}

                {room.status === 'Reserved' && booking && (
                  <>
                    <Button
                      onClick={() => {
                        onCheckIn(booking.id);
                        onClose();
                      }}
                      className="w-full gap-2 bg-emerald-600 text-white hover:bg-emerald-700"
                    >
                      <LogIn className="size-4" />
                      Check In Guest Now
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => onGenerateBill(booking.id)}
                      className="w-full gap-2 text-xs text-primary"
                    >
                      <Receipt className="size-3.5" />
                      Generate Bill / Invoice
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => onBookRoom(room.number)}
                      className="w-full gap-2 text-xs"
                    >
                      <Plus className="size-3.5" />
                      Book for Other Dates
                    </Button>
                  </>
                )}

                {room.status === 'Occupied' && booking && (
                  <>
                    <Button
                      onClick={() => onGenerateBill(booking.id)}
                      className="w-full gap-2"
                    >
                      <Receipt className="size-4" />
                      Generate Room Bill
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        onCheckOut(booking.id);
                        onClose();
                      }}
                      className="w-full gap-2 border-rose-200 bg-rose-50 text-xs text-rose-700 hover:bg-rose-600 hover:text-white dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-600 dark:hover:text-white"
                    >
                      <LogOut className="size-3.5" />
                      Check Out Guest &amp; Mark for Cleaning
                    </Button>
                  </>
                )}

                {room.status === 'Cleaning/Maintenance' && (
                  <Button
                    onClick={() => {
                      onMarkAvailable(room.number);
                      onClose();
                    }}
                    className="w-full gap-2 bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="size-4" />
                    Mark as Available
                  </Button>
                )}
              </div>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
