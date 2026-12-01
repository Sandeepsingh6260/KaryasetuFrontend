import React, { useState } from "react";
import { Star, Loader2, Sparkles, Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createReviewApi } from "@/lib/api-client";

interface ReviewModalProps {
  booking?: any | null;
  bookingId?: number;
  labourId?: number;
  labourName?: string;
  open?: boolean;
  isOpen?: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const AVAILABLE_TAGS = [
  "Punctual & On Time",
  "Clean & Tidy Work",
  "Fair & Transparent Rates",
  "Expert Technician",
  "Polite Behavior",
  "Carried Proper Tools",
];

export function ReviewModal({
  booking,
  bookingId,
  labourId,
  labourName,
  open,
  isOpen,
  onClose,
  onSuccess,
}: ReviewModalProps) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([
    "Punctual & On Time",
    "Clean & Tidy Work",
  ]);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const activeBookingId = booking?.id || bookingId;
  const activeLabourName = booking?.labourName || labourName || "Technician";
  const isModalOpen = open ?? isOpen ?? false;

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBookingId) return;
    setLoading(true);
    try {
      await createReviewApi({
        bookingId: activeBookingId,
        labourId: booking?.labourId || labourId || 1,
        rating,
        comment,
        tags: selectedTags,
      });
      toast.success("Review submitted successfully! Thank you for your feedback.");
      onClose();
      if (onSuccess) onSuccess();
    } catch {
      toast.error("Failed to submit review.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isModalOpen} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md p-6 bg-card border-border rounded-3xl">
        <div className="text-center space-y-2">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mx-auto shadow-xs">
            <Sparkles className="size-6" />
          </span>
          <h3 className="font-display text-xl font-bold text-foreground">Rate Your Experience</h3>
          <p className="text-xs text-muted-foreground">
            Share feedback for {activeLabourName} to help maintain high quality on KaryaSetu.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 pt-2">
          {/* Star Rating */}
          <div className="flex justify-center items-center gap-2 py-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className="p-1 transition-transform hover:scale-110"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(null)}
              >
                <Star
                  className={`size-8 ${
                    (hoverRating !== null ? star <= hoverRating : star <= rating)
                      ? "fill-amber-500 text-amber-500"
                      : "text-muted-foreground/30"
                  }`}
                />
              </button>
            ))}
          </div>
          <div className="text-center text-xs font-bold text-primary">
            {rating === 5 && "Excellent (5 Stars)"}
            {rating === 4 && "Good Work (4 Stars)"}
            {rating === 3 && "Satisfactory (3 Stars)"}
            {rating === 2 && "Needs Improvement (2 Stars)"}
            {rating === 1 && "Poor Experience (1 Star)"}
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label className="text-xs font-semibold">What did you like most?</Label>
            <div className="flex flex-wrap gap-1.5">
              {AVAILABLE_TAGS.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`text-[11px] px-2.5 py-1 rounded-full border transition-all ${
                      active
                        ? "bg-primary/15 border-primary text-primary font-bold shadow-xs"
                        : "bg-muted/40 border-border text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {active && <Check className="size-3 inline mr-1" />}
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Comment */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Detailed Review (Optional)</Label>
            <Textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write about punctuality, work quality, clean finish, and behavior..."
              className="text-xs resize-none rounded-xl"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={loading} className="text-xs">
              Later
            </Button>
            <Button
              type="submit"
              size="sm"
              className="bg-primary text-primary-foreground font-bold px-5 text-xs shadow-md"
              disabled={loading}
            >
              {loading && <Loader2 className="size-4 animate-spin mr-1.5" />}
              Submit Review
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
