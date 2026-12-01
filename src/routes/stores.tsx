import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Clock,
  Copy,
  ExternalLink,
  Search,
  Sparkles,
  Store,
  Tag,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { CashbackRedirectModal } from "@/components/cashback/CashbackRedirectModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  CashbackOffer,
  PartnerBrand,
  getCashbackBrands,
  getCashbackOffersForBrand,
} from "@/lib/api-client";

export const Route = createFileRoute("/stores" as any)({
  head: () => ({
    meta: [
      { title: "Cashback Stores & Partner Offers — KaryaSetu" },
      {
        name: "description",
        content: "Shop top partner brands via KaryaSetu and earn verified cashback directly in your wallet.",
      },
    ],
  }),
  component: StoresPage,
});

const STORE_CATEGORIES = [
  { id: "all", label: "All Stores (36+)" },
  { id: "services", label: "Home & Labour Brands" },
  { id: "rides", label: "Rides (Rapido/Uber/Ola)" },
  { id: "electronics", label: "Electronics" },
  { id: "fashion", label: "Fashion" },
  { id: "food", label: "Food & Grocery" },
  { id: "travel", label: "Travel & Bus" },
  { id: "beauty", label: "Beauty" },
  { id: "health", label: "Health & Pharmacy" },
  { id: "home_living", label: "Home & Kids" },
  { id: "others", label: "Movies & Courses" },
];

export function StoresPage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBrandForModal, setSelectedBrandForModal] = useState<PartnerBrand | null>(null);
  const [selectedOfferIdForModal, setSelectedOfferIdForModal] = useState<number | undefined>(undefined);
  const [expandedBrandSlug, setExpandedBrandSlug] = useState<string | null>(null);
  const [brandOffers, setBrandOffers] = useState<Record<string, CashbackOffer[]>>({});

  const { data: brands = [], isLoading } = useQuery({
    queryKey: ["cashback-brands", selectedCategory],
    queryFn: () => getCashbackBrands(selectedCategory),
  });

  useEffect(() => {
    if (!expandedBrandSlug || brandOffers[expandedBrandSlug]) return;
    getCashbackOffersForBrand(expandedBrandSlug)
      .then((offers) => setBrandOffers((prev) => ({ ...prev, [expandedBrandSlug]: offers })))
      .catch(() => setBrandOffers((prev) => ({ ...prev, [expandedBrandSlug]: [] })));
  }, [expandedBrandSlug, brandOffers]);

  const filteredBrands = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return brands;
    return brands.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.categorySlug.toLowerCase().includes(q) ||
        (b.description || "").toLowerCase().includes(q)
    );
  }, [brands, searchQuery]);

  const openShopModal = (brand: PartnerBrand, offerId?: number) => {
    setSelectedBrandForModal(brand);
    setSelectedOfferIdForModal(offerId);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground pb-16 md:pb-0">
      <SiteHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Hero Banner */}
        <section className="rounded-3xl border border-border/80 bg-linear-to-r from-card via-card to-primary/10 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                <Sparkles className="size-3.5" />
                <span>KaryaSetu Cashback Hub</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                Shop Partner Stores &amp; Earn Real Cashback
              </h1>
              <p className="text-sm text-muted-foreground">
                Click through KaryaSetu before you shop on Amazon, Flipkart, Myntra, Swiggy, and more. Your cashback tracks automatically into your KaryaSetu wallet.
              </p>
            </div>

            <div className="relative w-full lg:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search brands (e.g. Amazon, Swiggy)..."
                className="pl-10 rounded-2xl bg-background/90 border-border/80 h-11 text-sm"
              />
            </div>
          </div>

          {/* Category Filter Chips */}
          <div className="mt-6 flex flex-wrap gap-2">
            {STORE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all border ${
                  selectedCategory === cat.id
                    ? "bg-primary text-primary-foreground border-primary shadow-xs"
                    : "bg-background/70 text-muted-foreground border-border/70 hover:text-foreground hover:border-primary/40"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </section>

        {/* Brands Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="rounded-3xl border-border/80 bg-card p-5 h-56 animate-pulse" />
            ))}
          </div>
        ) : filteredBrands.length === 0 ? (
          <Card className="rounded-3xl border-border/80 bg-card p-10 text-center space-y-3">
            <Store className="size-10 text-muted-foreground mx-auto" />
            <h3 className="text-base font-bold">No matching partner stores found</h3>
            <p className="text-xs text-muted-foreground">
              Try switching categories or clearing your search query.
            </p>
          </Card>
        ) : (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredBrands.map((brand) => {
              const cashbackText =
                brand.cashbackType === "PERCENTAGE"
                  ? `Up to ${brand.cashbackValue}%`
                  : `Flat ₹${brand.cashbackValue}`;
              const isExpanded = expandedBrandSlug === brand.slug;
              const offers = brandOffers[brand.slug] || [];

              return (
                <Card
                  key={brand.id}
                  className="rounded-3xl border border-border/80 bg-card p-5 flex flex-col justify-between gap-4 shadow-xs hover:shadow-md hover:border-primary/40 transition-all"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="size-12 rounded-2xl border border-border/70 bg-background flex items-center justify-center overflow-hidden shrink-0">
                        {brand.logoUrl ? (
                          <img src={brand.logoUrl} alt={brand.name} className="size-9 object-contain" />
                        ) : (
                          <Store className="size-5 text-primary" />
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Badge className="bg-emerald-500/15 text-emerald-700 border-emerald-500/30 text-[11px] font-bold">
                          {cashbackText} Cashback
                        </Badge>
                        {brand.featured && (
                          <span className="text-[10px] font-bold text-amber-600 flex items-center gap-0.5">
                            <TrendingUp className="size-3" /> Popular
                          </span>
                        )}
                      </div>
                    </div>

                    <div>
                      <h2 className="text-base font-bold text-foreground">{brand.name}</h2>
                      <span className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">
                        {brand.categorySlug}
                      </span>
                      <p className="mt-1.5 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                        {brand.description || `Earn cashback every time you shop at ${brand.name}.`}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 text-[11px] text-muted-foreground pt-1">
                      <span className="flex items-center gap-1">
                        <Clock className="size-3 text-primary" />
                        {brand.trackingSpeed}
                      </span>
                      <span>•</span>
                      <span>{brand.confirmationDays}d confirm</span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-border/60">
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="flex-1 rounded-xl text-xs font-bold gap-1.5"
                        onClick={() => openShopModal(brand)}
                      >
                        Shop Now
                        <ExternalLink className="size-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-xl text-xs font-semibold"
                        onClick={() => setExpandedBrandSlug(isExpanded ? null : brand.slug)}
                      >
                        <Tag className="size-3.5 mr-1" />
                        {isExpanded ? "Hide" : "Offers"}
                      </Button>
                    </div>

                    {isExpanded && (
                      <div className="pt-2 space-y-2">
                        {offers.length === 0 ? (
                          <p className="text-[11px] text-muted-foreground text-center py-2">
                            Direct store cashback active — no coupon needed.
                          </p>
                        ) : (
                          offers.map((offer) => (
                            <div
                              key={offer.id}
                              className="rounded-2xl border border-border/70 bg-muted/40 p-2.5 space-y-1.5"
                            >
                              <p className="text-[11px] font-semibold text-foreground">{offer.title}</p>
                              {offer.couponCode && (
                                <div className="flex items-center justify-between gap-2">
                                  <code className="rounded-md bg-background px-2 py-0.5 text-[11px] font-bold text-primary border border-dashed border-primary/40">
                                    {offer.couponCode}
                                  </code>
                                  <button
                                    onClick={() => {
                                      navigator.clipboard.writeText(offer.couponCode!);
                                      toast.success(`Copied ${offer.couponCode}`);
                                    }}
                                    className="text-[10px] font-semibold text-muted-foreground hover:text-foreground flex items-center gap-1"
                                  >
                                    <Copy className="size-3" /> Copy
                                  </button>
                                </div>
                              )}
                              <Button
                                size="sm"
                                variant="secondary"
                                className="w-full h-7 text-[11px] rounded-lg font-bold"
                                onClick={() => openShopModal(brand, offer.id)}
                              >
                                Activate Offer
                              </Button>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </section>
        )}
      </main>

      <SiteFooter />
      <MobileBottomNav />

      <CashbackRedirectModal
        brand={selectedBrandForModal}
        offerId={selectedOfferIdForModal}
        onClose={() => {
          setSelectedBrandForModal(null);
          setSelectedOfferIdForModal(undefined);
        }}
      />
    </div>
  );
}
