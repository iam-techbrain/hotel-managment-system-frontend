import React, { useState, useMemo } from 'react';
import {
  Printer,
  Layers,
  CheckCircle2,
  Plus,
  LogIn,
  LogOut,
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
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import PaymentModeFields from '@/components/PaymentModeFields';
import { HOTEL_INFO, formatINR, formatShortDate } from '@/data/mockHotelData';

export default function GroupBillModal({
  groupId,
  bookings = [],
  driverTrips = [],
  diningOrders = [],
  groupPayments = [],
  pmsSettings,
  onClose,
  onAddGroupPayment,
  onUpdateGroupStatus,
}) {
  const cgstRate = Math.max(0, Number(pmsSettings?.cgstRate ?? 6));
  const sgstRate = Math.max(0, Number(pmsSettings?.sgstRate ?? 6));
  const hotelGstin = pmsSettings?.gstin || '29AABCD1234E1Z5';

  const activeSignature = useMemo(() => {
    const list = Array.isArray(pmsSettings?.signatures)
      ? pmsSettings.signatures
      : [];
    const activeId = pmsSettings?.activeSignatureId;
    return activeId ? list.find((s) => s.id === activeId) || null : null;
  }, [pmsSettings]);

  const [includeGst, setIncludeGst] = useState(
    Boolean(pmsSettings?.defaultGst ?? true)
  );
  const [payAmount, setPayAmount] = useState('');
  const [payMode, setPayMode] = useState('UPI');
  const [payTxn, setPayTxn] = useState('');
  const [payNote, setPayNote] = useState('');

  const groupBookings = useMemo(
    () =>
      bookings.filter(
        (b) => b.groupId === groupId && b.status !== 'Cancelled'
      ),
    [bookings, groupId]
  );

  const groupBookingIds = useMemo(
    () => new Set(groupBookings.map((b) => b.id)),
    [groupBookings]
  );

  const linkedTrips = useMemo(
    () =>
      driverTrips.filter(
        (t) =>
          groupBookingIds.has(t.bookingId) &&
          t.status !== 'Cancelled' &&
          t.isFree === false &&
          Number(t.amount) > 0
      ),
    [driverTrips, groupBookingIds]
  );

  const linkedOrders = useMemo(
    () =>
      diningOrders.filter(
        (o) =>
          groupBookingIds.has(o.bookingId) &&
          o.status !== 'Cancelled' &&
          o.paymentStatus !== 'Paid' &&
          Number(o.totalAmount) > 0
      ),
    [diningOrders, groupBookingIds]
  );

  const payments = useMemo(
    () => groupPayments.filter((p) => p.groupId === groupId),
    [groupPayments, groupId]
  );

  const totals = useMemo(() => {
    const roomsTotal = groupBookings.reduce(
      (sum, b) => sum + (Number(b.amount) || 0),
      0
    );
    const driverTotal = linkedTrips.reduce(
      (sum, t) => sum + (Number(t.amount) || 0),
      0
    );
    const diningTotal = linkedOrders.reduce(
      (sum, o) => sum + (Number(o.totalAmount) || 0),
      0
    );
    const subtotal = roomsTotal + driverTotal + diningTotal;
    const cgst = includeGst ? Math.round(subtotal * (cgstRate / 100)) : 0;
    const sgst = includeGst ? Math.round(subtotal * (sgstRate / 100)) : 0;
    const grandTotal = subtotal + cgst + sgst;
    const paidTotal = payments.reduce(
      (sum, p) => sum + (Number(p.amount) || 0),
      0
    );
    const balanceDue = Math.max(0, grandTotal - paidTotal);

    return {
      roomsTotal,
      driverTotal,
      diningTotal,
      subtotal,
      cgst,
      sgst,
      grandTotal,
      paidTotal,
      balanceDue,
    };
  }, [
    groupBookings,
    linkedTrips,
    linkedOrders,
    payments,
    includeGst,
    cgstRate,
    sgstRate,
  ]);

  if (!groupId || groupBookings.length === 0) return null;

  const lead = groupBookings[0];
  const groupName = lead.groupName || `${lead.guestName} Group`;

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    const amt = Number(payAmount);
    if (!(amt > 0)) return;
    await onAddGroupPayment({
      groupId,
      groupName,
      amount: amt,
      paymentMode: payMode,
      transactionId: payTxn.trim(),
      note: payNote.trim() || 'Group Installment',
    });
    if (totals.paidTotal + amt >= totals.grandTotal) {
      await onUpdateGroupStatus(groupId, {
        paymentStatus: 'Paid',
        paymentMode: payMode,
        transactionId: payTxn.trim(),
      });
    }
    setPayAmount('');
    setPayTxn('');
    setPayNote('');
  };

  const handlePrint = () => {
    const roomsHtml = groupBookings
      .map(
        (b) => `
      <tr>
        <td style="padding:6px 4px;border-bottom:1px solid #e2e8f0;">Room ${b.roomNumber} (${b.roomType})</td>
        <td style="padding:6px 4px;border-bottom:1px solid #e2e8f0;">${formatShortDate(b.checkIn)} – ${formatShortDate(b.checkOut)} (${b.nights}N)</td>
        <td style="padding:6px 4px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:600;">${formatINR(b.amount)}</td>
      </tr>`
      )
      .join('');

    const extrasHtml = [
      ...linkedTrips.map(
        (t) => `
      <tr>
        <td style="padding:6px 4px;border-bottom:1px solid #e2e8f0;">Cab (${t.tripType} • Room ${t.roomNumber})</td>
        <td style="padding:6px 4px;border-bottom:1px solid #e2e8f0;">${t.pickupLocation} → ${t.dropLocation}</td>
        <td style="padding:6px 4px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:600;">${formatINR(t.amount)}</td>
      </tr>`
      ),
      ...linkedOrders.map(
        (o) => `
      <tr>
        <td style="padding:6px 4px;border-bottom:1px solid #e2e8f0;">Restaurant (#${o.id} • Room ${o.roomNumber})</td>
        <td style="padding:6px 4px;border-bottom:1px solid #e2e8f0;">${(o.items || []).map((i) => `${i.qty}x ${i.name}`).join(', ')}</td>
        <td style="padding:6px 4px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:600;">${formatINR(o.totalAmount)}</td>
      </tr>`
      ),
    ].join('');

    const paymentsHtml = payments
      .map(
        (p) => `
      <tr>
        <td style="padding:4px;border-bottom:1px solid #e2e8f0;">${p.paymentDate}</td>
        <td style="padding:4px;border-bottom:1px solid #e2e8f0;">${p.paymentMode}${p.transactionId ? ` (${p.transactionId})` : ''}</td>
        <td style="padding:4px;border-bottom:1px solid #e2e8f0;">${p.note || '-'}</td>
        <td style="padding:4px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:600;color:#059669;">${formatINR(p.amount)}</td>
      </tr>`
      )
      .join('');

    const sigHtml = activeSignature?.dataUrl
      ? `<div style="margin-top:20px;text-align:right;">
           <img src="${activeSignature.dataUrl}" alt="Signature" style="max-height:48px;max-width:160px;object-fit:contain;" />
           <div style="font-size:11px;color:#475569;border-top:1px solid #cbd5e1;display:inline-block;padding-top:4px;">${activeSignature.label || 'Authorised Signatory'}</div>
         </div>`
      : '';

    const win = window.open('', '_blank', 'width=860,height=920');
    if (!win) return;
    win.document.write(`<!DOCTYPE html>
<html><head><title>Master Group Bill - ${groupId}</title>
<style>
  * { box-sizing: border-box; font-family: 'Segoe UI', system-ui, sans-serif; }
  body { margin: 0; padding: 28px; color: #0f172a; }
  .sheet { max-width: 760px; margin: 0 auto; }
  .header { display: flex; justify-content: space-between; border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 14px; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 14px; }
  th { text-align: left; padding: 6px 4px; border-bottom: 1.5px solid #0f172a; font-size: 11px; text-transform: uppercase; color: #475569; }
  .summary { margin-left: auto; width: 290px; font-size: 12px; }
  .row { display: flex; justify-content: space-between; padding: 4px 0; }
  .grand { border-top: 2px solid #0f172a; margin-top: 6px; padding-top: 6px; font-size: 15px; font-weight: 800; }
</style></head>
<body><div class="sheet">
  <div class="header">
    <div>
      <div style="font-size:20px;font-weight:800;">${HOTEL_INFO.name}</div>
      <div style="font-size:11px;color:#475569;">${HOTEL_INFO.address || ''}</div>
      <div style="font-size:11px;color:#475569;">Phone: ${HOTEL_INFO.phone || ''} • GSTIN: ${hotelGstin}</div>
    </div>
    <div style="text-align:right;">
      <div style="font-size:14px;font-weight:800;">MASTER GROUP INVOICE</div>
      <div style="font-size:12px;">Group ID: <strong>${groupId}</strong></div>
      <div style="font-size:11px;color:#475569;">${groupName} • ${lead.guestName} (${lead.phone})</div>
      ${lead.companyName || lead.companyGstin ? `<div style="font-size:11px;color:#0f172a;font-weight:600;">${[lead.companyName, lead.companyGstin ? `GSTIN: ${lead.companyGstin}` : ''].filter(Boolean).join(' • ')}</div>` : ''}
    </div>
  </div>
  <table>
    <thead><tr><th>Room / Service</th><th>Details</th><th style="text-align:right;">Amount</th></tr></thead>
    <tbody>${roomsHtml}${extrasHtml}</tbody>
  </table>
  ${payments.length > 0 ? `<div style="font-size:12px;font-weight:700;margin-bottom:4px;">Payments Received</div><table><thead><tr><th>Date</th><th>Mode / Txn</th><th>Note</th><th style="text-align:right;">Paid</th></tr></thead><tbody>${paymentsHtml}</tbody></table>` : ''}
  <div class="summary">
    <div class="row"><span>Subtotal</span><span>${formatINR(totals.subtotal)}</span></div>
    ${includeGst ? `<div class="row"><span>CGST (${cgstRate}%)</span><span>${formatINR(totals.cgst)}</span></div><div class="row"><span>SGST (${sgstRate}%)</span><span>${formatINR(totals.sgst)}</span></div>` : ''}
    <div class="row grand"><span>Grand Total</span><span>${formatINR(totals.grandTotal)}</span></div>
    <div class="row" style="color:#059669;"><span>Total Paid</span><span>- ${formatINR(totals.paidTotal)}</span></div>
    <div class="row grand" style="color:#dc2626;"><span>Balance Due</span><span>${formatINR(totals.balanceDue)}</span></div>
  </div>
  ${sigHtml}
</div><script>window.onload=function(){window.print();};</script></body></html>`);
    win.document.close();
  };

  return (
    <Dialog open={Boolean(groupId)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92vh] w-full max-w-[calc(100vw-1rem)] overflow-y-auto overflow-x-hidden sm:max-w-3xl">
        <DialogHeader>
          <div className="flex flex-wrap items-center justify-between gap-2 pr-10">
            <div>
              <DialogTitle className="flex items-center gap-2 text-base">
                <Layers className="size-4 text-primary" />
                Group Booking Details — {groupName}
              </DialogTitle>
              <DialogDescription className="text-xs">
                {groupId} • Lead: {lead.guestName} ({lead.phone}) •{' '}
                {groupBookings.length} Room(s)
                {(lead.companyName || lead.companyGstin) && (
                  <span className="mt-0.5 block font-medium text-foreground">
                    {[
                      lead.companyName,
                      lead.companyGstin ? `GSTIN: ${lead.companyGstin}` : '',
                    ]
                      .filter(Boolean)
                      .join(' • ')}
                  </span>
                )}
              </DialogDescription>
            </div>
            <Badge variant="secondary" className="font-mono text-xs">
              Due: {formatINR(totals.balanceDue)}
            </Badge>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Full Group Summary Details */}
          <div className="grid grid-cols-2 gap-2.5 rounded-lg border bg-card p-3 text-xs sm:grid-cols-4">
            <div>
              <span className="text-[11px] text-muted-foreground">Group ID</span>
              <p className="font-mono font-semibold text-primary">{groupId}</p>
            </div>
            <div>
              <span className="text-[11px] text-muted-foreground">Lead Guest</span>
              <p className="font-semibold">{lead.guestName}</p>
              <p className="text-[11px] text-muted-foreground">{lead.phone}</p>
            </div>
            <div>
              <span className="text-[11px] text-muted-foreground">Stay Dates</span>
              <p className="font-semibold">
                {formatShortDate(lead.checkIn)} – {formatShortDate(lead.checkOut)}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {lead.nights} Night(s) • {groupBookings.length} Room(s)
              </p>
            </div>
            <div>
              <span className="text-[11px] text-muted-foreground">Source &amp; Status</span>
              <p className="font-semibold">{lead.sourceLabel || 'Walk-in'}</p>
              <p className="text-[11px] text-muted-foreground">
                Total: {formatINR(totals.grandTotal)}
              </p>
            </div>
          </div>

          {/* Quick Group Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/30 p-3">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
              <Checkbox
                checked={includeGst}
                onCheckedChange={(v) => setIncludeGst(Boolean(v))}
              />
              Include {cgstRate + sgstRate}% GST ({cgstRate}% CGST + {sgstRate}% SGST)
            </label>
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  onUpdateGroupStatus(groupId, { status: 'Checked-In' })
                }
                className="h-8 gap-1 px-2.5 text-xs"
              >
                <LogIn className="size-3.5" />
                Bulk Check-In
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  onUpdateGroupStatus(groupId, {
                    status: 'Checked-Out',
                    paymentStatus: 'Paid',
                  })
                }
                className="h-8 gap-1 px-2.5 text-xs"
              >
                <LogOut className="size-3.5" />
                Bulk Check-Out
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() =>
                  onUpdateGroupStatus(groupId, { paymentStatus: 'Paid' })
                }
                className="h-8 gap-1 px-2.5 text-xs"
              >
                <CheckCircle2 className="size-3.5" />
                Mark Group Paid
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handlePrint}
                className="h-8 gap-1 px-2.5 text-xs"
              >
                <Printer className="size-3.5" />
                Print
              </Button>
            </div>
          </div>

          {/* Rooms & Charges Breakdown */}
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow>
                  <TableHead className="text-[11px] uppercase">Room</TableHead>
                  <TableHead className="text-[11px] uppercase">Stay &amp; Status</TableHead>
                  <TableHead className="text-right text-[11px] uppercase">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {groupBookings.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="text-xs font-semibold">
                      Room {b.roomNumber}{' '}
                      <span className="font-normal text-muted-foreground">
                        ({b.roomType})
                      </span>
                    </TableCell>
                    <TableCell className="text-xs">
                      {formatShortDate(b.checkIn)} – {formatShortDate(b.checkOut)} ({b.nights}N) •{' '}
                      <Badge variant="outline" className="text-[10px]">
                        {b.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-semibold">
                      {formatINR(b.amount)}
                    </TableCell>
                  </TableRow>
                ))}
                {linkedTrips.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="text-xs">
                      Cab ({t.tripType} • Room {t.roomNumber})
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {t.pickupLocation} → {t.dropLocation}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-semibold">
                      {formatINR(t.amount)}
                    </TableCell>
                  </TableRow>
                ))}
                {linkedOrders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="text-xs">
                      Restaurant (#{o.id} • Room {o.roomNumber})
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {(o.items || []).map((i) => `${i.qty}x ${i.name}`).join(', ')}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-semibold">
                      {formatINR(o.totalAmount)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Payment Ledger & Add Installment */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <form
              onSubmit={handleRecordPayment}
              className="space-y-3 rounded-lg border bg-card p-3"
            >
              <div className="text-xs font-semibold">
                Record Group Payment / Installment
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="gp-amt" className="text-xs">
                    Amount (₹)
                  </Label>
                  <Input
                    id="gp-amt"
                    type="number"
                    min={1}
                    required
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    placeholder={String(totals.balanceDue || '')}
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="gp-note" className="text-xs">
                    Note
                  </Label>
                  <Input
                    id="gp-note"
                    value={payNote}
                    onChange={(e) => setPayNote(e.target.value)}
                    placeholder="Advance / Final"
                    className="h-8 text-xs"
                  />
                </div>
              </div>
              <PaymentModeFields
                paymentMode={payMode}
                transactionId={payTxn}
                onChangeMode={setPayMode}
                onChangeTransactionId={setPayTxn}
                compact
                idPrefix="gp"
              />
              <Button type="submit" size="sm" className="h-8 w-full gap-1.5 text-xs">
                <Plus className="size-3.5" />
                Add Payment Entry
              </Button>
            </form>

            <div className="space-y-2 rounded-lg border bg-card p-3 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Rooms + Extras</span>
                <span className="font-mono font-medium">
                  {formatINR(totals.subtotal)}
                </span>
              </div>
              {includeGst && (
                <div className="flex justify-between text-muted-foreground">
                  <span>GST ({cgstRate + sgstRate}%)</span>
                  <span className="font-mono">
                    {formatINR(totals.cgst + totals.sgst)}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t pt-1.5 text-sm font-bold">
                <span>Grand Total</span>
                <span className="font-mono">{formatINR(totals.grandTotal)}</span>
              </div>
              <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                <span>Total Paid ({payments.length} entries)</span>
                <span className="font-mono font-semibold">
                  - {formatINR(totals.paidTotal)}
                </span>
              </div>
              <div className="flex justify-between border-t pt-1.5 text-sm font-bold text-rose-600">
                <span>Balance Due</span>
                <span className="font-mono">{formatINR(totals.balanceDue)}</span>
              </div>

              {payments.length > 0 && (
                <div className="mt-2 max-h-28 space-y-1 overflow-y-auto border-t pt-2">
                  {payments.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between text-[11px]"
                    >
                      <span>
                        {p.paymentMode}
                        {p.transactionId ? ` (${p.transactionId})` : ''} •{' '}
                        {p.paymentDate}
                      </span>
                      <span className="font-mono font-semibold text-emerald-700">
                        {formatINR(p.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              type="button"
              size="sm"
              onClick={handlePrint}
              className="h-8 gap-1.5 text-xs"
            >
              <Printer className="size-3.5" />
              Print / Save Master Group Bill
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
