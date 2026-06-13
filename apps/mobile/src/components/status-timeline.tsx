"use client";

import { cn } from "@pèlerin-apps/ui/lib/utils";
import { Check } from "lucide-react";

const STEPS = [
  { key: "assigned", label: "Assigned" },
  { key: "accepted", label: "Accepted" },
  { key: "in_transit", label: "In Transit" },
  { key: "delivered", label: "Delivered" },
] as const;

const STATUS_ORDER: Record<string, number> = {
  pending: -1,
  assigned: 0,
  accepted: 1,
  in_transit: 2,
  delivered: 3,
};

interface StatusTimelineProps {
  currentStatus: string;
}

export default function StatusTimeline({ currentStatus }: StatusTimelineProps) {
  const currentIndex = STATUS_ORDER[currentStatus] ?? -1;

  if (currentIndex < 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      {STEPS.map((step, index) => {
        const isCompleted = index < currentIndex;
        const isCurrent = index === currentIndex;
        const isLast = index === STEPS.length - 1;

        return (
          <div className="flex items-start gap-3" key={step.key}>
            {/* Connector line + dot */}
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full border-2 transition-colors",
                  isCompleted && "border-emerald-500 bg-emerald-500",
                  isCurrent && "border-blue-500 bg-blue-500",
                  !(isCompleted || isCurrent) && "border-muted-foreground/30"
                )}
              >
                {isCompleted ? (
                  <Check className="h-4 w-4 text-white" />
                ) : (
                  <div
                    className={cn(
                      "h-2.5 w-2.5 rounded-full",
                      isCurrent && "bg-white",
                      !isCurrent && "bg-muted-foreground/30"
                    )}
                  />
                )}
              </div>
              {!isLast && (
                <div
                  className={cn(
                    "mt-1 w-0.5 grow",
                    isCompleted ? "bg-emerald-500" : "bg-muted-foreground/20"
                  )}
                  style={{ minHeight: "1.5rem" }}
                />
              )}
            </div>

            {/* Label */}
            <div className="flex flex-col pt-1">
              <span
                className={cn(
                  "font-medium text-sm",
                  isCompleted && "text-emerald-600",
                  isCurrent && "font-semibold text-blue-600",
                  !(isCompleted || isCurrent) && "text-muted-foreground"
                )}
              >
                {step.label}
              </span>
              {isCurrent && (
                <span className="text-muted-foreground text-xs">Current</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
