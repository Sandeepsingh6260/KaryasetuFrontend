import { Check } from "lucide-react";

interface Step {
  label: string;
  sub?: string;
}

interface StepIndicatorProps {
  steps: Step[];
  currentStep: number;
  onStepClick?: (idx: number) => void;
}

export function StepIndicator({ steps, currentStep, onStepClick }: StepIndicatorProps) {
  return (
    <div className="w-full">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2 sm:gap-3">
        {steps.map((step, idx) => {
          const isDone = idx < currentStep;
          const isCurrent = idx === currentStep;

          return (
            <button
              key={idx}
              type="button"
              disabled={!onStepClick}
              onClick={() => onStepClick && onStepClick(idx)}
              className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all ${
                isCurrent
                  ? "border-primary bg-primary/10 text-primary shadow-xs"
                  : isDone
                  ? "border-emerald-500/30 bg-emerald-500/5 text-foreground"
                  : "border-border/70 bg-card text-muted-foreground opacity-75"
              }`}
            >
              <div
                className={`flex size-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                  isCurrent
                    ? "bg-primary text-primary-foreground"
                    : isDone
                    ? "bg-emerald-600 text-white"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {isDone ? <Check className="size-4" /> : idx + 1}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold truncate leading-tight">{step.label}</p>
                {step.sub && <p className="text-[10px] text-muted-foreground truncate">{step.sub}</p>}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
