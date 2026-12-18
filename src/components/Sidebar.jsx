import React from 'react';
import {
  LayoutDashboard,
  Grid3X3,
  BookOpenCheck,
  BarChart3,
  FileSpreadsheet,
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
  Package,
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
];

const DRIVER_ITEMS = [
  {
    id: 'driver-allocation',
    label: 'Driver Allocation',
    icon: User,
  },
  {
    id: 'drivers',
    label: 'Driver Bookings List',
    icon: Car,
  },
];

const DINING_ITEMS = [
  {
    id: 'dining',
    label: 'Restaurant Orders',
    icon: UtensilsCrossed,
  },
  {
    id: 'dining-menu',
    label: 'Restaurant Menu',
    icon: Grid3X3,
  },
];

const OPERATIONS_ITEMS = [
  {
    id: 'store-room',
    label: 'Store Room',
    icon: Package,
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
];

const ADMIN_SYSTEM_ITEMS = [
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

const REPORT_DETAILS = [
  {
    id: 'analytics',
    label: 'Analytics & Reports',
    icon: BarChart3,
  },
  {
    id: 'reports',
    label: 'Reports & Export',
    icon: FileSpreadsheet,
  },
];

const DEVELOPER_ITEMS = [
  {
    id: 'dataflow',
    label: 'Data Flow & Schema',
    icon: GitBranch,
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

        {[
          { label: 'Driver & Transport', items: DRIVER_ITEMS },
          { label: 'Cafeteria & Dining', items: DINING_ITEMS },
          { label: 'Operations & Support', items: OPERATIONS_ITEMS },
          { label: 'Admin & System', items: ADMIN_SYSTEM_ITEMS },
          { label: 'Reports Details', items: REPORT_DETAILS },
          { label: 'Developer Options', items: DEVELOPER_ITEMS },
        ].map((group) => {
          const visibleItems = group.items.filter(
            (item) =>
              (isAdmin || (item.id !== 'settings' && item.id !== 'users')) &&
              (!allowedTabs || allowedTabs.includes(item.id))
          );
          if (visibleItems.length === 0) return null;

          return (
            <React.Fragment key={group.label}>
              <SidebarSeparator />
              <SidebarGroup>
                <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {visibleItems.map((item) => {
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
            </React.Fragment>
          );
        })}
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
