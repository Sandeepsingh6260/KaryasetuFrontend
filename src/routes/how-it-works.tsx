import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CalendarCheck,
  CreditCard,
  Search,
  Star,
  UserCheck,
  ShieldCheck,
  Lock,
  Clock,
  ArrowRight,
} from "lucide-react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useTranslation } from "@/lib/i18n";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How KaryaSetu Works — End-to-End Service Guide" },
      {
        name: "description",
        content:
          "Select a trade service, compare verified technicians, book your time slot, verify arrival OTP, and pay securely after completion.",
      },
    ],
  }),
  component: HowItWorks,
});

const steps = [
  {
    icon: Search,
    title: "1. Select Service & Locality",
    text: "Choose from 30+ home & workplace services including electrical wiring, plumbing, carpentry, AC repair, and masonry.",
  },
  {
    icon: UserCheck,
    title: "2. Compare Verified Technicians",
    text: "Review background verification badges, ITI skill certifications, customer ratings, and transparent rate cards.",
  },
  {
    icon: CalendarCheck,
    title: "3. Choose Preferred Slot & Address",
    text: "Pick your convenient date and morning/afternoon time window. Add your service address with zero hassle.",
  },
  {
    icon: Lock,
    title: "4. Verify Arrival Security OTP",
    text: "When your technician reaches your doorstep, share your secure 4-digit booking OTP to initiate service safely.",
  },
  {
    icon: CreditCard,
    title: "5. Pay Securely & Rate",
    text: "Pay via UPI, Debit/Credit Card, or Cash on Job after 100% satisfaction. Leave a verified review for your technician.",
  },
];

function HowItWorks() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <SiteHeader />

      <main className="flex-1 mx-auto max-w-4xl w-full px-4 sm:px-6 py-12">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-primary">Simple &amp; Transparent</span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-foreground">
            How KaryaSetu Works
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            From search to completion in 5 simple, guaranteed steps with zero hidden charges.
          </p>
        </div>

        <div className="mt-10 space-y-4">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={idx}
                className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs flex items-start gap-4 hover:border-primary/40 transition-all"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-xs">
                  <Icon className="size-6" />
                </span>
                <div className="space-y-1">
                  <h3 className="font-display text-base font-bold text-foreground">{step.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{step.text}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Call to action card */}
        <div className="mt-10 rounded-3xl bg-linear-to-br from-primary to-primary/80 text-primary-foreground p-8 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold">Ready to Book a Verified Technician?</h2>
            <p className="text-xs text-white/80 mt-1">
              Browse electricians, plumbers, and technicians available right now in your locality.
            </p>
          </div>
          <Button asChild className="bg-white text-primary hover:bg-white/90 font-bold px-6 shadow-md">
            <Link to="/search">Find Workers Now</Link>
          </Button>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
