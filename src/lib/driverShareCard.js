import { formatINR } from '@/data/mockHotelData';

function wrapText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.length > 0 ? lines : ['—'];
}

function drawThermalPaper(ctx, x, y, w, h) {
  const toothW = 14;
  const toothH = 8;

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 6;

  ctx.beginPath();
  ctx.moveTo(x, y + toothH);
  // Top serrated edge
  for (let cx = x; cx < x + w; cx += toothW) {
    const mid = Math.min(cx + toothW / 2, x + w);
    const end = Math.min(cx + toothW, x + w);
    ctx.lineTo(mid, y);
    ctx.lineTo(end, y + toothH);
  }
  // Right edge
  ctx.lineTo(x + w, y + h - toothH);
  // Bottom serrated edge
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
    ctx.moveTo(x1, y + 5);
    ctx.lineTo(x2, y + 5);
    ctx.stroke();
  }
  ctx.restore();
}

export async function generateDriverShareCard({
  hotelName = 'Hotel Delta Dream',
  hotelPhone = '+91 74884 63288',
  trip,
  driverPhone = '',
}) {
  const width = 560;
  const height = 880;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Outer studio background
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 0, width, height);

  const paperX = 36;
  const paperY = 24;
  const paperW = width - 72;
  const paperH = height - 48;
  drawThermalPaper(ctx, paperX, paperY, paperW, paperH);

  const left = paperX + 28;
  const right = paperX + paperW - 28;
  const center = width / 2;
  const contentW = right - left;
  const mono = '"JetBrains Mono", "Courier New", Courier, monospace';

  let y = paperY + 46;

  // Hotel Header (Centered Thermal Style)
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0f172a';
  ctx.font = `800 22px ${mono}`;
  ctx.fillText(String(hotelName).toUpperCase(), center, y);
  y += 24;

  ctx.fillStyle = '#475569';
  ctx.font = `500 13px ${mono}`;
  ctx.fillText(`24/7 Front Desk: ${hotelPhone}`, center, y);
  y += 22;

  drawDashedLine(ctx, left, right, y);
  y += 24;

  ctx.fillStyle = '#0f172a';
  ctx.font = `700 15px ${mono}`;
  ctx.fillText('DRIVER ALLOCATION SLIP', center, y);
  y += 20;

  drawDashedLine(ctx, left, right, y);
  y += 26;

  const drawKeyVal = (label, value, bold = false) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#475569';
    ctx.font = `600 13px ${mono}`;
    ctx.fillText(label, left, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#0f172a';
    ctx.font = `${bold ? '800' : '600'} 14px ${mono}`;
    ctx.fillText(String(value || '—'), right, y);
    y += 25;
  };

  drawKeyVal('SLIP NO', `#${trip.code || trip.id}`, true);
  drawKeyVal('DATE', trip.tripDate || '—');
  drawKeyVal('TIME', trip.dispatchTime || '—');
  drawKeyVal('ROOM NO', `Room ${trip.roomNumber || '—'}`, true);

  y += 2;
  drawDashedLine(ctx, left, right, y);
  y += 26;

  drawKeyVal('GUEST', trip.guestName || 'Valued Guest', true);
  if (trip.guestPhone) {
    drawKeyVal('GUEST MOB', trip.guestPhone);
  }

  y += 2;
  drawDashedLine(ctx, left, right, y);
  y += 26;

  drawKeyVal('CAR NO', trip.vehicleInfo || 'Hotel Cab', true);
  drawKeyVal('DRIVER', trip.driverName || 'Assigned Driver', true);
  drawKeyVal('DRIVER MOB', driverPhone || '—');
  drawKeyVal('SERVICE', trip.tripType || 'Pickup / Drop');

  y += 2;
  drawDashedLine(ctx, left, right, y);
  y += 24;

  // Wrapped Pickup & Drop lines
  const drawWrappedField = (label, val) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#475569';
    ctx.font = `700 12px ${mono}`;
    ctx.fillText(label, left, y);
    y += 18;

    ctx.fillStyle = '#0f172a';
    ctx.font = `600 14px ${mono}`;
    const lines = wrapText(ctx, val || '—', contentW);
    for (const ln of lines.slice(0, 2)) {
      ctx.fillText(ln, left, y);
      y += 20;
    }
    y += 6;
  };

  drawWrappedField('PICKUP LOCATION:', trip.pickupLocation);
  drawWrappedField('DROP LOCATION:', trip.dropLocation);
  if (trip.notes) {
    drawWrappedField('FLIGHT / TRAIN / NOTES:', trip.notes);
  }

  drawDashedLine(ctx, left, right, y, true);
  y += 32;

  // Fare / Total row
  const isChargeable = trip.isFree === false && Number(trip.amount) > 0;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0f172a';
  ctx.font = `800 16px ${mono}`;
  ctx.fillText(
    isChargeable ? `CAB FARE (${trip.paymentMode || 'Cash'})` : 'CAB FARE',
    left,
    y
  );

  ctx.textAlign = 'right';
  ctx.font = `800 20px ${mono}`;
  ctx.fillText(isChargeable ? formatINR(trip.amount) : 'FREE', right, y);
  y += 22;

  drawDashedLine(ctx, left, right, y);
  y += 26;

  // Barcode-style decorative bars
  ctx.fillStyle = '#0f172a';
  const barStartX = center - 110;
  for (let i = 0; i < 44; i += 1) {
    const bw = (i * 7 + 3) % 4 === 0 ? 3 : 1.5;
    if (i % 3 !== 2) {
      ctx.fillRect(barStartX + i * 5, y, bw, 28);
    }
  }
  y += 46;

  ctx.textAlign = 'center';
  ctx.fillStyle = '#475569';
  ctx.font = `600 12px ${mono}`;
  ctx.fillText(`THANK YOU FOR STAYING AT ${String(hotelName).toUpperCase()}`, center, y);
  y += 18;
  ctx.fillText('HAVE A SAFE & COMFORTABLE JOURNEY', center, y);

  const dataUrl = canvas.toDataURL('image/png');
  const blob = await new Promise((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png')
  );
  return { dataUrl, blob };
}
