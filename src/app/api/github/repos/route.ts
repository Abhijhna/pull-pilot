import { apiError, apiJson, requireUser } from "@/lib/api";
import { githubRequest, type GitHubRepository } from "@/lib/github";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await requireUser();
    const repos = await githubRequest<GitHubRepository[]>(
      user.id,
      "/user/repos?affiliation=owner,collaborator,organization_member&sort=updated&per_page=100",
    );

    const saved = await Promise.all(
      repos.map((repo) =>
        prisma.repository.upsert({
          where: {
            userId_githubRepoId: {
              userId: user.id,
              githubRepoId: BigInt(repo.id),
            },
          },
          create: {
            userId: user.id,
            githubRepoId: BigInt(repo.id),
            name: repo.name,
            fullName: repo.full_name,
            private: repo.private,
            defaultBranch: repo.default_branch,
          },
          update: {
            name: repo.name,
            fullName: repo.full_name,
            private: repo.private,
            defaultBranch: repo.default_branch,
          },
        }),
      ),
    );

    return apiJson(
      saved.map((repo) => ({
        id: repo.id,
        name: repo.name,
        fullName: repo.fullName,
        private: repo.private,
        defaultBranch: repo.defaultBranch,
      })),
    );
  } catch (error) {
    return apiError(error);
  }
}
