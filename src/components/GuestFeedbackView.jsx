import React, { useState, useMemo } from 'react';
import {
  Star,
  MessageSquareHeart,
  Plus,
  CheckCircle2,
  BedDouble,
  Sparkles,
  Pencil,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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

const HIGHLIGHT_TAGS = [
  'Overall Stay',
  'Driver & Front Desk',
  'Cafeteria & Comfort',
  'Housekeeping & Cleanliness',
  'Wedding / Banquet Hall',
];

const FEEDBACK_BADGE = {
  New: 'border-blue-200 bg-blue-50 text-blue-700',
  Reviewed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  'Follow-Up Needed': 'border-amber-200 bg-amber-50 text-amber-800',
};

function StarRow({ count }) {
  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={
            n <= count
              ? 'size-3.5 fill-amber-400 text-amber-400'
              : 'size-3.5 text-muted-foreground/30'
          }
        />
      ))}
    </div>
  );
}

export default function GuestFeedbackView({
  feedbacks,
  rooms,
  bookings,
  onCreateFeedback,
  onUpdateFeedbackStatus,
  onEditFeedback,
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [roomNumber, setRoomNumber] = useState('201');
  const [guestName, setGuestName] = useState('');
  const [rating, setRating] = useState('5');
  const [cleanlinessRating, setCleanlinessRating] = useState('5');
  const [staffRating, setStaffRating] = useState('5');
  const [diningRating, setDiningRating] = useState('5');
  const [highlightTag, setHighlightTag] = useState(HIGHLIGHT_TAGS[0]);
  const [comment, setComment] = useState('');

  const bookingsByRoom = useMemo(() => {
    const map = {};
    bookings.forEach((b) => {
      if (!map[b.roomNumber] || b.status === 'Checked-In') {
        map[b.roomNumber] = b;
      }
    });
    return map;
  }, [bookings]);

  const stats = useMemo(() => {
    if (feedbacks.length === 0) {
      return { avgOverall: '0.0', fiveStars: 0, avgDining: '0.0', pending: 0 };
    }
    const avgOverall = (
      feedbacks.reduce((s, f) => s + (f.rating || 0), 0) / feedbacks.length
    ).toFixed(1);
    const avgDining = (
      feedbacks.reduce((s, f) => s + (f.diningRating || f.rating || 0), 0) /
      feedbacks.length
    ).toFixed(1);
    const fiveStars = feedbacks.filter((f) => f.rating === 5).length;
    const pending = feedbacks.filter((f) => f.status !== 'Reviewed').length;
    return { avgOverall, fiveStars, avgDining, pending };
  }, [feedbacks]);

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return feedbacks;
    return feedbacks.filter((f) => f.status === statusFilter);
  }, [feedbacks, statusFilter]);

  const openModal = () => {
    const rNum = rooms[0]?.number || '201';
    setRoomNumber(rNum);
    setGuestName(bookingsByRoom[rNum]?.guestName || '');
    setRating('5');
    setCleanlinessRating('5');
    setStaffRating('5');
    setDiningRating('5');
    setHighlightTag(HIGHLIGHT_TAGS[0]);
    setComment('');
    setIsAddOpen(true);
  };

  const handleRoomChange = (val) => {
    setRoomNumber(val);
    if (bookingsByRoom[val]) {
      setGuestName(bookingsByRoom[val].guestName);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!guestName.trim() || !comment.trim()) return;
    onCreateFeedback({
      guestName: guestName.trim(),
      roomNumber,
      rating: Number(rating),
      cleanlinessRating: Number(cleanlinessRating),
      staffRating: Number(staffRating),
      diningRating: Number(diningRating),
      highlightTag,
      comment: comment.trim(),
      submittedDate: '2026-12-04',
      status: Number(rating) <= 3 ? 'Follow-Up Needed' : 'New',
    });
    setIsAddOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight">
            Guest Feedback &amp; Reviews
          </h2>
          <p className="text-xs text-muted-foreground">
            Collect stay, dining &amp; driver experience ratings from hotel guests
          </p>
        </div>
        {onCreateFeedback && (
          <Button size="sm" onClick={openModal} className="gap-1.5">
            <Plus className="size-4" />
            Record Guest Feedback
          </Button>
        )}
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Average Stay Rating
              </span>
              <Star className="size-4 fill-amber-400 text-amber-400" />
            </div>
            <p className="mt-2 text-2xl font-bold">{stats.avgOverall} / 5.0</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Based on {feedbacks.length} guest reviews
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                5-Star Reviews
              </span>
              <Sparkles className="size-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-emerald-600">
              {stats.fiveStars}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Delighted guest check-outs
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Cafeteria Rating
              </span>
              <MessageSquareHeart className="size-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold">{stats.avgDining} / 5.0</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Food &amp; room service score
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Pending Review
              </span>
              <CheckCircle2 className="size-4 text-amber-600" />
            </div>
            <p className="mt-2 text-2xl font-bold">{stats.pending}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              New or follow-up needed
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {['All', 'New', 'Reviewed', 'Follow-Up Needed'].map((st) => (
            <Button
              key={st}
              size="xs"
              variant={statusFilter === st ? 'default' : 'outline'}
              onClick={() => setStatusFilter(st)}
            >
              {st}
            </Button>
          ))}
        </div>
      </div>

      {/* Feedback Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <Card key={item.id} className="flex flex-col justify-between">
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <CardTitle className="text-sm font-semibold">
                    {item.guestName}
                  </CardTitle>
                  <CardDescription className="mt-0.5 flex items-center gap-1.5 text-xs">
                    <BedDouble className="size-3" />
                    Room {item.roomNumber} • {item.submittedDate}
                  </CardDescription>
                </div>
                <Badge
                  variant="outline"
                  className={FEEDBACK_BADGE[item.status] || ''}
                >
                  {item.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col justify-between gap-3">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <StarRow count={item.rating} />
                  <Badge variant="secondary" className="text-[10px]">
                    {item.highlightTag}
                  </Badge>
                </div>
                <p className="text-xs leading-relaxed text-foreground/90">
                  &ldquo;{item.comment}&rdquo;
                </p>
                <div className="grid grid-cols-3 gap-2 rounded-md border bg-muted/30 p-2 text-center text-[11px]">
                  <div>
                    <div className="text-muted-foreground">Cleanliness</div>
                    <div className="font-semibold">
                      {item.cleanlinessRating}/5
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Staff</div>
                    <div className="font-semibold">{item.staffRating}/5</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Dining</div>
                    <div className="font-semibold">{item.diningRating}/5</div>
                  </div>
                </div>
              </div>

              {(onEditFeedback ||
                (onUpdateFeedbackStatus && item.status !== 'Reviewed')) && (
                <div className="flex flex-wrap justify-end gap-1.5 border-t pt-2.5">
                  {onEditFeedback && (
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => onEditFeedback(item)}
                      className="gap-1"
                    >
                      <Pencil className="size-3" />
                      Edit
                    </Button>
                  )}
                  {onUpdateFeedbackStatus && item.status !== 'Reviewed' && (
                    <>
                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() =>
                          onUpdateFeedbackStatus(item.id, 'Follow-Up Needed')
                        }
                      >
                        Flag Follow-Up
                      </Button>
                      <Button
                        size="xs"
                        onClick={() => onUpdateFeedbackStatus(item.id, 'Reviewed')}
                      >
                        Mark Reviewed
                      </Button>
                    </>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add Feedback Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Record Guest Feedback</DialogTitle>
            <DialogDescription>
              Capture guest ratings for stay cleanliness, staff, driver &amp; cafeteria dining.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Room / Hall</Label>
                <Select value={roomNumber} onValueChange={handleRoomChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {rooms.map((r) => (
                      <SelectItem key={r.number} value={r.number}>
                        Room {r.number}
                      </SelectItem>
                    ))}
                    <SelectItem value="1st Floor Hall">
                      1st Floor Celebration Hall
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="fdb-guest">Guest Name</Label>
                <Input
                  id="fdb-guest"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Guest full name"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'Overall ★', val: rating, set: setRating },
                {
                  label: 'Cleanliness ★',
                  val: cleanlinessRating,
                  set: setCleanlinessRating,
                },
                { label: 'Staff ★', val: staffRating, set: setStaffRating },
                { label: 'Dining ★', val: diningRating, set: setDiningRating },
              ].map((field) => (
                <div key={field.label} className="min-w-0 space-y-1.5">
                  <Label className="truncate">{field.label}</Label>
                  <Select value={field.val} onValueChange={field.set}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {['5', '4', '3', '2', '1'].map((n) => (
                        <SelectItem key={n} value={n}>
                          {n} Star{n === '1' ? '' : 's'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </div>

            <div className="space-y-1.5">
              <Label>Highlight Area</Label>
              <Select value={highlightTag} onValueChange={setHighlightTag}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {HIGHLIGHT_TAGS.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="fdb-comment">Guest Comment / Suggestion</Label>
              <Input
                id="fdb-comment"
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write guest feedback..."
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Save Feedback</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
