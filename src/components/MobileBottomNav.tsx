import React from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { CalendarCheck, HardHat, Home, Search, Shield, Store, User, Wrench } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export function MobileBottomNav() {
  const { user } = useAuth();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const getPortalLink = () => {
    if (user?.role === "ADMIN") return { to: "/admin", label: "Admin", icon: Shield };
    if (user?.role === "LABOUR") return { to: "/labour", label: "Portal", icon: Wrench };
    return { to: "/bookings", label: "Bookings", icon: CalendarCheck };
  };

  const portal = getPortalLink();
  const PortalIcon = portal.icon;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-card/95 backdrop-blur-lg border-t border-border/80 px-2 py-1.5 shadow-lift">
      <div className="flex items-center justify-around">
        <Link
          to="/"
          className={`flex flex-col items-center py-1 px-3 rounded-xl transition-all ${
            currentPath === "/" ? "text-primary font-bold scale-105" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Home className="size-5" />
          <span className="text-[10px] mt-0.5">Home</span>
        </Link>

        <Link
          to="/search"
          className={`flex flex-col items-center py-1 px-3 rounded-xl transition-all ${
            currentPath === "/search" ? "text-primary font-bold scale-105" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Search className="size-5" />
          <span className="text-[10px] mt-0.5">Khojein</span>
        </Link>

        <Link
          to={"/stores" as any}
          className={`flex flex-col items-center py-1 px-3 rounded-xl transition-all ${
            currentPath === "/stores" ? "text-primary font-bold scale-105" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Store className="size-5" />
          <span className="text-[10px] mt-0.5">Stores</span>
        </Link>

        <Link
          to={"/bookings" as any}
          className={`flex flex-col items-center py-1 px-3 rounded-xl transition-all ${
            currentPath === "/bookings" ? "text-primary font-bold scale-105" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <CalendarCheck className="size-5" />
          <span className="text-[10px] mt-0.5">Bookings</span>
        </Link>

        {user?.role === "LABOUR" ? (
          <Link
            to="/labour"
            className={`flex flex-col items-center py-1 px-3 rounded-xl transition-all ${
              currentPath === "/labour" ? "text-accent font-bold scale-105" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Wrench className="size-5 text-accent" />
            <span className="text-[10px] mt-0.5 font-semibold text-accent">Portal</span>
          </Link>
        ) : user?.role === "ADMIN" ? (
          <Link
            to={"/admin" as any}
            className={`flex flex-col items-center py-1 px-3 rounded-xl transition-all ${
              currentPath === "/admin" ? "text-primary font-bold scale-105" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Shield className="size-5" />
            <span className="text-[10px] mt-0.5">Admin</span>
          </Link>
        ) : (
          <Link
            to="/how-it-works"
            className={`flex flex-col items-center py-1 px-3 rounded-xl transition-all ${
              currentPath === "/how-it-works" ? "text-primary font-bold scale-105" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <HardHat className="size-5" />
            <span className="text-[10px] mt-0.5">Help</span>
          </Link>
        )}

        <Link
          to="/auth"
          className={`flex flex-col items-center py-1 px-3 rounded-xl transition-all ${
            currentPath === "/auth" ? "text-primary font-bold scale-105" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <User className="size-5" />
          <span className="text-[10px] mt-0.5">{user ? user.fullName.split(" ")[0] : "Login"}</span>
        </Link>
      </div>
    </nav>
  );
}
