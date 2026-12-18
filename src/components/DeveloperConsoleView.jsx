import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Terminal,
  Database,
  HardDrive,
  RefreshCw,
  LogOut,
  Trash2,
  Pencil,
  Search,
  Activity,
  Server,
  AlertTriangle,
  Eye,
  Download,
  Calendar,
  Clock,
  Copy,
  Check,
  Table2,
  ChevronsUpDown,
  Lock,
  Unlock,
  Eraser,
} from 'lucide-react';
import { toast } from 'sonner';
import { hotelApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import ModeToggle from '@/components/ModeToggle';
import ConfirmDeleteDialog from '@/components/ConfirmDeleteDialog';
import { HOTEL_INFO } from '@/data/mockHotelData';

function formatUptime(sec = 0) {
  const days = Math.floor(sec / 86400);
  const hrs = Math.floor((sec % 86400) / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const rem = sec % 60;
  return days > 0 ? `${days}d ${hrs}h ${mins}m` : `${hrs}h ${mins}m ${rem}s`;
}

function formatPossibleTimestamp(colName, val) {
  if (val === null || val === undefined || val === '') return null;
  const str = String(val).trim();
  const isTimeCol = /date|time|created|updated|at$/i.test(colName);

  if (/^\d{4}-\d{2}-\d{2}(T|\s)\d{2}:\d{2}/.test(str)) {
    const d = new Date(str);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      });
    }
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    const d = new Date(`${str}T00:00:00`);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    }
  }
  if (isTimeCol && /^\d{10,13}$/.test(str)) {
    const num = str.length === 10 ? Number(str) * 1000 : Number(str);
    const d = new Date(num);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      });
    }
  }
  return null;
}

function tryParseJson(val) {
  if (val && typeof val === 'object') return val;
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (
    !(trimmed.startsWith('{') && trimmed.endsWith('}')) &&
    !(trimmed.startsWith('[') && trimmed.endsWith(']'))
  ) {
    return null;
  }
  try {
    return JSON.parse(trimmed);
  } catch {
    return null;
  }
}

function tryPrettyJson(val) {
  const parsed = tryParseJson(val);
  return parsed ? JSON.stringify(parsed, null, 2) : null;
}

function AppSettingsBreakdown({ rows }) {
  const parsedData = useMemo(() => {
    const scalarRows = [];
    let storeItems = [];
    let signatures = [];
    let activeSignatureId = '';

    rows.forEach((row) => {
      const raw = row.value ?? row.data ?? row.settings ?? row.json;
      const obj = tryParseJson(raw);
      if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
        if (Array.isArray(obj.storeItems)) storeItems = obj.storeItems;
        if (Array.isArray(obj.signatures)) signatures = obj.signatures;
        if (obj.activeSignatureId) activeSignatureId = obj.activeSignatureId;

        Object.entries(obj).forEach(([k, v]) => {
          if (k === 'storeItems' || k === 'signatures') return;
          scalarRows.push({
            rowKey: row.key || row.id || row._rowid,
            settingKey: k,
            value:
              v === null || v === undefined
                ? '—'
                : typeof v === 'object'
                  ? JSON.stringify(v)
                  : String(v),
            type: Array.isArray(v) ? 'array' : typeof v,
            updatedAt: row.updated_at || row.updatedAt || '',
          });
        });
      }
    });

    return { scalarRows, storeItems, signatures, activeSignatureId };
  }, [rows]);

  if (
    parsedData.scalarRows.length === 0 &&
    parsedData.storeItems.length === 0 &&
    parsedData.signatures.length === 0
  ) {
    return null;
  }

  return (
    <div className="mt-6 space-y-5">
      {parsedData.scalarRows.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold">
              App Settings — Clear Key-Value Breakdown ({parsedData.scalarRows.length})
            </h4>
            <Badge variant="secondary" className="text-[11px]">
              Parsed from JSON
            </Badge>
          </div>
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="text-[11px] uppercase">Setting Key</TableHead>
                  <TableHead className="text-[11px] uppercase">Value</TableHead>
                  <TableHead className="text-[11px] uppercase">Type</TableHead>
                  <TableHead className="text-[11px] uppercase">Last Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {parsedData.scalarRows.map((item) => (
                  <TableRow key={`${item.rowKey}-${item.settingKey}`}>
                    <TableCell className="font-mono text-xs font-semibold text-primary">
                      {item.settingKey}
                    </TableCell>
                    <TableCell className="max-w-md break-all text-xs">
                      {item.value}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {item.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-mono text-[11px] text-muted-foreground">
                      {item.updatedAt
                        ? formatPossibleTimestamp('updated_at', item.updatedAt) ||
                          item.updatedAt
                        : '—'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {parsedData.storeItems.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold">
              Store Room Items Table ({parsedData.storeItems.length})
            </h4>
            <Badge variant="secondary" className="text-[11px]">
              app_settings.storeItems
            </Badge>
          </div>
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="text-[11px] uppercase">ID</TableHead>
                  <TableHead className="text-[11px] uppercase">Item Name</TableHead>
                  <TableHead className="text-[11px] uppercase">Category</TableHead>
                  <TableHead className="text-[11px] uppercase">Stock</TableHead>
                  <TableHead className="text-[11px] uppercase">Min Alert</TableHead>
                  <TableHead className="text-[11px] uppercase">Unit Price</TableHead>
                  <TableHead className="text-[11px] uppercase">Location</TableHead>
                  <TableHead className="text-[11px] uppercase">Updated At</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {parsedData.storeItems.map((it) => (
                  <TableRow key={it.id}>
                    <TableCell className="font-mono text-[11px]">{it.id}</TableCell>
                    <TableCell className="text-xs font-semibold">{it.name}</TableCell>
                    <TableCell className="text-xs">{it.category}</TableCell>
                    <TableCell className="text-xs font-semibold">
                      {it.quantity} {it.unit}
                    </TableCell>
                    <TableCell className="text-xs">{it.minStock}</TableCell>
                    <TableCell className="font-mono text-xs">₹{it.unitPrice || 0}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {it.location || 'Main Store'}
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-mono text-[11px] text-muted-foreground">
                      {it.updatedAt
                        ? formatPossibleTimestamp('updatedAt', it.updatedAt) ||
                          it.updatedAt
                        : '—'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {parsedData.signatures.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold">
              Uploaded Bill Signatures ({parsedData.signatures.length})
            </h4>
            <Badge variant="secondary" className="text-[11px]">
              app_settings.signatures
            </Badge>
          </div>
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="text-[11px] uppercase">ID</TableHead>
                  <TableHead className="text-[11px] uppercase">Label</TableHead>
                  <TableHead className="text-[11px] uppercase">Status</TableHead>
                  <TableHead className="text-[11px] uppercase">Added At</TableHead>
                  <TableHead className="text-[11px] uppercase">Preview</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {parsedData.signatures.map((sig) => (
                  <TableRow key={sig.id}>
                    <TableCell className="font-mono text-[11px]">{sig.id}</TableCell>
                    <TableCell className="text-xs font-semibold">{sig.label}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          sig.id === parsedData.activeSignatureId
                            ? 'default'
                            : 'outline'
                        }
                        className="text-[10px]"
                      >
                        {sig.id === parsedData.activeSignatureId
                          ? 'Active on Bill'
                          : 'Saved'}
                      </Badge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-mono text-[11px] text-muted-foreground">
                      {sig.uploadedAt
                        ? formatPossibleTimestamp('uploadedAt', sig.uploadedAt) ||
                          sig.uploadedAt
                        : '—'}
                    </TableCell>
                    <TableCell>
                      {sig.dataUrl ? (
                        <img
                          src={sig.dataUrl}
                          alt={sig.label}
                          className="h-8 max-w-[120px] rounded border bg-white object-contain p-0.5"
                        />
                      ) : (
                        '—'
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}

function DeveloperSidebar({
  activeView,
  selectedTable,
  overview,
  redisCount,
  pmsSettings,
  onSelectOverview,
  onSelectRedis,
  onSelectTable,
}) {
  const { isMobile, setOpenMobile } = useSidebar();

  const closeMobileIfNeeded = () => {
    if (isMobile) setOpenMobile(false);
  };

  return (
    <Sidebar collapsible="icon" variant="sidebar">
      <SidebarHeader className="border-b border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip="Developer Console"
              onClick={() => {
                onSelectOverview();
                closeMobileIfNeeded();
              }}
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                <Terminal className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">Developer Admin</span>
                <span className="truncate text-xs text-muted-foreground">
                  {pmsSettings?.hotelName || HOTEL_INFO.name}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>System</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={activeView === 'overview'}
                  tooltip="Dashboard Overview"
                  onClick={() => {
                    onSelectOverview();
                    closeMobileIfNeeded();
                  }}
                >
                  <Activity />
                  <span>Dashboard Overview</span>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={activeView === 'redis'}
                  tooltip="Redis Inspector"
                  onClick={() => {
                    onSelectRedis();
                    closeMobileIfNeeded();
                  }}
                  className="pr-8"
                >
                  <HardDrive />
                  <span>Redis Inspector</span>
                </SidebarMenuButton>
                <SidebarMenuBadge
                  className={
                    activeView === 'redis'
                      ? 'bg-primary !text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  }
                >
                  {redisCount}
                </SidebarMenuBadge>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        <SidebarGroup>
          <SidebarGroupLabel>
            Database Tables ({overview?.tables?.length || 0})
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {(overview?.tables || []).map((t) => {
                const isActive =
                  activeView === 'database' && selectedTable === t.name;
                return (
                  <SidebarMenuItem key={t.name}>
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={`${t.name} (${t.count} rows)`}
                      onClick={() => {
                        onSelectTable(t.name);
                        closeMobileIfNeeded();
                      }}
                      className="pr-8"
                    >
                      <Table2 />
                      <span className="font-mono text-xs">{t.name}</span>
                    </SidebarMenuButton>
                    <SidebarMenuBadge
                      className={
                        isActive
                          ? 'bg-primary !text-primary-foreground'
                          : 'bg-muted text-muted-foreground'
                      }
                    >
                      {t.count}
                    </SidebarMenuBadge>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-3 group-data-[collapsible=icon]:hidden">
        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <span
              className={`size-2 rounded-full ${
                overview?.redis?.ready ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            {overview?.redis?.ready ? 'Redis Connected' : 'Redis Fallback'}
          </span>
          <span className="font-mono">dev v1.0</span>
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}

export default function DeveloperConsoleView({ user, pmsSettings, onLogout }) {
  const [activeView, setActiveView] = useState('overview'); // 'overview' | 'redis' | 'database'
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState(() => new Date());

  const [overview, setOverview] = useState(null);
  const [redisData, setRedisData] = useState({ ready: false, keys: [] });
  const [redisSearch, setRedisSearch] = useState('');
  const [inspectRedisItem, setInspectRedisItem] = useState(null);

  const [selectedTable, setSelectedTable] = useState('users');
  const [tableData, setTableData] = useState({
    table: 'users',
    totalCount: 0,
    columns: [],
    rows: [],
  });
  const [tableSearch, setTableSearch] = useState('');

  const [inspectRow, setInspectRow] = useState(null);
  const [editRow, setEditRow] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [copiedId, setCopiedId] = useState('');

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const loadOverviewAndRedis = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, rd] = await Promise.all([
        hotelApi.getDeveloperOverview(),
        hotelApi.getDeveloperRedis(),
      ]);
      setOverview(ov);
      setRedisData(rd);
    } catch (err) {
      toast.error(err?.message || 'Failed to load developer overview');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadTable = useCallback(async (tableName) => {
    setLoading(true);
    try {
      const data = await hotelApi.getDeveloperTable(tableName);
      setTableData(data);
    } catch (err) {
      toast.error(err?.message || `Failed to load table ${tableName}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverviewAndRedis();
  }, [loadOverviewAndRedis]);

  useEffect(() => {
    loadTable(selectedTable);
  }, [loadTable, selectedTable]);

  const totalDbRows = useMemo(
    () => (overview?.tables || []).reduce((sum, t) => sum + (t.count || 0), 0),
    [overview?.tables]
  );

  const filteredRedisKeys = useMemo(() => {
    const q = redisSearch.trim().toLowerCase();
    if (!q) return redisData.keys || [];
    return (redisData.keys || []).filter(
      (k) =>
        k.key.toLowerCase().includes(q) ||
        String(k.value || '').toLowerCase().includes(q)
    );
  }, [redisData.keys, redisSearch]);

  const filteredRows = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    if (!q) return tableData.rows || [];
    return (tableData.rows || []).filter((r) =>
      JSON.stringify(r).toLowerCase().includes(q)
    );
  }, [tableData.rows, tableSearch]);

  const openTable = (tableName) => {
    setSelectedTable(tableName);
    setTableSearch('');
    setActiveView('database');
  };

  const handleOpenEdit = (row) => {
    const copy = { ...row };
    delete copy._rowid;
    setEditRow(row);
    setEditForm(copy);
  };

  const handleSaveRow = async (e) => {
    e.preventDefault();
    if (!editRow) return;
    try {
      await hotelApi.updateDeveloperRow(selectedTable, editRow._rowid, editForm);
      toast.success(`Updated row #${editRow._rowid} in ${selectedTable}`);
      setEditRow(null);
      loadTable(selectedTable);
      loadOverviewAndRedis();
    } catch (err) {
      toast.error(err?.message || 'Failed to update row');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.kind === 'redis-flush') {
        await hotelApi.flushDeveloperRedis();
        toast.success('Flushed all Redis keys');
        loadOverviewAndRedis();
      } else if (deleteTarget.kind === 'redis-key') {
        await hotelApi.deleteDeveloperRedisKey(deleteTarget.key);
        toast.success(`Deleted Redis key: ${deleteTarget.key}`);
        loadOverviewAndRedis();
      } else if (deleteTarget.kind === 'db-row') {
        await hotelApi.deleteDeveloperRow(deleteTarget.table, deleteTarget.rowid);
        toast.success(`Deleted row #${deleteTarget.rowid} from ${deleteTarget.table}`);
        loadTable(deleteTarget.table);
        loadOverviewAndRedis();
      } else if (deleteTarget.kind === 'format-table') {
        await hotelApi.formatDeveloperTable(deleteTarget.table);
        toast.success(`Formatted table: ${deleteTarget.table}`);
        loadTable(deleteTarget.table);
        loadOverviewAndRedis();
      }
    } catch (err) {
      toast.error(err?.message || 'Operation failed');
    } finally {
      setDeleteTarget(null);
    }
  };

  const lockedTables = useMemo(
    () => (Array.isArray(overview?.lockedTables) ? overview.lockedTables : []),
    [overview]
  );
  const isSelectedTableLocked = lockedTables.includes(selectedTable);

  const handleToggleTableLock = async () => {
    try {
      const nextLocked = !isSelectedTableLocked;
      const res = await hotelApi.setDeveloperTableLock(selectedTable, nextLocked);
      setOverview((prev) =>
        prev ? { ...prev, lockedTables: res.lockedTables || [] } : prev
      );
      toast.success(
        `${selectedTable} ${nextLocked ? 'locked (read-only)' : 'unlocked'}`
      );
    } catch (err) {
      toast.error(err?.message || 'Failed to update table lock');
    }
  };

  const handleExportTableJson = () => {
    const blob = new Blob([JSON.stringify(filteredRows, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedTable}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filteredRows.length} rows from ${selectedTable}`);
  };

  const handleCopyText = (id, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(''), 1500);
  };

  const formattedDate = now.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const formattedTime = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const breadcrumbLabel =
    activeView === 'overview'
      ? 'Overview'
      : activeView === 'redis'
        ? 'Redis Inspector'
        : `Table: ${selectedTable}`;

  const year = pmsSettings?.copyrightYear || String(new Date().getFullYear());
  const rights = pmsSettings?.copyrightText || 'All rights reserved.';
  const developedBy = pmsSettings?.developedBy || '';
  const developedByUrl = pmsSettings?.developedByUrl || '';

  return (
    <SidebarProvider>
      <DeveloperSidebar
        activeView={activeView}
        selectedTable={selectedTable}
        overview={overview}
        redisCount={redisData.keys?.length || 0}
        pmsSettings={pmsSettings}
        onSelectOverview={() => setActiveView('overview')}
        onSelectRedis={() => setActiveView('redis')}
        onSelectTable={openTable}
      />

      <SidebarInset className="min-h-svh min-w-0">
        {/* Sticky Shadcn Top Header */}
        <header className="sticky top-0 z-20 flex h-16 shrink-0 flex-wrap items-center justify-between gap-3 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:px-6">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-1 h-4" />
            <div className="flex items-center gap-1.5 text-sm">
              <span className="hidden font-semibold sm:inline">
                Developer Console
              </span>
              <span className="hidden text-muted-foreground sm:inline">/</span>
              <span className="font-mono text-xs font-semibold text-foreground sm:text-sm">
                {breadcrumbLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden h-9 items-center gap-2.5 rounded-md border bg-muted/40 px-3 text-xs shadow-2xs sm:flex">
              <span className="size-2 animate-pulse rounded-full bg-emerald-500" />
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <Calendar className="size-3.5 text-primary" />
                {formattedDate}
              </span>
              <Separator orientation="vertical" className="h-3.5" />
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-foreground tabular-nums">
                <Clock className="size-3.5 text-primary" />
                {formattedTime}
              </span>
            </div>

            <Button
              size="sm"
              variant="outline"
              disabled={loading}
              onClick={() => {
                loadOverviewAndRedis();
                if (activeView === 'database') loadTable(selectedTable);
              }}
              className="h-9 gap-1.5 text-xs"
            >
              <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden md:inline">Refresh</span>
            </Button>

            <ModeToggle />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 gap-2 px-2.5"
                  aria-label="Developer account menu"
                >
                  <Avatar className="size-6 rounded-md">
                    <AvatarFallback className="rounded-md bg-primary/10 text-[11px] font-semibold text-primary">
                      DV
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-[130px] truncate text-xs font-medium md:inline">
                    {user?.name || 'Developer'}
                  </span>
                  <ChevronsUpDown className="size-3.5 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {user?.name || 'Developer Console'}
                    </p>
                    <p className="font-mono text-xs leading-none text-muted-foreground">
                      {user?.email || 'dev@hoteldeltadream.in'}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={onLogout}
                  className="text-destructive focus:text-destructive"
                >
                  <LogOut className="mr-2 size-4" />
                  <span>Sign Out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Main Content */}
        <div className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          {/* VIEW 1: OVERVIEW */}
          {activeView === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Card className="transition-shadow hover:shadow-md">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="font-semibold uppercase tracking-wider">
                        Server Uptime
                      </span>
                      <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Server className="size-4" />
                      </div>
                    </div>
                    <p className="mt-2 font-mono text-2xl font-bold">
                      {formatUptime(overview?.server?.uptimeSeconds)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Node {overview?.server?.nodeVersion || '—'} • {overview?.server?.env}
                    </p>
                  </CardContent>
                </Card>

                <Card className="transition-shadow hover:shadow-md">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="font-semibold uppercase tracking-wider">
                        Process Memory
                      </span>
                      <div className="flex size-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                        <Activity className="size-4" />
                      </div>
                    </div>
                    <p className="mt-2 font-mono text-2xl font-bold">
                      {overview?.server?.rssMB ?? 0} MB
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Heap Used: {overview?.server?.heapUsedMB ?? 0} MB
                    </p>
                  </CardContent>
                </Card>

                <Card
                  className="cursor-pointer transition-shadow hover:shadow-md"
                  onClick={() => setActiveView('redis')}
                >
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="font-semibold uppercase tracking-wider">
                        Redis Cache
                      </span>
                      <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                        <HardDrive className="size-4" />
                      </div>
                    </div>
                    <p className="mt-2 font-mono text-2xl font-bold">
                      {overview?.redis?.dbSize ?? 0} Keys
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {overview?.redis?.ready ? 'Connected' : 'Fallback'} • RAM:{' '}
                      {overview?.redis?.usedMemory || 'N/A'}
                    </p>
                  </CardContent>
                </Card>

                <Card className="transition-shadow hover:shadow-md">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="font-semibold uppercase tracking-wider">
                        SQLite Records
                      </span>
                      <div className="flex size-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                        <Database className="size-4" />
                      </div>
                    </div>
                    <p className="mt-2 font-mono text-2xl font-bold">
                      {totalDbRows}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Across {overview?.tables?.length ?? 0} database tables
                    </p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader className="border-b pb-4">
                  <CardTitle className="text-base">
                    All Database Tables ({overview?.tables?.length || 0})
                  </CardTitle>
                  <CardDescription>
                    Click any table to inspect every column, date/time stamp, and JSON payload
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {(overview?.tables || []).map((t) => (
                    <button
                      key={t.name}
                      type="button"
                      onClick={() => openTable(t.name)}
                      className="flex items-center justify-between rounded-xl border bg-muted/25 px-4 py-3.5 text-left transition-all hover:border-primary/40 hover:bg-primary/5"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-mono text-xs font-bold">
                          {t.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          Inspect all columns &rarr;
                        </p>
                      </div>
                      <Badge variant="secondary" className="font-mono text-xs">
                        {t.count}
                      </Badge>
                    </button>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}

          {/* VIEW 2: REDIS INSPECTOR */}
          {activeView === 'redis' && (
            <Card>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b pb-4">
                <div>
                  <CardTitle className="text-base">Redis Keys &amp; Cache</CardTitle>
                  <CardDescription>
                    Live keys stored in Redis ({redisData.total ?? redisData.keys?.length ?? 0} total)
                  </CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative w-56">
                    <Search className="absolute top-2.5 left-2.5 size-3.5 text-muted-foreground" />
                    <Input
                      value={redisSearch}
                      onChange={(e) => setRedisSearch(e.target.value)}
                      placeholder="Filter keys or values..."
                      className="h-8 pl-8 text-xs"
                    />
                  </div>
                  <Button
                    size="sm"
                    variant="destructive"
                    disabled={!redisData.ready}
                    onClick={() => setDeleteTarget({ kind: 'redis-flush' })}
                    className="gap-1.5 text-xs"
                  >
                    <AlertTriangle className="size-3.5" />
                    Flush Cache
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                {!redisData.ready ? (
                  <p className="py-10 text-center text-xs text-muted-foreground">
                    Redis is not connected (running in fallback mode).
                  </p>
                ) : filteredRedisKeys.length === 0 ? (
                  <p className="py-10 text-center text-xs text-muted-foreground">
                    No Redis keys found.
                  </p>
                ) : (
                  <div className="overflow-x-auto rounded-lg border">
                    <Table>
                      <TableHeader className="bg-muted/50">
                        <TableRow>
                          <TableHead className="text-[11px] uppercase">Key</TableHead>
                          <TableHead className="text-[11px] uppercase">Type</TableHead>
                          <TableHead className="text-[11px] uppercase">TTL</TableHead>
                          <TableHead className="text-[11px] uppercase">Value Preview</TableHead>
                          <TableHead className="text-right text-[11px] uppercase">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredRedisKeys.map((item) => (
                          <TableRow key={item.key}>
                            <TableCell className="font-mono text-xs font-semibold">
                              {item.key}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="text-[10px]">
                                {item.type}
                              </Badge>
                            </TableCell>
                            <TableCell className="font-mono text-xs">
                              {item.ttl === -1 ? '∞' : `${item.ttl}s`}
                            </TableCell>
                            <TableCell className="max-w-md truncate font-mono text-[11px] text-muted-foreground">
                              {item.value || '—'}
                            </TableCell>
                            <TableCell className="whitespace-nowrap text-right">
                              <div className="inline-flex items-center gap-1">
                                <Button
                                  size="xs"
                                  variant="outline"
                                  onClick={() => setInspectRedisItem(item)}
                                  className="h-7 gap-1 px-2 text-[11px]"
                                >
                                  <Eye className="size-3" />
                                  View
                                </Button>
                                <Button
                                  size="xs"
                                  variant="ghost"
                                  onClick={() =>
                                    setDeleteTarget({ kind: 'redis-key', key: item.key })
                                  }
                                  className="h-7 px-2 text-destructive hover:bg-destructive/10"
                                >
                                  <Trash2 className="size-3.5" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}

                {selectedTable === 'app_settings' && filteredRows.length > 0 && (
                  <AppSettingsBreakdown rows={filteredRows} />
                )}
              </CardContent>
            </Card>
          )}

          {/* VIEW 3: DATABASE FULL TABLE INSPECTOR */}
          {activeView === 'database' && (
            <Card>
              <CardHeader className="space-y-3 border-b pb-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <CardTitle className="flex flex-wrap items-center gap-2 text-base">
                      <span className="font-mono text-primary">{selectedTable}</span>
                      <Badge variant="secondary" className="font-mono text-[11px]">
                        {tableData.totalCount || tableData.rows?.length || 0} rows •{' '}
                        {tableData.columns?.length || 0} columns
                      </Badge>
                      {isSelectedTableLocked && (
                        <Badge variant="destructive" className="gap-1 text-[11px]">
                          <Lock className="size-3" />
                          Locked
                        </Badge>
                      )}
                    </CardTitle>
                    <CardDescription>
                      Showing {filteredRows.length} rows with full columns, timestamps &amp; JSON inspection
                    </CardDescription>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative w-60">
                      <Search className="absolute top-2.5 left-2.5 size-3.5 text-muted-foreground" />
                      <Input
                        value={tableSearch}
                        onChange={(e) => setTableSearch(e.target.value)}
                        placeholder="Search any column..."
                        className="h-8 pl-8 text-xs"
                      />
                    </div>
                    <Button
                      size="sm"
                      variant={isSelectedTableLocked ? 'default' : 'outline'}
                      onClick={handleToggleTableLock}
                      className="h-8 gap-1.5 text-xs"
                    >
                      {isSelectedTableLocked ? (
                        <>
                          <Unlock className="size-3.5" />
                          Unlock Table
                        </>
                      ) : (
                        <>
                          <Lock className="size-3.5" />
                          Lock Table
                        </>
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setDeleteTarget({
                          kind: 'format-table',
                          table: selectedTable,
                        })
                      }
                      className="h-8 gap-1.5 border-rose-200 text-xs text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400"
                    >
                      <Eraser className="size-3.5" />
                      Format Table
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleExportTableJson}
                      className="h-8 gap-1.5 text-xs"
                    >
                      <Download className="size-3.5" />
                      Export JSON
                    </Button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(overview?.tables || []).map((t) => (
                    <Button
                      key={t.name}
                      size="xs"
                      variant={selectedTable === t.name ? 'default' : 'outline'}
                      onClick={() => openTable(t.name)}
                      className="font-mono text-[11px]"
                    >
                      {t.name} ({t.count})
                    </Button>
                  ))}
                </div>
              </CardHeader>

              <CardContent className="pt-4">
                {filteredRows.length === 0 ? (
                  <p className="py-10 text-center text-xs text-muted-foreground">
                    No rows found in {selectedTable}.
                  </p>
                ) : (
                  <div className="overflow-x-auto rounded-lg border">
                    <Table>
                      <TableHeader className="bg-muted/60">
                        <TableRow>
                          <TableHead className="sticky left-0 z-10 bg-muted/95 font-mono text-[11px]">
                            #rowid
                          </TableHead>
                          {(tableData.columns || []).map((col) => (
                            <TableHead
                              key={col.name}
                              className="whitespace-nowrap font-mono text-[11px]"
                            >
                              <div className="flex items-center gap-1.5">
                                <span className="font-semibold text-foreground">
                                  {col.name}
                                </span>
                                <span className="rounded bg-background px-1 py-0.5 text-[9px] font-normal uppercase text-muted-foreground">
                                  {col.type || 'TEXT'}
                                </span>
                              </div>
                            </TableHead>
                          ))}
                          <TableHead className="sticky right-0 z-10 bg-muted/95 text-right text-[11px]">
                            Actions
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredRows.map((row) => (
                          <TableRow key={row._rowid}>
                            <TableCell className="sticky left-0 z-10 bg-card font-mono text-xs font-semibold text-muted-foreground">
                              {row._rowid}
                            </TableCell>
                            {(tableData.columns || []).map((col) => {
                              const val = row[col.name];
                              const formattedTs = formatPossibleTimestamp(
                                col.name,
                                val
                              );
                              const rawStr =
                                val === null || val === undefined
                                  ? 'NULL'
                                  : String(val);
                              const display =
                                rawStr.length > 75
                                  ? `${rawStr.slice(0, 75)}…`
                                  : rawStr;

                              return (
                                <TableCell
                                  key={col.name}
                                  className="max-w-[260px] align-top font-mono text-[11px]"
                                  title={rawStr}
                                >
                                  <div className="truncate">{display}</div>
                                  {formattedTs && (
                                    <div className="mt-0.5 font-sans text-[10px] text-emerald-700 dark:text-emerald-400">
                                      {formattedTs}
                                    </div>
                                  )}
                                </TableCell>
                              );
                            })}
                            <TableCell className="sticky right-0 z-10 whitespace-nowrap bg-card text-right">
                              <div className="inline-flex items-center gap-1">
                                <Button
                                  size="xs"
                                  variant="outline"
                                  onClick={() => setInspectRow(row)}
                                  className="h-7 gap-1 px-2 text-[11px]"
                                >
                                  <Eye className="size-3" />
                                  View
                                </Button>
                                <Button
                                  size="xs"
                                  variant="outline"
                                  onClick={() => handleOpenEdit(row)}
                                  className="h-7 gap-1 px-2 text-[11px]"
                                >
                                  <Pencil className="size-3" />
                                  Edit
                                </Button>
                                <Button
                                  size="xs"
                                  variant="ghost"
                                  onClick={() =>
                                    setDeleteTarget({
                                      kind: 'db-row',
                                      table: selectedTable,
                                      rowid: row._rowid,
                                    })
                                  }
                                  className="h-7 px-2 text-destructive hover:bg-destructive/10"
                                >
                                  <Trash2 className="size-3.5" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}

                {selectedTable === 'app_settings' && filteredRows.length > 0 && (
                  <AppSettingsBreakdown rows={filteredRows} />
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Perfect Fixed/Sticky Shadcn Footer */}
        <footer className="sticky bottom-0 z-20 mt-auto shrink-0 border-t bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
          <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs text-muted-foreground sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-2">
              <span>
                © {year} {rights}
              </span>
              {developedBy && (
                <>
                  <span>•</span>
                  <span>
                    Developed by{' '}
                    {developedByUrl ? (
                      <a
                        href={developedByUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-foreground underline-offset-2 hover:text-primary hover:underline"
                      >
                        {developedBy}
                      </a>
                    ) : (
                      <span className="font-semibold text-foreground">
                        {developedBy}
                      </span>
                    )}
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className={`size-1.5 rounded-full ${
                    overview?.redis?.ready ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                />
                Redis: {overview?.redis?.ready ? 'Connected' : 'Fallback'}
              </span>
              <span>•</span>
              <span>Node {overview?.server?.nodeVersion || '—'}</span>
              <span>•</span>
              <span>Developer Console</span>
            </div>
          </div>
        </footer>
      </SidebarInset>

      {/* Full Row Inspector Dialog */}
      <Dialog
        open={Boolean(inspectRow)}
        onOpenChange={(open) => !open && setInspectRow(null)}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-mono text-sm">
              {selectedTable} — Row #{inspectRow?._rowid} (All Columns)
            </DialogTitle>
            <DialogDescription className="text-xs">
              Complete untruncated column values, parsed timestamps &amp; JSON data.
            </DialogDescription>
          </DialogHeader>

          {inspectRow && (
            <div className="divide-y rounded-lg border">
              {(tableData.columns || []).map((col) => {
                const val = inspectRow[col.name];
                const rawStr =
                  val === null || val === undefined ? 'NULL' : String(val);
                const formattedTs = formatPossibleTimestamp(col.name, val);
                const prettyJson = tryPrettyJson(rawStr);

                return (
                  <div
                    key={col.name}
                    className="grid grid-cols-1 gap-1.5 px-3.5 py-2.5 sm:grid-cols-12"
                  >
                    <div className="sm:col-span-4">
                      <p className="font-mono text-xs font-semibold">
                        {col.name}
                      </p>
                      <span className="font-mono text-[10px] uppercase text-muted-foreground">
                        {col.type || 'TEXT'}
                        {col.pk ? ' • PK' : ''}
                      </span>
                    </div>
                    <div className="min-w-0 sm:col-span-8">
                      {prettyJson ? (
                        <pre className="max-h-56 overflow-auto rounded-md bg-muted p-2.5 font-mono text-[11px] leading-relaxed">
                          {prettyJson}
                        </pre>
                      ) : (
                        <p className="break-all font-mono text-xs">{rawStr}</p>
                      )}
                      {formattedTs && (
                        <p className="mt-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                          Formatted Time: {formattedTs}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (inspectRow) {
                  handleCopyText(
                    'row-json',
                    JSON.stringify(inspectRow, null, 2)
                  );
                }
              }}
              className="gap-1.5 text-xs"
            >
              {copiedId === 'row-json' ? (
                <Check className="size-3.5 text-emerald-500" />
              ) : (
                <Copy className="size-3.5" />
              )}
              Copy Row JSON
            </Button>
            <Button
              type="button"
              onClick={() => {
                const target = inspectRow;
                setInspectRow(null);
                if (target) handleOpenEdit(target);
              }}
              className="gap-1.5 text-xs"
            >
              <Pencil className="size-3.5" />
              Edit This Row
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Redis Key Inspector Dialog */}
      <Dialog
        open={Boolean(inspectRedisItem)}
        onOpenChange={(open) => !open && setInspectRedisItem(null)}
      >
        <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-mono text-sm">
              Redis Key: {inspectRedisItem?.key}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Type: {inspectRedisItem?.type} • TTL:{' '}
              {inspectRedisItem?.ttl === -1
                ? 'No Expiry'
                : `${inspectRedisItem?.ttl}s`}
            </DialogDescription>
          </DialogHeader>
          <pre className="max-h-96 overflow-auto rounded-lg border bg-muted p-3 font-mono text-xs leading-relaxed">
            {tryPrettyJson(inspectRedisItem?.value || '') ||
              inspectRedisItem?.value ||
              '(empty)'}
          </pre>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                handleCopyText('redis-val', inspectRedisItem?.value || '')
              }
              className="gap-1.5 text-xs"
            >
              {copiedId === 'redis-val' ? (
                <Check className="size-3.5 text-emerald-500" />
              ) : (
                <Copy className="size-3.5" />
              )}
              Copy Value
            </Button>
            <Button type="button" onClick={() => setInspectRedisItem(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Row Dialog */}
      <Dialog
        open={Boolean(editRow)}
        onOpenChange={(open) => !open && setEditRow(null)}
      >
        <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-mono text-sm">
              Edit {selectedTable} (rowid #{editRow?._rowid})
            </DialogTitle>
            <DialogDescription className="text-xs">
              Directly update column values in SQLite and clear related Redis cache.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveRow} className="space-y-3">
            {Object.keys(editForm).map((col) => {
              const valStr = String(editForm[col] ?? '');
              const isLong = valStr.length > 80 || /json|notes/i.test(col);
              return (
                <div key={col} className="space-y-1">
                  <Label
                    htmlFor={`dev-col-${col}`}
                    className="font-mono text-[11px]"
                  >
                    {col}
                  </Label>
                  {isLong ? (
                    <textarea
                      id={`dev-col-${col}`}
                      rows={3}
                      value={editForm[col] ?? ''}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          [col]: e.target.value,
                        }))
                      }
                      className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-xs shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    />
                  ) : (
                    <Input
                      id={`dev-col-${col}`}
                      value={editForm[col] ?? ''}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          [col]: e.target.value,
                        }))
                      }
                      className="h-8 font-mono text-xs"
                    />
                  )}
                </div>
              );
            })}
            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditRow(null)}
              >
                Cancel
              </Button>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete / Flush Confirmation */}
      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={
          deleteTarget?.kind === 'redis-flush'
            ? 'Flush All Redis Cache?'
            : deleteTarget?.kind === 'redis-key'
              ? 'Delete Redis Key?'
              : deleteTarget?.kind === 'format-table'
                ? `Format Entire "${deleteTarget?.table}" Table?`
                : 'Delete Database Row?'
        }
        description={
          deleteTarget?.kind === 'redis-flush'
            ? 'This will remove all cached entries in Redis.'
            : deleteTarget?.kind === 'redis-key'
              ? `Remove key "${deleteTarget.key}" from Redis?`
              : deleteTarget?.kind === 'format-table'
                ? `This will permanently delete ALL rows from "${deleteTarget?.table}". This action cannot be undone.`
                : `Permanently delete row #${deleteTarget?.rowid} from ${deleteTarget?.table}?`
        }
        confirmLabel="Confirm"
        onConfirm={handleConfirmDelete}
      />
    </SidebarProvider>
  );
}
