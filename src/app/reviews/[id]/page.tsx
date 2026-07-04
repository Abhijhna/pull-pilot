import { AppShell } from "@/components/app/app-shell";
import { ReviewClient } from "@/components/app/review-client";
import { requirePageUser } from "@/lib/page-auth";

export const dynamic = "force-dynamic";

export default async function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePageUser();
  const { id } = await params;

  return (
    <AppShell title="Review result">
      <ReviewClient id={id} />
    </AppShell>
  );
}
