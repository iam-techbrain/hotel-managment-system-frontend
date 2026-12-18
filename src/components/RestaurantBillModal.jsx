import React, { useState, useEffect, useMemo } from 'react';
import {
  Printer,
  Receipt,
  CheckCircle2,
  FileText,
  UtensilsCrossed,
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
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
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

export default function RestaurantBillModal({
  order,
  pmsSettings,
  onClose,
  onMarkPaid,
}) {
  const cgstRate = Math.max(0, Number(pmsSettings?.cgstRate ?? 6));
  const sgstRate = Math.max(0, Number(pmsSettings?.sgstRate ?? 6));
  const totalGstRate = Math.round((cgstRate + sgstRate) * 100) / 100;
  const hotelGstin = pmsSettings?.gstin || '29AABCD1234E1Z5';

  const activeSignature = useMemo(() => {
    const list = Array.isArray(pmsSettings?.signatures)
      ? pmsSettings.signatures
      : [];
    const activeId = pmsSettings?.activeSignatureId;
    if (!activeId) return null;
    return list.find((s) => s.id === activeId) || null;
  }, [pmsSettings]);

  const [discount, setDiscount] = useState(0);
  const [includeGst, setIncludeGst] = useState(false);
  const [billFormat, setBillFormat] = useState('standard'); // 'standard' | 'thermal'

  useEffect(() => {
    if (order) {
      setDiscount(0);
      setIncludeGst(false);
    }
  }, [order]);

  const items = useMemo(() => {
    if (!order || !Array.isArray(order.items)) return [];
    return order.items;
  }, [order]);

  const totals = useMemo(() => {
    const itemsSubtotal = items.reduce(
      (sum, it) => sum + (Number(it.price) || 0) * (Number(it.qty) || 1),
      0
    );
    const baseTotal =
      itemsSubtotal > 0 ? itemsSubtotal : Number(order?.totalAmount) || 0;
    const disc = Math.max(0, Math.min(baseTotal, Number(discount) || 0));
    const taxable = Math.max(0, baseTotal - disc);
    const cgst = includeGst ? Math.round(taxable * (cgstRate / 100)) : 0;
    const sgst = includeGst ? Math.round(taxable * (sgstRate / 100)) : 0;
    const totalGst = cgst + sgst;
    const grandTotal = taxable + totalGst;

    return {
      baseTotal,
      disc,
      taxable,
      cgst,
      sgst,
      totalGst,
      grandTotal,
    };
  }, [items, order, discount, includeGst, cgstRate, sgstRate]);

  if (!order) return null;

  const isPaid = order.paymentStatus === 'Paid';
  const orderDateLabel = formatShortDate(order.orderDate || TODAY_ISO);

  const handlePrint = () => {
    const isThermal = billFormat === 'thermal';
    const itemsHtml = items
      .map((it) => {
        const lineAmt = (Number(it.price) || 0) * (Number(it.qty) || 1);
        return `
          <tr>
            <td style="padding:6px 4px;border-bottom:1px solid #e2e8f0;">${it.name}</td>
            <td style="padding:6px 4px;border-bottom:1px solid #e2e8f0;text-align:center;">${it.qty}</td>
            <td style="padding:6px 4px;border-bottom:1px solid #e2e8f0;text-align:right;">${formatINR(it.price)}</td>
            <td style="padding:6px 4px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:600;">${formatINR(lineAmt)}</td>
          </tr>
        `;
      })
      .join('');

    const signatureHtml = activeSignature?.dataUrl
      ? `<div style="margin-top:18px;text-align:right;">
           <img src="${activeSignature.dataUrl}" alt="Signature" style="max-height:48px;max-width:160px;object-fit:contain;display:inline-block;" />
           <div style="font-size:11px;color:#475569;border-top:1px solid #cbd5e1;display:inline-block;padding-top:4px;margin-top:4px;">
             ${activeSignature.label || 'Authorised Signatory'}
           </div>
         </div>`
      : `<div style="margin-top:24px;text-align:right;font-size:11px;color:#64748b;">
           Authorised Signatory
         </div>`;

    const win = window.open('', '_blank', 'width=820,height=900');
    if (!win) return;

    win.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>Restaurant Bill - ${order.code || order.id}</title>
  <style>
    * { box-sizing: border-box; font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; }
    body { margin: 0; padding: ${isThermal ? '12px' : '28px'}; color: #0f172a; background: #fff; }
    .sheet { max-width: ${isThermal ? '300px' : '720px'}; margin: 0 auto; }
    .header { text-align: ${isThermal ? 'center' : 'left'}; border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 14px; display: ${isThermal ? 'block' : 'flex'}; justify-content: space-between; align-items: flex-start; }
    .brand { font-size: ${isThermal ? '16px' : '20px'}; font-weight: 800; letter-spacing: -0.02em; }
    .sub { font-size: 11px; color: #475569; margin-top: 2px; }
    .meta { display: grid; grid-template-columns: ${isThermal ? '1fr' : '1fr 1fr'}; gap: 6px 16px; font-size: 12px; margin-bottom: 14px; background: #f8fafc; padding: 10px 12px; border-radius: 6px; border: 1px solid #e2e8f0; }
    table { width: 100%; border-collapse: collapse; font-size: ${isThermal ? '11px' : '12px'}; }
    th { text-align: left; padding: 6px 4px; border-bottom: 1.5px solid #0f172a; font-size: 11px; text-transform: uppercase; color: #475569; }
    .summary { margin-top: 12px; margin-left: auto; width: ${isThermal ? '100%' : '260px'}; font-size: 12px; }
    .summary-row { display: flex; justify-content: space-between; padding: 4px 0; }
    .grand { border-top: 2px solid #0f172a; margin-top: 6px; padding-top: 8px; font-size: 15px; font-weight: 800; }
    .footer { margin-top: 20px; text-align: center; font-size: 11px; color: #64748b; border-top: 1px dashed #cbd5e1; padding-top: 10px; }
    @media print { body { padding: ${isThermal ? '6px' : '14px'}; } }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div>
        <div class="brand">${HOTEL_INFO.name} — Restaurant</div>
        <div class="sub">${HOTEL_INFO.address || ''}</div>
        <div class="sub">Phone: ${HOTEL_INFO.phone || ''} • GSTIN: ${hotelGstin}</div>
      </div>
      <div style="text-align:${isThermal ? 'center' : 'right'};margin-top:${isThermal ? '8px' : '0'};">
        <div style="font-size:13px;font-weight:700;">RESTAURANT BILL</div>
        <div class="sub">Bill No: <strong>${order.code || order.id}</strong></div>
        <div class="sub">${orderDateLabel} • ${order.orderTime || ''}</div>
      </div>
    </div>

    <div class="meta">
      <div><strong>Guest:</strong> ${order.guestName || 'Walk-in Guest'}</div>
      <div><strong>Location:</strong> ${order.orderFor || '-'}</div>
      <div><strong>Order Status:</strong> ${order.status}</div>
      <div><strong>Payment:</strong> ${order.paymentStatus || 'Room Bill'}</div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Item</th>
          <th style="text-align:center;">Qty</th>
          <th style="text-align:right;">Rate</th>
          <th style="text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${itemsHtml}
      </tbody>
    </table>

    <div class="summary">
      <div class="summary-row"><span>Subtotal</span><span>${formatINR(totals.baseTotal)}</span></div>
      ${totals.disc > 0 ? `<div class="summary-row" style="color:#059669;"><span>Discount</span><span>- ${formatINR(totals.disc)}</span></div>` : ''}
      ${includeGst ? `<div class="summary-row"><span>CGST (${cgstRate}%)</span><span>${formatINR(totals.cgst)}</span></div>` : ''}
      ${includeGst ? `<div class="summary-row"><span>SGST (${sgstRate}%)</span><span>${formatINR(totals.sgst)}</span></div>` : ''}
      <div class="summary-row grand"><span>Grand Total</span><span>${formatINR(totals.grandTotal)}</span></div>
    </div>

    ${signatureHtml}

    <div class="footer">
      Thank you for dining with ${HOTEL_INFO.name}!
    </div>
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
    win.document.close();
  };

  return (
    <Dialog open={Boolean(order)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <div className="flex flex-wrap items-center justify-between gap-2 pr-6">
            <div>
              <DialogTitle className="flex items-center gap-2 text-base">
                <UtensilsCrossed className="size-4 text-primary" />
                Restaurant Bill — {order.code || order.id}
              </DialogTitle>
              <DialogDescription className="text-xs">
                {order.orderFor} • {order.guestName || 'Walk-in Guest'} •{' '}
                {orderDateLabel} ({order.orderTime})
              </DialogDescription>
            </div>
            <Badge
              variant="outline"
              className={
                isPaid
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-300'
              }
            >
              {order.paymentStatus || 'Room Bill'}
            </Badge>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Format & GST Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/30 p-3">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant={billFormat === 'standard' ? 'default' : 'outline'}
                onClick={() => setBillFormat('standard')}
                className="h-8 gap-1.5 text-xs"
              >
                <FileText className="size-3.5" />
                A4 Bill
              </Button>
              <Button
                type="button"
                size="sm"
                variant={billFormat === 'thermal' ? 'default' : 'outline'}
                onClick={() => setBillFormat('thermal')}
                className="h-8 gap-1.5 text-xs"
              >
                <Receipt className="size-3.5" />
                80mm POS
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                <Checkbox
                  checked={includeGst}
                  onCheckedChange={(v) => setIncludeGst(Boolean(v))}
                />
                Include {totalGstRate}% GST ({cgstRate}% CGST + {sgstRate}% SGST)
              </label>
              <div className="flex items-center gap-2">
                <Label htmlFor="rest-discount" className="text-xs">
                  Discount (₹)
                </Label>
                <Input
                  id="rest-discount"
                  type="number"
                  min={0}
                  max={totals.baseTotal}
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  className="h-8 w-24 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Items Breakdown */}
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow>
                  <TableHead className="text-[11px] uppercase">Dish / Item</TableHead>
                  <TableHead className="text-center text-[11px] uppercase">Qty</TableHead>
                  <TableHead className="text-right text-[11px] uppercase">Rate</TableHead>
                  <TableHead className="text-right text-[11px] uppercase">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((it, idx) => {
                  const lineAmt =
                    (Number(it.price) || 0) * (Number(it.qty) || 1);
                  return (
                    <TableRow key={`${order.id}-bill-${idx}`}>
                      <TableCell className="text-xs font-medium">
                        {it.name}
                      </TableCell>
                      <TableCell className="text-center text-xs">
                        {it.qty}
                      </TableCell>
                      <TableCell className="text-right text-xs text-muted-foreground">
                        {formatINR(it.price)}
                      </TableCell>
                      <TableCell className="text-right text-xs font-semibold">
                        {formatINR(lineAmt)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Totals & Signature Preview */}
          <div className="flex flex-col justify-between gap-4 rounded-lg border bg-card p-4 sm:flex-row sm:items-end">
            <div className="text-xs text-muted-foreground">
              <p className="font-semibold text-foreground">{HOTEL_INFO.name}</p>
              <p>GSTIN: {hotelGstin}</p>
              {activeSignature?.dataUrl && (
                <div className="mt-2">
                  <img
                    src={activeSignature.dataUrl}
                    alt={activeSignature.label || 'Signature'}
                    className="h-10 max-w-[140px] object-contain"
                  />
                  <p className="text-[10px]">
                    {activeSignature.label || 'Authorised Signatory'}
                  </p>
                </div>
              )}
            </div>

            <div className="w-full space-y-1 text-xs sm:w-64">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Items Subtotal</span>
                <span className="font-medium">{formatINR(totals.baseTotal)}</span>
              </div>
              {totals.disc > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount</span>
                  <span>- {formatINR(totals.disc)}</span>
                </div>
              )}
              {includeGst && (
                <>
                  <div className="flex justify-between text-muted-foreground">
                    <span>CGST ({cgstRate}%)</span>
                    <span>{formatINR(totals.cgst)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>SGST ({sgstRate}%)</span>
                    <span>{formatINR(totals.sgst)}</span>
                  </div>
                </>
              )}
              <div className="flex justify-between border-t pt-2 text-sm font-bold">
                <span>Grand Total</span>
                <span className="text-primary">{formatINR(totals.grandTotal)}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-end gap-2">
            {!isPaid && onMarkPaid && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 gap-1.5 border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500/30 dark:text-emerald-300"
                onClick={() => onMarkPaid(order)}
              >
                <CheckCircle2 className="size-3.5" />
                Mark Paid
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              className="h-8 gap-1.5"
              onClick={handlePrint}
            >
              <Printer className="size-3.5" />
              Print / Save PDF
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
