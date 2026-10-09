import React, { useState } from "react";
import {
  BadgeCheck,
  Calendar,
  CheckCircle,
  Clock,
  HardHat,
  Heart,
  ImageIcon,
  IndianRupee,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  ThumbsUp,
  UserCheck,
  Zap,
} from "lucide-react";
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatINR } from "@/lib/api-client";

interface LabourProfileModalProps {
  labour?: any | null;
  labourId?: number;
  open?: boolean;
  isOpen?: boolean;
  onClose: () => void;
  onBook?: (labour: any) => void;
  onBookClick?: () => void;
}

export function LabourProfileModal({
  labour,
  labourId,
  open,
  isOpen,
  onClose,
  onBook,
  onBookClick,
}: LabourProfileModalProps) {
  const [tab, setTab] = useState("overview");
  const isModalOpen = open ?? isOpen ?? false;

  // Fallback demo data if only id is passed
  const activeLabour = labour || {
    id: labourId || 1,
    name: "Ramu Lal Sharma",
    categoryId: "electrician",
    experienceYears: 6,
    area: "Vijay Nagar & Sukhlia, Indore",
    city: "Indore",
    rating: 4.9,
    jobsDone: 48,
    verified: true,
    verifiedScore: 96,
    visitCharge: 120,
    dailyRate: 650,
    halfDayRate: 380,
    avatarUrl: "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=300&q=80",
    skills: ["House Wiring", "Inverter Installation", "MCB Panel Repair", "Geyser Connection"],
    about: "Govt ITI certified licensed electrician with 6+ years experience in domestic wiring and MCB panels.",
  };

  const ratingData = [
    { rating: "5★", count: Math.round((activeLabour.jobsDone || 20) * 0.72) },
    { rating: "4★", count: Math.round((activeLabour.jobsDone || 20) * 0.2) },
    { rating: "3★", count: Math.max(1, Math.round((activeLabour.jobsDone || 20) * 0.05)) },
    { rating: "2★", count: 0 },
    { rating: "1★", count: 0 },
  ];

  const sampleReviews = [
    {
      id: "1",
      author: "Sandeep Verma",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80",
      rating: 5,
      date: "2 days ago",
      text: `${activeLabour.name} arrived right on time, explained the issue clearly, and completed the repair with spotless cleanliness. Highly recommended professional!`,
      tags: ["Punctual", "Clean Work", "Fair Price"],
    },
    {
      id: "2",
      author: "Pooja Sharma",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80",
      rating: 5,
      date: "5 days ago",
      text: "The work was completed to perfection. The recurring trip issue has been permanently resolved. Very polite behavior.",
      tags: ["Expert Technician", "Polite Behavior"],
    },
  ];

  const handleBookTrigger = () => {
    if (onBook) onBook(activeLabour);
    if (onBookClick) onBookClick();
    onClose();
  };

  return (
    <Dialog open={isModalOpen} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden bg-card border-border/80 rounded-3xl max-h-[92vh] flex flex-col">
        {/* Cover Header */}
        <div className="bg-linear-to-r from-primary to-primary/80 p-6 text-primary-foreground relative shrink-0">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="relative shrink-0">
              <div className="size-20 rounded-2xl overflow-hidden border-2 border-white/40 bg-card/20 shadow-md">
                <img
                  src={
                    activeLabour.avatarUrl ||
                    "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=300&q=80"
                  }
                  alt={activeLabour.name}
                  className="size-full object-cover"
                />
              </div>
            </div>

            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-xl sm:text-2xl font-bold">{activeLabour.name}</h2>
                {activeLabour.verified && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 text-white text-xs font-bold border border-white/30 backdrop-blur-md">
                    <ShieldCheck className="size-3.5 text-accent" />
                    Verified Pro
                  </span>
                )}
              </div>

              <p className="text-xs text-white/90 capitalize">
                {activeLabour.categoryId} &bull; {activeLabour.experienceYears || 6} Years Experience &bull; {activeLabour.area || "Indore"}
              </p>

              <div className="flex items-center gap-3 pt-1 text-xs">
                <span className="flex items-center gap-1 font-bold">
                  <Star className="size-3.5 fill-amber-400 text-amber-400" />
                  {activeLabour.rating || 4.9} ({activeLabour.jobsDone || 48} jobs completed)
                </span>
                <span className="opacity-75">&bull;</span>
                <span className="font-semibold">Trust Score: {activeLabour.verifiedScore || 96}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Tabs Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="grid grid-cols-2 w-full h-10 rounded-xl bg-muted/60 p-1">
              <TabsTrigger value="overview" className="text-xs font-bold rounded-lg">
                Overview &amp; Rates
              </TabsTrigger>
              <TabsTrigger value="reviews" className="text-xs font-bold rounded-lg">
                Verified Reviews ({sampleReviews.length})
              </TabsTrigger>
            </TabsList>

            {/* TAB: OVERVIEW */}
            <TabsContent value="overview" className="space-y-4 pt-4">
              {/* Rate Card Grid */}
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-2xl bg-muted/30 border border-border">
                  <span className="text-[10px] uppercase font-bold text-muted-foreground block">Inspection Visit</span>
                  <span className="font-display text-base font-extrabold text-primary">₹{activeLabour.visitCharge || 120}</span>
                </div>
                <div className="p-3 rounded-2xl bg-muted/30 border border-border">
                  <span className="text-[10px] uppercase font-bold text-muted-foreground block">Half Day (4h)</span>
                  <span className="font-display text-base font-extrabold text-foreground">₹{activeLabour.halfDayRate || 380}</span>
                </div>
                <div className="p-3 rounded-2xl bg-muted/30 border border-border">
                  <span className="text-[10px] uppercase font-bold text-muted-foreground block">Full Day (8h)</span>
                  <span className="font-display text-base font-extrabold text-foreground">₹{activeLabour.dailyRate || 650}</span>
                </div>
              </div>

              {/* Bio */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">About Professional</h4>
                <p className="text-xs text-foreground leading-relaxed">
                  {activeLabour.about ||
                    "Licensed and background-verified trade professional with comprehensive expertise in domestic and commercial installations."}
                </p>
              </div>

              {/* Skills */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Skills &amp; Trade Badges</h4>
                <div className="flex flex-wrap gap-1.5">
                  {(activeLabour.skills || ["House Wiring", "Inverter Installation", "MCB Panel Repair"]).map((s: string, i: number) => (
                    <span key={i} className="px-2.5 py-1 rounded-lg bg-muted text-xs font-semibold text-foreground">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </TabsContent>

            {/* TAB: REVIEWS */}
            <TabsContent value="reviews" className="space-y-4 pt-4">
              <div className="space-y-3">
                {sampleReviews.map((r) => (
                  <div key={r.id} className="p-4 rounded-2xl border border-border/80 bg-muted/20 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <img src={r.avatar} alt={r.author} className="size-6 rounded-full object-cover" />
                        <span className="font-bold text-xs text-foreground">{r.author}</span>
                      </div>
                      <span className="text-[10px] text-muted-foreground">{r.date}</span>
                    </div>

                    <div className="flex items-center gap-1">
                      {[...Array(r.rating)].map((_, i) => (
                        <Star key={i} className="size-3 fill-amber-500 text-amber-500" />
                      ))}
                    </div>

                    <p className="text-xs text-muted-foreground leading-relaxed">{r.text}</p>

                    <div className="flex flex-wrap gap-1 pt-1">
                      {r.tags.map((t, idx) => (
                        <span key={idx} className="text-[10px] px-2 py-0.5 rounded-md bg-card border border-border font-medium text-foreground">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Footer CTAs */}
        <div className="p-4 border-t border-border/80 bg-muted/20 flex items-center justify-between shrink-0">
          <Button variant="ghost" size="sm" onClick={onClose} className="text-xs">
            Close
          </Button>
          <Button
            size="sm"
            onClick={handleBookTrigger}
            className="bg-primary text-primary-foreground font-bold text-xs px-6 shadow-md"
          >
            Book Technician Now
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
