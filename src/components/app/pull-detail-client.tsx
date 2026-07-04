"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, BrainCircuit, CheckCircle2, FileCode2, Files, GitPullRequest, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState, ErrorState, LoadingState } from "@/components/app/state";
import type { ChangedFile, ReviewItem } from "@/types/app";

const analysisSteps = [
  "Fetching diff",
  "Parsing changed lines",
  "Checking validation and error paths",
  "Cross-referencing existing tests",
  "Scoring and drafting review notes",
];

function diffTone(line: string) {
  if (line.startsWith("+")) return "bg-[var(--green-100)] text-[var(--green-600)]";
  if (line.startsWith("-")) return "bg-[var(--red-100)] text-[var(--red-600)]";
  if (line.startsWith("@@")) return "bg-[var(--ink-100)] text-[var(--ink-500)]";
  return "text-[var(--ink-800)]";
}

function AnalysisStream({ fileCount }: { fileCount: number }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStep((current) => Math.min(current + 1, analysisSteps.length - 1));
    }, 900);

    return () => window.clearInterval(timer);
  }, []);

  const progress = Math.round((Math.min(step + 1, analysisSteps.length) / analysisSteps.length) * 100);

  return (
    <section className="overflow-hidden rounded-[14px] bg-[var(--pp-panel)] text-white shadow-[var(--shadow-md)]">
      <div className="relative p-5">
        <div className="absolute inset-0 opacity-20">
          <div className="pullpilot-scan h-full w-full" />
        </div>
        <div className="relative">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-white text-zinc-950">
                <BrainCircuit className="h-5 w-5" />
                <span className="absolute inset-0 rounded-xl ring-4 ring-white/20 pullpilot-pulse" />
              </span>
              <div>
                <div className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-white/55">pullpilot · review job</div>
                <h3 className="mt-1 text-base font-semibold">Reviewing {fileCount} changed {fileCount === 1 ? "file" : "files"}</h3>
              </div>
            </div>
            <span className="font-mono text-xs font-medium text-[var(--flame-amber)]">running</span>
          </div>
          <div className="mb-[18px] h-[3px] overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-[var(--gradient-ember)] transition-all duration-500 ease-out" style={{ width: `${progress}%` }} />
          </div>
          <div className="flex flex-col gap-[11px]">
            {analysisSteps.map((label, index) => {
              const done = index < step;
              const active = index === step;

              return (
                <div key={label} className="flex items-center gap-[11px] font-mono text-[13px] font-medium">
                  {done ? <CheckCircle2 className="h-[15px] w-[15px] flex-none text-[var(--flame-amber)]" /> : null}
                  {active ? <span className="mx-[3px] h-2 w-2 flex-none rounded-full bg-[var(--flame-amber)] pullpilot-dot" /> : null}
                  {!done && !active ? <span className="mx-[3px] h-2 w-2 flex-none rounded-full border border-white/25" /> : null}
                  <span className={active ? "text-white" : "text-white/60"}>{label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export function PullDetailClient({ repoId, pullNumber }: { repoId: string; pullNumber: string }) {
  const router = useRouter();
  const [files, setFiles] = useState<ChangedFile[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/github/repos/${repoId}/pulls/${pullNumber}/files`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "We could not load changed files.");
        setFiles(data);
      })
      .catch((loadError) => setError(loadError.message))
      .finally(() => setLoading(false));
  }, [pullNumber, repoId]);

  const fileTypes = useMemo(() => {
    const types = new Set(files.map((file) => file.filename.split(".").pop() || "other"));
    return ["all", ...Array.from(types)];
  }, [files]);

  const totals = useMemo(() => ({
    files: files.length,
    additions: files.reduce((sum, file) => sum + file.additions, 0),
    deletions: files.reduce((sum, file) => sum + file.deletions, 0),
  }), [files]);

  const shownFiles = filter === "all"
    ? files
    : files.filter((file) => file.filename.endsWith(`.${filter}`));

  async function analyze() {
    setAnalyzing(true);
    setError("");

    try {
      const response = await fetch("/api/reviews/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoId, pullNumber: Number(pullNumber) }),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "PullPilot could not analyze this PR.");

      router.push(`/reviews/${(data as ReviewItem).id}`);
    } catch (analyzeError) {
      setError(analyzeError instanceof Error ? analyzeError.message : "PullPilot could not analyze this PR.");
    } finally {
      setAnalyzing(false);
    }
  }

  if (loading) return <LoadingState label="Loading pull request files" />;

  return (
    <div className="flex flex-col gap-[22px]">
      <section>
        <ButtonLink href={`/repositories/${repoId}/pulls`} variant="ghost" className="-ml-3 mb-2">
          <ArrowLeft className="h-4 w-4" />
          Back to pull requests
        </ButtonLink>
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2 font-mono text-xs font-medium text-[var(--ink-500)]">
              <GitPullRequest className="h-[15px] w-[15px] text-[var(--green-600)]" />
              Pull request #{pullNumber}
            </div>
            <h1 className="mt-2.5 text-[28px] font-bold leading-tight tracking-[-0.025em] text-[var(--ink-900)]">Review changed files before analysis</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--ink-600)]">
              Inspect the diff, filter by file type, then ask PullPilot for a focused review and test plan.
            </p>
          </div>
          <div className="flex flex-none items-center gap-2.5">
            <Button variant="secondary">View last review</Button>
            <Button onClick={analyze} disabled={analyzing || !files.length} className="h-11 px-5">
              <Sparkles className="h-4 w-4" />
              {analyzing ? "Analyzing" : "Run review"}
            </Button>
          </div>
        </div>
      </section>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-[18px] py-4">
          <div className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--ink-500)]">Files changed</div>
          <div className="mt-2 text-[26px] font-bold tracking-[-0.02em] text-[var(--ink-900)]">{totals.files}</div>
        </div>
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-[18px] py-4">
          <div className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--green-600)]">Additions</div>
          <div className="mt-2 text-[26px] font-bold tracking-[-0.02em] text-[var(--green-600)]">+{totals.additions}</div>
        </div>
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-[18px] py-4">
          <div className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--red-600)]">Deletions</div>
          <div className="mt-2 text-[26px] font-bold tracking-[-0.02em] text-[var(--red-600)]">-{totals.deletions}</div>
        </div>
      </div>

      {error ? <ErrorState title="PullPilot could not finish the analysis" message={error} /> : null}
      {analyzing ? <AnalysisStream fileCount={files.length} /> : null}

      <section className="sticky top-[60px] z-10 rounded-xl border border-[var(--color-border)] bg-[var(--paper)]/95 p-3 backdrop-blur">
        <div className="flex flex-wrap gap-2">
          {fileTypes.map((type) => (
            <button
              key={type}
              className={`h-8 rounded-full border px-3.5 font-mono text-xs font-medium transition ${filter === type ? "border-[var(--ink-900)] bg-[var(--ink-900)] text-[var(--paper)]" : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--ink-600)] hover:text-[var(--ink-900)]"}`}
              onClick={() => setFilter(type)}
            >
              {type}
            </button>
          ))}
        </div>
      </section>

      {shownFiles.length ? (
        <div className="flex flex-col gap-3.5">
          {shownFiles.map((file) => (
            <Card key={file.filename} className="overflow-hidden">
              <CardHeader className="flex flex-col gap-3 bg-[var(--paper)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <FileCode2 className="h-4 w-4 flex-none text-[var(--ink-400)]" />
                    <h2 className="break-all font-mono text-[13px] font-medium text-[var(--ink-900)]">{file.filename}</h2>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge tone={file.status === "added" ? "green" : "neutral"}>{file.status}</Badge>
                  <span className="font-mono text-xs font-semibold text-[var(--green-600)]">+{file.additions}</span>
                  <span className="font-mono text-xs font-semibold text-[var(--red-600)]">-{file.deletions}</span>
                </div>
              </CardHeader>
              <CardBody className="p-0">
                {file.patch ? (
                  <pre className="overflow-x-auto p-0 text-[12.5px] leading-[21px]">
                    {file.patch.split("\n").map((line, index) => (
                      <code
                        key={`${file.filename}-${index}`}
                        className={`grid grid-cols-[44px_1fr] whitespace-pre-wrap ${diffTone(line)}`}
                      >
                        <span className="select-none pr-3 text-right text-[var(--ink-300)]">{line.startsWith("@@") ? " " : index}</span>
                        <span className="break-words pl-3.5">{line || " "}</span>
                      </code>
                    ))}
                  </pre>
                ) : (
                  <div className="flex items-center gap-3 p-5 text-sm text-[var(--ink-600)]">
                    <Files className="h-4 w-4" />
                    This file has no text patch available.
                  </div>
                )}
              </CardBody>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState title="No files match this filter" text="Choose a different file type." />
      )}
    </div>
  );
}
