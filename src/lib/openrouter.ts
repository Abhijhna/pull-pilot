import { z } from "zod";
import { decryptSecret } from "./crypto";
import { prisma } from "./prisma";
import { ApiError } from "./api";
import type { GitHubFile } from "./github";

export const reviewSchema = z.object({
  summary: z.string(),
  riskLevel: z.enum(["Low", "Medium", "High"]),
  qualityScore: z.number().int().min(0).max(100),
  finalRecommendation: z.enum([
    "Ready to merge",
    "Needs minor changes",
    "Needs major changes",
    "High-risk: review manually",
  ]),
  issues: z.array(z.object({
    fileName: z.string(),
    lineNumber: z.number().int().nullable().optional(),
    issueType: z.string(),
    severity: z.enum(["Low", "Medium", "High"]),
    comment: z.string(),
    suggestion: z.string(),
  })),
  testSuggestions: z.array(z.object({
    title: z.string(),
    scenario: z.string(),
    expectedResult: z.string(),
    priority: z.enum(["Low", "Medium", "High"]),
    testType: z.enum(["Unit", "Integration", "Edge", "Negative", "Regression"]),
  })),
});

export type ReviewResult = z.infer<typeof reviewSchema>;

function cleanText(value: unknown) {
  if (typeof value !== "string") return "";

  return value.trim().replace(/^"+|"+$/g, "").trim();
}

function pickValue(value: unknown, allowed: string[], fallback: string) {
  const cleaned = cleanText(value).toLowerCase();
  const match = allowed.find((item) => item.toLowerCase() === cleaned);

  return match || fallback;
}

function normalizeReview(value: unknown) {
  const input = value as {
    summary?: unknown;
    riskLevel?: unknown;
    qualityScore?: unknown;
    finalRecommendation?: unknown;
    issues?: unknown;
    testSuggestions?: unknown;
  };

  const issues = Array.isArray(input.issues) ? input.issues : [];
  const testSuggestions = Array.isArray(input.testSuggestions) ? input.testSuggestions : [];

  return {
    summary: cleanText(input.summary) || "PullPilot reviewed the changed files and found a few areas worth checking.",
    riskLevel: pickValue(input.riskLevel, ["Low", "Medium", "High"], "Medium"),
    qualityScore: Math.max(0, Math.min(100, Number(input.qualityScore) || 70)),
    finalRecommendation: pickValue(
      input.finalRecommendation,
      ["Ready to merge", "Needs minor changes", "Needs major changes", "High-risk: review manually"],
      "Needs minor changes",
    ),
    issues: issues.map((issue) => {
      const item = issue as {
        fileName?: unknown;
        lineNumber?: unknown;
        issueType?: unknown;
        severity?: unknown;
        comment?: unknown;
        suggestion?: unknown;
      };

      return {
        fileName: cleanText(item.fileName) || "Changed files",
        lineNumber: Number.isInteger(Number(item.lineNumber)) ? Number(item.lineNumber) : null,
        issueType: cleanText(item.issueType) || "Review note",
        severity: pickValue(item.severity, ["Low", "Medium", "High"], "Medium"),
        comment: cleanText(item.comment) || "This area needs a closer look.",
        suggestion: cleanText(item.suggestion) || "Review the change manually and add coverage where it matters.",
      };
    }),
    testSuggestions: testSuggestions.map((test) => {
      const item = test as {
        title?: unknown;
        scenario?: unknown;
        expectedResult?: unknown;
        priority?: unknown;
        testType?: unknown;
      };

      return {
        title: cleanText(item.title) || "Add coverage for the changed behavior",
        scenario: cleanText(item.scenario) || "Exercise the updated pull request behavior.",
        expectedResult: cleanText(item.expectedResult) || "The behavior works as expected and avoids regressions.",
        priority: pickValue(item.priority, ["Low", "Medium", "High"], "Medium"),
        testType: pickValue(item.testType, ["Unit", "Integration", "Edge", "Negative", "Regression"], "Unit"),
      };
    }),
  };
}

function compactFiles(files: GitHubFile[]) {
  return files
    .filter((file) => file.patch)
    .slice(0, 30)
    .map((file) => [
      `File: ${file.filename}`,
      `Status: ${file.status}`,
      `Additions: ${file.additions}`,
      `Deletions: ${file.deletions}`,
      file.patch,
    ].join("\n"))
    .join("\n\n")
    .slice(0, 52000);
}

function parseJson(content: string) {
  const cleaned = content
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  const parsed = JSON.parse(cleaned);

  if (typeof parsed === "string") {
    return JSON.parse(parsed);
  }

  return parsed;
}

export async function openRouterSettings(userId: string) {
  const settings = await prisma.userSettings.findUnique({ where: { userId } });
  const userKey = decryptSecret(settings?.openRouterEncrypted);
  const apiKey = userKey || process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new ApiError(400, "OpenRouter is not configured yet. Add your API key in Settings.");
  }

  return {
    apiKey,
    model: settings?.openRouterModel || process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini",
    baseUrl: settings?.openRouterBaseUrl || process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1",
  };
}

export async function analyzePullRequest(input: {
  userId: string;
  repoFullName: string;
  pullNumber: number;
  title: string;
  files: GitHubFile[];
}) {
  const settings = await openRouterSettings(input.userId);
  const diff = compactFiles(input.files);

  if (!diff) {
    throw new ApiError(400, "This pull request has no text diff that PullPilot can analyze.");
  }

  const response = await fetch(`${settings.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${settings.apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.APP_URL || "http://localhost:3000",
      "X-Title": "PullPilot",
    },
    body: JSON.stringify({
      model: settings.model,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: "You are PullPilot, a careful pull request reviewer. Return only valid JSON with summary, riskLevel, qualityScore, finalRecommendation, issues, and testSuggestions.",
        },
        {
          role: "user",
          content: [
            `Repository: ${input.repoFullName}`,
            `Pull request #${input.pullNumber}: ${input.title}`,
            "Review the diff for bugs, missing validation, security risk, performance issues, error handling gaps, maintainability problems, and missing tests.",
            "Use short, direct, human wording.",
            "Return issues with fileName, lineNumber, issueType, severity, comment, and suggestion.",
            "Return testSuggestions with title, scenario, expectedResult, priority, and testType.",
            diff,
          ].join("\n\n"),
        },
      ],
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new ApiError(response.status, `OpenRouter could not complete the review. ${detail.slice(0, 220)}`);
  }

  const payload = await response.json();
  const content = payload.choices?.[0]?.message?.content;

  if (!content) {
    throw new ApiError(502, "OpenRouter returned an empty review.");
  }

  try {
    return {
      model: settings.model,
      result: reviewSchema.parse(normalizeReview(parseJson(content))),
    };
  } catch {
    throw new ApiError(422, "OpenRouter returned a review that PullPilot could not read. Try analyzing again or choose a stronger model in Settings.");
  }
}
