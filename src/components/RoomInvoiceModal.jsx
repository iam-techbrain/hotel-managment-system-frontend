import React, { useState, useEffect, useMemo } from 'react';
import {
  Printer,
  Receipt,
  Building2,
  CheckCircle2,
  CreditCard,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  HOTEL_INFO,
  TODAY_ISO,
  formatINR,
  formatShortDate,
} from '@/data/mockHotelData';
import { ChannelBadge, PaymentStatusBadge } from '@/components/ChannelBadge';

export default function RoomInvoiceModal({
  booking,
  room,
  defaultGst = true,
  onClose,
  onMarkPaid,
}) {
  const [foodCharges, setFoodCharges] = useState(0);
  const [extraCharges, setExtraCharges] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [includeGst, setIncludeGst] = useState(defaultGst);

  useEffect(() => {
    if (booking) {
      setFoodCharges(0);
      setExtraCharges(0);
      setDiscount(booking.concession || 0);
      setIncludeGst(defaultGst);
    }
  }, [booking, defaultGst]);

  const totals = useMemo(() => {
    if (!booking) {
      return {
        roomTotal: 0,
        perNightRate: 0,
        food: 0,
        extras: 0,
        disc: 0,
        subtotal: 0,
        cgst: 0,
        sgst: 0,
        totalGst: 0,
        grandTotal: 0,
      };
    }

    const roomTotal =
      typeof booking.baseAmount === 'number'
        ? booking.baseAmount
        : booking.amount || 0;
    const perNightRate =
      room?.pricePerNight ||
      (booking.nights > 0 ? Math.round(roomTotal / booking.nights) : roomTotal);

    const food = Math.max(0, Number(foodCharges) || 0);
    const extras = Math.max(0, Number(extraCharges) || 0);
    const disc = Math.max(0, Number(discount) || 0);

    const subtotal = Math.max(0, roomTotal + food + extras - disc);
    const cgst = includeGst ? Math.round(subtotal * 0.06) : 0;
    const sgst = includeGst ? Math.round(subtotal * 0.06) : 0;
    const totalGst = cgst + sgst;
    const grandTotal = subtotal + totalGst;

    return {
      roomTotal,
      perNightRate,
      food,
      extras,
      disc,
      subtotal,
      cgst,
      sgst,
      totalGst,
      grandTotal,
    };
  }, [booking, room, foodCharges, extraCharges, discount, includeGst]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <Dialog open={Boolean(booking)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="invoice-printable max-h-[92vh] overflow-y-auto p-0 sm:max-w-2xl">
        {booking && (
          <>
            {/* Top Modal Action Bar (hidden on print) */}
            <DialogHeader className="no-print flex flex-row items-center justify-between border-b bg-muted/40 px-6 py-3.5 pr-12">
              <div className="flex items-center gap-2">
                <Receipt className="size-4 text-primary" />
                <div>
                  <DialogTitle className="text-sm font-bold">
                    Room Bill &amp; Tax Invoice
                  </DialogTitle>
                  <DialogDescription className="sr-only">
                    Printable hotel stay tax invoice for {booking.guestName}
                  </DialogDescription>
                </div>
              </div>
              <Button size="sm" onClick={handlePrint} className="gap-1.5 text-xs">
                <Printer className="size-3.5" />
                Print / Save PDF
              </Button>
            </DialogHeader>

            {/* Printable Invoice Content */}
            <div className="space-y-6 p-6 sm:p-8">
              {/* Hotel & Invoice Meta Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-5">
                <div className="flex items-center gap-3">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <Building2 className="size-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold tracking-tight">
                      {HOTEL_INFO.name}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Tax Invoice • GSTIN: 29AABCD1234E1Z5
                    </p>
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Invoice Number
                  </p>
                  <p className="font-mono text-sm font-bold">
                    INV-{booking.id}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Date: {formatShortDate(TODAY_ISO)} 2026
                  </p>
                </div>
              </div>

              {/* Guest & Stay Summary */}
              <div className="grid grid-cols-1 gap-4 rounded-xl border bg-muted/40 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Billed To
                  </p>
                  <p className="mt-1 text-sm font-bold">{booking.guestName}</p>
                  <p className="text-xs text-muted-foreground">
                    {booking.phone}
                  </p>
                  <div className="mt-2">
                    <ChannelBadge
                      channelKey={booking.channel}
                      sourceLabel={booking.sourceLabel}
                    />
                  </div>
                </div>

                <div className="space-y-1 sm:text-right">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Stay Details
                  </p>
                  <p className="text-sm font-bold">
                    Room {booking.roomNumber} — {booking.roomType}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatShortDate(booking.checkIn)} →{' '}
                    {formatShortDate(booking.checkOut)} ({booking.nights}{' '}
                    {booking.nights === 1 ? 'Night' : 'Nights'})
                  </p>
                  <div className="pt-1">
                    <PaymentStatusBadge status={booking.paymentStatus} />
                  </div>
                </div>
              </div>

              {/* Editable Extra Charges Controls (Hidden on Print) */}
              <div className="no-print rounded-xl border border-primary/20 bg-primary/5 p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold">
                    Add Extras / Adjust Bill
                  </span>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="include-gst"
                      checked={includeGst}
                      onCheckedChange={(checked) =>
                        setIncludeGst(Boolean(checked))
                      }
                    />
                    <Label
                      htmlFor="include-gst"
                      className="cursor-pointer text-xs font-semibold"
                    >
                      Include 12% GST (6% CGST + 6% SGST)
                    </Label>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="space-y-1">
                    <Label
                      htmlFor="bill-food"
                      className="text-[11px] text-muted-foreground"
                    >
                      Food &amp; Room Service (₹)
                    </Label>
                    <Input
                      id="bill-food"
                      type="number"
                      min={0}
                      step={50}
                      value={foodCharges}
                      onChange={(e) => setFoodCharges(e.target.value)}
                      className="h-8 bg-background text-xs font-semibold"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label
                      htmlFor="bill-extras"
                      className="text-[11px] text-muted-foreground"
                    >
                      Laundry / Extra Bed (₹)
                    </Label>
                    <Input
                      id="bill-extras"
                      type="number"
                      min={0}
                      step={50}
                      value={extraCharges}
                      onChange={(e) => setExtraCharges(e.target.value)}
                      className="h-8 bg-background text-xs font-semibold"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label
                      htmlFor="bill-discount"
                      className="text-[11px] text-muted-foreground"
                    >
                      Concession / Discount (₹)
                    </Label>
                    <Input
                      id="bill-discount"
                      type="number"
                      min={0}
                      step={50}
                      value={discount}
                      onChange={(e) => setDiscount(e.target.value)}
                      className="h-8 bg-background text-xs font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* Itemized Folio Table */}
              <div className="overflow-hidden rounded-xl border">
                <Table>
                  <TableHeader className="bg-muted/50">
                    <TableRow>
                      <TableHead className="px-4 text-[11px] font-semibold uppercase tracking-wider">
                        Description
                      </TableHead>
                      <TableHead className="px-4 text-right text-[11px] font-semibold uppercase tracking-wider">
                        Qty / Rate
                      </TableHead>
                      <TableHead className="px-4 text-right text-[11px] font-semibold uppercase tracking-wider">
                        Amount
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="text-xs">
                    <TableRow>
                      <TableCell className="px-4 py-3 font-semibold">
                        Room Tariff — Room {booking.roomNumber} (
                        {booking.roomType})
                      </TableCell>
                      <TableCell className="px-4 py-3 text-right text-muted-foreground">
                        {booking.nights} × {formatINR(totals.perNightRate)}
                      </TableCell>
                      <TableCell className="px-4 py-3 text-right font-semibold">
                        {formatINR(totals.roomTotal)}
                      </TableCell>
                    </TableRow>

                    {totals.food > 0 && (
                      <TableRow>
                        <TableCell className="px-4 py-2.5 text-muted-foreground">
                          Food &amp; Room Service
                        </TableCell>
                        <TableCell className="px-4 py-2.5 text-right text-muted-foreground">
                          —
                        </TableCell>
                        <TableCell className="px-4 py-2.5 text-right font-medium">
                          {formatINR(totals.food)}
                        </TableCell>
                      </TableRow>
                    )}

                    {totals.extras > 0 && (
                      <TableRow>
                        <TableCell className="px-4 py-2.5 text-muted-foreground">
                          Laundry / Additional Services
                        </TableCell>
                        <TableCell className="px-4 py-2.5 text-right text-muted-foreground">
                          —
                        </TableCell>
                        <TableCell className="px-4 py-2.5 text-right font-medium">
                          {formatINR(totals.extras)}
                        </TableCell>
                      </TableRow>
                    )}

                    {totals.disc > 0 && (
                      <TableRow>
                        <TableCell className="px-4 py-2.5 text-emerald-700 dark:text-emerald-400">
                          Concession / Front Desk Discount
                        </TableCell>
                        <TableCell className="px-4 py-2.5 text-right text-muted-foreground">
                          —
                        </TableCell>
                        <TableCell className="px-4 py-2.5 text-right font-medium text-emerald-700 dark:text-emerald-400">
                          -{formatINR(totals.disc)}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                  <TableFooter className="text-xs">
                    <TableRow>
                      <TableCell
                        colSpan={2}
                        className="px-4 py-2 text-right font-medium text-muted-foreground"
                      >
                        Taxable Subtotal
                      </TableCell>
                      <TableCell className="px-4 py-2 text-right font-semibold">
                        {formatINR(totals.subtotal)}
                      </TableCell>
                    </TableRow>
                    {includeGst && (
                      <>
                        <TableRow>
                          <TableCell
                            colSpan={2}
                            className="px-4 py-1 text-right text-muted-foreground"
                          >
                            CGST (6%)
                          </TableCell>
                          <TableCell className="px-4 py-1 text-right">
                            {formatINR(totals.cgst)}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell
                            colSpan={2}
                            className="px-4 py-1 text-right text-muted-foreground"
                          >
                            SGST (6%)
                          </TableCell>
                          <TableCell className="px-4 py-1 text-right">
                            {formatINR(totals.sgst)}
                          </TableCell>
                        </TableRow>
                      </>
                    )}
                    <TableRow className="bg-muted/80">
                      <TableCell
                        colSpan={2}
                        className="px-4 py-3 text-right text-sm font-bold"
                      >
                        Grand Total
                      </TableCell>
                      <TableCell className="px-4 py-3 text-right text-base font-bold text-primary">
                        {formatINR(totals.grandTotal)}
                      </TableCell>
                    </TableRow>
                  </TableFooter>
                </Table>
              </div>

              {/* Payment Action & Footer Note */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="text-[11px] text-muted-foreground">
                  Thank you for staying at {HOTEL_INFO.name}. Computer-generated
                  invoice.
                </p>

                {booking.paymentStatus === 'Pay at Hotel' && (
                  <Button
                    size="sm"
                    onClick={() => onMarkPaid(booking.id)}
                    className="no-print gap-1.5 bg-emerald-600 text-xs text-white hover:bg-emerald-700"
                  >
                    <CreditCard className="size-3.5" />
                    Mark Bill as Paid
                  </Button>
                )}

                {booking.paymentStatus === 'Paid' && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="size-4" />
                    Settled in Full
                  </span>
                )}
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
