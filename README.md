# Flakeprint demo

![flaky tests](https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/raunaksahahere/flakeprint-demo/flakeprint-data/badge.json)

A tiny suite that shows [Flakeprint](https://github.com/raunaksahahere/flakeprint) on real GitHub Actions runs.

| Test | Behaviour | What Flakeprint says |
|---|---|---|
| cart total adds line items | always passes | healthy |
| payment webhook arrives before timeout | fails on run attempt 1, passes on a re-run | **confirmed flaky** (FAIL→PASS on the same commit and settings) |
| cache warm-up finishes before first request | flips between runs under `flakeprint stress` | **confirmed flaky** in every stress environment |
| invoice date uses the UTC day | passes in UTC, fails in Asia/Kolkata | **environment-dependent** under `flakeprint stress` |

Try it:

1. **ci** runs on every push. Attempt 1 fails (the webhook test). Click **Re-run failed jobs**: attempt 2 is green for that test, and the job summary shows it as *confirmed flaky* with links to both attempts. An issue is opened for it, and history is stored on the `flakeprint-data` branch.
2. **stress** (Actions → stress → Run workflow) runs the suite 4 times on Linux, Windows and macOS with `TZ=UTC` and `TZ=Asia/Kolkata`, and reports flaky and environment-dependent tests per runner. (The webhook test always fails there, because stress runs never become "attempt 2". On Windows the timezone bug does not show up, because Node on Windows ignores IANA `TZ` values — a real platform difference the matrix surfaces.)
3. Locally, with Docker: download `flakeprint.mjs` from the [latest release](https://github.com/raunaksahahere/flakeprint/releases/latest), then
   `node flakeprint.mjs stress --runs 4 --image node:22-alpine --image node:24-alpine --env TZ=UTC --env TZ=Asia/Kolkata --results 'reports/*.xml' -- npm test --silent`

The workflow file is the whole setup: [.github/workflows/ci.yml](.github/workflows/ci.yml).
