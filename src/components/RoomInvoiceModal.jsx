import React, { useState, useEffect, useMemo } from 'react';
import {
  Printer,
  Receipt,
  Building2,
  CheckCircle2,
  CreditCard,
  FileText,
  MessageCircle,
  Copy,
  Check,
  Download,
} from 'lucide-react';
import { toast } from 'sonner';
import { generateInvoiceShareCard } from '@/lib/invoiceShareCard';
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
  pmsSettings,
  driverTrips = [],
  diningOrders = [],
  onClose,
  onMarkPaid,
}) {
  const cgstRate = Math.max(0, Number(pmsSettings?.cgstRate ?? 6));
  const sgstRate = Math.max(0, Number(pmsSettings?.sgstRate ?? 6));
  const totalGstRate = Math.round((cgstRate + sgstRate) * 100) / 100;
  const hotelGstin = pmsSettings?.gstin || '29AABCD1234E1Z5';

  const hotelName = pmsSettings?.hotelName || HOTEL_INFO.name;
  const hotelAddress = pmsSettings?.hotelAddress || HOTEL_INFO.address;
  const hotelPhone = pmsSettings?.hotelPhone || HOTEL_INFO.phone;
  const billDateDisplay = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const checkInTimeDisplay = booking?.checkInTime || '12:00 PM';
  const checkOutTimeDisplay = booking?.checkOutTime || '11:00 AM';

  const invoiceNumber = useMemo(() => {
    if (!booking) return '';
    const rawCode = String(booking.code || '').trim();
    if (rawCode && rawCode !== booking.id) {
      return `INV-${rawCode.replace(/^(WLK|HALL|GRP)-/i, '')}`;
    }
    return `INV-${String(booking.id || '').slice(0, 8).toUpperCase()}`;
  }, [booking]);

  const activeSignature = useMemo(() => {
    const list = Array.isArray(pmsSettings?.signatures)
      ? pmsSettings.signatures
      : [];
    const activeId = pmsSettings?.activeSignatureId;
    if (!activeId) return null;
    return list.find((s) => s.id === activeId) || null;
  }, [pmsSettings]);

  const linkedTrips = useMemo(() => {
    if (!booking?.id) return [];
    return driverTrips.filter(
      (t) =>
        (t.bookingId === booking.id ||
          (!t.bookingId &&
            booking.roomNumber &&
            t.roomNumber === booking.roomNumber &&
            booking.status !== 'Checked-Out')) &&
        t.status !== 'Cancelled' &&
        t.isFree === false &&
        Number(t.amount) > 0
    );
  }, [driverTrips, booking]);

  const linkedOrders = useMemo(() => {
    if (!booking?.id) return [];
    return diningOrders.filter(
      (o) =>
        (o.bookingId === booking.id ||
          (!o.bookingId &&
            booking.roomNumber &&
            o.roomNumber === booking.roomNumber &&
            booking.status !== 'Checked-Out')) &&
        o.status !== 'Cancelled' &&
        Number(o.totalAmount) > 0
    );
  }, [diningOrders, booking]);

  const [includedTripIds, setIncludedTripIds] = useState([]);
  const [includedOrderIds, setIncludedOrderIds] = useState([]);
  const [foodCharges, setFoodCharges] = useState(0);
  const [extraCharges, setExtraCharges] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [includeGst, setIncludeGst] = useState(defaultGst);
  const [billFormat, setBillFormat] = useState('standard'); // 'standard' | 'thermal'
  const [billCompanyName, setBillCompanyName] = useState('');
  const [billCompanyGstin, setBillCompanyGstin] = useState('');
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [shareCard, setShareCard] = useState(null);
  const [copiedCard, setCopiedCard] = useState(false);

  useEffect(() => {
    if (booking) {
      setFoodCharges(0);
      setExtraCharges(0);
      setDiscount(booking.concession || 0);
      setIncludeGst(defaultGst);
      setBillCompanyName(booking.companyName || '');
      setBillCompanyGstin(booking.companyGstin || '');
      setIsShareOpen(false);
      setShareCard(null);
      setCopiedCard(false);
      setIncludedTripIds(linkedTrips.map((t) => t.id));
      // Only auto-include unpaid / room-bill restaurant orders; already Paid orders stay unchecked
      setIncludedOrderIds(
        linkedOrders
          .filter((o) => o.paymentStatus !== 'Paid')
          .map((o) => o.id)
      );
    }
  }, [booking, defaultGst, linkedTrips, linkedOrders]);

  const activeLinkedTrips = useMemo(
    () => linkedTrips.filter((t) => includedTripIds.includes(t.id)),
    [linkedTrips, includedTripIds]
  );

  const activeLinkedOrders = useMemo(
    () => linkedOrders.filter((o) => includedOrderIds.includes(o.id)),
    [linkedOrders, includedOrderIds]
  );

  const toggleLinkedTrip = (tripId) => {
    setIncludedTripIds((prev) =>
      prev.includes(tripId)
        ? prev.filter((id) => id !== tripId)
        : [...prev, tripId]
    );
  };

  const toggleLinkedOrder = (orderId) => {
    setIncludedOrderIds((prev) =>
      prev.includes(orderId)
        ? prev.filter((id) => id !== orderId)
        : [...prev, orderId]
    );
  };

  const renderLinkedServicesControls = () => {
    if (linkedTrips.length === 0 && linkedOrders.length === 0) return null;
    return (
      <div className="mt-3 space-y-2.5 border-t border-primary/15 pt-3">
        <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          Linked Driver &amp; Restaurant Charges (Uncheck to remove from bill)
        </p>

        {linkedTrips.map((trip) => {
          const checked = includedTripIds.includes(trip.id);
          return (
            <label
              key={trip.id}
              className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border bg-background px-3 py-2 text-xs hover:bg-muted/30"
            >
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={checked}
                  onCheckedChange={() => toggleLinkedTrip(trip.id)}
                />
                <div>
                  <span className="font-semibold">
                    Driver: {trip.tripType} ({trip.driverName})
                  </span>
                  <span className="ml-2 text-[11px] text-muted-foreground">
                    {trip.pickupLocation} &rarr; {trip.dropLocation}
                  </span>
                </div>
              </div>
              <span className="font-mono font-semibold">
                {formatINR(trip.amount)}
              </span>
            </label>
          );
        })}

        {linkedOrders.map((order) => {
          const checked = includedOrderIds.includes(order.id);
          const isOrderPaid = order.paymentStatus === 'Paid';
          const itemsLabel = Array.isArray(order.items)
            ? order.items.map((i) => `${i.name}×${i.qty}`).join(', ')
            : order.items || 'Cafeteria Order';
          return (
            <label
              key={order.id}
              className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border bg-background px-3 py-2 text-xs hover:bg-muted/30"
            >
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={checked}
                  onCheckedChange={() => toggleLinkedOrder(order.id)}
                />
                <div>
                  <span className="font-semibold">
                    Restaurant (#{order.id})
                  </span>
                  <span className="ml-2 text-[11px] text-muted-foreground">
                    {itemsLabel}
                  </span>
                  {isOrderPaid ? (
                    <span className="ml-2 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                      Paid at Restaurant
                    </span>
                  ) : (
                    <span className="ml-2 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                      Unpaid ({order.paymentStatus})
                    </span>
                  )}
                </div>
              </div>
              <span className="font-mono font-semibold">
                {formatINR(order.totalAmount)}
              </span>
            </label>
          );
        })}
      </div>
    );
  };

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

    const driverCharges = activeLinkedTrips.reduce(
      (sum, t) => sum + Math.max(0, Number(t.amount) || 0),
      0
    );
    const restaurantCharges = activeLinkedOrders.reduce(
      (sum, o) => sum + Math.max(0, Number(o.totalAmount) || 0),
      0
    );
    const food = Math.max(0, Number(foodCharges) || 0);
    const extras = Math.max(0, Number(extraCharges) || 0);
    const disc = Math.max(0, Number(discount) || 0);

    const subtotal = Math.max(
      0,
      roomTotal + driverCharges + restaurantCharges + food + extras - disc
    );
    const cgst = includeGst ? Math.round(subtotal * (cgstRate / 100)) : 0;
    const sgst = includeGst ? Math.round(subtotal * (sgstRate / 100)) : 0;
    const totalGst = cgst + sgst;
    const grandTotal = subtotal + totalGst;

    return {
      roomTotal,
      perNightRate,
      driverCharges,
      restaurantCharges,
      food,
      extras,
      disc,
      subtotal,
      cgst,
      sgst,
      totalGst,
      grandTotal,
    };
  }, [
    booking,
    room,
    activeLinkedTrips,
    activeLinkedOrders,
    foodCharges,
    extraCharges,
    discount,
    includeGst,
    cgstRate,
    sgstRate,
  ]);

  const handlePrint = () => {
    if (!booking) return;
    const isThermal = billFormat === 'thermal';
    const isPaid = booking.paymentStatus === 'Paid';
    const paidAmt = isPaid ? totals.grandTotal : 0;
    const dueAmt = isPaid ? 0 : totals.grandTotal;

    const lineItems = [
      {
        title: `Room ${booking.roomNumber} (${booking.roomType})`,
        sub: `${formatShortDate(booking.checkIn)} to ${formatShortDate(booking.checkOut)} • ${booking.nights} Night(s)`,
        qty: booking.nights || 1,
        amt: totals.roomTotal,
      },
      ...activeLinkedTrips.map((t) => ({
        title: `Driver: ${t.tripType}`,
        sub: `${t.driverName} (${t.tripDate})`,
        qty: 1,
        amt: Number(t.amount || 0),
      })),
      ...activeLinkedOrders.map((o) => ({
        title: `Restaurant #${o.code || o.id}`,
        sub: Array.isArray(o.items)
          ? o.items.map((i) => `${i.name}×${i.qty}`).join(', ')
          : 'Cafeteria Order',
        qty: 1,
        amt: Number(o.totalAmount || 0),
      })),
      ...(totals.food > 0
        ? [{ title: 'Food & Room Service', sub: 'Extra charges', qty: 1, amt: totals.food }]
        : []),
      ...(totals.extras > 0
        ? [{ title: 'Laundry / Extra Bed', sub: 'Extra charges', qty: 1, amt: totals.extras }]
        : []),
    ];

    const itemsHtml = lineItems
      .map(
        (it, i) => `
      <tr>
        <td style="padding:${isThermal ? '5px 2px' : '8px 6px'};border-bottom:1px ${isThermal ? 'dashed' : 'solid'} #e2e8f0;">
          <div style="font-weight:600;">${isThermal ? `${i + 1}. ` : ''}${it.title}</div>
          <div style="font-size:10px;color:#64748b;">${it.sub}</div>
        </td>
        <td style="padding:${isThermal ? '5px 2px' : '8px 6px'};text-align:center;border-bottom:1px ${isThermal ? 'dashed' : 'solid'} #e2e8f0;">${it.qty}</td>
        <td style="padding:${isThermal ? '5px 2px' : '8px 6px'};text-align:right;font-weight:600;border-bottom:1px ${isThermal ? 'dashed' : 'solid'} #e2e8f0;">₹${Number(it.amt).toFixed(2)}</td>
      </tr>`
      )
      .join('');

    const orgName = billCompanyName.trim();
    const orgGstin = billCompanyGstin.trim().toUpperCase();
    const b2bHtml =
      orgName || orgGstin
        ? `<div style="margin-top:4px;font-weight:600;color:#0f172a;">
            ${orgName ? `<div>Company: ${orgName}</div>` : ''}
            ${orgGstin ? `<div style="font-family:monospace;">Buyer GSTIN: ${orgGstin}</div>` : ''}
          </div>`
        : '';

    const sigHtml = activeSignature?.dataUrl
      ? `<div style="margin-top:16px;text-align:${isThermal ? 'center' : 'right'};">
          <img src="${activeSignature.dataUrl}" style="max-height:48px;object-fit:contain;" />
          <div style="font-size:10px;color:#475569;">${activeSignature.label || 'Authorised Signatory'}</div>
        </div>`
      : '';

    const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>Invoice ${invoiceNumber}</title>
<style>
  @page { margin: ${isThermal ? '4mm' : '10mm'}; }
  body {
    font-family: ${isThermal ? "'Courier New', monospace" : "system-ui, -apple-system, sans-serif"};
    margin: 0;
    padding: ${isThermal ? '8px' : '18px'};
    color: #09090b;
    background: #fff;
  }
  .wrap { max-width: ${isThermal ? '300px' : '720px'}; margin: 0 auto; }
  .head {
    text-align: ${isThermal ? 'center' : 'left'};
    display: ${isThermal ? 'block' : 'flex'};
    justify-content: space-between;
    align-items: flex-start;
    border-bottom: 2px ${isThermal ? 'dashed' : 'solid'} #0f172a;
    padding-bottom: 10px;
    margin-bottom: 12px;
  }
  .meta {
    font-size: 11px;
    background: ${isThermal ? 'transparent' : '#f8fafc'};
    border: ${isThermal ? 'none' : '1px solid #e2e8f0'};
    border-radius: 6px;
    padding: ${isThermal ? '4px 0' : '10px 12px'};
    margin-bottom: 12px;
    display: grid;
    grid-template-columns: ${isThermal ? '1fr' : '1fr 1fr'};
    gap: 6px 14px;
  }
  table { width: 100%; border-collapse: collapse; font-size: ${isThermal ? '11px' : '12px'}; }
  th {
    text-align: left;
    padding: 6px 4px;
    border-bottom: 1.5px ${isThermal ? 'dashed' : 'solid'} #0f172a;
    font-size: 10px;
    text-transform: uppercase;
    color: #475569;
  }
  .totals {
    margin-top: 12px;
    margin-left: auto;
    width: ${isThermal ? '100%' : '260px'};
    font-size: 12px;
  }
  .row { display: flex; justify-content: space-between; padding: 3px 0; }
  .grand {
    border-top: 2px ${isThermal ? 'dashed' : 'solid'} #0f172a;
    margin-top: 6px;
    padding-top: 6px;
    font-size: 14px;
    font-weight: 800;
  }
  .foot {
    margin-top: 18px;
    text-align: center;
    font-size: 10px;
    color: #64748b;
    border-top: 1px dashed #cbd5e1;
    padding-top: 8px;
  }
</style>
</head>
<body>
<div class="wrap">
  <div class="head">
    <div>
      <div style="font-size:${isThermal ? '15px' : '19px'};font-weight:800;">${hotelName}</div>
      <div style="font-size:10px;color:#475569;">Address: ${hotelAddress}</div>
      <div style="font-size:10px;color:#475569;">Ph: ${hotelPhone}</div>
      <div style="font-size:11px;font-weight:700;">GSTIN: ${hotelGstin}</div>
    </div>
    <div style="text-align:${isThermal ? 'center' : 'right'};margin-top:${isThermal ? '6px' : '0'};">
      <div style="font-size:12px;font-weight:800;">TAX INVOICE / STAY BILL</div>
      <div style="font-size:11px;font-family:monospace;"><strong>${invoiceNumber}</strong></div>
      <div style="font-size:10px;color:#475569;">Bill Date: ${billDateDisplay}</div>
    </div>
  </div>

  <div class="meta">
    <div>
      <div><strong>Guest:</strong> ${booking.guestName}</div>
      <div><strong>Phone:</strong> ${booking.phone || '—'}</div>
      ${b2bHtml}
    </div>
    <div style="text-align:${isThermal ? 'left' : 'right'};">
      <div><strong>Room:</strong> ${booking.roomNumber} (${booking.roomType}) &bull; ${booking.nights}N</div>
      <div><strong>Check-In:</strong> ${formatShortDate(booking.checkIn)} (${checkInTimeDisplay})</div>
      <div><strong>Check-Out:</strong> ${formatShortDate(booking.checkOut)} (${checkOutTimeDisplay})</div>
      <div><strong>Status:</strong> ${booking.paymentStatus} (${booking.paymentMode || 'Cash'})</div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Description</th>
        <th style="text-align:center;">Qty</th>
        <th style="text-align:right;">Amount</th>
      </tr>
    </thead>
    <tbody>${itemsHtml}</tbody>
  </table>

  <div class="totals">
    <div class="row"><span>Subtotal</span><span>₹${totals.subtotal.toFixed(2)}</span></div>
    ${totals.disc > 0 ? `<div class="row" style="color:#059669;"><span>Concession</span><span>- ₹${totals.disc.toFixed(2)}</span></div>` : ''}
    ${includeGst ? `<div class="row"><span>CGST (${cgstRate}%)</span><span>₹${totals.cgst.toFixed(2)}</span></div><div class="row"><span>SGST (${sgstRate}%)</span><span>₹${totals.sgst.toFixed(2)}</span></div>` : ''}
    <div class="row grand"><span>GRAND TOTAL</span><span>₹${totals.grandTotal.toFixed(2)}</span></div>
    <div class="row"><span>Paid</span><span>₹${paidAmt.toFixed(2)}</span></div>
    ${dueAmt > 0 ? `<div class="row" style="color:#dc2626;font-weight:700;"><span>Balance Due</span><span>₹${dueAmt.toFixed(2)}</span></div>` : ''}
  </div>

  ${sigHtml}
  <div class="foot">Thank you for staying with ${HOTEL_INFO.name}!</div>
</div>
</body>
</html>`;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(html);
      doc.close();
      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        setTimeout(() => iframe.remove(), 1500);
      }, 200);
    } else {
      iframe.remove();
      window.print();
    }
  };

  const handleOpenShare = async () => {
    if (!booking) return;
    setIsShareOpen(true);
    setCopiedCard(false);
    try {
      const shareItems = [
        {
          title: `Room ${booking.roomNumber} (${booking.roomType})`,
          sub: `${formatShortDate(booking.checkIn)} to ${formatShortDate(booking.checkOut)} • ${booking.nights} Night(s)`,
          amt: totals.roomTotal,
        },
        ...activeLinkedTrips.map((t) => ({
          title: `Driver: ${t.tripType}`,
          sub: `${t.driverName} (${t.tripDate})`,
          amt: Number(t.amount || 0),
        })),
        ...activeLinkedOrders.map((o) => ({
          title: `Restaurant #${o.code || o.id}`,
          sub: Array.isArray(o.items)
            ? o.items.map((i) => `${i.name}x${i.qty}`).join(', ')
            : 'Cafeteria Order',
          amt: Number(o.totalAmount || 0),
        })),
        ...(totals.food > 0
          ? [{ title: 'Food & Room Service', sub: 'Extra charges', amt: totals.food }]
          : []),
        ...(totals.extras > 0
          ? [{ title: 'Laundry / Extra Bed', sub: 'Extra charges', amt: totals.extras }]
          : []),
      ];

      const card = await generateInvoiceShareCard({
        hotelName,
        hotelAddress,
        hotelPhone,
        hotelGstin,
        invoiceNumber,
        billDate: billDateDisplay,
        booking,
        companyName: billCompanyName.trim(),
        companyGstin: billCompanyGstin.trim().toUpperCase(),
        items: shareItems,
        totals,
        includeGst,
        cgstRate,
        sgstRate,
      });
      setShareCard(card);
    } catch {
      toast.error('Failed to generate WhatsApp bill image');
    }
  };

  const handleDownloadCard = () => {
    if (!shareCard?.dataUrl || !booking) return;
    const a = document.createElement('a');
    a.href = shareCard.dataUrl;
    a.download = `bill-${invoiceNumber || booking.id}.png`;
    a.click();
    toast.success('Bill image downloaded');
  };

  const handleCopyCardImage = async () => {
    if (!shareCard?.blob) return;
    try {
      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([
          new window.ClipboardItem({ 'image/png': shareCard.blob }),
        ]);
        setCopiedCard(true);
        toast.success('Bill image copied — paste directly in WhatsApp!');
      } else {
        toast.info('Copy not supported here — use Download PNG or Share.');
      }
    } catch {
      toast.error('Could not copy image to clipboard');
    }
  };

  const handleShareWhatsApp = async () => {
    if (!booking) return;
    const hotelTitle = pmsSettings?.hotelName || HOTEL_INFO.name;
    const simpleText = `${hotelTitle} - Stay Bill ${invoiceNumber} (₹${totals.grandTotal.toFixed(2)})`;

    if (shareCard?.blob && navigator.share && navigator.canShare) {
      const file = new File([shareCard.blob], `bill-${invoiceNumber}.png`, {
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
          // Fall through to wa.me
        }
      }
    }

    const digits = String(booking.phone || '').replace(/\D/g, '');
    const waPhone =
      digits.length === 10 ? `91${digits}` : digits.length >= 11 ? digits : '';
    const waUrl = waPhone
      ? `https://wa.me/${waPhone}?text=${encodeURIComponent(simpleText)}`
      : `https://wa.me/?text=${encodeURIComponent(simpleText)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
    <Dialog open={Boolean(booking)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="invoice-printable max-h-[92vh] overflow-y-auto p-0 sm:max-w-2xl">
        {booking && (
          <>
            {/* Top Modal Action Bar (hidden on print) */}
            <DialogHeader className="no-print flex flex-row flex-wrap items-center justify-between gap-2 border-b bg-muted/40 px-6 py-3.5 pr-12">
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
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-md border bg-background p-0.5">
                  <button
                    type="button"
                    onClick={() => setBillFormat('standard')}
                    className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                      billFormat === 'standard'
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <FileText className="size-3" />
                    Standard
                  </button>
                  <button
                    type="button"
                    onClick={() => setBillFormat('thermal')}
                    className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                      billFormat === 'thermal'
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <Receipt className="size-3" />
                    Thermal POS
                  </button>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleOpenShare}
                  className="gap-1.5 border-emerald-500/40 text-xs text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/30"
                >
                  <MessageCircle className="size-3.5" />
                  WhatsApp
                </Button>
                <Button size="sm" onClick={handlePrint} className="gap-1.5 text-xs">
                  <Printer className="size-3.5" />
                  Print / Save PDF
                </Button>
              </div>
            </DialogHeader>

            {billFormat === 'thermal' ? (
              <div className="space-y-5 p-6 sm:p-8">
                {/* Editable Extra Charges Controls (Hidden on Print) */}
                <div className="no-print rounded-xl border border-primary/20 bg-primary/5 p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold">
                      Add Extras / Adjust Bill
                    </span>
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id="include-gst-thermal"
                        checked={includeGst}
                        onCheckedChange={(checked) =>
                          setIncludeGst(Boolean(checked))
                        }
                      />
                      <Label
                        htmlFor="include-gst-thermal"
                        className="cursor-pointer text-xs font-semibold"
                      >
                        Include {totalGstRate}% GST ({cgstRate}% CGST + {sgstRate}% SGST)
                      </Label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="space-y-1">
                      <Label
                        htmlFor="bill-food-thermal"
                        className="text-[11px] text-muted-foreground"
                      >
                        Food &amp; Room Service (₹)
                      </Label>
                      <Input
                        id="bill-food-thermal"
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
                        htmlFor="bill-extras-thermal"
                        className="text-[11px] text-muted-foreground"
                      >
                        Laundry / Extra Bed (₹)
                      </Label>
                      <Input
                        id="bill-extras-thermal"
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
                        htmlFor="bill-discount-thermal"
                        className="text-[11px] text-muted-foreground"
                      >
                        Concession / Discount (₹)
                      </Label>
                      <Input
                        id="bill-discount-thermal"
                        type="number"
                        min={0}
                        step={50}
                        value={discount}
                        onChange={(e) => setDiscount(e.target.value)}
                        className="h-8 bg-background text-xs font-semibold"
                      />
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label
                        htmlFor="bill-company-thermal"
                        className="text-[11px] text-muted-foreground"
                      >
                        Company / Org Name (B2B)
                      </Label>
                      <Input
                        id="bill-company-thermal"
                        type="text"
                        value={billCompanyName}
                        onChange={(e) => setBillCompanyName(e.target.value)}
                        placeholder="Enter company / organization name"
                        className="h-8 bg-background text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label
                        htmlFor="bill-gstin-thermal"
                        className="text-[11px] text-muted-foreground"
                      >
                        Buyer GSTIN (15-digit)
                      </Label>
                      <Input
                        id="bill-gstin-thermal"
                        type="text"
                        maxLength={15}
                        value={billCompanyGstin}
                        onChange={(e) => setBillCompanyGstin(e.target.value.toUpperCase())}
                        placeholder="Enter GSTIN"
                        className="h-8 bg-background font-mono text-xs uppercase"
                      />
                    </div>
                  </div>
                  {renderLinkedServicesControls()}
                </div>

                {/* 80mm Monospace Thermal Receipt */}
                {(() => {
                  const isPaid = booking.paymentStatus === 'Paid';
                  const paidAmt = isPaid ? totals.grandTotal : 0;
                  const dueAmt = isPaid ? 0 : totals.grandTotal;
                  const thermalItems = [
                    {
                      name: `Room ${booking.roomNumber} (${booking.roomType})`,
                      meta: `@${totals.perNightRate.toFixed(2)} [${isPaid ? 'PAID' : 'DUE'}]`,
                      qty: booking.nights || 1,
                      amt: totals.roomTotal.toFixed(2),
                    },
                    ...activeLinkedTrips.map((t) => ({
                      name: `Driver: ${t.tripType}`,
                      meta: `${t.driverName} (${t.tripDate})`,
                      qty: 1,
                      amt: Number(t.amount || 0).toFixed(2),
                    })),
                    ...activeLinkedOrders.map((o) => ({
                      name: `Restaurant #${o.id}`,
                      meta: Array.isArray(o.items)
                        ? o.items.map((i) => `${i.name}×${i.qty}`).join(', ')
                        : 'Cafeteria Order',
                      qty: 1,
                      amt: Number(o.totalAmount || 0).toFixed(2),
                    })),
                    ...(totals.food > 0
                      ? [
                          {
                            name: 'Food & Room Service',
                            meta: `@${totals.food.toFixed(2)}`,
                            qty: 1,
                            amt: totals.food.toFixed(2),
                          },
                        ]
                      : []),
                    ...(totals.extras > 0
                      ? [
                          {
                            name: 'Laundry / Extra Bed',
                            meta: `@${totals.extras.toFixed(2)}`,
                            qty: 1,
                            amt: totals.extras.toFixed(2),
                          },
                        ]
                      : []),
                    ...(totals.disc > 0
                      ? [
                          {
                            name: 'Concession / Discount',
                            meta: 'Front Desk Waiver',
                            qty: 1,
                            amt: `-${totals.disc.toFixed(2)}`,
                          },
                        ]
                      : []),
                    ...(includeGst
                      ? [
                          {
                            name: `GST ${totalGstRate}% (CGST ${cgstRate}% + SGST ${sgstRate}%)`,
                            meta: `On ₹${totals.subtotal.toFixed(2)}`,
                            qty: '-',
                            amt: totals.totalGst.toFixed(2),
                          },
                        ]
                      : []),
                  ];

                  return (
                    <div className="mx-auto w-full max-w-[360px] rounded-lg border bg-white p-5 font-mono text-[12px] leading-relaxed text-zinc-900 shadow-xs">
                      <div className="text-center font-bold uppercase tracking-wide">
                        <p className="text-[13px]">TAX INVOICE / STAY BILL</p>
                        <p className="text-[12px]">{hotelName}</p>
                        <p className="text-[10px] font-normal text-zinc-600">
                          Address: {hotelAddress}
                        </p>
                        <p className="text-[10px] font-normal text-zinc-600">
                          Ph: {hotelPhone}
                        </p>
                        <p className="text-[11px] font-bold">
                          GSTIN: {hotelGstin}
                        </p>
                      </div>

                      <div className="my-2.5 border-t border-dashed border-zinc-400" />

                      <div className="space-y-0.5 text-[11px]">
                        <div className="flex justify-between gap-2">
                          <span>Bill: {invoiceNumber}</span>
                          <span>{billDateDisplay}</span>
                        </div>
                        <p>Guest: {booking.guestName}</p>
                        {billCompanyName.trim() && (
                          <p className="font-semibold">
                            Company: {billCompanyName.trim()}
                          </p>
                        )}
                        {billCompanyGstin.trim() && (
                          <p className="font-semibold">
                            Buyer GSTIN: {billCompanyGstin.trim().toUpperCase()}
                          </p>
                        )}
                        <p>Phone: {booking.phone || '—'}</p>
                        <p className="font-bold">
                          Room: {booking.roomNumber} ({booking.roomType}) • {booking.nights}N
                        </p>
                        <p>
                          Check-In: {formatShortDate(booking.checkIn)} ({checkInTimeDisplay})
                        </p>
                        <p>
                          Check-Out: {formatShortDate(booking.checkOut)} ({checkOutTimeDisplay})
                        </p>
                        <p>
                          Source: {booking.sourceLabel || booking.channel || 'Walk-in'}
                        </p>
                      </div>

                      <div className="my-2.5 border-t border-dashed border-zinc-400" />

                      <div className="flex justify-between border-b border-dashed border-zinc-400 pb-1 text-[11px] font-bold">
                        <span className="flex-1"># ITEM / STATUS</span>
                        <span className="w-8 text-center">Q</span>
                        <span className="w-20 text-right">AMT</span>
                      </div>

                      <div className="divide-y divide-dashed divide-zinc-200 py-1">
                        {thermalItems.map((it, idx) => (
                          <div key={it.name} className="py-1.5">
                            <div className="flex items-start justify-between gap-1">
                              <span className="flex-1 font-medium">
                                {idx + 1}. {it.name}
                              </span>
                              <span className="w-8 text-center">{it.qty}</span>
                              <span className="w-20 text-right font-semibold">
                                {it.amt}
                              </span>
                            </div>
                            <p className="pl-3 text-[10px] text-zinc-600">
                              {it.meta}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="my-2 border-t border-dashed border-zinc-400" />

                      <div className="flex justify-between text-[11px] text-zinc-700">
                        <span>STATUS: {booking.status}</span>
                        <span>ITEMS: {thermalItems.length}</span>
                      </div>

                      <div className="my-2 border-t border-dashed border-zinc-400" />

                      <div className="space-y-1 text-[12px] font-bold">
                        <div className="flex justify-between">
                          <span>GRAND TOTAL</span>
                          <span>₹{totals.grandTotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>NET PAYABLE</span>
                          <span>₹{totals.grandTotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>PAID</span>
                          <span>₹{paidAmt.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>DUE BALANCE</span>
                          <span>₹{dueAmt.toFixed(2)}</span>
                        </div>
                      </div>

                      <div className="my-2.5 border-t border-dashed border-zinc-400" />

                      {activeSignature?.dataUrl && (
                        <div className="mb-2.5 flex flex-col items-center text-center">
                          <img
                            src={activeSignature.dataUrl}
                            alt={activeSignature.label || 'Authorized Signature'}
                            className="h-10 w-auto max-w-[140px] object-contain"
                          />
                          <p className="mt-1 border-t border-zinc-400 px-3 pt-0.5 text-[10px] font-semibold text-zinc-700">
                            {activeSignature.label || 'Authorized Signatory'}
                          </p>
                        </div>
                      )}

                      <div className="space-y-1 text-center text-[11px]">
                        <p className="font-bold">
                          PAYMENT: {isPaid ? 'PAID' : 'PAY AT HOTEL'}
                        </p>
                        <p className="text-zinc-600">
                          ** Thank You For Staying With Us **
                        </p>
                      </div>
                    </div>
                  );
                })()}

                {booking.paymentStatus === 'Pay at Hotel' && (
                  <div className="no-print flex justify-center">
                    <Button
                      size="sm"
                      onClick={() => onMarkPaid(booking.id)}
                      className="gap-1.5 bg-emerald-600 text-xs text-white hover:bg-emerald-700"
                    >
                      <CreditCard className="size-3.5" />
                      Mark Bill as Paid
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              /* Printable Standard Invoice Content */
              <div className="space-y-6 p-6 sm:p-8">
              {/* Hotel & Invoice Meta Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-5">
                <div className="flex items-center gap-3">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <Building2 className="size-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold tracking-tight">
                      {hotelName}
                    </h2>
                    <p className="text-[11px] text-muted-foreground">
                      Address: {hotelAddress} • Ph: {hotelPhone}
                    </p>
                    <p className="text-xs font-medium text-muted-foreground">
                      Tax Invoice • GSTIN: {hotelGstin}
                    </p>
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Invoice Number
                  </p>
                  <p className="font-mono text-sm font-bold">
                    {invoiceNumber}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Bill Date: {billDateDisplay}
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
                  {(billCompanyName.trim() || billCompanyGstin.trim()) && (
                    <div className="mt-1.5 space-y-0.5 text-xs">
                      {billCompanyName.trim() && (
                        <p className="font-semibold text-foreground">
                          Company: {billCompanyName.trim()}
                        </p>
                      )}
                      {billCompanyGstin.trim() && (
                        <p className="font-mono text-[11px] text-muted-foreground">
                          Buyer GSTIN: {billCompanyGstin.trim().toUpperCase()}
                        </p>
                      )}
                    </div>
                  )}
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
                    Room {booking.roomNumber} — {booking.roomType} ({booking.nights}{' '}
                    {booking.nights === 1 ? 'Night' : 'Nights'})
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Check-In: {formatShortDate(booking.checkIn)} ({checkInTimeDisplay})
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Check-Out: {formatShortDate(booking.checkOut)} ({checkOutTimeDisplay})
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
                      Include {totalGstRate}% GST ({cgstRate}% CGST + {sgstRate}% SGST)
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
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label
                      htmlFor="bill-company-std"
                      className="text-[11px] text-muted-foreground"
                    >
                      Company / Org Name (B2B)
                    </Label>
                    <Input
                      id="bill-company-std"
                      type="text"
                      value={billCompanyName}
                      onChange={(e) => setBillCompanyName(e.target.value)}
                      placeholder="Enter company / organization name"
                      className="h-8 bg-background text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label
                      htmlFor="bill-gstin-std"
                      className="text-[11px] text-muted-foreground"
                    >
                      Buyer GSTIN (15-digit)
                    </Label>
                    <Input
                      id="bill-gstin-std"
                      type="text"
                      maxLength={15}
                      value={billCompanyGstin}
                      onChange={(e) => setBillCompanyGstin(e.target.value.toUpperCase())}
                      placeholder="Enter GSTIN"
                      className="h-8 bg-background font-mono text-xs uppercase"
                    />
                  </div>
                </div>
                {renderLinkedServicesControls()}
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

                    {activeLinkedTrips.map((trip) => (
                      <TableRow key={trip.id}>
                        <TableCell className="px-4 py-2.5 text-muted-foreground">
                          Driver Service — {trip.tripType} ({trip.driverName})
                        </TableCell>
                        <TableCell className="px-4 py-2.5 text-right text-muted-foreground">
                          {trip.tripDate}
                        </TableCell>
                        <TableCell className="px-4 py-2.5 text-right font-medium">
                          {formatINR(trip.amount)}
                        </TableCell>
                      </TableRow>
                    ))}

                    {activeLinkedOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="px-4 py-2.5 text-muted-foreground">
                          Restaurant Order #{order.id} (
                          {Array.isArray(order.items)
                            ? order.items.map((i) => `${i.name}×${i.qty}`).join(', ')
                            : 'Cafeteria'}
                          )
                        </TableCell>
                        <TableCell className="px-4 py-2.5 text-right text-muted-foreground">
                          {order.orderDate || order.orderTime || '—'}
                        </TableCell>
                        <TableCell className="px-4 py-2.5 text-right font-medium">
                          {formatINR(order.totalAmount)}
                        </TableCell>
                      </TableRow>
                    ))}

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
                            CGST ({cgstRate}%)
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
                            SGST ({sgstRate}%)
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

              {/* Authorized Signature & Payment Action */}
              {activeSignature?.dataUrl && (
                <div className="flex justify-end pt-2">
                  <div className="flex flex-col items-center text-center">
                    <img
                      src={activeSignature.dataUrl}
                      alt={activeSignature.label || 'Authorized Signature'}
                      className="h-14 w-auto max-w-[180px] object-contain"
                    />
                    <div className="mt-1 border-t border-muted-foreground/40 px-4 pt-1 text-[11px] font-semibold text-foreground">
                      {activeSignature.label || 'Authorized Signatory'}
                    </div>
                  </div>
                </div>
              )}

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
            )}
          </>
        )}
      </DialogContent>
    </Dialog>

    {/* WhatsApp Bill Share Modal */}
    <Dialog
      open={isShareOpen}
      onOpenChange={(open) => {
        if (!open) {
          setIsShareOpen(false);
          setShareCard(null);
        }
      }}
    >
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <MessageCircle className="size-4 text-emerald-600" />
            Share Stay Bill on WhatsApp
          </DialogTitle>
          <DialogDescription className="text-xs">
            Send this visual receipt image on WhatsApp ({invoiceNumber} • {booking?.guestName})
          </DialogDescription>
        </DialogHeader>

        {shareCard?.dataUrl ? (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-xl border bg-slate-100 p-2 dark:bg-slate-900">
              <img
                src={shareCard.dataUrl}
                alt="WhatsApp Bill Card"
                className="mx-auto max-h-[62vh] w-auto rounded-lg object-contain shadow-sm"
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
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
                variant="outline"
                size="sm"
                onClick={handleDownloadCard}
                className="gap-1.5 text-xs"
              >
                <Download className="size-3.5" />
                Download PNG
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleShareWhatsApp}
                className="gap-1.5 bg-emerald-600 text-xs text-white hover:bg-emerald-700"
              >
                <MessageCircle className="size-3.5" />
                Share on WhatsApp
              </Button>
            </div>
          </div>
        ) : (
          <div className="py-10 text-center text-xs text-muted-foreground">
            Generating bill card...
          </div>
        )}
      </DialogContent>
    </Dialog>
    </>
  );
}
