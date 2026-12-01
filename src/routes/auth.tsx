import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import {
  CheckCircle2,
  HardHat,
  IndianRupee,
  Loader2,
  Lock,
  Mail,
  Shield,
  ShieldCheck,
  Sparkles,
  User,
  Wrench,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ApiError, getStoredUser, getToken, login, register } from "@/lib/api-client";
import { useTranslation } from "@/lib/i18n";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign In & Registration — KaryaSetu" },
      {
        name: "description",
        content:
          "Sign in to your KaryaSetu account or create a new profile — customer home service booking and worker partner portal.",
      },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const { t } = useTranslation();
  const navigate = useNavigate();

  useEffect(() => {
    if (getToken()) {
      const user = getStoredUser();
      const target = user?.role === "ADMIN" ? "/admin" : user?.role === "CUSTOMER" ? "/bookings" : "/labour";
      navigate({ to: target as any, replace: true });
    }
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SiteHeader />

      <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 py-10 flex items-center justify-center">
        {/* Split-Screen Container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 w-full max-w-5xl items-center">
          {/* Left Brand Visual & Trust Side (Desktop) */}
          <div className="hidden lg:flex lg:col-span-6 flex-col justify-between p-8 rounded-3xl bg-linear-to-br from-primary to-primary/80 text-primary-foreground shadow-2xl min-h-[540px] relative overflow-hidden">
            <div className="space-y-4 relative z-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-md">
                <Sparkles className="size-3.5 text-accent" />
                <span>India's Verified Blue-Collar Platform</span>
              </div>

              <h2 className="font-display text-3xl font-extrabold tracking-tight leading-tight">
                A Safe &amp; Direct Bridge for All Skilled Services
              </h2>

              <p className="text-xs text-white/80 leading-relaxed">
                Connect directly with background-verified electricians, plumbers, carpenters, and technicians with transparent rates and Arrival OTP security.
              </p>
            </div>

            {/* Feature bullets */}
            <div className="space-y-3 py-6 relative z-10 text-xs">
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
                <ShieldCheck className="size-5 text-accent shrink-0" />
                <span>100% Aadhaar &amp; Skill Certificate Verification</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
                <IndianRupee className="size-5 text-accent shrink-0" />
                <span>Zero Advance Risk — Pay After Complete Satisfaction</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
                <Zap className="size-5 text-accent shrink-0" />
                <span>Direct In-Booking Chat &amp; Live Tracking</span>
              </div>
            </div>

            <div className="border-t border-white/15 pt-4 text-[11px] text-white/70 relative z-10 flex items-center justify-between">
              <span>Trusted by 10,000+ Households</span>
              <span>Indore &bull; Bhopal &bull; Ujjain &bull; Dewas</span>
            </div>
          </div>

          {/* Right Form Side */}
          <div className="lg:col-span-6 w-full max-w-md mx-auto space-y-4">
            <div className="text-center lg:text-left space-y-1">
              <span className="lg:hidden mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md mb-2">
                <HardHat className="size-6 text-accent" />
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                KaryaSetu Portal
              </h1>
              <p className="text-xs text-muted-foreground">
                Sign in to your account or register a new profile.
              </p>
            </div>

            <Card className="p-6 shadow-card border-border/80 rounded-3xl bg-card">
              <Tabs value={mode} onValueChange={(val) => setMode(val as "login" | "signup")}>
                <TabsList className="w-full grid grid-cols-2 h-10 rounded-xl bg-muted/60 p-1">
                  <TabsTrigger value="login" className="text-xs font-semibold rounded-lg">Sign In</TabsTrigger>
                  <TabsTrigger value="signup" className="text-xs font-semibold rounded-lg">Create Account</TabsTrigger>
                </TabsList>
                <div className="mt-5">
                  <AuthForm key={mode} mode={mode} />
                </div>
              </Tabs>
            </Card>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<"CUSTOMER" | "LABOUR">("CUSTOMER");
  const [busy, setBusy] = useState(false);

  const handleRedirect = (userRole?: string) => {
    if (userRole === "ADMIN") {
      navigate({ to: "/admin" as any, replace: true });
    } else if (userRole === "LABOUR") {
      navigate({ to: "/labour", replace: true });
    } else {
      navigate({ to: "/bookings" as any, replace: true });
    }
  };

  const handleQuickLogin = async (demoEmail: string, label: string) => {
    setBusy(true);
    try {
      const res = await login(demoEmail, "password123");
      toast.success(`Signed in as ${label}`);
      handleRedirect(res?.user?.role);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Failed to sign in";
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      if (mode === "signup") {
        const res = await register({ email, password, fullName, role, phone });
        toast.success("Account created successfully! Welcome to KaryaSetu.");
        handleRedirect(res?.user?.role);
      } else {
        const res = await login(email, password);
        toast.success("Signed in successfully!");
        handleRedirect(res?.user?.role);
      }
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Authentication error";
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* 1-Click Quick Demo Accounts */}
      {mode === "login" && (
        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-3.5 text-xs space-y-2.5">
          <div className="flex items-center gap-1.5 font-bold text-primary">
            <Sparkles className="size-3.5" /> 1-Click Demo Accounts:
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 text-xs bg-background rounded-xl justify-start gap-1.5 font-semibold hover:border-primary/50"
              disabled={busy}
              onClick={() => handleQuickLogin("customer@karyasetu.co", "Customer (Sandeep)")}
            >
              <User className="size-3 text-emerald-600" /> Customer
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 text-xs bg-background rounded-xl justify-start gap-1.5 font-semibold hover:border-primary/50"
              disabled={busy}
              onClick={() => handleQuickLogin("ramu.electrician@karyasetu.co", "Worker (Ramu)")}
            >
              <Wrench className="size-3 text-amber-600" /> Worker (Ramu)
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 text-xs bg-background rounded-xl justify-start gap-1.5 font-semibold hover:border-primary/50"
              disabled={busy}
              onClick={() => handleQuickLogin("admin@karyasetu.co", "Super Admin")}
            >
              <Shield className="size-3 text-primary" /> Super Admin
            </Button>
          </div>
        </div>
      )}

      <form onSubmit={submit} className="space-y-3.5">
        {mode === "signup" && (
          <>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Select Account Type</Label>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={role === "CUSTOMER" ? "default" : "outline"}
                  className="text-xs h-9 rounded-xl font-semibold"
                  onClick={() => setRole("CUSTOMER")}
                >
                  <User className="size-3.5 mr-1" /> Customer (Hire)
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={role === "LABOUR" ? "default" : "outline"}
                  className="text-xs h-9 rounded-xl font-semibold"
                  onClick={() => setRole("LABOUR")}
                >
                  <Wrench className="size-3.5 mr-1" /> Worker Partner
                </Button>
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="s-name" className="text-xs">Full Name</Label>
              <Input
                id="s-name"
                required
                placeholder="e.g. Ramu Lal Sharma"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={busy}
                className="text-xs h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="s-phone" className="text-xs">Phone Number</Label>
              <Input
                id="s-phone"
                placeholder="+91 98260 XXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={busy}
                className="text-xs h-10 rounded-xl"
              />
            </div>
          </>
        )}

        <div className="space-y-1">
          <Label htmlFor="auth-email" className="text-xs">Email Address</Label>
          <div className="relative">
            <Mail className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="auth-email"
              type="email"
              required
              placeholder="user@karyasetu.co"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={busy}
              className="text-xs h-10 pl-9 rounded-xl"
            />
          </div>
        </div>

        <div className="space-y-1">
          <Label htmlFor="auth-pass" className="text-xs">Password</Label>
          <div className="relative">
            <Lock className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="auth-pass"
              type="password"
              required
              minLength={6}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={busy}
              className="text-xs h-10 pl-9 rounded-xl"
            />
          </div>
        </div>

        <Button
          type="submit"
          className="w-full text-xs font-bold h-10 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 shadow-md mt-2"
          disabled={busy}
        >
          {busy ? <Loader2 className="size-4 animate-spin mr-1.5" /> : null}
          {mode === "signup" ? "Create Account" : "Sign In"}
        </Button>
      </form>
    </div>
  );
}
