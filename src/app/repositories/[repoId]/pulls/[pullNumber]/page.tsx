import { AppShell } from "@/components/app/app-shell";
import { PullDetailClient } from "@/components/app/pull-detail-client";
import { requirePageUser } from "@/lib/page-auth";

export const dynamic = "force-dynamic";

export default async function PullDetailPage({
  params,
}: {
  params: Promise<{ repoId: string; pullNumber: string }>;
}) {
  await requirePageUser();
  const { repoId, pullNumber } = await params;

  return (
    <AppShell title={`Pull request #${pullNumber}`}>
      <PullDetailClient repoId={repoId} pullNumber={pullNumber} />
    </AppShell>
  );
}
