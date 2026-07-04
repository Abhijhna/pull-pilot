"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, CheckCircle2, FlaskConical } from "lucide-react";
import { Badge, riskTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { ErrorState, LoadingState } from "@/components/app/state";
import type { ReviewItem } from "@/types/app";

export function ReviewClient({ id }: { id: string }) {
  const [review, setReview] = useState<ReviewItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/reviews/${id}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "We could not load this review.");
        setReview(data);
      })
      .catch((loadError) => setError(loadError.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingState label="Loading review result" />;
  if (error) return <ErrorState message={error} />;
  if (!review) return <ErrorState message="Review not found." />;

  const filled = Math.round(review.qualityScore / 10);

  return (
    <div className="flex flex-col gap-6">
      <Link href="/history" className="inline-flex items-center gap-[7px] self-start p-0 text-[13px] font-medium text-[var(--ink-500)]">
        <ArrowLeft className="h-4 w-4" />
        Back to reviews
      </Link>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_300px]">
        <div>
          <span className="pp-eyebrow">Review · #{review.pullRequest.githubPrNumber}</span>
          <h1 className="mt-3 max-w-xl text-[28px] font-bold leading-tight tracking-[-0.025em] text-[var(--ink-900)]">{review.pullRequest.title}</h1>
          <div className="mt-[18px] flex flex-wrap items-center gap-2">
            <Badge tone={riskTone(review.riskLevel)}>{review.riskLevel} risk</Badge>
            <Badge>{review.aiModel}</Badge>
            <Badge tone="green">completed</Badge>
          </div>
          <p className="mt-[18px] max-w-2xl text-base leading-relaxed text-[var(--ink-800)]">{review.summary}</p>
          <div className="mt-[18px] border-l-2 border-[var(--flame-ember)] py-0.5 pl-4">
            <div className="mb-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--flame-ember)]">Recommendation</div>
            <p className="m-0 max-w-xl text-[15px] font-medium leading-relaxed text-[var(--ink-900)]">{review.finalRecommendation}</p>
          </div>
        </div>
        <div className="rounded-[18px] bg-[var(--pp-panel)] p-6 text-white shadow-[var(--shadow-md)]">
          <div className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-white/50">Quality score</div>
          <div className="mt-3.5 flex items-baseline gap-1">
            <span className="text-[64px] font-bold leading-none tracking-[-0.04em]">{review.qualityScore}</span>
            <span className="text-lg font-medium text-white/45">/100</span>
          </div>
          <div className="mt-[18px] flex gap-[3px]">
            {Array.from({ length: 10 }).map((_, index) => (
              <div key={index} className={`h-2 flex-1 rounded-sm ${index < filled ? "bg-[var(--flame-ember)]" : "bg-white/15"}`} />
            ))}
          </div>
          <div className="mt-[18px] flex flex-col gap-2.5 border-t border-white/10 pt-4 font-mono text-xs font-medium">
            <div className="flex justify-between"><span className="text-white/50">Findings</span><span>{review.issues.length}</span></div>
            <div className="flex justify-between"><span className="text-white/50">Suggested tests</span><span>{review.testSuggestions.length}</span></div>
            <div className="flex justify-between"><span className="text-white/50">Risk</span><span className="text-[var(--flame-amber)]">{review.riskLevel}</span></div>
          </div>
        </div>
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div>
          <div className="mb-3.5 flex items-center gap-2">
            <AlertTriangle className="h-[18px] w-[18px] text-[var(--ink-700)]" />
            <h2 className="m-0 text-base font-semibold">File-level findings</h2>
          </div>
          <div className="flex flex-col gap-3">
            {review.issues.length ? review.issues.map((issue) => (
              <Card key={issue.id}>
                <CardBody className="p-[18px]">
                  <div className="flex items-center justify-between gap-2.5">
                    <span className="break-all font-mono text-xs font-medium text-[var(--ink-700)]">{issue.fileName}{issue.lineNumber ? <span className="text-[var(--ink-400)]"> · L{issue.lineNumber}</span> : null}</span>
                    <Badge tone={riskTone(issue.severity)}>{issue.severity}</Badge>
                  </div>
                  <div className="mt-3 text-sm font-semibold tracking-[-0.01em] text-[var(--ink-900)]">{issue.issueType}</div>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-600)]">{issue.comment}</p>
                  <div className="mt-3 rounded-[10px] bg-[var(--ink-100)] px-3 py-2.5">
                    <span className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--green-600)]">Suggested fix</span>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--ink-800)]">{issue.suggestion}</p>
                  </div>
                </CardBody>
              </Card>
            )) : <Card><CardBody><p className="text-sm text-[var(--ink-600)]">PullPilot did not find specific issues.</p></CardBody></Card>}
          </div>
        </div>
        <div>
          <div className="mb-3.5 flex items-center gap-2">
            <FlaskConical className="h-[18px] w-[18px] text-[var(--ink-700)]" />
            <h2 className="m-0 text-base font-semibold">Suggested tests</h2>
          </div>
          <div className="flex flex-col gap-3">
            {review.testSuggestions.map((test) => (
              <Card key={test.id}>
                <CardBody className="p-[18px]">
                  <div className="flex items-start justify-between gap-2.5">
                    <span className="text-sm font-semibold tracking-[-0.01em] text-[var(--ink-900)]">{test.title}</span>
                    <Badge tone="blue">{test.testType}</Badge>
                  </div>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--ink-600)]">{test.scenario}</p>
                  <div className="mt-3 flex items-start gap-2 text-[13.5px] leading-relaxed text-[var(--ink-800)]">
                    <span className="pt-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--green-600)]">Expect</span>
                    <span>{test.expectedResult}</span>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3 pt-1">
        <Button variant="secondary">Post review to GitHub</Button>
        <Button variant="ghost">
          <CheckCircle2 className="h-4 w-4" />
          Saved to history
        </Button>
      </div>
    </div>
  );
}
