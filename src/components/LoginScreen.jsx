import React, { useState } from 'react';
import {
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  MapPin,
  Sparkles,
  Eye,
  EyeOff,
  UserCog,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import ModeToggle from '@/components/ModeToggle';
import { HOTEL_INFO } from '@/data/mockHotelData';

const HOTEL_HERO_IMAGE = '/images/about-exterior.webp';

export default function LoginScreen({ onLogin, staffList = [], pmsSettings }) {
  const [accountType, setAccountType] = useState('admin');
  const [selectedStaffId, setSelectedStaffId] = useState(
    staffList[0]?.id || 'FD-STAFF'
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const hotelName = pmsSettings?.hotelName || HOTEL_INFO.name;
  const hotelAddress =
    pmsSettings?.hotelAddress || HOTEL_INFO.address || 'Patna, Bihar';
  const hotelCode = pmsSettings?.hotelCode || HOTEL_INFO.propertyCode;

  const handleSubmit = (e) => {
    e.preventDefault();
    const isAdmin = accountType === 'admin';
    const matchedStaff = !isAdmin
      ? staffList.find((m) => String(m.id) === String(selectedStaffId)) ||
        staffList[0]
      : null;

    const cleanEmail =
      email.trim().toLowerCase() ||
      (isAdmin
        ? 'admin@hoteldeltadream.in'
        : `${(matchedStaff?.name || 'staff').toLowerCase().replace(/\s+/g, '.')}@hoteldeltadream.in`);

    onLogin({
      name: isAdmin ? 'Hotel Admin' : matchedStaff?.name || 'Staff User',
      email: cleanEmail,
      password,
      role: isAdmin
        ? 'Hotel Owner / Admin'
        : matchedStaff?.role || 'Front Desk',
      accountType: isAdmin ? 'admin' : 'staff',
      shift: isAdmin ? 'Full Day' : matchedStaff?.shift || 'Full Day',
      staffId: isAdmin ? 'ADMIN-01' : matchedStaff?.id || 'FD-STAFF',
      phone: matchedStaff?.phone || '+91 74884 63288',
    });
  };

  return (
    <div className="grid min-h-screen w-full lg:grid-cols-2">
      {/* Left Side: Select & Login Form */}
      <div className="relative flex flex-col justify-between bg-background px-6 py-8 sm:px-12 lg:px-16">
        {/* Top Bar: Brand + Theme Toggle */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/images/transparent-logo.png"
              alt={hotelName}
              className="h-11 w-auto max-w-[130px] object-contain"
            />
            <div>
              <p className="text-sm font-bold leading-none tracking-tight">
                {hotelName}
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                {hotelCode}
              </p>
            </div>
          </div>
          <ModeToggle />
        </div>

        {/* Center Form Container */}
        <div className="mx-auto my-8 w-full max-w-md space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight">
              Sign in to your account
            </h1>
            <p className="text-sm text-muted-foreground">
              Select your login role to access the portal.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Account Role Selector (Admin / Staff) */}
            <div className="space-y-1.5">
              <Label>Select Login Type</Label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setAccountType('admin')}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-all ${
                    accountType === 'admin'
                      ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                      : 'border-border bg-background text-muted-foreground hover:bg-muted'
                  }`}
                >
                  <UserCog className="size-4" />
                  <span>Admin</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAccountType('staff')}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-all ${
                    accountType === 'staff'
                      ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                      : 'border-border bg-background text-muted-foreground hover:bg-muted'
                  }`}
                >
                  <Users className="size-4" />
                  <span>Staff</span>
                </button>
              </div>
            </div>

            {/* Staff Member Selector when Staff is chosen */}
            {accountType === 'staff' && staffList.length > 0 && (
              <div className="space-y-1.5">
                <Label>Select Staff Member</Label>
                <Select
                  value={String(selectedStaffId)}
                  onValueChange={setSelectedStaffId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose staff member" />
                  </SelectTrigger>
                  <SelectContent>
                    {staffList.map((member) => (
                      <SelectItem key={member.id} value={String(member.id)}>
                        {member.name} ({member.role || 'Staff'})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="login-email" className="flex items-center gap-1.5">
                <Mail className="size-3.5 text-muted-foreground" />
                <span>Email ID (Optional)</span>
              </Label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  accountType === 'admin'
                    ? 'admin@hoteldeltadream.in'
                    : 'staff@hoteldeltadream.in'
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="login-password" className="flex items-center gap-1.5">
                <Lock className="size-3.5 text-muted-foreground" />
                <span>Password (Optional)</span>
              </Label>
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
            </div>

            <Button type="submit" className="mt-2 w-full gap-2">
              <span>
                Sign In as {accountType === 'admin' ? 'Admin' : 'Staff'}
              </span>
              <ArrowRight className="size-4" />
            </Button>
          </form>
        </div>

        {/* Bottom Security Badge */}
        <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-muted-foreground">
          <ShieldCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Authorized Access Only</span>
        </div>
      </div>

      {/* Right Side: Full-Bleed Hotel Image Panel */}
      <div className="relative hidden overflow-hidden bg-slate-900 lg:block">
        <img
          src={HOTEL_HERO_IMAGE}
          alt={hotelName}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-slate-950/20" />

        {/* Overlay Property Info Card */}
        <div className="relative z-10 flex h-full flex-col justify-between p-10 text-white">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium backdrop-blur-md">
            <Sparkles className="size-3.5 text-amber-300" />
            <span>Property Management &amp; Channel Manager</span>
          </div>

          <div className="max-w-lg space-y-3 rounded-2xl border border-white/15 bg-slate-950/55 p-6 backdrop-blur-md">
            <h2 className="text-2xl font-bold tracking-tight">{hotelName}</h2>
            <p className="flex items-center gap-1.5 text-sm text-slate-200">
              <MapPin className="size-4 shrink-0 text-indigo-300" />
              <span>{hotelAddress}</span>
            </p>
            <div className="grid grid-cols-3 gap-2 pt-2 text-center text-xs">
              <div className="rounded-lg bg-white/10 px-2.5 py-2">
                <p className="font-semibold">Rooms &amp; Hall</p>
                <p className="text-[11px] text-slate-300">Live Grid</p>
              </div>
              <div className="rounded-lg bg-white/10 px-2.5 py-2">
                <p className="font-semibold">OTA Sync</p>
                <p className="text-[11px] text-slate-300">Multi-Channel</p>
              </div>
              <div className="rounded-lg bg-white/10 px-2.5 py-2">
                <p className="font-semibold">Billing &amp; Ops</p>
                <p className="text-[11px] text-slate-300">GST &amp; Dining</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
