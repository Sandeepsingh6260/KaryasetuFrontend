import { useState } from "react";
import { CheckCircle2, XCircle, AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ApproveRejectModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: "approve" | "reject";
  title: string;
  applicantName: string;
  itemType?: string;
  onConfirm: (reason?: string) => Promise<void> | void;
}

const DEFAULT_REASONS = [
  "Blurry or unreadable document photo",
  "Name mismatch between Aadhaar and Bank account",
  "Document expired or illegible issue date",
  "Incomplete address details or fake verification",
  "Does not meet minimum experience criteria",
];

export function ApproveRejectModal({
  isOpen,
  onClose,
  type,
  title,
  applicantName,
  itemType = "KYC Document",
  onConfirm,
}: ApproveRejectModalProps) {
  const [selectedReason, setSelectedReason] = useState(DEFAULT_REASONS[0]);
  const [customRemarks, setCustomRemarks] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const fullReason =
        type === "reject"
          ? `${selectedReason}${customRemarks ? `: ${customRemarks}` : ""}`
          : undefined;
      await onConfirm(fullReason);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`flex size-10 items-center justify-center rounded-xl ${
                type === "approve"
                  ? "bg-emerald-500/10 text-emerald-600"
                  : "bg-rose-500/10 text-rose-600"
              }`}
            >
              {type === "approve" ? (
                <CheckCircle2 className="size-5" />
              ) : (
                <XCircle className="size-5" />
              )}
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-foreground">{title}</h3>
              <p className="text-xs text-muted-foreground">
                {applicantName} &bull; {itemType}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-sm text-foreground">
          {type === "approve" ? (
            <p className="text-xs text-muted-foreground">
              Are you sure you want to approve this verification? The worker will be granted a
              digital verification badge and will become eligible to receive customer booking
              requests immediately.
            </p>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs">
                <AlertTriangle className="size-4 shrink-0" />
                <span>Please specify the exact reason for document rejection.</span>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
                  Standard Rejection Reason
                </label>
                <select
                  value={selectedReason}
                  onChange={(e) => setSelectedReason(e.target.value)}
                  className="w-full rounded-xl border border-border bg-muted/40 px-3 py-2 text-xs font-medium text-foreground focus:outline-hidden focus:ring-2 focus:ring-primary"
                >
                  {DEFAULT_REASONS.map((r, i) => (
                    <option key={i} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
                  Additional Remarks (Optional)
                </label>
                <textarea
                  rows={3}
                  value={customRemarks}
                  onChange={(e) => setCustomRemarks(e.target.value)}
                  placeholder="Type specific guidelines for the worker..."
                  className="w-full rounded-xl border border-border bg-muted/40 px-3 py-2 text-xs text-foreground focus:outline-hidden focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <Button variant="outline" size="sm" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={loading}
            className={
              type === "approve"
                ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                : "bg-rose-600 hover:bg-rose-700 text-white"
            }
          >
            {loading ? "Processing..." : type === "approve" ? "Confirm Approval" : "Confirm Rejection"}
          </Button>
        </div>
      </div>
    </div>
  );
}
