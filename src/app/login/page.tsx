import { LoginClient } from "@/components/app/login-client";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) {
  const params = await searchParams;

  return (
    <LoginClient
      callbackUrl={params.callbackUrl || "/dashboard"}
      error={params.error}
      githubConfigured={Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET)}
    />
  );
}
