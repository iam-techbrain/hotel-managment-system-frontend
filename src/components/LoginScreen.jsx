import React, { useState, useEffect } from 'react';
import {
  Lock,
  Mail,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  MapPin,
  Sparkles,
  Eye,
  EyeOff,
  Users,
  Download,
} from 'lucide-react';
import { usePwaInstall } from '@/lib/pwa';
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
import { formatRoleLabel, getStoredTestPassword } from '@/store/useHotelStore';
import { HOTEL_INFO } from '@/data/mockHotelData';

const HOTEL_HERO_IMAGE = '/images/about-exterior.webp';

const FALLBACK_ADMIN = {
  id: 'ADMIN-01',
  name: 'Hotel Admin',
  role: 'admin',
  accountType: 'admin',
  email: 'admin@hoteldeltadream.in',
  shift: 'Full Day',
  phone: '+91 74884 63288',
};

export default function LoginScreen({
  onLogin,
  staffList = [],
  pmsSettings,
  onGoLanding,
}) {
  const { canInstall, installApp } = usePwaInstall();
  const loginableStaff = staffList.filter((u) => {
    const r = String(u.role || '').trim().toLowerCase();
    return r !== 'housekeeping' && r !== 'maintenance';
  });
  const usersList = loginableStaff.length > 0 ? loginableStaff : [FALLBACK_ADMIN];

  const [selectedUserId, setSelectedUserId] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedUser =
    usersList.find((u) => String(u.id) === String(selectedUserId)) || null;

  useEffect(() => {
    if (
      selectedUserId &&
      !usersList.some((u) => String(u.id) === String(selectedUserId))
    ) {
      setSelectedUserId('');
      setEmail('');
    }
  }, [staffList]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleUserChange = (nextId) => {
    setSelectedUserId(nextId);
    const found = usersList.find((u) => String(u.id) === String(nextId));
    setEmail(found?.email || '');
    setPassword(getStoredTestPassword(found));
    setErrorMsg('');
  };

  const hotelName = pmsSettings?.hotelName || HOTEL_INFO.name;
  const hotelAddress =
    pmsSettings?.hotelAddress || HOTEL_INFO.address || 'Patna, Bihar';
  const hotelCode = pmsSettings?.hotelCode || HOTEL_INFO.propertyCode;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUser) {
      setErrorMsg('Please select a user account first.');
      return;
    }
    setErrorMsg('');
    setIsSubmitting(true);

    const isAdmin =
      selectedUser?.accountType === 'admin' ||
      /admin|owner/i.test(selectedUser?.role || '');

    const cleanEmail =
      email.trim().toLowerCase() ||
      selectedUser?.email ||
      `${(selectedUser?.name || 'user').toLowerCase().replace(/\s+/g, '.')}@hoteldeltadream.in`;

    const res = await onLogin({
      name: selectedUser?.name || 'Hotel Admin',
      email: cleanEmail,
      password,
      role: selectedUser?.role || (isAdmin ? 'Hotel Owner / Admin' : 'Staff'),
      accountType: isAdmin ? 'admin' : 'staff',
      shift: selectedUser?.shift || 'Full Day',
      staffId: selectedUser?.id || 'ADMIN-01',
      phone: selectedUser?.phone || '+91 74884 63288',
    });

    setIsSubmitting(false);
    if (res && res.ok === false) {
      setErrorMsg(res.error || 'Invalid password or account.');
    }
  };

  return (
    <div className="grid min-h-screen w-full lg:grid-cols-2">
      {/* Left Side: Users Dropdown + Password Login Form */}
      <div className="relative flex flex-col justify-between bg-background px-6 py-8 sm:px-12 lg:px-16">
        {/* Top Bar: Brand + Back to Website + Theme Toggle */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div>
              <p className="text-sm font-bold leading-none tracking-tight">
                {hotelName}
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                {hotelCode}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {canInstall && (
              <Button
                type="button"
                size="sm"
                onClick={installApp}
                className="gap-1.5 text-xs"
              >
                <Download className="size-3.5" />
                Install App
              </Button>
            )}
            {onGoLanding && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onGoLanding}
                className="gap-1.5 text-xs"
              >
                <ArrowLeft className="size-3.5" />
                <span>Back to Website</span>
              </Button>
            )}
            <ModeToggle />
          </div>
        </div>

        {/* Center Form Container */}
        <div className="mx-auto my-8 w-full max-w-md space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight">
              Sign in to your account
            </h1>
            <p className="text-sm text-muted-foreground">
              Select your user account and enter your password to access the portal.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Single Dropdown from Users Table */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5">
                <Users className="size-3.5 text-muted-foreground" />
                <span>Select User *</span>
              </Label>
              <Select
                value={selectedUserId}
                onValueChange={handleUserChange}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select user" />
                </SelectTrigger>
                <SelectContent>
                  {usersList.map((u) => (
                    <SelectItem key={u.id} value={String(u.id)}>
                      {u.name} — {formatRoleLabel(u.role || 'staff')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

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
                  selectedUser?.email || 'user@hoteldeltadream.in'
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="login-password" className="flex items-center gap-1.5">
                <Lock className="size-3.5 text-muted-foreground" />
                <span>Password *</span>
              </Label>
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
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
              <p className="text-[11px] text-muted-foreground">
                Testing mode: password auto-fills when you select a user.
              </p>
            </div>

            {errorMsg && (
              <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                {errorMsg}
              </p>
            )}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 w-full gap-2"
            >
              <span>{isSubmitting ? 'Signing In...' : 'Sign In'}</span>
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
