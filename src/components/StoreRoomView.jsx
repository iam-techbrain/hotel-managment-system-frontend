import React, { useState, useMemo } from 'react';
import {
  Package,
  Plus,
  Minus,
  Search,
  AlertTriangle,
  IndianRupee,
  Boxes,
  Pencil,
  Trash2,
  MapPin,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatINR } from '@/data/mockHotelData';

const STORE_CATEGORIES = [
  'Housekeeping & Linen',
  'Kitchen & Pantry',
  'Toiletries & Guest Amenities',
  'Beverages & Water',
  'Maintenance & Electrical',
  'Cleaning Supplies',
  'General Store',
];

const STORE_UNITS = [
  'pcs',
  'kg',
  'litre',
  'box',
  'pack',
  'bottle',
  'set',
  'roll',
];

const EMPTY_FORM = {
  name: '',
  category: 'General Store',
  quantity: 1,
  unit: 'pcs',
  minStock: 5,
  unitPrice: 0,
  location: '',
  supplier: '',
  notes: '',
};

export default function StoreRoomView({
  items = [],
  onAddItem,
  onUpdateItem,
  onAdjustStock,
  onDeleteItem,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [lowStockOnly, setLowStockOnly] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const summary = useMemo(() => {
    let totalUnits = 0;
    let lowStockCount = 0;
    let totalValue = 0;

    items.forEach((it) => {
      const qty = Math.max(0, Number(it.quantity) || 0);
      const min = Math.max(0, Number(it.minStock) || 0);
      const price = Math.max(0, Number(it.unitPrice) || 0);
      totalUnits += qty;
      totalValue += qty * price;
      if (qty <= min) lowStockCount += 1;
    });

    return {
      totalItems: items.length,
      totalUnits,
      lowStockCount,
      totalValue,
    };
  }, [items]);

  const categories = useMemo(() => {
    const set = new Set(STORE_CATEGORIES);
    items.forEach((it) => {
      if (it.category) set.add(it.category);
    });
    return ['All', ...Array.from(set)];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((it) => {
      if (categoryFilter !== 'All' && it.category !== categoryFilter) {
        return false;
      }
      const qty = Number(it.quantity) || 0;
      const min = Number(it.minStock) || 0;
      if (lowStockOnly && qty > min) {
        return false;
      }
      if (!q) return true;
      return (
        (it.name || '').toLowerCase().includes(q) ||
        (it.category || '').toLowerCase().includes(q) ||
        (it.location || '').toLowerCase().includes(q) ||
        (it.supplier || '').toLowerCase().includes(q) ||
        (it.notes || '').toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, categoryFilter, lowStockOnly]);

  const openAddModal = () => {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      name: item.name || '',
      category: item.category || 'General Store',
      quantity: Number(item.quantity) ?? 0,
      unit: item.unit || 'pcs',
      minStock: Number(item.minStock) ?? 5,
      unitPrice: Number(item.unitPrice) ?? 0,
      location: item.location || '',
      supplier: item.supplier || '',
      notes: item.notes || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    const payload = {
      name: form.name.trim(),
      category: form.category || 'General Store',
      quantity: Math.max(0, Number(form.quantity) || 0),
      unit: form.unit || 'pcs',
      minStock: Math.max(0, Number(form.minStock) || 0),
      unitPrice: Math.max(0, Number(form.unitPrice) || 0),
      location: form.location.trim(),
      supplier: form.supplier.trim(),
      notes: form.notes.trim(),
    };

    if (editingItem) {
      await onUpdateItem(editingItem.id, payload);
    } else {
      await onAddItem(payload);
    }
    setIsModalOpen(false);
    setEditingItem(null);
    setForm(EMPTY_FORM);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight">
            Hotel Store Room &amp; Inventory
          </h2>
          <p className="text-xs text-muted-foreground">
            Independent store stock management — add and track any hotel supplies, linen, kitchen stock, or equipment
          </p>
        </div>
        <Button size="sm" onClick={openAddModal} className="h-8 gap-1.5 text-xs">
          <Plus className="size-3.5" />
          Add Store Item
        </Button>
      </div>

      {/* Compact KPIs */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Card className="py-3">
          <CardContent className="flex items-center justify-between gap-3 px-4">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">
                Total Store Items
              </p>
              <p className="text-xl font-bold leading-tight">
                {summary.totalItems}
              </p>
            </div>
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Package className="size-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="py-3">
          <CardContent className="flex items-center justify-between gap-3 px-4">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">
                Total Stock Units
              </p>
              <p className="text-xl font-bold leading-tight">
                {summary.totalUnits}
              </p>
            </div>
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600">
              <Boxes className="size-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="py-3">
          <CardContent className="flex items-center justify-between gap-3 px-4">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">
                Low Stock Alerts
              </p>
              <p className="text-xl font-bold leading-tight">
                {summary.lowStockCount}
              </p>
            </div>
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600">
              <AlertTriangle className="size-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="py-3">
          <CardContent className="flex items-center justify-between gap-3 px-4">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">
                Inventory Value
              </p>
              <p className="text-xl font-bold leading-tight">
                {formatINR(summary.totalValue)}
              </p>
            </div>
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
              <IndianRupee className="size-4" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Store Items Table Card */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">Store Room Stock List</CardTitle>
              <CardDescription>
                Add unlimited items, adjust quantities in real time, and monitor low-stock alerts
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-[220px]">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search item, rack, supplier..."
                  className="h-8 pl-8 text-xs"
                />
              </div>

              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger size="sm" className="h-8 w-[180px] text-xs">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat} className="text-xs">
                      {cat === 'All' ? 'All Categories' : cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                type="button"
                size="sm"
                variant={lowStockOnly ? 'default' : 'outline'}
                onClick={() => setLowStockOnly((v) => !v)}
                className="h-8 gap-1 px-3 text-xs"
              >
                <AlertTriangle className="size-3.5" />
                Low Stock ({summary.lowStockCount})
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    Item &amp; Category
                  </TableHead>
                  <TableHead>
                    Rack / Location
                  </TableHead>
                  <TableHead>
                    Stock Quantity
                  </TableHead>
                  <TableHead>
                    Min Alert &amp; Status
                  </TableHead>
                  <TableHead>
                    Rate &amp; Value
                  </TableHead>
                  <TableHead className="text-right">
                    Action
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredItems.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="py-10 text-center text-sm text-muted-foreground"
                    >
                      {items.length === 0
                        ? 'Store room is empty. Click "+ Add Store Item" to add your first item.'
                        : 'No store items match the current search or filter.'}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredItems.map((it) => {
                    const qty = Number(it.quantity) || 0;
                    const min = Number(it.minStock) || 0;
                    const isLow = qty <= min;
                    const totalVal = qty * (Number(it.unitPrice) || 0);

                    return (
                      <TableRow key={it.id}>
                        <TableCell className="text-left align-top whitespace-normal">
                          <div className="flex flex-col items-start text-left">
                            <Badge
                              variant="secondary"
                              className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
                            >
                              {it.category || 'General Store'}
                            </Badge>
                            <div className="mt-1 text-xs font-semibold">
                              {it.name}
                            </div>
                            {it.supplier && (
                              <div className="mt-0.5 text-[11px] text-muted-foreground">
                                Supplier: {it.supplier}
                              </div>
                            )}
                            {it.notes && (
                              <div className="mt-0.5 text-[11px] text-muted-foreground">
                                Note: {it.notes}
                              </div>
                            )}
                          </div>
                        </TableCell>

                        <TableCell className="text-left align-top whitespace-nowrap">
                          {it.location ? (
                            <span className="inline-flex items-center gap-1 text-xs text-foreground">
                              <MapPin className="size-3 text-muted-foreground" />
                              {it.location}
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              Main Store
                            </span>
                          )}
                        </TableCell>

                        <TableCell className="text-left align-top whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={qty <= 0}
                              onClick={() => onAdjustStock(it.id, -1)}
                              className="h-7 w-7 p-0"
                              title="Reduce stock by 1"
                            >
                              <Minus className="size-3" />
                            </Button>
                            <span className="min-w-[64px] text-center text-xs font-bold">
                              {qty} {it.unit || 'pcs'}
                            </span>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => onAdjustStock(it.id, 1)}
                              className="h-7 w-7 p-0"
                              title="Add stock by 1"
                            >
                              <Plus className="size-3" />
                            </Button>
                          </div>
                        </TableCell>

                        <TableCell className="text-left align-top whitespace-nowrap">
                          <div className="flex flex-col items-start gap-1">
                            <Badge
                              variant="outline"
                              className={
                                isLow
                                  ? 'border-amber-200 bg-amber-50 text-[10px] text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-300'
                                  : 'border-emerald-200 bg-emerald-50 text-[10px] text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300'
                              }
                            >
                              {isLow ? 'Low Stock' : 'In Stock'}
                            </Badge>
                            <span className="text-[11px] text-muted-foreground">
                              Min: {min} {it.unit || 'pcs'}
                            </span>
                          </div>
                        </TableCell>

                        <TableCell className="text-left align-top whitespace-nowrap">
                          <div className="text-xs font-semibold">
                            {formatINR(totalVal)}
                          </div>
                          <div className="text-[11px] text-muted-foreground">
                            {formatINR(it.unitPrice || 0)} / {it.unit || 'pcs'}
                          </div>
                        </TableCell>

                        <TableCell className="text-right align-top whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => openEditModal(it)}
                              className="h-8 gap-1 px-2.5 text-xs"
                            >
                              <Pencil className="size-3.5" />
                              Edit
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => onDeleteItem(it)}
                              className="h-8 w-8 border-rose-200 p-0 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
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

      {/* Add / Edit Store Item Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-base">
              {editingItem ? 'Edit Store Item' : 'Add Item to Store Room'}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Independent hotel store inventory — separate from guest rooms
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="store-name" className="text-xs">
                  Item Name *
                </Label>
                <Input
                  id="store-name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., King Bed Sheet, Basmati Rice, Mineral Water"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="store-category" className="text-xs">
                  Category
                </Label>
                <Select
                  value={form.category}
                  onValueChange={(val) => setForm({ ...form, category: val })}
                >
                  <SelectTrigger id="store-category" className="w-full text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STORE_CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat} className="text-xs">
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="store-location" className="text-xs">
                  Store Rack / Shelf Location
                </Label>
                <Input
                  id="store-location"
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                  placeholder="e.g., Ground Store - Rack A2"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="store-qty" className="text-xs">
                  Quantity *
                </Label>
                <Input
                  id="store-qty"
                  type="number"
                  min={0}
                  step="any"
                  required
                  value={form.quantity}
                  onChange={(e) =>
                    setForm({ ...form, quantity: e.target.value })
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="store-unit" className="text-xs">
                  Unit
                </Label>
                <Select
                  value={form.unit}
                  onValueChange={(val) => setForm({ ...form, unit: val })}
                >
                  <SelectTrigger id="store-unit" className="w-full text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STORE_UNITS.map((u) => (
                      <SelectItem key={u} value={u} className="text-xs">
                        {u}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="store-min" className="text-xs">
                  Minimum Stock Alert
                </Label>
                <Input
                  id="store-min"
                  type="number"
                  min={0}
                  value={form.minStock}
                  onChange={(e) =>
                    setForm({ ...form, minStock: e.target.value })
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="store-price" className="text-xs">
                  Unit Price (₹)
                </Label>
                <Input
                  id="store-price"
                  type="number"
                  min={0}
                  step="any"
                  value={form.unitPrice}
                  onChange={(e) =>
                    setForm({ ...form, unitPrice: e.target.value })
                  }
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="store-supplier" className="text-xs">
                  Supplier / Vendor (Optional)
                </Label>
                <Input
                  id="store-supplier"
                  value={form.supplier}
                  onChange={(e) =>
                    setForm({ ...form, supplier: e.target.value })
                  }
                  placeholder="e.g., Metro Wholesale / Fresh Mart"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="store-notes" className="text-xs">
                  Notes (Optional)
                </Label>
                <Input
                  id="store-notes"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Brand, quality, expiry or storage notes"
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">
                {editingItem ? 'Save Changes' : 'Add to Store Room'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
