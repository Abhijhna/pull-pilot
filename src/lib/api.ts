import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "./auth";

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function requireUser() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    throw new ApiError(401, "Sign in to continue.");
  }

  return session.user;
}

export function apiJson(data: unknown, init?: ResponseInit) {
  const serialized = JSON.parse(
    JSON.stringify(data, (_key, value) =>
      typeof value === "bigint" ? value.toString() : value,
    ),
  );

  return NextResponse.json(serialized, init);
}

export function apiError(error: unknown) {
  if (error instanceof ApiError) {
    return apiJson({ error: error.message }, { status: error.status });
  }

  const message = error instanceof Error ? error.message : "Something went wrong.";
  return apiJson({ error: message }, { status: 500 });
}
