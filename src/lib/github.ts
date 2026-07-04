import { prisma } from "./prisma";
import { decryptSecret } from "./crypto";
import { ApiError } from "./api";

export type GitHubRepository = {
  id: number;
  name: string;
  full_name: string;
  private: boolean;
  default_branch: string;
  updated_at: string;
};

export type GitHubPullRequest = {
  number: number;
  title: string;
  state: string;
  created_at: string;
  user: { login: string };
  head: { ref: string };
};

export type GitHubFile = {
  filename: string;
  status: string;
  additions: number;
  deletions: number;
  changes: number;
  patch?: string;
};

async function githubToken(userId: string) {
  const account = await prisma.account.findFirst({
    where: { userId, provider: "github" },
    select: { access_token: true },
  });

  if (account?.access_token) return account.access_token;

  const settings = await prisma.userSettings.findUnique({
    where: { userId },
    select: { githubTokenEncrypted: true },
  });

  const token = decryptSecret(settings?.githubTokenEncrypted);

  if (!token) {
    throw new ApiError(400, "GitHub is not connected. Add a token in Settings or sign in again.");
  }

  return token;
}

export async function githubRequest<T>(userId: string, path: string, init?: RequestInit) {
  const token = await githubToken(userId);
  const headers = new Headers(init?.headers);
  headers.set("Authorization", `Bearer ${token}`);
  headers.set("Accept", headers.get("Accept") || "application/vnd.github+json");
  headers.set("X-GitHub-Api-Version", "2022-11-28");

  const response = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers,
  });

  if (!response.ok) {
    const detail = await response.text();
    const message = response.status === 403
      ? "GitHub refused the request. Check token scopes or rate limits."
      : `GitHub request failed with status ${response.status}.`;

    throw new ApiError(response.status, detail ? `${message} ${detail.slice(0, 220)}` : message);
  }

  if (headers.get("Accept")?.includes("diff")) {
    return response.text() as Promise<T>;
  }

  return response.json() as Promise<T>;
}

export function repoApiPath(fullName: string, suffix: string) {
  return `/repos/${fullName}${suffix}`;
}
