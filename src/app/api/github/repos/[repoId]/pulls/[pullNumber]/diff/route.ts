import { NextResponse } from "next/server";
import { apiError, ApiError, requireUser } from "@/lib/api";
import { githubRequest, repoApiPath } from "@/lib/github";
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

    const diff = await githubRequest<string>(
      user.id,
      repoApiPath(repo.fullName, `/pulls/${Number(pullNumber)}`),
      { headers: { Accept: "application/vnd.github.v3.diff" } },
    );

    return new NextResponse(diff, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch (error) {
    return apiError(error);
  }
}
