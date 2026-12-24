import { formatShortDate } from '@/data/mockHotelData';

function drawThermalPaper(ctx, x, y, w, h) {
  const toothW = 14;
  const toothH = 8;

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 6;

  ctx.beginPath();
  ctx.moveTo(x, y + toothH);
  for (let cx = x; cx < x + w; cx += toothW) {
    const mid = Math.min(cx + toothW / 2, x + w);
    const end = Math.min(cx + toothW, x + w);
    ctx.lineTo(mid, y);
    ctx.lineTo(end, y + toothH);
  }
  ctx.lineTo(x + w, y + h - toothH);
  for (let cx = x + w; cx > x; cx -= toothW) {
    const mid = Math.max(cx - toothW / 2, x);
    const end = Math.max(cx - toothW, x);
    ctx.lineTo(mid, y + h);
    ctx.lineTo(end, y + h - toothH);
  }
  ctx.closePath();

  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
}

function drawDashedLine(ctx, x1, x2, y, double = false) {
  ctx.save();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.stroke();
  if (double) {
    ctx.beginPath();
    ctx.moveTo(x1, y + 4);
    ctx.lineTo(x2, y + 4);
    ctx.stroke();
  }
  ctx.restore();
}

export async function generateInvoiceShareCard({
  hotelName = 'Hotel Delta Dream',
  hotelAddress = '',
  hotelPhone = '',
  hotelGstin = '',
  invoiceNumber = '',
  billDate = '',
  booking,
  companyName = '',
  companyGstin = '',
  items = [],
  totals,
  includeGst = true,
  cgstRate = 2.5,
  sgstRate = 2.5,
}) {
  const width = 560;
  const paperX = 28;
  const paperW = width - 56;
  const padX = paperX + 26;
  const rightX = paperX + paperW - 26;

  const extraInfoLines =
    (companyName ? 1 : 0) + (companyGstin ? 1 : 0);
  const gstLines = includeGst ? 2 : 0;
  const discLines = totals.disc > 0 ? 1 : 0;
  const dueLines = booking.paymentStatus !== 'Paid' ? 1 : 0;

  const height =
    575 +
    extraInfoLines * 22 +
    items.length * 40 +
    (gstLines + discLines + dueLines) * 22;

  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  // Soft slate backdrop
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 0, width, height);

  drawThermalPaper(ctx, paperX, 20, paperW, height - 40);

  let y = 56;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 20px "Courier New", monospace';
  ctx.fillText(hotelName.toUpperCase(), width / 2, y);
  y += 20;

  ctx.fillStyle = '#475569';
  ctx.font = '12px "Courier New", monospace';
  if (hotelAddress) {
    ctx.fillText(`Address: ${hotelAddress}`, width / 2, y);
    y += 17;
  }
  if (hotelPhone) {
    ctx.fillText(`Ph: ${hotelPhone}`, width / 2, y);
    y += 17;
  }
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 13px "Courier New", monospace';
  ctx.fillText(`GSTIN: ${hotelGstin}`, width / 2, y);
  y += 22;

  drawDashedLine(ctx, padX, rightX, y);
  y += 22;

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 14px "Courier New", monospace';
  ctx.fillText('TAX INVOICE / STAY BILL', width / 2, y);
  y += 18;
  ctx.font = 'bold 13px "Courier New", monospace';
  const displayBillDate =
    billDate ||
    new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  ctx.fillText(`${invoiceNumber}  •  ${displayBillDate}`, width / 2, y);
  y += 18;

  drawDashedLine(ctx, padX, rightX, y);
  y += 22;

  ctx.textAlign = 'left';
  ctx.font = '13px "Courier New", monospace';
  const drawKV = (label, val, bold = false) => {
    ctx.fillStyle = '#475569';
    ctx.font = '12px "Courier New", monospace';
    ctx.fillText(label, padX, y);
    ctx.fillStyle = '#0f172a';
    ctx.font = `${bold ? 'bold ' : ''}13px "Courier New", monospace`;
    ctx.fillText(String(val || '—'), padX + 115, y);
    y += 21;
  };

  drawKV('Guest:', booking.guestName, true);
  if (companyName) drawKV('Company:', companyName, true);
  if (companyGstin) drawKV('Buyer GSTIN:', companyGstin, true);
  drawKV('Phone:', booking.phone || '—');
  drawKV('Room:', `${booking.roomNumber} (${booking.roomType}) • ${booking.nights}N`, true);
  drawKV(
    'Check-In:',
    `${formatShortDate(booking.checkIn)} (${booking.checkInTime || '12:00 PM'})`
  );
  drawKV(
    'Check-Out:',
    `${formatShortDate(booking.checkOut)} (${booking.checkOutTime || '11:00 AM'})`
  );
  drawKV('Status:', `${booking.paymentStatus} (${booking.paymentMode || 'Cash'})`, true);

  y += 4;
  drawDashedLine(ctx, padX, rightX, y);
  y += 20;

  // Table header
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 12px "Courier New", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('DESCRIPTION', padX, y);
  ctx.textAlign = 'right';
  ctx.fillText('AMOUNT', rightX, y);
  y += 10;
  drawDashedLine(ctx, padX, rightX, y);
  y += 20;

  for (const it of items) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 12px "Courier New", monospace';
    ctx.fillText(String(it.title).slice(0, 34), padX, y);

    ctx.textAlign = 'right';
    ctx.fillText(`₹${Number(it.amt || 0).toFixed(2)}`, rightX, y);
    y += 15;

    if (it.sub) {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#64748b';
      ctx.font = '11px "Courier New", monospace';
      ctx.fillText(String(it.sub).slice(0, 44), padX, y);
      y += 20;
    } else {
      y += 10;
    }
  }

  drawDashedLine(ctx, padX, rightX, y);
  y += 20;

  const drawTotalRow = (label, val, bold = false, color = '#0f172a') => {
    ctx.textAlign = 'left';
    ctx.fillStyle = bold ? color : '#475569';
    ctx.font = `${bold ? 'bold ' : ''}13px "Courier New", monospace`;
    ctx.fillText(label, padX, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = color;
    ctx.font = `${bold ? 'bold ' : ''}13px "Courier New", monospace`;
    ctx.fillText(val, rightX, y);
    y += 21;
  };

  drawTotalRow('Subtotal', `₹${totals.subtotal.toFixed(2)}`);
  if (totals.disc > 0) {
    drawTotalRow('Concession', `- ₹${totals.disc.toFixed(2)}`, false, '#059669');
  }
  if (includeGst) {
    drawTotalRow(`CGST (${cgstRate}%)`, `₹${totals.cgst.toFixed(2)}`);
    drawTotalRow(`SGST (${sgstRate}%)`, `₹${totals.sgst.toFixed(2)}`);
  }

  drawDashedLine(ctx, padX, rightX, y - 6, true);
  y += 16;

  drawTotalRow('GRAND TOTAL', `₹${totals.grandTotal.toFixed(2)}`, true, '#0f172a');
  const isPaid = booking.paymentStatus === 'Paid';
  drawTotalRow('Paid', `₹${(isPaid ? totals.grandTotal : 0).toFixed(2)}`);
  if (!isPaid) {
    drawTotalRow('Balance Due', `₹${totals.grandTotal.toFixed(2)}`, true, '#dc2626');
  }

  y += 10;
  drawDashedLine(ctx, padX, rightX, y);
  y += 22;

  ctx.textAlign = 'center';
  ctx.fillStyle = '#64748b';
  ctx.font = '11px "Courier New", monospace';
  ctx.fillText(`Thank you for staying with ${hotelName}!`, width / 2, y);

  const dataUrl = canvas.toDataURL('image/png');
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  return { dataUrl, blob };
}
