import { Link } from "@tanstack/react-router";
import { HardHat, Heart, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/80 bg-card/80 text-muted-foreground text-xs">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Col */}
          <div className="space-y-3 md:col-span-1">
            <Link to="/" className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
                <HardHat className="size-4 text-accent" />
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-foreground">
                Karya<span className="text-primary">Setu</span>
              </span>
            </Link>
            <p className="text-xs text-muted-foreground leading-relaxed">
              India's verified blue-collar and skilled services marketplace connecting households with licensed electricians, plumbers, carpenters, and technicians.
            </p>
            <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <ShieldCheck className="size-3.5 text-emerald-600" />
              <span>100% Background Verified</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-2.5">
            <span className="font-bold uppercase tracking-wider text-foreground text-[11px]">Popular Trades</span>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/search" search={{ category: "electrician" } as any} className="hover:text-primary transition-colors">
                  Electricians on Demand
                </Link>
              </li>
              <li>
                <Link to="/search" search={{ category: "plumber" } as any} className="hover:text-primary transition-colors">
                  Plumbers &amp; Pipe Fitters
                </Link>
              </li>
              <li>
                <Link to="/search" search={{ category: "carpenter" } as any} className="hover:text-primary transition-colors">
                  Carpenters &amp; Woodwork
                </Link>
              </li>
              <li>
                <Link to="/search" search={{ category: "painter" } as any} className="hover:text-primary transition-colors">
                  Wall Painters &amp; Putty
                </Link>
              </li>
              <li>
                <Link to="/search" search={{ category: "ac_technician" } as any} className="hover:text-primary transition-colors">
                  AC &amp; Appliance Mechanics
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform Panels */}
          <div className="space-y-2.5">
            <span className="font-bold uppercase tracking-wider text-foreground text-[11px]">Platform Panels</span>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/search" className="hover:text-primary transition-colors">
                  Find &amp; Book Workers
                </Link>
              </li>
              <li>
                <Link to={"/stores" as any} className="hover:text-primary transition-colors">
                  Cashback Stores
                </Link>
              </li>
              <li>
                <Link to={"/bookings" as any} className="hover:text-primary transition-colors">
                  Customer Portal &amp; Orders
                </Link>
              </li>
              <li>
                <Link to="/labour" className="hover:text-primary transition-colors">
                  Worker Partner Desk
                </Link>
              </li>
              <li>
                <Link to={"/admin" as any} className="hover:text-primary transition-colors">
                  Super Admin 360° Control
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-primary transition-colors">
                  How KaryaSetu Works
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Operating Cities */}
          <div className="space-y-2.5">
            <span className="font-bold uppercase tracking-wider text-foreground text-[11px]">Contact &amp; Coverage</span>
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <MapPin className="size-3.5 text-primary shrink-0" />
                <span>Indore, Bhopal, Ujjain, Dewas, MP</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="size-3.5 text-primary shrink-0" />
                <span>support@karyasetu.co</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="size-3.5 text-primary shrink-0" />
                <span>+91 (0731) 498-8000</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px]">
          <p>&copy; {new Date().getFullYear()} KaryaSetu Co. (karyasetu.co). All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="hover:text-primary cursor-pointer">Privacy Policy</span>
            <span className="hover:text-primary cursor-pointer">Terms of Service</span>
            <span className="hover:text-primary cursor-pointer">Security &amp; Safety</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
