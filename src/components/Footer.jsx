import React from 'react';
import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { HOTEL_INFO } from '@/data/mockHotelData';

export default function Footer({ onNavigateTab, onLogout }) {
  return (
    <footer className="mt-auto border-t bg-card">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs text-muted-foreground sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-foreground">
            {HOTEL_INFO.name}
          </span>
          <span>•</span>
          <span>© 2026 All rights reserved</span>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigateTab('dashboard')}
            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
          >
            Dashboard
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigateTab('rooms')}
            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
          >
            Rooms List
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigateTab('bookings')}
            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
          >
            Bookings
          </Button>
          <Separator orientation="vertical" className="mx-1 h-4" />
          <Button
            variant="ghost"
            size="sm"
            onClick={onLogout}
            className="h-7 gap-1 px-2 text-xs font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <LogOut className="size-3.5" />
            <span>Log Out</span>
          </Button>
        </div>
      </div>
    </footer>
  );
}
