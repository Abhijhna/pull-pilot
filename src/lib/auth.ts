import type { NextAuthOptions } from "next-auth";
import GitHubProvider from "next-auth/providers/github";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma } from "./prisma";
import { encryptSecret } from "./crypto";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
  },
  providers: [
    CredentialsProvider({
      id: "portfolio-credentials",
      name: "Portfolio credentials",
      credentials: {
        githubToken: { label: "GitHub token", type: "password" },
        openRouterApiKey: { label: "OpenRouter API key", type: "password" },
        openRouterModel: { label: "OpenRouter model", type: "text" },
      },
      async authorize(credentials) {
        const githubToken = credentials?.githubToken?.trim();
        const openRouterApiKey = credentials?.openRouterApiKey?.trim();
        const openRouterModel = credentials?.openRouterModel?.trim() || "openai/gpt-4o-mini";

        if (!githubToken || !openRouterApiKey) {
          return null;
        }

        const response = await fetch("https://api.github.com/user", {
          headers: {
            Authorization: `Bearer ${githubToken}`,
            Accept: "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
          },
        });

        if (!response.ok) {
          return null;
        }

        const profile = await response.json() as {
          id: number;
          login: string;
          name?: string;
          email?: string;
          avatar_url?: string;
        };

        const email = profile.email || `${profile.login}@users.noreply.github.com`;
        const user = await prisma.user.upsert({
          where: { email },
          create: {
            email,
            name: profile.name || profile.login,
            githubId: String(profile.id),
            image: profile.avatar_url,
            imageUrl: profile.avatar_url,
          },
          update: {
            name: profile.name || profile.login,
            githubId: String(profile.id),
            image: profile.avatar_url,
            imageUrl: profile.avatar_url,
          },
        });

        await prisma.userSettings.upsert({
          where: { userId: user.id },
          create: {
            userId: user.id,
            githubTokenEncrypted: encryptSecret(githubToken),
            openRouterEncrypted: encryptSecret(openRouterApiKey),
            openRouterModel,
          },
          update: {
            githubTokenEncrypted: encryptSecret(githubToken),
            openRouterEncrypted: encryptSecret(openRouterApiKey),
            openRouterModel,
          },
        });

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
        };
      },
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID || "",
      clientSecret: process.env.GITHUB_CLIENT_SECRET || "",
      authorization: {
        params: {
          scope: "read:user user:email repo",
        },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id);
      }

      return session;
    },
  },
  events: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "github" && profile) {
        const githubProfile = profile as { id?: number; avatar_url?: string };

        await prisma.user.update({
          where: { id: user.id },
          data: {
            githubId: githubProfile.id ? String(githubProfile.id) : undefined,
            imageUrl: githubProfile.avatar_url,
          },
        });
      }
    },
  },
  pages: {
    signIn: "/login",
  },
};
