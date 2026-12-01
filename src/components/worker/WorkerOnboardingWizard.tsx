import React, { useState } from "react";
import {
  Upload,
  CheckCircle2,
  FileText,
  Shield,
  ArrowRight,
  ArrowLeft,
  Clock,
  IndianRupee,
  Briefcase,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { StepIndicator } from "@/components/common/StepIndicator";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n";
import { saveLabourProfile, saveKycDoc } from "@/lib/api-client";

interface WorkerOnboardingWizardProps {
  onComplete?: () => void;
  initialData?: any;
}

export function WorkerOnboardingWizard({ onComplete, initialData }: WorkerOnboardingWizardProps) {
  const { t } = useTranslation();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: initialData?.name || "Ramu Lal Sharma",
    phone: initialData?.phone || "+91 98260 12345",
    categoryId: initialData?.categoryId || "electrician",
    experienceYears: initialData?.experienceYears || 6,
    area: initialData?.area || "Vijay Nagar & Sukhlia",
    city: initialData?.city || "Indore",
    serviceRadiusKm: initialData?.serviceRadiusKm || 15,
    about:
      initialData?.about ||
      "Govt ITI certified licensed electrician with 6+ years experience in domestic wiring and MCB panels.",
    skillsCsv: initialData?.skillsCsv || "House Wiring, Inverter Setup, MCB Repair",
    dailyRate: initialData?.dailyRate || 650,
    halfDayRate: initialData?.halfDayRate || 380,
    visitCharge: initialData?.visitCharge || 120,
    acceptsUrgent: initialData?.acceptsUrgent ?? true,
    startTime: "09:00",
    endTime: "19:00",
    slotMinutes: 60,
    agreeTerms: true,
    agreeSafetyCode: true,
  });

  const [uploadedDocs, setUploadedDocs] = useState<{ [key: string]: { name: string; url: string } }>({
    AADHAAR: { name: "ramu_aadhaar.pdf", url: "https://res.cloudinary.com/karyasetu/image/upload/kyc/ramu_aadhaar.jpg" },
    SKILL_CERTIFICATE: { name: "iti_trade_certificate.pdf", url: "https://res.cloudinary.com/karyasetu/image/upload/kyc/iti_cert.jpg" },
  });

  const steps = [
    { label: t("onboarding.step1", "1. Basic Profile"), sub: "Trade & Experience" },
    { label: t("onboarding.step2", "2. KYC Documents"), sub: "Identity Verification" },
    { label: t("onboarding.step3", "3. Rate Card"), sub: "Pricing & Offerings" },
    { label: t("onboarding.step4", "4. Availability"), sub: "Working Slots" },
    { label: t("onboarding.step5", "5. Agreement"), sub: "Submit to Review" },
  ];

  const handleFileUpload = (docType: string, file: File) => {
    const fakeUrl = URL.createObjectURL(file);
    setUploadedDocs((prev) => ({
      ...prev,
      [docType]: { name: file.name, url: fakeUrl },
    }));
    toast.success(`${docType.replace("_", " ")} uploaded successfully`);
  };

  const handleFinish = async () => {
    setLoading(true);
    try {
      await saveLabourProfile({
        name: formData.name,
        phone: formData.phone,
        categoryId: formData.categoryId,
        experienceYears: Number(formData.experienceYears),
        area: formData.area,
        city: formData.city,
        serviceRadiusKm: Number(formData.serviceRadiusKm),
        about: formData.about,
        skillsCsv: formData.skillsCsv,
        dailyRate: Number(formData.dailyRate),
        halfDayRate: Number(formData.halfDayRate),
        visitCharge: Number(formData.visitCharge),
        acceptsUrgent: formData.acceptsUrgent,
      });

      for (const [type, doc] of Object.entries(uploadedDocs)) {
        await saveKycDoc({
          docType: type,
          fileName: doc.name,
          cloudinaryUrl: doc.url,
        });
      }

      setSubmitted(true);
      toast.success("Onboarding application submitted for Admin KYC verification!");
      if (onComplete) onComplete();
    } catch {
      toast.error("Failed to submit onboarding details");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-3xl border border-border/80 bg-card p-8 text-center max-w-2xl mx-auto shadow-xl">
        <div className="size-16 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="size-9" />
        </div>
        <h2 className="font-display text-2xl font-bold text-foreground">Application Submitted Successfully!</h2>
        <p className="text-sm text-muted-foreground mt-2 max-w-md mx-auto">
          Your profile and KYC documents have been submitted to the Super Admin verification desk. You will be
          notified within 24–48 hours once verified.
        </p>

        <div className="mt-6 p-4 rounded-2xl bg-muted/40 border border-border text-left space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Trade Category:</span>
            <span className="font-bold uppercase text-foreground">{formData.categoryId}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Service City:</span>
            <span className="font-bold text-foreground">{formData.city}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">KYC Status:</span>
            <span className="font-bold text-amber-500">PENDING_ADMIN_REVIEW</span>
          </div>
        </div>

        <Button
          onClick={() => {
            setSubmitted(false);
            if (onComplete) onComplete();
          }}
          className="mt-6 bg-primary text-primary-foreground font-bold px-6"
        >
          Go to Worker Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header Banner */}
      <div className="rounded-2xl p-6 bg-linear-to-r from-primary to-primary/80 text-primary-foreground shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider">
            Worker Partner Onboarding
          </span>
          <h1 className="font-display text-xl sm:text-2xl font-bold mt-2">
            Complete Your Professional Profile &amp; KYC
          </h1>
          <p className="text-xs sm:text-sm text-white/80 mt-1">
            Get verified on KaryaSetu to receive guaranteed bookings and direct bank payouts.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white/10 backdrop-blur-xs px-4 py-2 rounded-xl text-xs font-bold">
          <Shield className="size-4 text-accent" />
          <span>Govt ITI &amp; Skill Certified</span>
        </div>
      </div>

      {/* Step Indicator */}
      <StepIndicator steps={steps} currentStep={currentStep} onStepClick={(idx) => setCurrentStep(idx)} />

      {/* Wizard Form Body */}
      <div className="rounded-2xl border border-border/80 bg-card p-6 sm:p-8 shadow-xs">
        {/* Step 1: Basic Profile */}
        {currentStep === 0 && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <h3 className="font-display text-base font-bold text-foreground">Step 1: Basic &amp; Trade Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1">Full Legal Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded-xl border border-border bg-muted/30 px-3.5 py-2.5 text-xs font-medium text-foreground focus:outline-hidden focus:ring-2 focus:ring-primary"
                  placeholder="e.g. Ramu Lal Sharma"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1">Mobile Phone</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full rounded-xl border border-border bg-muted/30 px-3.5 py-2.5 text-xs font-medium text-foreground focus:outline-hidden focus:ring-2 focus:ring-primary"
                  placeholder="+91 98260 XXXXX"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1">Primary Trade Category</label>
                <select
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  className="w-full rounded-xl border border-border bg-muted/30 px-3.5 py-2.5 text-xs font-medium text-foreground focus:outline-hidden focus:ring-2 focus:ring-primary"
                >
                  <option value="electrician">Electrician</option>
                  <option value="plumber">Plumber</option>
                  <option value="carpenter">Carpenter</option>
                  <option value="painter">Painter</option>
                  <option value="mason">Mason / Civil Work</option>
                  <option value="ac_technician">AC &amp; Appliance Tech</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1">Years of Experience</label>
                <input
                  type="number"
                  value={formData.experienceYears}
                  onChange={(e) => setFormData({ ...formData, experienceYears: Number(e.target.value) })}
                  className="w-full rounded-xl border border-border bg-muted/30 px-3.5 py-2.5 text-xs font-medium text-foreground focus:outline-hidden focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1">Operating City</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full rounded-xl border border-border bg-muted/30 px-3.5 py-2.5 text-xs font-medium text-foreground focus:outline-hidden focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1">Local Service Areas / Localities</label>
                <input
                  type="text"
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  className="w-full rounded-xl border border-border bg-muted/30 px-3.5 py-2.5 text-xs font-medium text-foreground focus:outline-hidden focus:ring-2 focus:ring-primary"
                  placeholder="e.g. Vijay Nagar, Palasia, Rau"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1">Skills &amp; Specializations (Comma separated)</label>
              <input
                type="text"
                value={formData.skillsCsv}
                onChange={(e) => setFormData({ ...formData, skillsCsv: e.target.value })}
                className="w-full rounded-xl border border-border bg-muted/30 px-3.5 py-2.5 text-xs font-medium text-foreground focus:outline-hidden focus:ring-2 focus:ring-primary"
                placeholder="House Wiring, Inverter Installation, Short Circuit Diagnostic"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1">About Your Work &amp; Experience</label>
              <textarea
                rows={3}
                value={formData.about}
                onChange={(e) => setFormData({ ...formData, about: e.target.value })}
                className="w-full rounded-xl border border-border bg-muted/30 px-3.5 py-2.5 text-xs font-medium text-foreground focus:outline-hidden focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        )}

        {/* Step 2: KYC Documents */}
        {currentStep === 1 && (
          <div className="space-y-5 animate-in fade-in duration-200">
            <div>
              <h3 className="font-display text-base font-bold text-foreground">Step 2: Identity &amp; Compliance Documents</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Upload clear scans or photos. Aadhaar and Trade/Skill certificates are required for approval.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Aadhaar Card */}
              <div className="p-4 rounded-2xl border border-border bg-muted/20 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="size-4 text-primary" />
                    <span className="text-xs font-bold text-foreground">Aadhaar Card (Front/Back)</span>
                  </div>
                  {uploadedDocs.AADHAAR && (
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                      Attached
                    </span>
                  )}
                </div>
                <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-border/80 hover:border-primary rounded-xl cursor-pointer bg-card transition-colors">
                  <Upload className="size-6 text-muted-foreground mb-1" />
                  <span className="text-xs font-semibold text-primary">Click to upload Aadhaar scan</span>
                  <span className="text-[10px] text-muted-foreground mt-0.5">PDF, PNG, JPG up to 5MB</span>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*,.pdf"
                    onChange={(e) => e.target.files?.[0] && handleFileUpload("AADHAAR", e.target.files[0])}
                  />
                </label>
                {uploadedDocs.AADHAAR && (
                  <p className="text-[11px] text-muted-foreground truncate font-mono">
                    File: {uploadedDocs.AADHAAR.name}
                  </p>
                )}
              </div>

              {/* Skill Certificate */}
              <div className="p-4 rounded-2xl border border-border bg-muted/20 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Briefcase className="size-4 text-primary" />
                    <span className="text-xs font-bold text-foreground">Skill / ITI Certificate</span>
                  </div>
                  {uploadedDocs.SKILL_CERTIFICATE && (
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                      Attached
                    </span>
                  )}
                </div>
                <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-border/80 hover:border-primary rounded-xl cursor-pointer bg-card transition-colors">
                  <Upload className="size-6 text-muted-foreground mb-1" />
                  <span className="text-xs font-semibold text-primary">Click to upload Trade Certificate</span>
                  <span className="text-[10px] text-muted-foreground mt-0.5">ITI, NCVT, or Govt Certificate</span>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*,.pdf"
                    onChange={(e) => e.target.files?.[0] && handleFileUpload("SKILL_CERTIFICATE", e.target.files[0])}
                  />
                </label>
                {uploadedDocs.SKILL_CERTIFICATE && (
                  <p className="text-[11px] text-muted-foreground truncate font-mono">
                    File: {uploadedDocs.SKILL_CERTIFICATE.name}
                  </p>
                )}
              </div>

              {/* PAN Card */}
              <div className="p-4 rounded-2xl border border-border bg-muted/20 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="size-4 text-primary" />
                    <span className="text-xs font-bold text-foreground">PAN Card (Tax / Payouts)</span>
                  </div>
                  {uploadedDocs.PAN && (
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                      Attached
                    </span>
                  )}
                </div>
                <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-border/80 hover:border-primary rounded-xl cursor-pointer bg-card transition-colors">
                  <Upload className="size-6 text-muted-foreground mb-1" />
                  <span className="text-xs font-semibold text-primary">Click to upload PAN Card</span>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*,.pdf"
                    onChange={(e) => e.target.files?.[0] && handleFileUpload("PAN", e.target.files[0])}
                  />
                </label>
              </div>

              {/* Police Verification */}
              <div className="p-4 rounded-2xl border border-border bg-muted/20 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield className="size-4 text-primary" />
                    <span className="text-xs font-bold text-foreground">Police Verification Certificate</span>
                  </div>
                  {uploadedDocs.POLICE && (
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                      Attached
                    </span>
                  )}
                </div>
                <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-border/80 hover:border-primary rounded-xl cursor-pointer bg-card transition-colors">
                  <Upload className="size-6 text-muted-foreground mb-1" />
                  <span className="text-xs font-semibold text-primary">Upload Police Clearance (Optional)</span>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*,.pdf"
                    onChange={(e) => e.target.files?.[0] && handleFileUpload("POLICE", e.target.files[0])}
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Rate Card */}
        {currentStep === 2 && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <h3 className="font-display text-base font-bold text-foreground">Step 3: Pricing Menu &amp; Rate Card</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl border border-border bg-muted/20 space-y-2">
                <label className="text-xs font-semibold text-muted-foreground block">Inspection / Visit Charge (₹)</label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
                  <input
                    type="number"
                    value={formData.visitCharge}
                    onChange={(e) => setFormData({ ...formData, visitCharge: Number(e.target.value) })}
                    className="w-full rounded-xl border border-border bg-card pl-9 pr-3 py-2 text-sm font-bold text-foreground"
                  />
                </div>
                <p className="text-[10px] text-muted-foreground">Standard inspection fee upon arrival</p>
              </div>

              <div className="p-4 rounded-2xl border border-border bg-muted/20 space-y-2">
                <label className="text-xs font-semibold text-muted-foreground block">Half Day Rate (4 Hours) (₹)</label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
                  <input
                    type="number"
                    value={formData.halfDayRate}
                    onChange={(e) => setFormData({ ...formData, halfDayRate: Number(e.target.value) })}
                    className="w-full rounded-xl border border-border bg-card pl-9 pr-3 py-2 text-sm font-bold text-foreground"
                  />
                </div>
                <p className="text-[10px] text-muted-foreground">For medium repairs &amp; fittings</p>
              </div>

              <div className="p-4 rounded-2xl border border-border bg-muted/20 space-y-2">
                <label className="text-xs font-semibold text-muted-foreground block">Full Day Rate (8 Hours) (₹)</label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
                  <input
                    type="number"
                    value={formData.dailyRate}
                    onChange={(e) => setFormData({ ...formData, dailyRate: Number(e.target.value) })}
                    className="w-full rounded-xl border border-border bg-card pl-9 pr-3 py-2 text-sm font-bold text-foreground"
                  />
                </div>
                <p className="text-[10px] text-muted-foreground">For full renovation or new installations</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-border bg-muted/20 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-foreground block">Accept Emergency &amp; Urgent Bookings</span>
                <span className="text-[11px] text-muted-foreground">Receive high-priority emergency calls with surge rates</span>
              </div>
              <input
                type="checkbox"
                checked={formData.acceptsUrgent}
                onChange={(e) => setFormData({ ...formData, acceptsUrgent: e.target.checked })}
                className="size-5 rounded border-border text-primary focus:ring-primary"
              />
            </div>
          </div>
        )}

        {/* Step 4: Availability */}
        {currentStep === 3 && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <h3 className="font-display text-base font-bold text-foreground">Step 4: Working Hours &amp; Schedule</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1">Start Time</label>
                <input
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  className="w-full rounded-xl border border-border bg-muted/30 px-3 py-2 text-xs font-bold text-foreground"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1">End Time</label>
                <input
                  type="time"
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  className="w-full rounded-xl border border-border bg-muted/30 px-3 py-2 text-xs font-bold text-foreground"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1">Max Service Radius (KM)</label>
                <input
                  type="number"
                  value={formData.serviceRadiusKm}
                  onChange={(e) => setFormData({ ...formData, serviceRadiusKm: Number(e.target.value) })}
                  className="w-full rounded-xl border border-border bg-muted/30 px-3 py-2 text-xs font-bold text-foreground"
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-muted/30 border border-border/80 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                <Clock className="size-4 text-primary" />
                <span>Standard Working Days: Monday to Saturday</span>
              </div>
              <p className="text-[11px] text-muted-foreground">
                You can block specific days or set holiday leaves anytime from your Worker Desk.
              </p>
            </div>
          </div>
        )}

        {/* Step 5: Digital Contract & Submit */}
        {currentStep === 4 && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <h3 className="font-display text-base font-bold text-foreground">Step 5: Code of Conduct &amp; Submission</h3>

            <div className="p-4 rounded-2xl border border-border bg-muted/20 space-y-3 text-xs text-muted-foreground">
              <p className="font-semibold text-foreground">Worker Partner Code of Conduct:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Always verify the 4-digit Customer Arrival OTP before commencing work.</li>
                <li>Adhere strictly to transparent platform rates with zero off-app extortion.</li>
                <li>Maintain professional behavior, punctuality, and job site cleanliness.</li>
                <li>Payouts are processed weekly directly to your registered UPI ID.</li>
              </ul>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.agreeTerms}
                  onChange={(e) => setFormData({ ...formData, agreeTerms: e.target.checked })}
                  className="size-4.5 rounded border-border text-primary focus:ring-primary"
                />
                <span className="text-xs font-medium text-foreground">
                  I agree to KaryaSetu Partner Terms of Service and 5% platform commission policy.
                </span>
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.agreeSafetyCode}
                  onChange={(e) => setFormData({ ...formData, agreeSafetyCode: e.target.checked })}
                  className="size-4.5 rounded border-border text-primary focus:ring-primary"
                />
                <span className="text-xs font-medium text-foreground">
                  I certify that all uploaded identity and skill documents are authentic and legally valid.
                </span>
              </label>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-8 pt-4 border-t border-border flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            disabled={currentStep === 0 || loading}
            onClick={() => setCurrentStep((s) => Math.max(s - 1, 0))}
            className="gap-2"
          >
            <ArrowLeft className="size-4" />
            Previous
          </Button>

          {currentStep < steps.length - 1 ? (
            <Button
              size="sm"
              onClick={() => setCurrentStep((s) => Math.min(s + 1, steps.length - 1))}
              className="bg-primary text-primary-foreground font-bold gap-2"
            >
              Next Step
              <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button
              size="sm"
              disabled={loading || !formData.agreeTerms || !formData.agreeSafetyCode}
              onClick={handleFinish}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold gap-2 px-6"
            >
              {loading ? "Submitting Application..." : "Submit for Verification"}
              <CheckCircle2 className="size-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
