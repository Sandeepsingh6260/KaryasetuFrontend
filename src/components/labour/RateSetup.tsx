import { IndianRupee, Info, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { formatINR } from "@/lib/karyasetu-data";
import { payoutBreakup, suggestedRate, type LabourProfile } from "@/lib/labour-portal-data";

type Props = {
  profile: LabourProfile;
  onChange: (patch: Partial<LabourProfile>) => void;
};

export function RateSetup({ profile, onChange }: Props) {
  const dailyRate = profile.dailyRate > 0 ? profile.dailyRate : 600;
  const suggested = suggestedRate(profile.categoryId || "electrician") || 600;
  const { feeLabel, payoutLabel } = payoutBreakup(dailyRate);
  const diff = suggested > 0 ? Math.round(((dailyRate - suggested) / suggested) * 100) : 0;

  return (
    <div className="space-y-4">
      <Card className="p-6 shadow-card">
        <div className="flex items-center gap-2">
          <IndianRupee className="size-5 text-accent" />
          <h2 className="font-display text-xl font-bold">Dehadi rate</h2>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Aapke category ka suggested rate: <strong>{formatINR(suggested)}</strong> per din.
        </p>

        <div className="mt-6 space-y-3">
          <div className="flex items-end justify-between">
            <Label>Poore din ka rate</Label>
            <span className="font-display text-2xl font-bold">{formatINR(dailyRate)}</span>
          </div>
          <Slider
            min={300}
            max={2000}
            step={25}
            value={[dailyRate]}
            onValueChange={([v]) => onChange({ dailyRate: v ?? dailyRate })}
          />
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <TrendingUp className="size-3.5" />
            {diff === 0
              ? "Market average ke barabar"
              : diff > 0
                ? `Market se ${diff}% zyada — kam booking mil sakti hai`
                : `Market se ${Math.abs(diff)}% kam — zyada booking milegi`}
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="half">Aadhe din ka rate</Label>
            <Input
              id="half"
              type="number"
              min={0}
              step={25}
              value={profile.halfDayRate}
              onChange={(e) => onChange({ halfDayRate: Number(e.target.value) })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="visit">Visit / inspection charge</Label>
            <Input
              id="visit"
              type="number"
              min={0}
              step={10}
              value={profile.visitCharge}
              onChange={(e) => onChange({ visitCharge: Number(e.target.value) })}
            />
          </div>
        </div>
      </Card>

      <Card className="flex flex-col gap-3 bg-secondary p-6 shadow-card">
        <h3 className="font-display text-lg font-bold">Payout ka hisaab</h3>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Customer deta hai (1 din)</dt>
            <dd className="font-medium">{formatINR(profile.dailyRate)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Platform fee (10%)</dt>
            <dd className="font-medium text-destructive">− {feeLabel}</dd>
          </div>
          <div className="flex justify-between border-t border-border pt-2">
            <dt className="font-medium">Aapko milega</dt>
            <dd className="font-display text-lg font-bold text-success">{payoutLabel}</dd>
          </div>
        </dl>
        <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
          <Info className="mt-0.5 size-3.5 shrink-0" />
          Payout kaam complete hone ke 48 ghante ke andar aapke bank account mein.
        </p>
      </Card>
    </div>
  );
}
