import { AppShell } from "@/components/app/app-shell";
import { DashboardClient } from "@/components/app/dashboard-client";
import { requirePageUser } from "@/lib/page-auth";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  await requirePageUser();

  return (
    <AppShell title="Dashboard">
      <DashboardClient />
    </AppShell>
  );
}
