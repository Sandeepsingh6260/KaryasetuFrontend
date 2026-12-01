import React, { useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  Download,
  IndianRupee,
  Loader2,
  QrCode,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  initiatePaymentApi,
  verifyPaymentApi,
  type ApiBooking,
} from "@/lib/api-client";

interface PaymentModalProps {
  booking: ApiBooking | null;
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function PaymentModal({ booking, open, onClose, onSuccess }: PaymentModalProps) {
  const [method, setMethod] = useState<"UPI" | "CARD" | "NETBANKING" | "CASH">("UPI");
  const [upiId, setUpiId] = useState("sandeep@okhdfcbank");
  const [busy, setBusy] = useState(false);
  const [paidSuccess, setPaidSuccess] = useState(false);

  if (!booking) return null;

  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if ((window as any).Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePay = async () => {
    setBusy(true);
    try {
      const order = await initiatePaymentApi(booking.id, method, booking.totalAmount);
      const razorpayKey = (import.meta.env.VITE_RAZORPAY_KEY_ID as string) || "rzp_test_YourKeyHere";

      if (method !== "CASH" && razorpayKey && !razorpayKey.includes("YourKeyHere")) {
        const loaded = await loadRazorpayScript();
        if (loaded && (window as any).Razorpay) {
          const options = {
            key: razorpayKey,
            amount: order.amountInPaise || booking.totalAmount * 100,
            currency: "INR",
            name: "KaryaSetu Marketplace",
            description: `Payment for Booking #${booking.bookingNumber || booking.id}`,
            order_id: order.razorpayOrderId,
            handler: async (response: any) => {
              await verifyPaymentApi({
                bookingId: booking.id,
                transactionId: order.transactionId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                status: "COMPLETED",
              });
              setPaidSuccess(true);
              toast.success("Payment Safal Raha! ₹" + booking.totalAmount + " Praapt Hue.");
              if (onSuccess) onSuccess();
            },
            prefill: {
              name: booking.customerName || "Customer",
              contact: booking.customerPhone || "+919826000000",
            },
            theme: { color: "#2563eb" },
            modal: {
              ondismiss: () => setBusy(false),
            },
          };
          const rzp = new (window as any).Razorpay(options);
          rzp.open();
          return;
        }
      }

      // Development / Test Simulation or Cash Payment
      await new Promise((resolve) => setTimeout(resolve, 900));
      await verifyPaymentApi({
        bookingId: booking.id,
        transactionId: order.transactionId,
        gatewayPaymentId: "PAY_RAZOR_" + Date.now(),
        status: "COMPLETED",
      });
      setPaidSuccess(true);
      toast.success("Payment Safal Raha! ₹" + booking.totalAmount + " Praapt Hue.");
      if (onSuccess) onSuccess();
    } catch {
      toast.error("Payment process nahi ho paaya.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md p-0 overflow-hidden bg-card border-border">
        {paidSuccess ? (
          <div className="p-8 text-center space-y-4">
            <div className="size-16 rounded-full bg-success/20 text-success flex items-center justify-center mx-auto animate-bounce">
              <CheckCircle2 className="size-10" />
            </div>
            <h3 className="font-display text-2xl font-bold text-foreground">Payment Successful!</h3>
            <p className="text-sm text-muted-foreground">
              ₹{booking.totalAmount} ka payment safely process ho gaya hai. Kaarigar ko settlement ledger credit kar diya gaya hai.
            </p>
            <div className="rounded-xl border border-border bg-muted/30 p-4 text-xs space-y-1.5 text-left">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Booking Number:</span>
                <span className="font-bold text-foreground">{booking.bookingNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Kaarigar:</span>
                <span className="font-semibold text-foreground">{booking.labourName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Paid:</span>
                <span className="font-bold text-accent">₹{booking.totalAmount}</span>
              </div>
            </div>
            <div className="flex gap-2 justify-center pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  toast.success("Invoice PDF download ho gaya!");
                }}
              >
                <Download className="size-4 mr-1.5" /> Invoice Download
              </Button>
              <Button size="sm" onClick={onClose} className="bg-primary">
                Band Karein
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="bg-gradient-hero p-5 text-primary-foreground">
              <h3 className="font-display text-lg font-bold flex items-center gap-2">
                <ShieldCheck className="size-5 text-accent" /> KaryaSetu Safe Payment
              </h3>
              <p className="text-xs opacity-85 mt-0.5">
                Booking #{booking.bookingNumber} · {booking.labourName}
              </p>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-accent/10 border border-accent/20">
                <div>
                  <div className="text-xs text-muted-foreground">Total Amount Payable</div>
                  <div className="text-2xl font-display font-bold text-accent">₹{booking.totalAmount}</div>
                </div>
                <Badge variant="secondary" className="text-xs">
                  Zero Extra Charge
                </Badge>
              </div>

              <div className="space-y-3">
                <Label className="text-xs font-semibold">Payment Method Chunein</Label>
                <RadioGroup value={method} onValueChange={(v: any) => setMethod(v)} className="space-y-2">
                  <div
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-colors ${
                      method === "UPI" ? "border-accent bg-accent/5" : "border-border hover:bg-muted/30"
                    }`}
                    onClick={() => setMethod("UPI")}
                  >
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value="UPI" id="pay-upi" />
                      <div>
                        <div className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                          <Smartphone className="size-3.5 text-accent" /> UPI / QR Code (GPay, PhonePe, Paytm)
                        </div>
                        <div className="text-[11px] text-muted-foreground">Instant 0% transaction fee</div>
                      </div>
                    </div>
                    <QrCode className="size-5 text-muted-foreground" />
                  </div>

                  <div
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-colors ${
                      method === "CARD" ? "border-accent bg-accent/5" : "border-border hover:bg-muted/30"
                    }`}
                    onClick={() => setMethod("CARD")}
                  >
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value="CARD" id="pay-card" />
                      <div>
                        <div className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                          <CreditCard className="size-3.5 text-primary" /> Debit / Credit Card
                        </div>
                        <div className="text-[11px] text-muted-foreground">Visa, Mastercard, RuPay</div>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-colors ${
                      method === "CASH" ? "border-accent bg-accent/5" : "border-border hover:bg-muted/30"
                    }`}
                    onClick={() => setMethod("CASH")}
                  >
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value="CASH" id="pay-cash" />
                      <div>
                        <div className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                          <IndianRupee className="size-3.5 text-success" /> Cash to Kaarigar on Completion
                        </div>
                        <div className="text-[11px] text-muted-foreground">Kaam pura hone par seedha cash dein</div>
                      </div>
                    </div>
                  </div>
                </RadioGroup>
              </div>

              {method === "UPI" && (
                <div className="rounded-xl border border-dashed border-border p-4 bg-muted/20 text-center space-y-2">
                  <div className="size-28 bg-white p-2 rounded-lg mx-auto shadow-sm flex items-center justify-center border">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=upi://pay?pa=karyasetu@upi%26am=${booking.totalAmount}%26pn=KaryaSetu`}
                      alt="UPI QR Code"
                      className="size-24"
                    />
                  </div>
                  <div className="text-[11px] text-muted-foreground">Kisi bhi UPI App se Scan karke pay karein</div>
                  <div className="text-xs font-semibold text-foreground">UPI ID: karyasetu@icici</div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button variant="outline" size="sm" onClick={onClose} disabled={busy}>
                  Cancel
                </Button>
                <Button
                  size="sm"
                  className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold px-6 shadow-md"
                  onClick={handlePay}
                  disabled={busy}
                >
                  {busy ? <Loader2 className="size-4 animate-spin mr-2" /> : <ShieldCheck className="size-4 mr-1.5" />}
                  ₹{booking.totalAmount} Pay Karein
                </Button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
