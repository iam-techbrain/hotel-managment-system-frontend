import React from 'react';
import {
  Calendar,
  LogOut,
  Plus,
  User,
  Settings,
  Sun,
  Moon,
  Laptop,
  ChevronsUpDown,
  Check,
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getUserInitials } from '@/components/UserAccountDialogs';
import { HOTEL_INFO } from '@/data/mockHotelData';

const DATE_FILTERS = [
  { id: 'today', label: 'Today' },
  { id: '7days', label: 'Last 7 Days' },
  { id: 'month', label: 'This Month' },
];

export default function Header({
  isAdmin = false,
  activeTab,
  pmsSettings,
  dateFilter,
  onChangeDateFilter,
  onOpenNewBooking,
  currentUser,
  onOpenProfile,
  onOpenSettings,
  onLogout,
}) {
  const { theme, setTheme } = useTheme();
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
    users: 'Users & Access',
    settings: 'Settings & Channels',
    'privacy-policy': 'Privacy Policy',
    'terms-and-conditions': 'Terms & Conditions',
    disclaimer: 'Disclaimer',
    'refund-policy': 'Refund Policy',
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
            {pmsSettings?.hotelName || HOTEL_INFO.name}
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

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-9 gap-2 px-2.5"
              aria-label="Account menu"
            >
              <Avatar className="size-6 rounded-md">
                <AvatarFallback className="rounded-md bg-primary/10 text-[11px] font-semibold text-primary">
                  {getUserInitials(currentUser?.name)}
                </AvatarFallback>
              </Avatar>
              <span className="hidden max-w-[110px] truncate text-xs font-medium md:inline">
                {currentUser?.name || 'Staff Account'}
              </span>
              <ChevronsUpDown className="size-3.5 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-0.5">
                <p className="text-sm font-medium leading-none">
                  {currentUser?.name || 'John Carter'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {currentUser?.role || 'Front Desk Manager'}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onOpenProfile}>
              <User className="size-4" />
              <span>Profile</span>
            </DropdownMenuItem>
            {isAdmin && (
              <DropdownMenuItem onClick={onOpenSettings}>
                <Settings className="size-4" />
                <span>Settings &amp; Channels</span>
              </DropdownMenuItem>
            )}
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                {theme === 'dark' ? (
                  <Moon className="size-4" />
                ) : theme === 'light' ? (
                  <Sun className="size-4" />
                ) : (
                  <Laptop className="size-4" />
                )}
                <span>Theme</span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem onClick={() => setTheme('light')}>
                  <Sun className="size-4" />
                  <span>Light</span>
                  {theme === 'light' && <Check className="ml-auto size-4" />}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme('dark')}>
                  <Moon className="size-4" />
                  <span>Dark</span>
                  {theme === 'dark' && <Check className="ml-auto size-4" />}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme('system')}>
                  <Laptop className="size-4" />
                  <span>System</span>
                  {theme === 'system' && <Check className="ml-auto size-4" />}
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={onLogout}
              className="text-destructive focus:bg-destructive/10 focus:text-destructive"
            >
              <LogOut className="size-4" />
              <span>Log Out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
