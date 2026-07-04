import { z } from "zod";
import { apiError, ApiError, apiJson, requireUser } from "@/lib/api";
import { analyzePullRequest } from "@/lib/openrouter";
import { githubRequest, repoApiPath, type GitHubFile, type GitHubPullRequest } from "@/lib/github";
import { prisma } from "@/lib/prisma";

const analyzeSchema = z.object({
  repoId: z.string(),
  pullNumber: z.number().int().positive(),
});

export async function POST(request: Request) {
  const user = await requireUser().catch((error) => error);

  if (user instanceof Error) {
    return apiError(user);
  }

  let reviewId: string | null = null;

  try {
    const body = analyzeSchema.parse(await request.json());
    const repo = await prisma.repository.findFirst({
      where: { id: body.repoId, userId: user.id },
    });

    if (!repo) {
      throw new ApiError(404, "Repository not found.");
    }

    const pull = await githubRequest<GitHubPullRequest>(
      user.id,
      repoApiPath(repo.fullName, `/pulls/${body.pullNumber}`),
    );

    const pr = await prisma.pullRequest.upsert({
      where: {
        repositoryId_githubPrNumber: {
          repositoryId: repo.id,
          githubPrNumber: body.pullNumber,
        },
      },
      create: {
        repositoryId: repo.id,
        githubPrNumber: body.pullNumber,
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
    });

    const review = await prisma.review.create({
      data: {
        pullRequestId: pr.id,
        userId: user.id,
        summary: "PullPilot is analyzing this pull request.",
        riskLevel: "Medium",
        qualityScore: 0,
        aiModel: "pending",
        status: "pending",
      },
    });

    reviewId = review.id;

    const files = await githubRequest<GitHubFile[]>(
      user.id,
      repoApiPath(repo.fullName, `/pulls/${body.pullNumber}/files?per_page=100`),
    );

    const analysis = await analyzePullRequest({
      userId: user.id,
      repoFullName: repo.fullName,
      pullNumber: body.pullNumber,
      title: pull.title,
      files,
    });

    const completed = await prisma.review.update({
      where: { id: review.id },
      data: {
        summary: analysis.result.summary,
        riskLevel: analysis.result.riskLevel,
        qualityScore: analysis.result.qualityScore,
        finalRecommendation: analysis.result.finalRecommendation,
        aiModel: analysis.model,
        status: "completed",
        issues: {
          create: analysis.result.issues.map((issue) => ({
            fileName: issue.fileName,
            lineNumber: issue.lineNumber ?? null,
            issueType: issue.issueType,
            severity: issue.severity,
            comment: issue.comment,
            suggestion: issue.suggestion,
          })),
        },
        testSuggestions: {
          create: analysis.result.testSuggestions.map((test) => ({
            title: test.title,
            scenario: test.scenario,
            expectedResult: test.expectedResult,
            priority: test.priority,
            testType: test.testType,
          })),
        },
      },
      include: {
        issues: true,
        testSuggestions: true,
        pullRequest: { include: { repository: true } },
      },
    });

    return apiJson(completed);
  } catch (error) {
    if (reviewId) {
      await prisma.review.update({
        where: { id: reviewId },
        data: {
          status: "failed",
          errorMessage: error instanceof Error ? error.message : "The review failed.",
        },
      });
    }

    return apiError(error);
  }
}
