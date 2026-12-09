import React, { useMemo, useState, useCallback, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
  MarkerType,
  useNodesState,
  useEdgesState,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useTheme } from 'next-themes';
import {
  Database,
  Search,
  Server,
  Monitor,
  ArrowRight,
  Table2,
  GitBranch,
  Layers,
  RotateCcw,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const TABLE_META = {
  bookings: {
    label: 'bookings',
    title: 'Room & Hall Bookings',
    endpoint: '/api/bookings',
    accent: '#0ea5e9',
    position: { x: 40, y: 40 },
    columns: [
      { name: 'id', type: 'TEXT', pk: true },
      { name: 'room_number', type: 'TEXT', fk: 'rooms.number' },
      { name: 'guest_name', type: 'TEXT' },
      { name: 'channel', type: 'TEXT' },
      { name: 'check_in / out', type: 'TEXT' },
      { name: 'amount', type: 'INTEGER' },
      { name: 'status', type: 'TEXT' },
    ],
  },
  complaints: {
    label: 'complaints',
    title: 'Guest Complaints',
    endpoint: '/api/complaints',
    accent: '#ef4444',
    position: { x: 40, y: 360 },
    columns: [
      { name: 'id', type: 'TEXT', pk: true },
      { name: 'room_number', type: 'TEXT', fk: 'rooms.number' },
      { name: 'assigned_to', type: 'TEXT', fk: 'staff.name' },
      { name: 'category', type: 'TEXT' },
      { name: 'priority', type: 'TEXT' },
      { name: 'status', type: 'TEXT' },
    ],
  },
  feedbacks: {
    label: 'feedbacks',
    title: 'Guest Feedback',
    endpoint: '/api/feedback',
    accent: '#ec4899',
    position: { x: 40, y: 650 },
    columns: [
      { name: 'id', type: 'TEXT', pk: true },
      { name: 'room_number', type: 'TEXT', fk: 'rooms.number' },
      { name: 'guest_name', type: 'TEXT' },
      { name: 'rating', type: 'INTEGER' },
      { name: 'highlight_tag', type: 'TEXT' },
      { name: 'status', type: 'TEXT' },
    ],
  },
  rooms: {
    label: 'rooms',
    title: 'Rooms & Banquet Hall',
    endpoint: '/api/rooms',
    accent: '#4f46e5',
    position: { x: 460, y: 120 },
    columns: [
      { name: 'id', type: 'TEXT', pk: true },
      { name: 'number', type: 'TEXT (UQ)' },
      { name: 'floor', type: 'TEXT' },
      { name: 'type', type: 'TEXT' },
      { name: 'price_per_night', type: 'INTEGER' },
      { name: 'status', type: 'TEXT' },
    ],
  },
  driver_trips: {
    label: 'driver_trips',
    title: 'Driver Dispatch Trips',
    endpoint: '/api/drivers',
    accent: '#f59e0b',
    position: { x: 460, y: 440 },
    columns: [
      { name: 'id', type: 'TEXT', pk: true },
      { name: 'driver_id', type: 'TEXT', fk: 'staff.id' },
      { name: 'room_number', type: 'TEXT', fk: 'rooms.number' },
      { name: 'trip_type', type: 'TEXT' },
      { name: 'pickup / drop', type: 'TEXT' },
      { name: 'status', type: 'TEXT' },
    ],
  },
  restaurant_orders: {
    label: 'restaurant_orders',
    title: 'Cafeteria & Dining Orders',
    endpoint: '/api/dining/orders',
    accent: '#8b5cf6',
    position: { x: 460, y: 740 },
    columns: [
      { name: 'id', type: 'TEXT', pk: true },
      { name: 'room_number', type: 'TEXT', fk: 'rooms.number' },
      { name: 'items', type: 'JSON', fk: 'menu_items.id' },
      { name: 'guest_name', type: 'TEXT' },
      { name: 'total_amount', type: 'INTEGER' },
      { name: 'status', type: 'TEXT' },
    ],
  },
  staff: {
    label: 'staff',
    title: 'Hotel Staff & Drivers',
    endpoint: '/api/staff',
    accent: '#10b981',
    position: { x: 880, y: 120 },
    columns: [
      { name: 'id', type: 'TEXT', pk: true },
      { name: 'name', type: 'TEXT' },
      { name: 'role', type: 'TEXT' },
      { name: 'shift', type: 'TEXT' },
      { name: 'attendance_status', type: 'TEXT' },
      { name: 'vehicle_assigned', type: 'TEXT' },
    ],
  },
  staff_attendance: {
    label: 'staff_attendance',
    title: 'Monthly Attendance',
    endpoint: '/api/staff/attendance',
    accent: '#14b8a6',
    position: { x: 880, y: 440 },
    columns: [
      { name: 'id', type: 'TEXT', pk: true },
      { name: 'staff_id', type: 'TEXT', fk: 'staff.id' },
      { name: 'month', type: 'TEXT' },
      { name: 'present_count', type: 'INTEGER' },
      { name: 'absent_count', type: 'INTEGER' },
      { name: 'attendance_json', type: 'JSON' },
    ],
  },
  menu_items: {
    label: 'menu_items',
    title: 'Cafeteria Menu',
    endpoint: '/api/dining/menu',
    accent: '#a855f7',
    position: { x: 880, y: 740 },
    columns: [
      { name: 'id', type: 'TEXT', pk: true },
      { name: 'name', type: 'TEXT' },
      { name: 'category', type: 'TEXT' },
      { name: 'price', type: 'INTEGER' },
      { name: 'diet_type', type: 'TEXT' },
      { name: 'available', type: 'INTEGER' },
    ],
  },
};

const RELATIONSHIPS = [
  {
    id: 'e-bookings-rooms',
    source: 'bookings',
    target: 'rooms',
    sourceHandle: 'r',
    targetHandle: 'l',
    label: 'room_number → number',
  },
  {
    id: 'e-complaints-rooms',
    source: 'complaints',
    target: 'rooms',
    sourceHandle: 'r',
    targetHandle: 'l',
    label: 'room_number → number',
  },
  {
    id: 'e-complaints-staff',
    source: 'complaints',
    target: 'staff',
    sourceHandle: 't',
    targetHandle: 't',
    label: 'assigned_to → name',
  },
  {
    id: 'e-feedbacks-rooms',
    source: 'feedbacks',
    target: 'rooms',
    sourceHandle: 'r',
    targetHandle: 'l',
    label: 'room_number → number',
  },
  {
    id: 'e-trips-rooms',
    source: 'driver_trips',
    target: 'rooms',
    sourceHandle: 't',
    targetHandle: 'b',
    label: 'room_number → number',
  },
  {
    id: 'e-trips-staff',
    source: 'driver_trips',
    target: 'staff',
    sourceHandle: 'r',
    targetHandle: 'l',
    label: 'driver_id → id',
  },
  {
    id: 'e-attendance-staff',
    source: 'staff_attendance',
    target: 'staff',
    sourceHandle: 't',
    targetHandle: 'b',
    label: 'staff_id → id',
  },
  {
    id: 'e-orders-rooms',
    source: 'restaurant_orders',
    target: 'rooms',
    sourceHandle: 'l',
    targetHandle: 'b',
    label: 'room_number → number',
  },
  {
    id: 'e-orders-menu',
    source: 'restaurant_orders',
    target: 'menu_items',
    sourceHandle: 'r',
    targetHandle: 'l',
    label: 'items → menu_items.id',
  },
];

function TableNode({ data }) {
  const { meta, rowCount, isSelected, isDimmed } = data;

  return (
    <div
      className={`w-[255px] overflow-hidden rounded-xl border bg-card text-card-foreground transition-all duration-150 ${
        isSelected
          ? 'border-primary shadow-xl ring-2 ring-primary/40'
          : 'border-border/80 shadow-sm hover:border-primary/50 hover:shadow-md'
      } ${isDimmed ? 'opacity-55' : 'opacity-100'}`}
    >
      {/* 4-sided handles for clean orthogonal routing */}
      <Handle
        id="l"
        type="target"
        position={Position.Left}
        className="!size-2 !border-0 !bg-muted-foreground/50"
      />
      <Handle
        id="l"
        type="source"
        position={Position.Left}
        className="!size-2 !border-0 !bg-muted-foreground/50"
      />
      <Handle
        id="r"
        type="source"
        position={Position.Right}
        className="!size-2 !border-0 !bg-muted-foreground/50"
      />
      <Handle
        id="r"
        type="target"
        position={Position.Right}
        className="!size-2 !border-0 !bg-muted-foreground/50"
      />
      <Handle
        id="t"
        type="source"
        position={Position.Top}
        className="!size-2 !border-0 !bg-muted-foreground/50"
      />
      <Handle
        id="t"
        type="target"
        position={Position.Top}
        className="!size-2 !border-0 !bg-muted-foreground/50"
      />
      <Handle
        id="b"
        type="target"
        position={Position.Bottom}
        className="!size-2 !border-0 !bg-muted-foreground/50"
      />
      <Handle
        id="b"
        type="source"
        position={Position.Bottom}
        className="!size-2 !border-0 !bg-muted-foreground/50"
      />

      {/* Top Accent Bar */}
      <div className="h-1 w-full" style={{ backgroundColor: meta.accent }} />

      {/* Header */}
      <div className="flex items-center justify-between border-b bg-muted/30 px-3 py-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Table2
              className="size-3.5 shrink-0"
              style={{ color: meta.accent }}
            />
            <span className="truncate font-mono text-xs font-bold tracking-tight">
              {meta.label}
            </span>
          </div>
          <p className="truncate text-[10px] text-muted-foreground">
            {meta.title}
          </p>
        </div>
        <Badge
          variant={isSelected ? 'default' : 'secondary'}
          className="ml-2 h-5 shrink-0 px-1.5 font-mono text-[10px]"
        >
          {rowCount}
        </Badge>
      </div>

      {/* Columns */}
      <div className="divide-y divide-border/40 px-2.5 py-1">
        {meta.columns.map((col) => (
          <div
            key={col.name}
            className="flex items-center justify-between py-1 text-[11px]"
          >
            <div className="flex min-w-0 items-center gap-1.5">
              {col.pk ? (
                <span className="rounded bg-amber-500/15 px-1 py-px font-mono text-[9px] font-bold text-amber-600 dark:text-amber-400">
                  PK
                </span>
              ) : col.fk ? (
                <span className="rounded bg-sky-500/15 px-1 py-px font-mono text-[9px] font-bold text-sky-600 dark:text-sky-400">
                  FK
                </span>
              ) : (
                <span className="w-[22px] shrink-0" />
              )}
              <span className="truncate font-mono text-[11px] font-medium">
                {col.name}
              </span>
            </div>
            <span className="ml-2 shrink-0 font-mono text-[10px] text-muted-foreground">
              {col.type}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const nodeTypes = { tableNode: TableNode };

function formatCellValue(val) {
  if (val === null || val === undefined || val === '') return '—';
  if (typeof val === 'boolean') return val ? 'true' : 'false';
  if (Array.isArray(val)) {
    if (val.length === 0) return '[]';
    return val
      .map((item) =>
        typeof item === 'object'
          ? item.name
            ? `${item.name}${item.qty ? ` ×${item.qty}` : ''}`
            : JSON.stringify(item)
          : String(item)
      )
      .join(', ');
  }
  if (typeof val === 'object') {
    const keys = Object.keys(val);
    return `{${keys.length} keys}`;
  }
  return String(val);
}

export default function DataFlowView({
  rooms = [],
  bookings = [],
  staff = [],
  monthlyAttendance = [],
  driverTrips = [],
  menuItems = [],
  diningOrders = [],
  complaints = [],
  feedbacks = [],
}) {
  const { resolvedTheme } = useTheme();
  const [selectedTable, setSelectedTable] = useState('rooms');
  const [searchQuery, setSearchQuery] = useState('');

  const datasets = useMemo(
    () => ({
      rooms,
      bookings,
      staff,
      staff_attendance: monthlyAttendance,
      driver_trips: driverTrips,
      menu_items: menuItems,
      restaurant_orders: diningOrders,
      complaints,
      feedbacks,
    }),
    [
      rooms,
      bookings,
      staff,
      monthlyAttendance,
      driverTrips,
      menuItems,
      diningOrders,
      complaints,
      feedbacks,
    ]
  );

  const totalRecords = useMemo(
    () => Object.values(datasets).reduce((sum, arr) => sum + arr.length, 0),
    [datasets]
  );

  const connectedTableIds = useMemo(() => {
    const set = new Set([selectedTable]);
    RELATIONSHIPS.forEach((rel) => {
      if (rel.source === selectedTable) set.add(rel.target);
      if (rel.target === selectedTable) set.add(rel.source);
    });
    return set;
  }, [selectedTable]);

  const buildNodes = useCallback(
    () =>
      Object.entries(TABLE_META).map(([key, meta]) => ({
        id: key,
        type: 'tableNode',
        position: meta.position,
        data: {
          meta,
          rowCount: (datasets[key] || []).length,
          isSelected: selectedTable === key,
          isDimmed: !connectedTableIds.has(key),
        },
      })),
    [datasets, selectedTable, connectedTableIds]
  );

  const buildEdges = useCallback(
    () =>
      RELATIONSHIPS.map((rel) => {
        const isConnected =
          rel.source === selectedTable || rel.target === selectedTable;
        const activeColor = TABLE_META[selectedTable]?.accent || '#4f46e5';

        return {
          id: rel.id,
          source: rel.source,
          target: rel.target,
          sourceHandle: rel.sourceHandle,
          targetHandle: rel.targetHandle,
          type: 'smoothstep',
          pathOptions: { borderRadius: 16 },
          label: isConnected ? rel.label : undefined,
          animated: isConnected,
          zIndex: isConnected ? 10 : 1,
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 16,
            height: 16,
            color: isConnected
              ? activeColor
              : resolvedTheme === 'dark'
                ? '#475569'
                : '#cbd5e1',
          },
          style: {
            stroke: isConnected
              ? activeColor
              : resolvedTheme === 'dark'
                ? '#334155'
                : '#cbd5e1',
            strokeWidth: isConnected ? 2.2 : 1.25,
          },
          labelStyle: {
            fontSize: 10,
            fontWeight: 600,
            fontFamily: 'monospace',
            fill: resolvedTheme === 'dark' ? '#f8fafc' : '#0f172a',
          },
          labelBgPadding: [6, 3],
          labelBgBorderRadius: 6,
          labelBgStyle: {
            fill: resolvedTheme === 'dark' ? '#1e293b' : '#ffffff',
            stroke: activeColor,
            strokeWidth: 1,
          },
        };
      }),
    [selectedTable, resolvedTheme]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(buildNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(buildEdges);

  useEffect(() => {
    setNodes((prev) =>
      prev.map((n) => ({
        ...n,
        data: {
          ...n.data,
          rowCount: (datasets[n.id] || []).length,
          isSelected: n.id === selectedTable,
          isDimmed: !connectedTableIds.has(n.id),
        },
      }))
    );
    setEdges(buildEdges());
  }, [selectedTable, datasets, connectedTableIds, buildEdges, setNodes, setEdges]);

  const handleResetLayout = () => {
    setNodes(buildNodes());
  };

  const handleNodeClick = useCallback((_event, node) => {
    setSelectedTable(node.id);
    setSearchQuery('');
  }, []);

  const activeRows = datasets[selectedTable] || [];
  const activeColumns = useMemo(() => {
    if (activeRows.length === 0) return [];
    const keySet = new Set();
    activeRows.forEach((row) => {
      Object.keys(row).forEach((k) => keySet.add(k));
    });
    return Array.from(keySet);
  }, [activeRows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeRows;
    return activeRows.filter((row) =>
      Object.values(row).some((v) =>
        formatCellValue(v).toLowerCase().includes(q)
      )
    );
  }, [activeRows, searchQuery]);

  const activeConnections = useMemo(
    () =>
      RELATIONSHIPS.filter(
        (r) => r.source === selectedTable || r.target === selectedTable
      ),
    [selectedTable]
  );

  return (
    <div className="space-y-5">
      {/* Top Bar: Architecture & Quick Stats */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <GitBranch className="size-5 text-primary" />
            <h2 className="text-base font-semibold tracking-tight sm:text-lg">
              Database Schema &amp; Live Data Flow
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 rounded bg-muted px-2 py-0.5 font-medium text-foreground">
              <Monitor className="size-3 text-sky-500" /> React UI
            </span>
            <ArrowRight className="size-3" />
            <span className="inline-flex items-center gap-1 rounded bg-muted px-2 py-0.5 font-medium text-foreground">
              <Server className="size-3 text-emerald-500" /> Express API
            </span>
            <ArrowRight className="size-3" />
            <span className="inline-flex items-center gap-1 rounded bg-muted px-2 py-0.5 font-medium text-foreground">
              <Database className="size-3 text-indigo-500" /> SQLite (hotel.db)
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="gap-1.5 px-2.5 py-1">
            <Table2 className="size-3.5 text-primary" />9 Tables
          </Badge>
          <Badge variant="outline" className="gap-1.5 px-2.5 py-1">
            <Layers className="size-3.5 text-emerald-500" />
            {totalRecords} Records
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={handleResetLayout}
            className="h-7 gap-1.5 text-xs"
          >
            <RotateCcw className="size-3" />
            Reset Layout
          </Button>
        </div>
      </div>

      {/* Interactive Schema Canvas */}
      <Card className="overflow-hidden border shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2 text-xs text-muted-foreground">
          <span>
            Kisi bhi table par click karein — sirf uske connected tables aur arrows highlight honge.
          </span>
          <div className="flex items-center gap-3 font-mono text-[11px]">
            <span className="flex items-center gap-1">
              <span className="rounded bg-amber-500/15 px-1 font-bold text-amber-600 dark:text-amber-400">
                PK
              </span>
              Primary Key
            </span>
            <span className="flex items-center gap-1">
              <span className="rounded bg-sky-500/15 px-1 font-bold text-sky-600 dark:text-sky-400">
                FK
              </span>
              Foreign Key
            </span>
          </div>
        </div>
        <div className="h-[580px] w-full bg-muted/15">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={handleNodeClick}
            nodeTypes={nodeTypes}
            colorMode={resolvedTheme === 'dark' ? 'dark' : 'light'}
            fitView
            fitViewOptions={{ padding: 0.14 }}
            minZoom={0.35}
            maxZoom={1.6}
          >
            <Background gap={20} size={1} />
            <Controls showInteractive={false} />
            <MiniMap
              pannable
              zoomable
              nodeColor={(n) => TABLE_META[n.id]?.accent || '#4f46e5'}
              className="!rounded-lg !border !border-border !bg-card/90"
            />
          </ReactFlow>
        </div>
      </Card>

      {/* Live Table Inspector */}
      <Card className="shadow-xs">
        <CardHeader className="space-y-3 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <span
                  className="inline-block size-3 rounded-full"
                  style={{
                    backgroundColor:
                      TABLE_META[selectedTable]?.accent || '#4f46e5',
                  }}
                />
                <span className="font-mono">
                  {TABLE_META[selectedTable]?.label}
                </span>
                <Badge variant="secondary" className="font-mono text-xs">
                  {filteredRows.length} rows
                </Badge>
              </CardTitle>
              <CardDescription className="mt-0.5">
                {TABLE_META[selectedTable]?.title} • API:{' '}
                <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
                  {TABLE_META[selectedTable]?.endpoint}
                </code>
              </CardDescription>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search in ${selectedTable}...`}
                className="pl-8"
              />
            </div>
          </div>

          {/* Table Selector Pills */}
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(TABLE_META).map(([key, meta]) => {
              const active = key === selectedTable;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setSelectedTable(key);
                    setSearchQuery('');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-all ${
                    active
                      ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                      : 'border-border bg-background hover:bg-muted'
                  }`}
                >
                  <span
                    className="size-2 rounded-full"
                    style={{
                      backgroundColor: active ? '#ffffff' : meta.accent,
                    }}
                  />
                  <span className="font-mono">{key}</span>
                  <span className="opacity-75">
                    ({(datasets[key] || []).length})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Connections Strip */}
          {activeConnections.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-muted/40 px-3 py-2 text-xs">
              <span className="mr-1 font-medium text-muted-foreground">
                Connected Tables:
              </span>
              {activeConnections.map((rel) => (
                <Badge
                  key={rel.id}
                  variant="outline"
                  className="gap-1 bg-background font-mono text-[11px]"
                >
                  <span>{rel.source}</span>
                  <ArrowRight className="size-3 text-primary" />
                  <span>{rel.target}</span>
                  <span className="text-muted-foreground">({rel.label})</span>
                </Badge>
              ))}
            </div>
          )}
        </CardHeader>

        <CardContent>
          {filteredRows.length === 0 ? (
            <div className="rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">
              Is table me koi matching record nahi mila.
            </div>
          ) : (
            <div className="max-h-[420px] w-full overflow-auto rounded-lg border">
              <Table>
                <TableHeader className="sticky top-0 z-10 bg-muted/95 backdrop-blur-xs">
                  <TableRow>
                    {activeColumns.map((col) => (
                      <TableHead
                        key={col}
                        className="whitespace-nowrap font-mono text-xs font-semibold"
                      >
                        {col}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRows.map((row, idx) => (
                    <TableRow
                      key={row.id || idx}
                      className="even:bg-muted/20 hover:bg-muted/40"
                    >
                      {activeColumns.map((col) => (
                        <TableCell
                          key={col}
                          className="max-w-[240px] truncate whitespace-nowrap font-mono text-xs"
                          title={formatCellValue(row[col])}
                        >
                          {formatCellValue(row[col])}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
