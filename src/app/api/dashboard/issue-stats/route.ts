import { apiError, apiJson, requireUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await requireUser();
    const stats = await prisma.reviewIssue.groupBy({
      by: ["issueType"],
      where: {
        review: { userId: user.id },
      },
      _count: { issueType: true },
      orderBy: { _count: { issueType: "desc" } },
      take: 6,
    });

    return apiJson(
      stats.map((item) => ({
        issueType: item.issueType,
        count: item._count.issueType,
      })),
    );
  } catch (error) {
    return apiError(error);
  }
}
