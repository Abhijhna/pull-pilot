import Link from "next/link";
import { ArrowRight, FileText, GitBranch, ListChecks, ShieldCheck } from "lucide-react";
import { LogoLink } from "@/components/app/logo";

const features = [
  {
    icon: FileText,
    label: "Plain-language summary",
    text: "What the pull request actually changes, in a few sentences — no wading through the diff to get the gist.",
  },
  {
    icon: ShieldCheck,
    label: "Risk signals",
    text: "Security, performance, and reliability concerns are surfaced with a severity and the exact line they sit on.",
  },
  {
    icon: ListChecks,
    label: "A test plan you can run",
    text: "Unit, integration, edge, negative, and regression cases suggested for the paths this change touches.",
  },
  {
    icon: GitBranch,
    label: "Straight from GitHub",
    text: "Works off your repositories, open pull requests, changed files, and diffs. Nothing to copy and paste.",
  },
];

const steps = [
  { n: "01", title: "Connect GitHub", text: "Bring a personal access token with repo read access. Your keys, your data." },
  { n: "02", title: "Pick a pull request", text: "Browse synced repositories and open the PR you want a second opinion on." },
  { n: "03", title: "Read the review", text: "Get a quality score, findings, and a test plan in one focused view." },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[var(--paper)] text-[var(--ink-900)]">
        <header className="sticky top-0 z-20 border-b border-[var(--color-border)] bg-[var(--pp-header-bg)] backdrop-blur">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
            <LogoLink />
            <Link
              href="/login"
              className="inline-flex h-9 items-center rounded-[7px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-medium text-[var(--ink-900)] transition hover:bg-[var(--ink-100)]"
            >
              Open workspace
            </Link>
          </div>
        </header>

        <section className="mx-auto grid max-w-6xl items-center gap-14 px-6 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:py-28">
          <div>
            <span className="pp-eyebrow">AI review assistant</span>
            <h1 className="mt-5 text-[56px] font-bold leading-[1.03] tracking-[-0.045em] text-[var(--ink-900)] max-lg:text-5xl max-sm:text-[40px]">
              Catch risky pull requests before they ship.
            </h1>
            <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-[var(--ink-600)]">
              PullPilot reviews the pull requests you point it at — a quality score, the findings that matter, and a
              practical test plan — so the risky ones don&apos;t slip through.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href="/login"
                className="inline-flex h-11 items-center gap-2 rounded-[7px] bg-[var(--ink-900)] px-5 text-sm font-medium text-[var(--paper)] transition hover:bg-[var(--flame-ember)]"
              >
                Start reviewing
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="#how"
                className="inline-flex h-11 items-center rounded-[7px] border border-[var(--color-border)] bg-[var(--color-surface)] px-5 text-sm font-medium text-[var(--ink-900)] transition hover:bg-[var(--ink-100)]"
              >
                See how it works
              </Link>
            </div>
            <p className="mt-7 font-mono text-xs font-medium text-[var(--ink-500)]">
              Bring your own GitHub + OpenRouter keys · Nothing hidden behind app-owned credentials
            </p>
          </div>

          <div className="relative">
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-6 -z-10 rounded-[32px] opacity-70 blur-2xl"
              style={{ background: "radial-gradient(60% 60% at 70% 30%, var(--flame-50), transparent 70%)" }}
            />
            <div className="rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5 shadow-[var(--shadow-lg)]">
              <div className="rounded-[15px] bg-[var(--pp-panel)] p-6 text-white">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-white/50">Quality score</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-white/70">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--flame-amber)]" />
                    medium risk
                  </span>
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-[64px] font-bold leading-none tracking-[-0.04em]">82</span>
                  <span className="text-lg font-medium text-white/45">/100</span>
                </div>
                <div className="mt-5 flex gap-[3px]">
                  {Array.from({ length: 10 }).map((_, index) => (
                    <div key={index} className={`h-2 flex-1 rounded-sm ${index < 8 ? "bg-[var(--flame-ember)]" : "bg-white/15"}`} />
                  ))}
                </div>
                <p className="mt-5 text-sm leading-relaxed text-white/70">
                  This PR looks close, but it needs stronger validation around the webhook path and a regression test for
                  retry behavior.
                </p>
                <div className="mt-5 flex items-center gap-5 border-t border-white/10 pt-4 font-mono text-[11px] font-medium text-white/60">
                  <span><span className="text-white">3</span> findings</span>
                  <span><span className="text-white">3</span> tests</span>
                  <span className="ml-auto">openai/gpt-4o-mini</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-[var(--color-border)] bg-[var(--paper-pure)]">
          <div className="mx-auto max-w-6xl px-6 py-20 lg:py-24">
            <span className="pp-eyebrow">What you get</span>
            <h2 className="mt-4 max-w-2xl text-[32px] font-bold leading-tight tracking-[-0.03em] text-[var(--ink-900)]">
              A review that reads like a careful teammate wrote it.
            </h2>
            <div className="mt-12 grid gap-5 sm:grid-cols-2">
              {features.map((feature) => (
                <div
                  key={feature.label}
                  className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)]"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[var(--flame-50)] text-[var(--flame-ember)]">
                    <feature.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.01em] text-[var(--ink-900)]">{feature.label}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink-600)]">{feature.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how" className="border-t border-[var(--color-border)] scroll-mt-16">
          <div className="mx-auto max-w-6xl px-6 py-20 lg:py-24">
            <span className="pp-eyebrow">How it works</span>
            <h2 className="mt-4 max-w-2xl text-[32px] font-bold leading-tight tracking-[-0.03em] text-[var(--ink-900)]">
              Three steps from token to review.
            </h2>
            <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-border)] md:grid-cols-3">
              {steps.map((step) => (
                <div key={step.n} className="bg-[var(--color-surface)] p-7">
                  <span className="font-mono text-[13px] font-semibold text-[var(--flame-ember)]">{step.n}</span>
                  <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.01em] text-[var(--ink-900)]">{step.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink-600)]">{step.text}</p>
                </div>
              ))}
            </div>
            <div className="mt-12 flex flex-wrap items-center gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--paper-pure)] px-7 py-6 shadow-[var(--shadow-sm)]">
              <div>
                <h3 className="text-[17px] font-semibold tracking-[-0.01em] text-[var(--ink-900)]">Ready to look at a real pull request?</h3>
                <p className="mt-1 text-[15px] text-[var(--ink-600)]">Connect your keys and run a review in a couple of minutes.</p>
              </div>
              <Link
                href="/login"
                className="ml-auto inline-flex h-11 items-center gap-2 rounded-[7px] bg-[var(--ink-900)] px-5 text-sm font-medium text-[var(--paper)] transition hover:bg-[var(--flame-ember)]"
              >
                Start reviewing
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        <footer className="border-t border-[var(--color-border)]">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8">
            <LogoLink />
            <p className="font-mono text-xs font-medium text-[var(--ink-500)]">Reviews pull requests with your own GitHub and OpenRouter keys.</p>
          </div>
        </footer>
      </main>
  );
}
