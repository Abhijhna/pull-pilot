import { apiError, apiJson, requireUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await requireUser();
    const [totalReviews, highRiskReviews, repositories, completed] = await Promise.all([
      prisma.review.count({ where: { userId: user.id } }),
      prisma.review.count({ where: { userId: user.id, riskLevel: "High" } }),
      prisma.repository.count({ where: { userId: user.id } }),
      prisma.review.findMany({
        where: { userId: user.id, status: "completed" },
        select: { qualityScore: true },
      }),
    ]);

    const averageScore = completed.length
      ? Math.round(completed.reduce((sum, review) => sum + review.qualityScore, 0) / completed.length)
      : 0;

    return apiJson({
      totalReviews,
      highRiskReviews,
      averageScore,
      repositories,
    });
  } catch (error) {
    return apiError(error);
  }
}
