import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export const PAYMENT_MODES = [
  'Cash',
  'UPI',
  'Netbanking',
  'Credit Card',
  'Debit Card',
];

export default function PaymentModeFields({
  paymentMode = 'Cash',
  transactionId = '',
  onChangeMode,
  onChangeTransactionId,
  compact = false,
  idPrefix = 'pay',
}) {
  const showTxn = (paymentMode || 'Cash') !== 'Cash';

  return (
    <div
      className={`grid grid-cols-1 gap-3 ${showTxn ? 'sm:grid-cols-2' : ''}`}
    >
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-mode`} className="text-xs">
          Payment Mode
        </Label>
        <Select value={paymentMode || 'Cash'} onValueChange={onChangeMode}>
          <SelectTrigger
            id={`${idPrefix}-mode`}
            size={compact ? 'sm' : undefined}
            className={compact ? 'h-8 w-full text-xs' : 'w-full text-xs'}
          >
            <SelectValue placeholder="Select mode" />
          </SelectTrigger>
          <SelectContent>
            {PAYMENT_MODES.map((m) => (
              <SelectItem key={m} value={m} className="text-xs">
                {m}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {showTxn && (
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-txn`} className="text-xs whitespace-nowrap">
            Transaction / UTR No.
          </Label>
          <Input
            id={`${idPrefix}-txn`}
            value={transactionId || ''}
            onChange={(e) => onChangeTransactionId(e.target.value)}
            placeholder="Enter transaction or UTR number"
            className={compact ? 'h-8 text-xs' : 'text-xs'}
          />
        </div>
      )}
    </div>
  );
}
