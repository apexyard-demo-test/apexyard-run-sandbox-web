---
id: AgDR-0001
timestamp: 2026-12-27T00:00:00Z
agent: claude
model: claude-sonnet-5-6
trigger: user-prompt
status: executed
---
# Sandbox CI: one test job on GitHub-hosted Linux
> In the context of the web page of a public test app for ApexYard hosted runs, facing the need for a green CI result on each run PR, I decided to run `npm test` in one GitHub Actions job on `ubuntu-latest`, to achieve a cheap and fast check, accepting that the job runs only the automated tests.

## Context
Hosted runs on staging end with a PR that needs green CI. The repository is public, so Linux runner minutes are free. The app has no dependencies, so `node --test` needs no install step.

## Options Considered
| Option | Pros | Cons |
|--------|------|------|
| One `npm test` job on `ubuntu-latest` | Free on a public repo, fast, no secrets | No test in a browser |
| A matrix of Node versions and systems | Wider cover | Slower, and macOS runners cost money |
| No CI | No cost | A run could not show green CI |

## Decision
Chosen: **one `npm test` job on `ubuntu-latest`**, because it gives the run PRs a real CI result at no cost, and the token has read access only.

## Consequences
- Each PR and each push to `main` runs the tests.
- The workflow token has `contents: read` only.
- No macOS runner is used.
