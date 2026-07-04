import { apiError, ApiError, apiJson, requireUser } from "@/lib/api";
import { githubRequest, repoApiPath, type GitHubFile } from "@/lib/github";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  context: { params: Promise<{ repoId: string; pullNumber: string }> },
) {
  try {
    const user = await requireUser();
    const { repoId, pullNumber } = await context.params;
    const repo = await prisma.repository.findFirst({ where: { id: repoId, userId: user.id } });

    if (!repo) {
      throw new ApiError(404, "Repository not found.");
    }

    const files = await githubRequest<GitHubFile[]>(
      user.id,
      repoApiPath(repo.fullName, `/pulls/${Number(pullNumber)}/files?per_page=100`),
    );

    return apiJson(files);
  } catch (error) {
    return apiError(error);
  }
}
