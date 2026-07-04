"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { Badge, riskTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState, ErrorState, LoadingState } from "@/components/app/state";
import { formatDate } from "@/lib/utils";
import type { ReviewItem } from "@/types/app";

export function HistoryClient() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [risk, setRisk] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function load() {
    fetch("/api/reviews")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "We could not load review history.");
        setReviews(data);
      })
      .catch((loadError) => setError(loadError.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  const filtered = useMemo(
    () => risk === "all" ? reviews : reviews.filter((review) => review.riskLevel.toLowerCase() === risk),
    [reviews, risk],
  );

  async function remove(id: string) {
    if (!window.confirm("Delete this review from history?")) return;

    const response = await fetch(`/api/reviews/${id}`, { method: "DELETE" });

    if (response.ok) {
      setReviews((current) => current.filter((review) => review.id !== id));
    }
  }

  if (loading) return <LoadingState label="Loading review history" />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="flex flex-col gap-[22px]">
      <div>
        <span className="pp-eyebrow">History</span>
        <h1 className="mt-3 text-[34px] font-bold leading-none tracking-[-0.03em] text-[var(--ink-900)]">Saved reviews</h1>
      </div>
      <div className="flex gap-2">
        {["all", "low", "medium", "high"].map((item) => (
          <button
            key={item}
            onClick={() => setRisk(item)}
            className={`h-8 rounded-full border px-3.5 font-mono text-xs font-medium capitalize ${risk === item ? "border-[var(--ink-900)] bg-[var(--ink-900)] text-[var(--paper)]" : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--ink-600)]"}`}
          >
            {item}
          </button>
        ))}
      </div>
      {filtered.length ? (
        <Card className="overflow-hidden">
          <div className="grid grid-cols-[88px_1fr_160px_110px_80px_56px] gap-4 border-b border-[var(--color-border)] bg-[var(--paper)] px-5 py-3 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--ink-500)] max-lg:hidden">
            <span>Date</span><span>Pull request</span><span>Repository</span><span>Risk</span><span className="text-right">Score</span><span />
          </div>
          {filtered.map((review) => (
            <div key={review.id} className="grid gap-4 border-b border-[var(--ink-150)] px-5 py-[15px] lg:grid-cols-[88px_1fr_160px_110px_80px_56px] lg:items-center">
              <span className="font-mono text-xs font-medium text-[var(--ink-500)]">{formatDate(review.createdAt)}</span>
              <Link href={`/reviews/${review.id}`} className="min-w-0">
                <span className="block truncate text-sm font-semibold tracking-[-0.01em] text-[var(--ink-900)]">{review.pullRequest.title}</span>
                <span className="font-mono text-[11px] font-medium text-[var(--ink-400)]">#{review.pullRequest.githubPrNumber}</span>
              </Link>
              <span className="truncate font-mono text-xs font-medium text-[var(--ink-600)]">{review.pullRequest.repository.fullName}</span>
              <span><Badge tone={riskTone(review.riskLevel)}>{review.riskLevel}</Badge></span>
              <span className="text-right text-base font-bold tracking-[-0.02em] text-[var(--ink-900)]">{review.qualityScore}</span>
              <Button variant="ghost" className="h-8 px-2" onClick={() => remove(review.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </Card>
      ) : (
        <EmptyState title="No review history yet" text="Analyze a pull request and it will appear here." />
      )}
    </div>
  );
}
