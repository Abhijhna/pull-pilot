"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Activity, AlertTriangle, GitBranch, Gauge } from "lucide-react";
import { Badge, riskTone } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState, ErrorState, LoadingState } from "@/components/app/state";
import type { ReviewItem } from "@/types/app";

type Summary = {
  totalReviews: number;
  highRiskReviews: number;
  averageScore: number;
  repositories: number;
};

type IssueStat = {
  issueType: string;
  count: number;
};

async function loadJson<T>(url: string) {
  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Could not load dashboard data.");
  }

  return data as T;
}

export function DashboardClient() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [stats, setStats] = useState<IssueStat[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      loadJson<Summary>("/api/dashboard/summary"),
      loadJson<ReviewItem[]>("/api/dashboard/recent-reviews"),
      loadJson<IssueStat[]>("/api/dashboard/issue-stats"),
    ])
      .then(([summaryResult, reviewResult, statResult]) => {
        if (summaryResult.status === "fulfilled") setSummary(summaryResult.value);
        if (reviewResult.status === "fulfilled") setReviews(reviewResult.value);
        if (statResult.status === "fulfilled") setStats(statResult.value);

        const failed = [summaryResult, reviewResult, statResult].find((result) => result.status === "rejected");

        if (failed?.status === "rejected") {
          setError(failed.reason instanceof Error ? failed.reason.message : "Some dashboard data could not load.");
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState label="Loading your review activity" />;

  const maxStat = Math.max(1, ...stats.map((stat) => stat.count));
  const metrics = [
    { label: "PRs reviewed", value: summary?.totalReviews ?? 0, note: "saved reviews", icon: Activity },
    { label: "High-risk PRs", value: summary?.highRiskReviews ?? 0, note: "need attention", icon: AlertTriangle },
    { label: "Avg quality score", value: summary?.averageScore ?? 0, note: "review readiness", icon: Gauge },
    { label: "Repositories", value: summary?.repositories ?? 0, note: "synced from GitHub", icon: GitBranch },
  ];

  return (
    <div className="flex flex-col gap-7">
      <div>
        <span className="pp-eyebrow">Overview</span>
        <h1 className="mt-3 text-[34px] font-bold leading-none tracking-[-0.03em] text-[var(--ink-900)]">Review activity</h1>
        <p className="mt-2.5 max-w-xl text-[15px] leading-relaxed text-[var(--ink-600)]">
          A read on what your team has shipped through review: volume, risk, and where issues tend to cluster.
        </p>
      </div>
      {error ? <ErrorState title="Some dashboard data could not load" message={error} /> : null}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <Card key={metric.label}>
            <CardBody className="p-5">
              <div className="flex items-center justify-between">
                <div className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--ink-500)]">{metric.label}</div>
                <metric.icon className="h-4 w-4 text-[var(--ink-400)]" />
              </div>
              <p className="mt-4 text-[40px] font-bold leading-none tracking-[-0.03em] text-[var(--ink-900)]">{metric.value}</p>
              <p className="mt-2 text-[13px] text-[var(--ink-500)]">{metric.note}</p>
            </CardBody>
          </Card>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between px-5 py-[18px]">
            <h2 className="text-[15px] font-semibold">Recent reviews</h2>
            <Link href="/history" className="text-[13px] font-medium text-[var(--flame-ember)]">View all</Link>
          </CardHeader>
          <CardBody className="p-0">
            {reviews.length ? (
              reviews.map((review) => (
                <Link
                  key={review.id}
                  href={`/reviews/${review.id}`}
                  className="flex items-center justify-between gap-4 border-b border-[var(--ink-150)] px-5 py-3.5 text-left transition hover:bg-[var(--ink-100)]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold tracking-[-0.01em] text-[var(--ink-900)]">{review.pullRequest.title}</p>
                    <p className="mt-1 font-mono text-xs font-medium text-[var(--ink-500)]">{review.pullRequest.repository.fullName} · #{review.pullRequest.githubPrNumber}</p>
                  </div>
                  <div className="flex flex-none items-center gap-3">
                    <Badge tone={riskTone(review.riskLevel)}>{review.riskLevel}</Badge>
                    <span className="w-8 text-right text-[17px] font-bold tracking-[-0.02em] text-[var(--ink-900)]">{review.qualityScore}</span>
                  </div>
                </Link>
              ))
            ) : (
              <div className="p-5">
                <EmptyState title="No review history yet" text="Analyze a pull request and it will appear here." />
              </div>
            )}
          </CardBody>
        </Card>
        <Card className="overflow-hidden">
          <CardHeader className="px-5 py-[18px]">
            <h2 className="text-[15px] font-semibold">Where issues cluster</h2>
          </CardHeader>
          <CardBody className="flex min-h-[260px] flex-col justify-between gap-[18px] p-5">
            {stats.length ? (
              stats.map((stat, index) => (
                <div key={stat.issueType}>
                  <div className="mb-2 flex items-baseline justify-between">
                    <span className="text-[13px] font-medium text-[var(--ink-800)]">{stat.issueType}</span>
                    <span className="font-mono text-[13px] font-semibold text-[var(--ink-600)]">{stat.count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[var(--ink-100)]">
                    <div
                      className={index === 0 ? "h-2 rounded-full bg-[var(--flame-ember)]" : "h-2 rounded-full bg-[var(--ink-800)]"}
                      style={{ width: `${Math.round((stat.count / maxStat) * 100)}%` }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-[var(--ink-600)]">No issue patterns yet.</p>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
