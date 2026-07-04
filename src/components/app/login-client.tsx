"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { ArrowRight, Check, GitBranch, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { LogoLink } from "@/components/app/logo";

const errorCopy: Record<string, string> = {
  CredentialsSignin: "The GitHub token could not be verified. Check the token and try again.",
  OAuthSignin: "GitHub OAuth could not start. Check the GitHub client ID, client secret, and callback URL in your environment.",
  OAuthCallback: "GitHub sent the user back, but the callback could not be verified. Check the OAuth app callback URL.",
  Configuration: "Authentication is not configured yet. Add the required environment variables and restart the dev server.",
};

const assurances = [
  "Stored encrypted and scoped to this workspace",
  "Only needs repository read access — nothing else",
  "Swap the OpenRouter model whenever you like",
];

export function LoginClient({
  callbackUrl,
  error,
  githubConfigured,
}: {
  callbackUrl: string;
  error?: string;
  githubConfigured: boolean;
}) {
  const router = useRouter();
  const [githubToken, setGithubToken] = useState("");
  const [openRouterApiKey, setOpenRouterApiKey] = useState("");
  const [openRouterModel, setOpenRouterModel] = useState("openai/gpt-4o-mini");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const message = error ? errorCopy[error] || "Sign-in failed. Check your credentials and try again." : "";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFormError("");

    const result = await signIn("portfolio-credentials", {
      githubToken,
      openRouterApiKey,
      openRouterModel,
      redirect: false,
      callbackUrl,
    });

    setSubmitting(false);

    if (result?.error) {
      setFormError(errorCopy[result.error] || "The credentials could not be verified.");
      return;
    }

    router.push(result?.url || callbackUrl);
    router.refresh();
  }

  return (
    <main className="flex min-h-screen flex-col bg-[var(--paper)] text-[var(--ink-900)]">
        <header className="border-b border-[var(--color-border)] bg-[var(--pp-header-bg)] backdrop-blur">
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
            <LogoLink />
            <Link href="/" className="text-sm font-medium text-[var(--ink-600)] transition hover:text-[var(--ink-900)]">
              Back to home
            </Link>
          </div>
        </header>

        <div className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-14 px-6 py-16 lg:grid-cols-[1fr_460px] lg:gap-16">
          <section>
            <span className="pp-eyebrow">Hosted reviewer setup</span>
            <h1 className="mt-4 max-w-lg text-[44px] font-bold leading-[1.05] tracking-[-0.04em] text-[var(--ink-900)] max-sm:text-[34px]">
              Bring your own keys and review a pull request in minutes.
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-[var(--ink-600)]">
              PullPilot reads your repositories with your GitHub token and generates the review with your OpenRouter key.
              Nothing runs on app-owned credentials.
            </p>
            <ul className="mt-8 flex flex-col gap-3">
              {assurances.map((item) => (
                <li key={item} className="flex items-center gap-3 text-[15px] text-[var(--ink-700)]">
                  <span className="flex h-5 w-5 flex-none items-center justify-center rounded-full bg-[var(--flame-50)] text-[var(--flame-ember)]">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <Card className="shadow-[var(--shadow-lg)]">
            <CardBody className="p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-[var(--flame-50)] text-[var(--flame-ember)]">
                  <KeyRound className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-lg font-semibold tracking-[-0.01em]">Start with your credentials</h2>
                  <p className="text-sm text-[var(--ink-600)]">You can change these later in Settings.</p>
                </div>
              </div>
              {message || formError ? (
                <div className="mt-5 rounded-xl border border-[var(--color-danger-soft)] bg-[var(--color-danger-soft)] p-4 text-sm text-[var(--color-danger)]">
                  {formError || message}
                </div>
              ) : null}
              <form className="mt-6 space-y-5" onSubmit={submit}>
                <div>
                  <label className="text-sm font-medium">GitHub personal access token</label>
                  <Input
                    className="mt-2 bg-[var(--color-surface-sunken)]"
                    type="password"
                    value={githubToken}
                    onChange={(event) => setGithubToken(event.target.value)}
                    placeholder="ghp_..."
                    required
                  />
                  <p className="mt-2 text-xs text-[var(--ink-500)]">Needs repository read access so PullPilot can load repos, pull requests, and diffs.</p>
                </div>
                <div>
                  <label className="text-sm font-medium">OpenRouter API key</label>
                  <Input
                    className="mt-2 bg-[var(--color-surface-sunken)]"
                    type="password"
                    value={openRouterApiKey}
                    onChange={(event) => setOpenRouterApiKey(event.target.value)}
                    placeholder="sk-or-..."
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">OpenRouter model</label>
                  <Input
                    className="mt-2 bg-[var(--color-surface-sunken)]"
                    value={openRouterModel}
                    onChange={(event) => setOpenRouterModel(event.target.value)}
                    required
                  />
                </div>
                <Button className="h-11 w-full" disabled={submitting}>
                  {submitting ? "Checking credentials" : "Continue with my keys"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </form>
              {githubConfigured ? (
                <div className="mt-6 border-t border-[var(--color-border)] pt-5">
                  <Button className="h-11 w-full" variant="secondary" onClick={() => signIn("github", { callbackUrl })}>
                    <GitBranch className="h-4 w-4" />
                    Continue with GitHub OAuth
                  </Button>
                </div>
              ) : null}
            </CardBody>
          </Card>
        </div>
      </main>
  );
}
