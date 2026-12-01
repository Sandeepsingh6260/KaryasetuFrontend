import { useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, Loader2, ShieldCheck, Sparkles, X } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { PartnerBrand, trackCashbackClick } from "@/lib/api-client";

interface CashbackRedirectModalProps {
  brand: PartnerBrand | null;
  offerId?: number | undefined;
  onClose: () => void;
}

export function CashbackRedirectModal({ brand, offerId, onClose }: CashbackRedirectModalProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(3);
  const [redirectUrl, setRedirectUrl] = useState<string | null>(null);
  const [clickUuid, setClickUuid] = useState<string | null>(null);
  const [trackingError, setTrackingError] = useState<string | null>(null);
  const [redirected, setRedirected] = useState(false);

  useEffect(() => {
    if (!brand) return;
    setCountdown(3);
    setRedirectUrl(null);
    setClickUuid(null);
    setTrackingError(null);
    setRedirected(false);

    if (!user) return;

    let cancelled = false;
    trackCashbackClick(brand.id, offerId)
      .then((res) => {
        if (cancelled) return;
        setRedirectUrl(res.redirectUrl);
        setClickUuid(res.clickUuid);
      })
      .catch(() => {
        if (cancelled) return;
        setTrackingError("Could not generate tracking link. Please try again.");
      });

    return () => {
      cancelled = true;
    };
  }, [brand, offerId, user]);

  useEffect(() => {
    if (!brand || !user || !redirectUrl || redirected) return;
    if (countdown <= 0) {
      setRedirected(true);
      window.open(redirectUrl, "_blank", "noopener,noreferrer");
      toast.success(`Cashback activated for ${brand.name}!`);
      return;
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [brand, user, redirectUrl, countdown, redirected]);

  if (!brand) return null;

  const cashbackLabel =
    brand.cashbackType === "PERCENTAGE"
      ? `Up to ${brand.cashbackValue}% Cashback`
      : `Flat ₹${brand.cashbackValue} Cashback`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="relative w-full max-w-md rounded-3xl border border-border/80 bg-card p-6 shadow-2xl space-y-5">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          aria-label="Close modal"
        >
          <X className="size-4" />
        </button>

        <div className="flex flex-col items-center text-center space-y-3 pt-2">
          <div className="size-16 rounded-2xl border border-border/70 bg-background flex items-center justify-center overflow-hidden shadow-xs">
            {brand.logoUrl ? (
              <img src={brand.logoUrl} alt={brand.name} className="size-12 object-contain" />
            ) : (
              <Sparkles className="size-7 text-primary" />
            )}
          </div>

          <div>
            <Badge className="mb-2 bg-emerald-500/15 text-emerald-700 border-emerald-500/30 font-bold">
              {cashbackLabel}
            </Badge>
            <h3 className="text-lg font-bold text-foreground">
              {!user
                ? `Sign in to earn cashback at ${brand.name}`
                : redirected
                  ? `You're ready to shop at ${brand.name}!`
                  : `Activating Cashback for ${brand.name}...`}
            </h3>
          </div>
        </div>

        {!user ? (
          <div className="space-y-4">
            <p className="text-xs text-muted-foreground text-center leading-relaxed">
              Log in to your KaryaSetu account so we can link your click and credit your cashback wallet automatically.
            </p>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1 rounded-xl" onClick={onClose}>
                Cancel
              </Button>
              <Button
                className="flex-1 rounded-xl"
                onClick={() => {
                  onClose();
                  navigate({ to: "/auth" });
                }}
              >
                Login / Sign Up
              </Button>
            </div>
          </div>
        ) : trackingError ? (
          <div className="space-y-4 text-center">
            <p className="text-xs text-destructive">{trackingError}</p>
            <Button onClick={onClose} className="w-full rounded-xl">
              Close
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl bg-muted/50 border border-border/60 p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Tracking Speed</span>
                <span className="font-semibold text-foreground">{brand.trackingSpeed}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Expected Confirmation</span>
                <span className="font-semibold text-foreground">Within {brand.confirmationDays} days</span>
              </div>
              {clickUuid && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Click Reference</span>
                  <span className="font-mono text-[11px] text-primary font-semibold">
                    {clickUuid.slice(0, 14)}...
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-center gap-2 text-xs text-emerald-600 font-medium">
              <ShieldCheck className="size-4 shrink-0" />
              <span>Cashback will appear in My Bookings → My Cashback within {brand.confirmationDays} days</span>
            </div>

            {!redirected ? (
              <div className="flex items-center justify-center gap-2 py-2 text-xs font-semibold text-primary">
                <Loader2 className="size-4 animate-spin" />
                <span>Opening {brand.name} in {countdown}s...</span>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 py-1 text-xs font-semibold text-emerald-600">
                <CheckCircle2 className="size-4" />
                <span>Store opened in a new tab</span>
              </div>
            )}

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1 rounded-xl text-xs" onClick={onClose}>
                Done
              </Button>
              {redirectUrl && (
                <Button
                  className="flex-1 rounded-xl text-xs gap-1.5"
                  onClick={() => window.open(redirectUrl, "_blank", "noopener,noreferrer")}
                >
                  Open {brand.name}
                  <ExternalLink className="size-3.5" />
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
