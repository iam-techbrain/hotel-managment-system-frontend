import React, { useState } from 'react';
import {
  Building2,
  Lock,
  User,
  UserCheck,
  ArrowRight,
  ShieldCheck,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import ModeToggle from '@/components/ModeToggle';
import { HOTEL_INFO } from '@/data/mockHotelData';

export default function LoginScreen({ onLogin }) {
  const [fullName, setFullName] = useState('John Carter');
  const [staffId, setStaffId] = useState('FD-MANAGER');
  const [password, setPassword] = useState('••••••••');
  const [role, setRole] = useState('Front Desk Manager');
  const [shift, setShift] = useState('Morning A');

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = fullName.trim() || 'John Carter';
    const emailSlug = cleanName.toLowerCase().replace(/\s+/g, '.');
    onLogin({
      name: cleanName,
      role,
      shift,
      staffId: staffId.trim() || 'FD-MANAGER',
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
        <CardHeader className="border-b bg-muted/30 pb-6 text-center">
          <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md">
            <Building2 className="size-6" />
          </div>
          <CardTitle className="text-xl font-bold tracking-tight">
            {HOTEL_INFO.name}
          </CardTitle>
          <CardDescription>
            Staff Portal &amp; Channel Manager Sign In
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="staff-name" className="flex items-center gap-1.5">
                <User className="size-3.5 text-muted-foreground" />
                <span>Your Full Name *</span>
              </Label>
              <Input
                id="staff-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your name (e.g. John)"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="staff-role">Staff Role</Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger id="staff-role" className="w-full text-xs">
                    <SelectValue placeholder="Select staff role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Front Desk Manager" className="text-xs">
                      Front Desk Manager
                    </SelectItem>
                    <SelectItem value="Hotel Owner / Admin" className="text-xs">
                      Hotel Owner / Admin
                    </SelectItem>
                    <SelectItem
                      value="Night Shift Reception"
                      className="text-xs"
                    >
                      Night Shift Reception
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="staff-shift">Shift</Label>
                <Select value={shift} onValueChange={setShift}>
                  <SelectTrigger id="staff-shift" className="w-full text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Morning A" className="text-xs">
                      Morning A
                    </SelectItem>
                    <SelectItem value="Evening B" className="text-xs">
                      Evening B
                    </SelectItem>
                    <SelectItem value="Night C" className="text-xs">
                      Night C
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="staff-id" className="flex items-center gap-1.5">
                <UserCheck className="size-3.5 text-muted-foreground" />
                <span>Staff ID</span>
              </Label>
              <Input
                id="staff-id"
                type="text"
                required
                value={staffId}
                onChange={(e) => setStaffId(e.target.value)}
                placeholder="Enter staff ID"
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
              <span>Sign In to Dashboard</span>
              <ArrowRight className="size-4" />
            </Button>
          </form>
        </CardContent>

        <CardFooter className="justify-center border-t bg-muted/30 py-3 text-xs font-medium text-muted-foreground">
          <ShieldCheck className="mr-1.5 size-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Authorized Front Desk Access Only</span>
        </CardFooter>
      </Card>
    </div>
  );
}
