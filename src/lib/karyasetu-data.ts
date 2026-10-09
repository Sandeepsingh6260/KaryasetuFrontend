import {
  Hammer,
  Wrench,
  Zap,
  PaintRoller,
  BrickWall,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export type ServiceCategory = {
  id: string;
  name: string;
  hindiName: string;
  icon: LucideIcon;
  basePrice: number;
  labourCount: number;
};

export const categories: ServiceCategory[] = [
  { id: "electrician", name: "Electrician", hindiName: "बिजली मिस्त्री", icon: Zap, basePrice: 550, labourCount: 128 },
  { id: "plumber", name: "Plumber", hindiName: "प्लंबर", icon: Wrench, basePrice: 600, labourCount: 96 },
  { id: "carpenter", name: "Carpenter", hindiName: "बढ़ई", icon: Hammer, basePrice: 700, labourCount: 74 },
  { id: "painter", name: "Painter", hindiName: "पेंटर", icon: PaintRoller, basePrice: 650, labourCount: 61 },
  { id: "mason", name: "Mason", hindiName: "राज मिस्त्री", icon: BrickWall, basePrice: 800, labourCount: 52 },
  { id: "cleaning", name: "Deep Cleaning", hindiName: "सफाई", icon: Sparkles, basePrice: 500, labourCount: 43 },
];

export type Labour = {
  id: string;
  name: string;
  categoryId: string;
  dailyRate: number;
  experienceYears: number;
  rating: number;
  jobsDone: number;
  distanceKm: number;
  area: string;
  isVerified: boolean;
  isOnline: boolean;
  skills: string[];
};

export const labours: Labour[] = [
  { id: "l1", name: "Ramesh Kumar", categoryId: "electrician", dailyRate: 600, experienceYears: 8, rating: 4.8, jobsDone: 212, distanceKm: 1.2, area: "Ashok Nagar", isVerified: true, isOnline: true, skills: ["Wiring", "Fan & Light Fitting", "MCB Repair"] },
  { id: "l2", name: "Sunita Devi", categoryId: "cleaning", dailyRate: 500, experienceYears: 5, rating: 4.9, jobsDone: 340, distanceKm: 2.4, area: "Gandhi Path", isVerified: true, isOnline: true, skills: ["Deep Cleaning", "Kitchen", "Bathroom"] },
  { id: "l3", name: "Imran Shaikh", categoryId: "plumber", dailyRate: 650, experienceYears: 11, rating: 4.7, jobsDone: 415, distanceKm: 3.1, area: "Civil Lines", isVerified: true, isOnline: false, skills: ["Leak Repair", "Tap Fitting", "Tank Cleaning"] },
  { id: "l4", name: "Vijay Patil", categoryId: "carpenter", dailyRate: 750, experienceYears: 14, rating: 4.9, jobsDone: 188, distanceKm: 4.6, area: "Shivaji Nagar", isVerified: true, isOnline: true, skills: ["Modular Furniture", "Door Repair", "Polish"] },
  { id: "l5", name: "Anil Yadav", categoryId: "painter", dailyRate: 620, experienceYears: 6, rating: 4.5, jobsDone: 97, distanceKm: 5.8, area: "Naya Bazaar", isVerified: false, isOnline: true, skills: ["Wall Putty", "Emulsion", "Texture"] },
  { id: "l6", name: "Mohan Lal", categoryId: "mason", dailyRate: 850, experienceYears: 18, rating: 4.6, jobsDone: 143, distanceKm: 7.2, area: "Sector 9", isVerified: true, isOnline: false, skills: ["Plaster", "Tiling", "Brickwork"] },
  { id: "l7", name: "Pooja Sharma", categoryId: "electrician", dailyRate: 700, experienceYears: 4, rating: 4.4, jobsDone: 58, distanceKm: 8.9, area: "Model Town", isVerified: true, isOnline: true, skills: ["Inverter Setup", "Switchboard", "Wiring"] },
  { id: "l8", name: "Suresh Meena", categoryId: "plumber", dailyRate: 580, experienceYears: 7, rating: 4.3, jobsDone: 121, distanceKm: 11.4, area: "Jawahar Nagar", isVerified: false, isOnline: true, skills: ["Drainage", "Motor Fitting"] },
];

export const categoryById = (id: string) => categories.find((c) => c.id === id);

export const formatINR = (value: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
