import { ApiError, apiRequest } from "../api-client";

export type PartnerBrand = {
  id: number;
  name: string;
  slug: string;
  logoUrl?: string;
  categorySlug: string;
  description?: string;
  affiliateBaseUrl?: string;
  cashbackType: "PERCENTAGE" | "FLAT";
  cashbackValue: number;
  userSharePercent: number;
  trackingSpeed: string;
  confirmationDays: number;
  active: boolean;
  featured: boolean;
};

export type CashbackOffer = {
  id: number;
  brandId: number;
  brandName: string;
  title: string;
  couponCode?: string;
  offerUrl?: string;
  termsAndConditions?: string;
  expiryDate?: string;
  active: boolean;
};

export type CashbackTransaction = {
  id: number;
  clickUuid: string;
  userId?: number;
  userEmail?: string;
  brandName: string;
  brandLogoUrl?: string;
  merchantOrderId?: string;
  orderAmount: number;
  totalCommission?: number;
  userCashbackAmount: number;
  status: "PENDING" | "CONFIRMED" | "REJECTED";
  expectedConfirmDate?: string;
  remarks?: string;
  createdAt?: string;
};

let MOCK_BRANDS: PartnerBrand[] = [
  {
    id: 1,
    name: "Amazon India",
    slug: "amazon",
    logoUrl: "https://logo.clearbit.com/amazon.in",
    categorySlug: "electronics",
    description: "Shop electronics, home appliances, tools, and daily essentials with instant KaryaSetu cashback.",
    affiliateBaseUrl: "https://www.amazon.in",
    cashbackType: "PERCENTAGE",
    cashbackValue: 4.5,
    userSharePercent: 60,
    trackingSpeed: "Tracks in 12 hrs",
    confirmationDays: 30,
    active: true,
    featured: true,
  },
  {
    id: 2,
    name: "Flipkart",
    slug: "flipkart",
    logoUrl: "https://logo.clearbit.com/flipkart.com",
    categorySlug: "electronics",
    description: "Mobiles, appliances, fashion & home improvement deals with verified cashback rewards.",
    affiliateBaseUrl: "https://www.flipkart.com",
    cashbackType: "PERCENTAGE",
    cashbackValue: 5.0,
    userSharePercent: 60,
    trackingSpeed: "Tracks in 24 hrs",
    confirmationDays: 35,
    active: true,
    featured: true,
  },
  {
    id: 3,
    name: "Myntra",
    slug: "myntra",
    logoUrl: "https://logo.clearbit.com/myntra.com",
    categorySlug: "fashion",
    description: "Top fashion, footwear & lifestyle brands with extra cashback on every order.",
    affiliateBaseUrl: "https://www.myntra.com",
    cashbackType: "PERCENTAGE",
    cashbackValue: 7.5,
    userSharePercent: 65,
    trackingSpeed: "Tracks in 6 hrs",
    confirmationDays: 30,
    active: true,
    featured: true,
  },
  {
    id: 4,
    name: "Nykaa",
    slug: "nykaa",
    logoUrl: "https://logo.clearbit.com/nykaa.com",
    categorySlug: "beauty",
    description: "Skincare, personal care & grooming products with flat and percentage rewards.",
    affiliateBaseUrl: "https://www.nykaa.com",
    cashbackType: "PERCENTAGE",
    cashbackValue: 6.0,
    userSharePercent: 60,
    trackingSpeed: "Tracks in 24 hrs",
    confirmationDays: 25,
    active: true,
    featured: false,
  },
  {
    id: 5,
    name: "Swiggy",
    slug: "swiggy",
    logoUrl: "https://logo.clearbit.com/swiggy.com",
    categorySlug: "food",
    description: "Food delivery & Instamart groceries with flat cashback on eligible orders.",
    affiliateBaseUrl: "https://www.swiggy.com",
    cashbackType: "FLAT",
    cashbackValue: 45,
    userSharePercent: 70,
    trackingSpeed: "Tracks in 2 hrs",
    confirmationDays: 15,
    active: true,
    featured: true,
  },
  {
    id: 6,
    name: "MakeMyTrip",
    slug: "makemytrip",
    logoUrl: "https://logo.clearbit.com/makemytrip.com",
    categorySlug: "travel",
    description: "Flights, hotels, and bus bookings with flat rewards per confirmed trip.",
    affiliateBaseUrl: "https://www.makemytrip.com",
    cashbackType: "FLAT",
    cashbackValue: 250,
    userSharePercent: 60,
    trackingSpeed: "Tracks in 24 hrs",
    confirmationDays: 45,
    active: true,
    featured: false,
  },
  {
    id: 7,
    name: "AJIO",
    slug: "ajio",
    logoUrl: "https://logo.clearbit.com/ajio.com",
    categorySlug: "fashion",
    description: "Curated fashion & accessories with high cashback rates.",
    affiliateBaseUrl: "https://www.ajio.com",
    cashbackType: "PERCENTAGE",
    cashbackValue: 8.0,
    userSharePercent: 60,
    trackingSpeed: "Tracks in 24 hrs",
    confirmationDays: 30,
    active: true,
    featured: false,
  },
  {
    id: 8,
    name: "Zomato",
    slug: "zomato",
    logoUrl: "https://logo.clearbit.com/zomato.com",
    categorySlug: "food",
    description: "Order from top restaurants and earn flat cashback on dining & delivery.",
    affiliateBaseUrl: "https://www.zomato.com",
    cashbackType: "FLAT",
    cashbackValue: 35,
    userSharePercent: 65,
    trackingSpeed: "Tracks in 4 hrs",
    confirmationDays: 15,
    active: true,
    featured: false,
  },
  { id: 9, name: "Urban Company", slug: "urban-company", logoUrl: "https://logo.clearbit.com/urbancompany.com", categorySlug: "services", description: "Book salon, deep cleaning, AC repair & home services with KaryaSetu cashback.", affiliateBaseUrl: "https://www.urbancompany.com", cashbackType: "PERCENTAGE", cashbackValue: 5.0, userSharePercent: 65, trackingSpeed: "Tracks in 12 hrs", confirmationDays: 20, active: true, featured: true },
  { id: 10, name: "Pronto", slug: "pronto", logoUrl: "https://logo.clearbit.com/pronto.co", categorySlug: "services", description: "10-minute instant house help, maid & daily chores with verified cashback.", affiliateBaseUrl: "https://www.withpronto.com", cashbackType: "FLAT", cashbackValue: 40, userSharePercent: 70, trackingSpeed: "Tracks in 4 hrs", confirmationDays: 15, active: true, featured: true },
  { id: 11, name: "Porter", slug: "porter", logoUrl: "https://logo.clearbit.com/porter.in", categorySlug: "services", description: "Mini trucks, two-wheeler parcel delivery & packers/movers with rewards.", affiliateBaseUrl: "https://porter.in", cashbackType: "FLAT", cashbackValue: 60, userSharePercent: 65, trackingSpeed: "Tracks in 6 hrs", confirmationDays: 15, active: true, featured: false },
  { id: 12, name: "NoBroker", slug: "nobroker", logoUrl: "https://logo.clearbit.com/nobroker.in", categorySlug: "services", description: "Packers & movers, painting, cleaning & rent agreements with flat cashback.", affiliateBaseUrl: "https://www.nobroker.in", cashbackType: "FLAT", cashbackValue: 200, userSharePercent: 60, trackingSpeed: "Tracks in 24 hrs", confirmationDays: 30, active: true, featured: false },
  { id: 13, name: "Meesho", slug: "meesho", logoUrl: "https://logo.clearbit.com/meesho.com", categorySlug: "fashion", description: "Budget fashion, kitchenware & daily essentials with high cashback.", affiliateBaseUrl: "https://www.meesho.com", cashbackType: "PERCENTAGE", cashbackValue: 6.5, userSharePercent: 60, trackingSpeed: "Tracks in 24 hrs", confirmationDays: 30, active: true, featured: false },
  { id: 14, name: "Tata CLiQ", slug: "tata-cliq", logoUrl: "https://logo.clearbit.com/tatacliq.com", categorySlug: "fashion", description: "Authentic luxury & lifestyle brands from Tata with instant rewards.", affiliateBaseUrl: "https://www.tatacliq.com", cashbackType: "PERCENTAGE", cashbackValue: 5.5, userSharePercent: 60, trackingSpeed: "Tracks in 24 hrs", confirmationDays: 30, active: true, featured: false },
  { id: 15, name: "Croma", slug: "croma", logoUrl: "https://logo.clearbit.com/croma.com", categorySlug: "electronics", description: "Laptops, TVs, ACs & Tata electronics with verified cashback.", affiliateBaseUrl: "https://www.croma.com", cashbackType: "PERCENTAGE", cashbackValue: 3.5, userSharePercent: 60, trackingSpeed: "Tracks in 24 hrs", confirmationDays: 30, active: true, featured: true },
  { id: 16, name: "Reliance Digital", slug: "reliance-digital", logoUrl: "https://logo.clearbit.com/reliancedigital.in", categorySlug: "electronics", description: "Consumer electronics, mobile phones & home appliances.", affiliateBaseUrl: "https://www.reliancedigital.in", cashbackType: "PERCENTAGE", cashbackValue: 3.0, userSharePercent: 60, trackingSpeed: "Tracks in 24 hrs", confirmationDays: 30, active: true, featured: false },
  { id: 17, name: "boAt", slug: "boat", logoUrl: "https://logo.clearbit.com/boat-lifestyle.com", categorySlug: "electronics", description: "Audio gear, smartwatches & speakers with extra partner cashback.", affiliateBaseUrl: "https://www.boat-lifestyle.com", cashbackType: "PERCENTAGE", cashbackValue: 8.0, userSharePercent: 65, trackingSpeed: "Tracks in 12 hrs", confirmationDays: 25, active: true, featured: false },
  { id: 18, name: "Blinkit", slug: "blinkit", logoUrl: "https://logo.clearbit.com/blinkit.com", categorySlug: "food", description: "10-minute groceries, snacks & home essentials with flat cashback.", affiliateBaseUrl: "https://blinkit.com", cashbackType: "FLAT", cashbackValue: 30, userSharePercent: 70, trackingSpeed: "Tracks in 2 hrs", confirmationDays: 10, active: true, featured: true },
  { id: 19, name: "Zepto", slug: "zepto", logoUrl: "https://logo.clearbit.com/zeptonow.com", categorySlug: "food", description: "Instant 10-minute grocery & daily needs delivery with cashback.", affiliateBaseUrl: "https://www.zeptonow.com", cashbackType: "FLAT", cashbackValue: 35, userSharePercent: 70, trackingSpeed: "Tracks in 2 hrs", confirmationDays: 10, active: true, featured: false },
  { id: 20, name: "BigBasket", slug: "bigbasket", logoUrl: "https://logo.clearbit.com/bigbasket.com", categorySlug: "food", description: "Monthly ration, fresh fruits & Tata grocery basket rewards.", affiliateBaseUrl: "https://www.bigbasket.com", cashbackType: "PERCENTAGE", cashbackValue: 4.0, userSharePercent: 60, trackingSpeed: "Tracks in 12 hrs", confirmationDays: 20, active: true, featured: false },
  { id: 21, name: "Domino's", slug: "dominos", logoUrl: "https://logo.clearbit.com/dominos.co.in", categorySlug: "food", description: "Hot pizza delivery with flat KaryaSetu cashback on every order.", affiliateBaseUrl: "https://www.dominos.co.in", cashbackType: "FLAT", cashbackValue: 50, userSharePercent: 65, trackingSpeed: "Tracks in 4 hrs", confirmationDays: 15, active: true, featured: false },
  { id: 22, name: "Goibibo", slug: "goibibo", logoUrl: "https://logo.clearbit.com/goibibo.com", categorySlug: "travel", description: "Flights, hotels, trains & cabs with flat travel rewards.", affiliateBaseUrl: "https://www.goibibo.com", cashbackType: "FLAT", cashbackValue: 220, userSharePercent: 60, trackingSpeed: "Tracks in 24 hrs", confirmationDays: 40, active: true, featured: false },
  { id: 23, name: "Cleartrip", slug: "cleartrip", logoUrl: "https://logo.clearbit.com/cleartrip.com", categorySlug: "travel", description: "Domestic & international flight and hotel bookings.", affiliateBaseUrl: "https://www.cleartrip.com", cashbackType: "FLAT", cashbackValue: 200, userSharePercent: 60, trackingSpeed: "Tracks in 24 hrs", confirmationDays: 40, active: true, featured: false },
  { id: 24, name: "redBus", slug: "redbus", logoUrl: "https://logo.clearbit.com/redbus.in", categorySlug: "travel", description: "Bus tickets across India with instant cashback.", affiliateBaseUrl: "https://www.redbus.in", cashbackType: "FLAT", cashbackValue: 45, userSharePercent: 65, trackingSpeed: "Tracks in 6 hrs", confirmationDays: 20, active: true, featured: false },
  { id: 25, name: "Mamaearth", slug: "mamaearth", logoUrl: "https://logo.clearbit.com/mamaearth.in", categorySlug: "beauty", description: "Natural skincare, haircare & baby care with high cashback.", affiliateBaseUrl: "https://mamaearth.in", cashbackType: "PERCENTAGE", cashbackValue: 10.0, userSharePercent: 65, trackingSpeed: "Tracks in 12 hrs", confirmationDays: 25, active: true, featured: false },
  { id: 26, name: "Tata 1mg", slug: "tata-1mg", logoUrl: "https://logo.clearbit.com/1mg.com", categorySlug: "health", description: "Medicines, lab tests & health supplements with verified cashback.", affiliateBaseUrl: "https://www.1mg.com", cashbackType: "PERCENTAGE", cashbackValue: 7.0, userSharePercent: 60, trackingSpeed: "Tracks in 12 hrs", confirmationDays: 25, active: true, featured: true },
  { id: 27, name: "PharmEasy", slug: "pharmeasy", logoUrl: "https://logo.clearbit.com/pharmeasy.in", categorySlug: "health", description: "Online pharmacy, diagnostics & healthcare essentials.", affiliateBaseUrl: "https://pharmeasy.in", cashbackType: "PERCENTAGE", cashbackValue: 6.5, userSharePercent: 60, trackingSpeed: "Tracks in 12 hrs", confirmationDays: 25, active: true, featured: false },
  { id: 28, name: "Lenskart", slug: "lenskart", logoUrl: "https://logo.clearbit.com/lenskart.com", categorySlug: "health", description: "Eyeglasses, sunglasses & contact lenses with extra cashback.", affiliateBaseUrl: "https://www.lenskart.com", cashbackType: "PERCENTAGE", cashbackValue: 8.0, userSharePercent: 60, trackingSpeed: "Tracks in 24 hrs", confirmationDays: 30, active: true, featured: false },
  { id: 29, name: "Pepperfry", slug: "pepperfry", logoUrl: "https://logo.clearbit.com/pepperfry.com", categorySlug: "home_living", description: "Furniture, home decor, mattresses & modular fittings.", affiliateBaseUrl: "https://www.pepperfry.com", cashbackType: "PERCENTAGE", cashbackValue: 5.5, userSharePercent: 60, trackingSpeed: "Tracks in 24 hrs", confirmationDays: 35, active: true, featured: false },
  { id: 30, name: "FirstCry", slug: "firstcry", logoUrl: "https://logo.clearbit.com/firstcry.com", categorySlug: "home_living", description: "Baby & kids fashion, toys, diapers & nursery essentials.", affiliateBaseUrl: "https://www.firstcry.com", cashbackType: "PERCENTAGE", cashbackValue: 6.0, userSharePercent: 60, trackingSpeed: "Tracks in 24 hrs", confirmationDays: 30, active: true, featured: false },
  { id: 31, name: "BookMyShow", slug: "bookmyshow", logoUrl: "https://logo.clearbit.com/bookmyshow.com", categorySlug: "others", description: "Movie tickets, live concerts & events with flat cashback.", affiliateBaseUrl: "https://in.bookmyshow.com", cashbackType: "FLAT", cashbackValue: 30, userSharePercent: 65, trackingSpeed: "Tracks in 6 hrs", confirmationDays: 15, active: true, featured: false },
  { id: 32, name: "Udemy", slug: "udemy", logoUrl: "https://logo.clearbit.com/udemy.com", categorySlug: "others", description: "Skill courses, tech & career certifications with high cashback.", affiliateBaseUrl: "https://www.udemy.com", cashbackType: "PERCENTAGE", cashbackValue: 12.0, userSharePercent: 60, trackingSpeed: "Tracks in 12 hrs", confirmationDays: 30, active: true, featured: false },
  { id: 33, name: "Rapido", slug: "rapido", logoUrl: "https://logo.clearbit.com/rapido.bike", categorySlug: "rides", description: "Bike taxi, auto & cab rides with instant KaryaSetu cashback & ride vouchers.", affiliateBaseUrl: "https://www.rapido.bike", cashbackType: "FLAT", cashbackValue: 25, userSharePercent: 70, trackingSpeed: "Tracks in 2 hrs", confirmationDays: 7, active: true, featured: true },
  { id: 34, name: "Uber India", slug: "uber", logoUrl: "https://logo.clearbit.com/uber.com", categorySlug: "rides", description: "Uber Go, Premier, Auto & Moto rides with cashback on ride vouchers & trips.", affiliateBaseUrl: "https://www.uber.com/in/en/", cashbackType: "PERCENTAGE", cashbackValue: 6.0, userSharePercent: 65, trackingSpeed: "Tracks in 4 hrs", confirmationDays: 10, active: true, featured: true },
  { id: 35, name: "Ola Cabs", slug: "ola", logoUrl: "https://logo.clearbit.com/olacabs.com", categorySlug: "rides", description: "Ola Mini, Prime, Auto & Outstation cabs with flat cashback rewards.", affiliateBaseUrl: "https://www.olacabs.com", cashbackType: "FLAT", cashbackValue: 30, userSharePercent: 65, trackingSpeed: "Tracks in 4 hrs", confirmationDays: 10, active: true, featured: false },
  { id: 36, name: "Namma Yatri", slug: "namma-yatri", logoUrl: "https://logo.clearbit.com/nammayatri.in", categorySlug: "rides", description: "Zero-commission auto & cab rides with extra KaryaSetu loyalty cashback.", affiliateBaseUrl: "https://nammayatri.in", cashbackType: "FLAT", cashbackValue: 20, userSharePercent: 75, trackingSpeed: "Tracks in 2 hrs", confirmationDays: 7, active: true, featured: false },
];

let MOCK_OFFERS: CashbackOffer[] = [
  {
    id: 1,
    brandId: 1,
    brandName: "Amazon India",
    title: "Up to 40% Off Power Tools & Home Hardware",
    couponCode: "AMZTOOLS10",
    offerUrl: "https://www.amazon.in/deals",
    termsAndConditions: "Valid on select home improvement orders above ₹999",
    active: true,
  },
  {
    id: 2,
    brandId: 2,
    brandName: "Flipkart",
    title: "Extra ₹500 Off on Smart Appliances",
    couponCode: "FKSMART500",
    offerUrl: "https://www.flipkart.com/offers-store",
    termsAndConditions: "Applicable on prepaid orders",
    active: true,
  },
  {
    id: 3,
    brandId: 3,
    brandName: "Myntra",
    title: "Flat 15% Extra on First Lifestyle Order",
    couponCode: "MYNTRA15",
    offerUrl: "https://www.myntra.com",
    termsAndConditions: "Min cart ₹1499",
    active: true,
  },
  {
    id: 4,
    brandId: 5,
    brandName: "Swiggy",
    title: "Flat ₹45 Cashback on Instamart Orders",
    couponCode: "INSTA45",
    offerUrl: "https://www.swiggy.com/instamart",
    termsAndConditions: "Valid once per user per week",
    active: true,
  },
];

let MOCK_CASHBACK_HISTORY: CashbackTransaction[] = [
  {
    id: 1,
    clickUuid: "demo-click-amz-101",
    userId: 2,
    userEmail: "customer@karyasetu.co",
    brandName: "Amazon India",
    brandLogoUrl: "https://logo.clearbit.com/amazon.in",
    merchantOrderId: "AMZ-408-9921044",
    orderAmount: 3499,
    totalCommission: 250,
    userCashbackAmount: 150,
    status: "PENDING",
    expectedConfirmDate: new Date(Date.now() + 27 * 86400000).toISOString().slice(0, 10),
    remarks: "Awaiting return window completion",
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    id: 2,
    clickUuid: "demo-click-myn-102",
    userId: 2,
    userEmail: "customer@karyasetu.co",
    brandName: "Myntra",
    brandLogoUrl: "https://logo.clearbit.com/myntra.com",
    merchantOrderId: "MYN-882104",
    orderAmount: 2200,
    totalCommission: 200,
    userCashbackAmount: 130,
    status: "CONFIRMED",
    expectedConfirmDate: new Date(Date.now() - 86400000).toISOString().slice(0, 10),
    remarks: "Verified and credited to wallet",
    createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
  },
];

export async function getCashbackBrands(categorySlug?: string): Promise<PartnerBrand[]> {
  try {
    const query = categorySlug && categorySlug !== "all" ? `?category=${encodeURIComponent(categorySlug)}` : "";
    return await apiRequest<PartnerBrand[]>(`/cashback/brands${query}`);
  } catch {
    if (!categorySlug || categorySlug === "all") return MOCK_BRANDS.filter((b) => b.active);
    return MOCK_BRANDS.filter((b) => b.active && b.categorySlug.toLowerCase() === categorySlug.toLowerCase());
  }
}

export async function getCashbackBrandBySlug(slug: string): Promise<PartnerBrand> {
  try {
    return await apiRequest<PartnerBrand>(`/cashback/brands/${encodeURIComponent(slug)}`);
  } catch {
    const found = MOCK_BRANDS.find((b) => b.slug === slug);
    if (!found) throw new ApiError(404, "Brand not found");
    return found;
  }
}

export async function getCashbackOffersForBrand(brandSlug: string): Promise<CashbackOffer[]> {
  try {
    return await apiRequest<CashbackOffer[]>(`/cashback/brands/${encodeURIComponent(brandSlug)}/offers`);
  } catch {
    const brand = MOCK_BRANDS.find((b) => b.slug === brandSlug);
    if (!brand) return [];
    return MOCK_OFFERS.filter((o) => o.brandId === brand.id && o.active);
  }
}

export async function trackCashbackClick(
  brandId: number,
  offerId?: number
): Promise<{ redirectUrl: string; clickUuid: string }> {
  try {
    return await apiRequest<{ redirectUrl: string; clickUuid: string }>("/cashback/click", {
      method: "POST",
      body: { brandId, offerId, source: "web" },
      auth: true,
    });
  } catch {
    const brand = MOCK_BRANDS.find((b) => b.id === brandId);
    const offer = offerId ? MOCK_OFFERS.find((o) => o.id === offerId) : undefined;
    const clickUuid = `demo-${Date.now()}`;
    const base = offer?.offerUrl || brand?.affiliateBaseUrl || "https://www.amazon.in";
    const sep = base.includes("?") ? "&" : "?";
    return { redirectUrl: `${base}${sep}ref=${clickUuid}`, clickUuid };
  }
}

export type CashbackPayout = {
  id: number;
  amount: number;
  status: string;
  upiId: string;
  utrNumber?: string;
  createdAt?: string;
};

export type CashbackWallet = {
  balance: number;
  pendingBalance: number;
  totalEarned: number;
  totalWithdrawn: number;
  upiId?: string;
  payouts: CashbackPayout[];
};

let MOCK_CASHBACK_WALLET: CashbackWallet = {
  balance: 130,
  pendingBalance: 150,
  totalEarned: 130,
  totalWithdrawn: 0,
  upiId: "sandeep.verma@okaxis",
  payouts: [],
};

export async function getCashbackWallet(): Promise<CashbackWallet> {
  try {
    return await apiRequest<CashbackWallet>("/cashback/wallet", { auth: true });
  } catch {
    return MOCK_CASHBACK_WALLET;
  }
}

export async function withdrawCashbackToUpi(amount: number, upiId: string): Promise<CashbackPayout> {
  try {
    return await apiRequest<CashbackPayout>("/cashback/wallet/withdraw", {
      method: "POST",
      body: { amount, upiId },
      auth: true,
    });
  } catch {
    if (amount <= 0 || amount > MOCK_CASHBACK_WALLET.balance) {
      throw new ApiError(400, "Insufficient confirmed cashback balance");
    }
    const payout: CashbackPayout = {
      id: Date.now(),
      amount,
      status: "PENDING",
      upiId,
      createdAt: new Date().toISOString(),
    };
    MOCK_CASHBACK_WALLET = {
      ...MOCK_CASHBACK_WALLET,
      balance: MOCK_CASHBACK_WALLET.balance - amount,
      totalWithdrawn: MOCK_CASHBACK_WALLET.totalWithdrawn + amount,
      upiId,
      payouts: [payout, ...MOCK_CASHBACK_WALLET.payouts],
    };
    return payout;
  }
}

export async function getMyCashbackHistory(): Promise<CashbackTransaction[]> {
  try {
    return await apiRequest<CashbackTransaction[]>("/cashback/my-history", { auth: true });
  } catch {
    return MOCK_CASHBACK_HISTORY;
  }
}

export async function getAdminCashbackBrands(): Promise<PartnerBrand[]> {
  try {
    return await apiRequest<PartnerBrand[]>("/admin/cashback/brands", { auth: true });
  } catch {
    return MOCK_BRANDS;
  }
}

export async function getAdminCashbackOffers(): Promise<CashbackOffer[]> {
  try {
    return await apiRequest<CashbackOffer[]>("/admin/cashback/offers", { auth: true });
  } catch {
    return MOCK_OFFERS;
  }
}

export async function recordCashbackWebhook(payload: {
  clickUuid: string;
  merchantOrderId: string;
  orderAmount: number;
  totalCommission: number;
}): Promise<CashbackTransaction> {
  try {
    return await apiRequest<CashbackTransaction>("/admin/cashback/transactions/webhook", {
      method: "POST",
      body: payload,
      auth: true,
    });
  } catch {
    const created: CashbackTransaction = {
      id: Date.now(),
      clickUuid: payload.clickUuid,
      userId: 2,
      userEmail: "customer@karyasetu.co",
      brandName: "Partner Store",
      merchantOrderId: payload.merchantOrderId,
      orderAmount: payload.orderAmount,
      totalCommission: payload.totalCommission,
      userCashbackAmount: Math.round(payload.totalCommission * 0.6),
      status: "PENDING",
      remarks: "Tracked via affiliate network",
      createdAt: new Date().toISOString(),
    };
    MOCK_CASHBACK_HISTORY = [created, ...MOCK_CASHBACK_HISTORY];
    return created;
  }
}

export async function getAdminCashbackTransactions(): Promise<CashbackTransaction[]> {
  try {
    return await apiRequest<CashbackTransaction[]>("/admin/cashback/transactions", { auth: true });
  } catch {
    return MOCK_CASHBACK_HISTORY;
  }
}

export async function confirmCashbackTransaction(id: number, remarks?: string): Promise<CashbackTransaction> {
  try {
    return await apiRequest<CashbackTransaction>(`/admin/cashback/transactions/${id}/confirm`, {
      method: "PUT",
      body: { remarks },
      auth: true,
    });
  } catch {
    let updated: CashbackTransaction = MOCK_CASHBACK_HISTORY[0]!;
    MOCK_CASHBACK_HISTORY = MOCK_CASHBACK_HISTORY.map((tx) => {
      if (tx.id === id) {
        updated = { ...tx, status: "CONFIRMED", remarks: remarks || "Confirmed by Admin" };
        return updated;
      }
      return tx;
    });
    return updated;
  }
}

export async function rejectCashbackTransaction(id: number, remarks?: string): Promise<CashbackTransaction> {
  try {
    return await apiRequest<CashbackTransaction>(`/admin/cashback/transactions/${id}/reject`, {
      method: "PUT",
      body: { remarks },
      auth: true,
    });
  } catch {
    let updated: CashbackTransaction = MOCK_CASHBACK_HISTORY[0]!;
    MOCK_CASHBACK_HISTORY = MOCK_CASHBACK_HISTORY.map((tx) => {
      if (tx.id === id) {
        updated = { ...tx, status: "REJECTED", remarks: remarks || "Rejected by Admin" };
        return updated;
      }
      return tx;
    });
    return updated;
  }
}

export async function createPartnerBrand(brand: Partial<PartnerBrand>): Promise<PartnerBrand> {
  try {
    return await apiRequest<PartnerBrand>("/admin/cashback/brands", {
      method: "POST",
      body: brand,
      auth: true,
    });
  } catch {
    const created: PartnerBrand = {
      id: Date.now(),
      name: brand.name || "New Brand",
      slug: brand.slug || (brand.name || "brand").toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      ...(brand.logoUrl ? { logoUrl: brand.logoUrl } : {}),
      categorySlug: brand.categorySlug || "others",
      ...(brand.description ? { description: brand.description } : {}),
      affiliateBaseUrl: brand.affiliateBaseUrl || "https://example.com",
      cashbackType: brand.cashbackType || "PERCENTAGE",
      cashbackValue: Number(brand.cashbackValue || 5),
      userSharePercent: Number(brand.userSharePercent || 60),
      trackingSpeed: brand.trackingSpeed || "Tracks in 24 hrs",
      confirmationDays: Number(brand.confirmationDays || 30),
      active: brand.active ?? true,
      featured: brand.featured ?? false,
    };
    MOCK_BRANDS = [created, ...MOCK_BRANDS];
    return created;
  }
}

export async function createCashbackOffer(offer: Partial<CashbackOffer>): Promise<CashbackOffer> {
  try {
    return await apiRequest<CashbackOffer>("/admin/cashback/offers", {
      method: "POST",
      body: offer,
      auth: true,
    });
  } catch {
    const brand = MOCK_BRANDS.find((b) => b.id === offer.brandId);
    const created: CashbackOffer = {
      id: Date.now(),
      brandId: Number(offer.brandId || 1),
      brandName: brand?.name || "Partner Brand",
      title: offer.title || "Special Offer",
      ...(offer.couponCode ? { couponCode: offer.couponCode } : {}),
      ...(offer.offerUrl ? { offerUrl: offer.offerUrl } : {}),
      ...(offer.termsAndConditions ? { termsAndConditions: offer.termsAndConditions } : {}),
      ...(offer.expiryDate ? { expiryDate: offer.expiryDate } : {}),
      active: offer.active ?? true,
    };
    MOCK_OFFERS = [created, ...MOCK_OFFERS];
    return created;
  }
}
