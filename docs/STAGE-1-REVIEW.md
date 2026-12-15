# Stage 1 adversarial review — 2026-12-15

Follow-up correction: the initial review missed missing explicit Node types and exclusion
of `playwright.config.ts` / `e2e` from the TypeScript project (P2, high confidence).
The IDE reported TS2591 for `process`. Added `@types/node` 24 and expanded `types` /
`include`; build now checks Playwright configuration and specs too.

Verdict: **APPROVED WITH COMMENTS** for local starter preparation.

Scope: branch provenance, Task 1 preservation, dependencies, runtime selection, hooks,
CI triggers, and validity of starter checks. Performed standard and adversarial passes,
then challenged the findings in a separate self-review; no independent agent was used.

## Findings and fixes

| Finding                                    | Severity / confidence | Evidence and impact                                                                                                             | Resolution                                                                                                                  |
| ------------------------------------------ | --------------------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Default terminal resolves Node 22          | P2 / high             | `node --version` and `pnpm exec node -v` print v22.12.0; project requires >=24. Previous checks used a temporary PATH override. | README documents selection of installed Node 24.24.0 and version checks in each session. Global PATH was not changed.       |
| E2E can reuse an unrelated or stale server | P2 / high             | Starter `reuseExistingServer: !process.env.CI` accepts an existing server on port 4173, bypassing its build command.            | Disabled reuse and added `--strictPort`; tests use their own production preview. HTML report no longer opens automatically. |
| PR checks missing in starter workflow      | P2 / high             | `.github/workflows/ci.yml` originally had only a push trigger; no PR merge revision was checked.                                | Added `pull_request` for target branch `routing`. Hosted execution remains to be verified after publication.                |
| Stage preparation absent from log          | P3 / high             | CHANGELOG contained only its title after stage 1.                                                                               | Recorded preparation, fixes, validation and application decisions still outstanding.                                        |

These settings/log gaps existed in the starter or remained unresolved during preparation;
they are not application regressions. No feature implementation was reviewed.

## Verification

- Working branch is `routing_molniagrom`; its HEAD and merge-base with `origin/routing`
  are `7cfdfeb7625251b05c4364b54e1d06312423ba48` before review edits.
- Task 1 branch remains at `0057ae722023cfe25d316cb717c0a15c0e493788`.
  Its equality with GitHub was checked during initial preparation; no fresh remote check
  was performed in this review.
- Frozen offline reinstall succeeds against the populated local pnpm store; lockfile unchanged.
- Review coverage run: 1 Vitest test passed; 100% statements/lines cover only 1 statement/line
  in the placeholder, not the future catalog.
- Harness and lint passed; formatting and diff whitespace checks passed before final report
  creation and were repeated for the final files.
- E2E after configuration fixes: 1 Chromium test passed (5.8 s), including production build
  and a fresh preview on port 4173. Browser already installed in `D:\PlaywrightBrowsers`.

## Limits and follow-up

Node 24 selection is session-scoped and must be repeated in a new terminal. An attempted
`.npmrc` engine guard was removed after testing showed that the installed pnpm 12 executable
ignored it (`pnpm config get engine-strict` returned `undefined`).
The occupied-port failure path was reviewed in configuration, not reproduced dynamically.
CI changes have not run on GitHub. Branch publication, application design, and catalog
behavior tests belong to later work. Review changes are uncommitted local files.
