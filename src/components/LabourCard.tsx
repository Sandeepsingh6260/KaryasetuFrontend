import React from "react";
import { BadgeCheck, Clock, MapPin, ShieldCheck, Sparkles, Star, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { categoryById, formatINR } from "@/lib/karyasetu-data";
import { type ApiLabourListing } from "@/lib/api-client";

interface LabourCardProps {
  labour: ApiLabourListing;
  onBook?: (labour: ApiLabourListing) => void;
  onViewProfile?: (labour: ApiLabourListing) => void;
}

export function LabourCard({ labour, onBook, onViewProfile }: LabourCardProps) {
  const category = categoryById(labour.categoryId);
  const Icon = category?.icon;

  return (
    <Card className="gap-0 overflow-hidden p-5 shadow-card border-border/80 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift bg-card rounded-2xl flex flex-col justify-between group">
      <div>
        {/* Top Header Row */}
        <div className="flex items-start gap-3.5">
          {/* Avatar with Online + Verified Status Ring */}
          <div
            className="relative cursor-pointer shrink-0"
            onClick={() => onViewProfile && onViewProfile(labour)}
          >
            <div className="size-16 rounded-2xl overflow-hidden border-2 border-primary/20 bg-muted/40 shadow-xs">
              {labour.avatarUrl ? (
                <img
                  src={labour.avatarUrl}
                  alt={labour.name}
                  className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="size-full bg-primary-soft text-primary flex items-center justify-center font-display text-xl font-bold">
                  {labour.name.charAt(0)}
                </div>
              )}
            </div>
            {/* Status dot */}
            <span
              className={`absolute -bottom-1 -right-1 size-4 rounded-full border-2 border-card ${
                labour.isOnline ? "bg-success" : "bg-muted-foreground"
              }`}
              title={labour.isOnline ? "Online & Available" : "Offline"}
            />
          </div>

          {/* Details */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1">
              <div
                className="flex items-center gap-1.5 cursor-pointer min-w-0"
                onClick={() => onViewProfile && onViewProfile(labour)}
              >
                <h3 className="truncate text-base font-bold text-foreground group-hover:text-primary transition-colors font-display">
                  {labour.name}
                </h3>
                {labour.isVerified && (
                  <BadgeCheck className="size-4 shrink-0 text-success" title="100% KYC Verified" />
                )}
              </div>
            </div>

            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground capitalize font-medium">
              {Icon && <Icon className="size-3.5 text-primary" />}
              {category?.name || labour.categoryId} · {labour.experienceYears} saal anubhav
            </p>

            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <MapPin className="size-3 text-muted-foreground" />
                {labour.area || "Indore"} ({labour.distanceKm} km)
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 font-semibold text-foreground bg-accent-soft text-accent-foreground px-1.5 py-0.5 rounded-md text-[11px]">
                <Star className="size-3 fill-accent text-accent" />
                {labour.rating} ({labour.jobsDone})
              </span>
            </div>
          </div>
        </div>

        {/* Available Today Chip & Rate Badges */}
        <div className="mt-3.5 flex items-center justify-between py-2 px-3 rounded-xl bg-muted/40 border border-border/60">
          <div className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-success animate-pulse" />
            <span className="text-[11px] font-semibold text-success">Available Today</span>
          </div>
          <div className="text-right">
            <span className="text-xs font-bold text-foreground">
              {formatINR(labour.visitCharge || 120)}
            </span>
            <span className="text-[10px] text-muted-foreground ml-1">visit / {formatINR(labour.dailyRate)} din</span>
          </div>
        </div>

        {/* Skills Tags */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {labour.skills.slice(0, 3).map((skill) => (
            <Badge
              key={skill}
              variant="secondary"
              className="font-medium text-[10px] px-2 py-0.5 bg-muted/60 text-muted-foreground border-border/40"
            >
              {skill}
            </Badge>
          ))}
          {labour.skills.length > 3 && (
            <span className="text-[10px] text-muted-foreground self-center">
              +{labour.skills.length - 3} more
            </span>
          )}
        </div>
      </div>

      {/* Action CTA Buttons */}
      <div className="mt-4 flex items-center gap-2 pt-3 border-t border-border/70">
        {onViewProfile && (
          <Button
            variant="outline"
            size="sm"
            className="text-xs h-9 flex-1 rounded-xl font-semibold border-border hover:bg-muted"
            onClick={() => onViewProfile(labour)}
          >
            Profile Dekhein
          </Button>
        )}
        <Button
          size="sm"
          className="text-xs h-9 flex-1 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 font-semibold shadow-sm gap-1.5"
          disabled={!labour.isOnline}
          onClick={() => onBook && onBook(labour)}
        >
          <Zap className="size-3.5 text-accent" />
          {labour.isOnline ? "Book Karein" : "Offline"}
        </Button>
      </div>
    </Card>
  );
}
