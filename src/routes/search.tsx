import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Filter,
  Grid3X3,
  List,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  X,
  Zap,
  BadgeCheck,
  IndianRupee,
} from "lucide-react";
import { useMemo, useState } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { BookingModal } from "@/components/booking/BookingModal";
import { LabourProfileModal } from "@/components/LabourProfileModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { getLabours, getCategories } from "@/lib/api-client";
import { useTranslation } from "@/lib/i18n";

type SearchParams = { category?: string | undefined; query?: string | undefined };

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>): SearchParams => ({
    category: typeof search["category"] === "string" ? (search["category"] as string) : undefined,
    query: typeof search["query"] === "string" ? (search["query"] as string) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Find Verified Technicians & Workers — KaryaSetu" },
      {
        name: "description",
        content:
          "Browse background-verified electricians, plumbers, carpenters, painters, and appliance mechanics with transparent pricing.",
      },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  const navigate = useNavigate();
  const searchParams = Route.useSearch();
  const { t } = useTranslation();
  const [query, setQuery] = useState(searchParams.query || "");
  const [category, setCategory] = useState<string | undefined>(searchParams.category);
  const [maxDistance, setMaxDistance] = useState(25);
  const [maxRate, setMaxRate] = useState(1200);
  const [minRating, setMinRating] = useState(4.0);
  const [onlineOnly, setOnlineOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Modals state
  const [bookingLabour, setBookingLabour] = useState<any | null>(null);
  const [profileLabour, setProfileLabour] = useState<any | null>(null);

  const { data: labours = [], isPending, refetch } = useQuery({
    queryKey: ["labours-search", category, query],
    queryFn: () => getLabours({ category, query }),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["categories-all"],
    queryFn: getCategories,
  });

  const results = useMemo(
    () =>
      labours
        .filter((l: any) => (category ? l.categoryId.toLowerCase() === category.toLowerCase() : true))
        .filter((l: any) =>
          query.trim()
            ? (l.name + " " + (l.skills?.join(" ") || "") + " " + (l.area || "") + " " + (l.city || "")).toLowerCase().includes(query.trim().toLowerCase())
            : true,
        )
        .filter((l: any) => (l.dailyRate ? l.dailyRate <= maxRate : true))
        .filter((l: any) => (l.rating ? l.rating >= minRating : true))
        .filter((l: any) => (onlineOnly ? l.online : true))
        .filter((l: any) => (verifiedOnly ? l.verified : true)),
    [labours, category, query, maxRate, minRating, onlineOnly, verifiedOnly],
  );

  const clearFilters = () => {
    setQuery("");
    setCategory(undefined);
    setMaxRate(1200);
    setMinRating(4.0);
    setOnlineOnly(false);
    setVerifiedOnly(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {/* Top Search & Filter Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Find Verified Technicians
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Showing {results.length} verified professionals ready for on-demand booking
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMobileFilterOpen(true)}
              className="md:hidden flex items-center gap-2 text-xs font-semibold"
            >
              <SlidersHorizontal className="size-3.5" />
              <span>Filters</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => refetch()}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              <RefreshCw className="size-3.5 mr-1.5" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Layout: Left Filter Sidebar + Right Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Desktop Filter Sidebar (4 cols) */}
          <aside className="hidden md:block md:col-span-4 lg:col-span-3 space-y-6">
            <Card className="p-5 rounded-2xl border-border/80 bg-card shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-border/60 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Filter Workers</span>
                <button onClick={clearFilters} className="text-xs font-semibold text-primary hover:underline">
                  Reset
                </button>
              </div>

              {/* Category Filter */}
              <div className="space-y-2">
                <Label className="text-xs font-bold text-foreground">Trade Category</Label>
                <div className="space-y-1">
                  <button
                    onClick={() => setCategory(undefined)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      !category ? "bg-primary text-primary-foreground font-bold" : "hover:bg-muted text-muted-foreground"
                    }`}
                  >
                    All Categories
                  </button>
                  {categories.map((c: any) => (
                    <button
                      key={c.slug}
                      onClick={() => setCategory(c.slug)}
                      className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        category === c.slug ? "bg-primary text-primary-foreground font-bold" : "hover:bg-muted text-muted-foreground"
                      }`}
                    >
                      {c.nameEn || c.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Verified & Online Toggles */}
              <div className="space-y-3 pt-2 border-t border-border/60">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-medium cursor-pointer">Background Verified Only</Label>
                  <Switch checked={verifiedOnly} onCheckedChange={setVerifiedOnly} />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-medium cursor-pointer">Currently Online</Label>
                  <Switch checked={onlineOnly} onCheckedChange={setOnlineOnly} />
                </div>
              </div>

              {/* Max Daily Rate Slider */}
              <div className="space-y-2 pt-2 border-t border-border/60">
                <div className="flex items-center justify-between text-xs">
                  <Label className="font-bold text-foreground">Max Daily Rate</Label>
                  <span className="font-bold text-primary">₹{maxRate}</span>
                </div>
                <Slider
                  min={400}
                  max={1500}
                  step={50}
                  value={[maxRate]}
                  onValueChange={(val) => setMaxRate(val[0])}
                />
              </div>

              {/* Min Rating */}
              <div className="space-y-2 pt-2 border-t border-border/60">
                <div className="flex items-center justify-between text-xs">
                  <Label className="font-bold text-foreground">Minimum Rating</Label>
                  <span className="font-bold text-amber-600 flex items-center gap-0.5">
                    <Star className="size-3 fill-amber-500 text-amber-500" />
                    {minRating}★
                  </span>
                </div>
                <Slider
                  min={3.0}
                  max={5.0}
                  step={0.1}
                  value={[minRating]}
                  onValueChange={(val) => setMinRating(val[0])}
                />
              </div>
            </Card>
          </aside>

          {/* Right Results Grid (8 cols / 9 cols) */}
          <div className="md:col-span-8 lg:col-span-9 space-y-4">
            {/* Search query input */}
            <div className="relative">
              <Search className="size-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by worker name, skill (e.g. Inverter, MCB, Diverter), area..."
                className="pl-10 h-11 text-xs rounded-xl bg-card border-border shadow-xs"
              />
            </div>

            {/* Workers Cards List */}
            {results.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border/80 bg-card p-12 text-center space-y-3">
                <div className="size-12 rounded-2xl bg-muted flex items-center justify-center mx-auto text-muted-foreground">
                  <Search className="size-6" />
                </div>
                <h3 className="font-display text-base font-bold text-foreground">No matching technicians found</h3>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  Try adjusting your filters, expanding your search criteria, or clearing selected tags.
                </p>
                <Button size="sm" variant="outline" onClick={clearFilters} className="text-xs">
                  Clear All Filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {results.map((worker: any) => (
                  <div
                    key={worker.id}
                    className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs hover:shadow-xl hover:-translate-y-0.5 hover:border-primary/40 transition-all duration-200 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start gap-3.5">
                        <img
                          src={
                            worker.avatarUrl ||
                            "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=300&q=80"
                          }
                          alt={worker.name}
                          className="size-14 rounded-2xl object-cover border border-border shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <h3 className="font-display text-base font-bold text-foreground truncate">{worker.name}</h3>
                            {worker.verified && <BadgeCheck className="size-4 text-primary shrink-0" />}
                          </div>
                          <p className="text-xs text-muted-foreground capitalize">{worker.categoryId} &bull; {worker.experienceYears || 5} yrs exp</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 text-[11px] font-bold">
                              <Star className="size-3 fill-amber-500 text-amber-500" />
                              {worker.rating || 4.8}
                            </span>
                            <span className="text-[11px] text-muted-foreground">{worker.jobsDone || 20} jobs</span>
                            <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                              <MapPin className="size-3 text-muted-foreground" />
                              {worker.area || worker.city}
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-muted-foreground mt-3 line-clamp-2 leading-relaxed">
                        {worker.about || "Verified trade professional specialized in domestic and commercial repairs."}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-1">
                        {(worker.skills || ["General Maintenance"]).map((s: string, idx: number) => (
                          <span key={idx} className="px-2 py-0.5 rounded-md bg-muted text-[10px] font-semibold text-muted-foreground">
                            {s}
                          </span>
                        ))}
                      </div>

                      <div className="mt-4 p-2.5 rounded-xl bg-muted/40 border border-border/60 flex items-center justify-between text-xs font-semibold">
                        <div>
                          <span className="text-muted-foreground block text-[10px]">Visit Charge</span>
                          <span className="font-bold text-foreground">₹{worker.visitCharge || 120}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-muted-foreground block text-[10px]">Full Day (8h)</span>
                          <span className="font-bold text-foreground">₹{worker.dailyRate || 650}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-border/60 flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full text-xs font-semibold"
                        onClick={() => setProfileLabour(worker)}
                      >
                        Profile &amp; Reviews
                      </Button>
                      <Button
                        size="sm"
                        className="w-full bg-primary text-primary-foreground font-bold text-xs"
                        onClick={() => setBookingLabour(worker)}
                      >
                        Book Worker
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <SiteFooter />

      {/* Booking Modal */}
      {bookingLabour && (
        <BookingModal
          isOpen={!!bookingLabour}
          onClose={() => setBookingLabour(null)}
          worker={bookingLabour}
        />
      )}

      {/* Profile Modal */}
      {profileLabour && (
        <LabourProfileModal
          isOpen={!!profileLabour}
          onClose={() => setProfileLabour(null)}
          labourId={profileLabour.id}
          onBookClick={() => {
            const w = profileLabour;
            setProfileLabour(null);
            setBookingLabour(w);
          }}
        />
      )}
    </div>
  );
}
