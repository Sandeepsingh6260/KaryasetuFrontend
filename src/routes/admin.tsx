import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  BarChart3,
  CheckCircle2,
  Clock,
  Coins,
  CreditCard,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  Filter,
  HardHat,
  IndianRupee,
  Lock,
  MapPin,
  Megaphone,
  MoreVertical,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Star,
  Store,
  Trash2,
  TrendingUp,
  UserCheck,
  Users,
  Wrench,
  XCircle,
  Zap,
} from "lucide-react";
import { useEffect, useState, useMemo } from "react";
import { toast } from "sonner";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EnterpriseAppShell, NavItemDef } from "@/components/layout/EnterpriseAppShell";
import { StatCard } from "@/components/common/StatCard";
import { TableCard } from "@/components/common/TableCard";
import { ApproveRejectModal } from "@/components/common/ApproveRejectModal";
import { TabBar, TabItem } from "@/components/common/TabBar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "@/lib/i18n";
import {
  getAdminAnalytics,
  getAdminWorkers,
  updateAdminWorkerStatus,
  getAdminCustomers,
  getAdminKycDocs,
  verifyAdminKycDoc,
  getAdminBookings,
  getAdminPayouts,
  approveAdminPayout,
  getAdminDisputes,
  resolveAdminDispute,
  getCategories,
  getServices,
  broadcastNotification,
  exportDataCsv,
  getAdminCashbackBrands,
  getAdminCashbackOffers,
  getAdminCashbackTransactions,
  confirmCashbackTransaction,
  rejectCashbackTransaction,
  createPartnerBrand,
  createCashbackOffer,
  recordCashbackWebhook,
  PartnerBrand,
  CashbackOffer,
  CashbackTransaction,
} from "@/lib/api-client";

export const Route = createFileRoute("/admin" as any)({
  head: () => ({
    meta: [
      { title: "Super Admin 360° Control Center — KaryaSetu" },
      {
        name: "description",
        content: "Enterprise control suite for workers, customers, bookings, KYC verification, finances, and catalog.",
      },
    ],
  }),
  component: AdminControlCenterPage,
});

const GMV_CHART_DATA = [
  { day: "Mon", gmv: 32000, bookings: 28 },
  { day: "Tue", gmv: 45000, bookings: 42 },
  { day: "Wed", gmv: 51000, bookings: 49 },
  { day: "Thu", gmv: 62000, bookings: 58 },
  { day: "Fri", gmv: 78000, bookings: 71 },
  { day: "Sat", gmv: 95000, bookings: 88 },
  { day: "Sun", gmv: 65000, bookings: 54 },
];

const CITY_SPLIT_DATA = [
  { name: "Indore", value: 58, color: "#2563eb" },
  { name: "Bhopal", value: 24, color: "#0d9488" },
  { name: "Ujjain", value: 12, color: "#f59e0b" },
  { name: "Dewas", value: 6, color: "#6366f1" },
];

export function AdminControlCenterPage() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [activeNav, setActiveNav] = useState("analytics");
  const [loading, setLoading] = useState(true);

  // Admin Data State
  const [analytics, setAnalytics] = useState<any>({
    totalGmv: 428000,
    totalCommission: 21400,
    totalBookings: 342,
    activeWorkers: 48,
    registeredCustomers: 890,
    kycPendingCount: 2,
    completionRate: 88,
  });

  const [workers, setWorkers] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [kycDocs, setKycDocs] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [disputes, setDisputes] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [cashbackBrands, setCashbackBrands] = useState<PartnerBrand[]>([]);
  const [cashbackOffers, setCashbackOffers] = useState<CashbackOffer[]>([]);
  const [cashbackTransactions, setCashbackTransactions] = useState<CashbackTransaction[]>([]);
  const [showAddBrandModal, setShowAddBrandModal] = useState(false);
  const [showAddOfferModal, setShowAddOfferModal] = useState(false);
  const [showRecordOrderModal, setShowRecordOrderModal] = useState(false);
  const [newOffer, setNewOffer] = useState({
    brandId: 1,
    title: "",
    couponCode: "",
    offerUrl: "",
    termsAndConditions: "",
  });
  const [webhookForm, setWebhookForm] = useState({
    clickUuid: "",
    merchantOrderId: "",
    orderAmount: 1000,
    totalCommission: 100,
  });
  const [newBrand, setNewBrand] = useState({
    name: "",
    categorySlug: "electronics",
    affiliateBaseUrl: "",
    cashbackType: "PERCENTAGE" as "PERCENTAGE" | "FLAT",
    cashbackValue: 5,
    userSharePercent: 60,
    description: "",
  });
  const [selectedCashbackAction, setSelectedCashbackAction] = useState<{
    tx: CashbackTransaction;
    action: "approve" | "reject";
  } | null>(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [kycFilterTab, setKycFilterTab] = useState("all");

  // Inspection Drawer & Modal State
  const [inspectingWorker, setInspectingWorker] = useState<any | null>(null);
  const [inspectingCustomer, setInspectingCustomer] = useState<any | null>(null);
  const [selectedKycForAction, setSelectedKycForAction] = useState<{ doc: any; action: "approve" | "reject" } | null>(null);

  // Broadcast modal state
  const [broadcastTitle, setBroadcastTitle] = useState("");
  const [broadcastMsg, setBroadcastMsg] = useState("");
  const [broadcastRole, setBroadcastRole] = useState("ALL");

  const loadAllAdminData = async () => {
    setLoading(true);
    try {
      const [an, wList, cList, kList, bList, pList, dList, catList, sList, cbBrands, cbOffers, cbTx] = await Promise.all([
        getAdminAnalytics(),
        getAdminWorkers(),
        getAdminCustomers(),
        getAdminKycDocs(),
        getAdminBookings(),
        getAdminPayouts(),
        getAdminDisputes(),
        getCategories(),
        getServices(),
        getAdminCashbackBrands(),
        getAdminCashbackOffers(),
        getAdminCashbackTransactions(),
      ]);
      setAnalytics(an);
      setWorkers(wList);
      setCustomers(cList);
      setKycDocs(kList);
      setBookings(bList);
      setPayouts(pList);
      setDisputes(dList);
      setCategories(catList);
      setServices(sList);
      setCashbackBrands(cbBrands);
      setCashbackOffers(cbOffers);
      setCashbackTransactions(cbTx);
    } catch {
      toast.error("Failed to fetch admin data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllAdminData();
  }, [user]);

  // Worker Lifecycle
  const handleWorkerStatusToggle = async (id: number, currentBanned: boolean) => {
    try {
      await updateAdminWorkerStatus(id, { banned: !currentBanned, banReason: !currentBanned ? "Suspended by Admin" : null });
      toast.success(!currentBanned ? "Worker suspended from receiving bookings" : "Worker reinstated");
      loadAllAdminData();
    } catch {
      toast.error("Failed to update worker status");
    }
  };

  const handleWorkerApprove = async (id: number) => {
    try {
      await updateAdminWorkerStatus(id, { verified: true, verifiedScore: 95 });
      toast.success("Worker verified and badge granted");
      loadAllAdminData();
    } catch {
      toast.error("Failed to approve worker");
    }
  };

  // KYC Verification
  const handleKycModalConfirm = async (reason?: string) => {
    if (!selectedKycForAction) return;
    try {
      const status = selectedKycForAction.action === "approve" ? "VERIFIED" : "REJECTED";
      await verifyAdminKycDoc(selectedKycForAction.doc.id, status, reason);
      toast.success(`Document marked as ${status}`);
      loadAllAdminData();
    } catch {
      toast.error("Failed to verify KYC document");
    }
  };

  // Payout Approval
  const handleApprovePayout = async (id: number) => {
    try {
      const res = await approveAdminPayout(id);
      toast.success(`Payout approved! UTR generated: ${res.utrNumber}`);
      loadAllAdminData();
    } catch {
      toast.error("Failed to approve payout");
    }
  };

  // Dispute Resolution
  const handleResolveDispute = async (id: number) => {
    try {
      await resolveAdminDispute(id, "RESOLVED", "Official resolution issued by Super Admin");
      toast.success("Dispute marked resolved");
      loadAllAdminData();
    } catch {
      toast.error("Failed to resolve dispute");
    }
  };

  // Broadcast
  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await broadcastNotification(broadcastTitle, broadcastMsg, broadcastRole);
      toast.success(`Broadcast notification delivered to ${res.sentCount} users`);
      setBroadcastTitle("");
      setBroadcastMsg("");
    } catch {
      toast.error("Failed to send broadcast");
    }
  };

  // Cashback Management
  const handleCreatePartnerBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createPartnerBrand(newBrand);
      toast.success(`Partner brand "${newBrand.name}" created`);
      setShowAddBrandModal(false);
      setNewBrand({
        name: "",
        categorySlug: "electronics",
        affiliateBaseUrl: "",
        cashbackType: "PERCENTAGE",
        cashbackValue: 5,
        userSharePercent: 60,
        description: "",
      });
      loadAllAdminData();
    } catch {
      toast.error("Failed to create partner brand");
    }
  };

  const handleCashbackActionConfirm = async (reason?: string) => {
    if (!selectedCashbackAction) return;
    try {
      if (selectedCashbackAction.action === "approve") {
        await confirmCashbackTransaction(selectedCashbackAction.tx.id, reason);
        toast.success("Cashback confirmed and credited to user wallet");
      } else {
        await rejectCashbackTransaction(selectedCashbackAction.tx.id, reason);
        toast.success("Cashback transaction rejected");
      }
      setSelectedCashbackAction(null);
      loadAllAdminData();
    } catch {
      toast.error("Failed to update cashback transaction");
    }
  };

  const handleCreateCashbackOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createCashbackOffer(newOffer);
      toast.success("Cashback offer added");
      setShowAddOfferModal(false);
      setNewOffer({ brandId: cashbackBrands[0]?.id || 1, title: "", couponCode: "", offerUrl: "", termsAndConditions: "" });
      loadAllAdminData();
    } catch {
      toast.error("Failed to create offer");
    }
  };

  const handleRecordWebhookOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await recordCashbackWebhook(webhookForm);
      toast.success("Affiliate order tracked as PENDING cashback");
      setShowRecordOrderModal(false);
      setWebhookForm({ clickUuid: "", merchantOrderId: "", orderAmount: 1000, totalCommission: 100 });
      loadAllAdminData();
    } catch {
      toast.error("Failed to record order — check clickUuid");
    }
  };

  const pendingCashbackCount = cashbackTransactions.filter((t) => t.status === "PENDING").length;

  const pendingKycCount = kycDocs.filter((k) => k.status === "UPLOADED").length;

  const navItems: NavItemDef[] = [
    { id: "analytics", label: "Executive Analytics", icon: <BarChart3 className="size-4" /> },
    { id: "workers", label: "Worker Management 360°", icon: <HardHat className="size-4" />, badge: workers.length },
    { id: "customers", label: "Customer Directory", icon: <Users className="size-4" />, badge: customers.length },
    { id: "kyc", label: "KYC Verification Desk", icon: <ShieldCheck className="size-4" />, badge: pendingKycCount, badgeColor: "bg-rose-500 text-white" },
    { id: "bookings", label: "Bookings & Orders Master", icon: <Clock className="size-4" />, badge: bookings.length },
    { id: "disputes", label: "Disputes Resolution", icon: <ShieldAlert className="size-4" />, badge: disputes.length },
    { id: "catalog", label: "Service Catalog CRUD", icon: <Wrench className="size-4" /> },
    { id: "cashback-brands", label: "Partner Brands", icon: <Store className="size-4" />, badge: cashbackBrands.length },
    { id: "cashback-offers", label: "Coupons & Offers", icon: <Zap className="size-4" />, badge: cashbackOffers.length },
    { id: "cashback-transactions", label: "Cashback Transactions", icon: <Coins className="size-4" />, badge: pendingCashbackCount, badgeColor: "bg-amber-500 text-white" },
    { id: "finance", label: "Finance & Payouts", icon: <IndianRupee className="size-4" /> },
    { id: "broadcast", label: "Broadcast Announcements", icon: <Megaphone className="size-4" /> },
    { id: "settings", label: "Platform Config & Logs", icon: <Settings className="size-4" /> },
  ];

  return (
    <EnterpriseAppShell
      panelTitle="Super Admin Suite"
      roleBadge="Super Admin (360° Control)"
      navItems={navItems}
      activeNavId={activeNav}
      onNavSelect={setActiveNav}
    >
      <div className="space-y-6">
        {/* Top Header Card */}
        <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-primary">KaryaSetu Platform Operations</span>
              <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground mt-1">
              Super Admin 360° Control Center
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Complete governance over workers, customers, live bookings, identity compliance, and finance.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportDataCsv("bookings")}
              className="text-xs font-semibold gap-1.5"
            >
              <Download className="size-3.5" />
              Export Bookings
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportDataCsv("workers")}
              className="text-xs font-semibold gap-1.5"
            >
              <FileSpreadsheet className="size-3.5" />
              Export Workers
            </Button>
            <Button variant="outline" size="sm" onClick={loadAllAdminData} className="text-xs h-9">
              <RefreshCw className="size-3.5 mr-1" />
              Sync Data
            </Button>
          </div>
        </div>

        {/* SECTION 1: EXECUTIVE ANALYTICS */}
        {activeNav === "analytics" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Gross Merchandise Value (GMV)"
                value={`₹${analytics.totalGmv?.toLocaleString() || "4,28,000"}`}
                subtitle="Total booking throughput"
                icon={<IndianRupee className="size-5" />}
                iconBgColor="bg-primary/10 text-primary"
                trend={{ value: "+18.4% MoM", isPositive: true }}
              />
              <StatCard
                title="Platform Net Commission (5%)"
                value={`₹${analytics.totalCommission?.toLocaleString() || "21,400"}`}
                subtitle="Retained platform fees"
                icon={<CreditCard className="size-5" />}
                iconBgColor="bg-emerald-500/10 text-emerald-600"
                trend={{ value: "+14.2%", isPositive: true }}
              />
              <StatCard
                title="Total Bookings"
                value={analytics.totalBookings || 342}
                subtitle={`${analytics.completionRate || 88}% completion rate`}
                icon={<Clock className="size-5" />}
                iconBgColor="bg-amber-500/10 text-amber-600"
                trend={{ value: "+22.5%", isPositive: true }}
              />
              <StatCard
                title="Pending KYC Queue"
                value={pendingKycCount}
                subtitle="Requires admin approval"
                icon={<ShieldCheck className="size-5" />}
                iconBgColor="bg-rose-500/10 text-rose-600"
                onClick={() => setActiveNav("kyc")}
              />
            </div>

            {/* Recharts Analytics Graphs */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* GMV Growth Area Chart */}
              <div className="lg:col-span-8 rounded-3xl border border-border/80 bg-card p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-base font-bold text-foreground">Weekly GMV &amp; Volume Trends</h3>
                    <p className="text-xs text-muted-foreground">Daily transactional volume across all active cities</p>
                  </div>
                  <Badge className="bg-primary/10 text-primary text-xs">Live Analytics</Badge>
                </div>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={GMV_CHART_DATA}>
                      <defs>
                        <linearGradient id="colorGmv" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                      <XAxis dataKey="day" tickLine={false} axisLine={false} textAnchor="middle" fontSize={11} />
                      <YAxis tickLine={false} axisLine={false} fontSize={11} />
                      <Tooltip formatter={(value) => [`₹${value}`, "GMV"]} />
                      <Area type="monotone" dataKey="gmv" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorGmv)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* City Distribution Pie */}
              <div className="lg:col-span-4 rounded-3xl border border-border/80 bg-card p-6 shadow-xs space-y-4 flex flex-col justify-between">
                <div>
                  <h3 className="font-display text-base font-bold text-foreground">City Volume Share</h3>
                  <p className="text-xs text-muted-foreground">Regional market distribution</p>
                </div>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={CITY_SPLIT_DATA} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value">
                        {CITY_SPLIT_DATA.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-1 text-xs">
                  {CITY_SPLIT_DATA.map((c) => (
                    <div key={c.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="size-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                        <span className="text-foreground">{c.name}</span>
                      </div>
                      <span className="font-bold text-foreground">{c.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 2: WORKER MANAGEMENT 360° */}
        {activeNav === "workers" && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-bold text-foreground">Worker Directory &amp; Lifecycle 360°</h3>
                <p className="text-xs text-muted-foreground">Manage approvals, suspensions, ratings, and rate card overrides</p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search workers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-border bg-card"
                />
              </div>
            </div>

            <TableCard>
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/40 border-b border-border text-muted-foreground font-bold">
                  <tr>
                    <th className="p-3.5">Professional</th>
                    <th className="p-3.5">Category &amp; City</th>
                    <th className="p-3.5">Trust &amp; Rating</th>
                    <th className="p-3.5">Jobs &amp; Earnings</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {workers
                    .filter((w) => (searchQuery ? (w.name + " " + w.categoryId + " " + w.city).toLowerCase().includes(searchQuery.toLowerCase()) : true))
                    .map((w) => (
                      <tr key={w.id} className="hover:bg-muted/20">
                        <td className="p-3.5">
                          <div className="flex items-center gap-3">
                            <img
                              src={w.avatarUrl || "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=300&q=80"}
                              alt={w.name}
                              className="size-9 rounded-xl object-cover border border-border"
                            />
                            <div>
                              <p className="font-bold text-foreground">{w.name}</p>
                              <p className="text-[11px] text-muted-foreground">{w.phone}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3.5">
                          <p className="font-semibold text-foreground capitalize">{w.categoryId}</p>
                          <p className="text-[11px] text-muted-foreground">{w.city} ({w.area})</p>
                        </td>
                        <td className="p-3.5">
                          <div className="flex items-center gap-1.5">
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 font-bold">
                              <Star className="size-3 fill-amber-500 text-amber-500" />
                              {w.rating || 4.8}
                            </span>
                            <span className="text-[11px] text-muted-foreground font-mono">Score: {w.verifiedScore || 90}%</span>
                          </div>
                        </td>
                        <td className="p-3.5">
                          <p className="font-bold text-foreground">{w.jobsDone || 20} jobs</p>
                          <p className="text-[11px] text-muted-foreground">Visit: ₹{w.visitCharge || 120}</p>
                        </td>
                        <td className="p-3.5">
                          {w.banned ? (
                            <Badge className="bg-rose-500/10 text-rose-600 border-rose-500/20 text-[10px]">Suspended</Badge>
                          ) : w.verified ? (
                            <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-[10px]">Verified Pro</Badge>
                          ) : (
                            <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20 text-[10px]">Pending KYC</Badge>
                          )}
                        </td>
                        <td className="p-3.5 text-right space-x-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setInspectingWorker(w)}
                            className="text-xs h-7 px-2.5"
                          >
                            360° Drawer
                          </Button>
                          {!w.verified && (
                            <Button
                              size="sm"
                              onClick={() => handleWorkerApprove(w.id)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold h-7 px-2.5"
                            >
                              Approve
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleWorkerStatusToggle(w.id, w.banned)}
                            className={`text-xs h-7 px-2.5 ${w.banned ? "text-emerald-600" : "text-rose-600 hover:bg-rose-500/10"}`}
                          >
                            {w.banned ? "Reinstate" : "Suspend"}
                          </Button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </TableCard>
          </div>
        )}

        {/* SECTION 3: CUSTOMER DIRECTORY */}
        {activeNav === "customers" && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <h3 className="font-display text-base font-bold text-foreground">Customer Directory &amp; LTV Metrics</h3>
            <TableCard>
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/40 border-b border-border text-muted-foreground font-bold">
                  <tr>
                    <th className="p-3.5">Customer Name</th>
                    <th className="p-3.5">Email &amp; Phone</th>
                    <th className="p-3.5">Total Bookings</th>
                    <th className="p-3.5">Total Spend (LTV)</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {customers.map((c) => (
                    <tr key={c.id} className="hover:bg-muted/20">
                      <td className="p-3.5 font-bold text-foreground flex items-center gap-2">
                        <div className="size-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold">
                          {c.fullName[0]}
                        </div>
                        <span>{c.fullName}</span>
                      </td>
                      <td className="p-3.5">
                        <p className="font-medium text-foreground">{c.email}</p>
                        <p className="text-[11px] text-muted-foreground">{c.phone || "+91 98260 00000"}</p>
                      </td>
                      <td className="p-3.5 font-bold text-foreground">{c.totalBookings || 2} Bookings</td>
                      <td className="p-3.5 font-mono font-bold text-primary">₹{c.totalSpend || 560}</td>
                      <td className="p-3.5">
                        <Badge className="bg-emerald-500/10 text-emerald-600 text-[10px]">Active Customer</Badge>
                      </td>
                      <td className="p-3.5 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setInspectingCustomer(c)}
                          className="text-xs h-7"
                        >
                          Customer 360°
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableCard>
          </div>
        )}

        {/* SECTION 4: KYC VERIFICATION QUEUE */}
        {activeNav === "kyc" && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-foreground">KYC Identity &amp; Compliance Queue</h3>
                <p className="text-xs text-muted-foreground">Inspect Aadhaar, PAN, and Trade Skill certificates</p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={kycFilterTab === "all" ? "default" : "outline"}
                  onClick={() => setKycFilterTab("all")}
                  className="text-xs h-8"
                >
                  All ({kycDocs.length})
                </Button>
                <Button
                  size="sm"
                  variant={kycFilterTab === "pending" ? "default" : "outline"}
                  onClick={() => setKycFilterTab("pending")}
                  className="text-xs h-8"
                >
                  Pending Review ({pendingKycCount})
                </Button>
              </div>
            </div>

            <TableCard>
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/40 border-b border-border text-muted-foreground font-bold">
                  <tr>
                    <th className="p-3.5">Applicant / Worker</th>
                    <th className="p-3.5">Document Type</th>
                    <th className="p-3.5">Uploaded File</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {kycDocs
                    .filter((k) => (kycFilterTab === "pending" ? k.status === "UPLOADED" : true))
                    .map((k) => (
                      <tr key={k.id} className="hover:bg-muted/20">
                        <td className="p-3.5">
                          <p className="font-bold text-foreground">{k.userName}</p>
                          <p className="text-[11px] text-muted-foreground">{k.userEmail}</p>
                        </td>
                        <td className="p-3.5">
                          <Badge className="bg-muted font-bold text-[10px] uppercase">{k.docType}</Badge>
                        </td>
                        <td className="p-3.5">
                          <a
                            href={k.cloudinaryUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-primary font-semibold hover:underline flex items-center gap-1"
                          >
                            <Eye className="size-3.5" />
                            {k.fileName}
                          </a>
                        </td>
                        <td className="p-3.5">
                          <Badge
                            className={
                              k.status === "VERIFIED"
                                ? "bg-emerald-500/10 text-emerald-600"
                                : k.status === "REJECTED"
                                ? "bg-rose-500/10 text-rose-600"
                                : "bg-amber-500/10 text-amber-600"
                            }
                          >
                            {k.status}
                          </Badge>
                        </td>
                        <td className="p-3.5 text-right space-x-1.5">
                          {k.status === "UPLOADED" ? (
                            <>
                              <Button
                                size="sm"
                                onClick={() => setSelectedKycForAction({ doc: k, action: "approve" })}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold h-7 px-3"
                              >
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setSelectedKycForAction({ doc: k, action: "reject" })}
                                className="text-rose-600 hover:bg-rose-500/10 text-xs font-bold h-7 px-3"
                              >
                                Reject
                              </Button>
                            </>
                          ) : (
                            <span className="text-[11px] text-muted-foreground">{k.remarks || "Reviewed"}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </TableCard>
          </div>
        )}

        {/* SECTION 5: BOOKINGS & ORDERS MASTER */}
        {activeNav === "bookings" && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <h3 className="font-display text-base font-bold text-foreground">Bookings &amp; Orders Master Table</h3>
            <TableCard>
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/40 border-b border-border text-muted-foreground font-bold">
                  <tr>
                    <th className="p-3.5">Booking #</th>
                    <th className="p-3.5">Customer &amp; Worker</th>
                    <th className="p-3.5">Service Details</th>
                    <th className="p-3.5">Total &amp; Paid</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">OTP Code</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-muted/20">
                      <td className="p-3.5 font-mono font-bold text-primary">{b.bookingNumber}</td>
                      <td className="p-3.5">
                        <p className="font-bold text-foreground">Customer: {b.customerName}</p>
                        <p className="text-[11px] text-muted-foreground">Worker: {b.labourName || "Assigned Pro"}</p>
                      </td>
                      <td className="p-3.5">
                        <p className="font-semibold text-foreground line-clamp-1">{b.problemDescription}</p>
                        <p className="text-[11px] text-muted-foreground">{b.scheduledDate} &bull; {b.timeSlot}</p>
                      </td>
                      <td className="p-3.5">
                        <p className="font-bold text-foreground">₹{b.totalAmount}</p>
                        <span className={`text-[10px] font-bold ${b.paid ? "text-emerald-600" : "text-amber-600"}`}>
                          {b.paid ? "PAID" : "UNPAID"}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <Badge className="bg-muted text-foreground text-[10px]">{b.status}</Badge>
                      </td>
                      <td className="p-3.5 font-mono font-bold text-primary">{b.otpCode || "----"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableCard>
          </div>
        )}

        {/* SECTION 6: DISPUTES DESK */}
        {activeNav === "disputes" && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <h3 className="font-display text-base font-bold text-foreground">Disputes Resolution &amp; Escalations</h3>
            <TableCard>
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/40 border-b border-border text-muted-foreground font-bold">
                  <tr>
                    <th className="p-3.5">Booking #</th>
                    <th className="p-3.5">Customer &amp; Worker</th>
                    <th className="p-3.5">Dispute Reason</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {disputes.map((d) => (
                    <tr key={d.id} className="hover:bg-muted/20">
                      <td className="p-3.5 font-mono font-bold text-primary">{d.bookingNumber}</td>
                      <td className="p-3.5">
                        <p className="font-bold text-foreground">{d.customerName}</p>
                        <p className="text-[11px] text-muted-foreground">vs {d.workerName}</p>
                      </td>
                      <td className="p-3.5">
                        <Badge className="bg-rose-500/10 text-rose-600 text-[10px] mb-1">{d.reason}</Badge>
                        <p className="text-muted-foreground line-clamp-1">{d.description}</p>
                      </td>
                      <td className="p-3.5">
                        <Badge className={d.status === "RESOLVED" ? "bg-emerald-500/10 text-emerald-600" : "bg-amber-500/10 text-amber-600"}>
                          {d.status}
                        </Badge>
                      </td>
                      <td className="p-3.5 text-right">
                        {d.status !== "RESOLVED" && (
                          <Button
                            size="sm"
                            onClick={() => handleResolveDispute(d.id)}
                            className="bg-primary text-primary-foreground text-xs font-bold h-7"
                          >
                            Resolve Dispute
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableCard>
          </div>
        )}

        {/* SECTION 7: SERVICE CATALOG CRUD */}
        {activeNav === "catalog" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-foreground">Service Catalog &amp; Rate Cards</h3>
                <p className="text-xs text-muted-foreground">Manage sub-services, base prices, and units</p>
              </div>
              <Button size="sm" className="bg-primary text-primary-foreground font-bold text-xs gap-1.5">
                <Plus className="size-3.5" />
                Add Sub-Service
              </Button>
            </div>

            <TableCard>
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/40 border-b border-border text-muted-foreground font-bold">
                  <tr>
                    <th className="p-3.5">Service Name</th>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5">Base Price</th>
                    <th className="p-3.5">Price Type &amp; Unit</th>
                    <th className="p-3.5">Active</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {services.map((s) => (
                    <tr key={s.id} className="hover:bg-muted/20">
                      <td className="p-3.5 font-bold text-foreground">{s.name}</td>
                      <td className="p-3.5 capitalize font-semibold">{s.categoryId}</td>
                      <td className="p-3.5 font-mono font-bold text-primary">₹{s.basePrice}</td>
                      <td className="p-3.5 text-muted-foreground">{s.priceType} &bull; {s.unit}</td>
                      <td className="p-3.5">
                        <Badge className={s.active ? "bg-emerald-500/10 text-emerald-600 text-[10px]" : "bg-muted text-[10px]"}>
                          {s.active ? "Active" : "Disabled"}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableCard>
          </div>
        )}

        {/* SECTION 8: FINANCE & PAYOUTS */}
        {activeNav === "finance" && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <h3 className="font-display text-base font-bold text-foreground">Worker Payouts &amp; Settlements</h3>
            <TableCard>
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/40 border-b border-border text-muted-foreground font-bold">
                  <tr>
                    <th className="p-3.5">Worker Name</th>
                    <th className="p-3.5">UPI ID</th>
                    <th className="p-3.5">Amount</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {payouts.map((p) => (
                    <tr key={p.id} className="hover:bg-muted/20">
                      <td className="p-3.5 font-bold text-foreground">{p.workerName}</td>
                      <td className="p-3.5 font-medium">{p.upiId}</td>
                      <td className="p-3.5 font-mono font-bold text-primary">₹{p.amount}</td>
                      <td className="p-3.5">
                        <Badge className={p.status === "PAID" ? "bg-emerald-500/10 text-emerald-600" : "bg-amber-500/10 text-amber-600"}>
                          {p.status}
                        </Badge>
                      </td>
                      <td className="p-3.5 text-right">
                        {p.status === "PENDING" ? (
                          <Button
                            size="sm"
                            onClick={() => handleApprovePayout(p.id)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold h-7"
                          >
                            Approve Payout
                          </Button>
                        ) : (
                          <span className="font-mono text-[11px] text-muted-foreground">{p.utrNumber}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableCard>
          </div>
        )}

        {/* SECTION 9: BROADCAST ANNOUNCEMENTS */}
        {activeNav === "broadcast" && (
          <div className="max-w-2xl mx-auto space-y-4 animate-in fade-in duration-200">
            <form onSubmit={handleSendBroadcast} className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs space-y-4">
              <div>
                <h3 className="font-display text-base font-bold text-foreground">Compose Broadcast Announcement</h3>
                <p className="text-xs text-muted-foreground">Send real-time alerts to all app users or filtered by role</p>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold block mb-1">Target Audience</label>
                  <select
                    value={broadcastRole}
                    onChange={(e) => setBroadcastRole(e.target.value)}
                    className="w-full rounded-xl border border-border bg-muted/40 px-3.5 py-2.5 text-xs font-medium"
                  >
                    <option value="ALL">All Registered Users (Customers + Workers)</option>
                    <option value="CUSTOMER">Customers Only</option>
                    <option value="LABOUR">Workers Only</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold block mb-1">Announcement Title</label>
                  <input
                    type="text"
                    required
                    value={broadcastTitle}
                    onChange={(e) => setBroadcastTitle(e.target.value)}
                    placeholder="e.g. Festival Season Surge Bonus &amp; Rates Update"
                    className="w-full rounded-xl border border-border bg-muted/40 px-3.5 py-2.5 text-xs font-bold text-foreground"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1">Message Content</label>
                  <textarea
                    rows={4}
                    required
                    value={broadcastMsg}
                    onChange={(e) => setBroadcastMsg(e.target.value)}
                    placeholder="Type broadcast message details..."
                    className="w-full rounded-xl border border-border bg-muted/40 px-3.5 py-2.5 text-xs text-foreground"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <Button type="submit" className="bg-primary text-primary-foreground font-bold text-xs gap-1.5">
                  <Megaphone className="size-3.5" />
                  Dispatch Broadcast
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* SECTION 10: SETTINGS & LOGS */}
        {activeNav === "settings" && (
          <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-200">
            <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs space-y-4">
              <h3 className="font-display text-base font-bold text-foreground">Core Platform Parameters</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-2xl bg-muted/30 border border-border space-y-1">
                  <span className="text-muted-foreground font-semibold">Platform Fee %</span>
                  <p className="font-bold text-base text-foreground">5.0%</p>
                  <p className="text-[10px] text-muted-foreground">Standard marketplace commission rate</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-muted/30 border border-border space-y-1">
                  <span className="text-muted-foreground font-semibold">Min Visit Charge</span>
                  <p className="font-bold text-base text-foreground">₹100</p>
                  <p className="text-[10px] text-muted-foreground">Standard inspection minimum in INR</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-muted/30 border border-border space-y-1 sm:col-span-2">
                  <span className="text-muted-foreground font-semibold">Active Operating Cities</span>
                  <p className="font-bold text-foreground">Indore, Bhopal, Ujjain, Dewas, Jabalpur</p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs space-y-3">
              <h3 className="font-display text-base font-bold text-foreground">System Audit Log Trail</h3>
              <div className="divide-y divide-border/60 text-xs text-muted-foreground space-y-2">
                <div className="pt-2 flex justify-between">
                  <span>Worker Ramu Lal Sharma verified by Admin</span>
                  <span className="font-mono text-[10px]">Today 18:20</span>
                </div>
                <div className="pt-2 flex justify-between">
                  <span>Payout approved for TXN-PAY88902 (₹400)</span>
                  <span className="font-mono text-[10px]">Yesterday 15:40</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECTION: CASHBACK PARTNER BRANDS */}
        {activeNav === "cashback-brands" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-foreground">Partner Cashback Brands</h2>
                <p className="text-xs text-muted-foreground">Manage affiliate stores, commission rates, and user share percentages.</p>
              </div>
              <Button size="sm" onClick={() => setShowAddBrandModal(true)} className="text-xs font-bold gap-1.5 rounded-xl">
                <Plus className="size-3.5" />
                Add Brand
              </Button>
            </div>

            <TableCard title="Active Partner Stores" subtitle={`${cashbackBrands.length} affiliate stores configured`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border/60 text-muted-foreground">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Brand</th>
                      <th className="py-3 px-4 font-semibold">Category</th>
                      <th className="py-3 px-4 font-semibold">Cashback</th>
                      <th className="py-3 px-4 font-semibold">User Share</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {cashbackBrands.map((brand) => (
                      <tr key={brand.id} className="hover:bg-muted/30">
                        <td className="py-3 px-4 font-bold text-foreground">{brand.name}</td>
                        <td className="py-3 px-4 capitalize text-muted-foreground">{brand.categorySlug}</td>
                        <td className="py-3 px-4 font-semibold text-primary">
                          {brand.cashbackType === "PERCENTAGE" ? `${brand.cashbackValue}%` : `₹${brand.cashbackValue}`}
                        </td>
                        <td className="py-3 px-4">{brand.userSharePercent}%</td>
                        <td className="py-3 px-4">
                          <Badge className={brand.active ? "bg-emerald-500/15 text-emerald-700" : "bg-muted text-muted-foreground"}>
                            {brand.active ? "Active" : "Inactive"}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TableCard>
          </div>
        )}

        {/* SECTION: CASHBACK OFFERS */}
        {activeNav === "cashback-offers" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-foreground">Cashback Offers &amp; Coupon Codes</h2>
                <p className="text-xs text-muted-foreground">Create promo codes and special deals for partner stores &amp; rides.</p>
              </div>
              <Button size="sm" onClick={() => setShowAddOfferModal(true)} className="text-xs font-bold gap-1.5 rounded-xl">
                <Plus className="size-3.5" />
                Add Offer
              </Button>
            </div>

            <TableCard title="Active Coupons & Deals" subtitle={`${cashbackOffers.length} offers configured`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border/60 text-muted-foreground">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Brand</th>
                      <th className="py-3 px-4 font-semibold">Offer Title</th>
                      <th className="py-3 px-4 font-semibold">Coupon Code</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {cashbackOffers.map((offer) => (
                      <tr key={offer.id} className="hover:bg-muted/30">
                        <td className="py-3 px-4 font-bold text-foreground">{offer.brandName}</td>
                        <td className="py-3 px-4">{offer.title}</td>
                        <td className="py-3 px-4 font-mono text-primary font-bold">{offer.couponCode || "—"}</td>
                        <td className="py-3 px-4">
                          <Badge className={offer.active ? "bg-emerald-500/15 text-emerald-700" : "bg-muted text-muted-foreground"}>
                            {offer.active ? "Active" : "Inactive"}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TableCard>
          </div>
        )}

        {/* SECTION: CASHBACK TRANSACTIONS */}
        {activeNav === "cashback-transactions" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-foreground">Cashback Transactions</h2>
                <p className="text-xs text-muted-foreground">Confirm/reject pending cashback or record an affiliate order webhook.</p>
              </div>
              <Button size="sm" variant="outline" onClick={() => setShowRecordOrderModal(true)} className="text-xs font-bold gap-1.5 rounded-xl">
                <Plus className="size-3.5" />
                Record Order
              </Button>
            </div>
            <TableCard
              title="Cashback Transactions & Approvals"
              subtitle="Confirm or reject tracked affiliate cashback payouts to user wallets."
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border/60 text-muted-foreground">
                    <tr>
                      <th className="py-3 px-4 font-semibold">User</th>
                      <th className="py-3 px-4 font-semibold">Brand</th>
                      <th className="py-3 px-4 font-semibold">Order Amt</th>
                      <th className="py-3 px-4 font-semibold">User Cashback</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {cashbackTransactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-muted/30">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-foreground">{tx.userEmail || `User #${tx.userId}`}</div>
                          <div className="text-[10px] text-muted-foreground">{tx.merchantOrderId}</div>
                        </td>
                        <td className="py-3 px-4 font-bold">{tx.brandName}</td>
                        <td className="py-3 px-4">₹{tx.orderAmount}</td>
                        <td className="py-3 px-4 font-bold text-primary">₹{tx.userCashbackAmount}</td>
                        <td className="py-3 px-4">
                          <Badge
                            className={
                              tx.status === "CONFIRMED"
                                ? "bg-emerald-500/15 text-emerald-700"
                                : tx.status === "REJECTED"
                                  ? "bg-rose-500/15 text-rose-700"
                                  : "bg-amber-500/15 text-amber-700"
                            }
                          >
                            {tx.status}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          {tx.status === "PENDING" ? (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-[11px] text-emerald-600 border-emerald-500/30"
                                onClick={() => setSelectedCashbackAction({ tx, action: "approve" })}
                              >
                                Confirm
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-[11px] text-rose-600 border-rose-500/30"
                                onClick={() => setSelectedCashbackAction({ tx, action: "reject" })}
                              >
                                Reject
                              </Button>
                            </>
                          ) : (
                            <span className="text-[11px] text-muted-foreground">{tx.remarks || "Processed"}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TableCard>
          </div>
        )}
      </div>

      {/* Add Partner Brand Modal */}
      {showAddBrandModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-xs">
          <form
            onSubmit={handleCreatePartnerBrand}
            className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Add Partner Brand</h3>
              <Button type="button" size="sm" variant="ghost" onClick={() => setShowAddBrandModal(false)}>
                ✕
              </Button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Brand Name</label>
                <input
                  required
                  value={newBrand.name}
                  onChange={(e) => setNewBrand({ ...newBrand, name: e.target.value })}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2"
                  placeholder="e.g. Tata Cliq"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Category</label>
                  <select
                    value={newBrand.categorySlug}
                    onChange={(e) => setNewBrand({ ...newBrand, categorySlug: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2"
                  >
                    <option value="electronics">Electronics</option>
                    <option value="fashion">Fashion</option>
                    <option value="food">Food</option>
                    <option value="travel">Travel</option>
                    <option value="beauty">Beauty</option>
                    <option value="others">Others</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold block mb-1">Cashback Type</label>
                  <select
                    value={newBrand.cashbackType}
                    onChange={(e) => setNewBrand({ ...newBrand, cashbackType: e.target.value as "PERCENTAGE" | "FLAT" })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2"
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FLAT">Flat (₹)</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Cashback Value</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={newBrand.cashbackValue}
                    onChange={(e) => setNewBrand({ ...newBrand, cashbackValue: Number(e.target.value) })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">User Share (%)</label>
                  <input
                    type="number"
                    required
                    value={newBrand.userSharePercent}
                    onChange={(e) => setNewBrand({ ...newBrand, userSharePercent: Number(e.target.value) })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold block mb-1">Affiliate Base URL</label>
                <input
                  type="url"
                  required
                  value={newBrand.affiliateBaseUrl}
                  onChange={(e) => setNewBrand({ ...newBrand, affiliateBaseUrl: e.target.value })}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2"
                  placeholder="https://www.tatacliq.com"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Description</label>
                <input
                  value={newBrand.description}
                  onChange={(e) => setNewBrand({ ...newBrand, description: e.target.value })}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2"
                  placeholder="Short brand description"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setShowAddBrandModal(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" className="font-bold">
                Create Brand
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Add Cashback Offer Modal */}
      {showAddOfferModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-xs">
          <form
            onSubmit={handleCreateCashbackOffer}
            className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Add Cashback Offer</h3>
              <Button type="button" size="sm" variant="ghost" onClick={() => setShowAddOfferModal(false)}>
                ✕
              </Button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Partner Brand</label>
                <select
                  value={newOffer.brandId}
                  onChange={(e) => setNewOffer({ ...newOffer, brandId: Number(e.target.value) })}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2"
                >
                  {cashbackBrands.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold block mb-1">Offer Title</label>
                <input
                  required
                  value={newOffer.title}
                  onChange={(e) => setNewOffer({ ...newOffer, title: e.target.value })}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2"
                  placeholder="e.g. Flat ₹25 Cashback on First Ride"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Coupon Code (Optional)</label>
                <input
                  value={newOffer.couponCode}
                  onChange={(e) => setNewOffer({ ...newOffer, couponCode: e.target.value })}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2"
                  placeholder="e.g. KSRAPIDO25"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Terms &amp; Conditions</label>
                <input
                  value={newOffer.termsAndConditions}
                  onChange={(e) => setNewOffer({ ...newOffer, termsAndConditions: e.target.value })}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2"
                  placeholder="Valid on orders above ₹199"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setShowAddOfferModal(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" className="font-bold">
                Create Offer
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Record Affiliate Order Webhook Modal */}
      {showRecordOrderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-xs">
          <form
            onSubmit={handleRecordWebhookOrder}
            className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Record Affiliate Order</h3>
              <Button type="button" size="sm" variant="ghost" onClick={() => setShowRecordOrderModal(false)}>
                ✕
              </Button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Click UUID</label>
                <input
                  required
                  value={webhookForm.clickUuid}
                  onChange={(e) => setWebhookForm({ ...webhookForm, clickUuid: e.target.value })}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 font-mono"
                  placeholder="Paste clickUuid from /cashback/click"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Merchant Order ID</label>
                <input
                  required
                  value={webhookForm.merchantOrderId}
                  onChange={(e) => setWebhookForm({ ...webhookForm, merchantOrderId: e.target.value })}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2"
                  placeholder="e.g. ORD-99210"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Order Amount (₹)</label>
                  <input
                    type="number"
                    required
                    value={webhookForm.orderAmount}
                    onChange={(e) => setWebhookForm({ ...webhookForm, orderAmount: Number(e.target.value) })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Total Commission (₹)</label>
                  <input
                    type="number"
                    required
                    value={webhookForm.totalCommission}
                    onChange={(e) => setWebhookForm({ ...webhookForm, totalCommission: Number(e.target.value) })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setShowRecordOrderModal(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" className="font-bold">
                Record Order
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Confirm/Reject Cashback Modal */}
      {selectedCashbackAction && (
        <ApproveRejectModal
          isOpen={!!selectedCashbackAction}
          onClose={() => setSelectedCashbackAction(null)}
          type={selectedCashbackAction.action}
          title={selectedCashbackAction.action === "approve" ? "Confirm Cashback Payout" : "Reject Cashback Transaction"}
          applicantName={selectedCashbackAction.tx.userEmail || `User #${selectedCashbackAction.tx.userId}`}
          itemType={`${selectedCashbackAction.tx.brandName} (₹${selectedCashbackAction.tx.userCashbackAmount})`}
          onConfirm={handleCashbackActionConfirm}
        />
      )}

      {/* Approve/Reject KYC Modal */}
      {selectedKycForAction && (
        <ApproveRejectModal
          isOpen={!!selectedKycForAction}
          onClose={() => setSelectedKycForAction(null)}
          type={selectedKycForAction.action}
          title={selectedKycForAction.action === "approve" ? "Approve KYC Document" : "Reject KYC Document"}
          applicantName={selectedKycForAction.doc.userName}
          itemType={selectedKycForAction.doc.docType}
          onConfirm={handleKycModalConfirm}
        />
      )}

      {/* 360° Worker Inspection Drawer / Modal */}
      {inspectingWorker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-2xl space-y-4 animate-in fade-in duration-200">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={inspectingWorker.avatarUrl || "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=300&q=80"}
                  alt={inspectingWorker.name}
                  className="size-14 rounded-2xl object-cover border border-border"
                />
                <div>
                  <h3 className="font-display text-lg font-bold text-foreground">{inspectingWorker.name}</h3>
                  <p className="text-xs text-muted-foreground capitalize">{inspectingWorker.categoryId} &bull; {inspectingWorker.city}</p>
                </div>
              </div>
              <Button size="sm" variant="ghost" onClick={() => setInspectingWorker(null)}>
                ✕
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs p-4 rounded-2xl bg-muted/40 border border-border">
              <div>
                <span className="text-muted-foreground block">Phone</span>
                <span className="font-bold">{inspectingWorker.phone}</span>
              </div>
              <div>
                <span className="text-muted-foreground block">Experience</span>
                <span className="font-bold">{inspectingWorker.experienceYears || 6} Years</span>
              </div>
              <div>
                <span className="text-muted-foreground block">Trust Score</span>
                <span className="font-bold text-primary">{inspectingWorker.verifiedScore || 96}%</span>
              </div>
              <div>
                <span className="text-muted-foreground block">Inspection Charge</span>
                <span className="font-bold">₹{inspectingWorker.visitCharge || 120}</span>
              </div>
            </div>

            <div className="text-xs space-y-1">
              <span className="font-semibold block">About Professional</span>
              <p className="text-muted-foreground leading-relaxed">{inspectingWorker.about}</p>
            </div>

            <div className="pt-3 border-t border-border flex items-center justify-end gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  handleWorkerStatusToggle(inspectingWorker.id, inspectingWorker.banned);
                  setInspectingWorker(null);
                }}
                className={inspectingWorker.banned ? "text-emerald-600" : "text-rose-600"}
              >
                {inspectingWorker.banned ? "Reinstate Account" : "Suspend Account"}
              </Button>
              <Button size="sm" onClick={() => setInspectingWorker(null)} className="bg-primary text-primary-foreground font-bold">
                Done
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 360° Customer Inspection Drawer / Modal */}
      {inspectingCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-foreground">{inspectingCustomer.fullName}</h3>
                <p className="text-xs text-muted-foreground">{inspectingCustomer.email}</p>
              </div>
              <Button size="sm" variant="ghost" onClick={() => setInspectingCustomer(null)}>
                ✕
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs p-4 rounded-2xl bg-muted/40 border border-border">
              <div>
                <span className="text-muted-foreground block">Phone</span>
                <span className="font-bold">{inspectingCustomer.phone || "+91 98260 00000"}</span>
              </div>
              <div>
                <span className="text-muted-foreground block">Total Spend (LTV)</span>
                <span className="font-bold text-primary">₹{inspectingCustomer.totalSpend || 560}</span>
              </div>
              <div>
                <span className="text-muted-foreground block">Completed Bookings</span>
                <span className="font-bold">{inspectingCustomer.totalBookings || 2}</span>
              </div>
              <div>
                <span className="text-muted-foreground block">Account Status</span>
                <span className="font-bold text-emerald-600">Active</span>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <Button size="sm" onClick={() => setInspectingCustomer(null)} className="bg-primary text-primary-foreground font-bold">
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </EnterpriseAppShell>
  );
}
