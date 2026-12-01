import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  HardHat,
  Menu,
  X,
  LogOut,
  ChevronDown,
  Sparkles,
  MapPin,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { login } from "@/lib/api-client";
import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import { NotificationMenu } from "@/components/notifications/NotificationMenu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export interface NavItemDef {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: string | number;
  badgeColor?: string;
}

interface EnterpriseAppShellProps {
  panelTitle: string;
  roleBadge: string;
  navItems: NavItemDef[];
  activeNavId: string;
  onNavSelect: (id: string) => void;
  children: React.ReactNode;
}

export function EnterpriseAppShell({
  panelTitle,
  roleBadge,
  navItems,
  activeNavId,
  onNavSelect,
  children,
}: EnterpriseAppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState("Indore, MP");
  const { user, signOut: clearSession } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    function handleResize() {
      if (window.innerWidth >= 768) setSidebarOpen(false);
    }
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleSignOut = () => {
    clearSession();
    toast.success("Signed out successfully");
    navigate({ to: "/auth", replace: true });
  };

  const switchAccount = async (email: string, roleLabel: string, targetPath: string) => {
    try {
      await login(email, "password123");
      toast.success(`Switched to ${roleLabel}`);
      navigate({ to: targetPath as any });
    } catch {
      toast.error("Failed to switch account");
    }
  };

  return (
    <div className="min-h-screen bg-muted/30 text-foreground flex flex-col">
      {/* Fixed TopBar (60px) */}
      <header className="fixed top-0 left-0 right-0 h-[60px] bg-card/95 backdrop-blur-md border-b border-border/80 z-40 flex items-center justify-between px-3 sm:px-6 transition-all">
        {/* Left: Mobile Menu Toggle + Logo + Panel Badge */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen((o) => !o)}
            className="md:hidden p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label="Toggle Navigation"
          >
            {sidebarOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>

          <Link to="/" className="flex items-center gap-2.5 group">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs group-hover:scale-105 transition-transform">
              <HardHat className="size-4.5 text-accent" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-foreground hidden sm:inline">
              Karya<span className="text-primary">Setu</span>
            </span>
          </Link>

          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-bold tracking-wide border border-primary/20">
            {roleBadge}
          </span>
        </div>

        {/* Center: City Selector */}
        <div className="hidden lg:flex items-center">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted/60 hover:bg-muted text-xs font-medium text-foreground transition-colors border border-border/60">
                <MapPin className="size-3.5 text-primary shrink-0" />
                <span>{selectedCity}</span>
                <ChevronDown className="size-3 text-muted-foreground ml-0.5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" className="w-44 text-xs bg-card border-border shadow-lg">
              <DropdownMenuLabel className="text-[11px] text-muted-foreground font-normal">
                Select Service City
              </DropdownMenuLabel>
              {["Indore, MP", "Bhopal, MP", "Ujjain, MP", "Dewas, MP", "Jabalpur, MP"].map((c) => (
                <DropdownMenuItem key={c} onClick={() => setSelectedCity(c)} className="cursor-pointer">
                  {c}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Right: Language Switcher, Quick Switcher, Notifications & Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Global Language Switcher */}
          <LanguageSwitcher />

          {/* Quick Demo Role Switcher */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs gap-1.5 bg-muted/30 border-border/80 hover:border-primary/50"
              >
                <Sparkles className="size-3.5 text-amber-500" />
                <span className="font-semibold text-foreground hidden sm:inline">Role Switcher</span>
                <ChevronDown className="size-3 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 text-xs bg-card border-border shadow-xl">
              <DropdownMenuLabel className="text-[11px] text-muted-foreground font-normal">
                1-Click Quick Demo Switch
              </DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => switchAccount("admin@karyasetu.co", "Super Admin", "/admin")}
                className="gap-2.5 cursor-pointer py-2"
              >
                <div className="size-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold">
                  <ShieldCheck className="size-3.5" />
                </div>
                <div>
                  <div className="font-semibold text-foreground">Super Admin</div>
                  <div className="text-[10px] text-muted-foreground">360° Operations &amp; KYC</div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => switchAccount("ramu.electrician@karyasetu.co", "Worker (Ramu)", "/labour")}
                className="gap-2.5 cursor-pointer py-2"
              >
                <div className="size-7 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
                  <HardHat className="size-3.5" />
                </div>
                <div>
                  <div className="font-semibold text-foreground">Worker (Ramu)</div>
                  <div className="text-[10px] text-muted-foreground">Job queue &amp; OTP timeline</div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => switchAccount("customer@karyasetu.co", "Customer (Sandeep)", "/bookings")}
                className="gap-2.5 cursor-pointer py-2"
              >
                <div className="size-7 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
                  <UserCheck className="size-3.5" />
                </div>
                <div>
                  <div className="font-semibold text-foreground">Customer Mode</div>
                  <div className="text-[10px] text-muted-foreground">Bookings &amp; address book</div>
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Notifications Bell */}
          <NotificationMenu />

          {/* User Profile Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 p-1 rounded-xl hover:bg-muted transition-colors">
                <div className="size-8 rounded-xl bg-primary text-primary-foreground font-bold flex items-center justify-center text-xs shadow-xs">
                  {user?.fullName ? user.fullName[0].toUpperCase() : "U"}
                </div>
                <div className="hidden sm:block text-left">
                  <div className="text-xs font-bold leading-none text-foreground">
                    {user?.fullName?.split(" ")[0] || "Account"}
                  </div>
                  <div className="text-[10px] text-muted-foreground capitalize mt-0.5">
                    {user?.role?.toLowerCase() || "user"}
                  </div>
                </div>
                <ChevronDown className="size-3 text-muted-foreground hidden sm:block" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52 text-xs bg-card border-border shadow-xl">
              <DropdownMenuLabel className="font-normal">
                <div className="font-bold text-foreground">{user?.fullName || "User Account"}</div>
                <div className="text-[10px] text-muted-foreground truncate">{user?.email}</div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild className="cursor-pointer">
                <Link to="/">Go to Public Website</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="cursor-pointer">
                <Link to={"/bookings" as any}>Customer Bookings</Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut} className="text-destructive cursor-pointer gap-2">
                <LogOut className="size-3.5" />
                <span>Sign Out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-xs z-40 md:hidden animate-in fade-in duration-200"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar (Desktop Fixed w-56 & Mobile Slide-over Drawer) */}
      <aside
        className={`fixed top-[60px] bottom-0 left-0 w-56 bg-card border-r border-border/80 z-40 flex flex-col justify-between transition-transform duration-200 ease-in-out md:translate-x-0 ${
          sidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="p-3 space-y-1 overflow-y-auto flex-1">
          <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            {panelTitle}
          </div>
          {navItems.map((item) => {
            const isActive = activeNavId === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavSelect(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all select-none ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-xs font-bold"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <span className={isActive ? "text-primary-foreground" : "text-primary shrink-0"}>
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span
                    className={`ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      isActive
                        ? "bg-primary-foreground/20 text-primary-foreground"
                        : item.badgeColor || "bg-primary/10 text-primary"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom Panel Status / Back Link */}
        <div className="p-3 border-t border-border/80 bg-muted/20">
          <Link
            to="/"
            className="flex items-center justify-between p-2 rounded-xl text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <span>&larr; Back to Main Site</span>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="md:ml-56 pt-[60px] flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto animate-in fade-in duration-200">
        {children}
      </main>
    </div>
  );
}
