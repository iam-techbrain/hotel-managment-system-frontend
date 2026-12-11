import React, { useState } from 'react';
import {
  Building2,
  Lock,
  User,
  UserCheck,
  ArrowRight,
  ShieldCheck,
  Shield,
  Users,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import ModeToggle from '@/components/ModeToggle';
import { HOTEL_INFO } from '@/data/mockHotelData';

const STAFF_ROLES = [
  'Front Desk',
  'Manager',
  'Driver',
  'Housekeeping',
  'Chef',
  'Waiter',
  'Maintenance',
  'Security',
];

export default function LoginScreen({ onLogin, staffList = [], pmsSettings }) {
  const [accountType, setAccountType] = useState('staff');
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [fullName, setFullName] = useState('John Carter');
  const [staffId, setStaffId] = useState('FD-MANAGER');
  const [password, setPassword] = useState('••••••••');
  const [role, setRole] = useState('Front Desk');
  const [shift, setShift] = useState('Full Day');

  const handleAccountTypeChange = (type) => {
    setAccountType(type);
    setSelectedStaffId('');
    if (type === 'admin') {
      setFullName('Hotel Admin');
      setStaffId('ADMIN-01');
      setRole('Hotel Owner / Admin');
      setShift('Full Day');
    } else {
      setFullName('John Carter');
      setStaffId('FD-MANAGER');
      setRole('Front Desk');
      setShift('Full Day');
    }
  };

  const handleSelectExistingStaff = (id) => {
    setSelectedStaffId(id);
    const member = staffList.find((s) => s.id === id);
    if (member) {
      setFullName(member.name);
      setStaffId(member.id);
      if (STAFF_ROLES.includes(member.role)) {
        setRole(member.role);
      }
      if (member.shift) {
        setShift(member.shift);
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const isAdmin = accountType === 'admin';
    const cleanName = fullName.trim() || (isAdmin ? 'Hotel Admin' : 'John Carter');
    const emailSlug = cleanName.toLowerCase().replace(/\s+/g, '.');
    onLogin({
      name: cleanName,
      role: isAdmin ? 'Hotel Owner / Admin' : role,
      accountType,
      shift,
      staffId: staffId.trim() || (isAdmin ? 'ADMIN-01' : 'FD-MANAGER'),
      email: `${emailSlug}@deltadream.in`,
      phone: '+91 98450 00112',
    });
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-muted/40 px-4 py-10">
      <div className="absolute top-4 right-4">
        <ModeToggle />
      </div>

      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="border-b bg-muted/30 pb-5 text-center">
          <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md">
            <Building2 className="size-6" />
          </div>
          <CardTitle className="text-xl font-bold tracking-tight">
            {pmsSettings?.hotelName || HOTEL_INFO.name}
          </CardTitle>
          <CardDescription>
            Admin &amp; Staff Portal Sign In
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-5">
          {/* Admin vs Staff Login Switcher */}
          <Tabs
            value={accountType}
            onValueChange={handleAccountTypeChange}
            className="mb-4"
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="staff" className="gap-1.5 text-xs">
                <Users className="size-3.5" />
                Staff Login
              </TabsTrigger>
              <TabsTrigger value="admin" className="gap-1.5 text-xs">
                <Shield className="size-3.5" />
                Admin Login
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="mb-4 rounded-lg border bg-muted/40 px-3 py-2 text-[11px] text-muted-foreground">
            {accountType === 'admin'
              ? 'Admin access: Add Floors, Rooms, Menu Items, Staff Members, Channel Distributors & APIs.'
              : 'Staff access: Bookings, Check-In/Out, Dining Orders, Driver Dispatch, Attendance & Complaints.'}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {accountType === 'staff' && staffList.length > 0 && (
              <div className="space-y-1.5">
                <Label htmlFor="existing-staff" className="text-xs">
                  Select Staff Member (Optional)
                </Label>
                <Select
                  value={selectedStaffId}
                  onValueChange={handleSelectExistingStaff}
                >
                  <SelectTrigger id="existing-staff" className="w-full text-xs">
                    <SelectValue placeholder="Choose from added staff..." />
                  </SelectTrigger>
                  <SelectContent>
                    {staffList.map((m) => (
                      <SelectItem key={m.id} value={m.id} className="text-xs">
                        {m.name} — {m.role} ({m.id})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="staff-name" className="flex items-center gap-1.5">
                <User className="size-3.5 text-muted-foreground" />
                <span>{accountType === 'admin' ? 'Admin Name *' : 'Staff Full Name *'}</span>
              </Label>
              <Input
                id="staff-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
              />
            </div>

            {accountType === 'staff' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="min-w-0 space-y-2">
                  <Label htmlFor="staff-role">Staff Role</Label>
                  <Select value={role} onValueChange={setRole}>
                    <SelectTrigger id="staff-role" className="w-full text-xs">
                      <SelectValue placeholder="Select staff role" />
                    </SelectTrigger>
                    <SelectContent>
                      {STAFF_ROLES.map((r) => (
                        <SelectItem key={r} value={r} className="text-xs">
                          {r}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="min-w-0 space-y-2">
                  <Label htmlFor="staff-shift">Shift</Label>
                  <Select value={shift} onValueChange={setShift}>
                    <SelectTrigger id="staff-shift" className="w-full text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Full Day" className="text-xs">
                        Full Day
                      </SelectItem>
                      <SelectItem value="Morning" className="text-xs">
                        Morning
                      </SelectItem>
                      <SelectItem value="Afternoon" className="text-xs">
                        Afternoon
                      </SelectItem>
                      <SelectItem value="Evening" className="text-xs">
                        Evening
                      </SelectItem>
                      <SelectItem value="Night" className="text-xs">
                        Night
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="staff-id" className="flex items-center gap-1.5">
                <UserCheck className="size-3.5 text-muted-foreground" />
                <span>{accountType === 'admin' ? 'Admin ID' : 'Staff ID'}</span>
              </Label>
              <Input
                id="staff-id"
                type="text"
                required
                value={staffId}
                onChange={(e) => setStaffId(e.target.value)}
                placeholder={accountType === 'admin' ? 'Enter admin ID' : 'Enter staff ID'}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="staff-pin" className="flex items-center gap-1.5">
                <Lock className="size-3.5 text-muted-foreground" />
                <span>Password / PIN</span>
              </Label>
              <Input
                id="staff-pin"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password or PIN"
              />
            </div>

            <Button type="submit" className="mt-2 w-full gap-2">
              <span>
                {accountType === 'admin'
                  ? 'Sign In as Admin'
                  : 'Sign In as Staff'}
              </span>
              <ArrowRight className="size-4" />
            </Button>
          </form>
        </CardContent>

        <CardFooter className="justify-center border-t bg-muted/30 py-3 text-xs font-medium text-muted-foreground">
          <ShieldCheck className="mr-1.5 size-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Role-Based Access Control Enabled</span>
        </CardFooter>
      </Card>
    </div>
  );
}
