import React, { useRef, useState } from 'react';
import { ImagePlus, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

function compressRoomImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 800;
        const maxH = 540;
        let { width, height } = img;
        if (width > maxW || height > maxH) {
          const ratio = Math.min(maxW / width, maxH / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export default function RoomImageInput({ value = '', onChange }) {
  const fileInputRef = useRef(null);
  const [isCompressing, setIsCompressing] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }
    setIsCompressing(true);
    try {
      const dataUrl = await compressRoomImage(file);
      onChange(dataUrl);
      toast.success('Room image attached');
    } catch (err) {
      toast.error(err?.message || 'Failed to process image');
    } finally {
      setIsCompressing(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2 rounded-xl border bg-muted/20 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label className="flex items-center gap-1.5 text-xs font-semibold">
          <ImagePlus className="size-3.5 text-primary" />
          <span>Room Photo / Image (Optional)</span>
        </Label>
        <div className="flex items-center gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isCompressing}
            onClick={() => fileInputRef.current?.click()}
            className="h-7 gap-1 px-2.5 text-[11px]"
          >
            <Upload className="size-3" />
            {isCompressing ? 'Processing...' : 'Upload Image'}
          </Button>
          {value && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => onChange('')}
              className="h-7 px-2 text-[11px] text-destructive hover:bg-destructive/10"
              title="Remove image"
            >
              <Trash2 className="size-3" />
            </Button>
          )}
        </div>
      </div>

      {value ? (
        <div className="overflow-hidden rounded-lg border bg-background">
          <img
            src={value}
            alt="Room preview"
            className="h-32 w-full object-cover"
          />
        </div>
      ) : (
        <Input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Or paste image URL (https://... or /images/...)"
          className="h-8 text-xs"
        />
      )}
    </div>
  );
}
