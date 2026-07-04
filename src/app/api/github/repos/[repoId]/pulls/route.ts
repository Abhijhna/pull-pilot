import { apiError, ApiError, apiJson, requireUser } from "@/lib/api";
import { githubRequest, repoApiPath, type GitHubPullRequest } from "@/lib/github";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  context: { params: Promise<{ repoId: string }> },
) {
  try {
    const user = await requireUser();
    const { repoId } = await context.params;
    const repo = await prisma.repository.findFirst({
      where: { id: repoId, userId: user.id },
    });

    if (!repo) {
      throw new ApiError(404, "Repository not found.");
    }

    const pulls = await githubRequest<GitHubPullRequest[]>(
      user.id,
      repoApiPath(repo.fullName, "/pulls?state=open&per_page=50"),
    );

    const saved = await Promise.all(
      pulls.map((pull) =>
        prisma.pullRequest.upsert({
          where: {
            repositoryId_githubPrNumber: {
              repositoryId: repo.id,
              githubPrNumber: pull.number,
            },
          },
          create: {
            repositoryId: repo.id,
            githubPrNumber: pull.number,
            title: pull.title,
            author: pull.user.login,
            branchName: pull.head.ref,
            status: pull.state,
            createdAt: new Date(pull.created_at),
          },
          update: {
            title: pull.title,
            author: pull.user.login,
            branchName: pull.head.ref,
            status: pull.state,
          },
        }),
      ),
    );

    return apiJson(saved);
  } catch (error) {
    return apiError(error);
  }
}
