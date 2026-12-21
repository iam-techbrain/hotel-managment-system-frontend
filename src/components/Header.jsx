import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  LogOut,
  User,
  Settings,
  Sun,
  Moon,
  Laptop,
  ChevronsUpDown,
  Check,
  Download,
  Bell,
  BellRing,
} from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from 'next-themes';
import { usePwaInstall, enablePushNotifications } from '@/lib/pwa';
import { hotelApi } from '@/lib/api';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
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
  canCreateBooking = true,
}) {
  const { theme, setTheme } = useTheme();
  const { canInstall, installApp } = usePwaInstall();
  const [pushEnabled, setPushEnabled] = useState(() => {
    if (typeof Notification === 'undefined') return false;
    return Notification.permission === 'granted';
  });

  const handleEnablePush = async () => {
    try {
      await enablePushNotifications();
      setPushEnabled(true);
      await hotelApi.sendTestPush().catch(() => {});
      toast.success('Mobile & browser push notifications enabled!');
    } catch (err) {
      toast.error(err?.message || 'Unable to enable push notifications');
    }
  };
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedDate = now.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const formattedTime = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
  const sectionLabels = {
    dashboard: 'Dashboard',
    rooms: 'Rooms List',
    bookings: 'Bookings List',
    analytics: 'Analytics & Reports',
    reports: 'Reports & Export',
    'driver-allocation': 'Driver Allocation',
    drivers: 'Driver Bookings List',
    dining: 'Restaurant Orders',
    'dining-menu': 'Restaurant Menu',
    'store-room': 'Store Room',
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

      {/* Right: Live Date & Time + PWA Install + Push + User Menu */}
      <div className="flex flex-wrap items-center gap-2">
        {canInstall && (
          <Button
            type="button"
            size="sm"
            onClick={installApp}
            className="h-9 gap-1.5 text-xs"
          >
            <Download className="size-3.5" />
            <span className="hidden sm:inline">Install App</span>
          </Button>
        )}

        <Button
          type="button"
          variant={pushEnabled ? 'outline' : 'secondary'}
          size="sm"
          onClick={handleEnablePush}
          className="h-9 gap-1.5 px-2.5 text-xs"
          title={
            pushEnabled
              ? 'Push Notifications Active (Click to test)'
              : 'Enable Push Notifications'
          }
        >
          {pushEnabled ? (
            <BellRing className="size-3.5 text-emerald-600" />
          ) : (
            <Bell className="size-3.5 text-primary" />
          )}
          <span className="hidden md:inline">
            {pushEnabled ? 'Alerts On' : 'Enable Alerts'}
          </span>
        </Button>

        <div className="hidden sm:flex h-9 items-center gap-2.5 rounded-md border bg-muted/40 px-3 text-xs shadow-2xs">
          <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
            <Calendar className="size-3.5 text-primary" />
            {formattedDate}
          </span>
          <Separator orientation="vertical" className="h-3.5" />
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-foreground tabular-nums">
            <Clock className="size-3.5 text-primary" />
            {formattedTime}
          </span>
        </div>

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
