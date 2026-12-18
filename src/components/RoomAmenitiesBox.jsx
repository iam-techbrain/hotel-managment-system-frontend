import React, { useState } from 'react';
import {
  Wind,
  Tv,
  Snowflake,
  Coffee,
  Lock,
  DoorClosed,
  Wifi,
  Flame,
  Sun,
  Bath,
  Armchair,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export const DEFAULT_ROOM_AMENITIES = [
  'AC',
  'TV',
  'Fridge',
  'Kettle',
  'Locker',
  'Wardrobe',
];

export function AmenityIcon({ name, className = 'size-3' }) {
  const lower = String(name || '').toLowerCase();
  if (lower.includes('ac') || lower.includes('air')) {
    return <Wind className={`${className} text-sky-600 dark:text-sky-400`} />;
  }
  if (lower.includes('tv') || lower.includes('television')) {
    return <Tv className={`${className} text-primary`} />;
  }
  if (lower.includes('fridge') || lower.includes('refrigerator') || lower.includes('mini bar')) {
    return <Snowflake className={`${className} text-cyan-600 dark:text-cyan-400`} />;
  }
  if (lower.includes('kettle') || lower.includes('coffee') || lower.includes('tea')) {
    return <Coffee className={`${className} text-amber-600 dark:text-amber-400`} />;
  }
  if (lower.includes('locker') || lower.includes('safe')) {
    return <Lock className={`${className} text-slate-600 dark:text-slate-400`} />;
  }
  if (lower.includes('wardrobe') || lower.includes('closet') || lower.includes('cupboard')) {
    return <DoorClosed className={`${className} text-violet-600 dark:text-violet-400`} />;
  }
  if (lower.includes('wifi') || lower.includes('wi-fi') || lower.includes('internet')) {
    return <Wifi className={`${className} text-emerald-600 dark:text-emerald-400`} />;
  }
  if (lower.includes('geyser') || lower.includes('hot')) {
    return <Flame className={`${className} text-orange-600 dark:text-orange-400`} />;
  }
  if (lower.includes('balcony') || lower.includes('view')) {
    return <Sun className={`${className} text-yellow-600 dark:text-yellow-400`} />;
  }
  if (lower.includes('bath') || lower.includes('shower') || lower.includes('tub')) {
    return <Bath className={`${className} text-blue-600 dark:text-blue-400`} />;
  }
  if (lower.includes('sofa') || lower.includes('chair')) {
    return <Armchair className={`${className} text-rose-600 dark:text-rose-400`} />;
  }
  return <Sparkles className={`${className} text-primary/80`} />;
}

export default function RoomAmenitiesBox({
  value = [],
  availableAmenities = DEFAULT_ROOM_AMENITIES,
  onChange,
}) {
  const [customAmenity, setCustomAmenity] = useState('');
  const selectedList = Array.isArray(value) ? value : [];
  const basePool =
    Array.isArray(availableAmenities) && availableAmenities.length > 0
      ? availableAmenities
      : DEFAULT_ROOM_AMENITIES;
  const allChoices = Array.from(new Set([...basePool, ...selectedList]));

  const toggleItem = (item) => {
    const next = selectedList.includes(item)
      ? selectedList.filter((x) => x !== item)
      : [...selectedList, item];
    onChange(next);
  };

  const handleAddCustom = () => {
    const clean = customAmenity.trim();
    if (!clean) return;
    if (!selectedList.includes(clean)) {
      onChange([...selectedList, clean]);
    }
    setCustomAmenity('');
  };

  return (
    <div className="space-y-2.5 rounded-xl border bg-muted/20 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label className="text-xs font-semibold">
          Room Amenities ({selectedList.length} selected)
        </Label>
        <button
          type="button"
          onClick={() =>
            onChange(
              selectedList.length === allChoices.length ? [] : [...allChoices]
            )
          }
          className="text-[11px] font-medium text-primary hover:underline"
        >
          {selectedList.length === allChoices.length ? 'Clear All' : 'Select All'}
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {allChoices.map((item) => {
          const selected = selectedList.includes(item);
          return (
            <button
              key={item}
              type="button"
              onClick={() => toggleItem(item)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                selected
                  ? 'border-primary bg-primary/10 text-primary shadow-2xs'
                  : 'border-border bg-background text-muted-foreground hover:bg-muted/50'
              }`}
            >
              <AmenityIcon name={item} className="size-3" />
              <span>{item}</span>
              <span className="text-[10px] opacity-80">
                {selected ? '−' : '+'}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-1.5 pt-1">
        <Input
          value={customAmenity}
          onChange={(e) => setCustomAmenity(e.target.value)}
          placeholder="Add extra amenity (e.g. Wi-Fi, Balcony)..."
          className="h-7 text-xs"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddCustom();
            }
          }}
        />
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-7 px-2.5 text-[11px]"
          onClick={handleAddCustom}
        >
          + Add
        </Button>
      </div>
    </div>
  );
}
