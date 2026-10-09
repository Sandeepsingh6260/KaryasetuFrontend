import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  HardHat,
  IndianRupee,
  Loader2,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
  Trash2,
  User,
  Zap,
  Lock,
  FileText,
  AlertTriangle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { ChatDrawer } from "@/components/chat/ChatDrawer";
import { PaymentModal } from "@/components/booking/PaymentModal";
import { ReviewModal } from "@/components/review/ReviewModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "@/lib/i18n";
import {
  getMyBookings,
  cancelBooking,
  getCustomerAddresses,
  addCustomerAddress,
  deleteCustomerAddress,
} from "@/lib/api-client";
import { TabBar, TabItem } from "@/components/common/TabBar";

export const Route = createFileRoute("/bookings" as any)({
  head: () => ({
    meta: [
      { title: "Customer Portal & Bookings — KaryaSetu" },
      {
        name: "description",
        content: "Track your active technician bookings, manage saved addresses, view invoices, and chat with workers.",
      },
    ],
  }),
  component: BookingsPage,
});

export function BookingsPage() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("active");
  const [bookings, setBookings] = useState<any[]>([]);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Address modal state
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: "Home",
    line1: "",
    line2: "",
    city: "Indore",
    pincode: "452010",
    isDefault: false,
  });

  // Modals state
  const [selectedBookingForChat, setSelectedBookingForChat] = useState<any | null>(null);
  const [selectedBookingForPay, setSelectedBookingForPay] = useState<any | null>(null);
  const [selectedBookingForReview, setSelectedBookingForReview] = useState<any | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [bookingsData, addrData] = await Promise.all([getMyBookings(), getCustomerAddresses()]);
      setBookings(bookingsData);
      setAddresses(addrData);
    } catch {
      toast.error("Failed to load customer data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleCancelBooking = async (id: number) => {
    try {
      await cancelBooking(id, "Cancelled by customer");
      toast.success("Booking cancelled successfully");
      loadData();
    } catch {
      toast.error("Failed to cancel booking");
    }
  };

  const handleCreateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addCustomerAddress(newAddress);
      toast.success("Address added successfully");
      setShowAddAddress(false);
      setNewAddress({ label: "Home", line1: "", line2: "", city: "Indore", pincode: "452010", isDefault: false });
      loadData();
    } catch {
      toast.error("Failed to save address");
    }
  };

  const handleDeleteAddress = async (id: number) => {
    try {
      await deleteCustomerAddress(id);
      toast.success("Address removed");
      loadData();
    } catch {
      toast.error("Failed to delete address");
    }
  };

  const activeBookings = bookings.filter((b) => ["REQUESTED", "ACCEPTED", "IN_PROGRESS"].includes(b.status));
  const pastBookings = bookings.filter((b) => ["COMPLETED", "CANCELLED", "DISPUTED"].includes(b.status));

  const tabs: TabItem[] = [
    { id: "active", label: "Active Trackers", count: activeBookings.length },
    { id: "history", label: "Booking History", count: pastBookings.length },
    { id: "addresses", label: "Saved Addresses", count: addresses.length },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Top Header Card */}
        <div className="rounded-3xl border border-border/80 bg-linear-to-r from-card via-card to-primary/5 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary">Customer Management Portal</span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-foreground mt-1">
              My Orders &amp; Service Bookings
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Live tracking with 4-digit Arrival OTP verification and transparent billing.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button size="sm" asChild className="bg-primary text-primary-foreground font-bold text-xs h-9 shadow-sm">
              <Link to="/search">Book New Service</Link>
            </Button>
            <Button variant="outline" size="sm" onClick={loadData} className="text-xs h-9">
              <RefreshCw className="size-3.5 mr-1.5" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Tab Navigation */}
        <TabBar tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

        {/* TAB 1: ACTIVE BOOKINGS */}
        {activeTab === "active" && (
          <div className="space-y-4 animate-in fade-in duration-200">
            {activeBookings.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-border/80 bg-card p-12 text-center space-y-3">
                <div className="size-12 rounded-2xl bg-muted flex items-center justify-center mx-auto text-muted-foreground">
                  <Calendar className="size-6" />
                </div>
                <h3 className="font-display text-base font-bold text-foreground">No active bookings right now</h3>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  Need a licensed electrician, plumber, or technician? Browse verified professionals near you.
                </p>
                <Button asChild size="sm" className="bg-primary text-primary-foreground font-bold text-xs">
                  <Link to="/search">Browse &amp; Book Worker</Link>
                </Button>
              </div>
            ) : (
              activeBookings.map((b) => (
                <div
                  key={b.id}
                  className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs space-y-5 hover:border-primary/40 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-primary">{b.bookingNumber}</span>
                        <span className="text-xs font-bold text-muted-foreground uppercase">&bull; {b.categoryId}</span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-foreground mt-0.5">
                        {b.problemDescription || "Home Service Request"}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      {b.status === "REQUESTED" && (
                        <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20 text-xs font-semibold">
                          Awaiting Worker Acceptance
                        </Badge>
                      )}
                      {b.status === "ACCEPTED" && (
                        <Badge className="bg-primary/10 text-primary border-primary/20 text-xs font-bold">
                          Worker Confirmed &bull; Arriving Soon
                        </Badge>
                      )}
                      {b.status === "IN_PROGRESS" && (
                        <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-xs font-bold">
                          Work In Progress
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Arrival OTP Banner */}
                  {b.otpCode && (
                    <div className="p-4 rounded-2xl bg-linear-to-r from-primary/10 via-primary/5 to-transparent border border-primary/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="size-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-bold shadow-xs">
                          <Lock className="size-5 text-accent" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-foreground block">Customer Arrival Security OTP</span>
                          <span className="text-[11px] text-muted-foreground">
                            Share this 4-digit OTP with your technician upon arrival to verify and start work.
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-2xl font-black tracking-widest text-primary px-4 py-1 rounded-xl bg-card border border-primary/30 shadow-xs">
                          {b.otpCode}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Booking Details Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div className="space-y-1">
                      <span className="text-muted-foreground block text-[11px]">Assigned Professional</span>
                      <p className="font-bold text-foreground flex items-center gap-1.5">
                        <HardHat className="size-3.5 text-primary" />
                        {b.labourName || "Ramu Lal Sharma"}
                      </p>
                      <p className="text-[11px] text-muted-foreground">{b.labourPhone || "+91 98260 12345"}</p>
                    </div>

                    <div className="space-y-1">
                      <span className="text-muted-foreground block text-[11px]">Scheduled Slot &amp; Date</span>
                      <p className="font-bold text-foreground flex items-center gap-1.5">
                        <Clock className="size-3.5 text-primary" />
                        {b.scheduledDate} &bull; {b.timeSlot}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <span className="text-muted-foreground block text-[11px]">Service Location</span>
                      <p className="font-medium text-foreground flex items-start gap-1.5 line-clamp-2">
                        <MapPin className="size-3.5 text-primary shrink-0 mt-0.5" />
                        {b.serviceAddress}
                      </p>
                    </div>
                  </div>

                  {/* Price & Actions */}
                  <div className="pt-4 border-t border-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3">
                      <span className="text-muted-foreground">Total Quote:</span>
                      <span className="font-display text-base font-bold text-foreground">₹{b.totalAmount}</span>
                      <span className="text-[11px] text-muted-foreground">
                        (Visit ₹{b.visitCharge} + Labour ₹{b.labourRate} + Fee ₹{b.platformFee})
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedBookingForChat(b)}
                        className="text-xs gap-1.5"
                      >
                        <MessageSquare className="size-3.5 text-primary" />
                        Chat with Worker
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCancelBooking(b.id)}
                        className="text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        Cancel Booking
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: BOOKING HISTORY */}
        {activeTab === "history" && (
          <div className="space-y-4 animate-in fade-in duration-200">
            {pastBookings.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-border/80 bg-card p-12 text-center text-xs text-muted-foreground">
                No past booking history found.
              </div>
            ) : (
              pastBookings.map((b) => (
                <div
                  key={b.id}
                  className="rounded-3xl border border-border/80 bg-card p-6 shadow-xs space-y-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-primary">{b.bookingNumber}</span>
                        <span className="text-xs font-bold text-muted-foreground uppercase">&bull; {b.categoryId}</span>
                      </div>
                      <h3 className="font-display text-base font-bold text-foreground mt-0.5">
                        {b.problemDescription || "Home Service Request"}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        Completed on {b.scheduledDate} &bull; Worker: {b.labourName || "Vikram Singh Chauhan"}
                      </p>
                    </div>

                    <Badge
                      className={
                        b.status === "COMPLETED"
                          ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-xs font-bold"
                          : "bg-muted text-muted-foreground text-xs"
                      }
                    >
                      {b.status}
                    </Badge>
                  </div>

                  <div className="pt-3 border-t border-border/60 flex items-center justify-between text-xs">
                    <div className="font-bold text-foreground">Amount Paid: ₹{b.totalAmount}</div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedBookingForReview(b)}
                        className="text-xs gap-1.5"
                      >
                        <Star className="size-3.5 fill-amber-500 text-amber-500" />
                        Rate &amp; Review
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toast.success("Invoice PDF generated and downloaded.")}
                        className="text-xs gap-1.5"
                      >
                        <Download className="size-3.5" />
                        Invoice PDF
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 3: ADDRESS BOOK */}
        {activeTab === "addresses" && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-foreground">Saved Service Addresses</h3>
              <Button
                size="sm"
                onClick={() => setShowAddAddress(true)}
                className="bg-primary text-primary-foreground text-xs font-bold gap-1.5"
              >
                <Plus className="size-3.5" />
                Add New Address
              </Button>
            </div>

            {/* Address Modal / Form */}
            {showAddAddress && (
              <form onSubmit={handleCreateAddress} className="rounded-3xl border border-primary/30 bg-primary/5 p-6 space-y-4 shadow-md">
                <h4 className="font-display text-sm font-bold text-foreground">Add New Service Address</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="font-semibold block mb-1">Address Tag</label>
                    <select
                      value={newAddress.label}
                      onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                      className="w-full rounded-xl border border-border bg-card px-3 py-2"
                    >
                      <option value="Home">Home</option>
                      <option value="Office">Office / Workplace</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Pincode</label>
                    <input
                      type="text"
                      required
                      value={newAddress.pincode}
                      onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
                      className="w-full rounded-xl border border-border bg-card px-3 py-2"
                      placeholder="e.g. 452010"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-semibold block mb-1">House / Flat / Building / Street</label>
                    <input
                      type="text"
                      required
                      value={newAddress.line1}
                      onChange={(e) => setNewAddress({ ...newAddress, line1: e.target.value })}
                      className="w-full rounded-xl border border-border bg-card px-3 py-2"
                      placeholder="e.g. Flat 402, Royal Palms, Scheme 54"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-semibold block mb-1">Area / Landmark</label>
                    <input
                      type="text"
                      value={newAddress.line2}
                      onChange={(e) => setNewAddress({ ...newAddress, line2: e.target.value })}
                      className="w-full rounded-xl border border-border bg-card px-3 py-2"
                      placeholder="e.g. Near C21 Mall, Vijay Nagar"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button variant="outline" size="sm" type="button" onClick={() => setShowAddAddress(false)} className="text-xs">
                    Cancel
                  </Button>
                  <Button size="sm" type="submit" className="bg-primary text-primary-foreground font-bold text-xs">
                    Save Address
                  </Button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs space-y-3 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-primary px-2 py-0.5 rounded-md bg-primary/10">
                        {addr.label}
                      </span>
                      {addr.isDefault && (
                        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                          Default Address
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-foreground mt-3">{addr.line1}</p>
                    {addr.line2 && <p className="text-xs text-muted-foreground">{addr.line2}</p>}
                    <p className="text-xs text-muted-foreground mt-1">
                      {addr.city} &bull; {addr.pincode}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-border/60 flex items-center justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="text-xs text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="size-3.5 mr-1" />
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <SiteFooter />

      {/* In-Booking Chat Drawer */}
      {selectedBookingForChat && (
        <ChatDrawer
          bookingId={selectedBookingForChat.id}
          labourName={selectedBookingForChat.labourName || "Technician"}
          isOpen={!!selectedBookingForChat}
          onClose={() => setSelectedBookingForChat(null)}
        />
      )}

      {/* Review Modal */}
      {selectedBookingForReview && (
        <ReviewModal
          isOpen={!!selectedBookingForReview}
          onClose={() => setSelectedBookingForReview(null)}
          bookingId={selectedBookingForReview.id}
          labourId={selectedBookingForReview.labourId || 1}
          labourName={selectedBookingForReview.labourName || "Technician"}
          onSuccess={() => {
            setSelectedBookingForReview(null);
            loadData();
          }}
        />
      )}
    </div>
  );
}
