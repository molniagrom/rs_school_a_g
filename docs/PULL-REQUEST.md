# Task 3 — Android Biocomponents

Implements a fictional android component storefront with Zustand state, Context themes and resilient
cart persistence. Restored IDs survive catalogue failures, quantities respect stock, decreasing the
last unit removes it, and totals use integer cents with independent USD/EUR prices.

- [Task](https://github.com/rolling-scopes-school/rs-react-setup/blob/state-management/docs/TASK.md)
- [Mentor review](https://github.com/rolling-scopes-school/tasks/blob/master/react/modules/tasks/mentors-review-sessions/task-3-state-management.md)
- Branch is state-management_molniagrom and base is state-management. Leave this PR open.
- [Live deployment](https://android-biocomponents.vercel.app/) uses Node24 and production branch state-management_molniagrom.

## Screenshots

![Desktop storefront](https://raw.githubusercontent.com/molniagrom/rs_school_a_g/state-management_molniagrom/docs/screenshots/desktop.png)

[Mobile preview](https://raw.githubusercontent.com/molniagrom/rs_school_a_g/state-management_molniagrom/docs/screenshots/mobile.png)

## Scope and provisional self-assessment

- [x] Vite, strict TypeScript, Oxlint, Oxfmt and Husky — 5/5
- [x] Zustand setup — 15/15
- [x] Products, cart actions and selective subscriptions — 15/15
- [x] Cart summary, drawer/page and navigation persistence — 15/15
- [x] Light/dark Context theme — 15/15
- [x] Written Context/store rationale — 5/5
- [x] Safe cart persistence and partial recovery — 5/5
- [x] Unit tests and coverage above thresholds — 10/10
- [x] Playwright journeys against build plus preview — 15/15
- [x] Public deployment and live URL, verified without Vercel login.

Functional self-assessment is provisional 100/100 before independent review. Student understanding and
authorship are evaluated separately. Latest explicit requirements select modular architecture and 1 to 0 removal.

## Verification and adversarial review

pnpm verify:harness, pnpm typecheck, pnpm lint, pnpm format and pnpm build pass. pnpm test and pnpm coverage
pass with 43 tests across 7 files. Coverage is 98.40% statements, 95.00% branches, 97.40% functions and
98.68% lines. pnpm e2e passes 24 Chromium tests. Both theme catalogues and populated cart dialogs pass
automated axe checks under selected WCAG A/AA tags. Overflow is tested at widths 320, 390, 820 and 1440.

Adversarial review corrected early writes during hydration reporting, a synchronous-request Retry race,
storage-failure messaging, modal/control focus loss and small light-theme text contrast. Regression tests
cover those fixes. Detailed evidence, assumptions and limitations are in docs/REVIEW.md.

The same-origin local products.json is the real catalogue endpoint. Original SVG illustrations and
self-hosted fonts keep the store independent of external media services.

All 24 E2E scenarios also passed against the remote Node24 Vercel deployment before promotion. HTTPS
requests verified anonymous access, direct routes, JSON catalogue delivery and SVG assets. The deployed
test suite can be repeated with pnpm e2e:deployed.

## AI assistance

The student supplied product and architecture decisions. AI authored code, tests, documentation and
illustration generation at the student's explicit request. This differs from the course's coaching-only
workflow and is disclosed for mentor review. CHANGELOG.md records the decisions and implementation.
