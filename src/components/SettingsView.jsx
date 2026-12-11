import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  Globe,
  Plus,
  Settings2,
  Trash2,
  CheckCircle2,
  PauseCircle,
  SlidersHorizontal,
  KeyRound,
  Link2,
  Building2,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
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

const COLOR_PRESETS = [
  { label: 'Indigo', value: '#4f46e5' },
  { label: 'Rose', value: '#e11d48' },
  { label: 'Amber', value: '#d97706' },
  { label: 'Emerald', value: '#10b981' },
  { label: 'Sky', value: '#0284c7' },
  { label: 'Purple', value: '#9333ea' },
  { label: 'Orange', value: '#ea580c' },
  { label: 'Teal', value: '#0d9488' },
];

export default function SettingsView({
  channels = [],
  onAddChannel,
  onUpdateChannel,
  onToggleChannel,
  onDeleteChannel,
  pmsSettings,
  onSaveSettings,
}) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingChannel, setEditingChannel] = useState(null);

  const [channelName, setChannelName] = useState('');
  const [commission, setCommission] = useState('15');
  const [selectedColor, setSelectedColor] = useState(COLOR_PRESETS[0].value);
  const [apiBaseUrl, setApiBaseUrl] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [webhookUrl, setWebhookUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const [branding, setBranding] = useState({
    hotelName: pmsSettings?.hotelName || 'Hotel Delta Dream',
    hotelCode: pmsSettings?.hotelCode || 'BLR-DD-042',
    hotelAddress: pmsSettings?.hotelAddress || '',
    copyrightYear: pmsSettings?.copyrightYear || '2026',
    copyrightText: pmsSettings?.copyrightText || 'All rights reserved.',
    developedBy: pmsSettings?.developedBy || 'Digi Ritual',
    developedByUrl: pmsSettings?.developedByUrl || '',
  });

  useEffect(() => {
    setBranding({
      hotelName: pmsSettings?.hotelName || 'Hotel Delta Dream',
      hotelCode: pmsSettings?.hotelCode || 'BLR-DD-042',
      hotelAddress: pmsSettings?.hotelAddress || '',
      copyrightYear: pmsSettings?.copyrightYear || '2026',
      copyrightText: pmsSettings?.copyrightText || 'All rights reserved.',
      developedBy: pmsSettings?.developedBy || 'Digi Ritual',
      developedByUrl: pmsSettings?.developedByUrl || '',
    });
  }, [pmsSettings]);

  const handleSaveBranding = (e) => {
    e.preventDefault();
    onSaveSettings({
      ...pmsSettings,
      hotelName: branding.hotelName.trim() || 'Hotel Delta Dream',
      hotelCode: branding.hotelCode.trim() || 'BLR-DD-042',
      hotelAddress: branding.hotelAddress.trim(),
      copyrightYear: branding.copyrightYear.trim() || String(new Date().getFullYear()),
      copyrightText: branding.copyrightText.trim() || 'All rights reserved.',
      developedBy: branding.developedBy.trim(),
      developedByUrl: branding.developedByUrl.trim(),
    });
  };

  const resetForm = () => {
    setChannelName('');
    setCommission('15');
    setSelectedColor(COLOR_PRESETS[0].value);
    setApiBaseUrl('');
    setApiKey('');
    setWebhookUrl('');
    setNotes('');
    setFormError('');
  };

  const openAddModal = () => {
    setEditingChannel(null);
    resetForm();
    setIsAddOpen(true);
  };

  const openEditModal = (ch) => {
    setEditingChannel(ch);
    setChannelName(ch.label || '');
    setCommission(String(Math.round((ch.commissionRate || 0) * 100)));
    setSelectedColor(ch.color || COLOR_PRESETS[0].value);
    setApiBaseUrl(ch.apiBaseUrl || '');
    setApiKey(ch.apiKey || '');
    setWebhookUrl(ch.webhookUrl || '');
    setNotes(ch.notes || '');
    setFormError('');
    setIsAddOpen(true);
  };

  const handleSubmitChannel = (e) => {
    e.preventDefault();
    const trimmed = channelName.trim();
    if (!trimmed) {
      setFormError('Please enter a channel distributor name.');
      return;
    }

    const parsedCommission = Math.max(0, Math.min(100, Number(commission) || 0));

    if (editingChannel) {
      onUpdateChannel(editingChannel.id, {
        label: trimmed,
        commissionRate: parsedCommission / 100,
        color: selectedColor,
        apiBaseUrl: apiBaseUrl.trim(),
        apiKey: apiKey.trim(),
        webhookUrl: webhookUrl.trim(),
        notes: notes.trim(),
      });
      toast.success(`Updated "${trimmed}" channel & API settings.`);
      setIsAddOpen(false);
      setEditingChannel(null);
      return;
    }

    const duplicate = channels.some(
      (c) => c.label.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) {
      setFormError('This channel distributor already exists.');
      return;
    }

    onAddChannel({
      name: trimmed,
      commissionRate: parsedCommission / 100,
      color: selectedColor,
      apiBaseUrl: apiBaseUrl.trim(),
      apiKey: apiKey.trim(),
      webhookUrl: webhookUrl.trim(),
      notes: notes.trim(),
    });

    toast.success(`Channel distributor "${trimmed}" added.`);
    resetForm();
    setIsAddOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-5 shadow-xs">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <Settings2 className="size-5 text-primary" />
            Admin Settings &amp; Channel Distributors
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Manage OTA channel distributors, API keys, webhooks, commission rates, and PMS preferences.
          </p>
        </div>
        <Button onClick={openAddModal} className="gap-1.5">
          <Plus className="size-4" />
          Add Channel Distributor
        </Button>
      </div>

      {/* Channel Distributors List */}
      <Card className="shadow-xs">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Globe className="size-4 text-primary" />
                Connected Channel Distributors &amp; APIs
                <Badge variant="secondary">{channels.length}</Badge>
              </CardTitle>
              <CardDescription>
                Active channels appear automatically in New Walk-in / OTA Booking and Analytics.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {channels.map((ch) => {
              const isActive = ch.active !== false;
              const commissionPct = Math.round((ch.commissionRate || 0) * 100);
              const hasApi = Boolean(ch.apiBaseUrl || ch.apiKey);
              return (
                <div
                  key={ch.id}
                  className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                    isActive ? 'bg-background' : 'bg-muted/40 opacity-75'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="size-3.5 shrink-0 rounded-full"
                          style={{ backgroundColor: ch.color || '#4f46e5' }}
                        />
                        <div>
                          <p className="font-semibold leading-tight">{ch.label}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            Commission:{' '}
                            <span className="font-medium text-foreground">
                              {commissionPct}%
                            </span>
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant={isActive ? 'default' : 'secondary'}
                        className="text-[10px]"
                      >
                        {isActive ? 'Active' : 'Paused'}
                      </Badge>
                    </div>

                    {/* API Status Pill */}
                    <div className="mt-3 space-y-1 rounded-lg border bg-muted/30 px-2.5 py-2 text-[11px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1 font-medium text-muted-foreground">
                          <KeyRound className="size-3" />
                          API Sync
                        </span>
                        <Badge
                          variant="outline"
                          className={
                            hasApi
                              ? 'border-emerald-200 bg-emerald-50 text-[10px] text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                              : 'text-[10px] text-muted-foreground'
                          }
                        >
                          {hasApi ? 'API Configured' : 'Manual Only'}
                        </Badge>
                      </div>
                      {ch.apiBaseUrl && (
                        <p className="truncate font-mono text-[10px] text-muted-foreground">
                          {ch.apiBaseUrl}
                        </p>
                      )}
                      {ch.apiKey && (
                        <p className="truncate font-mono text-[10px] text-muted-foreground">
                          Key: ••••••••{ch.apiKey.slice(-4)}
                        </p>
                      )}
                    </div>

                    {ch.notes && (
                      <p className="mt-2 text-xs text-muted-foreground">
                        {ch.notes}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-1 border-t pt-3">
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onToggleChannel(ch.id)}
                        className="h-7 gap-1 px-2 text-xs"
                      >
                        {isActive ? (
                          <>
                            <PauseCircle className="size-3.5 text-amber-500" />
                            Pause
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="size-3.5 text-emerald-500" />
                            Activate
                          </>
                        )}
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditModal(ch)}
                        className="h-7 gap-1 px-2 text-xs text-primary"
                      >
                        <Link2 className="size-3.5" />
                        API Config
                      </Button>
                    </div>

                    {ch.isCustom && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onDeleteChannel(ch.id)}
                        className="h-7 gap-1 px-2 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                        Remove
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Property & Footer Branding Card */}
      <Card className="shadow-xs">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Building2 className="size-4 text-primary" />
            Property &amp; Footer Branding
          </CardTitle>
          <CardDescription>
            Customize hotel name, property code, address, copyright year, and developer credit link.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveBranding} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="brand-hotel-name">Hotel Name *</Label>
                <Input
                  id="brand-hotel-name"
                  required
                  value={branding.hotelName}
                  onChange={(e) =>
                    setBranding((b) => ({ ...b, hotelName: e.target.value }))
                  }
                  placeholder="Enter hotel name"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="brand-hotel-code">Property / Hotel Code</Label>
                <Input
                  id="brand-hotel-code"
                  value={branding.hotelCode}
                  onChange={(e) =>
                    setBranding((b) => ({ ...b, hotelCode: e.target.value }))
                  }
                  placeholder="Enter hotel code"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="brand-hotel-address">Hotel Address</Label>
              <Input
                id="brand-hotel-address"
                value={branding.hotelAddress}
                onChange={(e) =>
                  setBranding((b) => ({ ...b, hotelAddress: e.target.value }))
                }
                placeholder="Enter full hotel address"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1.5">
                <Label htmlFor="brand-year">Copyright Year</Label>
                <Input
                  id="brand-year"
                  value={branding.copyrightYear}
                  onChange={(e) =>
                    setBranding((b) => ({ ...b, copyrightYear: e.target.value }))
                  }
                  placeholder="2026"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="brand-rights">Copyright Text</Label>
                <Input
                  id="brand-rights"
                  value={branding.copyrightText}
                  onChange={(e) =>
                    setBranding((b) => ({ ...b, copyrightText: e.target.value }))
                  }
                  placeholder="All rights reserved."
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="brand-dev">Developed By</Label>
                <Input
                  id="brand-dev"
                  value={branding.developedBy}
                  onChange={(e) =>
                    setBranding((b) => ({ ...b, developedBy: e.target.value }))
                  }
                  placeholder="Digi Ritual"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="brand-dev-url">Developer Link (URL)</Label>
                <Input
                  id="brand-dev-url"
                  type="url"
                  value={branding.developedByUrl}
                  onChange={(e) =>
                    setBranding((b) => ({ ...b, developedByUrl: e.target.value }))
                  }
                  placeholder="https://digiritual.com"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit">Save Branding Settings</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* PMS Preferences Card */}
      <Card className="shadow-xs">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <SlidersHorizontal className="size-4 text-primary" />
            Hotel PMS Preferences
          </CardTitle>
          <CardDescription>
            Configure billing defaults, check-out timings, and OTA sync behavior.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 hover:bg-muted/30">
              <Checkbox
                checked={pmsSettings.autoOtaSync}
                onCheckedChange={(checked) =>
                  onSaveSettings({ ...pmsSettings, autoOtaSync: Boolean(checked) })
                }
              />
              <div className="space-y-0.5">
                <p className="text-sm font-medium leading-none">
                  Auto OTA Inventory Sync
                </p>
                <p className="text-xs text-muted-foreground">
                  Sync room availability immediately on check-in and check-out.
                </p>
              </div>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 hover:bg-muted/30">
              <Checkbox
                checked={pmsSettings.defaultGst}
                onCheckedChange={(checked) =>
                  onSaveSettings({ ...pmsSettings, defaultGst: Boolean(checked) })
                }
              />
              <div className="space-y-0.5">
                <p className="text-sm font-medium leading-none">
                  Apply 12% GST by Default
                </p>
                <p className="text-xs text-muted-foreground">
                  Include 6% CGST + 6% SGST automatically on new tax invoices.
                </p>
              </div>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 hover:bg-muted/30">
              <Checkbox
                checked={pmsSettings.notifications}
                onCheckedChange={(checked) =>
                  onSaveSettings({ ...pmsSettings, notifications: Boolean(checked) })
                }
              />
              <div className="space-y-0.5">
                <p className="text-sm font-medium leading-none">
                  Front Desk Alerts
                </p>
                <p className="text-xs text-muted-foreground">
                  Show toast alerts for new bookings, complaints, and dispatches.
                </p>
              </div>
            </label>

            <div className="space-y-1.5 rounded-lg border p-3.5">
              <Label className="text-sm font-medium">
                Standard Check-out Time
              </Label>
              <Select
                value={pmsSettings.checkoutTime}
                onValueChange={(val) =>
                  onSaveSettings({ ...pmsSettings, checkoutTime: val })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10:00 AM">10:00 AM</SelectItem>
                  <SelectItem value="11:00 AM">11:00 AM</SelectItem>
                  <SelectItem value="12:00 PM">12:00 PM</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add / Edit Channel Distributor & API Modal */}
      <Dialog
        open={isAddOpen}
        onOpenChange={(open) => {
          setIsAddOpen(open);
          if (!open) setEditingChannel(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Globe className="size-4 text-primary" />
              {editingChannel
                ? `Configure ${editingChannel.label} & API`
                : 'Add Channel Distributor'}
            </DialogTitle>
            <DialogDescription>
              Set distributor details, commission rate, and live OTA API credentials.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitChannel} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="channel-name">Distributor Name *</Label>
              <Input
                id="channel-name"
                value={channelName}
                onChange={(e) => setChannelName(e.target.value)}
                placeholder="Enter distributor name (Airbnb, Expedia, Yatra)"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="channel-commission">Commission (%) *</Label>
                <Input
                  id="channel-commission"
                  type="number"
                  min={0}
                  max={100}
                  value={commission}
                  onChange={(e) => setCommission(e.target.value)}
                  placeholder="Enter commission percentage"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Badge Color</Label>
                <div className="flex flex-wrap items-center gap-2 pt-1.5">
                  {COLOR_PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => setSelectedColor(preset.value)}
                      title={preset.label}
                      className={`size-6 rounded-full border-2 transition-transform ${
                        selectedColor === preset.value
                          ? 'scale-110 border-foreground'
                          : 'border-transparent opacity-80 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: preset.value }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Channel API Credentials */}
            <div className="space-y-3 rounded-lg border bg-muted/30 p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <KeyRound className="size-3.5 text-primary" />
                Channel API Configuration
              </p>

              <div className="space-y-1.5">
                <Label htmlFor="channel-api-url" className="text-xs">
                  API Endpoint URL
                </Label>
                <Input
                  id="channel-api-url"
                  value={apiBaseUrl}
                  onChange={(e) => setApiBaseUrl(e.target.value)}
                  placeholder="https://api.partner.com/v1/inventory"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="channel-api-key" className="text-xs">
                  API Key / Secret Token
                </Label>
                <Input
                  id="channel-api-key"
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Enter partner API key or bearer token"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="channel-webhook" className="text-xs">
                  Webhook Callback URL (Optional)
                </Label>
                <Input
                  id="channel-webhook"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  placeholder="https://api.yourdomain.com/api/webhooks/channel"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="channel-notes">Notes (Optional)</Label>
              <Input
                id="channel-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Enter partner account ID or settlement note"
              />
            </div>

            {formError && (
              <p className="text-xs font-medium text-destructive">{formError}</p>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">
                {editingChannel ? 'Save Changes' : 'Add Distributor'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
