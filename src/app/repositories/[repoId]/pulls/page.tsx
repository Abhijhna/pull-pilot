import { AppShell } from "@/components/app/app-shell";
import { PullsClient } from "@/components/app/pulls-client";
import { requirePageUser } from "@/lib/page-auth";

export const dynamic = "force-dynamic";

export default async function PullsPage({ params }: { params: Promise<{ repoId: string }> }) {
  await requirePageUser();
  const { repoId } = await params;

  return (
    <AppShell title="Open pull requests">
      <PullsClient repoId={repoId} />
    </AppShell>
  );
}
