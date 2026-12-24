import React, { useState, useEffect } from 'react';
import { Pencil } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import RoomAmenitiesBox, {
  DEFAULT_ROOM_AMENITIES,
} from '@/components/RoomAmenitiesBox';
import RoomImageInput from '@/components/RoomImageInput';
import { PAYMENT_MODES } from '@/components/PaymentModeFields';

const FIELD_CONFIGS = {
  room: {
    title: (item) =>
      `${item.type === 'Hall' ? 'Edit Banquet Hall' : 'Edit Room'} ${item.number}`,
    description: 'Update floor, category, nightly/package rate, status, or note.',
    fields: [
      { key: 'floor', label: 'Floor', type: 'text' },
      {
        key: 'type',
        label: 'Room Type',
        type: 'select',
        options: ['Deluxe', 'Premium Deluxe', 'Hall'],
      },
      { key: 'pricePerNight', label: 'Tariff / Package Rate (₹)', type: 'number' },
      {
        key: 'status',
        label: 'Status',
        type: 'select',
        options: ['Available', 'Occupied', 'Reserved', 'Cleaning/Maintenance'],
      },
      { key: 'housekeepingNote', label: 'Note / Description', type: 'text', full: true },
    ],
  },
  booking: {
    title: (item) =>
      `${item.bookingKind === 'hall' ? 'Edit Hall Booking' : 'Edit Room Booking'} #${item.code || item.id}`,
    description: 'Update guest details, dates, room, amount, or status.',
    fields: [
      { key: 'guestName', label: 'Guest Name', type: 'text' },
      { key: 'phone', label: 'Phone Number', type: 'text' },
      { key: 'companyName', label: 'Company / Org Name', type: 'text' },
      { key: 'companyGstin', label: 'Buyer GSTIN (15-digit)', type: 'text' },
      { key: 'roomNumber', label: 'Room Number', type: 'text' },
      {
        key: 'sourceLabel',
        label: 'Booking Source',
        type: 'select',
        options: 'bookingSources',
      },
      { key: 'checkIn', label: 'Check-In Date', type: 'date' },
      { key: 'checkOut', label: 'Check-Out Date', type: 'date' },
      { key: 'amount', label: 'Total Amount (₹)', type: 'number' },
      { key: 'concession', label: 'Concession / Discount (₹)', type: 'number' },
      {
        key: 'paymentStatus',
        label: 'Payment Status',
        type: 'select',
        options: ['Paid', 'Pay at Hotel', 'Pending'],
      },
      {
        key: 'paymentMode',
        label: 'Payment Mode',
        type: 'select',
        options: PAYMENT_MODES,
      },
      {
        key: 'transactionId',
        label: 'Transaction / UTR No.',
        type: 'text',
        showWhen: (s) => (s.paymentMode || 'Cash') !== 'Cash',
      },
      {
        key: 'status',
        label: 'Booking Status',
        type: 'select',
        options: ['Confirmed', 'Booked', 'Checked-In', 'Checked-Out', 'Cancelled'],
      },
      { key: 'notes', label: 'Notes', type: 'text', full: true },
    ],
  },
  trip: {
    title: (item) => `Edit Driver Trip #${item.id}`,
    description: 'Update driver, guest, pickup/drop locations, or trip status.',
    fields: [
      { key: 'driverName', label: 'Driver Name', type: 'text' },
      { key: 'vehicleInfo', label: 'Vehicle Info', type: 'text' },
      { key: 'roomNumber', label: 'Room Number', type: 'text' },
      { key: 'guestName', label: 'Guest Name', type: 'text' },
      { key: 'pickupLocation', label: 'Pickup Location', type: 'text' },
      { key: 'dropLocation', label: 'Drop Location', type: 'text' },
      { key: 'tripDate', label: 'Trip Date', type: 'date' },
      { key: 'dispatchTime', label: 'Dispatch Time', type: 'text' },
      {
        key: 'status',
        label: 'Trip Status',
        type: 'select',
        options: ['Scheduled', 'En Route', 'Picked Up', 'Completed', 'Cancelled'],
      },
      {
        key: 'billingMode',
        label: 'Payment / Billing',
        type: 'select',
        options: ['Free / Complimentary', 'Chargeable'],
      },
      {
        key: 'amount',
        label: 'Charge Amount (₹)',
        type: 'number',
        showWhen: (state) => state.billingMode === 'Chargeable',
      },
      { key: 'notes', label: 'Notes', type: 'text', full: true },
    ],
  },
  menu: {
    title: (item) => `Edit Menu Item: ${item.name}`,
    description: 'Update dish name, price, category, diet type, or prep time.',
    fields: [
      { key: 'name', label: 'Dish / Item Name', type: 'text', full: true },
      {
        key: 'category',
        label: 'Category',
        type: 'select',
        options: [
          'Beverages',
          'Breakfast',
          'Main Course',
          'Snacks & Starters',
          'Desserts',
        ],
      },
      {
        key: 'dietType',
        label: 'Diet Type',
        type: 'select',
        options: ['Veg', 'Non-Veg'],
      },
      { key: 'price', label: 'Price (₹)', type: 'number' },
      { key: 'prepTime', label: 'Prep Time', type: 'text' },
    ],
  },
  order: {
    title: (item) => `Edit Dining Order #${item.id}`,
    description: 'Update guest name, room/table, total amount, or order status.',
    fields: [
      { key: 'orderFor', label: 'Order For', type: 'text' },
      { key: 'guestName', label: 'Guest Name', type: 'text' },
      { key: 'totalAmount', label: 'Total Amount (₹)', type: 'number' },
      {
        key: 'paymentStatus',
        label: 'Payment Status',
        type: 'select',
        options: ['Room Bill', 'Paid', 'Pending'],
      },
      {
        key: 'status',
        label: 'Order Status',
        type: 'select',
        options: ['Pending', 'Preparing', 'Served', 'Cancelled'],
      },
      { key: 'notes', label: 'Kitchen Notes', type: 'text' },
    ],
  },
  staff: {
    title: (item) => `Edit Staff: ${item.name}`,
    description: 'Update staff name, phone, role, shift, or assigned vehicle.',
    fields: [
      { key: 'name', label: 'Full Name', type: 'text' },
      { key: 'phone', label: 'Phone Number', type: 'text' },
      {
        key: 'role',
        label: 'Role',
        type: 'select',
        options: [
          'Driver',
          'Front Desk',
          'Housekeeping',
          'Chef',
          'Waiter',
          'Maintenance',
          'Security',
          'Manager',
        ],
      },
      {
        key: 'shift',
        label: 'Shift',
        type: 'select',
        options: [
          'Full Day',
          'Morning',
          'Afternoon',
          'Evening',
          'Night',
        ],
      },
      { key: 'vehicleAssigned', label: 'Assigned Vehicle', type: 'text', full: true },
      { key: 'notes', label: 'Notes', type: 'text', full: true },
    ],
  },
  complaint: {
    title: (item) => `Edit Complaint #${item.id}`,
    description: 'Update room/area, priority, assigned staff, or description.',
    fields: [
      { key: 'roomNumber', label: 'Room / Area', type: 'text' },
      { key: 'guestName', label: 'Guest / Reporter', type: 'text' },
      {
        key: 'category',
        label: 'Category',
        type: 'select',
        options: [
          'AC / Cooling',
          'Plumbing / Water',
          'Wi-Fi / TV',
          'Housekeeping',
          'Electrical',
          'Noise / Other',
        ],
      },
      {
        key: 'priority',
        label: 'Priority',
        type: 'select',
        options: ['Low', 'Medium', 'High', 'Urgent'],
      },
      { key: 'assignedTo', label: 'Assigned Staff', type: 'text' },
      {
        key: 'status',
        label: 'Status',
        type: 'select',
        options: ['Open', 'In Progress', 'Resolved'],
      },
      { key: 'description', label: 'Description', type: 'text', full: true },
      { key: 'resolutionNote', label: 'Resolution Note', type: 'text', full: true },
    ],
  },
  feedback: {
    title: (item) => `Edit Guest Feedback #${item.id}`,
    description: 'Update guest name, room, ratings, comment, or review status.',
    fields: [
      { key: 'guestName', label: 'Guest Name', type: 'text' },
      { key: 'roomNumber', label: 'Room / Hall', type: 'text' },
      {
        key: 'rating',
        label: 'Overall Rating',
        type: 'select',
        options: ['5', '4', '3', '2', '1'],
      },
      {
        key: 'status',
        label: 'Status',
        type: 'select',
        options: ['New', 'Reviewed', 'Follow-Up Needed'],
      },
      { key: 'highlightTag', label: 'Highlight Area', type: 'text' },
      { key: 'comment', label: 'Guest Comment', type: 'text', full: true },
    ],
  },
};

export default function AdminEditDialog({
  target,
  availableAmenities = DEFAULT_ROOM_AMENITIES,
  channels = [],
  onClose,
  onSave,
}) {
  const [formState, setFormState] = useState({});

  useEffect(() => {
    if (target?.item) {
      const next = { ...target.item };
      if (next.rating !== undefined) next.rating = String(next.rating);
      if (target.type === 'room') {
        next.amenities = Array.isArray(next.amenities)
          ? next.amenities
          : [...DEFAULT_ROOM_AMENITIES];
      }
      if (target.type === 'trip') {
        next.billingMode =
          next.isFree === false ? 'Chargeable' : 'Free / Complimentary';
        next.amount = next.amount ?? 0;
      }
      setFormState(next);
    }
  }, [target]);

  if (!target) return null;
  const config = FIELD_CONFIGS[target.type];
  if (!config) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { ...formState };
    if (target.type === 'room') {
      payload.pricePerNight = Number(payload.pricePerNight) || 0;
    } else if (target.type === 'booking') {
      payload.amount = Number(payload.amount) || 0;
      payload.concession = Number(payload.concession) || 0;
      const matchedChannel = channels.find(
        (c) =>
          String(c.label || '').toLowerCase() ===
          String(payload.sourceLabel || '').toLowerCase()
      );
      payload.channel = matchedChannel ? matchedChannel.id : 'DIRECT';
    } else if (target.type === 'menu') {
      payload.price = Number(payload.price) || 0;
    } else if (target.type === 'order') {
      payload.totalAmount = Number(payload.totalAmount) || 0;
    } else if (target.type === 'feedback') {
      payload.rating = Number(payload.rating) || 5;
    } else if (target.type === 'trip') {
      payload.isFree = payload.billingMode !== 'Chargeable';
      payload.amount = payload.isFree
        ? 0
        : Math.max(0, Number(payload.amount) || 0);
      delete payload.billingMode;
    }
    onSave(target.type, target.item, payload);
    onClose();
  };

  return (
    <Dialog open={Boolean(target)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Pencil className="size-4 text-primary" />
            {config.title(target.item)}
          </DialogTitle>
          <DialogDescription>{config.description}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {config.fields
              .filter((f) => !f.showWhen || f.showWhen(formState))
              .map((f) => {
                const resolvedOptions =
                  f.options === 'bookingSources'
                    ? Array.from(
                        new Set([
                          'Walk-in',
                          'Phone Call',
                          'Corporate',
                          ...channels
                            .filter((c) => c.active !== false && c.id !== 'DIRECT')
                            .map((c) => c.label)
                            .filter(Boolean),
                          ...(formState.sourceLabel ? [formState.sourceLabel] : []),
                        ])
                      )
                    : f.options;
                return (
              <div
                key={f.key}
                className={`min-w-0 space-y-1.5 ${f.full ? 'sm:col-span-2' : ''}`}
              >
                <Label className="text-xs">{f.label}</Label>
                {f.type === 'select' ? (
                  <Select
                    value={String(formState[f.key] ?? resolvedOptions[0])}
                    onValueChange={(val) =>
                      setFormState((prev) => ({ ...prev, [f.key]: val }))
                    }
                  >
                    <SelectTrigger className="w-full text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {resolvedOptions.map((opt) => (
                        <SelectItem key={opt} value={opt} className="text-xs">
                          {opt}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    type={f.type}
                    value={formState[f.key] ?? ''}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        [f.key]: e.target.value,
                      }))
                    }
                  />
                )}
              </div>
                );
              })}
          </div>

          {target.type === 'room' && formState.type !== 'Hall' && (
            <RoomAmenitiesBox
              value={formState.amenities || []}
              availableAmenities={availableAmenities}
              onChange={(nextAmenities) =>
                setFormState((prev) => ({ ...prev, amenities: nextAmenities }))
              }
            />
          )}

          {target.type === 'room' && (
            <RoomImageInput
              value={formState.imageUrl || ''}
              onChange={(nextImg) =>
                setFormState((prev) => ({ ...prev, imageUrl: nextImg }))
              }
            />
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
