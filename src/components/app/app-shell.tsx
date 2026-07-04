"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { BarChart3, GitBranch, History, LogOut, Moon, SlidersHorizontal, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogoLink } from "@/components/app/logo";
import { getServerTheme, getTheme, subscribeTheme, toggleTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: BarChart3, id: "dashboard" },
  { href: "/repositories", label: "Repositories", icon: GitBranch, id: "repositories" },
  { href: "/history", label: "History", icon: History, id: "history" },
  { href: "/settings", label: "Settings", icon: SlidersHorizontal, id: "settings" },
];

function crumbFor(pathname: string, title: string) {
  if (pathname.includes("/repositories/") && pathname.includes("/pulls/")) return title;
  if (pathname.includes("/repositories/")) return "Pull requests";
  if (pathname.includes("/reviews/")) return "Review";
  return title;
}

export function AppShell({ children, title }: { children: React.ReactNode; title: string }) {
  const pathname = usePathname();
  const theme = useSyncExternalStore(subscribeTheme, getTheme, getServerTheme);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[var(--paper)] text-[var(--ink-900)]">
      <aside className="hidden h-screen w-[236px] flex-none flex-col border-r border-[var(--color-border)] bg-[var(--paper-pure)] lg:flex">
        <LogoLink className="px-[22px] pb-5 pt-[22px]" />
        <nav className="flex flex-col gap-0.5 px-3 py-1.5">
          <div className="px-2.5 pb-2 pt-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--ink-400)]">
            Workspace
          </div>
          {nav.map((item) => {
            const active = item.href === "/repositories"
              ? pathname.startsWith("/repositories")
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex w-full items-center gap-[11px] rounded-[9px] px-3 py-[9px] text-sm tracking-[-0.01em] transition",
                  active
                    ? "bg-[var(--ink-100)] font-semibold text-[var(--ink-900)]"
                    : "font-medium text-[var(--ink-600)] hover:bg-[var(--ink-100)] hover:text-[var(--ink-900)]",
                )}
              >
                {active ? <span className="absolute bottom-[7px] left-0 top-[7px] w-[3px] rounded-[3px] bg-[var(--flame-ember)]" /> : null}
                <item.icon className="h-[18px] w-[18px]" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto p-4">
          <div className="flex items-center gap-[11px] rounded-xl border border-[var(--color-border)] bg-[var(--paper)] p-3">
            <span className="flex h-[34px] w-[34px] flex-none items-center justify-center rounded-full bg-[var(--ink-200)] text-[13px] font-semibold text-[var(--ink-700)]">
              PP
            </span>
            <div className="min-w-0 leading-tight">
              <div className="truncate text-[13px] font-semibold">workspace</div>
              <div className="mt-1 flex items-center gap-1.5 font-mono text-[11px] font-medium text-[var(--ink-500)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--green-600)]" />
                GitHub connected
              </div>
            </div>
          </div>
        </div>
      </aside>
      <div className="flex h-screen min-w-0 flex-1 flex-col">
        <header className="relative z-20 flex h-[60px] flex-none items-center justify-between border-b border-[var(--color-border)] bg-[var(--pp-header-bg)] px-8 backdrop-blur">
          <div className="font-mono text-xs font-medium uppercase tracking-[0.06em] text-[var(--ink-500)]">
            {crumbFor(pathname, title)}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              title="Toggle theme"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[7px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--ink-700)]"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <span className="inline-flex h-[30px] items-center gap-[7px] rounded-full border border-[var(--color-border)] px-3 font-mono text-xs font-medium text-[var(--ink-600)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--flame-ember)]" />
              openai/gpt-4o-mini
            </span>
            <Button variant="ghost" onClick={() => signOut({ callbackUrl: "/" })}>
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </header>
        <main className="pp-scroll flex-1 overflow-y-auto overflow-x-hidden">
          <div className="mx-auto max-w-[1140px] px-10 pb-24 pt-[38px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
