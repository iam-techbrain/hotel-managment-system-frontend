import React, { useState, useMemo } from 'react';
import {
  FileSpreadsheet,
  Printer,
  BedDouble,
  Car,
  UtensilsCrossed,
  IndianRupee,
  Search,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import DateFilterBar from '@/components/DateFilterBar';
import { matchesDateRange } from '@/lib/dateFilter';
import { TODAY_ISO, formatINR, formatShortDate } from '@/data/mockHotelData';

function csvEscape(val) {
  const str = String(val ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadCsv(filename, headers, rows) {
  const csvLines = [
    headers.map(csvEscape).join(','),
    ...rows.map((r) => r.map(csvEscape).join(',')),
  ];
  const blob = new Blob([`\uFEFF${csvLines.join('\r\n')}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ReportsView({
  bookings = [],
  driverTrips = [],
  diningOrders = [],
  pmsSettings,
}) {
  const [dateFilter, setDateFilter] = useState({
    mode: 'today',
    customDate: '',
    fromDate: TODAY_ISO,
    toDate: TODAY_ISO,
  });
  const [reportTab, setReportTab] = useState('unified'); // 'unified' | 'drivers' | 'restaurant'
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings
      .filter((b) => matchesDateRange(b.checkIn, dateFilter))
      .filter((b) => {
        if (!q) return true;
        return (
          String(b.id || '').toLowerCase().includes(q) ||
          String(b.guestName || '').toLowerCase().includes(q) ||
          String(b.roomNumber || '').toLowerCase().includes(q) ||
          String(b.eventName || '').toLowerCase().includes(q)
        );
      });
  }, [bookings, dateFilter, searchQuery]);

  const filteredTrips = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return driverTrips
      .filter((t) => matchesDateRange(t.tripDate, dateFilter))
      .filter((t) => {
        if (!q) return true;
        return (
          String(t.id || '').toLowerCase().includes(q) ||
          String(t.driverName || '').toLowerCase().includes(q) ||
          String(t.guestName || '').toLowerCase().includes(q) ||
          String(t.roomNumber || '').toLowerCase().includes(q)
        );
      });
  }, [driverTrips, dateFilter, searchQuery]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return diningOrders
      .filter((o) => matchesDateRange(o.orderDate || TODAY_ISO, dateFilter))
      .filter((o) => {
        if (!q) return true;
        return (
          String(o.id || '').toLowerCase().includes(q) ||
          String(o.guestName || '').toLowerCase().includes(q) ||
          String(o.roomNumber || '').toLowerCase().includes(q) ||
          String(o.orderFor || '').toLowerCase().includes(q)
        );
      });
  }, [diningOrders, dateFilter, searchQuery]);

  const unifiedRows = useMemo(() => {
    return filteredBookings.map((b) => {
      const linkedTrips = driverTrips.filter(
        (t) =>
          (t.bookingId === b.id ||
            (!t.bookingId && b.roomNumber && t.roomNumber === b.roomNumber)) &&
          t.status !== 'Cancelled'
      );
      const driverAmt = linkedTrips.reduce(
        (sum, t) =>
          sum + (t.isFree === false ? Math.max(0, Number(t.amount) || 0) : 0),
        0
      );

      const linkedOrders = diningOrders.filter(
        (o) =>
          (o.bookingId === b.id ||
            (!o.bookingId && b.roomNumber && o.roomNumber === b.roomNumber)) &&
          o.status !== 'Cancelled'
      );
      const restaurantAmt = linkedOrders.reduce(
        (sum, o) => sum + Math.max(0, Number(o.totalAmount) || 0),
        0
      );

      const roomAmt = b.status === 'Cancelled' ? 0 : Number(b.amount || 0);
      return {
        booking: b,
        driverCount: linkedTrips.length,
        driverAmt,
        restaurantCount: linkedOrders.length,
        restaurantAmt,
        roomAmt,
        combinedTotal: roomAmt + driverAmt + restaurantAmt,
      };
    });
  }, [filteredBookings, driverTrips, diningOrders]);

  const kpis = useMemo(() => {
    const roomRevenue = filteredBookings
      .filter((b) => b.status !== 'Cancelled')
      .reduce((sum, b) => sum + Number(b.amount || 0), 0);
    const driverRevenue = filteredTrips
      .filter((t) => t.status !== 'Cancelled' && t.isFree === false)
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);
    const restaurantRevenue = filteredOrders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    return {
      roomRevenue,
      driverRevenue,
      restaurantRevenue,
      grandTotal: roomRevenue + driverRevenue + restaurantRevenue,
    };
  }, [filteredBookings, filteredTrips, filteredOrders]);

  const handleDownloadExcel = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    if (reportTab === 'unified') {
      downloadCsv(
        `hotel-unified-report-${stamp}.csv`,
        [
          'Booking ID',
          'Type',
          'Room / Hall',
          'Guest / Event',
          'Phone',
          'Check-In',
          'Check-Out',
          'Room Amount (INR)',
          'Driver Trips',
          'Driver Amount (INR)',
          'Restaurant Orders',
          'Restaurant Amount (INR)',
          'Combined Total (INR)',
          'Payment Status',
          'Booking Status',
        ],
        unifiedRows.map((r) => [
          r.booking.id,
          r.booking.bookingKind === 'hall' ? 'Hall' : 'Room',
          r.booking.roomNumber,
          r.booking.eventName || r.booking.guestName,
          r.booking.phone,
          r.booking.checkIn,
          r.booking.checkOut,
          r.roomAmt,
          r.driverCount,
          r.driverAmt,
          r.restaurantCount,
          r.restaurantAmt,
          r.combinedTotal,
          r.booking.paymentStatus,
          r.booking.status,
        ])
      );
    } else if (reportTab === 'drivers') {
      downloadCsv(
        `driver-bookings-report-${stamp}.csv`,
        [
          'Trip ID',
          'Booking ID',
          'Date',
          'Time',
          'Driver',
          'Vehicle',
          'Room',
          'Guest',
          'Trip Type',
          'Pickup',
          'Drop',
          'Billing',
          'Amount (INR)',
          'Status',
        ],
        filteredTrips.map((t) => [
          t.id,
          t.bookingId || '',
          t.tripDate,
          t.dispatchTime,
          t.driverName,
          t.vehicleInfo,
          t.roomNumber,
          t.guestName,
          t.tripType,
          t.pickupLocation,
          t.dropLocation,
          t.isFree === false ? 'Chargeable' : 'Free',
          t.isFree === false ? Number(t.amount || 0) : 0,
          t.status,
        ])
      );
    } else {
      downloadCsv(
        `restaurant-orders-report-${stamp}.csv`,
        [
          'Order ID',
          'Booking ID',
          'Date',
          'Time',
          'Location',
          'Guest',
          'Items',
          'Total Amount (INR)',
          'Payment Status',
          'Order Status',
        ],
        filteredOrders.map((o) => [
          o.id,
          o.bookingId || '',
          o.orderDate || TODAY_ISO,
          o.orderTime,
          o.orderFor,
          o.guestName,
          Array.isArray(o.items)
            ? o.items.map((i) => `${i.name} x${i.qty}`).join('; ')
            : '',
          o.totalAmount,
          o.paymentStatus,
          o.status,
        ])
      );
    }
    toast.success('Excel (CSV) report downloaded!');
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="invoice-printable space-y-6">
      {/* Header & Export Actions */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight">
            {pmsSettings?.hotelName || 'Hotel Delta Dream'} — Complete Reports
          </h2>
          <p className="text-xs text-muted-foreground">
            Date-wise Room/Hall Bookings, Driver Trips &amp; Restaurant Orders report with Excel &amp; PDF export
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={handleDownloadExcel}
            className="gap-1.5 text-xs"
          >
            <FileSpreadsheet className="size-4 text-emerald-600" />
            Download Excel (.csv)
          </Button>
          <Button
            size="sm"
            onClick={handlePrintPdf}
            className="gap-1.5 text-xs"
          >
            <Printer className="size-4" />
            Download / Print PDF
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <Card className="no-print py-3.5">
        <CardContent className="flex flex-wrap items-center justify-between gap-3 px-4">
          <DateFilterBar
            filter={dateFilter}
            onChange={setDateFilter}
            rangeMode={true}
          />
          <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search booking, guest, room, driver..."
              className="h-8 pl-8 text-xs"
            />
          </div>
        </CardContent>
      </Card>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="font-semibold uppercase">Room &amp; Hall</span>
              <BedDouble className="size-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold">{formatINR(kpis.roomRevenue)}</p>
            <p className="text-xs text-muted-foreground">
              {filteredBookings.length} bookings in selected period
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="font-semibold uppercase">Driver Bookings</span>
              <Car className="size-4 text-amber-500" />
            </div>
            <p className="mt-2 text-2xl font-bold">{formatINR(kpis.driverRevenue)}</p>
            <p className="text-xs text-muted-foreground">
              {filteredTrips.length} trips ({filteredTrips.filter((t) => t.isFree === false).length} billable)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="font-semibold uppercase">Restaurant Orders</span>
              <UtensilsCrossed className="size-4 text-emerald-500" />
            </div>
            <p className="mt-2 text-2xl font-bold">
              {formatINR(kpis.restaurantRevenue)}
            </p>
            <p className="text-xs text-muted-foreground">
              {filteredOrders.length} orders in selected period
            </p>
          </CardContent>
        </Card>

        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-primary">
              <span className="font-semibold uppercase">Combined Revenue</span>
              <IndianRupee className="size-4" />
            </div>
            <p className="mt-2 text-2xl font-bold">{formatINR(kpis.grandTotal)}</p>
            <p className="text-xs text-muted-foreground">
              Rooms + Driver + Restaurant total
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Report Tables */}
      <Tabs value={reportTab} onValueChange={setReportTab}>
        <TabsList className="no-print">
          <TabsTrigger value="unified" className="text-xs">
            Unified Booking Report ({unifiedRows.length})
          </TabsTrigger>
          <TabsTrigger value="drivers" className="text-xs">
            Driver Bookings ({filteredTrips.length})
          </TabsTrigger>
          <TabsTrigger value="restaurant" className="text-xs">
            Restaurant Orders ({filteredOrders.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="unified" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">
                Unified Hotel Booking Report (Room + Driver + Restaurant)
              </CardTitle>
              <CardDescription>
                Complete per-booking breakdown including linked cab &amp; dining charges
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Booking &amp; Guest</TableHead>
                      <TableHead>Room / Dates</TableHead>
                      <TableHead className="text-right">Room / Hall</TableHead>
                      <TableHead className="text-right">Driver</TableHead>
                      <TableHead className="text-right">Restaurant</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {unifiedRows.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={7}
                          className="py-8 text-center text-xs text-muted-foreground"
                        >
                          No bookings found for selected date filter.
                        </TableCell>
                      </TableRow>
                    ) : (
                      unifiedRows.map((r) => (
                        <TableRow key={r.booking.id}>
                          <TableCell>
                            <div className="font-mono text-xs font-semibold">
                              #{r.booking.id}
                            </div>
                            <div className="text-xs font-medium">
                              {r.booking.eventName || r.booking.guestName}
                            </div>
                            <div className="text-[11px] text-muted-foreground">
                              {r.booking.phone}
                            </div>
                          </TableCell>
                          <TableCell className="text-xs">
                            <div className="font-semibold">
                              Room {r.booking.roomNumber} ({r.booking.roomType})
                            </div>
                            <div className="text-muted-foreground">
                              {formatShortDate(r.booking.checkIn)} &rarr;{' '}
                              {formatShortDate(r.booking.checkOut)}
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-mono text-xs font-semibold">
                            {formatINR(r.roomAmt)}
                          </TableCell>
                          <TableCell className="text-right font-mono text-xs">
                            <div>{formatINR(r.driverAmt)}</div>
                            <div className="text-[10px] text-muted-foreground">
                              {r.driverCount} trips
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-mono text-xs">
                            <div>{formatINR(r.restaurantAmt)}</div>
                            <div className="text-[10px] text-muted-foreground">
                              {r.restaurantCount} orders
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-mono text-xs font-bold text-primary">
                            {formatINR(r.combinedTotal)}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-[10px]">
                              {r.booking.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="drivers" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Driver Bookings Report</CardTitle>
              <CardDescription>
                All cab/pickup dispatches for selected dates
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Trip &amp; Date</TableHead>
                      <TableHead>Driver</TableHead>
                      <TableHead>Room &amp; Guest</TableHead>
                      <TableHead>Route</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTrips.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          className="py-8 text-center text-xs text-muted-foreground"
                        >
                          No driver trips found for selected date filter.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredTrips.map((t) => (
                        <TableRow key={t.id}>
                          <TableCell className="text-xs">
                            <div className="font-mono font-semibold">{t.id}</div>
                            <div className="text-muted-foreground">
                              {t.tripDate} • {t.dispatchTime}
                            </div>
                          </TableCell>
                          <TableCell className="text-xs">
                            <div className="font-semibold">{t.driverName}</div>
                            <div className="text-muted-foreground">{t.vehicleInfo}</div>
                          </TableCell>
                          <TableCell className="text-xs">
                            Room {t.roomNumber} — {t.guestName}
                          </TableCell>
                          <TableCell className="max-w-xs truncate text-xs">
                            {t.pickupLocation} &rarr; {t.dropLocation}
                          </TableCell>
                          <TableCell className="text-right font-mono text-xs font-semibold">
                            {t.isFree === false ? formatINR(t.amount) : 'Free'}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-[10px]">
                              {t.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="restaurant" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Restaurant Orders Report</CardTitle>
              <CardDescription>
                All cafeteria &amp; room-service orders for selected dates
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order &amp; Date</TableHead>
                      <TableHead>Location &amp; Guest</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOrders.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          className="py-8 text-center text-xs text-muted-foreground"
                        >
                          No restaurant orders found for selected date filter.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredOrders.map((o) => (
                        <TableRow key={o.id}>
                          <TableCell className="text-xs">
                            <div className="font-mono font-semibold">{o.id}</div>
                            <div className="text-muted-foreground">
                              {o.orderDate || TODAY_ISO} • {o.orderTime}
                            </div>
                          </TableCell>
                          <TableCell className="text-xs">
                            <div className="font-semibold">{o.orderFor}</div>
                            <div className="text-muted-foreground">{o.guestName}</div>
                          </TableCell>
                          <TableCell className="max-w-xs truncate text-xs">
                            {Array.isArray(o.items)
                              ? o.items.map((i) => `${i.qty}x ${i.name}`).join(', ')
                              : '—'}
                          </TableCell>
                          <TableCell className="text-right font-mono text-xs font-semibold">
                            {formatINR(o.totalAmount)}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-[10px]">
                              {o.paymentStatus}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-[10px]">
                              {o.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
