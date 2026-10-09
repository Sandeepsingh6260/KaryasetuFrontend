import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  HardHat,
  IndianRupee,
  Loader2,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Tag,
  User,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import {
  createBookingApi,
  formatINR,
} from "@/lib/api-client";

interface BookingModalProps {
  labour?: any | null;
  worker?: any | null;
  open?: boolean;
  isOpen?: boolean;
  onClose: () => void;
  onSuccess?: (bookingId: number) => void;
}

export function BookingModal({ labour, worker, open, isOpen, onClose, onSuccess }: BookingModalProps) {
  const activeLabour = labour || worker;
  const isModalOpen = open ?? isOpen ?? false;
  const { user } = useAuth();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [serviceType, setServiceType] = useState<"VISIT" | "HALF_DAY" | "FULL_DAY">("VISIT");
  const [scheduledDate, setScheduledDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split("T")[0];
  });
  const [timeSlot, setTimeSlot] = useState("Morning (9 AM - 12 PM)");
  const [address, setAddress] = useState("Flat 402, Royal Palms, Scheme 54, Vijay Nagar");
  const [city, setCity] = useState("Indore");
  const [pincode, setPincode] = useState("452010");
  const [phone, setPhone] = useState(user?.phone || "+91 98260 00000");
  const [customerName, setCustomerName] = useState(user?.fullName || "Sandeep Verma");
  const [problemDescription, setProblemDescription] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [createdBookingNumber, setCreatedBookingNumber] = useState<string | null>(null);

  if (!activeLabour) return null;

  const visitCharge = activeLabour.visitCharge || 120;
  const halfDayRate = activeLabour.halfDayRate || 380;
  const dailyRate = activeLabour.dailyRate || 650;

  const baseRate =
    serviceType === "FULL_DAY" ? dailyRate : serviceType === "HALF_DAY" ? halfDayRate : visitCharge;
  const platformFee = Math.max(20, Math.round(baseRate * 0.05));
  const subtotal = baseRate + platformFee;
  const grandTotal = Math.max(0, subtotal - discount);

  const applyCoupon = () => {
    if (promoCode.trim().toUpperCase() === "KARYA50") {
      setDiscount(50);
      toast.success("₹50 Discount Applied! (KARYA50)");
    } else {
      toast.error("Invalid coupon code. Try 'KARYA50'");
    }
  };

  const handleCreateBooking = async () => {
    setLoading(true);
    try {
      const res = await createBookingApi({
        labourId: Number(activeLabour.userId || activeLabour.id),
        categoryId: activeLabour.categoryId,
        serviceType,
        scheduledDate,
        timeSlot,
        serviceAddress: address,
        city,
        pincode,
        customerPhone: phone,
        customerName,
        problemDescription,
      });
      setCreatedBookingNumber(res.bookingNumber);
      setStep(4);
      toast.success(`Booking Confirmed! (#${res.bookingNumber})`);
      if (onSuccess) onSuccess(res.id);
    } catch {
      toast.error("Failed to create booking. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const resetAndClose = () => {
    setStep(1);
    setCreatedBookingNumber(null);
    onClose();
  };

  return (
    <Dialog open={isModalOpen} onOpenChange={(v) => !v && resetAndClose()}>
      <DialogContent className="max-w-xl p-0 overflow-hidden bg-card border-border/80 rounded-3xl max-h-[92vh] flex flex-col">
        {/* Header with Step Progress Indicator */}
        <div className="bg-linear-to-r from-primary to-primary/80 p-5 text-primary-foreground shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="size-11 rounded-xl bg-accent text-accent-foreground flex items-center justify-center font-bold text-base">
                <HardHat className="size-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-base">{activeLabour.name}</h3>
                <p className="text-[11px] opacity-85 capitalize">{activeLabour.categoryId} &bull; {activeLabour.area || "Indore"}</p>
              </div>
            </div>
            {step < 4 && (
              <Badge className="bg-white/20 text-white border-0 text-xs px-2.5 py-0.5">
                Step {step} of 3
              </Badge>
            )}
          </div>

          {/* Stepper Progress Bar */}
          {step < 4 && (
            <div className="grid grid-cols-3 gap-2 mt-4">
              <div className={`h-1.5 rounded-full ${step >= 1 ? "bg-accent" : "bg-white/20"}`} />
              <div className={`h-1.5 rounded-full ${step >= 2 ? "bg-accent" : "bg-white/20"}`} />
              <div className={`h-1.5 rounded-full ${step >= 3 ? "bg-accent" : "bg-white/20"}`} />
            </div>
          )}
        </div>

        {/* Step Contents */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* STEP 1: Service Type & Slot */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  1. Select Service Type
                </Label>
                <RadioGroup
                  value={serviceType}
                  onValueChange={(v: any) => setServiceType(v)}
                  className="grid grid-cols-3 gap-2.5 mt-2"
                >
                  <div
                    className={`border rounded-2xl p-3 cursor-pointer transition-all ${
                      serviceType === "VISIT"
                        ? "border-primary bg-primary/10 shadow-xs"
                        : "border-border hover:bg-muted/40"
                    }`}
                    onClick={() => setServiceType("VISIT")}
                  >
                    <RadioGroupItem value="VISIT" id="st-visit" className="sr-only" />
                    <div className="font-bold text-xs text-foreground">Inspection Visit</div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">Inspection &amp; minor checkup</div>
                    <div className="text-sm font-extrabold text-primary mt-2 font-display">₹{visitCharge}</div>
                  </div>

                  <div
                    className={`border rounded-2xl p-3 cursor-pointer transition-all ${
                      serviceType === "HALF_DAY"
                        ? "border-primary bg-primary/10 shadow-xs"
                        : "border-border hover:bg-muted/40"
                    }`}
                    onClick={() => setServiceType("HALF_DAY")}
                  >
                    <RadioGroupItem value="HALF_DAY" id="st-half" className="sr-only" />
                    <div className="font-bold text-xs text-foreground">Half Day (4h)</div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">Medium repair &amp; fitting</div>
                    <div className="text-sm font-extrabold text-primary mt-2 font-display">₹{halfDayRate}</div>
                  </div>

                  <div
                    className={`border rounded-2xl p-3 cursor-pointer transition-all ${
                      serviceType === "FULL_DAY"
                        ? "border-primary bg-primary/10 shadow-xs"
                        : "border-border hover:bg-muted/40"
                    }`}
                    onClick={() => setServiceType("FULL_DAY")}
                  >
                    <RadioGroupItem value="FULL_DAY" id="st-full" className="sr-only" />
                    <div className="font-bold text-xs text-foreground">Full Day (8h)</div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">Comprehensive project</div>
                    <div className="text-sm font-extrabold text-primary mt-2 font-display">₹{dailyRate}</div>
                  </div>
                </RadioGroup>
              </div>

              {/* Schedule Date & Slot */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Service Date</Label>
                  <div className="relative">
                    <CalendarIcon className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      type="date"
                      value={scheduledDate}
                      min={new Date().toISOString().split("T")[0]}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="pl-9 text-xs rounded-xl h-10"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Time Slot</Label>
                  <div className="relative">
                    <Clock className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <select
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="w-full rounded-xl border border-border bg-card pl-9 pr-3 h-10 text-xs font-semibold text-foreground focus:outline-hidden focus:ring-2 focus:ring-primary"
                    >
                      <option value="Morning (9 AM - 12 PM)">Morning (9 AM - 12 PM)</option>
                      <option value="Afternoon (12 PM - 3 PM)">Afternoon (12 PM - 3 PM)</option>
                      <option value="Evening (3 PM - 6 PM)">Evening (3 PM - 6 PM)</option>
                      <option value="Late Evening (6 PM - 8 PM)">Late Evening (6 PM - 8 PM)</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Address & Problem Description */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Service Address (Home / Workplace)</Label>
                <div className="relative">
                  <MapPin className="size-4 absolute left-3 top-3 text-muted-foreground" />
                  <Textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="pl-9 text-xs rounded-xl"
                    placeholder="e.g. Flat 402, Royal Palms, Scheme 54, Vijay Nagar"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">City</Label>
                  <Input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="text-xs rounded-xl h-10"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Pincode</Label>
                  <Input
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="text-xs rounded-xl h-10"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Customer Contact Name</Label>
                  <Input
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="text-xs rounded-xl h-10"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Phone Number</Label>
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="text-xs rounded-xl h-10"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Problem Description / Job Notes (Optional)</Label>
                <Textarea
                  rows={2}
                  value={problemDescription}
                  onChange={(e) => setProblemDescription(e.target.value)}
                  className="text-xs rounded-xl"
                  placeholder="Describe the issue (e.g. Short circuit, MCB trip, pipe leak, door lock replacement)..."
                />
              </div>
            </div>
          )}

          {/* STEP 3: Transparent Quote Breakdown */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-border bg-muted/20 p-4 space-y-3">
                <div className="font-bold text-xs uppercase tracking-wider text-muted-foreground">
                  Transparent Quote Breakdown
                </div>
                <div className="space-y-2 text-xs divide-y divide-border/60">
                  <div className="flex justify-between pt-1">
                    <span className="text-muted-foreground">{serviceType} Base Labour Fee:</span>
                    <span className="font-bold text-foreground">₹{baseRate}</span>
                  </div>
                  <div className="flex justify-between pt-2">
                    <span className="text-muted-foreground">Platform Safety &amp; Insurance Fee (5%):</span>
                    <span className="font-bold text-foreground">₹{platformFee}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between pt-2 text-emerald-600 font-bold">
                      <span>Promo Discount (KARYA50):</span>
                      <span>-₹{discount}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2.5 text-sm font-bold text-foreground">
                    <span>Total Payable Quote:</span>
                    <span className="font-display text-base text-primary font-extrabold">₹{grandTotal}</span>
                  </div>
                </div>
              </div>

              {/* Coupon Code Input */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Enter Coupon (e.g. KARYA50)"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    className="pl-8 text-xs h-9 uppercase font-mono"
                  />
                </div>
                <Button variant="outline" size="sm" onClick={applyCoupon} className="text-xs h-9 font-bold">
                  Apply
                </Button>
              </div>

              <div className="p-3.5 rounded-2xl bg-primary/5 border border-primary/20 text-xs flex items-center gap-3">
                <ShieldCheck className="size-5 text-primary shrink-0" />
                <span className="text-muted-foreground text-[11px] leading-relaxed">
                  <strong>Zero Risk Policy:</strong> Pay online securely or choose Cash on Job directly after work completion.
                </span>
              </div>
            </div>
          )}

          {/* STEP 4: Success Screen */}
          {step === 4 && (
            <div className="text-center py-6 space-y-4">
              <div className="size-16 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
                <CheckCircle2 className="size-10" />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-foreground">Booking Confirmed!</h3>
                <p className="font-mono text-xs font-bold text-primary mt-1">Booking #{createdBookingNumber}</p>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto mt-2">
                  Your service request has been assigned to {activeLabour.name}. You can track real-time status and your Arrival OTP in My Bookings.
                </p>
              </div>

              <Button onClick={resetAndClose} className="bg-primary text-primary-foreground font-bold text-xs px-6">
                View in My Bookings
              </Button>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        {step < 4 && (
          <div className="p-4 border-t border-border/80 bg-muted/20 flex items-center justify-between shrink-0">
            {step > 1 ? (
              <Button variant="outline" size="sm" onClick={() => setStep((s) => (s - 1) as any)} className="text-xs gap-1.5">
                <ArrowLeft className="size-3.5" /> Back
              </Button>
            ) : (
              <Button variant="ghost" size="sm" onClick={resetAndClose} className="text-xs">
                Cancel
              </Button>
            )}

            {step < 3 ? (
              <Button size="sm" onClick={() => setStep((s) => (s + 1) as any)} className="bg-primary text-primary-foreground font-bold text-xs gap-1.5">
                Continue <ArrowRight className="size-3.5" />
              </Button>
            ) : (
              <Button
                size="sm"
                disabled={loading}
                onClick={handleCreateBooking}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs gap-1.5 px-6 shadow-md"
              >
                {loading ? <Loader2 className="size-3.5 animate-spin" /> : <CheckCircle2 className="size-3.5" />}
                Confirm Booking (₹{grandTotal})
              </Button>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
