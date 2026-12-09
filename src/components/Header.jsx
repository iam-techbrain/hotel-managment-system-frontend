import React from 'react';
import { Calendar, LogOut, Plus } from 'lucide-react';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ModeToggle from '@/components/ModeToggle';
import { HOTEL_INFO } from '@/data/mockHotelData';

const DATE_FILTERS = [
  { id: 'today', label: 'Today' },
  { id: '7days', label: 'Last 7 Days' },
  { id: 'month', label: 'This Month' },
];

export default function Header({
  activeTab,
  dateFilter,
  onChangeDateFilter,
  onOpenNewBooking,
  onLogout,
}) {
  const sectionLabels = {
    dashboard: 'Dashboard',
    rooms: 'Rooms List',
    bookings: 'Bookings List',
    analytics: 'Analytics & Reports',
    drivers: 'Driver Dispatch',
    dining: 'Cafeteria & Dining',
    staff: 'Staff & Attendance',
    complaints: 'Complaints & Issues',
    feedback: 'Guest Feedback',
    dataflow: 'Data Flow & Schema',
  };

  return (
    <header className="sticky top-0 z-20 flex min-h-16 shrink-0 flex-wrap items-center justify-between gap-3 border-b bg-background/95 px-4 py-2.5 backdrop-blur-sm sm:px-6">
      {/* Left: Official shadcn SidebarTrigger + Breadcrumb Title */}
      <div className="flex items-center gap-2.5">
        <SidebarTrigger
          className="-ml-1 size-8 border border-border/60"
          title="Toggle Sidebar (Ctrl + B)"
          aria-label="Toggle Sidebar"
        />
        <Separator orientation="vertical" className="mr-1 h-4" />
        <div className="flex items-center gap-2">
          <h1 className="text-sm font-semibold tracking-tight text-foreground sm:text-base">
            {HOTEL_INFO.name}
          </h1>
          <span className="hidden text-muted-foreground sm:inline">/</span>
          <span className="hidden text-sm text-muted-foreground sm:inline">
            {sectionLabels[activeTab] || 'Dashboard'}
          </span>
        </div>
      </div>

      {/* Right: Date Filter Tabs + Theme Toggle + Primary Action + Logout */}
      <div className="flex flex-wrap items-center gap-2">
        <Tabs
          value={dateFilter}
          onValueChange={onChangeDateFilter}
          className="hidden sm:block"
        >
          <TabsList className="h-9">
            {DATE_FILTERS.map((filter) => (
              <TabsTrigger
                key={filter.id}
                value={filter.id}
                className="gap-1.5 text-xs"
              >
                {filter.id === 'today' && (
                  <Calendar className="hidden size-3.5 text-muted-foreground md:inline" />
                )}
                {filter.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <Tabs
          value={dateFilter}
          onValueChange={onChangeDateFilter}
          className="sm:hidden"
        >
          <TabsList className="h-8">
            {DATE_FILTERS.map((filter) => (
              <TabsTrigger
                key={filter.id}
                value={filter.id}
                className="px-2 text-[11px]"
              >
                {filter.id === 'today'
                  ? 'Today'
                  : filter.id === '7days'
                    ? '7D'
                    : 'Month'}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <Button
          size="sm"
          onClick={onOpenNewBooking}
          className="h-9 gap-1.5"
        >
          <Plus className="size-4" />
          <span className="hidden sm:inline">New Walk-in Booking</span>
          <span className="sm:hidden">New</span>
        </Button>

        <ModeToggle />

        <Button
          variant="outline"
          size="sm"
          onClick={onLogout}
          className="h-9 gap-1.5 text-muted-foreground hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
          title="Log Out"
        >
          <LogOut className="size-4" />
          <span className="hidden md:inline">Log Out</span>
        </Button>
      </div>
    </header>
  );
}
