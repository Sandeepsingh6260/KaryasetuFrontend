import { Link, useNavigate } from "@tanstack/react-router";
import {
  CalendarCheck,
  ChevronDown,
  HardHat,
  LogOut,
  MapPin,
  Menu,
  Shield,
  Sparkles,
  User,
  Wrench,
  Search,
  CheckCircle2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { NotificationMenu } from "@/components/notifications/NotificationMenu";
import { login } from "@/lib/api-client";
import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import { useTranslation } from "@/lib/i18n";

export function SiteHeader() {
  const [selectedCity, setSelectedCity] = useState("Indore, MP");
  const { user, signOut: clearSession } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const signOut = () => {
    clearSession();
    toast.success("Signed out successfully");
    navigate({ to: "/auth", replace: true });
  };

  const switchAccount = async (email: string, roleName: string, path: string) => {
    try {
      await login(email, "password123");
      toast.success(`Switched to ${roleName}`);
      navigate({ to: path as any });
    } catch {
      toast.error("Failed to switch account");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-card/90 backdrop-blur-md transition-all shadow-xs">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Brand Logo & City Picker */}
        <div className="flex items-center gap-3 sm:gap-5">
          <Link to="/" className="flex items-center gap-2.5 group">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm group-hover:scale-105 transition-transform">
              <HardHat className="size-5 text-accent" />
            </span>
            <span className="font-display text-xl font-bold tracking-tight text-foreground">
              Karya<span className="text-primary">Setu</span>
            </span>
          </Link>

          {/* Location Chip */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted/60 hover:bg-muted text-xs font-medium text-foreground transition-colors border border-border/60">
                <MapPin className="size-3.5 text-primary shrink-0" />
                <span>{selectedCity}</span>
                <ChevronDown className="size-3 text-muted-foreground ml-0.5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-44 text-xs bg-card border-border shadow-lg">
              <DropdownMenuLabel className="text-[11px] text-muted-foreground font-normal">
                {t("city.select", "Select City")}
              </DropdownMenuLabel>
              {["Indore, MP", "Bhopal, MP", "Ujjain, MP", "Dewas, MP", "Jabalpur, MP"].map((c) => (
                <DropdownMenuItem key={c} onClick={() => setSelectedCity(c)} className="cursor-pointer">
                  {c}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          <Link
            to="/"
            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary hover:bg-primary/5"
            activeProps={{ className: "text-primary font-bold bg-primary/10" }}
            activeOptions={{ exact: true }}
          >
            {t("nav.home", "Home")}
          </Link>
          <Link
            to="/search"
            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary hover:bg-primary/5"
            activeProps={{ className: "text-primary font-bold bg-primary/10" }}
          >
            {t("nav.explore", "Find Workers")}
          </Link>
          <Link
            to={"/stores" as any}
            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary hover:bg-primary/5"
            activeProps={{ className: "text-primary font-bold bg-primary/10" }}
          >
            {t("nav.stores", "Cashback Stores")}
          </Link>
          <Link
            to={"/bookings" as any}
            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary hover:bg-primary/5"
            activeProps={{ className: "text-primary font-bold bg-primary/10" }}
          >
            {t("nav.myBookings", "My Bookings")}
          </Link>
          <Link
            to="/how-it-works"
            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary hover:bg-primary/5"
            activeProps={{ className: "text-primary font-bold bg-primary/10" }}
          >
            {t("nav.howItWorks", "How It Works")}
          </Link>
          {user?.role === "LABOUR" && (
            <Link
              to="/labour"
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-amber-600 bg-amber-500/10 hover:bg-amber-500/20"
              activeProps={{ className: "font-bold shadow-xs" }}
            >
              {t("nav.workerPortal", "Worker Desk")}
            </Link>
          )}
          {user?.role === "ADMIN" && (
            <Link
              to={"/admin" as any}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold text-primary bg-primary/10 hover:bg-primary/20"
              activeProps={{ className: "font-bold shadow-xs" }}
            >
              {t("nav.adminDesk", "Super Admin")}
            </Link>
          )}
        </nav>

        {/* Right Actions, Language Switcher & Quick Demo Switcher */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Global Language Selector */}
          <LanguageSwitcher />

          {/* Quick Demo Switcher */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs gap-1.5 bg-muted/30 border-border/80 hover:border-primary/50"
              >
                <Sparkles className="size-3.5 text-amber-500" />
                <span className="font-semibold text-foreground hidden sm:inline">
                  {user ? (user.role === "LABOUR" ? "Worker" : user.role === "ADMIN" ? "Admin" : "Customer") : "Demo Roles"}
                </span>
                <ChevronDown className="size-3 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 text-xs bg-card border-border shadow-xl">
              <DropdownMenuLabel className="text-[11px] text-muted-foreground font-normal">
                1-Click Quick Demo Roles
              </DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => switchAccount("customer@karyasetu.co", "Customer (Sandeep)", "/bookings")}
                className="gap-2.5 cursor-pointer py-2"
              >
                <div className="size-7 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
                  <User className="size-3.5" />
                </div>
                <div>
                  <div className="font-semibold text-foreground">Customer Mode</div>
                  <div className="text-[10px] text-muted-foreground">Book workers &amp; live pay</div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => switchAccount("ramu.electrician@karyasetu.co", "Worker (Ramu)", "/labour")}
                className="gap-2.5 cursor-pointer py-2"
              >
                <div className="size-7 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
                  <Wrench className="size-3.5" />
                </div>
                <div>
                  <div className="font-semibold text-foreground">Worker (Ramu)</div>
                  <div className="text-[10px] text-muted-foreground">Job requests &amp; rate card</div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => switchAccount("admin@karyasetu.co", "Super Admin", "/admin")}
                className="gap-2.5 cursor-pointer py-2"
              >
                <div className="size-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold">
                  <Shield className="size-3.5" />
                </div>
                <div>
                  <div className="font-semibold text-foreground">Super Admin</div>
                  <div className="text-[10px] text-muted-foreground">360° Operations &amp; KYC</div>
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Notifications Bell */}
          <NotificationMenu />

          {/* User Auth state */}
          {user ? (
            <div className="hidden sm:flex items-center gap-1.5">
              <Button variant="ghost" size="sm" className="h-8 text-xs font-semibold" asChild>
                <Link to={user.role === "CUSTOMER" ? ("/bookings" as any) : user.role === "ADMIN" ? ("/admin" as any) : "/labour"}>
                  {user.fullName ? user.fullName.split(" ")[0] : "Account"}
                </Link>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 text-muted-foreground hover:text-destructive"
                onClick={signOut}
                title="Sign Out"
              >
                <LogOut className="size-4" />
              </Button>
            </div>
          ) : (
            <Button size="sm" className="h-8 text-xs bg-primary text-primary-foreground font-semibold px-4 shadow-sm hover:bg-primary/90" asChild>
              <Link to="/auth">{t("nav.login", "Login / Sign Up")}</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
