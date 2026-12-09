import React, { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import {
  User,
  Settings,
  Sun,
  Moon,
  Monitor,
  ShieldCheck,
  Building2,
  CheckCircle2,
  Mail,
  Phone,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { HOTEL_INFO } from '@/data/mockHotelData';

export function getUserInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'FD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function ProfileDialog({ open, onOpenChange, user, onSaveProfile }) {
  const [name, setName] = useState(user?.name || '');
  const [role, setRole] = useState(user?.role || 'Front Desk Manager');
  const [shift, setShift] = useState(user?.shift || 'Morning A');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');

  useEffect(() => {
    if (open && user) {
      setName(user.name || '');
      setRole(user.role || 'Front Desk Manager');
      setShift(user.shift || 'Morning A');
      setEmail(user.email || '');
      setPhone(user.phone || '');
    }
  }, [open, user]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveProfile({
      ...user,
      name: name.trim() || user?.name || 'John Carter',
      role,
      shift,
      email: email.trim(),
      phone: phone.trim(),
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <User className="size-4 text-primary" />
            <span>Staff Profile</span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            View and update your active hotel desk profile details.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-3.5 rounded-xl border bg-muted/40 p-3.5">
          <Avatar className="size-12 rounded-xl">
            <AvatarFallback className="rounded-xl bg-primary text-sm font-bold text-primary-foreground">
              {getUserInitials(name || user?.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">
              {name || user?.name}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <Badge variant="secondary" className="text-[11px]">
                {role}
              </Badge>
              <Badge
                variant="outline"
                className="gap-1 border-emerald-200 bg-emerald-50 text-[11px] text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300"
              >
                <ShieldCheck className="size-3" />
                {user?.staffId || 'FD-MANAGER'}
              </Badge>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1.5">
            <Label htmlFor="profile-name" className="text-xs">
              Full Name *
            </Label>
            <Input
              id="profile-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="profile-role" className="text-xs">
                Role
              </Label>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger id="profile-role" className="w-full text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Front Desk Manager" className="text-xs">
                    Front Desk Manager
                  </SelectItem>
                  <SelectItem value="Hotel Owner / Admin" className="text-xs">
                    Hotel Owner / Admin
                  </SelectItem>
                  <SelectItem value="Night Shift Reception" className="text-xs">
                    Night Shift Reception
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-shift" className="text-xs">
                Active Shift
              </Label>
              <Select value={shift} onValueChange={setShift}>
                <SelectTrigger id="profile-shift" className="w-full text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Morning A" className="text-xs">
                    Morning A (7 AM – 3 PM)
                  </SelectItem>
                  <SelectItem value="Evening B" className="text-xs">
                    Evening B (3 PM – 11 PM)
                  </SelectItem>
                  <SelectItem value="Night C" className="text-xs">
                    Night C (11 PM – 7 AM)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label
                htmlFor="profile-email"
                className="flex items-center gap-1 text-xs"
              >
                <Mail className="size-3 text-muted-foreground" />
                <span>Email</span>
              </Label>
              <Input
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email"
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="profile-phone"
                className="flex items-center gap-1 text-xs"
              >
                <Phone className="size-3 text-muted-foreground" />
                <span>Phone</span>
              </Label>
              <Input
                id="profile-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter phone number"
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Building2 className="size-3.5 text-primary" />
              <span>Assigned Property</span>
            </span>
            <span className="font-semibold text-foreground">
              {HOTEL_INFO.name} ({HOTEL_INFO.propertyCode})
            </span>
          </div>

          <DialogFooter className="border-t pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" className="gap-1.5">
              <CheckCircle2 className="size-4" />
              Save Profile
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function SettingsDialog({
  open,
  onOpenChange,
  settings,
  onSaveSettings,
}) {
  const { theme, setTheme } = useTheme();
  const [localSettings, setLocalSettings] = useState(settings);

  useEffect(() => {
    if (open) {
      setLocalSettings(settings);
    }
  }, [open, settings]);

  const handleSave = (e) => {
    e.preventDefault();
    onSaveSettings(localSettings);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <Settings className="size-4 text-primary" />
            <span>PMS Settings</span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            Customize appearance, OTA sync, and front desk preferences.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSave} className="space-y-5">
          {/* Theme Mode */}
          <div className="space-y-2">
            <Label className="text-xs font-semibold">Appearance Theme</Label>
            <div className="grid grid-cols-3 gap-2">
              <Button
                type="button"
                variant={theme === 'light' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTheme('light')}
                className="gap-1.5 text-xs"
              >
                <Sun className="size-3.5" />
                Light
              </Button>
              <Button
                type="button"
                variant={theme === 'dark' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTheme('dark')}
                className="gap-1.5 text-xs"
              >
                <Moon className="size-3.5" />
                Dark
              </Button>
              <Button
                type="button"
                variant={theme === 'system' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTheme('system')}
                className="gap-1.5 text-xs"
              >
                <Monitor className="size-3.5" />
                System
              </Button>
            </div>
          </div>

          <Separator />

          {/* Front Desk & Channel Settings */}
          <div className="space-y-3">
            <Label className="text-xs font-semibold">
              Front Desk &amp; Channel Options
            </Label>

            <div className="flex items-start gap-3 rounded-lg border p-3">
              <Checkbox
                id="setting-ota-sync"
                checked={localSettings.autoOtaSync}
                onCheckedChange={(checked) =>
                  setLocalSettings((prev) => ({
                    ...prev,
                    autoOtaSync: Boolean(checked),
                  }))
                }
              />
              <div className="space-y-0.5 leading-none">
                <Label
                  htmlFor="setting-ota-sync"
                  className="cursor-pointer text-xs font-semibold"
                >
                  2-Way Live OTA Inventory Sync
                </Label>
                <p className="text-[11px] text-muted-foreground">
                  Auto-update room availability on MMT, Agoda, Goibibo &amp;
                  Booking.com.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-lg border p-3">
              <Checkbox
                id="setting-gst"
                checked={localSettings.defaultGst}
                onCheckedChange={(checked) =>
                  setLocalSettings((prev) => ({
                    ...prev,
                    defaultGst: Boolean(checked),
                  }))
                }
              />
              <div className="space-y-0.5 leading-none">
                <Label
                  htmlFor="setting-gst"
                  className="cursor-pointer text-xs font-semibold"
                >
                  Include 12% GST on Invoices
                </Label>
                <p className="text-[11px] text-muted-foreground">
                  Apply 6% CGST + 6% SGST automatically when generating room
                  bills.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-lg border p-3">
              <Checkbox
                id="setting-notifications"
                checked={localSettings.notifications}
                onCheckedChange={(checked) =>
                  setLocalSettings((prev) => ({
                    ...prev,
                    notifications: Boolean(checked),
                  }))
                }
              />
              <div className="space-y-0.5 leading-none">
                <Label
                  htmlFor="setting-notifications"
                  className="cursor-pointer text-xs font-semibold"
                >
                  Check-in &amp; Booking Alerts
                </Label>
                <p className="text-[11px] text-muted-foreground">
                  Show toast alerts for check-ins, check-outs, and hall
                  bookings.
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="setting-checkout-time" className="text-xs">
                Standard Check-out Time
              </Label>
              <Select
                value={localSettings.checkoutTime}
                onValueChange={(val) =>
                  setLocalSettings((prev) => ({ ...prev, checkoutTime: val }))
                }
              >
                <SelectTrigger
                  id="setting-checkout-time"
                  className="w-full text-xs"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10:00 AM" className="text-xs">
                    10:00 AM
                  </SelectItem>
                  <SelectItem value="11:00 AM" className="text-xs">
                    11:00 AM (Standard)
                  </SelectItem>
                  <SelectItem value="12:00 PM" className="text-xs">
                    12:00 PM (Noon)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="border-t pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" className="gap-1.5">
              <CheckCircle2 className="size-4" />
              Save Settings
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
