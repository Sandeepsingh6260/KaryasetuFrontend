import { Plus, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { categories } from "@/lib/karyasetu-data";
import type { LabourProfile } from "@/lib/labour-portal-data";

type Props = {
  profile: LabourProfile;
  onChange: (patch: Partial<LabourProfile>) => void;
};

export function ProfileForm({ profile, onChange }: Props) {
  const [skillDraft, setSkillDraft] = useState("");

  const skillsList = Array.isArray(profile.skills) ? profile.skills : [];

  const addSkill = () => {
    const skill = skillDraft.trim();
    if (!skill) return;
    if (skillsList.some((s) => s.toLowerCase() === skill.toLowerCase())) {
      toast.error("Yeh skill pehle se added hai");
      return;
    }
    onChange({ skills: [...skillsList, skill] });
    setSkillDraft("");
  };

  return (
    <div className="space-y-4">
      <Card className="p-6 shadow-card">
        <h2 className="font-display text-xl font-bold">Basic jaankari</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Poora naam</Label>
            <Input id="name" value={profile.name ?? ""} onChange={(e) => onChange({ name: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Mobile number</Label>
            <Input id="phone" value={profile.phone ?? ""} onChange={(e) => onChange({ phone: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Kaam ki category</Label>
            <Select value={profile.categoryId || "electrician"} onValueChange={(v) => onChange({ categoryId: v })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name} · {c.hindiName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="exp">Anubhav (saal)</Label>
            <Input
              id="exp"
              type="number"
              min={0}
              max={50}
              value={profile.experienceYears ?? 1}
              onChange={(e) => onChange({ experienceYears: Number(e.target.value) })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="area">Area / mohalla</Label>
            <Input id="area" value={profile.area ?? ""} onChange={(e) => onChange({ area: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="city">Sheher</Label>
            <Input id="city" value={profile.city ?? ""} onChange={(e) => onChange({ city: e.target.value })} />
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <Label htmlFor="about">Apne baare mein</Label>
          <Textarea
            id="about"
            rows={3}
            value={profile.about ?? ""}
            onChange={(e) => onChange({ about: e.target.value })}
          />
          <p className="text-xs text-muted-foreground">
            Customer isi text se bharosa banate hain — kaam, timing aur speciality likhein.
          </p>
        </div>
      </Card>

      <Card className="p-6 shadow-card">
        <h2 className="font-display text-xl font-bold">Skills</h2>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {skillsList.map((skill) => (
            <Badge key={skill} variant="secondary" className="gap-1 font-normal">
              {skill}
              <button
                type="button"
                aria-label={`${skill} hataayein`}
                onClick={() => onChange({ skills: skillsList.filter((s) => s !== skill) })}
                className="rounded-full hover:text-destructive"
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))}
          {skillsList.length === 0 && (
            <p className="text-sm text-muted-foreground">Abhi koi skill add nahi ki gayi.</p>
          )}
        </div>
        <div className="mt-4 flex gap-2">
          <Input
            value={skillDraft}
            placeholder="Jaise: Inverter setup"
            onChange={(e) => setSkillDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addSkill();
              }
            }}
          />
          <Button type="button" variant="secondary" onClick={addSkill}>
            <Plus className="size-4" /> Add
          </Button>
        </div>
      </Card>

      <Card className="p-6 shadow-card">
        <h2 className="font-display text-xl font-bold">Kaam ka dayra</h2>
        <div className="mt-5 space-y-3">
          <div className="flex items-center justify-between text-sm">
            <Label>Service radius</Label>
            <span className="font-medium">{profile.serviceRadiusKm} km</span>
          </div>
          <Slider
            min={2}
            max={40}
            step={1}
            value={[profile.serviceRadiusKm]}
            onValueChange={([v]) => onChange({ serviceRadiusKm: v ?? profile.serviceRadiusKm })}
          />
        </div>

        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <Label>Online status</Label>
              <p className="text-xs text-muted-foreground">Online rahenge to nayi booking milegi.</p>
            </div>
            <Switch
              checked={profile.isOnline}
              onCheckedChange={(v) => onChange({ isOnline: v })}
              aria-label="Online status"
            />
          </div>
          <div className="flex items-center justify-between gap-4">
            <div>
              <Label>Urgent kaam lenge?</Label>
              <p className="text-xs text-muted-foreground">Same-day emergency booking ke liye.</p>
            </div>
            <Switch
              checked={profile.acceptsUrgent}
              onCheckedChange={(v) => onChange({ acceptsUrgent: v })}
              aria-label="Urgent kaam"
            />
          </div>
        </div>
      </Card>
    </div>
  );
}
