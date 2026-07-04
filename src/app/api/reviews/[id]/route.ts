import { apiError, ApiError, apiJson, requireUser } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const review = await prisma.review.findFirst({
      where: { id, userId: user.id },
      include: {
        issues: true,
        testSuggestions: true,
        pullRequest: { include: { repository: true } },
      },
    });

    if (!review) {
      throw new ApiError(404, "Review not found.");
    }

    return apiJson(review);
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const review = await prisma.review.findFirst({ where: { id, userId: user.id } });

    if (!review) {
      throw new ApiError(404, "Review not found.");
    }

    await prisma.review.delete({ where: { id } });

    return apiJson({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
