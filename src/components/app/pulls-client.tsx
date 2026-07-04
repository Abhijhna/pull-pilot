"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, GitBranch, GitPullRequest } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState, ErrorState, LoadingState } from "@/components/app/state";
import { formatDate } from "@/lib/utils";
import type { PullRequestItem } from "@/types/app";

export function PullsClient({ repoId }: { repoId: string }) {
  const [pulls, setPulls] = useState<PullRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/github/repos/${repoId}/pulls`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "We could not load pull requests.");
        setPulls(data);
      })
      .catch((loadError) => setError(loadError.message))
      .finally(() => setLoading(false));
  }, [repoId]);

  if (loading) return <LoadingState label="Loading open pull requests" />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="flex flex-col gap-[22px]">
      <Link href="/repositories" className="inline-flex items-center gap-[7px] self-start p-0 text-[13px] font-medium text-[var(--ink-500)]">
        <ArrowLeft className="h-4 w-4" />
        All repositories
      </Link>
      <div>
        <span className="pp-eyebrow">Pull requests</span>
        <h1 className="mt-3 text-[30px] font-bold leading-none tracking-[-0.03em] text-[var(--ink-900)]">Open pull requests</h1>
      </div>
      <div className="flex gap-2">
        {["Open", "Closed", "All"].map((item) => (
          <button key={item} className={`h-9 rounded-full border px-4 font-mono text-xs font-medium ${item === "Open" ? "border-[var(--ink-900)] bg-[var(--ink-900)] text-[var(--paper)]" : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--ink-600)]"}`}>
            {item}
          </button>
        ))}
      </div>
      {pulls.length ? (
        <Card className="overflow-hidden">
          {pulls.map((pull) => (
            <Link
              key={pull.id}
              href={`/repositories/${repoId}/pulls/${pull.githubPrNumber}`}
              className="flex w-full items-center gap-[18px] border-b border-[var(--ink-150)] px-5 py-[18px] text-left transition hover:bg-[var(--ink-100)]"
            >
              <GitPullRequest className="mt-0.5 h-[19px] w-[19px] flex-none self-start text-[var(--green-600)]" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-[15px] font-semibold tracking-[-0.01em] text-[var(--ink-900)]">{pull.title}</span>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-3 font-mono text-xs font-medium text-[var(--ink-500)]">
                  <span>#{pull.githubPrNumber}</span>
                  <span>opened {formatDate(pull.createdAt)} by {pull.author}</span>
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-[var(--ink-100)] px-2 py-0.5 text-[var(--ink-600)]">
                    <GitBranch className="h-3 w-3" />
                    {pull.branchName} <span className="text-[var(--ink-300)]">to</span> main
                  </span>
                </div>
              </div>
              <div className="flex flex-none items-center gap-4">
                <Badge tone="green">{pull.status}</Badge>
                <span className="inline-flex h-6 items-center rounded-full bg-[var(--ink-100)] px-3 font-mono text-[11px] font-medium text-[var(--ink-500)]">not reviewed</span>
              </div>
            </Link>
          ))}
        </Card>
      ) : (
        <EmptyState title="No open pull requests" text="Choose another repository or open a pull request on GitHub." />
      )}
    </div>
  );
}
