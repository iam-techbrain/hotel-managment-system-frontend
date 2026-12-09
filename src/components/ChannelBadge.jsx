import React from 'react';
import { Badge } from '@/components/ui/badge';
import { CHANNELS } from '@/data/mockHotelData';

const CHANNEL_BADGE_STYLES = {
  MMT: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-300',
  AGODA:
    'border-purple-200 bg-purple-50 text-purple-700 dark:border-purple-500/30 dark:bg-purple-950/50 dark:text-purple-300',
  GOIBIBO:
    'border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-500/30 dark:bg-orange-950/50 dark:text-orange-300',
  BOOKING:
    'border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-500/30 dark:bg-sky-950/50 dark:text-sky-300',
  DIRECT:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300',
};

export function ChannelBadge({ channelKey, sourceLabel, compact = false }) {
  const channel = CHANNELS[channelKey] || CHANNELS.DIRECT;
  const label = compact ? channel.shortLabel : sourceLabel || channel.name;
  const style =
    CHANNEL_BADGE_STYLES[channelKey] || CHANNEL_BADGE_STYLES.DIRECT;

  return (
    <Badge
      variant="outline"
      className={`gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${style}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${channel.dotClass}`} />
      <span>{label}</span>
    </Badge>
  );
}

const BOOKING_STATUS_STYLES = {
  Confirmed:
    'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-300',
  'Checked-In':
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300',
  'Checked-Out':
    'border-border bg-muted text-muted-foreground',
  Cancelled:
    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-300',
};

export function BookingStatusBadge({ status }) {
  const style =
    BOOKING_STATUS_STYLES[status] || BOOKING_STATUS_STYLES.Confirmed;
  return (
    <Badge
      variant="outline"
      className={`rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap ${style}`}
    >
      {status}
    </Badge>
  );
}

export function PaymentStatusBadge({ status }) {
  const isPaid = status === 'Paid';
  return (
    <Badge
      variant="outline"
      className={`rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap ${
        isPaid
          ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300'
          : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-300'
      }`}
    >
      {status}
    </Badge>
  );
}
