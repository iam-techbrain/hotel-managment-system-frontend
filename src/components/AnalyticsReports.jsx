import React, { useMemo } from 'react';
import {
  TrendingUp,
  Percent,
  IndianRupee,
  Award,
  Download,
  BedDouble,
  UtensilsCrossed,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
} from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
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
  formatINR,
  formatShortDate,
} from '@/data/mockHotelData';

export default function AnalyticsReports({
  rooms,
  bookings,
  channels = [],
  diningOrders = [],
  menuItems = [],
}) {
  const analytics = useMemo(() => {
    const validBookings = bookings.filter((b) => b.status !== 'Cancelled');
    const totalRevenue = validBookings.reduce((sum, b) => sum + b.amount, 0);
    const totalNights = validBookings.reduce((sum, b) => sum + b.nights, 0);
    const adr = totalNights > 0 ? Math.round(totalRevenue / totalNights) : 0;

    const guestRooms = rooms.filter((r) => r.type !== 'Hall');
    const occupiedCount = guestRooms.filter((r) => r.status === 'Occupied').length;
    const paidBookings = validBookings.filter((b) => b.paymentStatus === 'Paid');
    const paidRevenue = paidBookings.reduce((sum, b) => sum + b.amount, 0);
    const pendingRevenue = totalRevenue - paidRevenue;
    const paidCount = paidBookings.length;

    const directRevenue = validBookings
      .filter((b) => b.channel === 'DIRECT')
      .reduce((sum, b) => sum + b.amount, 0);
    const directShare =
      totalRevenue > 0 ? Math.round((directRevenue / totalRevenue) * 100) : 0;

    const channelStats = channels.map((ch) => {
      const list = validBookings.filter(
        (b) => b.channel === ch.id || b.sourceLabel === ch.label
      );
      const gross = list.reduce((sum, b) => sum + b.amount, 0);
      const commission = Math.round(gross * (ch.commissionRate || 0));
      const net = gross - commission;
      return {
        ...ch,
        name: ch.label,
        bookingsCount: list.length,
        nightsSold: list.reduce((sum, b) => sum + b.nights, 0),
        gross,
        commission,
        net,
      };
    });

    const totalCommission = channelStats.reduce(
      (sum, c) => sum + c.commission,
      0
    );
    const totalNetPayout = totalRevenue - totalCommission;
    const blendedOtaFeePct =
      totalRevenue > 0
        ? ((totalCommission / totalRevenue) * 100).toFixed(1)
        : '0.0';

    const today = new Date();
    const trendData = Array.from({ length: 7 }, (_, idx) => {
      const dt = new Date(today);
      dt.setDate(today.getDate() - (6 - idx));
      const iso = dt.toISOString().slice(0, 10);
      let otaRev = 0;
      let directRev = 0;
      const occupiedRoomNums = new Set();

      validBookings.forEach((b) => {
        const isActiveOnDay =
          b.checkIn === iso || (b.checkIn <= iso && b.checkOut > iso);
        if (!isActiveOnDay) return;
        const perNight = Math.round((b.amount || 0) / Math.max(1, b.nights || 1));
        if (b.channel === 'DIRECT') {
          directRev += perNight;
        } else {
          otaRev += perNight;
        }
        if (b.roomType !== 'Hall' && b.roomNumber) {
          occupiedRoomNums.add(b.roomNumber);
        }
      });

      const occPct =
        guestRooms.length > 0
          ? Math.min(100, Math.round((occupiedRoomNums.size / guestRooms.length) * 100))
          : 0;

      return {
        date: formatShortDate(iso),
        otaRev,
        directRev,
        occupancy: occPct,
      };
    });

    const categoryStats = ['Deluxe', 'Premium Deluxe'].map((cat) => {
      const catRooms = rooms.filter((r) => r.type === cat);
      const catOccupied = catRooms.filter((r) => r.status === 'Occupied').length;
      const catBookings = validBookings.filter((b) => b.roomType === cat);
      const catRevenue = catBookings.reduce((sum, b) => sum + b.amount, 0);
      const revenueShare =
        totalRevenue > 0 ? Math.round((catRevenue / totalRevenue) * 100) : 0;

      const prices = catRooms
        .map((r) => Number(r.pricePerNight) || 0)
        .filter((p) => p > 0);
      const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
      const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;
      const rateRange =
        prices.length === 0
          ? 'No rooms added'
          : minPrice === maxPrice
            ? `${formatINR(minPrice)} / night`
            : `${formatINR(minPrice)} – ${formatINR(maxPrice)} / night`;

      return {
        category: cat,
        rateRange,
        inventory: catRooms.length,
        occupied: catOccupied,
        occupancyPct:
          catRooms.length > 0
            ? Math.round((catOccupied / catRooms.length) * 100)
            : 0,
        bookings: catBookings.length,
        revenue: catRevenue,
        revenueShare,
      };
    });

    const validOrders = diningOrders.filter((o) => o.status !== 'Cancelled');
    const cafeteriaRevenue = validOrders.reduce(
      (sum, o) => sum + (Number(o.totalAmount) || 0),
      0
    );
    const cafeteriaPaidRevenue = validOrders
      .filter((o) => o.paymentStatus === 'Paid')
      .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
    const cafeteriaPendingRevenue = cafeteriaRevenue - cafeteriaPaidRevenue;
    const servedOrdersCount = validOrders.filter(
      (o) => o.status === 'Served'
    ).length;

    const dishTally = {};
    validOrders.forEach((ord) => {
      (ord.items || []).forEach((it) => {
        const key = it.name || 'Dish';
        if (!dishTally[key]) {
          dishTally[key] = { name: key, qty: 0, revenue: 0 };
        }
        const q = Number(it.qty) || 1;
        dishTally[key].qty += q;
        dishTally[key].revenue += (Number(it.price) || 0) * q;
      });
    });
    const topDishes = Object.values(dishTally)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    return {
      totalRevenue,
      totalNights,
      adr,
      paidRevenue,
      pendingRevenue,
      paidCount,
      directRevenue,
      directShare,
      totalCommission,
      totalNetPayout,
      blendedOtaFeePct,
      guestRoomsCount: guestRooms.length,
      trendData,
      channelStats,
      categoryStats,
      cafeteria: {
        totalOrders: validOrders.length,
        servedOrdersCount,
        totalRevenue: cafeteriaRevenue,
        paidRevenue: cafeteriaPaidRevenue,
        pendingRevenue: cafeteriaPendingRevenue,
        menuCount: menuItems.length,
        topDishes,
      },
    };
  }, [rooms, bookings, channels, diningOrders, menuItems]);

  const handleExportCsv = () => {
    const headers = [
      'Channel',
      'Bookings',
      'Nights Sold',
      'Gross Revenue (INR)',
      'OTA Commission (INR)',
      'Net Payout (INR)',
    ];
    const rows = analytics.channelStats.map((c) => [
      c.name,
      c.bookingsCount,
      c.nightsSold,
      c.gross,
      c.commission,
      c.net,
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'hotel-delta-dream-channel-performance.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight">
            Analytics &amp; Reports
          </h2>
          <p className="text-xs text-muted-foreground">
            Revenue performance &amp; channel settlement summary
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleExportCsv}
          className="gap-2 text-xs"
        >
          <Download className="size-4 text-muted-foreground" />
          Export CSV
        </Button>
      </div>

      {/* Top Hospitality KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1: ADR */}
        <Card className="justify-between gap-4 py-5 transition-shadow hover:shadow-md">
          <CardContent className="px-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Avg Daily Rate (ADR)
              </span>
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <IndianRupee className="size-4" />
              </div>
            </div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <p className="text-3xl font-bold tracking-tight">
                {formatINR(analytics.adr)}
              </p>
              <span className="text-xs font-medium text-muted-foreground">
                / night
              </span>
            </div>
          </CardContent>
          <CardFooter className="justify-between border-t px-5 pt-3 text-xs">
            <span className="text-muted-foreground">Total nights sold</span>
            <Badge
              variant="outline"
              className="rounded-full border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300"
            >
              {analytics.totalNights} nights
            </Badge>
          </CardFooter>
        </Card>

        {/* Card 2: Collected Revenue (Paid vs Pending) */}
        <Card className="justify-between gap-4 py-5 transition-shadow hover:shadow-md">
          <CardContent className="px-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Collected (Paid)
              </span>
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
                <TrendingUp className="size-4" />
              </div>
            </div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <p className="text-3xl font-bold tracking-tight">
                {formatINR(analytics.paidRevenue)}
              </p>
              <span className="text-xs font-medium text-muted-foreground">
                {analytics.paidCount} paid
              </span>
            </div>
          </CardContent>
          <CardFooter className="justify-between border-t px-5 pt-3 text-xs">
            <span className="text-muted-foreground">Pending / Pay at Hotel</span>
            <span className="font-semibold text-amber-600 dark:text-amber-400">
              {formatINR(analytics.pendingRevenue)}
            </span>
          </CardFooter>
        </Card>

        {/* Card 3: Direct Share */}
        <Card className="justify-between gap-4 border-emerald-200/90 bg-emerald-50/40 py-5 transition-shadow hover:shadow-md dark:border-emerald-500/30 dark:bg-emerald-950/20">
          <CardContent className="px-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                Direct Booking Share
              </span>
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                <Award className="size-4" />
              </div>
            </div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <p className="text-3xl font-bold tracking-tight text-emerald-700 dark:text-emerald-400">
                {analytics.directShare}%
              </p>
              <span className="text-xs font-semibold text-emerald-700/80 dark:text-emerald-300/80">
                0% commission
              </span>
            </div>
          </CardContent>
          <CardFooter className="justify-between border-t border-emerald-200/70 px-5 pt-3 text-xs dark:border-emerald-500/20">
            <span className="text-emerald-800/80 dark:text-emerald-300/80">
              Direct revenue
            </span>
            <span className="font-bold text-emerald-800 dark:text-emerald-300">
              {formatINR(analytics.directRevenue)}
            </span>
          </CardFooter>
        </Card>

        {/* Card 4: OTA Commissions */}
        <Card className="justify-between gap-4 py-5 transition-shadow hover:shadow-md">
          <CardContent className="px-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                OTA Commissions
              </span>
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400">
                <Percent className="size-4" />
              </div>
            </div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <p className="text-3xl font-bold tracking-tight">
                {formatINR(analytics.totalCommission)}
              </p>
            </div>
          </CardContent>
          <CardFooter className="justify-between border-t px-5 pt-3 text-xs">
            <span className="text-muted-foreground">Blended OTA fee</span>
            <span className="font-semibold text-rose-600 dark:text-rose-400">
              {analytics.blendedOtaFeePct}%
            </span>
          </CardFooter>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-sm">7-Day Revenue Split</CardTitle>
              <CardDescription className="text-xs">
                OTA vs Direct revenue (₹)
              </CardDescription>
            </div>
            <Badge variant="secondary" className="text-[11px]">
              Last 7 Days
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.trendData} barGap={4}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="var(--border)"
                  />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(val) => `₹${Math.round(val / 1000)}k`}
                    tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                    axisLine={false}
                    tickLine={false}
                    width={44}
                  />
                  <Tooltip
                    formatter={(value) => formatINR(value)}
                    contentStyle={{
                      backgroundColor: 'var(--popover)',
                      color: 'var(--popover-foreground)',
                      borderRadius: '0.75rem',
                      border: '1px solid var(--border)',
                      fontSize: '12px',
                    }}
                  />
                  <Legend
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
                  />
                  <Bar
                    dataKey="otaRev"
                    name="OTA Channels"
                    fill="#4f46e5"
                    radius={[5, 5, 0, 0]}
                  />
                  <Bar
                    dataKey="directRev"
                    name="Direct / Walk-in"
                    fill="#059669"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-sm">
                7-Day Occupancy Velocity
              </CardTitle>
              <CardDescription className="text-xs">
                Nightly occupancy rate (%)
              </CardDescription>
            </div>
            <Badge
              variant="outline"
              className="border-sky-200 bg-sky-50 text-[11px] text-sky-700 dark:border-sky-500/30 dark:bg-sky-950/50 dark:text-sky-300"
            >
              {analytics.guestRoomsCount} Rooms
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.trendData}>
                  <defs>
                    <linearGradient id="occGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="#0284c7"
                        stopOpacity={0.25}
                      />
                      <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="var(--border)"
                  />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tickFormatter={(val) => `${val}%`}
                    tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                    axisLine={false}
                    tickLine={false}
                    width={42}
                  />
                  <Tooltip
                    formatter={(value) => `${value}%`}
                    contentStyle={{
                      backgroundColor: 'var(--popover)',
                      color: 'var(--popover-foreground)',
                      borderRadius: '0.75rem',
                      border: '1px solid var(--border)',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="occupancy"
                    name="Occupancy %"
                    stroke="#0284c7"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#occGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: Channel Settlement Ledger & Room Category Performance */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="gap-0 overflow-hidden py-0 lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between border-b px-5 py-4">
            <div>
              <CardTitle className="text-sm">Channel Net Settlement</CardTitle>
              <CardDescription className="text-xs">
                Gross revenue vs OTA commission
              </CardDescription>
            </div>
            <Badge
              variant="outline"
              className="border-emerald-200 bg-emerald-50 text-xs font-bold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300"
            >
              Net: {formatINR(analytics.totalNetPayout)}
            </Badge>
          </CardHeader>

          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="px-4 text-[11px] font-semibold uppercase tracking-wider">
                  Channel
                </TableHead>
                <TableHead className="px-3 text-right text-[11px] font-semibold uppercase tracking-wider">
                  Nights
                </TableHead>
                <TableHead className="px-3 text-right text-[11px] font-semibold uppercase tracking-wider">
                  Gross
                </TableHead>
                <TableHead className="px-3 text-right text-[11px] font-semibold uppercase tracking-wider">
                  Fee
                </TableHead>
                <TableHead className="px-4 text-right text-[11px] font-semibold uppercase tracking-wider">
                  Net Payout
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {analytics.channelStats.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="py-8 text-center text-xs text-muted-foreground"
                  >
                    No channel distributors added yet. Add channels from Settings &amp; Channels.
                  </TableCell>
                </TableRow>
              ) : (
                analytics.channelStats.map((ch) => (
                  <TableRow key={ch.id}>
                    <TableCell className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium">
                        <span
                          className="size-2 rounded-full"
                          style={{ backgroundColor: ch.color || '#4f46e5' }}
                        />
                        {ch.name}
                      </span>
                    </TableCell>
                    <TableCell className="px-3 py-3 text-right text-xs font-medium text-muted-foreground">
                      {ch.nightsSold}
                    </TableCell>
                    <TableCell className="px-3 py-3 text-right text-xs font-semibold">
                      {formatINR(ch.gross)}
                    </TableCell>
                    <TableCell className="px-3 py-3 text-right text-xs font-medium text-rose-600 dark:text-rose-400">
                      {ch.commission > 0
                        ? `-${formatINR(ch.commission)}`
                        : '₹0'}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      {formatINR(ch.net)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell className="px-4 py-3 text-xs font-bold">
                  Total
                </TableCell>
                <TableCell className="px-3 py-3 text-right text-xs font-bold">
                  {analytics.totalNights}
                </TableCell>
                <TableCell className="px-3 py-3 text-right text-xs font-bold">
                  {formatINR(analytics.totalRevenue)}
                </TableCell>
                <TableCell className="px-3 py-3 text-right text-xs font-bold text-rose-600 dark:text-rose-400">
                  -{formatINR(analytics.totalCommission)}
                </TableCell>
                <TableCell className="px-4 py-3 text-right text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  {formatINR(analytics.totalNetPayout)}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </Card>

        <Card className="gap-0 overflow-hidden py-0 lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between border-b px-5 py-4">
            <div>
              <CardTitle className="text-sm">
                Room Category Performance
              </CardTitle>
              <CardDescription className="text-xs">
                Occupancy &amp; revenue by tier
              </CardDescription>
            </div>
            <BedDouble className="size-4 text-primary" />
          </CardHeader>

          <CardContent className="flex flex-1 flex-col justify-center gap-4 p-5">
            {analytics.categoryStats.map((item) => (
              <div
                key={item.category}
                className="rounded-xl border bg-muted/30 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold">{item.category}</span>
                      <Badge variant="outline" className="rounded-md text-[11px]">
                        {item.bookings} bookings
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {item.rateRange}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-base font-bold">
                      {formatINR(item.revenue)}
                    </span>
                    <p className="text-[11px] font-medium text-primary">
                      {item.revenueShare}% rev share
                    </p>
                  </div>
                </div>

                <div className="mt-3.5 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-muted-foreground">
                      Live Occupancy ({item.occupied} / {item.inventory} rooms)
                    </span>
                    <span className="font-bold">{item.occupancyPct}%</span>
                  </div>
                  <Progress value={item.occupancyPct} className="h-2" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Cafeteria & Dining Performance Report */}
      <Card className="shadow-xs">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b px-5 py-4">
          <div>
            <CardTitle className="flex items-center gap-2 text-sm">
              <UtensilsCrossed className="size-4 text-primary" />
              Cafeteria &amp; Dining Report
            </CardTitle>
            <CardDescription className="text-xs">
              Live food orders, paid vs room-bill revenue, and top selling dishes
            </CardDescription>
          </div>
          <Badge variant="secondary" className="text-xs">
            {analytics.cafeteria.menuCount} Menu Items
          </Badge>
        </CardHeader>

        <CardContent className="space-y-5 p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border bg-muted/30 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Total Orders
              </p>
              <p className="mt-1 text-2xl font-bold">
                {analytics.cafeteria.totalOrders}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {analytics.cafeteria.servedOrdersCount} served
              </p>
            </div>

            <div className="rounded-xl border bg-muted/30 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Cafeteria Revenue
              </p>
              <p className="mt-1 text-2xl font-bold">
                {formatINR(analytics.cafeteria.totalRevenue)}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                All valid food orders
              </p>
            </div>

            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-3.5 dark:border-emerald-500/30 dark:bg-emerald-950/20">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                Dining Paid (Cash/UPI)
              </p>
              <p className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                {formatINR(analytics.cafeteria.paidRevenue)}
              </p>
              <p className="mt-0.5 text-xs text-emerald-700/80 dark:text-emerald-300/80">
                Collected directly
              </p>
            </div>

            <div className="rounded-xl border bg-muted/30 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Room Bill / Pending
              </p>
              <p className="mt-1 text-2xl font-bold text-amber-600 dark:text-amber-400">
                {formatINR(analytics.cafeteria.pendingRevenue)}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Added to room or pending
              </p>
            </div>
          </div>

          <div>
            <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Top Selling Dishes
            </h4>
            {analytics.cafeteria.topDishes.length === 0 ? (
              <div className="rounded-lg border border-dashed py-6 text-center text-xs text-muted-foreground">
                No cafeteria orders placed yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {analytics.cafeteria.topDishes.map((dish, idx) => (
                  <div
                    key={dish.name}
                    className="flex items-center justify-between rounded-lg border bg-background px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold">
                        #{idx + 1} {dish.name}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {dish.qty} {dish.qty === 1 ? 'plate/item' : 'plates/items'} sold
                      </p>
                    </div>
                    <span className="ml-2 shrink-0 font-bold text-primary">
                      {formatINR(dish.revenue)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
