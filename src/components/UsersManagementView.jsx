import React, { useState, useMemo } from 'react';
import { formatRoleLabel } from '@/store/useHotelStore';
import {
  UserPlus,
  Search,
  KeyRound,
  ShieldCheck,
  Users,
  Pencil,
  Mail,
  Phone,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const USER_ROLES = [
  { value: 'admin', label: 'Admin' },
  { value: 'manager', label: 'Manager' },
  { value: 'front-desk', label: 'Front Desk' },
  { value: 'driver', label: 'Driver' },
  { value: 'chef', label: 'Chef' },
  { value: 'waiter', label: 'Waiter' },
  { value: 'housekeeping', label: 'Housekeeping' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'security', label: 'Security' },
];

const SHIFTS = ['Full Day', 'Morning', 'Afternoon', 'Evening', 'Night'];

export default function UsersManagementView({
  users = [],
  onAddUser,
  onUpdateUser,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [addForm, setAddForm] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    accountType: 'staff',
    role: 'front-desk',
    shift: 'Full Day',
  });
  const [showAddPass, setShowAddPass] = useState(false);

  const [editForm, setEditForm] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    accountType: 'staff',
    role: 'front-desk',
    shift: 'Full Day',
  });
  const [showEditPass, setShowEditPass] = useState(false);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        (u.name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.role || '').toLowerCase().includes(q) ||
        (u.phone || '').toLowerCase().includes(q)
    );
  }, [users, searchQuery]);

  const adminCount = users.filter(
    (u) => u.accountType === 'admin' || /admin|owner/i.test(u.role || '')
  ).length;

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!addForm.name.trim() || !addForm.phone.trim() || !addForm.password.trim()) {
      return;
    }
    onAddUser({
      name: addForm.name.trim(),
      phone: addForm.phone.trim(),
      email: addForm.email.trim(),
      password: addForm.password.trim(),
      accountType: addForm.accountType,
      role: addForm.role,
      shift: addForm.shift,
      attendanceStatus: 'Present',
      attendanceDate: new Date().toISOString().split('T')[0],
    });
    setAddForm({
      name: '',
      phone: '',
      email: '',
      password: '',
      accountType: 'staff',
      role: 'front-desk',
      shift: 'Full Day',
    });
    setIsAddOpen(false);
  };

  const openEditModal = (u) => {
    setEditingUser(u);
    setEditForm({
      name: u.name || '',
      phone: u.phone || '',
      email: u.email || '',
      password: '',
      accountType:
        u.accountType === 'admin' || /admin|owner/i.test(u.role || '')
          ? 'admin'
          : 'staff',
      role: u.role || 'front-desk',
      shift: u.shift || 'Full Day',
    });
    setShowEditPass(false);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editingUser) return;
    const payload = {
      name: editForm.name.trim(),
      phone: editForm.phone.trim(),
      email: editForm.email.trim(),
      accountType: editForm.accountType,
      role: editForm.role,
      shift: editForm.shift,
    };
    if (editForm.password.trim()) {
      payload.password = editForm.password.trim();
    }
    onUpdateUser(editingUser.id, payload);
    setEditingUser(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight">
            Users &amp; Access Management
          </h2>
          <p className="text-xs text-muted-foreground">
            Create users, assign roles (Admin / Staff), and update login passwords in the users table.
          </p>
        </div>
        <Button onClick={() => setIsAddOpen(true)} className="gap-1.5">
          <UserPlus className="size-4" />
          Add User
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Total Users
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <span className="text-2xl font-bold">{users.length}</span>
            <Users className="size-5 text-primary" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Admins
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <span className="text-2xl font-bold">{adminCount}</span>
            <ShieldCheck className="size-5 text-emerald-600" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Staff Accounts
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <span className="text-2xl font-bold">
              {Math.max(0, users.length - adminCount)}
            </span>
            <KeyRound className="size-5 text-indigo-600" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-sm font-semibold">
            Registered Users ({filteredUsers.length})
          </CardTitle>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, email, role..."
              className="pl-9"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Email &amp; Phone</TableHead>
                  <TableHead>Role &amp; Access</TableHead>
                  <TableHead>Shift</TableHead>
                  <TableHead>Password</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="py-8 text-center text-sm text-muted-foreground"
                    >
                      No users found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((u) => {
                    const isAdm =
                      u.accountType === 'admin' ||
                      /admin|owner/i.test(u.role || '');
                    return (
                      <TableRow key={u.id}>
                        <TableCell>
                          <div className="font-semibold text-sm">{u.name}</div>
                          <div className="font-mono text-[11px] text-muted-foreground">
                            {u.id}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs">
                          <div className="flex items-center gap-1.5">
                            <Mail className="size-3 text-muted-foreground" />
                            <span>{u.email || '—'}</span>
                          </div>
                          <div className="mt-0.5 flex items-center gap-1.5 text-muted-foreground">
                            <Phone className="size-3" />
                            <span>{u.phone || '—'}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge
                              variant={isAdm ? 'default' : 'secondary'}
                              className="text-[11px]"
                            >
                              {isAdm ? 'Admin' : 'Staff'}
                            </Badge>
                            <span className="text-xs font-medium">
                              {formatRoleLabel(u.role)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-xs">{u.shift || 'Full Day'}</TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className="gap-1 text-[11px] text-emerald-700 dark:text-emerald-400"
                          >
                            <KeyRound className="size-3" />
                            {u.hasPassword ? 'Set' : 'Default'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openEditModal(u)}
                            className="gap-1.5 text-xs"
                          >
                            <Pencil className="size-3.5" />
                            Edit / Password
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add User Modal */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add New User</DialogTitle>
            <DialogDescription>
              Create a new user login account with role, shift, and password.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="add-user-name">Full Name *</Label>
                <Input
                  id="add-user-name"
                  required
                  value={addForm.name}
                  onChange={(e) =>
                    setAddForm((f) => ({ ...f, name: e.target.value }))
                  }
                  placeholder="Enter full name"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="add-user-phone">Phone Number *</Label>
                <Input
                  id="add-user-phone"
                  required
                  value={addForm.phone}
                  onChange={(e) =>
                    setAddForm((f) => ({ ...f, phone: e.target.value }))
                  }
                  placeholder="+91 98XXXXXXXX"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="add-user-email">Login Email</Label>
                <Input
                  id="add-user-email"
                  type="email"
                  value={addForm.email}
                  onChange={(e) =>
                    setAddForm((f) => ({ ...f, email: e.target.value }))
                  }
                  placeholder="user@hoteldeltadream.in"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="add-user-pass">Password *</Label>
                <div className="relative">
                  <Input
                    id="add-user-pass"
                    type={showAddPass ? 'text' : 'password'}
                    required
                    value={addForm.password}
                    onChange={(e) =>
                      setAddForm((f) => ({ ...f, password: e.target.value }))
                    }
                    placeholder="Set login password"
                    className="pr-9"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAddPass((v) => !v)}
                    className="absolute inset-y-0 right-0 flex items-center px-2.5 text-muted-foreground"
                  >
                    {showAddPass ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Access Type</Label>
                <Select
                  value={addForm.accountType}
                  onValueChange={(v) =>
                    setAddForm((f) => ({
                      ...f,
                      accountType: v,
                      role: v === 'admin' ? 'admin' : f.role,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="staff">Staff</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Role</Label>
                <Select
                  value={addForm.role}
                  onValueChange={(v) =>
                    setAddForm((f) => ({
                      ...f,
                      role: v,
                      accountType: /admin|owner/i.test(v) ? 'admin' : 'staff',
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {USER_ROLES.map((r) => (
                      <SelectItem key={r.value} value={r.value}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Shift</Label>
                <Select
                  value={addForm.shift}
                  onValueChange={(v) => setAddForm((f) => ({ ...f, shift: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SHIFTS.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Create User</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit User / Change Role / Change Password Modal */}
      <Dialog
        open={Boolean(editingUser)}
        onOpenChange={(open) => !open && setEditingUser(null)}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit User: {editingUser?.name}</DialogTitle>
            <DialogDescription>
              Update user details, change role, or set a new login password.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="edit-user-name">Full Name *</Label>
                <Input
                  id="edit-user-name"
                  required
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, name: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-user-phone">Phone Number *</Label>
                <Input
                  id="edit-user-phone"
                  required
                  value={editForm.phone}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, phone: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="edit-user-email">Login Email</Label>
                <Input
                  id="edit-user-email"
                  type="email"
                  value={editForm.email}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, email: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-user-pass">
                  New Password (leave blank to keep)
                </Label>
                <div className="relative">
                  <Input
                    id="edit-user-pass"
                    type={showEditPass ? 'text' : 'password'}
                    value={editForm.password}
                    onChange={(e) =>
                      setEditForm((f) => ({ ...f, password: e.target.value }))
                    }
                    placeholder="Enter new password"
                    className="pr-9"
                  />
                  <button
                    type="button"
                    onClick={() => setShowEditPass((v) => !v)}
                    className="absolute inset-y-0 right-0 flex items-center px-2.5 text-muted-foreground"
                  >
                    {showEditPass ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Access Type</Label>
                <Select
                  value={editForm.accountType}
                  onValueChange={(v) =>
                    setEditForm((f) => ({ ...f, accountType: v }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="staff">Staff</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Role</Label>
                <Select
                  value={editForm.role}
                  onValueChange={(v) =>
                    setEditForm((f) => ({
                      ...f,
                      role: v,
                      accountType: /admin|owner/i.test(v) ? 'admin' : 'staff',
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {USER_ROLES.map((r) => (
                      <SelectItem key={r.value} value={r.value}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Shift</Label>
                <Select
                  value={editForm.shift}
                  onValueChange={(v) =>
                    setEditForm((f) => ({ ...f, shift: v }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SHIFTS.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingUser(null)}
              >
                Cancel
              </Button>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
