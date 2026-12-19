import React, { useState, useMemo } from 'react';
import {
  Wrench,
  CheckCircle2,
  Search,
  BedDouble,
  Sparkles,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export default function MaintenanceRoomsView({
  rooms = [],
  onMarkAvailable,
}) {
  const [searchQuery, setSearchQuery] = useState('');

  const maintenanceRooms = useMemo(
    () =>
      rooms.filter(
        (r) =>
          r.type !== 'Hall' &&
          r.number !== '101' &&
          r.status === 'Cleaning/Maintenance'
      ),
    [rooms]
  );

  const availableRoomsCount = useMemo(
    () =>
      rooms.filter(
        (r) =>
          r.type !== 'Hall' &&
          r.number !== '101' &&
          r.status === 'Available'
      ).length,
    [rooms]
  );

  const totalGuestRoomsCount = useMemo(
    () => rooms.filter((r) => r.type !== 'Hall' && r.number !== '101').length,
    [rooms]
  );

  const filteredRooms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return maintenanceRooms;
    return maintenanceRooms.filter(
      (r) =>
        String(r.number || '').toLowerCase().includes(q) ||
        String(r.floor || '').toLowerCase().includes(q) ||
        String(r.type || '').toLowerCase().includes(q) ||
        String(r.housekeepingNote || '').toLowerCase().includes(q)
    );
  }, [maintenanceRooms, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight">
            Maintenance &amp; Housekeeping Rooms
          </h2>
          <p className="text-xs text-muted-foreground">
            Only rooms queued for cleaning or maintenance are listed here — mark a room ready once completed
          </p>
        </div>
      </div>

      {/* Compact KPIs */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card className="py-3">
          <CardContent className="flex items-center justify-between gap-3 px-4">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">
                Cleaning / Maintenance
              </p>
              <p className="text-xl font-bold leading-tight">
                {maintenanceRooms.length}
              </p>
            </div>
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600">
              <Wrench className="size-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="py-3">
          <CardContent className="flex items-center justify-between gap-3 px-4">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">
                Ready / Available Rooms
              </p>
              <p className="text-xl font-bold leading-tight">
                {availableRoomsCount}
              </p>
            </div>
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
              <Sparkles className="size-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="py-3">
          <CardContent className="flex items-center justify-between gap-3 px-4">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">
                Total Guest Rooms
              </p>
              <p className="text-xl font-bold leading-tight">
                {totalGuestRoomsCount}
              </p>
            </div>
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <BedDouble className="size-4" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Maintenance Rooms List Table */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">
                Rooms Needing Attention ({filteredRooms.length})
              </CardTitle>
              <CardDescription>
                List of rooms currently under cleaning or maintenance
              </CardDescription>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search room, floor, note..."
                className="h-8 pl-8 text-xs"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Room &amp; Floor</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Housekeeping / Maintenance Note</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRooms.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-10 text-center text-sm text-muted-foreground"
                    >
                      All rooms are clean and ready! No rooms currently in Cleaning / Maintenance.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRooms.map((room) => (
                    <TableRow key={room.id || room.number}>
                      <TableCell className="text-left whitespace-nowrap">
                        <div className="text-xs font-bold text-foreground">
                          Room {room.number}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          {room.floor}
                        </div>
                      </TableCell>

                      <TableCell className="text-left whitespace-nowrap">
                        <Badge variant="secondary" className="text-[11px]">
                          {room.type}
                        </Badge>
                      </TableCell>

                      <TableCell className="text-left whitespace-nowrap">
                        <Badge
                          variant="outline"
                          className="border-amber-200 bg-amber-50 text-[11px] text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-300"
                        >
                          Cleaning / Maintenance
                        </Badge>
                      </TableCell>

                      <TableCell className="min-w-[200px] whitespace-normal text-xs text-muted-foreground">
                        {room.housekeepingNote ||
                          'Queued for cleaning & inspection'}
                      </TableCell>

                      <TableCell className="text-right whitespace-nowrap">
                        {onMarkAvailable && (
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => onMarkAvailable(room.number)}
                            className="h-8 gap-1.5 bg-emerald-600 text-xs text-white hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="size-3.5" />
                            Mark Clean / Ready
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
