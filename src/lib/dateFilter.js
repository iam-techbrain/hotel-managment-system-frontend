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
