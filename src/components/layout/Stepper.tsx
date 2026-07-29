import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export interface Step {
  id: string;
  label: string;
  icon: LucideIcon;
}

interface StepperProps {
  steps: Step[];
  currentStep: number;
  completedSteps: Set<string>;
  onStepClick: (stepIndex: number) => void;
}

export function Stepper({ steps, currentStep, completedSteps, onStepClick }: StepperProps) {
  return (
    <nav aria-label="Progress" className="w-full">
      <ol className="flex items-center">
        {steps.map((step, idx) => {
          const isCompleted = completedSteps.has(step.id);
          const isCurrent = currentStep === idx;
          const isClickable = isCompleted || idx < currentStep;
          const Icon = step.icon;

          return (
            <li
              key={step.id}
              className={cn("relative flex items-center", idx < steps.length - 1 && "flex-1")}
            >
              <button
                type="button"
                disabled={!isClickable}
                onClick={() => isClickable && onStepClick(idx)}
                className={cn(
                  "relative z-10 flex items-center gap-2 px-3 py-2 text-sm font-medium transition-colors",
                  isClickable ? "cursor-pointer" : "cursor-default",
                )}
              >
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold transition-colors",
                    isCurrent && "border-[#6C5CE7] bg-[#6C5CE7] text-white",
                    isCompleted && "border-emerald-500 bg-emerald-500 text-white",
                    !isCompleted &&
                      !isCurrent &&
                      "border-muted-foreground/30 text-muted-foreground",
                  )}
                >
                  {isCompleted ? (
                    <svg
                      className="size-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={3}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M4.5 12.75l6 6 9-13.5"
                      />
                    </svg>
                  ) : (
                    <Icon className="size-4" />
                  )}
                </span>
                <span
                  className={cn(
                    "hidden sm:inline",
                    isCurrent && "text-foreground font-semibold",
                    isCompleted && "text-emerald-600 dark:text-emerald-400",
                    !isCompleted && !isCurrent && "text-muted-foreground",
                  )}
                >
                  {step.label}
                </span>
              </button>

              {idx < steps.length - 1 && (
                <div
                  className={cn(
                    "flex-1 h-0.5 mx-2 rounded transition-colors",
                    completedSteps.has(step.id) ? "bg-emerald-500" : "bg-muted-foreground/20",
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
