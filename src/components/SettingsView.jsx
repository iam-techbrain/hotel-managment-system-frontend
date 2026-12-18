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
  PenLine,
  Upload,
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
import { AmenityIcon } from '@/components/RoomAmenitiesBox';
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
  const [sigLabel, setSigLabel] = useState('Authorized Signatory');
  const [isUploadingSig, setIsUploadingSig] = useState(false);

  const [taxForm, setTaxForm] = useState({
    gstRate: String(
      Number(pmsSettings?.cgstRate ?? 6) + Number(pmsSettings?.sgstRate ?? 6)
    ),
    cgstRate: String(pmsSettings?.cgstRate ?? 6),
    sgstRate: String(pmsSettings?.sgstRate ?? 6),
    gstin: pmsSettings?.gstin || '29AABCD1234E1Z5',
  });

  useEffect(() => {
    const cgst = Number(pmsSettings?.cgstRate ?? 6);
    const sgst = Number(pmsSettings?.sgstRate ?? 6);
    setTaxForm({
      gstRate: String(Math.round((cgst + sgst) * 100) / 100),
      cgstRate: String(cgst),
      sgstRate: String(sgst),
      gstin: pmsSettings?.gstin || '29AABCD1234E1Z5',
    });
  }, [pmsSettings]);

  const handleTotalGstChange = (val) => {
    const num = Math.max(0, Number(val) || 0);
    const half = Math.round((num / 2) * 100) / 100;
    setTaxForm((prev) => ({
      ...prev,
      gstRate: val,
      cgstRate: String(half),
      sgstRate: String(half),
    }));
  };

  const handleSplitGstChange = (field, val) => {
    setTaxForm((prev) => {
      const next = { ...prev, [field]: val };
      const c = Math.max(0, Number(next.cgstRate) || 0);
      const s = Math.max(0, Number(next.sgstRate) || 0);
      next.gstRate = String(Math.round((c + s) * 100) / 100);
      return next;
    });
  };

  const handleSaveTaxSettings = (e) => {
    e.preventDefault();
    const cgstRate = Math.max(0, Number(taxForm.cgstRate) || 0);
    const sgstRate = Math.max(0, Number(taxForm.sgstRate) || 0);
    const gstRate = Math.round((cgstRate + sgstRate) * 100) / 100;
    onSaveSettings({
      ...pmsSettings,
      gstRate,
      cgstRate,
      sgstRate,
      gstin: taxForm.gstin.trim(),
    });
    toast.success(`Tax settings saved (${gstRate}% GST = ${cgstRate}% CGST + ${sgstRate}% SGST)`);
  };

  const signatures = Array.isArray(pmsSettings?.signatures)
    ? pmsSettings.signatures
    : [];
  const activeSignatureId = pmsSettings?.activeSignatureId || '';

  const DEFAULT_AMENITIES = [
    'AC',
    'TV',
    'Fridge',
    'Kettle',
    'Locker',
    'Wardrobe',
  ];
  const roomAmenities = Array.isArray(pmsSettings?.roomAmenities)
    ? pmsSettings.roomAmenities
    : DEFAULT_AMENITIES;
  const [newAmenity, setNewAmenity] = useState('');

  const handleAddAmenity = (e) => {
    e.preventDefault();
    const clean = newAmenity.trim();
    if (!clean) return;
    if (roomAmenities.some((a) => a.toLowerCase() === clean.toLowerCase())) {
      toast.error(`"${clean}" already exists.`);
      return;
    }
    onSaveSettings({
      ...pmsSettings,
      roomAmenities: [...roomAmenities, clean],
    });
    setNewAmenity('');
    toast.success(`Added "${clean}" to room amenities.`);
  };

  const handleRemoveAmenity = (item) => {
    const nextList = roomAmenities.filter((a) => a !== item);
    onSaveSettings({
      ...pmsSettings,
      roomAmenities: nextList,
    });
    toast.success(`Removed "${item}" from room amenities.`);
  };

  const compressSignatureImage = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Failed to read image file'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image file'));
        img.onload = () => {
          const maxWidth = 420;
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/png'));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

  const handleSignatureUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload a valid PNG, JPG, or WebP signature image.');
      return;
    }
    setIsUploadingSig(true);
    try {
      const dataUrl = await compressSignatureImage(file);
      const newSig = {
        id: `SIG-${Date.now()}`,
        label: sigLabel.trim() || file.name.replace(/\.[^.]+$/, '') || 'Authorized Signatory',
        dataUrl,
        uploadedAt: new Date().toISOString().slice(0, 10),
      };
      const nextList = [newSig, ...signatures];
      onSaveSettings({
        ...pmsSettings,
        signatures: nextList,
        activeSignatureId: activeSignatureId || newSig.id,
      });
      toast.success('Signature uploaded & saved.');
    } catch (err) {
      toast.error(err?.message || 'Could not process signature image');
    } finally {
      setIsUploadingSig(false);
    }
  };

  const handleToggleActiveSignature = (sigId) => {
    const nextActiveId = activeSignatureId === sigId ? '' : sigId;
    onSaveSettings({
      ...pmsSettings,
      activeSignatureId: nextActiveId,
    });
  };

  const handleDeleteSignature = (sigId) => {
    const nextList = signatures.filter((s) => s.id !== sigId);
    const nextActiveId =
      activeSignatureId === sigId ? nextList[0]?.id || '' : activeSignatureId;
    onSaveSettings({
      ...pmsSettings,
      signatures: nextList,
      activeSignatureId: nextActiveId,
    });
    toast.success('Signature removed.');
  };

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
                  Apply {taxForm.gstRate || 12}% GST by Default
                </p>
                <p className="text-xs text-muted-foreground">
                  Include {taxForm.cgstRate || 6}% CGST + {taxForm.sgstRate || 6}% SGST automatically on new tax invoices.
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

          <form
            onSubmit={handleSaveTaxSettings}
            className="space-y-3 rounded-xl border bg-muted/25 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold">
                  GST / CGST / SGST Rate Configuration
                </p>
                <p className="text-xs text-muted-foreground">
                  Total GST% daalte hi CGST &amp; SGST barabar split ho jayega (ya alag-alag edit karein).
                </p>
              </div>
              <Badge variant="outline" className="font-mono text-xs">
                {taxForm.gstRate || 0}% Total ({taxForm.cgstRate || 0}% + {taxForm.sgstRate || 0}%)
              </Badge>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <div className="space-y-1">
                <Label htmlFor="tax-total-gst" className="text-xs">
                  Total GST (%)
                </Label>
                <Input
                  id="tax-total-gst"
                  type="number"
                  min={0}
                  max={50}
                  step="any"
                  value={taxForm.gstRate}
                  onChange={(e) => handleTotalGstChange(e.target.value)}
                  className="h-9 text-xs font-semibold"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="tax-cgst" className="text-xs">
                  CGST (%)
                </Label>
                <Input
                  id="tax-cgst"
                  type="number"
                  min={0}
                  max={25}
                  step="any"
                  value={taxForm.cgstRate}
                  onChange={(e) =>
                    handleSplitGstChange('cgstRate', e.target.value)
                  }
                  className="h-9 text-xs font-semibold"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="tax-sgst" className="text-xs">
                  SGST (%)
                </Label>
                <Input
                  id="tax-sgst"
                  type="number"
                  min={0}
                  max={25}
                  step="any"
                  value={taxForm.sgstRate}
                  onChange={(e) =>
                    handleSplitGstChange('sgstRate', e.target.value)
                  }
                  className="h-9 text-xs font-semibold"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="tax-gstin" className="text-xs">
                  Hotel GSTIN
                </Label>
                <Input
                  id="tax-gstin"
                  value={taxForm.gstin}
                  onChange={(e) =>
                    setTaxForm((prev) => ({ ...prev, gstin: e.target.value }))
                  }
                  placeholder="29AABCD1234E1Z5"
                  className="h-9 font-mono text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" size="sm">
                Save Tax Settings
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Bill Signatures Card */}
      <Card className="shadow-xs">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <PenLine className="size-4 text-primary" />
            Bill &amp; Invoice Signatures
          </CardTitle>
          <CardDescription>
            Upload signature image(s) and mark one as Active — the active signature
            automatically prints on both Standard &amp; Thermal POS bills.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-end gap-3 rounded-xl border bg-muted/25 p-4">
            <div className="min-w-[200px] flex-1 space-y-1.5">
              <Label htmlFor="sig-label" className="text-xs">
                Signatory Label
              </Label>
              <Input
                id="sig-label"
                value={sigLabel}
                onChange={(e) => setSigLabel(e.target.value)}
                placeholder="e.g. Authorized Signatory / Manager"
                className="h-9 text-xs"
              />
            </div>

            <div>
              <Label
                htmlFor="sig-file-upload"
                className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md bg-primary px-4 text-xs font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
              >
                <Upload className="size-3.5" />
                <span>
                  {isUploadingSig ? 'Uploading...' : 'Upload Signature Image'}
                </span>
              </Label>
              <input
                id="sig-file-upload"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={isUploadingSig}
                onChange={handleSignatureUpload}
                className="hidden"
              />
            </div>
          </div>

          {signatures.length === 0 ? (
            <div className="rounded-xl border border-dashed p-6 text-center text-xs text-muted-foreground">
              No signature uploaded yet. Upload a PNG/JPG signature above to show it on bills.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {signatures.map((sig) => {
                const isActive = activeSignatureId === sig.id;
                return (
                  <div
                    key={sig.id}
                    className={`flex flex-col justify-between rounded-xl border p-3.5 transition-all ${
                      isActive
                        ? 'border-emerald-500/60 bg-emerald-500/5 ring-1 ring-emerald-500/30'
                        : 'bg-background'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold">
                          {sig.label || 'Authorized Signatory'}
                        </span>
                        <Badge
                          variant={isActive ? 'default' : 'outline'}
                          className={
                            isActive
                              ? 'bg-emerald-600 text-[10px] text-white'
                              : 'text-[10px] text-muted-foreground'
                          }
                        >
                          {isActive ? 'Active on Bill' : 'Inactive'}
                        </Badge>
                      </div>

                      <div className="flex h-20 items-center justify-center rounded-lg border bg-white p-2">
                        <img
                          src={sig.dataUrl}
                          alt={sig.label || 'Signature'}
                          className="max-h-16 w-auto max-w-full object-contain"
                        />
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t pt-2.5">
                      <Button
                        type="button"
                        size="xs"
                        variant={isActive ? 'outline' : 'default'}
                        onClick={() => handleToggleActiveSignature(sig.id)}
                        className="h-7 gap-1 text-[11px]"
                      >
                        <CheckCircle2 className="size-3" />
                        {isActive ? 'Deactivate' : 'Set Active'}
                      </Button>

                      <Button
                        type="button"
                        size="xs"
                        variant="ghost"
                        onClick={() => handleDeleteSignature(sig.id)}
                        className="h-7 px-2 text-destructive hover:bg-destructive/10"
                        aria-label="Delete signature"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Room Amenities & Facilities Manager */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            Room Amenities &amp; Facilities
          </CardTitle>
          <CardDescription>
            Manage default amenities (AC, TV, Fridge, Kettle, Locker, Wardrobe, etc.). All items listed here are auto-selected by default when creating a new room.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleAddAmenity} className="flex flex-wrap items-center gap-2">
            <Input
              value={newAmenity}
              onChange={(e) => setNewAmenity(e.target.value)}
              placeholder="Add new amenity (e.g. Wi-Fi, Geyser, Balcony)..."
              className="h-8 max-w-xs text-xs"
            />
            <Button type="submit" size="sm" className="h-8 gap-1 text-xs">
              <Plus className="size-3.5" />
              Add Amenity
            </Button>
          </form>

          <div className="flex flex-wrap gap-2 rounded-xl border bg-muted/20 p-3">
            {roomAmenities.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No amenities configured. Add amenities above.
              </p>
            ) : (
              roomAmenities.map((item) => (
                <div
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-lg border bg-background px-2.5 py-1 text-xs font-medium shadow-2xs"
                >
                  <AmenityIcon name={item} className="size-3" />
                  <span>{item}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveAmenity(item)}
                    className="ml-0.5 rounded px-1 text-muted-foreground hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                    title={`Remove ${item}`}
                  >
                    −
                  </button>
                </div>
              ))
            )}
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
