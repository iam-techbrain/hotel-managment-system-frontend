import React, { useState, useMemo } from 'react';
import {
  UtensilsCrossed,
  Plus,
  Minus,
  ShoppingBag,
  IndianRupee,
  Clock,
  CheckCircle2,
  ChefHat,
  BedDouble,
  Pencil,
  Trash2,
  Receipt,
} from 'lucide-react';
import RestaurantBillModal from '@/components/RestaurantBillModal';
import PaymentModeFields from '@/components/PaymentModeFields';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import DateFilterBar from '@/components/DateFilterBar';
import { matchesDateRange } from '@/lib/dateFilter';
import { TODAY_ISO } from '@/data/mockHotelData';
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

const MENU_CATEGORIES = [
  'Breakfast',
  'Main Course',
  'Snacks & Starters',
  'Beverages',
  'Desserts',
];

const ORDER_STATUS_BADGE = {
  Pending:
    'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-300',
  Preparing:
    'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-950/50 dark:text-blue-300',
  Served:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300',
  Cancelled:
    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-300',
};

export default function CafeteriaDiningView({
  isAdmin = false,
  menuItems,
  orders,
  rooms,
  bookings,
  onAddMenuItem,
  onToggleMenuItem,
  onCreateOrder,
  onUpdateOrderStatus,
  onEditMenuItem,
  onEditOrder,
  onDeleteMenuItem,
  onDeleteOrder,
  pmsSettings,
  viewMode = 'all',
}) {
  const [subTab, setSubTab] = useState(viewMode === 'menu' ? 'menu' : 'orders');
  const activeSubTab = viewMode === 'all' ? subTab : viewMode;
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [billOrder, setBillOrder] = useState(null);
  const [dateFilter, setDateFilter] = useState({
    mode: 'today',
    customDate: TODAY_ISO,
  });

  const filteredOrders = useMemo(
    () =>
      orders.filter((o) => {
        if (
          dateFilter.mode === 'today' &&
          (o.status === 'Pending' ||
            o.status === 'Preparing' ||
            o.status === 'Ready' ||
            o.paymentStatus === 'Pending' ||
            o.paymentStatus === 'Pay in Bill')
        ) {
          return true;
        }
        return matchesDateRange(o.orderDate || TODAY_ISO, dateFilter);
      }),
    [orders, dateFilter]
  );

  // Add menu item modal
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [itemName, setItemName] = useState('');
  const [itemCategory, setItemCategory] = useState(MENU_CATEGORIES[1]);
  const [itemPrice, setItemPrice] = useState('');
  const [itemDietType, setItemDietType] = useState('Veg');
  const [itemPrepTime, setItemPrepTime] = useState('15 min');

  // New order modal
  const [isNewOrderOpen, setIsNewOrderOpen] = useState(false);
  const [orderTargetType, setOrderTargetType] = useState('Room');
  const [selectedRoom, setSelectedRoom] = useState('');
  const [tableLabel, setTableLabel] = useState('Cafeteria Table 1');
  const [guestName, setGuestName] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('Room Bill');
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [transactionId, setTransactionId] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [cartQty, setCartQty] = useState({});

  const occupiedBookingsByRoom = useMemo(() => {
    const map = {};
    bookings.forEach((b) => {
      if (b.status === 'Checked-In' || b.status === 'Confirmed') {
        if (!map[b.roomNumber] || b.status === 'Checked-In') {
          map[b.roomNumber] = b;
        }
      }
    });
    return map;
  }, [bookings]);

  const summary = useMemo(() => {
    const diningRevenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const activeOrders = orders.filter(
      (o) => o.status === 'Pending' || o.status === 'Preparing'
    ).length;
    const roomServiceCount = orders.filter((o) => Boolean(o.roomNumber)).length;
    const availableMenuCount = menuItems.filter((m) => m.available).length;
    return {
      diningRevenue,
      activeOrders,
      roomServiceCount,
      availableMenuCount,
      totalMenuCount: menuItems.length,
    };
  }, [orders, menuItems]);

  const filteredMenu = useMemo(() => {
    if (categoryFilter === 'All') return menuItems;
    return menuItems.filter((m) => m.category === categoryFilter);
  }, [menuItems, categoryFilter]);

  const availableMenu = useMemo(
    () => menuItems.filter((m) => m.available),
    [menuItems]
  );

  const cartItems = useMemo(() => {
    return availableMenu
      .filter((m) => (cartQty[m.id] || 0) > 0)
      .map((m) => ({
        menuItemId: m.id,
        name: m.name,
        qty: cartQty[m.id],
        price: m.price,
      }));
  }, [availableMenu, cartQty]);

  const cartTotal = useMemo(
    () => cartItems.reduce((sum, it) => sum + it.qty * it.price, 0),
    [cartItems]
  );

  const handleOpenNewOrder = () => {
    const occupiedRoom =
      rooms.find((r) => r.status === 'Occupied') || rooms[0];
    const rNum = occupiedRoom?.number || '';
    setOrderTargetType('Room');
    setSelectedRoom(rNum);
    setTableLabel('Cafeteria Table 1');
    setGuestName(occupiedBookingsByRoom[rNum]?.guestName || '');
    setPaymentStatus('Room Bill');
    setPaymentMode('Cash');
    setTransactionId('');
    setOrderNotes('');
    setCartQty({});
    setIsNewOrderOpen(true);
  };

  const handleRoomSelect = (val) => {
    setSelectedRoom(val);
    const b = occupiedBookingsByRoom[val];
    setGuestName(b?.guestName || '');
  };

  const adjustQty = (menuId, delta) => {
    setCartQty((prev) => {
      const next = Math.max(0, (prev[menuId] || 0) + delta);
      return { ...prev, [menuId]: next };
    });
  };

  const handleCreateMenuSubmit = (e) => {
    e.preventDefault();
    if (!itemName.trim() || !itemPrice) return;
    onAddMenuItem({
      name: itemName.trim(),
      category: itemCategory,
      price: Number(itemPrice),
      dietType: itemDietType,
      available: true,
      prepTime: itemPrepTime.trim() || '15 min',
    });
    setItemName('');
    setItemPrice('');
    setItemPrepTime('15 min');
    setIsAddMenuOpen(false);
  };

  const handleCreateOrderSubmit = (e) => {
    e.preventDefault();
    if (cartItems.length === 0 || !guestName.trim()) return;
    const orderFor =
      orderTargetType === 'Room'
        ? `Room ${selectedRoom}`
        : orderTargetType === '1st Floor Hall'
          ? '1st Floor Celebration Hall'
          : tableLabel.trim() || 'Cafeteria Table';

    onCreateOrder({
      bookingId:
        orderTargetType === 'Room'
          ? occupiedBookingsByRoom[selectedRoom]?.id || ''
          : '',
      orderFor,
      roomNumber: orderTargetType === 'Room' ? selectedRoom : '',
      guestName: guestName.trim(),
      items: cartItems,
      totalAmount: cartTotal,
      paymentStatus,
      paymentMode,
      transactionId: transactionId.trim(),
      status: 'Pending',
      orderTime: new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      notes: orderNotes.trim(),
    });
    setIsNewOrderOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight">
            {viewMode === 'menu'
              ? 'Restaurant Menu'
              : viewMode === 'orders'
                ? 'Restaurant Orders'
                : 'Cafeteria & Restaurant Dining'}
          </h2>
          <p className="text-xs text-muted-foreground">
            {viewMode === 'menu'
              ? 'Manage dishes, prices, and kitchen availability'
              : 'Track room, table, and hall food orders in real time'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && viewMode !== 'orders' && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsAddMenuOpen(true)}
              className="gap-1.5"
            >
              <ChefHat className="size-4" />
              Add Menu Item
            </Button>
          )}
          {viewMode !== 'menu' && (
            <Button size="sm" onClick={handleOpenNewOrder} className="gap-1.5">
              <Plus className="size-4" />
              Take Food Order
            </Button>
          )}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Card className="py-3">
          <CardContent className="flex items-center justify-between gap-3 px-4">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">
                Dining Sales
              </p>
              <p className="text-xl font-bold leading-tight">
                {formatINR(summary.diningRevenue)}
              </p>
            </div>
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
              <IndianRupee className="size-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="py-3">
          <CardContent className="flex items-center justify-between gap-3 px-4">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">
                Kitchen Queue
              </p>
              <p className="text-xl font-bold leading-tight">
                {summary.activeOrders}
              </p>
            </div>
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600">
              <ShoppingBag className="size-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="py-3">
          <CardContent className="flex items-center justify-between gap-3 px-4">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">
                Room Service Orders
              </p>
              <p className="text-xl font-bold leading-tight">
                {summary.roomServiceCount}
              </p>
            </div>
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <BedDouble className="size-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="py-3">
          <CardContent className="flex items-center justify-between gap-3 px-4">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">
                Active Menu Dishes
              </p>
              <p className="text-xl font-bold leading-tight">
                {summary.availableMenuCount} / {summary.totalMenuCount}
              </p>
            </div>
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600">
              <UtensilsCrossed className="size-4" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeSubTab} onValueChange={setSubTab} className="space-y-4">
        {viewMode === 'all' && (
          <TabsList>
            <TabsTrigger value="orders">
              Orders Queue ({orders.length})
            </TabsTrigger>
            <TabsTrigger value="menu">
              Restaurant Menu ({menuItems.length})
            </TabsTrigger>
          </TabsList>
        )}

        <TabsContent value="orders" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 pb-3">
              <div>
                <CardTitle className="text-base">
                  Cafeteria &amp; Room-Service Orders
                </CardTitle>
                <CardDescription>
                  See what was ordered for each room, table, or hall and track kitchen progress
                </CardDescription>
              </div>
              <DateFilterBar filter={dateFilter} onChange={setDateFilter} />
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order &amp; Time</TableHead>
                      <TableHead>Location &amp; Guest</TableHead>
                      <TableHead>Items Ordered</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOrders.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          className="py-8 text-center text-sm text-muted-foreground"
                        >
                          No restaurant orders found for selected date.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredOrders.map((ord) => (
                      <TableRow key={ord.id}>
                        <TableCell className="text-left align-top whitespace-nowrap">
                          <div className="font-semibold">{ord.code || ord.id}</div>
                          <div className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="size-3" />
                            {ord.orderTime}
                          </div>
                        </TableCell>
                        <TableCell className="max-w-[220px] text-left align-top whitespace-normal">
                          <div className="flex flex-col items-start text-left">
                            <Badge
                              variant="secondary"
                              className="mb-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
                            >
                              {ord.orderFor}
                            </Badge>
                            <div className="text-sm font-medium">
                              {ord.guestName}
                            </div>
                            {ord.notes && (
                              <div className="mt-0.5 text-[11px] text-muted-foreground">
                                {ord.notes}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="min-w-[220px] max-w-sm text-left align-top whitespace-normal">
                          <ul className="space-y-0.5 text-xs">
                            {(ord.items || []).map((it, idx) => (
                              <li key={`${ord.id}-${idx}`}>
                                <span className="font-semibold">{it.qty}x</span>{' '}
                                {it.name}{' '}
                                <span className="text-muted-foreground">
                                  ({formatINR(it.price * it.qty)})
                                </span>
                              </li>
                            ))}
                          </ul>
                        </TableCell>
                        <TableCell className="text-left align-top whitespace-nowrap">
                          <div className="flex flex-col items-start text-left">
                            <div className="font-bold">
                              {formatINR(ord.totalAmount)}
                            </div>
                            <Badge
                              variant="outline"
                              className="mt-1 rounded-md px-1.5 py-0.5 text-[10px]"
                            >
                              {ord.paymentStatus}
                            </Badge>
                            {ord.paymentMode && ord.paymentStatus === 'Paid' && (
                              <span className="mt-0.5 text-[10px] text-muted-foreground">
                                {ord.paymentMode}
                                {ord.transactionId ? ` (${ord.transactionId})` : ''}
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-left align-top whitespace-nowrap">
                          <Badge
                            variant="outline"
                            className={ORDER_STATUS_BADGE[ord.status] || ''}
                          >
                            {ord.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right align-top">
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            {ord.status === 'Pending' && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 px-2.5 text-xs"
                                onClick={() =>
                                  onUpdateOrderStatus(ord.id, 'Preparing')
                                }
                              >
                                Start Preparing
                              </Button>
                            )}
                            {(ord.status === 'Pending' ||
                              ord.status === 'Preparing') && (
                              <Button
                                size="sm"
                                className="h-8 px-2.5 text-xs"
                                onClick={() =>
                                  onUpdateOrderStatus(ord.id, 'Served')
                                }
                              >
                                <CheckCircle2 className="mr-1 size-3.5" />
                                Mark Served
                              </Button>
                            )}
                            {ord.status !== 'Cancelled' && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setBillOrder(ord)}
                                className="h-8 gap-1 border-primary/30 px-2.5 text-xs text-primary hover:bg-primary/5"
                              >
                                <Receipt className="size-3.5" />
                                Bill
                              </Button>
                            )}
                            {onEditOrder && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => onEditOrder(ord)}
                                className="h-8 gap-1 px-2.5 text-xs"
                              >
                                <Pencil className="size-3.5" />
                                Edit
                              </Button>
                            )}
                            {onDeleteOrder && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => onDeleteOrder(ord)}
                                className="h-8 w-8 border-rose-200 p-0 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400"
                              >
                                <Trash2 className="size-3.5" />
                              </Button>
                            )}
                            {ord.status !== 'Cancelled' && (
                              <Select
                                value={ord.paymentStatus || 'Room Bill'}
                                onValueChange={(val) =>
                                  onUpdateOrderStatus(ord.id, ord.status, val)
                                }
                              >
                                <SelectTrigger
                                  size="sm"
                                  className="h-8 w-[124px] text-xs"
                                >
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Room Bill" className="text-xs">
                                    Pay in Bill
                                  </SelectItem>
                                  <SelectItem value="Paid" className="text-xs">
                                    Paid
                                  </SelectItem>
                                  <SelectItem value="Pending" className="text-xs">
                                    Pay Later
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="menu" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {['All', ...MENU_CATEGORIES].map((cat) => (
                <Button
                  key={cat}
                  size="xs"
                  variant={categoryFilter === cat ? 'default' : 'outline'}
                  onClick={() => setCategoryFilter(cat)}
                >
                  {cat}
                </Button>
              ))}
            </div>
            {isAdmin && (
              <Button
                size="xs"
                variant="outline"
                onClick={() => setIsAddMenuOpen(true)}
              >
                + Add Dish
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredMenu.map((item) => (
              <Card
                key={item.id}
                className={!item.available ? 'opacity-65' : undefined}
              >
                <CardContent className="flex h-full flex-col justify-between gap-3 p-4">
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <Badge variant="outline" className="text-[10px]">
                        {item.category}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={
                          item.dietType === 'Non-Veg'
                            ? 'border-rose-300 text-[10px] text-rose-700'
                            : 'border-emerald-300 text-[10px] text-emerald-700'
                        }
                      >
                        {item.dietType}
                      </Badge>
                    </div>
                    <h3 className="text-sm font-semibold">{item.name}</h3>
                    <p className="text-xs text-muted-foreground">
                      Prep time: {item.prepTime}
                    </p>
                  </div>
                  <div className="flex items-center justify-between border-t pt-3">
                    <span className="text-base font-bold">
                      {formatINR(item.price)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {onEditMenuItem && (
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => onEditMenuItem(item)}
                          className="gap-1"
                        >
                          <Pencil className="size-3" />
                          Edit
                        </Button>
                      )}
                      {onDeleteMenuItem && (
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => onDeleteMenuItem(item)}
                          className="gap-1 border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400"
                        >
                          <Trash2 className="size-3" />
                        </Button>
                      )}
                      <Button
                        size="xs"
                        variant={item.available ? 'outline' : 'secondary'}
                        onClick={() => onToggleMenuItem(item.id)}
                      >
                        {item.available ? 'Available' : 'Out of Stock'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Add Menu Item Dialog */}
      <Dialog open={isAddMenuOpen} onOpenChange={setIsAddMenuOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Restaurant Menu Item</DialogTitle>
            <DialogDescription>
              Add a new dish, beverage, or combo to the hotel cafeteria menu.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateMenuSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="menu-name">Dish / Item Name</Label>
              <Input
                id="menu-name"
                required
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="Enter dish or item name"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="min-w-0 space-y-1.5">
                <Label>Category</Label>
                <Select value={itemCategory} onValueChange={setItemCategory}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MENU_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="min-w-0 space-y-1.5">
                <Label>Diet Type</Label>
                <Select value={itemDietType} onValueChange={setItemDietType}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Veg">Veg</SelectItem>
                    <SelectItem value="Non-Veg">Non-Veg</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="menu-price">Price (INR)</Label>
                <Input
                  id="menu-price"
                  type="number"
                  min={1}
                  required
                  value={itemPrice}
                  onChange={(e) => setItemPrice(e.target.value)}
                  placeholder="250"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="menu-prep">Prep Time</Label>
                <Input
                  id="menu-prep"
                  value={itemPrepTime}
                  onChange={(e) => setItemPrepTime(e.target.value)}
                  placeholder="15 min"
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddMenuOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Add to Menu</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* New Food Order Dialog */}
      <Dialog open={isNewOrderOpen} onOpenChange={setIsNewOrderOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>New Cafeteria / Room Service Order</DialogTitle>
            <DialogDescription>
              Select guest room or cafeteria table and add items from the menu.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateOrderSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="min-w-0 space-y-1.5">
                <Label>Order For</Label>
                <Select
                  value={orderTargetType}
                  onValueChange={setOrderTargetType}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Room">Guest Room</SelectItem>
                    <SelectItem value="Cafeteria Table">
                      Cafeteria Dine-In Table
                    </SelectItem>
                    <SelectItem value="1st Floor Hall">
                      1st Floor Banquet Hall
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {orderTargetType === 'Room' ? (
                <div className="min-w-0 space-y-1.5">
                  <Label>Select Room</Label>
                  <Select value={selectedRoom} onValueChange={handleRoomSelect}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Room" />
                    </SelectTrigger>
                    <SelectContent>
                      {rooms.map((r) => {
                        const b = occupiedBookingsByRoom[r.number];
                        return (
                          <SelectItem key={r.number} value={r.number}>
                            Room {r.number}{' '}
                            {b ? `— ${b.guestName}` : `(${r.status})`}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <Label htmlFor="table-label">Table / Area Label</Label>
                  <Input
                    id="table-label"
                    value={tableLabel}
                    onChange={(e) => setTableLabel(e.target.value)}
                    placeholder="Cafeteria Table 2"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="order-guest">Guest / Customer Name</Label>
                <Input
                  id="order-guest"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Guest name"
                />
              </div>
              <div className="min-w-0 space-y-1.5">
                <Label>Payment Mode</Label>
                <Select value={paymentStatus} onValueChange={setPaymentStatus}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Room Bill">Add to Room Bill</SelectItem>
                    <SelectItem value="Paid">Paid Cash / UPI</SelectItem>
                    <SelectItem value="Pending">Pay Later</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {paymentStatus === 'Paid' && (
              <PaymentModeFields
                paymentMode={paymentMode}
                transactionId={transactionId}
                onChangeMode={setPaymentMode}
                onChangeTransactionId={setTransactionId}
                compact
                idPrefix="order-pay"
              />
            )}

            <div className="space-y-2">
              <Label>Select Menu Items</Label>
              <div className="max-h-44 space-y-2 overflow-y-auto rounded-lg border p-2.5">
                {availableMenu.map((m) => {
                  const qty = cartQty[m.id] || 0;
                  return (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-2 rounded-md border bg-muted/20 px-3 py-2 text-xs"
                    >
                      <div>
                        <div className="font-medium">{m.name}</div>
                        <div className="text-muted-foreground">
                          {m.category} • {formatINR(m.price)}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          className="size-7"
                          onClick={() => adjustQty(m.id, -1)}
                        >
                          <Minus className="size-3" />
                        </Button>
                        <span className="w-6 text-center font-semibold">
                          {qty}
                        </span>
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          className="size-7"
                          onClick={() => adjustQty(m.id, 1)}
                        >
                          <Plus className="size-3" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="order-notes">Kitchen Instructions</Label>
              <Input
                id="order-notes"
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="Enter kitchen instructions (less spicy, extra cutlery)"
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-4 py-2.5">
              <span className="text-sm font-medium">
                Order Total ({cartItems.reduce((s, i) => s + i.qty, 0)} items)
              </span>
              <span className="text-lg font-bold">{formatINR(cartTotal)}</span>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsNewOrderOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={cartItems.length === 0}>
                Place Order
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <RestaurantBillModal
        order={
          billOrder
            ? orders.find((o) => o.id === billOrder.id) || billOrder
            : null
        }
        pmsSettings={pmsSettings}
        onClose={() => setBillOrder(null)}
        onMarkPaid={(ord) => onUpdateOrderStatus(ord.id, ord.status, 'Paid')}
      />
    </div>
  );
}
