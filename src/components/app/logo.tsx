import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex h-7 w-7 flex-none items-center justify-center rounded-[7px] shadow-[0_2px_8px_rgba(250,80,15,.30)]",
        className,
      )}
      style={{ background: "var(--gradient-ember)" }}
    >
      <span
        className="block h-2.5 w-2.5 bg-white"
        style={{ clipPath: "polygon(0 100%, 50% 0, 100% 100%, 72% 100%, 50% 42%, 28% 100%)" }}
      />
    </span>
  );
}

export function LogoLink({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-[11px]", className)}>
      <LogoMark />
      <span className="text-base font-bold tracking-[-0.02em] text-[var(--ink-900)]">PullPilot</span>
    </Link>
  );
}
