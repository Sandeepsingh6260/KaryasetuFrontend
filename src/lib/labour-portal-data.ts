import { categories, formatINR } from "@/lib/karyasetu-data";

export type KycDocType = "aadhaar" | "pan" | "police" | "skill";

export type KycDoc = {
  id: KycDocType;
  label: string;
  hint: string;
  required: boolean;
};

export const kycDocs: KycDoc[] = [
  { id: "aadhaar", label: "Aadhaar card", hint: "Front + back, saaf photo", required: true },
  { id: "pan", label: "PAN card", hint: "Payout ke liye zaroori", required: true },
  { id: "police", label: "Police verification", hint: "Optional par trust badhta hai", required: false },
  { id: "skill", label: "Skill certificate", hint: "ITI / training certificate", required: false },
];

export type KycStatus = "pending" | "uploaded" | "verified" | "rejected";

export type LabourProfile = {
  name: string;
  phone: string;
  categoryId: string;
  experienceYears: number;
  area: string;
  city: string;
  serviceRadiusKm: number;
  about: string;
  skills: string[];
  dailyRate: number;
  halfDayRate: number;
  visitCharge: number;
  isOnline: boolean;
  acceptsUrgent: boolean;
};

export const defaultProfile: LabourProfile = {
  name: "Ramesh Kumar",
  phone: "+91 98765 43210",
  categoryId: "electrician",
  experienceYears: 8,
  area: "Ashok Nagar",
  city: "Jaipur",
  serviceRadiusKm: 12,
  about:
    "8 saal ka anubhav — ghar aur dukaan ki wiring, fan-light fitting aur MCB repair. Waqt par kaam, saaf finishing.",
  skills: ["Wiring", "Fan & Light Fitting", "MCB Repair"],
  dailyRate: 600,
  halfDayRate: 350,
  visitCharge: 100,
  isOnline: true,
  acceptsUrgent: true,
};

export const suggestedRate = (categoryId: string) =>
  categories.find((c) => c.id === categoryId)?.basePrice ?? 600;

export const platformFeeRate = 0.1;

export const payoutBreakup = (dailyRate: number) => {
  const fee = Math.round(dailyRate * platformFeeRate);
  return { fee, payout: dailyRate - fee, feeLabel: formatINR(fee), payoutLabel: formatINR(dailyRate - fee) };
};
