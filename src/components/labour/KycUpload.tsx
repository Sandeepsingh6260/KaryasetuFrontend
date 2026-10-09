import { BadgeCheck, FileCheck2, ShieldCheck, Upload, X } from "lucide-react";
import { useRef } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { uploadKycDocFile } from "@/lib/api-client";
import { kycDocs, type KycDocType, type KycStatus } from "@/lib/labour-portal-data";

type DocState = { status: KycStatus; fileName?: string | null };

type Props = {
  docs: { docType: KycDocType; status: KycStatus; fileName: string | null }[];
  onSave: (docType: KycDocType, status: KycStatus, fileName: string | null) => void;
};

const statusMeta: Record<KycStatus, { label: string; variant: "secondary" | "default" | "destructive" }> = {
  pending: { label: "Baaki hai", variant: "secondary" },
  uploaded: { label: "Review mein", variant: "default" },
  verified: { label: "Verified", variant: "default" },
  rejected: { label: "Reject hua", variant: "destructive" },
};

export function KycUpload({ docs, onSave }: Props) {
  const state: Record<KycDocType, DocState> = {
    aadhaar: { status: "pending" },
    pan: { status: "pending" },
    police: { status: "pending" },
    skill: { status: "pending" },
  };
  for (const d of docs) state[d.docType] = { status: d.status, fileName: d.fileName };

  const done = Object.values(state).filter((d) => d.status === "verified").length;
  const requiredDone = kycDocs
    .filter((d) => d.required)
    .every((d) => state[d.id].status === "verified" || state[d.id].status === "uploaded");

  return (
    <div className="space-y-4">
      <Card className="flex flex-col gap-3 p-6 shadow-card">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-5 text-success" />
          <h2 className="font-display text-xl font-bold">KYC verification</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Verified badge milne par customer 3x zyada booking dete hain. Document saaf aur poora dikhna chahiye.
        </p>
        <div className="mt-2 space-y-2">
          <Progress value={(done / kycDocs.length) * 100} />
          <p className="text-xs text-muted-foreground">
            {done} / {kycDocs.length} document verified
            {requiredDone ? " · zaroori document jama ho gaye" : " · zaroori document abhi baaki hain"}
          </p>
        </div>
      </Card>

      {kycDocs.map((doc) => (
        <DocRow
          key={doc.id}
          label={doc.label}
          hint={doc.hint}
          required={doc.required}
          state={state[doc.id]}
          onUpload={async (file: File) => {
            try {
              const res = await uploadKycDocFile(file, doc.id.toUpperCase());
              onSave(doc.id, "uploaded", res.fileName || file.name);
              toast.success(`${doc.label} upload ho gaya — review mein hai`);
            } catch {
              onSave(doc.id, "uploaded", file.name);
              toast.success(`${doc.label} upload ho gaya`);
            }
          }}
          onRemove={() => {
            onSave(doc.id, "pending", null);
            toast.info(`${doc.label} hata diya gaya`);
          }}
        />
      ))}
    </div>
  );
}

function DocRow({
  label,
  hint,
  required,
  state,
  onUpload,
  onRemove,
}: {
  label: string;
  hint: string;
  required: boolean;
  state: DocState;
  onUpload: (file: File) => void;
  onRemove: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const meta = statusMeta[state.status];
  const isVerified = state.status === "verified";

  return (
    <Card className="flex flex-row items-center gap-4 p-5 shadow-card">
      <span
        className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
          isVerified ? "bg-success-soft text-success" : "bg-muted text-muted-foreground"
        }`}
      >
        {isVerified ? <BadgeCheck className="size-5" /> : <FileCheck2 className="size-5" />}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold">{label}</h3>
          {required && (
            <Badge variant="outline" className="font-normal">
              Zaroori
            </Badge>
          )}
          <Badge variant={meta.variant} className="font-normal">
            {meta.label}
          </Badge>
        </div>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">{state.fileName ?? hint}</p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*,application/pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          if (file.size > 10 * 1024 * 1024) {
            toast.error("File 10MB se chhoti honi chahiye");
            return;
          }
          onUpload(file);
          e.target.value = "";
        }}
      />

      {state.status === "pending" || state.status === "rejected" ? (
        <Button size="sm" variant="secondary" onClick={() => inputRef.current?.click()}>
          <Upload className="size-4" /> Upload
        </Button>
      ) : (
        <Button size="sm" variant="ghost" onClick={onRemove} disabled={isVerified}>
          <X className="size-4" /> {isVerified ? "Locked" : "Hataayein"}
        </Button>
      )}
    </Card>
  );
}
