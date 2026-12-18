import React from 'react';
import { Calendar } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { DATE_FILTER_OPTIONS } from '@/lib/dateFilter';

export default function DateFilterBar({
  filter,
  onChange,
  rangeMode = false,
  className = '',
}) {
  const mode = filter?.mode || 'today';

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <Select
        value={mode}
        onValueChange={(nextMode) =>
          onChange({
            ...filter,
            mode: nextMode,
          })
        }
      >
        <SelectTrigger className="h-8 w-[145px] text-xs">
          <div className="flex items-center gap-1.5">
            <Calendar className="size-3.5 text-primary" />
            <SelectValue />
          </div>
        </SelectTrigger>
        <SelectContent>
          {DATE_FILTER_OPTIONS.map((opt) => (
            <SelectItem key={opt.id} value={opt.id} className="text-xs">
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {mode === 'custom' && !rangeMode && (
        <Input
          type="date"
          value={filter?.customDate || ''}
          onChange={(e) =>
            onChange({
              ...filter,
              customDate: e.target.value,
            })
          }
          className="h-8 w-[145px] text-xs"
        />
      )}

      {mode === 'custom' && rangeMode && (
        <div className="flex flex-wrap items-center gap-1.5">
          <Input
            type="date"
            value={filter?.fromDate || ''}
            onChange={(e) =>
              onChange({
                ...filter,
                customDate: '',
                fromDate: e.target.value,
              })
            }
            className="h-8 w-[140px] text-xs"
            aria-label="From date"
          />
          <span className="text-xs text-muted-foreground">to</span>
          <Input
            type="date"
            value={filter?.toDate || ''}
            onChange={(e) =>
              onChange({
                ...filter,
                customDate: '',
                toDate: e.target.value,
              })
            }
            className="h-8 w-[140px] text-xs"
            aria-label="To date"
          />
        </div>
      )}
    </div>
  );
}
