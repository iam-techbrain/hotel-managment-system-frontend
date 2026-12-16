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
} from 'lucide-react';
import { toast } from 'sonner';
import { hotelApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ModeToggle from '@/components/ModeToggle';
import ConfirmDeleteDialog from '@/components/ConfirmDeleteDialog';

function formatUptime(sec = 0) {
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const rem = sec % 60;
  return `${hrs}h ${mins}m ${rem}s`;
}

export default function DeveloperConsoleView({ user, onLogout }) {
  const [activeSection, setActiveSection] = useState('overview');
  const [loading, setLoading] = useState(false);

  const [overview, setOverview] = useState(null);
  const [redisData, setRedisData] = useState({ ready: false, keys: [] });
  const [redisSearch, setRedisSearch] = useState('');

  const [selectedTable, setSelectedTable] = useState('users');
  const [tableData, setTableData] = useState({ table: 'users', columns: [], rows: [] });
  const [tableSearch, setTableSearch] = useState('');

  const [editRow, setEditRow] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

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
    loadTable(selectedTable);
  }, [loadOverviewAndRedis, loadTable, selectedTable]);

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
      }
    } catch (err) {
      toast.error(err?.message || 'Operation failed');
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 border-b bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-slate-900 text-emerald-400 dark:bg-slate-800">
              <Terminal className="size-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold">Developer Console</h1>
                <Badge variant="outline" className="text-[10px] font-mono">
                  {user?.email || 'dev@hoteldeltadream.in'}
                </Badge>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Live Redis Cache &amp; SQLite Database Inspector
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className={
                overview?.redis?.ready
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
              }
            >
              Redis: {overview?.redis?.ready ? 'Connected' : 'Fallback'}
            </Badge>
            <Button
              size="sm"
              variant="outline"
              disabled={loading}
              onClick={() => {
                loadOverviewAndRedis();
                loadTable(selectedTable);
              }}
              className="gap-1.5 text-xs"
            >
              <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <ModeToggle />
            <Button
              size="sm"
              variant="destructive"
              onClick={onLogout}
              className="gap-1.5 text-xs"
            >
              <LogOut className="size-3.5" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        <Tabs value={activeSection} onValueChange={setActiveSection}>
          <TabsList>
            <TabsTrigger value="overview" className="gap-1.5 text-xs">
              <Activity className="size-3.5" />
              Overview &amp; Tables
            </TabsTrigger>
            <TabsTrigger value="redis" className="gap-1.5 text-xs">
              <HardDrive className="size-3.5" />
              Redis Cache ({redisData.keys?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="database" className="gap-1.5 text-xs">
              <Database className="size-3.5" />
              Database Editor
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="mt-4 space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Server Uptime</span>
                    <Server className="size-4 text-primary" />
                  </div>
                  <p className="mt-2 font-mono text-lg font-bold">
                    {formatUptime(overview?.server?.uptimeSeconds)}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Node {overview?.server?.nodeVersion || '—'} • {overview?.server?.env}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Node Memory</span>
                    <Activity className="size-4 text-primary" />
                  </div>
                  <p className="mt-2 font-mono text-lg font-bold">
                    {overview?.server?.rssMB ?? 0} MB
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Heap Used: {overview?.server?.heapUsedMB ?? 0} MB
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Redis Keys</span>
                    <HardDrive className="size-4 text-emerald-500" />
                  </div>
                  <p className="mt-2 font-mono text-lg font-bold">
                    {overview?.redis?.dbSize ?? 0}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Memory: {overview?.redis?.usedMemory || 'N/A'}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>SQLite Tables</span>
                    <Database className="size-4 text-indigo-500" />
                  </div>
                  <p className="mt-2 font-mono text-lg font-bold">
                    {overview?.tables?.length ?? 0}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Click any table below to inspect
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">SQLite Tables Row Counts</CardTitle>
                <CardDescription>
                  Click a table to view, edit, or delete rows directly
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {(overview?.tables || []).map((t) => (
                  <button
                    key={t.name}
                    type="button"
                    onClick={() => {
                      setSelectedTable(t.name);
                      setActiveSection('database');
                    }}
                    className="flex items-center justify-between rounded-xl border bg-muted/30 px-4 py-3 text-left transition-colors hover:border-primary/40 hover:bg-primary/5"
                  >
                    <div>
                      <p className="font-mono text-xs font-semibold">{t.name}</p>
                      <p className="text-[11px] text-muted-foreground">Inspect rows</p>
                    </div>
                    <Badge variant="secondary" className="font-mono text-xs">
                      {t.count}
                    </Badge>
                  </button>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Redis Cache Tab */}
          <TabsContent value="redis" className="mt-4 space-y-4">
            <Card>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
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
                      placeholder="Filter keys..."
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
              <CardContent>
                {!redisData.ready ? (
                  <p className="py-8 text-center text-xs text-muted-foreground">
                    Redis is not connected (running in fallback mode).
                  </p>
                ) : filteredRedisKeys.length === 0 ? (
                  <p className="py-8 text-center text-xs text-muted-foreground">
                    No Redis keys found.
                  </p>
                ) : (
                  <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b bg-muted/50 text-[11px] uppercase text-muted-foreground">
                        <tr>
                          <th className="px-3 py-2.5">Key</th>
                          <th className="px-3 py-2.5">Type</th>
                          <th className="px-3 py-2.5">TTL</th>
                          <th className="px-3 py-2.5">Value Preview</th>
                          <th className="px-3 py-2.5 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {filteredRedisKeys.map((item) => (
                          <tr key={item.key} className="hover:bg-muted/30">
                            <td className="px-3 py-2 font-mono font-semibold">
                              {item.key}
                            </td>
                            <td className="px-3 py-2">
                              <Badge variant="outline" className="text-[10px]">
                                {item.type}
                              </Badge>
                            </td>
                            <td className="px-3 py-2 font-mono">
                              {item.ttl === -1 ? '∞' : `${item.ttl}s`}
                            </td>
                            <td className="max-w-md truncate px-3 py-2 font-mono text-[11px] text-muted-foreground">
                              {item.value || '—'}
                            </td>
                            <td className="px-3 py-2 text-right">
                              <Button
                                size="xs"
                                variant="ghost"
                                onClick={() =>
                                  setDeleteTarget({ kind: 'redis-key', key: item.key })
                                }
                                className="text-destructive hover:bg-destructive/10"
                              >
                                <Trash2 className="size-3.5" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Database Editor Tab */}
          <TabsContent value="database" className="mt-4 space-y-4">
            <Card>
              <CardHeader className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <CardTitle className="text-base">
                      Table: <span className="font-mono text-primary">{selectedTable}</span>
                    </CardTitle>
                    <CardDescription>
                      Showing {filteredRows.length} of {tableData.rows?.length || 0} rows
                    </CardDescription>
                  </div>
                  <div className="relative w-64">
                    <Search className="absolute top-2.5 left-2.5 size-3.5 text-muted-foreground" />
                    <Input
                      value={tableSearch}
                      onChange={(e) => setTableSearch(e.target.value)}
                      placeholder="Search rows..."
                      className="h-8 pl-8 text-xs"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(overview?.tables || []).map((t) => (
                    <Button
                      key={t.name}
                      size="xs"
                      variant={selectedTable === t.name ? 'default' : 'outline'}
                      onClick={() => setSelectedTable(t.name)}
                      className="font-mono text-[11px]"
                    >
                      {t.name} ({t.count})
                    </Button>
                  ))}
                </div>
              </CardHeader>

              <CardContent>
                {filteredRows.length === 0 ? (
                  <p className="py-8 text-center text-xs text-muted-foreground">
                    No rows found in {selectedTable}.
                  </p>
                ) : (
                  <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b bg-muted/50 text-[11px] uppercase text-muted-foreground">
                        <tr>
                          <th className="px-3 py-2">#</th>
                          {(tableData.columns || []).map((col) => (
                            <th key={col.name} className="whitespace-nowrap px-3 py-2 font-mono">
                              {col.name}
                            </th>
                          ))}
                          <th className="px-3 py-2 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {filteredRows.map((row) => (
                          <tr key={row._rowid} className="hover:bg-muted/30">
                            <td className="px-3 py-2 font-mono text-muted-foreground">
                              {row._rowid}
                            </td>
                            {(tableData.columns || []).map((col) => {
                              const val = row[col.name];
                              const display =
                                val === null || val === undefined
                                  ? '—'
                                  : typeof val === 'string' && val.length > 60
                                    ? `${val.slice(0, 60)}…`
                                    : String(val);
                              return (
                                <td
                                  key={col.name}
                                  className="max-w-[220px] truncate px-3 py-2 font-mono text-[11px]"
                                  title={val === null || val === undefined ? '' : String(val)}
                                >
                                  {display}
                                </td>
                              );
                            })}
                            <td className="whitespace-nowrap px-3 py-2 text-right">
                              <div className="inline-flex items-center gap-1">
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
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Edit Row Dialog */}
      <Dialog open={Boolean(editRow)} onOpenChange={(open) => !open && setEditRow(null)}>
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
            {Object.keys(editForm).map((col) => (
              <div key={col} className="space-y-1">
                <Label htmlFor={`dev-col-${col}`} className="font-mono text-[11px]">
                  {col}
                </Label>
                <Input
                  id={`dev-col-${col}`}
                  value={editForm[col] ?? ''}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, [col]: e.target.value }))
                  }
                  className="h-8 font-mono text-xs"
                />
              </div>
            ))}
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setEditRow(null)}>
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
              : 'Delete Database Row?'
        }
        description={
          deleteTarget?.kind === 'redis-flush'
            ? 'This will remove all cached entries in Redis.'
            : deleteTarget?.kind === 'redis-key'
              ? `Remove key "${deleteTarget.key}" from Redis?`
              : `Permanently delete row #${deleteTarget?.rowid} from ${deleteTarget?.table}?`
        }
        confirmLabel="Confirm"
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
