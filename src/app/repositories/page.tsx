import { AppShell } from "@/components/app/app-shell";
import { RepositoriesClient } from "@/components/app/repositories-client";
import { requirePageUser } from "@/lib/page-auth";

export const dynamic = "force-dynamic";

export default async function RepositoriesPage() {
  await requirePageUser();

  return (
    <AppShell title="Repositories">
      <RepositoriesClient />
    </AppShell>
  );
}
