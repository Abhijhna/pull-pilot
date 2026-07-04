export type RepositoryItem = {
  id: string;
  name: string;
  fullName: string;
  private: boolean;
  defaultBranch: string;
};

export type PullRequestItem = {
  id: string;
  githubPrNumber: number;
  title: string;
  author: string;
  branchName: string;
  status: string;
  createdAt: string;
};

export type ChangedFile = {
  filename: string;
  status: string;
  additions: number;
  deletions: number;
  changes: number;
  patch?: string;
};

export type ReviewIssue = {
  id: string;
  fileName: string;
  lineNumber?: number | null;
  issueType: string;
  severity: "Low" | "Medium" | "High";
  comment: string;
  suggestion: string;
};

export type TestSuggestion = {
  id: string;
  title: string;
  scenario: string;
  expectedResult: string;
  priority: "Low" | "Medium" | "High";
  testType: string;
};

export type ReviewItem = {
  id: string;
  summary: string;
  riskLevel: "Low" | "Medium" | "High";
  qualityScore: number;
  aiModel: string;
  status: string;
  finalRecommendation: string;
  errorMessage?: string | null;
  createdAt: string;
  issues: ReviewIssue[];
  testSuggestions: TestSuggestion[];
  pullRequest: PullRequestItem & {
    repository: RepositoryItem;
  };
};
