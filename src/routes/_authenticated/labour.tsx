import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  HardHat,
  IndianRupee,
  Lock,
  MapPin,
  MessageSquare,
  Phone,
  Power,
  RefreshCw,
  Send,
  Shield,
  ShieldCheck,
  Star,
  User,
  Users,
  Wrench,
  XCircle,
  AlertTriangle,
  Zap,
  ArrowRight,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { EnterpriseAppShell, NavItemDef } from "@/components/layout/EnterpriseAppShell";
import { StatCard } from "@/components/common/StatCard";
import { TableCard } from "@/components/common/TableCard";
import { WorkerOnboardingWizard } from "@/components/worker/WorkerOnboardingWizard";
import { ChatDrawer } from "@/components/chat/ChatDrawer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "@/lib/i18n";
import {
  getLabourPortal,
  saveLabourProfile,
  getLabourJobs,
  acceptJob,
  rejectJob,
  verifyJobOtp,
  completeJob,
  getLabourWallet,
  requestWithdrawal,
} from "@/lib/api-client";

export const Route = createFileRoute("/_authenticated/labour")({
  head: () => ({
    meta: [
      { title: "Worker Operations Desk — KaryaSetu" },
      {
        name: "description",
        content: "Worker portal for job requests, active job timeline with OTP verification, KYC status, and wallet payouts.",
      },
    ],
  }),
  component: WorkerPortalPage,
});

export function WorkerPortalPage() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState("overview");
  const [loading, setLoading] = useState(true);

  // Portal State
  const [profile, setProfile] = useState<any>(null);
  const [jobs, setJobs] = useState<any[]>([]);
  const [walletData, setWalletData] = useState<any>({ wallet: { balance: 3200, totalEarned: 31200 }, transactions: [] });
  const [kycDocs, setKycDocs] = useState<any[]>([]);

  // OTP Verification modal state
  const [selectedJobForOtp, setSelectedJobForOtp] = useState<any | null>(null);
  const [inputOtp, setInputOtp] = useState("");
  const [selectedJobForChat, setSelectedJobForChat] = useState<any | null>(null);

  // Withdrawal state
  const [withdrawAmount, setWithdrawAmount] = useState(1000);
  const [withdrawUpi, setWithdrawUpi] = useState("ramulal@oksbi");

  const loadData = async () => {
    setLoading(true);
    try {
      const [portalData, jobsData, wData] = await Promise.all([
        getLabourPortal(),
        getLabourJobs(),
        getLabourWallet(),
      ]);
      setProfile(portalData.profile || {});
      setKycDocs(portalData.kycDocs || []);
      setJobs(jobsData || []);
      setWalletData(wData || { wallet: { balance: 0, totalEarned: 0 }, transactions: [] });
    } catch {
      toast.error("Failed to load worker portal data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleToggleOnline = async (checked: boolean) => {
    try {
      await saveLabourProfile({ ...profile, online: checked });
      setProfile((p: any) => ({ ...p, online: checked }));
      toast.success(checked ? "You are now ONLINE and visible to customers" : "You are now OFFLINE");
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleToggleUrgent = async (checked: boolean) => {
    try {
      await saveLabourProfile({ ...profile, acceptsUrgent: checked });
      setProfile((p: any) => ({ ...p, acceptsUrgent: checked }));
      toast.success(checked ? "Emergency / Urgent jobs enabled" : "Emergency jobs disabled");
    } catch {
      toast.error("Failed to update emergency settings");
    }
  };

  const handleAcceptJob = async (id: number) => {
    try {
      await acceptJob(id);
      toast.success("Job request accepted! Arrival OTP will be verified on site.");
      loadData();
    } catch {
      toast.error("Failed to accept job");
    }
  };

  const handleRejectJob = async (id: number) => {
    try {
      await rejectJob(id);
      toast.success("Job request declined");
      loadData();
    } catch {
      toast.error("Failed to decline job");
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJobForOtp) return;
    try {
      await verifyJobOtp(selectedJobForOtp.id, inputOtp);
      toast.success("Arrival OTP verified successfully! Job status moved to IN_PROGRESS.");
      setSelectedJobForOtp(null);
      setInputOtp("");
      loadData();
    } catch (err: any) {
      toast.error(err?.message || "Invalid OTP code entered");
    }
  };

  const handleCompleteJob = async (id: number) => {
    try {
      await completeJob(id);
      toast.success("Job marked COMPLETED! Earnings credited directly to your wallet.");
      loadData();
    } catch {
      toast.error("Failed to complete job");
    }
  };

  const handleWithdrawalRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await requestWithdrawal(withdrawAmount, withdrawUpi);
      toast.success(`Withdrawal request for ₹${withdrawAmount} submitted to Super Admin.`);
      loadData();
    } catch (err: any) {
      toast.error(err?.message || "Failed to process withdrawal");
    }
  };

  const requestedJobs = jobs.filter((j) => j.status === "REQUESTED");
  const activeTimelineJobs = jobs.filter((j) => ["ACCEPTED", "IN_PROGRESS"].includes(j.status));

  const navItems: NavItemDef[] = [
    { id: "overview", label: "Dashboard Overview", icon: <Wrench className="size-4" /> },
    { id: "requests", label: "Job Requests", icon: <Clock className="size-4" />, badge: requestedJobs.length, badgeColor: "bg-amber-500 text-white" },
    { id: "timeline", label: "Active Timeline & OTP", icon: <Lock className="size-4" />, badge: activeTimelineJobs.length },
    { id: "onboarding", label: "Onboarding & KYC", icon: <ShieldCheck className="size-4" /> },
    { id: "wallet", label: "Wallet & Payouts", icon: <CreditCard className="size-4" /> },
    { id: "reviews", label: "Customer Reviews", icon: <Star className="size-4" /> },
  ];

  return (
    <EnterpriseAppShell
      panelTitle="Worker Operations"
      roleBadge="Worker Partner"
      navItems={navItems}
      activeNavId={activeNav}
      onNavSelect={setActiveNav}
    >
      <div className="space-y-6">
        {/* Top Worker Status Header */}
        <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={
                profile?.avatarUrl ||
                "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=300&q=80"
              }
              alt={profile?.name || "Worker"}
              className="size-16 rounded-2xl object-cover border border-border shadow-xs"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-xl sm:text-2xl font-bold text-foreground">
                  {profile?.name || "Ramu Lal Sharma"}
                </h1>
                {profile?.verified && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 text-xs font-bold border border-emerald-500/20">
                    <ShieldCheck className="size-3.5" />
                    Verified Pro
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground capitalize mt-0.5">
                {profile?.categoryId || "Electrician"} &bull; {profile?.city || "Indore"} &bull; Trust Score:{" "}
                <span className="font-bold text-primary">{profile?.verifiedScore || 96}%</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2 lg:pt-0 border-t lg:border-t-0 border-border/60">
            {/* Online Status Toggle */}
            <div className="flex items-center gap-2.5 p-2 px-3 rounded-2xl bg-muted/40 border border-border">
              <span className="text-xs font-bold text-foreground">
                {profile?.online ? "Online & Ready" : "Offline"}
              </span>
              <Switch checked={profile?.online ?? true} onCheckedChange={handleToggleOnline} />
            </div>

            {/* Accepts Urgent Toggle */}
            <div className="flex items-center gap-2.5 p-2 px-3 rounded-2xl bg-muted/40 border border-border">
              <span className="text-xs font-bold text-foreground">Urgent Jobs</span>
              <Switch checked={profile?.acceptsUrgent ?? true} onCheckedChange={handleToggleUrgent} />
            </div>

            <Button variant="outline" size="sm" onClick={loadData} className="text-xs h-9">
              <RefreshCw className="size-3.5 mr-1" />
              Refresh
            </Button>
          </div>
        </div>

        {/* SECTION 1: OVERVIEW DASHBOARD */}
        {activeNav === "overview" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Available Balance"
                value={`₹${walletData.wallet.balance || 0}`}
                subtitle="Ready for UPI withdrawal"
                icon={<IndianRupee className="size-5" />}
                iconBgColor="bg-emerald-500/10 text-emerald-600"
                onClick={() => setActiveNav("wallet")}
              />
              <StatCard
                title="Lifetime Earnings"
                value={`₹${walletData.wallet.totalEarned || 0}`}
                subtitle="Completed jobs earnings"
                icon={<CreditCard className="size-5" />}
                iconBgColor="bg-primary/10 text-primary"
              />
              <StatCard
                title="Active Requests"
                value={requestedJobs.length}
                subtitle="Awaiting your acceptance"
                icon={<Clock className="size-5" />}
                iconBgColor="bg-amber-500/10 text-amber-600"
                onClick={() => setActiveNav("requests")}
              />
              <StatCard
                title="Customer Rating"
                value={`${profile?.rating || 4.9} ★`}
                subtitle={`${profile?.jobsDone || 48} total jobs`}
                icon={<Star className="size-5" />}
                iconBgColor="bg-amber-500/10 text-amber-500"
                onClick={() => setActiveNav("reviews")}
              />
            </div>

            {/* Profile Completeness & Quick Shortcuts */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 space-y-4">
                <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-foreground">Profile Completeness Score</h3>
                    <span className="font-mono text-sm font-bold text-emerald-600">95% Complete</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                    <div className="bg-emerald-500 h-3 rounded-full" style={{ width: "95%" }} />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    A fully verified profile with ITI certificate and trade skills receives 3x more customer bookings in your locality.
                  </p>
                </div>

                {/* Active Jobs Stream */}
                <TableCard
                  title="Today's Active Job Pipeline"
                  subtitle="Verify Arrival OTP before starting physical work on site"
                  action={
                    <Button size="sm" variant="outline" onClick={() => setActiveNav("timeline")} className="text-xs">
                      View Timeline
                    </Button>
                  }
                >
                  {activeTimelineJobs.length === 0 ? (
                    <div className="p-8 text-center text-xs text-muted-foreground">
                      No active jobs right now. Incoming requests will appear in your Job Requests queue.
                    </div>
                  ) : (
                    <table className="w-full text-xs text-left">
                      <thead className="bg-muted/40 border-b border-border text-muted-foreground font-bold">
                        <tr>
                          <th className="p-3.5">Booking #</th>
                          <th className="p-3.5">Customer &amp; Area</th>
                          <th className="p-3.5">Service Detail</th>
                          <th className="p-3.5">Status</th>
                          <th className="p-3.5 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60">
                        {activeTimelineJobs.map((j) => (
                          <tr key={j.id} className="hover:bg-muted/20">
                            <td className="p-3.5 font-mono font-bold text-primary">{j.bookingNumber}</td>
                            <td className="p-3.5">
                              <p className="font-bold text-foreground">{j.customerName}</p>
                              <p className="text-[11px] text-muted-foreground">{j.serviceAddress}</p>
                            </td>
                            <td className="p-3.5">
                              <p className="font-medium text-foreground line-clamp-1">{j.problemDescription}</p>
                              <p className="text-[11px] text-muted-foreground">₹{j.totalAmount}</p>
                            </td>
                            <td className="p-3.5">
                              <Badge className={j.status === "IN_PROGRESS" ? "bg-emerald-500/10 text-emerald-600 text-[10px]" : "bg-primary/10 text-primary text-[10px]"}>
                                {j.status}
                              </Badge>
                            </td>
                            <td className="p-3.5 text-right">
                              {j.status === "ACCEPTED" ? (
                                <Button
                                  size="sm"
                                  onClick={() => setSelectedJobForOtp(j)}
                                  className="bg-primary text-primary-foreground text-xs font-bold h-7"
                                >
                                  Verify OTP
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  onClick={() => handleCompleteJob(j.id)}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold h-7"
                                >
                                  Mark Complete
                                </Button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </TableCard>
              </div>

              {/* Right Side: Rate Card Snapshot */}
              <div className="lg:col-span-4 space-y-4">
                <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs space-y-4">
                  <h3 className="font-display text-base font-bold text-foreground">Your Active Rate Card</h3>
                  <div className="space-y-2.5 text-xs">
                    <div className="p-3 rounded-2xl bg-muted/40 border border-border/60 flex items-center justify-between">
                      <span className="text-muted-foreground font-semibold">Inspection Visit</span>
                      <span className="font-bold text-foreground">₹{profile?.visitCharge || 120}</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-muted/40 border border-border/60 flex items-center justify-between">
                      <span className="text-muted-foreground font-semibold">Half Day (4h)</span>
                      <span className="font-bold text-foreground">₹{profile?.halfDayRate || 380}</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-muted/40 border border-border/60 flex items-center justify-between">
                      <span className="text-muted-foreground font-semibold">Full Day (8h)</span>
                      <span className="font-bold text-foreground">₹{profile?.dailyRate || 650}</span>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveNav("onboarding")}
                    className="w-full text-xs font-bold"
                  >
                    Edit Rate Card &amp; Skills
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 2: JOB REQUESTS QUEUE */}
        {activeNav === "requests" && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <h3 className="font-display text-base font-bold text-foreground">Incoming Customer Job Requests</h3>
            {requestedJobs.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-border/80 bg-card p-12 text-center text-xs text-muted-foreground">
                No new pending job requests. Keep your status Online to receive nearby inquiries.
              </div>
            ) : (
              requestedJobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs space-y-4 hover:border-primary/40 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-primary">{job.bookingNumber}</span>
                        <span className="text-xs font-bold text-muted-foreground uppercase">&bull; {job.categoryId}</span>
                      </div>
                      <h4 className="font-display text-base font-bold text-foreground mt-0.5">
                        {job.problemDescription || "Home Service Call"}
                      </h4>
                      <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                        <MapPin className="size-3.5 text-primary shrink-0" />
                        {job.serviceAddress}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-xs text-muted-foreground block">Customer Quote</span>
                      <span className="font-display text-lg font-bold text-foreground">₹{job.totalAmount}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs p-3 rounded-2xl bg-muted/40">
                    <div>
                      <span className="text-muted-foreground">Customer:</span>{" "}
                      <span className="font-bold text-foreground">{job.customerName}</span> ({job.customerPhone})
                    </div>
                    <div>
                      <span className="text-muted-foreground">Scheduled Slot:</span>{" "}
                      <span className="font-bold text-foreground">{job.scheduledDate} &bull; {job.timeSlot}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRejectJob(job.id)}
                      className="text-xs text-destructive hover:bg-destructive/10"
                    >
                      Decline Request
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleAcceptJob(job.id)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5"
                    >
                      Accept Job
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* SECTION 3: ACTIVE TIMELINE & OTP */}
        {activeNav === "timeline" && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <h3 className="font-display text-base font-bold text-foreground">Active Jobs Execution Timeline</h3>
            {activeTimelineJobs.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-border/80 bg-card p-12 text-center text-xs text-muted-foreground">
                No active jobs currently in execution.
              </div>
            ) : (
              activeTimelineJobs.map((job) => (
                <div key={job.id} className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs space-y-6">
                  <div className="flex items-start justify-between border-b border-border/60 pb-3">
                    <div>
                      <span className="font-mono text-xs font-bold text-primary">{job.bookingNumber}</span>
                      <h4 className="font-display text-lg font-bold text-foreground mt-0.5">
                        {job.problemDescription}
                      </h4>
                      <p className="text-xs text-muted-foreground">{job.serviceAddress}</p>
                    </div>
                    <Badge className={job.status === "IN_PROGRESS" ? "bg-emerald-500/10 text-emerald-600" : "bg-primary/10 text-primary"}>
                      {job.status}
                    </Badge>
                  </div>

                  {/* Step Timeline */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className={`p-4 rounded-2xl border ${job.status === "ACCEPTED" ? "border-primary bg-primary/5" : "border-border bg-muted/20"}`}>
                      <span className="font-bold block mb-1">Step 1: Travel &amp; Reach</span>
                      <p className="text-muted-foreground">Navigate to customer address: {job.serviceAddress}</p>
                    </div>

                    <div className={`p-4 rounded-2xl border ${job.status === "ACCEPTED" ? "border-amber-500/50 bg-amber-500/10" : "border-emerald-500/30 bg-emerald-500/5"}`}>
                      <span className="font-bold block mb-1">Step 2: Customer Arrival OTP</span>
                      <p className="text-muted-foreground">
                        {job.status === "ACCEPTED"
                          ? "Ask customer for the 4-digit security OTP shown on their screen."
                          : "OTP Verified Successfully."}
                      </p>
                    </div>

                    <div className={`p-4 rounded-2xl border ${job.status === "IN_PROGRESS" ? "border-emerald-500 bg-emerald-500/10" : "border-border bg-muted/20"}`}>
                      <span className="font-bold block mb-1">Step 3: Complete &amp; Settle</span>
                      <p className="text-muted-foreground">Perform physical work and mark completed to receive payment.</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-border/60">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedJobForChat(job)}
                      className="text-xs gap-1.5"
                    >
                      <MessageSquare className="size-3.5 text-primary" />
                      Chat with Customer
                    </Button>

                    {job.status === "ACCEPTED" ? (
                      <Button
                        size="sm"
                        onClick={() => setSelectedJobForOtp(job)}
                        className="bg-primary text-primary-foreground font-bold text-xs gap-1.5"
                      >
                        <Lock className="size-3.5" />
                        Enter Customer OTP
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => handleCompleteJob(job.id)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                      >
                        Mark Completed &amp; Credit Wallet
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* SECTION 4: ONBOARDING & KYC WIZARD */}
        {activeNav === "onboarding" && (
          <div className="animate-in fade-in duration-200">
            <WorkerOnboardingWizard initialData={profile} onComplete={loadData} />
          </div>
        )}

        {/* SECTION 5: WALLET & PAYOUTS */}
        {activeNav === "wallet" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard
                title="Available Balance"
                value={`₹${walletData.wallet.balance || 0}`}
                subtitle="Ready for instant withdrawal"
                icon={<IndianRupee className="size-5" />}
                iconBgColor="bg-emerald-500/10 text-emerald-600"
              />
              <StatCard
                title="Total Lifetime Earned"
                value={`₹${walletData.wallet.totalEarned || 0}`}
                subtitle="Net payout after 5% fee"
                icon={<CreditCard className="size-5" />}
                iconBgColor="bg-primary/10 text-primary"
              />
              <StatCard
                title="Total Withdrawn"
                value={`₹${walletData.wallet.totalWithdrawn || 0}`}
                subtitle="Direct bank transfers"
                icon={<CheckCircle2 className="size-5" />}
                iconBgColor="bg-blue-500/10 text-blue-600"
              />
            </div>

            {/* Withdrawal Form */}
            <form onSubmit={handleWithdrawalRequest} className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs space-y-4">
              <h3 className="font-display text-base font-bold text-foreground">Request UPI Payout Withdrawal</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-semibold block mb-1">Withdrawal Amount (₹)</label>
                  <input
                    type="number"
                    min={100}
                    max={walletData.wallet.balance || 10000}
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(Number(e.target.value))}
                    className="w-full rounded-xl border border-border bg-muted/30 px-3.5 py-2.5 text-xs font-bold text-foreground"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Your Registered UPI ID</label>
                  <input
                    type="text"
                    required
                    value={withdrawUpi}
                    onChange={(e) => setWithdrawUpi(e.target.value)}
                    className="w-full rounded-xl border border-border bg-muted/30 px-3.5 py-2.5 text-xs font-bold text-foreground"
                    placeholder="e.g. yourname@oksbi"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-muted-foreground">
                  Payouts are settled directly via RazorpayX directly to your UPI ID.
                </span>
                <Button
                  size="sm"
                  type="submit"
                  disabled={walletData.wallet.balance <= 0 || withdrawAmount > walletData.wallet.balance}
                  className="bg-primary text-primary-foreground font-bold text-xs"
                >
                  Withdraw to UPI
                </Button>
              </div>
            </form>

            {/* Payouts Ledger Table */}
            <TableCard title="Payouts Ledger &amp; Transaction History">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/40 border-b border-border text-muted-foreground font-bold">
                  <tr>
                    <th className="p-3.5">Transaction ID</th>
                    <th className="p-3.5">UPI ID</th>
                    <th className="p-3.5">Amount</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">UTR Reference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {walletData.transactions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-muted-foreground">
                        No payout transactions recorded yet.
                      </td>
                    </tr>
                  ) : (
                    walletData.transactions.map((t: any) => (
                      <tr key={t.id} className="hover:bg-muted/20">
                        <td className="p-3.5 font-mono text-primary">TXN-{t.id}</td>
                        <td className="p-3.5 font-medium">{t.upiId || "ramulal@oksbi"}</td>
                        <td className="p-3.5 font-bold text-foreground">₹{t.amount}</td>
                        <td className="p-3.5">
                          <Badge className={t.status === "PAID" ? "bg-emerald-500/10 text-emerald-600" : "bg-amber-500/10 text-amber-600"}>
                            {t.status}
                          </Badge>
                        </td>
                        <td className="p-3.5 font-mono text-muted-foreground">{t.utrNumber || "Processing..."}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </TableCard>
          </div>
        )}

        {/* SECTION 6: CUSTOMER REVIEWS */}
        {activeNav === "reviews" && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <h3 className="font-display text-base font-bold text-foreground">Customer Reviews &amp; Testimonials</h3>
            <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-3">
                <div className="size-12 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-display text-xl font-bold">
                  {profile?.rating || 4.9}
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="size-4 fill-amber-500 text-amber-500" />
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Based on {profile?.jobsDone || 48} verified customer completed bookings
                  </p>
                </div>
              </div>

              <div className="divide-y divide-border/60 pt-2">
                {[
                  {
                    name: "Sandeep Verma",
                    rating: 5,
                    date: "2 days ago",
                    comment: "Ramu arrived right on time, explained the short-circuit issue clearly, and completed the MCB replacement with spotless cleanliness. Highly recommended professional!",
                  },
                  {
                    name: "Priya Sharma",
                    rating: 5,
                    date: "1 week ago",
                    comment: "Inverter setup done perfectly. Fair rates and very polite behavior.",
                  },
                ].map((r, idx) => (
                  <div key={idx} className="py-4 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-foreground">{r.name}</span>
                      <span className="text-muted-foreground">{r.date}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {[...Array(r.rating)].map((_, i) => (
                        <Star key={i} className="size-3 fill-amber-500 text-amber-500" />
                      ))}
                    </div>
                    <p className="text-muted-foreground leading-relaxed">{r.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* OTP Verification Modal */}
      {selectedJobForOtp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-xs">
          <form
            onSubmit={handleVerifyOtp}
            className="w-full max-w-sm rounded-3xl border border-border bg-card p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center font-bold">
                <Lock className="size-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-foreground">Verify Customer OTP</h3>
                <p className="text-xs text-muted-foreground">{selectedJobForOtp.bookingNumber}</p>
              </div>
            </div>

            <p className="text-xs text-muted-foreground">
              Please enter the 4-digit code shown on the customer's KaryaSetu app to confirm arrival.
            </p>

            <div>
              <input
                type="text"
                required
                maxLength={4}
                value={inputOtp}
                onChange={(e) => setInputOtp(e.target.value)}
                placeholder="4-digit OTP"
                className="w-full text-center font-mono text-2xl tracking-widest font-black rounded-2xl border border-border bg-muted/40 py-3 text-primary focus:outline-hidden focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                type="button"
                onClick={() => setSelectedJobForOtp(null)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button size="sm" type="submit" className="bg-primary text-primary-foreground font-bold text-xs">
                Confirm &amp; Start Work
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* In-Booking Chat Drawer */}
      {selectedJobForChat && (
        <ChatDrawer
          bookingId={selectedJobForChat.id}
          labourName={selectedJobForChat.customerName || "Customer"}
          isOpen={!!selectedJobForChat}
          onClose={() => setSelectedJobForChat(null)}
        />
      )}
    </EnterpriseAppShell>
  );
}
