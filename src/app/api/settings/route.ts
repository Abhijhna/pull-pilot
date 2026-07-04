import { z } from "zod";
import { apiError, apiJson, requireUser } from "@/lib/api";
import { encryptSecret } from "@/lib/crypto";
import { prisma } from "@/lib/prisma";

const settingsSchema = z.object({
  githubToken: z.string().optional(),
  openRouterApiKey: z.string().optional(),
  openRouterModel: z.string().min(1).default("openai/gpt-4o-mini"),
  openRouterBaseUrl: z.string().url().default("https://openrouter.ai/api/v1"),
});

export async function GET() {
  try {
    const user = await requireUser();
    const settings = await prisma.userSettings.findUnique({ where: { userId: user.id } });

    return apiJson({
      githubTokenConfigured: Boolean(settings?.githubTokenEncrypted),
      openRouterConfigured: Boolean(settings?.openRouterEncrypted || process.env.OPENROUTER_API_KEY),
      openRouterModel: settings?.openRouterModel || process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini",
      openRouterBaseUrl: settings?.openRouterBaseUrl || process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1",
      githubOAuthConfigured: Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET),
    });
  } catch (error) {
    return apiError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const user = await requireUser();
    const body = settingsSchema.parse(await request.json());

    const existing = await prisma.userSettings.findUnique({ where: { userId: user.id } });

    const settings = await prisma.userSettings.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        githubTokenEncrypted: body.githubToken ? encryptSecret(body.githubToken) : undefined,
        openRouterEncrypted: body.openRouterApiKey ? encryptSecret(body.openRouterApiKey) : undefined,
        openRouterModel: body.openRouterModel,
        openRouterBaseUrl: body.openRouterBaseUrl,
      },
      update: {
        githubTokenEncrypted: body.githubToken ? encryptSecret(body.githubToken) : existing?.githubTokenEncrypted,
        openRouterEncrypted: body.openRouterApiKey ? encryptSecret(body.openRouterApiKey) : existing?.openRouterEncrypted,
        openRouterModel: body.openRouterModel,
        openRouterBaseUrl: body.openRouterBaseUrl,
      },
    });

    return apiJson({
      githubTokenConfigured: Boolean(settings.githubTokenEncrypted),
      openRouterConfigured: Boolean(settings.openRouterEncrypted || process.env.OPENROUTER_API_KEY),
      openRouterModel: settings.openRouterModel,
      openRouterBaseUrl: settings.openRouterBaseUrl,
    });
  } catch (error) {
    return apiError(error);
  }
}
