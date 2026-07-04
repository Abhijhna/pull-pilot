import { AppShell } from "@/components/app/app-shell";
import { SettingsClient } from "@/components/app/settings-client";
import { requirePageUser } from "@/lib/page-auth";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  await requirePageUser();

  return (
    <AppShell title="Settings">
      <SettingsClient />
    </AppShell>
  );
}
