import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: "neutral" | "green" | "amber" | "red" | "blue";
};

const tones = {
  neutral: "bg-[var(--ink-100)] text-[var(--ink-700)]",
  green: "bg-[var(--color-success-soft)] text-[var(--color-success)]",
  amber: "bg-[var(--color-warning-soft)] text-[var(--color-warning)]",
  red: "bg-[var(--color-danger-soft)] text-[var(--color-danger)]",
  blue: "bg-[var(--color-info-soft)] text-[var(--color-info)]",
};

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn("inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-medium capitalize", tones[tone], className)}
      {...props}
    />
  );
}

export function riskTone(risk?: string) {
  if (risk === "Low") return "green";
  if (risk === "Medium") return "amber";
  if (risk === "High") return "red";
  return "neutral";
}
