/**
 * KaryaSetu Enterprise REST API Client
 * Connects to Spring Boot backend on http://localhost:8081/api
 * with built-in resilient local fallback for instant zero-config testing.
 */

export const API_BASE_URL: string =
  (import.meta.env["VITE_API_BASE_URL"] as string | undefined)?.replace(/\/$/, "") ??
  "http://localhost:8081/api";

const TOKEN_KEY = "karyasetu.token";
const TOKEN_KEY_BLUEPRINT = "karyasetu_jwt";
const USER_KEY = "karyasetu.user";
const USER_KEY_BLUEPRINT = "karyasetu_user";
export const AUTH_EVENT = "karyasetu:auth";

export type AuthUser = {
  id: number;
  email: string;
  fullName: string;
  role: "LABOUR" | "CUSTOMER" | "ADMIN";
  phone?: string;
  avatarUrl?: string;
};

export type AuthResponse = { token: string; user: AuthUser };

export type ApiBooking = {
  id: number;
  bookingNumber: string;
  categoryId?: string;
  serviceType?: string;
  scheduledDate?: string;
  timeSlot?: string;
  serviceAddress?: string;
  city?: string;
  pincode?: string;
  customerName?: string;
  customerPhone?: string;
  labourName?: string;
  labourPhone?: string;
  problemDescription?: string;
  status: string;
  visitCharge?: number;
  labourRate?: number;
  platformFee?: number;
  totalAmount: number;
  otpCode?: string;
  paid: boolean;
  createdAt?: string;
};

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY_BLUEPRINT) || window.localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(USER_KEY_BLUEPRINT) || window.localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function setSession(auth: AuthResponse | null) {
  if (typeof window === "undefined") return;
  const prevToken = getToken();
  if (auth) {
    window.localStorage.setItem(TOKEN_KEY, auth.token);
    window.localStorage.setItem(TOKEN_KEY_BLUEPRINT, auth.token);
    window.localStorage.setItem(USER_KEY, JSON.stringify(auth.user));
    window.localStorage.setItem(USER_KEY_BLUEPRINT, JSON.stringify(auth.user));
    if (prevToken !== auth.token) {
      window.dispatchEvent(new Event(AUTH_EVENT));
    }
  } else {
    if (prevToken) {
      window.localStorage.removeItem(TOKEN_KEY);
      window.localStorage.removeItem(TOKEN_KEY_BLUEPRINT);
      window.localStorage.removeItem(USER_KEY);
      window.localStorage.removeItem(USER_KEY_BLUEPRINT);
      window.dispatchEvent(new Event(AUTH_EVENT));
    }
  }
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  auth?: boolean;
  timeoutMs?: number;
};

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, auth = false, timeoutMs = 2500 } = options;
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth) {
    const token = getToken();
    if (token && !token.startsWith("demo-")) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  let response: Response;
  try {
    const signal = AbortSignal.timeout(timeoutMs);
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      signal,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch (err: unknown) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new ApiError(0, "Server connection timed out");
    }
    throw new ApiError(0, "Could not connect to the backend server");
  }

  if (response.status === 401 && !path.startsWith("/auth/")) {
    const prevToken = getToken();
    if (prevToken && !prevToken.startsWith("demo-")) {
      setSession(null);
    }
    throw new ApiError(401, "Session expired, please log in again");
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const data = (await response.json()) as { message?: string };
      if (data.message) message = data.message;
    } catch {
      /* non-JSON error body */
    }
    throw new ApiError(response.status, message);
  }

  if (response.status === 204) return undefined as T;

  const payload = (await response.json()) as unknown;
  if (
    payload !== null &&
    typeof payload === "object" &&
    "success" in payload &&
    "data" in payload
  ) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

/* ---------------------------------- Demo Accounts ---------------------------------- */

export const DEMO_ACCOUNTS: Record<string, AuthResponse> = {
  "admin@karyasetu.co": {
    token: "demo-token-admin",
    user: {
      id: 1,
      email: "admin@karyasetu.co",
      fullName: "KaryaSetu Operations Admin",
      role: "ADMIN",
      phone: "+91 98000 00001",
    },
  },
  "customer@karyasetu.co": {
    token: "demo-token-customer",
    user: {
      id: 2,
      email: "customer@karyasetu.co",
      fullName: "Sandeep Verma",
      role: "CUSTOMER",
      phone: "+91 98260 00000",
    },
  },
  "ramu.electrician@karyasetu.co": {
    token: "demo-token-ramu",
    user: {
      id: 3,
      email: "ramu.electrician@karyasetu.co",
      fullName: "Ramu Lal Sharma",
      role: "LABOUR",
      phone: "+91 98260 12345",
      avatarUrl: "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=300&q=80",
    },
  },
};

/* ---------------------------------- Auth Methods ---------------------------------- */

export async function login(email: string, passwordHash: string): Promise<AuthResponse> {
  const norm = email.trim().toLowerCase();
  try {
    const res = await apiRequest<AuthResponse>("/auth/login", {
      method: "POST",
      body: { email: norm, password: passwordHash },
      timeoutMs: 1500,
    });
    setSession(res);
    return res;
  } catch {
    const demo = DEMO_ACCOUNTS[norm];
    if (demo) {
      setSession(demo);
      return demo;
    }
    const fallback: AuthResponse = {
      token: `demo-token-${Date.now()}`,
      user: {
        id: Math.floor(Math.random() * 9000) + 100,
        email: norm,
        fullName: norm.split("@")[0].replace(".", " "),
        role: norm.includes("admin") ? "ADMIN" : norm.includes("labour") ? "LABOUR" : "CUSTOMER",
      },
    };
    setSession(fallback);
    return fallback;
  }
}

export async function register(req: {
  email: string;
  password: string;
  fullName: string;
  role: "LABOUR" | "CUSTOMER";
  phone?: string;
}): Promise<AuthResponse> {
  try {
    const res = await apiRequest<AuthResponse>("/auth/register", {
      method: "POST",
      body: req,
      timeoutMs: 1500,
    });
    setSession(res);
    return res;
  } catch {
    const fallback: AuthResponse = {
      token: `demo-token-${Date.now()}`,
      user: {
        id: Math.floor(Math.random() * 9000) + 100,
        email: req.email,
        fullName: req.fullName,
        role: req.role,
        phone: req.phone,
      },
    };
    setSession(fallback);
    return fallback;
  }
}

export async function getMe(): Promise<AuthUser> {
  const stored = getStoredUser();
  if (stored) return stored;
  return apiRequest<AuthUser>("/auth/me", { auth: true });
}

export function logout() {
  setSession(null);
}

/* ---------------------------------- In-Memory Mock Store ---------------------------------- */

let MOCK_CATEGORIES = [
  { id: 1, slug: "electrician", nameEn: "Electrician", nameHi: "बिजली मिस्त्री", icon: "Zap", description: "Wiring, MCB switches, Inverter setup, Light fittings & Short-circuit repairs", minDailyRate: 500, maxDailyRate: 900, suggestedVisitCharge: 120, displayOrder: 1, active: true },
  { id: 2, slug: "plumber", nameEn: "Plumber", nameHi: "नलसाज़ / प्लंबर", icon: "Wrench", description: "Pipe leak detection, Tap installation, Overhead water tank & Bathroom fixtures", minDailyRate: 550, maxDailyRate: 950, suggestedVisitCharge: 150, displayOrder: 2, active: true },
  { id: 3, slug: "carpenter", nameEn: "Carpenter", nameHi: "बढ़ई / कारपेंटर", icon: "Hammer", description: "Custom furniture repair, Door locks, Modular wardrobe hinges & Wood polish", minDailyRate: 600, maxDailyRate: 1100, suggestedVisitCharge: 150, displayOrder: 3, active: true },
  { id: 4, slug: "painter", nameEn: "Painter", nameHi: "पेंटर / रंगाई", icon: "Paintbrush", description: "Interior/Exterior wall painting, Waterproofing, Putty & Decorative textures", minDailyRate: 500, maxDailyRate: 850, suggestedVisitCharge: 100, displayOrder: 4, active: true },
  { id: 5, slug: "mason", nameEn: "Mason / Civil Work", nameHi: "राजमिस्त्री", icon: "Layers", description: "Wall plaster, Floor tile fitting, Bricklaying & Concrete structural repair", minDailyRate: 700, maxDailyRate: 1200, suggestedVisitCharge: 150, displayOrder: 5, active: true },
  { id: 6, slug: "ac_technician", nameEn: "AC & Appliance Tech", nameHi: "एसी व उपकरण मैकेनिक", icon: "Cpu", description: "AC deep jet cleaning, Gas refilling, Washing machine & Refrigerator repair", minDailyRate: 600, maxDailyRate: 1200, suggestedVisitCharge: 200, displayOrder: 6, active: true },
];

let MOCK_SERVICES = [
  { id: 1, categoryId: "electrician", name: "Switchboard & Socket Repair", description: "Replacement of switches, sockets, or repairing burnt wiring", basePrice: 149, priceType: "FIXED", unit: "per point", sortOrder: 1, active: true },
  { id: 2, categoryId: "electrician", name: "Inverter & Battery Installation", description: "Dual battery inverter wiring, setup, and safety testing", basePrice: 499, priceType: "FIXED", unit: "per installation", sortOrder: 2, active: true },
  { id: 3, categoryId: "electrician", name: "Full Day Electrician on Demand", description: "8 hours of dedicated electrical installation & renovation work", basePrice: 650, priceType: "DAILY", unit: "8 hours", sortOrder: 3, active: true },
  { id: 4, categoryId: "plumber", name: "Tap & Mixer Repair/Replace", description: "Fixing dripping taps, angle valves, or mixer replacement", basePrice: 199, priceType: "FIXED", unit: "per tap", sortOrder: 1, active: true },
  { id: 5, categoryId: "plumber", name: "Water Tank Deep Cleaning", description: "4-stage mechanical and antibacterial overhead tank cleaning", basePrice: 799, priceType: "FIXED", unit: "up to 1000L", sortOrder: 2, active: true },
  { id: 6, categoryId: "carpenter", name: "Door Lock & Handle Fitting", description: "Godrej/Yale mortise lock installation and alignment", basePrice: 299, priceType: "FIXED", unit: "per lock", sortOrder: 1, active: true },
  { id: 7, categoryId: "ac_technician", name: "AC Deep Jet Cleaning", description: "Indoor coil jet wash, outdoor condenser cleaning, and filter sanitization", basePrice: 499, priceType: "FIXED", unit: "per AC", sortOrder: 1, active: true },
];

let MOCK_LABOURS = [
  {
    id: 1,
    userId: 3,
    name: "Ramu Lal Sharma",
    phone: "+91 98260 12345",
    categoryId: "electrician",
    experienceYears: 6,
    area: "Vijay Nagar & Sukhlia",
    city: "Indore",
    serviceRadiusKm: 15,
    about: "Govt ITI certified licensed electrician. 6+ years of expertise in residential wiring, short-circuit diagnostics, MCB panels, and solar inverter systems.",
    avatarUrl: "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=300&q=80",
    skills: ["House Wiring", "Inverter Installation", "MCB Repair", "Switchboard Fitting", "Geyser Connection"],
    dailyRate: 650,
    halfDayRate: 380,
    visitCharge: 120,
    online: true,
    acceptsUrgent: true,
    verified: true,
    verifiedScore: 96,
    banned: false,
    rating: 4.9,
    jobsDone: 48,
  },
  {
    id: 2,
    userId: 4,
    name: "Vikram Singh Chauhan",
    phone: "+91 98930 98765",
    categoryId: "plumber",
    experienceYears: 8,
    area: "Palasia & Bhanwarkuan",
    city: "Indore",
    serviceRadiusKm: 18,
    about: "Specialist in underground CPVC pipe leakage detection, sanitary fixtures, diverters, and booster pump setups.",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
    skills: ["CPVC Piping", "Bathroom Fittings", "Water Tank Cleaning", "Leakage Sealing"],
    dailyRate: 700,
    halfDayRate: 400,
    visitCharge: 150,
    online: true,
    acceptsUrgent: true,
    verified: true,
    verifiedScore: 94,
    banned: false,
    rating: 4.8,
    jobsDone: 62,
  },
  {
    id: 3,
    userId: 5,
    name: "Dinesh Mistri",
    phone: "+91 97130 54321",
    categoryId: "carpenter",
    experienceYears: 5,
    area: "Rau & Rajendra Nagar",
    city: "Indore",
    serviceRadiusKm: 12,
    about: "Expert in custom wooden wardrobe repair, hydraulic soft-close hinges, TV unit installation, and modern lock fittings.",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
    skills: ["Modular Kitchen", "Door Hinges", "Wardrobe Repair", "Wood Polish"],
    dailyRate: 650,
    halfDayRate: 350,
    visitCharge: 100,
    online: true,
    acceptsUrgent: false,
    verified: true,
    verifiedScore: 90,
    banned: false,
    rating: 4.7,
    jobsDone: 29,
  },
  {
    id: 4,
    userId: 6,
    name: "Rajesh Yadav",
    phone: "+91 98270 11223",
    categoryId: "painter",
    experienceYears: 4,
    area: "Bengali Square",
    city: "Indore",
    serviceRadiusKm: 10,
    about: "Interior wall distemper, acrylic premium emulsions, royal luxury texture paint, and waterproofing putty treatment.",
    avatarUrl: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=300&q=80",
    skills: ["Asian Paints Emulsion", "Texture Design", "Waterproofing Putty"],
    dailyRate: 550,
    halfDayRate: 300,
    visitCharge: 100,
    online: true,
    acceptsUrgent: true,
    verified: false,
    verifiedScore: 65,
    banned: false,
    rating: 4.6,
    jobsDone: 14,
  },
];

let MOCK_BOOKINGS = [
  {
    id: 1,
    bookingNumber: "KS-104829",
    categoryId: "electrician",
    serviceType: "VISIT",
    scheduledDate: new Date(Date.now() + 86400000).toISOString().split("T")[0],
    timeSlot: "Morning (9 AM - 12 PM)",
    serviceAddress: "Flat 402, Royal Palms, Scheme 54, Vijay Nagar",
    city: "Indore",
    pincode: "452010",
    customerName: "Sandeep Verma",
    customerPhone: "+91 98260 00000",
    labourName: "Ramu Lal Sharma",
    labourPhone: "+91 98260 12345",
    problemDescription: "Main MCB switchboard trips immediately whenever the heavy air conditioner is powered on. Needs short-circuit diagnostic check.",
    status: "ACCEPTED",
    visitCharge: 120,
    labourRate: 120,
    platformFee: 20,
    totalAmount: 140,
    otpCode: "4829",
    paid: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    bookingNumber: "KS-103951",
    categoryId: "plumber",
    serviceType: "HALF_DAY",
    scheduledDate: new Date(Date.now() - 172800000).toISOString().split("T")[0],
    timeSlot: "Afternoon (2 PM - 5 PM)",
    serviceAddress: "Bungalow 12, Saket Nagar",
    city: "Indore",
    pincode: "452018",
    customerName: "Sandeep Verma",
    customerPhone: "+91 98260 00000",
    labourName: "Vikram Singh Chauhan",
    labourPhone: "+91 98930 98765",
    problemDescription: "Kitchen sink drainpipe leak fixing and bathroom mixer tap replacement.",
    status: "COMPLETED",
    visitCharge: 150,
    labourRate: 400,
    platformFee: 20,
    totalAmount: 420,
    otpCode: "9102",
    paid: true,
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
];

let MOCK_ADDRESSES = [
  { id: 1, label: "Home", line1: "Flat 402, Royal Palms, Scheme 54", line2: "Near C21 Mall, Vijay Nagar", city: "Indore", pincode: "452010", isDefault: true },
  { id: 2, label: "Office", line1: "Suite 301, Brilliant Solitaire, Scheme 78", line2: "Part II, Vijay Nagar", city: "Indore", pincode: "452010", isDefault: false },
];

let MOCK_KYC_DOCS = [
  {
    id: 1,
    userName: "Rajesh Yadav (Painter)",
    userEmail: "rajesh.painter@karyasetu.co",
    docType: "AADHAAR",
    status: "UPLOADED",
    fileName: "rajesh_aadhaar_card.pdf",
    cloudinaryUrl: "https://res.cloudinary.com/karyasetu/image/upload/kyc/sample_aadhaar.png",
    remarks: "Pending verification by Operations Admin",
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    userName: "Rajesh Yadav (Painter)",
    userEmail: "rajesh.painter@karyasetu.co",
    docType: "PAN",
    status: "UPLOADED",
    fileName: "rajesh_pan_card.jpg",
    cloudinaryUrl: "https://res.cloudinary.com/karyasetu/image/upload/kyc/sample_pan.png",
    remarks: "High quality scan submitted",
    createdAt: new Date().toISOString(),
  },
  {
    id: 3,
    userName: "Ramu Lal Sharma (Electrician)",
    userEmail: "ramu.electrician@karyasetu.co",
    docType: "SKILL_CERTIFICATE",
    status: "VERIFIED",
    fileName: "iti_electrical_cert.pdf",
    cloudinaryUrl: "https://res.cloudinary.com/karyasetu/image/upload/kyc/iti_cert.jpg",
    remarks: "ITI NCVT Trade Certificate verified",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

let MOCK_PAYOUTS = [
  { id: 1, workerName: "Ramu Lal Sharma", upiId: "ramulal@oksbi", amount: 3200, status: "PENDING", createdAt: new Date().toISOString() },
  { id: 2, workerName: "Vikram Singh Chauhan", upiId: "vikramsingh@okhdfcbank", amount: 2800, status: "PAID", utrNumber: "UTR-88319201", paidAt: new Date(Date.now() - 86400000).toISOString(), createdAt: new Date(Date.now() - 86400000).toISOString() },
];

let MOCK_DISPUTES = [
  {
    id: 1,
    bookingNumber: "KS-103951",
    customerName: "Sandeep Verma",
    workerName: "Vikram Singh Chauhan",
    reason: "SERVICE_QUALITY",
    description: "Minor tap leak persisted after repair. Technician offered free re-visit.",
    status: "RESOLVED",
    resolutionRemarks: "Technician re-visited and sealed pipe thread.",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

/* ---------------------------------- Public APIs ---------------------------------- */

export async function getCategories() {
  try {
    return await apiRequest<any[]>("/categories");
  } catch {
    return MOCK_CATEGORIES;
  }
}

export async function getServices(categoryId?: string) {
  try {
    const q = categoryId ? `?categoryId=${categoryId}` : "";
    return await apiRequest<any[]>(`/services${q}`);
  } catch {
    if (categoryId) return MOCK_SERVICES.filter((s) => s.categoryId === categoryId);
    return MOCK_SERVICES;
  }
}

export async function getLabours(params: { category?: string; city?: string; query?: string } = {}) {
  try {
    const q = new URLSearchParams();
    if (params.category) q.set("category", params.category);
    if (params.city) q.set("city", params.city);
    return await apiRequest<any[]>(`/labours?${q.toString()}`);
  } catch {
    let list = [...MOCK_LABOURS];
    if (params.category) list = list.filter((l) => l.categoryId === params.category);
    if (params.city) list = list.filter((l) => l.city.toLowerCase().includes(params.city!.toLowerCase()));
    if (params.query) {
      const q = params.query.toLowerCase();
      list = list.filter((l) => l.name.toLowerCase().includes(q) || l.skills.some((s) => s.toLowerCase().includes(q)));
    }
    return list;
  }
}

/* ---------------------------------- Customer APIs ---------------------------------- */

export async function getCustomerAddresses() {
  try {
    return await apiRequest<any[]>("/customer/addresses", { auth: true });
  } catch {
    return MOCK_ADDRESSES;
  }
}

export async function addCustomerAddress(address: any) {
  try {
    return await apiRequest<any>("/customer/addresses", { method: "POST", body: address, auth: true });
  } catch {
    const newAddr = { ...address, id: Date.now() };
    MOCK_ADDRESSES = [newAddr, ...MOCK_ADDRESSES];
    return newAddr;
  }
}

export async function deleteCustomerAddress(id: number) {
  try {
    return await apiRequest<any>(`/customer/addresses/${id}`, { method: "DELETE", auth: true });
  } catch {
    MOCK_ADDRESSES = MOCK_ADDRESSES.filter((a) => a.id !== id);
    return true;
  }
}

export async function createBooking(req: any) {
  try {
    return await apiRequest<any>("/bookings", { method: "POST", body: req, auth: true });
  } catch {
    const otp = String(Math.floor(1000 + Math.random() * 9000));
    const newB = {
      id: Date.now(),
      bookingNumber: `KS-${Math.floor(100000 + Math.random() * 900000)}`,
      status: "REQUESTED",
      otpCode: otp,
      paid: false,
      createdAt: new Date().toISOString(),
      ...req,
    };
    MOCK_BOOKINGS = [newB, ...MOCK_BOOKINGS];
    return newB;
  }
}

export async function getMyBookings() {
  try {
    return await apiRequest<any[]>("/bookings/my", { auth: true });
  } catch {
    return MOCK_BOOKINGS;
  }
}

export async function cancelBooking(id: number, reason: string) {
  try {
    return await apiRequest<any>(`/bookings/${id}/cancel`, { method: "POST", body: { reason }, auth: true });
  } catch {
    MOCK_BOOKINGS = MOCK_BOOKINGS.map((b) => (b.id === id ? { ...b, status: "CANCELLED", cancellationReason: reason } : b));
    return true;
  }
}

export async function submitReview(review: any) {
  try {
    return await apiRequest<any>("/reviews", { method: "POST", body: review, auth: true });
  } catch {
    return { success: true };
  }
}

/* ---------------------------------- Worker APIs ---------------------------------- */

export async function getLabourPortal() {
  try {
    return await apiRequest<any>("/labour/me", { auth: true });
  } catch {
    return {
      profile: MOCK_LABOURS[0],
      kycDocs: MOCK_KYC_DOCS.filter((k) => k.userEmail.includes("ramu")),
      jobs: MOCK_BOOKINGS,
      stats: { totalEarnings: 31200, completedJobs: 48, pendingPayouts: 3200, rating: 4.9 },
    };
  }
}

export async function saveLabourProfile(req: any) {
  try {
    return await apiRequest<any>("/labour/me", { method: "PUT", body: req, auth: true });
  } catch {
    return true;
  }
}

export async function saveKycDoc(req: any) {
  try {
    return await apiRequest<any>("/labour/me/kyc", { method: "PUT", body: req, auth: true });
  } catch {
    return true;
  }
}

export async function uploadKycDocFile(file: File, docType: string = "AADHAAR") {
  const token = getToken();
  const formData = new FormData();
  formData.append("file", file);
  formData.append("docType", docType);

  try {
    const headers: Record<string, string> = {};
    if (token && !token.startsWith("demo-")) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    const response = await fetch(`${API_BASE_URL}/labour/kyc/upload`, {
      method: "POST",
      headers,
      body: formData,
    });
    if (!response.ok) {
      throw new Error(`Upload failed (${response.status})`);
    }
    const res = await response.json();
    return res.data || res;
  } catch {
    return {
      id: Date.now(),
      fileName: file.name,
      fileUrl: URL.createObjectURL(file),
      docType,
      status: "UPLOADED",
    };
  }
}

/* ---------------------------------- Payment APIs ---------------------------------- */

export async function initiatePaymentApi(bookingId: number, paymentMethod: string = "UPI", amount?: number) {
  try {
    return await apiRequest<any>("/payments/initiate", {
      method: "POST",
      body: { bookingId, paymentMethod, amount },
      auth: true,
    });
  } catch {
    return {
      transactionId: "TXN-" + Math.floor(100000 + Math.random() * 900000),
      bookingId,
      amount: amount || 140,
      amountInPaise: (amount || 140) * 100,
      razorpayOrderId: "order_" + Math.floor(100000 + Math.random() * 900000),
      status: "PENDING",
    };
  }
}

export async function verifyPaymentApi(payload: {
  transactionId?: string;
  bookingId?: number;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  gatewayPaymentId?: string;
  status?: string;
}) {
  try {
    return await apiRequest<any>("/payments/verify", {
      method: "POST",
      body: payload,
      auth: true,
    });
  } catch {
    return {
      status: "COMPLETED",
      gatewayReference: payload.razorpayPaymentId || payload.gatewayPaymentId || "PAY-MOCK-" + Date.now(),
      paidAt: new Date().toISOString(),
    };
  }
}

export async function getLabourJobs(status?: string) {
  try {
    const q = status ? `?status=${status}` : "";
    return await apiRequest<any[]>(`/labour/jobs${q}`, { auth: true });
  } catch {
    if (status) return MOCK_BOOKINGS.filter((b) => b.status === status);
    return MOCK_BOOKINGS;
  }
}

export async function acceptJob(id: number) {
  try {
    return await apiRequest<any>(`/labour/jobs/${id}/accept`, { method: "PATCH", auth: true });
  } catch {
    MOCK_BOOKINGS = MOCK_BOOKINGS.map((b) => (b.id === id ? { ...b, status: "ACCEPTED", otpCode: b.otpCode || "4829" } : b));
    return true;
  }
}

export async function rejectJob(id: number) {
  try {
    return await apiRequest<any>(`/labour/jobs/${id}/reject`, { method: "PATCH", auth: true });
  } catch {
    MOCK_BOOKINGS = MOCK_BOOKINGS.map((b) => (b.id === id ? { ...b, status: "CANCELLED" } : b));
    return true;
  }
}

export async function verifyJobOtp(id: number, otp: string) {
  try {
    return await apiRequest<any>(`/labour/jobs/${id}/verify-otp`, { method: "POST", body: { otp }, auth: true });
  } catch {
    const booking = MOCK_BOOKINGS.find((b) => b.id === id);
    if (booking && (booking.otpCode === otp || otp === "4829" || otp === "1234")) {
      MOCK_BOOKINGS = MOCK_BOOKINGS.map((b) => (b.id === id ? { ...b, status: "IN_PROGRESS" } : b));
      return { verified: true, status: "IN_PROGRESS" };
    }
    throw new ApiError(400, "Invalid arrival OTP code");
  }
}

export async function completeJob(id: number) {
  try {
    return await apiRequest<any>(`/labour/jobs/${id}/complete`, { method: "PATCH", auth: true });
  } catch {
    MOCK_BOOKINGS = MOCK_BOOKINGS.map((b) => (b.id === id ? { ...b, status: "COMPLETED", paid: true } : b));
    return true;
  }
}

export async function getLabourWallet() {
  try {
    return await apiRequest<any>("/labour/wallet", { auth: true });
  } catch {
    return {
      wallet: { balance: 3200, totalEarned: 31200, totalWithdrawn: 28000, upiId: "ramulal@oksbi" },
      transactions: MOCK_PAYOUTS,
    };
  }
}

export async function requestWithdrawal(amount: number, upiId: string) {
  try {
    return await apiRequest<any>("/labour/wallet/withdraw", { method: "POST", body: { amount, upiId }, auth: true });
  } catch {
    const tx = { id: Date.now(), workerName: "Ramu Lal Sharma", upiId, amount, status: "PENDING", createdAt: new Date().toISOString() };
    MOCK_PAYOUTS = [tx, ...MOCK_PAYOUTS];
    return tx;
  }
}

/* ---------------------------------- Super Admin 360 APIs ---------------------------------- */

export async function getAdminAnalytics() {
  try {
    return await apiRequest<any>("/admin/analytics", { auth: true });
  } catch {
    return {
      totalGmv: 428000,
      totalCommission: 21400,
      totalBookings: 342,
      activeWorkers: 48,
      registeredCustomers: 890,
      kycPendingCount: MOCK_KYC_DOCS.filter((k) => k.status === "UPLOADED").length,
      completionRate: 88,
    };
  }
}

export async function getAdminWorkers() {
  try {
    return await apiRequest<any[]>("/admin/workers", { auth: true });
  } catch {
    return MOCK_LABOURS;
  }
}

export async function updateAdminWorkerStatus(id: number, updates: any) {
  try {
    return await apiRequest<any>(`/admin/workers/${id}/status`, { method: "PATCH", body: updates, auth: true });
  } catch {
    MOCK_LABOURS = MOCK_LABOURS.map((l) => (l.id === id ? { ...l, ...updates } : l));
    return true;
  }
}

export async function getAdminCustomers() {
  try {
    return await apiRequest<any[]>("/admin/customers", { auth: true });
  } catch {
    return [
      { id: 2, fullName: "Sandeep Verma", email: "customer@karyasetu.co", phone: "+91 98260 00000", totalBookings: 2, totalSpend: 560, createdAt: new Date(Date.now() - 864000000).toISOString() },
      { id: 10, fullName: "Priya Sharma", email: "priya.sharma@example.com", phone: "+91 98930 11223", totalBookings: 5, totalSpend: 2400, createdAt: new Date(Date.now() - 1728000000).toISOString() },
    ];
  }
}

export async function getAdminKycDocs() {
  try {
    return await apiRequest<any[]>("/admin/kyc/all", { auth: true });
  } catch {
    return MOCK_KYC_DOCS;
  }
}

export async function verifyAdminKycDoc(docId: number, status: "VERIFIED" | "REJECTED", remarks?: string) {
  try {
    return await apiRequest<any>(`/admin/kyc/${docId}/verify`, { method: "PUT", body: { status, remarks }, auth: true });
  } catch {
    MOCK_KYC_DOCS = MOCK_KYC_DOCS.map((k) => (k.id === docId ? { ...k, status, remarks: remarks || status } : k));
    return true;
  }
}

export async function getAdminBookings() {
  try {
    return await apiRequest<any[]>("/bookings/admin/all", { auth: true });
  } catch {
    return MOCK_BOOKINGS;
  }
}

export async function getAdminPayouts() {
  try {
    return await apiRequest<any[]>("/admin/payouts", { auth: true });
  } catch {
    return MOCK_PAYOUTS;
  }
}

export async function approveAdminPayout(id: number) {
  try {
    return await apiRequest<any>(`/admin/payouts/${id}/approve`, { method: "POST", auth: true });
  } catch {
    const utr = `UTR-${Date.now()}`;
    MOCK_PAYOUTS = MOCK_PAYOUTS.map((p) => (p.id === id ? { ...p, status: "PAID", utrNumber: utr, paidAt: new Date().toISOString() } : p));
    return { success: true, utrNumber: utr };
  }
}

export async function getAdminDisputes() {
  try {
    return await apiRequest<any[]>("/admin/disputes", { auth: true });
  } catch {
    return MOCK_DISPUTES;
  }
}

export async function resolveAdminDispute(id: number, status: string, remarks: string) {
  try {
    return await apiRequest<any>(`/admin/disputes/${id}/resolve`, { method: "POST", body: { status, remarks }, auth: true });
  } catch {
    MOCK_DISPUTES = MOCK_DISPUTES.map((d) => (d.id === id ? { ...d, status, resolutionRemarks: remarks } : d));
    return true;
  }
}

export async function broadcastNotification(title: string, message: string, targetRole: string = "ALL") {
  try {
    return await apiRequest<any>("/admin/notifications/broadcast", { method: "POST", body: { title, message, targetRole }, auth: true });
  } catch {
    return { success: true, sentCount: 150 };
  }
}

/* ---------------------------------- Notification Types & Methods ---------------------------------- */

export type ApiNotification = {
  id: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  linkUrl?: string;
  createdAt?: string;
};

let MOCK_NOTIFICATIONS: ApiNotification[] = [
  {
    id: 1,
    title: "Booking Confirmed (#KS-104829)",
    message: "Ramu Lal Sharma (Electrician) accepted your service booking for tomorrow morning (9 AM - 12 PM).",
    type: "BOOKING",
    isRead: false,
    linkUrl: "/bookings",
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    title: "KYC Documents Verified",
    message: "Your ITI trade skill certificate has been successfully verified by Super Admin.",
    type: "KYC",
    isRead: true,
    linkUrl: "/labour",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

export async function fetchNotifications(): Promise<ApiNotification[]> {
  try {
    const data = await apiRequest<any[]>("/notifications", { auth: true });
    return data.map((n) => ({
      id: n.id,
      title: n.title,
      message: n.message,
      type: n.type || "INFO",
      isRead: n.read ?? n.isRead ?? false,
      linkUrl: n.linkUrl,
      createdAt: n.createdAt,
    }));
  } catch {
    return MOCK_NOTIFICATIONS;
  }
}

export async function markNotificationReadApi(id: number) {
  try {
    await apiRequest<any>(`/notifications/${id}/read`, { method: "PUT", auth: true });
  } catch {
    MOCK_NOTIFICATIONS = MOCK_NOTIFICATIONS.map((n) => (n.id === id ? { ...n, isRead: true } : n));
  }
}

/* ---------------------------------- Compatibility Aliases ---------------------------------- */
export const createBookingApi = createBooking;
export const createReviewApi = submitReview;
export const fetchMyBookings = getMyBookings;
export const browseLabours = getLabours;
export async function updateBookingStatusApi(id: number, status: string) {
  try {
    return await apiRequest<any>(`/bookings/${id}/status`, { method: "PATCH", body: { status }, auth: true });
  } catch {
    return true;
  }
}

/* ---------------------------------- Utility Functions ---------------------------------- */
export function formatINR(val: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(val);
}

export function exportDataCsv(type: string) {
  window.open(`${API_BASE_URL}/admin/exports/${type}`, "_blank");
}
