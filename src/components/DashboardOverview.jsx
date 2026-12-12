import React, { useMemo } from 'react';
import {
  CalendarCheck,
  BedDouble,
  DoorOpen,
  IndianRupee,
  TrendingUp,
  LogIn,
  LogOut,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  PartyPopper,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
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
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  CHANNELS,
  TODAY_ISO,
  formatINR,
  formatShortDate,
} from '@/data/mockHotelData';
import { ChannelBadge, PaymentStatusBadge } from '@/components/ChannelBadge';

const CHANNEL_ORDER = ['MMT', 'AGODA', 'GOIBIBO', 'BOOKING', 'DIRECT'];

// Cohesive Analytics palette (Indigo, Sky, Violet, Teal, Emerald) for charts & bars
const ANALYTICS_CHANNEL_COLORS = {
  MMT: {
    color: '#4f46e5', // Indigo 600
    barClass: 'bg-indigo-600',
  },
  AGODA: {
    color: '#7c3aed', // Violet 600
    barClass: 'bg-violet-600',
  },
  GOIBIBO: {
    color: '#0284c7', // Sky 600
    barClass: 'bg-sky-600',
  },
  BOOKING: {
    color: '#0ea5e9', // Sky 500
    barClass: 'bg-sky-500',
  },
  DIRECT: {
    color: '#059669', // Emerald 600
    barClass: 'bg-emerald-600',
  },
};

function filterBookingsByPeriod(bookings, dateFilter) {
  const activeOnly = bookings.filter((b) => b.status !== 'Cancelled');
  if (dateFilter === 'today') {
    return activeOnly.filter(
      (b) =>
        b.checkIn === TODAY_ISO ||
        b.checkOut === TODAY_ISO ||
        (b.checkIn <= TODAY_ISO &&
          b.checkOut > TODAY_ISO &&
          b.status === 'Checked-In')
    );
  }
  if (dateFilter === '7days') {
    return activeOnly.filter((b) => b.checkIn >= '2026-11-28');
  }
  return activeOnly;
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="gap-4 py-5">
            <CardHeader className="pb-0">
              <Skeleton className="h-4 w-28" />
            </CardHeader>
            <CardContent className="space-y-2">
              <Skeleton className="h-8 w-24" />
              <Skeleton className="h-3 w-36" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-44" />
          <Skeleton className="h-3 w-56" />
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-8">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full rounded-xl" />
            ))}
          </div>
          <div className="lg:col-span-4">
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function DashboardOverview({
  rooms,
  bookings,
  channels = [],
  dateFilter,
  isLoading = false,
  onCheckIn,
  onCheckOut,
  onNavigateTab,
  onSelectRoomByNumber,
  onOpenRoomBooking,
  onOpenHallBooking,
}) {
  const periodBookings = useMemo(
    () => filterBookingsByPeriod(bookings, dateFilter),
    [bookings, dateFilter]
  );

  const kpis = useMemo(() => {
    const guestRooms = rooms.filter((r) => r.type !== 'Hall');
    const totalRooms = guestRooms.length;
    const occupiedRooms = guestRooms.filter(
      (r) => r.status === 'Occupied'
    ).length;
    const reservedRooms = guestRooms.filter(
      (r) => r.status === 'Reserved'
    ).length;
    const availableRoomsList = guestRooms.filter(
      (r) => r.status === 'Available'
    );

    const availableBreakdown = {
      Deluxe: availableRoomsList.filter((r) => r.type === 'Deluxe').length,
      PremiumDeluxe: availableRoomsList.filter(
        (r) => r.type === 'Premium Deluxe'
      ).length,
    };

    const occupancyPct =
      totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

    const totalRevenue = periodBookings.reduce((sum, b) => sum + b.amount, 0);
    const paidRevenue = periodBookings
      .filter((b) => b.paymentStatus === 'Paid')
      .reduce((sum, b) => sum + b.amount, 0);
    const pendingRevenue = totalRevenue - paidRevenue;
    const directRevenue = periodBookings
      .filter((b) => b.channel === 'DIRECT')
      .reduce((sum, b) => sum + b.amount, 0);
    const otaRevenue = totalRevenue - directRevenue;

    const checkedInCount = periodBookings.filter(
      (b) => b.status === 'Checked-In'
    ).length;
    const periodTrend = `${checkedInCount} checked-in`;

    return {
      totalBookingsCount: periodBookings.length,
      periodTrend,
      totalRooms,
      occupiedRooms,
      reservedRooms,
      occupancyPct,
      availableCount: availableRoomsList.length,
      availableBreakdown,
      totalRevenue,
      paidRevenue,
      pendingRevenue,
      directRevenue,
      otaRevenue,
    };
  }, [rooms, periodBookings, dateFilter]);

  const channelBreakdown = useMemo(() => {
    const totalRev = periodBookings.reduce((sum, b) => sum + b.amount, 0);
    const totalCount = periodBookings.length;

    const hasDirectBookings = periodBookings.some((b) => b.channel === 'DIRECT');
    const hasDirectChannel = channels.some((c) => c.id === 'DIRECT');
    const list = [
      ...channels,
      ...(hasDirectBookings && !hasDirectChannel
        ? [
            {
              id: 'DIRECT',
              label: 'Direct / Walk-in',
              color: '#059669',
            },
          ]
        : []),
    ];

    return list.map((ch) => {
      const chBookings = periodBookings.filter(
        (b) => b.channel === ch.id || b.sourceLabel === ch.label
      );
      const revenue = chBookings.reduce((sum, b) => sum + b.amount, 0);
      const count = chBookings.length;
      const revShare = totalRev > 0 ? Math.round((revenue / totalRev) * 100) : 0;
      const countShare =
        totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;

      return {
        ...ch,
        name: ch.label,
        analyticsColor: ch.color || '#4f46e5',
        count,
        revenue,
        revShare,
        countShare,
      };
    });
  }, [periodBookings, channels]);

  const arrivalsToday = useMemo(
    () =>
      bookings.filter(
        (b) => b.checkIn === TODAY_ISO && b.status === 'Confirmed'
      ),
    [bookings]
  );

  const departuresToday = useMemo(
    () =>
      bookings.filter(
        (b) => b.checkOut === TODAY_ISO && b.status === 'Checked-In'
      ),
    [bookings]
  );

  const periodLabel =
    dateFilter === 'today'
      ? 'Today'
      : dateFilter === '7days'
        ? 'Last 7 Days'
        : 'This Month';

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* 1. Top KPI Summary Cards (4-Column Grid) */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1: Total Bookings */}
        <Card className="justify-between gap-4 py-5 transition-shadow hover:shadow-md">
          <CardContent className="px-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Total Bookings
              </p>
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <CalendarCheck className="size-4" />
              </div>
            </div>
            <div className="mt-2.5 flex items-baseline gap-2.5">
              <span className="text-3xl font-bold tracking-tight">
                {kpis.totalBookingsCount}
              </span>
              <Badge
                variant="outline"
                className="gap-1 rounded-full border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300"
              >
                <TrendingUp className="size-3" />
                {kpis.periodTrend}
              </Badge>
            </div>
          </CardContent>
          <CardFooter className="justify-between border-t px-5 pt-3 text-xs text-muted-foreground">
            <span>
              {channels.length > 0
                ? `${channels.length} Active Channels`
                : 'Direct & Walk-in'}
            </span>
            <span className="font-semibold text-foreground">{periodLabel}</span>
          </CardFooter>
        </Card>

        {/* Card 2: Occupancy Rate */}
        <Card className="justify-between gap-4 py-5 transition-shadow hover:shadow-md">
          <CardContent className="px-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Occupancy Rate
              </p>
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
                <BedDouble className="size-4" />
              </div>
            </div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight">
                {kpis.occupancyPct}%
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                {kpis.occupiedRooms}/{kpis.totalRooms} occupied
              </span>
            </div>
            <Progress
              value={kpis.occupancyPct}
              className="mt-3 h-1.5 bg-sky-500/15 [&_[data-slot=progress-indicator]]:bg-sky-600 dark:[&_[data-slot=progress-indicator]]:bg-sky-400"
            />
          </CardContent>
          <CardFooter className="justify-between border-t px-5 pt-3 text-xs text-muted-foreground">
            <span>+{kpis.reservedRooms} reserved today</span>
            <Badge
              variant="outline"
              className="border-sky-200 bg-sky-50 text-[11px] font-semibold text-sky-700 dark:border-sky-500/30 dark:bg-sky-950/50 dark:text-sky-300"
            >
              {kpis.totalRooms} Rooms
            </Badge>
          </CardFooter>
        </Card>

        {/* Card 3: Available Rooms Now */}
        <Card className="justify-between gap-4 border-emerald-200/90 bg-emerald-50/40 py-5 transition-shadow hover:shadow-md dark:border-emerald-500/30 dark:bg-emerald-950/20">
          <CardContent className="px-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                Available Rooms
              </p>
              <Button
                variant="secondary"
                size="icon"
                onClick={() => onNavigateTab('rooms')}
                className="size-9 bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300"
                title="Open Live Room Grid"
                aria-label="Open Live Room Grid"
              >
                <DoorOpen className="size-4" />
              </Button>
            </div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight text-emerald-700 dark:text-emerald-400">
                {kpis.availableCount}
              </span>
              <span className="text-xs font-semibold text-emerald-700/80 dark:text-emerald-300/80">
                Ready for check-in
              </span>
            </div>
          </CardContent>
          <CardFooter className="gap-1.5 border-t border-emerald-200/70 px-5 pt-3 dark:border-emerald-500/20">
            <Badge variant="outline" className="rounded-md bg-background text-[11px]">
              Deluxe: {kpis.availableBreakdown.Deluxe}
            </Badge>
            <Badge
              variant="outline"
              className="rounded-md border-primary/30 bg-background text-[11px] text-primary"
            >
              Prem. Deluxe: {kpis.availableBreakdown.PremiumDeluxe}
            </Badge>
          </CardFooter>
        </Card>

        {/* Card 4: Total Revenue (INR) */}
        <Card className="justify-between gap-4 py-5 transition-shadow hover:shadow-md">
          <CardContent className="px-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Total Revenue
              </p>
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <IndianRupee className="size-4" />
              </div>
            </div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight">
                {formatINR(kpis.totalRevenue)}
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                {periodLabel}
              </span>
            </div>
          </CardContent>
          <CardFooter className="justify-between gap-2 border-t px-5 pt-3 text-xs text-muted-foreground">
            <span>
              Paid:{' '}
              <strong className="font-semibold text-emerald-700 dark:text-emerald-400">
                {formatINR(kpis.paidRevenue)}
              </strong>
            </span>
            <span>
              Pending:{' '}
              <strong className="font-semibold text-amber-600 dark:text-amber-400">
                {formatINR(kpis.pendingRevenue)}
              </strong>
            </span>
          </CardFooter>
        </Card>
      </section>

      {/* Quick Booking Actions (Room & Hall) */}
      {(onOpenRoomBooking || onOpenHallBooking) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-5 py-3.5 shadow-xs">
          <div>
            <p className="text-sm font-semibold">Quick Booking</p>
            <p className="text-xs text-muted-foreground">
              Create a new guest room walk-in or banquet hall reservation
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {onOpenRoomBooking && (
              <Button
                type="button"
                size="sm"
                onClick={onOpenRoomBooking}
                className="gap-1.5"
              >
                <BedDouble className="size-4" />
                <span>Book Room</span>
              </Button>
            )}
            {onOpenHallBooking && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenHallBooking()}
                className="gap-1.5 border-primary/30 text-primary hover:bg-primary/10 hover:text-primary"
              >
                <PartyPopper className="size-4" />
                <span>Book Hall</span>
              </Button>
            )}
          </div>
        </div>
      )}

      {/* 2. OTA Channel Breakdown Section */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b pb-4">
          <div>
            <CardTitle className="text-base">Channel Distribution</CardTitle>
            <CardDescription>
              Bookings &amp; revenue share ({periodLabel})
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="border-emerald-200 bg-emerald-50 text-xs font-bold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300"
            >
              Total: {formatINR(kpis.totalRevenue)}
            </Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigateTab('bookings')}
              className="gap-1.5 text-xs"
            >
              <span>View All Channel Bookings</span>
              <ArrowUpRight className="size-3.5" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 pt-5">
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
            {channelBreakdown.map((ch) =>
              ch.revShare > 0 ? (
                <div
                  key={ch.id}
                  style={{
                    width: `${ch.revShare}%`,
                    backgroundColor: ch.analyticsColor,
                  }}
                  title={`${ch.name}: ${ch.revShare}% (${formatINR(ch.revenue)})`}
                  className="h-full border-r border-background/60 transition-all duration-500 last:border-r-0"
                />
              ) : null
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            <div className="space-y-3 lg:col-span-8">
              {channelBreakdown.length === 0 ? (
                <div className="rounded-xl border border-dashed py-8 text-center text-xs text-muted-foreground">
                  No channel distributors configured yet. Add channels from Settings &amp; Channels.
                </div>
              ) : (
                channelBreakdown.map((ch) => (
                  <div
                    key={ch.id}
                    className="rounded-xl border bg-muted/30 p-3.5 transition-colors hover:bg-muted/50"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full border bg-background px-2.5 py-0.5 text-xs font-medium">
                          <span
                            className="size-2 rounded-full"
                            style={{ backgroundColor: ch.analyticsColor }}
                          />
                          {ch.name}
                        </span>
                        <span className="text-xs font-medium text-muted-foreground">
                          {ch.count} {ch.count === 1 ? 'booking' : 'bookings'}
                        </span>
                      </div>

                    <div className="flex items-center gap-4">
                      <span className="text-sm font-bold">
                        {formatINR(ch.revenue)}
                      </span>
                      <span className="w-12 text-right text-xs font-semibold text-primary">
                        {ch.revShare}%
                      </span>
                    </div>
                  </div>

                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        backgroundColor: ch.analyticsColor,
                        width: `${Math.max(ch.revShare, ch.count > 0 ? 4 : 0)}%`,
                      }}
                    />
                  </div>
                </div>
                ))
              )}
            </div>

            <div className="flex flex-col items-center justify-center rounded-xl border bg-muted/30 p-4 lg:col-span-4">
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={channelBreakdown.filter((c) => c.revenue > 0)}
                      dataKey="revenue"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={3}
                    >
                      {channelBreakdown
                        .filter((c) => c.revenue > 0)
                        .map((entry) => (
                          <Cell key={entry.id} fill={entry.analyticsColor} />
                        ))}
                    </Pie>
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
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <p className="text-center text-xs font-semibold">
                Revenue Share by Channel
              </p>
              <p className="mt-0.5 text-center text-[11px] text-muted-foreground">
                Hover segments for exact INR breakdown
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 3. Today's Front-Desk Activity (Arrivals & Departures) */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Arrivals Today */}
        <Card className="gap-0 overflow-hidden py-0">
          <CardHeader className="flex flex-row items-center justify-between border-b px-5 py-4">
            <div className="flex items-center gap-2.5">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
                <LogIn className="size-4" />
              </div>
              <div>
                <CardTitle className="text-sm">Arrivals Today</CardTitle>
                <CardDescription className="text-xs">
                  Guests awaiting check-in
                </CardDescription>
              </div>
            </div>
            <Badge
              variant="outline"
              className="rounded-full border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-950/50 dark:text-sky-300"
            >
              {arrivalsToday.length} Pending
            </Badge>
          </CardHeader>

          <div className="flex-1 divide-y">
            {arrivalsToday.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-5 py-10 text-center">
                <CheckCircle2 className="size-8 text-emerald-500" />
                <p className="mt-2 text-sm font-semibold">
                  All scheduled arrivals checked in!
                </p>
                <p className="text-xs text-muted-foreground">
                  No pending check-ins remaining for today.
                </p>
              </div>
            ) : (
              arrivalsToday.map((booking) => (
                <div
                  key={booking.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-muted/40"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold">
                        {booking.guestName}
                      </span>
                      <ChannelBadge
                        channelKey={booking.channel}
                        sourceLabel={booking.sourceLabel}
                        compact
                      />
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <button
                        type="button"
                        onClick={() => onSelectRoomByNumber(booking.roomNumber)}
                        className="font-semibold text-primary hover:underline whitespace-nowrap"
                      >
                        Room {booking.roomNumber}
                      </button>
                      <Separator orientation="vertical" className="h-3" />
                      <span className="whitespace-nowrap">
                        {booking.nights}N • In: {booking.checkInTime || '12:00 PM'} (out {formatShortDate(booking.checkOut)})
                      </span>
                      <PaymentStatusBadge status={booking.paymentStatus} />
                    </div>
                  </div>

                  <Button
                    size="sm"
                    onClick={() => onCheckIn(booking.id)}
                    className="w-28 shrink-0 gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    <LogIn className="size-3.5 shrink-0" />
                    Check In
                  </Button>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Departures Today */}
        <Card className="gap-0 overflow-hidden py-0">
          <CardHeader className="flex flex-row items-center justify-between border-b px-5 py-4">
            <div className="flex items-center gap-2.5">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400">
                <LogOut className="size-4" />
              </div>
              <div>
                <CardTitle className="text-sm">Departures Today</CardTitle>
                <CardDescription className="text-xs">
                  Guests scheduled to check out
                </CardDescription>
              </div>
            </div>
            <Badge
              variant="outline"
              className="rounded-full border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-300"
            >
              {departuresToday.length} Due Out
            </Badge>
          </CardHeader>

          <div className="flex-1 divide-y">
            {departuresToday.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-5 py-10 text-center">
                <Clock className="size-8 text-muted-foreground" />
                <p className="mt-2 text-sm font-semibold">
                  All departures completed!
                </p>
                <p className="text-xs text-muted-foreground">
                  No remaining check-outs scheduled for today.
                </p>
              </div>
            ) : (
              departuresToday.map((booking) => (
                <div
                  key={booking.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-muted/40"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold">
                        {booking.guestName}
                      </span>
                      <ChannelBadge
                        channelKey={booking.channel}
                        sourceLabel={booking.sourceLabel}
                        compact
                      />
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <button
                        type="button"
                        onClick={() => onSelectRoomByNumber(booking.roomNumber)}
                        className="font-semibold text-primary hover:underline whitespace-nowrap"
                      >
                        Room {booking.roomNumber}
                      </button>
                      <Separator orientation="vertical" className="h-3" />
                      <span className="font-semibold text-foreground whitespace-nowrap">
                        {formatINR(booking.amount)}
                      </span>
                      <span className="whitespace-nowrap">
                        Out: {booking.checkOutTime || '11:00 AM'}
                      </span>
                      <PaymentStatusBadge status={booking.paymentStatus} />
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onCheckOut(booking.id)}
                    className="w-28 shrink-0 gap-1.5 border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-600 dark:hover:text-white"
                  >
                    <LogOut className="size-3.5 shrink-0" />
                    Check Out
                  </Button>
                </div>
              ))
            )}
          </div>
        </Card>
      </section>
    </div>
  );
}
