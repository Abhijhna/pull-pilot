import { apiError, apiJson, requireUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await requireUser();
    const reviews = await prisma.review.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: {
        issues: true,
        testSuggestions: true,
        pullRequest: { include: { repository: true } },
      },
    });

    return apiJson(reviews);
  } catch (error) {
    return apiError(error);
  }
}
