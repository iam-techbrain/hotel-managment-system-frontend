import { TODAY_ISO, addDaysIso } from '@/data/mockHotelData';

export const DATE_FILTER_OPTIONS = [
  { id: 'today', label: 'Today' },
  { id: '7days', label: 'Last 7 Days' },
  { id: 'month', label: 'This Month' },
  { id: 'all', label: 'All Dates' },
  { id: 'custom', label: 'Custom Date' },
];

export function matchesDateRange(isoDate, filter) {
  if (!filter || filter.mode === 'all') return true;
  const dateStr = String(isoDate || '').slice(0, 10);
  if (!dateStr) return false;

  if (filter.mode === 'today') {
    return dateStr === TODAY_ISO;
  }
  if (filter.mode === '7days') {
    const start = addDaysIso(TODAY_ISO, -6);
    return dateStr >= start && dateStr <= TODAY_ISO;
  }
  if (filter.mode === 'month') {
    return dateStr.startsWith(TODAY_ISO.slice(0, 7));
  }
  if (filter.mode === 'custom') {
    if (filter.customDate) {
      return dateStr === filter.customDate;
    }
    const afterFrom = !filter.fromDate || dateStr >= filter.fromDate;
    const beforeTo = !filter.toDate || dateStr <= filter.toDate;
    return afterFrom && beforeTo;
  }
  return true;
}

/**
 * Matches a stay/event that spans [checkInIso, checkOutIso] against the date filter.
 * Useful for multi-day stays (e.g. checked in yesterday, checking out tomorrow).
 */
export function matchesStayRange(checkInIso, checkOutIso, filter) {
  if (!filter || filter.mode === 'all') return true;
  const startStr = String(checkInIso || '').slice(0, 10);
  const endStr = String(checkOutIso || checkInIso || '').slice(0, 10);
  if (!startStr) return false;

  if (filter.mode === 'today') {
    return startStr <= TODAY_ISO && endStr >= TODAY_ISO;
  }
  if (filter.mode === '7days') {
    const start = addDaysIso(TODAY_ISO, -6);
    return startStr <= TODAY_ISO && endStr >= start;
  }
  if (filter.mode === 'month') {
    const monthPrefix = TODAY_ISO.slice(0, 7);
    const monthStart = `${monthPrefix}-01`;
    const monthEnd = `${monthPrefix}-31`;
    return startStr <= monthEnd && endStr >= monthStart;
  }
  if (filter.mode === 'custom') {
    if (filter.customDate) {
      return startStr <= filter.customDate && endStr >= filter.customDate;
    }
    const from = filter.fromDate || '0000-01-01';
    const to = filter.toDate || '9999-12-31';
    return startStr <= to && endStr >= from;
  }
  return true;
}
