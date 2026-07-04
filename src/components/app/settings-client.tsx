"use client";

import { FormEvent, useEffect, useState } from "react";
import { KeyRound, Save } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ErrorState, LoadingState } from "@/components/app/state";

type Settings = {
  githubTokenConfigured: boolean;
  openRouterConfigured: boolean;
  openRouterModel: string;
  openRouterBaseUrl: string;
  githubOAuthConfigured: boolean;
};

export function SettingsClient() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [githubToken, setGithubToken] = useState("");
  const [openRouterApiKey, setOpenRouterApiKey] = useState("");
  const [openRouterModel, setOpenRouterModel] = useState("openai/gpt-4o-mini");
  const [openRouterBaseUrl, setOpenRouterBaseUrl] = useState("https://openrouter.ai/api/v1");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/settings")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "We could not load settings.");
        setSettings(data);
        setOpenRouterModel(data.openRouterModel);
        setOpenRouterBaseUrl(data.openRouterBaseUrl);
      })
      .catch((loadError) => setError(loadError.message))
      .finally(() => setLoading(false));
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ githubToken, openRouterApiKey, openRouterModel, openRouterBaseUrl }),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Settings could not be saved.");

      setSettings((current) => ({
        githubTokenConfigured: data.githubTokenConfigured,
        openRouterConfigured: data.openRouterConfigured,
        openRouterModel: data.openRouterModel,
        openRouterBaseUrl: data.openRouterBaseUrl,
        githubOAuthConfigured: current?.githubOAuthConfigured ?? false,
      }));
      setGithubToken("");
      setOpenRouterApiKey("");
      setMessage("Settings saved. PullPilot will use these credentials for your reviews.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Settings could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingState label="Loading settings" />;

  return (
    <div className="flex max-w-[640px] flex-col gap-6">
      <div>
        <span className="pp-eyebrow">Settings</span>
        <h1 className="mt-3 text-[34px] font-bold leading-none tracking-[-0.03em] text-[var(--ink-900)]">Connections</h1>
      </div>
      {error ? <ErrorState message={error} /> : null}
      {message ? <p className="rounded-xl bg-[var(--green-100)] px-4 py-3 text-sm text-[var(--green-600)]">{message}</p> : null}
      <form className="flex flex-col gap-6" onSubmit={save}>
        <Card>
          <CardBody className="p-[22px]">
            <h2 className="m-0 text-base font-semibold">GitHub access</h2>
            <p className="mb-[18px] mt-1.5 text-[13.5px] leading-relaxed text-[var(--ink-600)]">
              A personal access token with repository read access. Stored encrypted at rest.
            </p>
            <label className="text-sm font-medium">GitHub token</label>
            <Input className="mt-2" type="password" value={githubToken} onChange={(event) => setGithubToken(event.target.value)} placeholder={settings?.githubTokenConfigured ? "ghp_••••••••••••••••••••" : "ghp_..."} />
            <div className="mt-3.5 inline-flex items-center gap-2 font-mono text-xs font-medium text-[var(--green-600)]">
              <span className="h-[7px] w-[7px] rounded-full bg-[var(--green-600)]" />
              {settings?.githubTokenConfigured ? "GitHub token saved" : "Token needed for hosted testing"}
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex flex-col gap-4 p-[22px]">
            <h2 className="m-0 text-base font-semibold">OpenRouter</h2>
            <div>
              <label className="text-sm font-medium">API key</label>
              <Input className="mt-2" type="password" value={openRouterApiKey} onChange={(event) => setOpenRouterApiKey(event.target.value)} placeholder={settings?.openRouterConfigured ? "sk-or-••••••••••••••••••" : "sk-or-..."} />
            </div>
            <div>
              <label className="text-sm font-medium">Review model</label>
              <Input className="mt-2" value={openRouterModel} onChange={(event) => setOpenRouterModel(event.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium">Base URL</label>
              <Input className="mt-2" value={openRouterBaseUrl} onChange={(event) => setOpenRouterBaseUrl(event.target.value)} />
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="p-[22px]">
            <h2 className="mb-4 text-base font-semibold">Connection status</h2>
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between"><span className="text-sm font-medium">GitHub OAuth</span><Badge tone={settings?.githubOAuthConfigured ? "green" : "amber"}>{settings?.githubOAuthConfigured ? "Configured" : "Optional"}</Badge></div>
              <div className="h-px bg-[var(--ink-150)]" />
              <div className="flex items-center justify-between"><span className="text-sm font-medium">GitHub token</span><Badge tone={settings?.githubTokenConfigured ? "green" : "amber"}>{settings?.githubTokenConfigured ? "Saved" : "Needed"}</Badge></div>
              <div className="h-px bg-[var(--ink-150)]" />
              <div className="flex items-center justify-between"><span className="text-sm font-medium">OpenRouter</span><Badge tone={settings?.openRouterConfigured ? "green" : "amber"}>{settings?.openRouterConfigured ? "Ready" : "Needed"}</Badge></div>
              <div className="rounded-[10px] bg-[var(--ink-100)] p-3 text-sm leading-relaxed text-[var(--ink-600)]">
                <KeyRound className="mb-2 h-4 w-4 text-[var(--ink-500)]" />
                Credentials are encrypted before they are stored and only used for GitHub and OpenRouter requests.
              </div>
            </div>
          </CardBody>
        </Card>
        <div>
          <Button disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? "Saving" : "Save changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}
