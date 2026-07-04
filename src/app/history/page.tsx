import { AppShell } from "@/components/app/app-shell";
import { HistoryClient } from "@/components/app/history-client";
import { requirePageUser } from "@/lib/page-auth";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  await requirePageUser();

  return (
    <AppShell title="Review history">
      <HistoryClient />
    </AppShell>
  );
}
