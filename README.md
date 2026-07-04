# PullPilot

PullPilot is a simple PR review dashboard for developers. Connect GitHub, pick a pull request, and get a clear review with risk, issues, and test ideas powered by OpenRouter.

## Screenshots

![Dashboard](images/Dashboard.png)

![Repositories](images/Repo.png)

![Pull request review](images/Review.png)

![Review report](images/Report.png)

## What It Does

- Loads repositories and pull requests from GitHub
- Shows changed files and diffs before review
- Reviews pull requests with an OpenRouter model
- Saves reports with risk level, quality score, issues, and suggested tests
- Lets demo users bring their own GitHub token and OpenRouter key

## Tech Stack

- Next.js App Router
- React and TypeScript
- Tailwind CSS
- Auth.js / NextAuth
- Prisma and PostgreSQL
- GitHub REST API
- OpenRouter
- uv for local Python tooling

## Run Locally

```bash
pnpm install
pnpm db:up
pnpm prisma:generate
pnpm db:push
pnpm dev
```

Open `http://localhost:3000`.

To stop the local database:

```bash
pnpm db:down
```

## Environment

Create `.env` from `.env.example`.

```bash
DATABASE_URL="postgresql://pullpilot:pullpilot@localhost:5432/pullpilot?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="replace-with-a-long-random-secret"
AUTH_SECRET="replace-with-a-long-random-secret"
CREDENTIAL_ENCRYPTION_KEY="replace-with-a-32-character-or-longer-secret"
APP_URL="http://localhost:3000"
```

GitHub OAuth is optional. Users can sign in with a personal GitHub token from the login page. To enable OAuth, add:

```bash
GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""
```

OpenRouter can be set globally, or each demo user can add their own key on login.

```bash
OPENROUTER_API_KEY=""
OPENROUTER_MODEL="<Model>"
OPENROUTER_BASE_URL="https://openrouter.ai/api/v1"
```

## Basic Flow

1. Sign in with a GitHub token or configured GitHub OAuth.
2. Add an OpenRouter key if one is not set on the server.
3. Open a repository.
4. Choose a pull request.
5. Review the changed files.
6. Run the analysis.
7. Save or reopen reports from history.

## Notes

This project is ready to be pushed to a new repository by whoever owns the final remote.
