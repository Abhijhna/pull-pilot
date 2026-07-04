"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, GitBranch, Lock, RefreshCw, Search, Unlock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState, ErrorState, LoadingState } from "@/components/app/state";
import type { RepositoryItem } from "@/types/app";

export function RepositoriesClient() {
  const [repos, setRepos] = useState<RepositoryItem[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/github/repos")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "We could not reach GitHub.");
        setRepos(data);
      })
      .catch((loadError) => setError(loadError.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(
    () => repos.filter((repo) => repo.fullName.toLowerCase().includes(query.toLowerCase())),
    [query, repos],
  );

  if (loading) return <LoadingState label="Loading your repositories" />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <span className="pp-eyebrow">Repositories</span>
          <h1 className="mt-3 text-[34px] font-bold leading-none tracking-[-0.03em] text-[var(--ink-900)]">Choose a repository</h1>
          <p className="mt-2.5 max-w-xl text-[15px] leading-relaxed text-[var(--ink-600)]">Repositories synced from GitHub. Open one to review its pull requests.</p>
        </div>
        <Button variant="secondary">
          <RefreshCw className="h-4 w-4" />
          Sync from GitHub
        </Button>
      </div>
      <div className="relative max-w-xl">
        <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[var(--ink-400)]" />
        <Input className="pl-9" placeholder="Search repositories" value={query} onChange={(event) => setQuery(event.target.value)} />
      </div>
      {filtered.length ? (
        <div className="grid gap-[18px] lg:grid-cols-2">
          {filtered.map((repo) => {
            const parts = repo.fullName.split("/");
            const owner = parts[0] || "github";
            const name = parts[1] || repo.name;

            return (
              <Link key={repo.id} href={`/repositories/${repo.id}/pulls`}>
                <Card className="h-full transition hover:border-[var(--color-border-strong)] hover:shadow-[var(--shadow-md)]">
                  <CardBody className="flex h-full flex-col gap-3.5 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 text-[17px] tracking-[-0.01em]">
                        <span className="font-medium text-[var(--ink-500)]">{owner}/</span>
                        <span className="font-bold text-[var(--ink-900)]">{name}</span>
                      </div>
                      <ChevronRight className="h-[18px] w-[18px] flex-none text-[var(--ink-300)]" />
                    </div>
                    <p className="m-0 text-sm leading-relaxed text-[var(--ink-600)]">Default branch is {repo.defaultBranch}. PullPilot will load open pull requests and changed files from this repository.</p>
                    <div className="mt-auto flex flex-wrap items-center gap-[18px] font-mono text-xs font-medium text-[var(--ink-500)]">
                      <span className="inline-flex items-center gap-[7px]">
                        <span className="h-[9px] w-[9px] rounded-full bg-[#3178c6]" />
                        TypeScript
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <GitBranch className="h-[13px] w-[13px]" />
                        open PRs
                      </span>
                      <span className="ml-auto inline-flex items-center gap-1.5">
                        {repo.private ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                        {repo.private ? "private" : "public"}
                      </span>
                    </div>
                  </CardBody>
                </Card>
              </Link>
            );
          })}
        </div>
      ) : (
        <EmptyState title="No repositories found" text="Check your GitHub token scopes and try again." />
      )}
    </div>
  );
}
