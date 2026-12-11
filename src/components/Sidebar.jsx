import React from 'react';
import {
  LayoutDashboard,
  Grid3X3,
  BookOpenCheck,
  BarChart3,
  Building2,
  RefreshCw,
  ShieldCheck,
  LogOut,
  ChevronsUpDown,
  User,
  Settings,
  Car,
  UtensilsCrossed,
  Users,
  AlertTriangle,
  MessageSquareHeart,
  GitBranch,
  UserCog,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getUserInitials } from '@/components/UserAccountDialogs';
import { CHANNELS, HOTEL_INFO } from '@/data/mockHotelData';

const NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
  },
  {
    id: 'rooms',
    label: 'Rooms List',
    icon: Grid3X3,
  },
  {
    id: 'bookings',
    label: 'Bookings List',
    icon: BookOpenCheck,
  },
  {
    id: 'analytics',
    label: 'Analytics & Reports',
    icon: BarChart3,
  },
];

const OPERATIONS_ITEMS = [
  {
    id: 'drivers',
    label: 'Driver Dispatch',
    icon: Car,
  },
  {
    id: 'dining',
    label: 'Cafeteria & Dining',
    icon: UtensilsCrossed,
  },
  {
    id: 'staff',
    label: 'Staff & Attendance',
    icon: Users,
  },
  {
    id: 'complaints',
    label: 'Complaints & Issues',
    icon: AlertTriangle,
  },
  {
    id: 'feedback',
    label: 'Guest Feedback',
    icon: MessageSquareHeart,
  },
  {
    id: 'dataflow',
    label: 'Data Flow & Schema',
    icon: GitBranch,
  },
  {
    id: 'users',
    label: 'Users & Access',
    icon: UserCog,
  },
  {
    id: 'settings',
    label: 'Settings & Channels',
    icon: Settings,
  },
];

export default function AppSidebar({
  isAdmin = false,
  allowedTabs = null,
  activeTab,
  pmsSettings,
  onSelectTab,
  availableRoomsCount,
  activeBookingsCount,
  activeTripsCount = 0,
  activeOrdersCount = 0,
  presentStaffCount = 0,
  openComplaintsCount = 0,
  currentUser,
  onOpenProfile,
  onOpenSettings,
  onLogout,
}) {
  const { isMobile, setOpenMobile } = useSidebar();

  const handleSelectNav = (id) => {
    onSelectTab(id);
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <Sidebar collapsible="icon" variant="sidebar">
      {/* Brand Header */}
      <SidebarHeader className="border-b border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip={pmsSettings?.hotelName || HOTEL_INFO.name}
              onClick={() => handleSelectNav('dashboard')}
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                <Building2 className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">
                  {pmsSettings?.hotelName || HOTEL_INFO.name}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {pmsSettings?.hotelCode || HOTEL_INFO.propertyCode}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      {/* Main Navigation & Channel Connections */}
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.filter(
                (item) => !allowedTabs || allowedTabs.includes(item.id)
              ).map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                const badgeCount =
                  item.id === 'rooms'
                    ? availableRoomsCount
                    : item.id === 'bookings'
                      ? activeBookingsCount
                      : null;

                return (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={item.label}
                      onClick={() => handleSelectNav(item.id)}
                      className={badgeCount !== null ? 'pr-8' : undefined}
                    >
                      <Icon />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                    {badgeCount !== null && (
                      <SidebarMenuBadge
                        className={
                          isActive
                            ? 'bg-primary text-primary-foreground peer-hover/menu-button:text-primary-foreground peer-data-[active=true]/menu-button:text-primary-foreground'
                            : 'bg-muted text-muted-foreground peer-hover/menu-button:text-sidebar-accent-foreground'
                        }
                      >
                        {badgeCount}
                      </SidebarMenuBadge>
                    )}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        <SidebarGroup>
          <SidebarGroupLabel>Operations &amp; Services</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {OPERATIONS_ITEMS.filter(
                (item) =>
                  (isAdmin || item.id !== 'settings') &&
                  (!allowedTabs || allowedTabs.includes(item.id))
              ).map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                const badgeCount =
                  item.id === 'drivers'
                    ? activeTripsCount
                    : item.id === 'dining'
                      ? activeOrdersCount
                      : item.id === 'staff'
                        ? presentStaffCount
                        : item.id === 'complaints'
                          ? openComplaintsCount
                          : null;

                return (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={item.label}
                      onClick={() => handleSelectNav(item.id)}
                      className={badgeCount !== null ? 'pr-8' : undefined}
                    >
                      <Icon />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                    {badgeCount !== null && (
                      <SidebarMenuBadge
                        className={
                          isActive
                            ? 'bg-primary text-primary-foreground peer-hover/menu-button:text-primary-foreground peer-data-[active=true]/menu-button:text-primary-foreground'
                            : 'bg-muted text-muted-foreground peer-hover/menu-button:text-sidebar-accent-foreground'
                        }
                      >
                        {badgeCount}
                      </SidebarMenuBadge>
                    )}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator className="group-data-[collapsible=icon]:hidden" />

        {/* Live OTA Channels Status (Hidden cleanly in icon-only collapsed mode) */}
        <SidebarGroup className="group-data-[collapsible=icon]:hidden">
          <SidebarGroupLabel className="flex items-center justify-between pr-2">
            <span>Channel Connections</span>
            <RefreshCw className="size-3 text-emerald-600 dark:text-emerald-400" />
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <div className="mx-1 space-y-2 rounded-lg border bg-muted/40 p-3">
              {['MMT', 'AGODA', 'GOIBIBO', 'BOOKING'].map((key) => {
                const ch = CHANNELS[key];
                return (
                  <div
                    key={key}
                    className="flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <span
                        className={`size-2 shrink-0 rounded-full ${ch.dotClass}`}
                      />
                      <span className="font-medium text-foreground">
                        {ch.name}
                      </span>
                    </div>
                    <Badge
                      variant="outline"
                      className="h-5 border-emerald-200 bg-emerald-50 px-1.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300"
                    >
                      2-Way
                    </Badge>
                  </div>
                );
              })}
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Clean Minimal Footer */}
      <SidebarFooter className="border-t border-sidebar-border px-3 py-2.5 group-data-[collapsible=icon]:hidden">
        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            PMS Connected
          </span>
          <span className="font-mono">v1.0</span>
        </div>
      </SidebarFooter>

      {/* Interactive Edge Rail for Quick Collapse/Expand */}
      <SidebarRail />
    </Sidebar>
  );
}
