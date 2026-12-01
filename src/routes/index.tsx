import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  Search,
  Zap,
  Wrench,
  Hammer,
  Paintbrush,
  Layers,
  Cpu,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  Star,
  ChevronRight,
  HardHat,
  BadgeCheck,
  ArrowRight,
  HelpCircle,
  PhoneCall,
  Lock,
  Utensils,
  Bug,
  Scissors,
  Truck,
  Flame,
  Camera,
  Trees,
  Car,
  Shield,
  Shirt,
  Factory,
} from "lucide-react";
import { useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n";
import { BookingModal } from "@/components/booking/BookingModal";
import { LabourProfileModal } from "@/components/LabourProfileModal";

export const Route = createFileRoute("/")({
  component: LandingPage,
});

const CATEGORIES = [
  {
    slug: "electrician",
    name: "Electrician",
    icon: Zap,
    desc: "Wiring, MCB switches, inverters & light fittings",
    visitCharge: "₹120",
    color: "from-amber-500/20 to-amber-500/5 text-amber-600 dark:text-amber-400 border-amber-500/20",
  },
  {
    slug: "plumber",
    name: "Plumber",
    icon: Wrench,
    desc: "Piping, leak repairs, taps & water tank deep clean",
    visitCharge: "₹150",
    color: "from-blue-500/20 to-blue-500/5 text-blue-600 dark:text-blue-400 border-blue-500/20",
  },
  {
    slug: "carpenter",
    name: "Carpenter",
    icon: Hammer,
    desc: "Furniture repair, modular locks, hinges & polish",
    visitCharge: "₹150",
    color: "from-amber-700/20 to-amber-700/5 text-amber-700 dark:text-amber-300 border-amber-700/20",
  },
  {
    slug: "painter",
    name: "Painter",
    icon: Paintbrush,
    desc: "Wall painting, waterproofing, putty & textures",
    visitCharge: "₹100",
    color: "from-rose-500/20 to-rose-500/5 text-rose-600 dark:text-rose-400 border-rose-500/20",
  },
  {
    slug: "mason",
    name: "Mason / Civil",
    icon: Layers,
    desc: "Plaster, tile fixing, brick work & concrete repairs",
    visitCharge: "₹150",
    color: "from-stone-500/20 to-stone-500/5 text-stone-600 dark:text-stone-400 border-stone-500/20",
  },
  {
    slug: "ac_technician",
    name: "AC & Appliance",
    icon: Cpu,
    desc: "AC jet servicing, gas charging, RO, fridge & washer",
    visitCharge: "₹200",
    color: "from-cyan-500/20 to-cyan-500/5 text-cyan-600 dark:text-cyan-400 border-cyan-500/20",
  },
  {
    slug: "home_cleaning",
    name: "Home Deep Clean",
    icon: Sparkles,
    desc: "Full home, bathroom, kitchen, sofa & tank sanitization",
    visitCharge: "₹149",
    color: "from-teal-500/20 to-teal-500/5 text-teal-600 dark:text-teal-400 border-teal-500/20",
  },
  {
    slug: "maid_domestic",
    name: "Instant Maid & Cook",
    icon: Utensils,
    desc: "10-min Pronto-style house help, cooking & elder care",
    visitCharge: "₹99",
    color: "from-emerald-500/20 to-emerald-500/5 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  },
  {
    slug: "pest_control",
    name: "Pest Control",
    icon: Bug,
    desc: "Cockroach gel, termite drilling, bedbugs & fogging",
    visitCharge: "₹199",
    color: "from-lime-500/20 to-lime-500/5 text-lime-600 dark:text-lime-400 border-lime-500/20",
  },
  {
    slug: "salon_grooming",
    name: "Salon & Spa",
    icon: Scissors,
    desc: "Haircut, waxing, facial, manicure & spa at home",
    visitCharge: "₹99",
    color: "from-pink-500/20 to-pink-500/5 text-pink-600 dark:text-pink-400 border-pink-500/20",
  },
  {
    slug: "construction_labour",
    name: "Daily Labour Supply",
    icon: HardHat,
    desc: "Mazdoor, bar bender (sariya), shuttering & demolition",
    visitCharge: "₹100",
    color: "from-orange-500/20 to-orange-500/5 text-orange-600 dark:text-orange-400 border-orange-500/20",
  },
  {
    slug: "packers_movers",
    name: "Packers & Loaders",
    icon: Truck,
    desc: "Home/office shifting, loading/unloading & tempo crew",
    visitCharge: "₹199",
    color: "from-indigo-500/20 to-indigo-500/5 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
  },
  {
    slug: "welder_fabricator",
    name: "Welder & Gate",
    icon: Flame,
    desc: "MS/SS gate, grill, tin shed & rolling shutter repair",
    visitCharge: "₹150",
    color: "from-red-500/20 to-red-500/5 text-red-600 dark:text-red-400 border-red-500/20",
  },
  {
    slug: "cctv_smart_home",
    name: "CCTV & Smart Home",
    icon: Camera,
    desc: "CCTV installation, Wi-Fi, smart lock & video doorbell",
    visitCharge: "₹199",
    color: "from-sky-500/20 to-sky-500/5 text-sky-600 dark:text-sky-400 border-sky-500/20",
  },
  {
    slug: "gardening_landscaping",
    name: "Gardener / Mali",
    icon: Trees,
    desc: "Lawn mowing, balcony garden & tree pruning",
    visitCharge: "₹120",
    color: "from-green-500/20 to-green-500/5 text-green-600 dark:text-green-400 border-green-500/20",
  },
  {
    slug: "driver_valet",
    name: "Driver & Valet",
    icon: Car,
    desc: "Hourly city driver, outstation chauffeur & event valet",
    visitCharge: "₹99",
    color: "from-slate-500/20 to-slate-500/5 text-slate-600 dark:text-slate-400 border-slate-500/20",
  },
  {
    slug: "security_bouncer",
    name: "Security & Bouncer",
    icon: Shield,
    desc: "Verified residential guards, watchmen & event bouncers",
    visitCharge: "₹150",
    color: "from-violet-500/20 to-violet-500/5 text-violet-600 dark:text-violet-400 border-violet-500/20",
  },
  {
    slug: "auto_car_care",
    name: "Car & Bike Care",
    icon: Wrench,
    desc: "Doorstep foam wash, vacuuming & battery jump-start",
    visitCharge: "₹149",
    color: "from-blue-600/20 to-blue-600/5 text-blue-600 dark:text-blue-400 border-blue-600/20",
  },
  {
    slug: "tailor_laundry",
    name: "Laundry & Tailor",
    icon: Shirt,
    desc: "Wash & steam iron, dry clean & doorstep alterations",
    visitCharge: "₹99",
    color: "from-purple-500/20 to-purple-500/5 text-purple-600 dark:text-purple-400 border-purple-500/20",
  },
  {
    slug: "industrial_factory",
    name: "Factory & Warehouse",
    icon: Factory,
    desc: "Warehouse pickers/packers, loaders & industrial helpers",
    visitCharge: "₹150",
    color: "from-zinc-500/20 to-zinc-500/5 text-zinc-600 dark:text-zinc-400 border-zinc-500/20",
  },
];

const FEATURED_WORKERS = [
  {
    id: 1,
    name: "Ramu Lal Sharma",
    categoryId: "electrician",
    categoryName: "Licensed Electrician",
    experienceYears: 6,
    area: "Vijay Nagar & Sukhlia, Indore",
    rating: 4.9,
    jobsDone: 48,
    verified: true,
    verifiedScore: 96,
    visitCharge: 120,
    dailyRate: 650,
    avatarUrl: "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=300&q=80",
    skills: ["House Wiring", "Inverter Setup", "MCB Panel Repair", "Geyser Connection"],
  },
  {
    id: 2,
    name: "Vikram Singh Chauhan",
    categoryId: "plumber",
    categoryName: "Senior Plumber",
    experienceYears: 8,
    area: "Palasia & Bhanwarkuan, Indore",
    rating: 4.8,
    jobsDone: 62,
    verified: true,
    verifiedScore: 94,
    visitCharge: 150,
    dailyRate: 700,
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
    skills: ["CPVC Piping", "Bathroom Diverters", "Water Tank Cleaning", "Booster Pump"],
  },
  {
    id: 3,
    name: "Dinesh Mistri",
    categoryId: "carpenter",
    categoryName: "Master Carpenter",
    experienceYears: 5,
    area: "Rau & Rajendra Nagar, Indore",
    rating: 4.7,
    jobsDone: 29,
    verified: true,
    verifiedScore: 90,
    visitCharge: 100,
    dailyRate: 650,
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
    skills: ["Modular Kitchen", "Hydraulic Hinges", "Wardrobe Repair", "Godrej Locks"],
  },
];

const FAQS = [
  {
    q: "How does the Arrival OTP system protect customers?",
    a: "When you book a verified technician, a unique 4-digit OTP is generated for your booking. The technician cannot mark themselves as arrived or start work until they physically reach your location and you share this OTP with them.",
  },
  {
    q: "Are the rates standard and transparent?",
    a: "Yes! Every trade category has standard inspection visit charges and rate cards. You see the transparent price breakdown before confirming any booking with zero hidden charges.",
  },
  {
    q: "How are workers background verified on KaryaSetu?",
    a: "Every worker undergoes a 5-step onboarding verification process including Aadhaar identity checks via DigiLocker, PAN tax verification, ITI/Trade skill certificate validation, and optional police clearance.",
  },
  {
    q: "Can I pay online or in cash after the job?",
    a: "We support both! You can pay securely online via UPI, debit/credit cards, net banking, or choose Cash on Job directly after the service is successfully completed.",
  },
];

function LandingPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [bookingWorker, setBookingWorker] = useState<any | null>(null);
  const [profileWorker, setProfileWorker] = useState<any | null>(null);
  const visibleCategories = showAllCategories ? CATEGORIES : CATEGORIES.slice(0, 8);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({
      to: "/search",
      search: {
        category: selectedCategory !== "all" ? selectedCategory : undefined,
        query: searchQuery || undefined,
      } as any,
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-linear-to-b from-primary/10 via-primary/5 to-background pt-12 pb-20 sm:pt-16 sm:pb-24 border-b border-border/60">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="text-center max-w-3xl mx-auto space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-bold tracking-wide animate-in fade-in slide-in-from-top-2 duration-300">
                <Sparkles className="size-3.5" />
                <span>{t("features.verifiedBadge", "100% Background Verified Professionals")}</span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground leading-tight sm:leading-tight">
                {t("hero.title", "Book Verified & Skilled Technicians at Your Doorstep")}
              </h1>

              <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto">
                {t(
                  "hero.subtitle",
                  "Transparent rates, background-verified technicians, and Arrival OTP security for electrical, plumbing, carpentry, and home maintenance services."
                )}
              </p>

              {/* Search Bar Form */}
              <form onSubmit={handleSearch} className="mt-8 max-w-2xl mx-auto">
                <div className="flex flex-col sm:flex-row items-center p-2 rounded-2xl bg-card border border-border shadow-xl gap-2 transition-all focus-within:ring-2 focus-within:ring-primary focus-within:border-primary">
                  <div className="flex items-center gap-2.5 px-3 flex-1 w-full">
                    <Search className="size-4.5 text-muted-foreground shrink-0" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t("hero.searchPlaceholder", "Search electrician, plumber, AC repair, carpentry...")}
                      className="w-full bg-transparent text-xs sm:text-sm font-medium text-foreground focus:outline-hidden placeholder:text-muted-foreground/70"
                    />
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="rounded-xl border border-border bg-muted/40 px-3 py-2 text-xs font-semibold text-foreground focus:outline-hidden"
                    >
                      <option value="all">All Categories</option>
                      {CATEGORIES.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.name}
                        </option>
                      ))}
                    </select>

                    <Button type="submit" className="w-full sm:w-auto bg-primary text-primary-foreground font-bold px-6 text-xs h-9 shadow-md">
                      Find Workers
                    </Button>
                  </div>
                </div>
              </form>

              {/* Trust Indicators */}
              <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto text-xs text-muted-foreground font-medium">
                <div className="flex items-center justify-center gap-1.5">
                  <ShieldCheck className="size-4 text-emerald-600 shrink-0" />
                  <span>Aadhaar &amp; Skill Checked</span>
                </div>
                <div className="flex items-center justify-center gap-1.5">
                  <Lock className="size-4 text-primary shrink-0" />
                  <span>Arrival OTP Protection</span>
                </div>
                <div className="flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                  <span>Standard Rate Cards</span>
                </div>
                <div className="flex items-center justify-center gap-1.5">
                  <Clock className="size-4 text-amber-600 shrink-0" />
                  <span>Under 60 Min Response</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Super App 3-in-1 Quick Action Strip */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/search"
              className="rounded-2xl border border-border/80 bg-card p-5 shadow-md hover:shadow-lg hover:border-primary/40 transition-all flex items-center justify-between gap-4 group"
            >
              <div className="flex items-center gap-3.5">
                <div className="size-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <HardHat className="size-5" />
                </div>
                <div>
                  <div className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">
                    Book Workers &amp; Labour
                  </div>
                  <div className="text-[11px] text-muted-foreground">20 trades • Arrival OTP verified</div>
                </div>
              </div>
              <ArrowRight className="size-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
            </Link>

            <Link
              to={"/stores" as any}
              className="rounded-2xl border border-border/80 bg-card p-5 shadow-md hover:shadow-lg hover:border-emerald-500/40 transition-all flex items-center justify-between gap-4 group"
            >
              <div className="flex items-center gap-3.5">
                <div className="size-11 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                  <Car className="size-5" />
                </div>
                <div>
                  <div className="font-bold text-sm text-foreground group-hover:text-emerald-600 transition-colors">
                    Rides Cashback (Rapido / Uber)
                  </div>
                  <div className="text-[11px] text-muted-foreground">Bike, Auto &amp; Cab ride rewards</div>
                </div>
              </div>
              <ArrowRight className="size-4 text-muted-foreground group-hover:text-emerald-600 group-hover:translate-x-1 transition-all shrink-0" />
            </Link>

            <Link
              to={"/stores" as any}
              className="rounded-2xl border border-border/80 bg-card p-5 shadow-md hover:shadow-lg hover:border-amber-500/40 transition-all flex items-center justify-between gap-4 group"
            >
              <div className="flex items-center gap-3.5">
                <div className="size-11 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
                  <Sparkles className="size-5" />
                </div>
                <div>
                  <div className="font-bold text-sm text-foreground group-hover:text-amber-600 transition-colors">
                    36+ Stores &amp; Home Brands
                  </div>
                  <div className="text-[11px] text-muted-foreground">Urban Co, Pronto, Amazon, Blinkit</div>
                </div>
              </div>
              <ArrowRight className="size-4 text-muted-foreground group-hover:text-amber-600 group-hover:translate-x-1 transition-all shrink-0" />
            </Link>
          </div>
        </section>

        {/* Services & Categories Grid */}
        <section className="py-14 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-xs font-bold text-primary uppercase tracking-wider">Service Catalog</span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground mt-1">
                {t("landing.categoriesTitle", "Explore Popular Trade Services")}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAllCategories((v) => !v)}
                className="rounded-xl text-xs font-bold"
              >
                {showAllCategories ? "Show Top 8" : `View All ${CATEGORIES.length} Categories`}
              </Button>
              <Link
                to="/search"
                className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
              >
                <span>Find Workers</span>
                <ChevronRight className="size-4" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {visibleCategories.map((cat) => {
              const Icon = cat.icon;
              return (
                <div
                  key={cat.slug}
                  onClick={() => navigate({ to: "/search", search: { category: cat.slug } as any })}
                  className="group cursor-pointer rounded-2xl border border-border/80 bg-card p-6 shadow-xs hover:shadow-xl hover:-translate-y-1 hover:border-primary/40 transition-all duration-300 relative overflow-hidden"
                >
                  <div className="flex items-start justify-between">
                    <div
                      className={`flex size-12 items-center justify-center rounded-xl bg-linear-to-br ${cat.color} border shadow-inner group-hover:scale-110 transition-transform`}
                    >
                      <Icon className="size-6" />
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-muted text-muted-foreground">
                      From {cat.visitCharge}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-foreground mt-4 group-hover:text-primary transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2 leading-relaxed">
                    {cat.desc}
                  </p>

                  <div className="mt-5 pt-4 border-t border-border/60 flex items-center justify-between text-xs font-bold text-primary">
                    <span>Book Service</span>
                    <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* All-in-One Super App Cashback Showcase */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
          <div className="rounded-3xl border border-border/80 bg-linear-to-r from-card via-card to-emerald-500/10 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-700">
                  <Sparkles className="size-3.5" />
                  One App For Everything + Cashback
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
                  Shop, Ride &amp; Book 36+ Partner Brands with Cashback
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl">
                  No need for separate apps — book verified workers, book rides (Rapido, Uber, Ola), book home services (Urban Company, Pronto, Porter), or shop on Amazon, Flipkart &amp; Blinkit directly from KaryaSetu and earn real wallet cashback.
                </p>
              </div>
              <Button className="rounded-2xl font-bold text-xs gap-1.5 shrink-0" asChild>
                <Link to={"/stores" as any}>
                  Explore All 36+ Stores
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
              {[
                { name: "Rapido", rate: "Flat ₹25", cat: "Bike / Auto" },
                { name: "Uber India", rate: "Up to 6%", cat: "Cab / Auto" },
                { name: "Urban Company", rate: "Up to 5%", cat: "Services" },
                { name: "Pronto", rate: "Flat ₹40", cat: "10-Min Help" },
                { name: "Amazon India", rate: "Up to 4.5%", cat: "Shopping" },
                { name: "Blinkit", rate: "Flat ₹30", cat: "Grocery" },
              ].map((b) => (
                <Link
                  key={b.name}
                  to={"/stores" as any}
                  className="rounded-2xl border border-border/70 bg-background/80 p-3.5 hover:border-primary/50 hover:shadow-xs transition-all flex flex-col justify-between gap-2"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{b.cat}</span>
                    <div className="font-bold text-sm text-foreground mt-0.5">{b.name}</div>
                  </div>
                  <span className="text-xs font-extrabold text-emerald-600">{b.rate} Cashback</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="py-14 sm:py-20 bg-muted/30 border-y border-border/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
              <span className="text-xs font-bold text-primary uppercase tracking-wider">Simple &amp; Secure</span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
                {t("landing.howItWorksTitle", "How KaryaSetu Works in 4 Steps")}
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                From finding verified workers to completion with transparent pricing.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  step: "01",
                  title: "Choose Service & Slot",
                  desc: "Select the required trade, choose your preferred time slot, and set your address.",
                },
                {
                  step: "02",
                  title: "Matched with Verified Pro",
                  desc: "Review technician profile, trust score, past ratings, and transparent rate card.",
                },
                {
                  step: "03",
                  title: "Verify Arrival OTP",
                  desc: "Technician arrives at your doorstep and verifies your secure 4-digit booking OTP.",
                },
                {
                  step: "04",
                  title: "Pay Online & Review",
                  desc: "Review completed work, pay via UPI/Card/Cash, and leave feedback.",
                },
              ].map((item, i) => (
                <div key={i} className="rounded-2xl border border-border/80 bg-card p-6 shadow-xs relative space-y-3">
                  <div className="font-display text-3xl font-black text-primary/30">{item.step}</div>
                  <h3 className="font-display text-base font-bold text-foreground">{item.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Verified Workers Showcase */}
        <section className="py-14 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-xs font-bold text-primary uppercase tracking-wider">Top Rated Talent</span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground mt-1">
                {t("landing.verifiedWorkersTitle", "Featured Background-Verified Technicians")}
              </h2>
            </div>
            <Link to="/search" className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline">
              <span>View All Verified Workers</span>
              <ChevronRight className="size-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURED_WORKERS.map((worker) => (
              <div
                key={worker.id}
                className="rounded-2xl border border-border/80 bg-card p-6 shadow-xs hover:shadow-xl hover:-translate-y-1 hover:border-primary/40 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start gap-4">
                    <img
                      src={worker.avatarUrl}
                      alt={worker.name}
                      className="size-14 rounded-2xl object-cover border border-border shrink-0 shadow-xs"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-display text-base font-bold text-foreground truncate">{worker.name}</h3>
                        {worker.verified && <BadgeCheck className="size-4 text-primary shrink-0" />}
                      </div>
                      <p className="text-xs text-muted-foreground">{worker.categoryName}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 text-xs font-bold">
                          <Star className="size-3 fill-amber-500 text-amber-500" />
                          {worker.rating}
                        </span>
                        <span className="text-[11px] text-muted-foreground">{worker.jobsDone} jobs completed</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {worker.skills.map((s, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded-md bg-muted text-[10px] font-semibold text-muted-foreground">
                        {s}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 p-3 rounded-xl bg-muted/40 border border-border/60 flex items-center justify-between text-xs font-semibold">
                    <div>
                      <span className="text-muted-foreground block text-[10px]">Inspection Visit</span>
                      <span className="font-bold text-foreground">₹{worker.visitCharge}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-muted-foreground block text-[10px]">Full Day (8 Hrs)</span>
                      <span className="font-bold text-foreground">₹{worker.dailyRate}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-border/60 flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full text-xs font-semibold"
                    onClick={() => setProfileWorker(worker)}
                  >
                    View Profile
                  </Button>
                  <Button
                    size="sm"
                    className="w-full bg-primary text-primary-foreground font-bold text-xs"
                    onClick={() => setBookingWorker(worker)}
                  >
                    Book Now
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Join as Worker Partner CTA */}
        <section className="py-12 bg-linear-to-r from-primary to-primary/80 text-primary-foreground">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl text-center md:text-left">
              <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider">
                Earn More With Us
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                {t("landing.ctaTitle", "Are You an Electrician, Plumber, or Skilled Kaarigar?")}
              </h2>
              <p className="text-xs sm:text-sm text-white/80">
                {t(
                  "landing.ctaSubtitle",
                  "Join KaryaSetu's verified worker network. Receive regular local jobs, transparent daily wages, and weekly direct bank payouts."
                )}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90 font-bold px-6 shadow-xl">
                <Link to={"/labour" as any}>{t("landing.ctaButton", "Register as Worker Partner")}</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* FAQs Accordion */}
        <section className="py-14 sm:py-20 max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10 space-y-1.5">
            <span className="text-xs font-bold text-primary uppercase tracking-wider">Got Questions?</span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-4">
            {FAQS.map((faq, idx) => (
              <div key={idx} className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs space-y-2">
                <div className="flex items-center gap-2.5 font-display text-sm font-bold text-foreground">
                  <HelpCircle className="size-4 text-primary shrink-0" />
                  <span>{faq.q}</span>
                </div>
                <p className="text-xs text-muted-foreground pl-6.5 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />

      {/* Booking Modal */}
      {bookingWorker && (
        <BookingModal
          isOpen={!!bookingWorker}
          onClose={() => setBookingWorker(null)}
          worker={bookingWorker}
        />
      )}

      {/* Worker Profile Modal */}
      {profileWorker && (
        <LabourProfileModal
          isOpen={!!profileWorker}
          onClose={() => setProfileWorker(null)}
          labourId={profileWorker.id}
          onBookClick={() => {
            const w = profileWorker;
            setProfileWorker(null);
            setBookingWorker(w);
          }}
        />
      )}
    </div>
  );
}
