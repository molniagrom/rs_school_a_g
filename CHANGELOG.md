# Decision log — Mini-shop (Task 3)

## 2026-12-22 — Adversarial review of product photos

- **Did:** Reviewed product-image display, lazy loading, saved state and project previews. Changed cart thumbnails to show full landscape photos, removed obsolete favourite IDs after a successful catalogue load, updated README screenshots, and added an E2E check that loads all eight product images.
- **Decision & justification:** The student requested an adversarial review and fixes. The saved-state repair waits for a successful catalogue response so a temporary request failure cannot discard favourites.
- **Verification:** Typecheck, lint, format, diff check, 44 unit tests and 25 Chromium E2E tests pass. The E2E run used port 4174 because 4173 was occupied.
- **AI usage:** AI reviewed and implemented the fixes at the student's request.
- **Skills used:** code-reviewer.

## 2026-12-22 — Product photography and catalogue

- **Did:** Moved the eight supplied JPEGs to `public/images`, replaced product imagery and hero imagery, added synthetic heart, prosthetic leg and LED module cards, and removed the spinal interface card at the student's request. Updated the catalogue generator, schema and presentation styles.
- **Decision & justification:** The student requested that each supplied component photo appear as a product and explicitly removed the spinal interface. Prices, stock and ratings for the three new fictional products are provisional content supplied by AI.
- **Verification:** Build, lint, format, 43 unit tests and 24 Chromium E2E tests pass. All eight catalogue image paths resolve. E2E ran on port 4174 because port 4173 was occupied.
- **AI usage:** AI made the catalogue, image and test changes at the student's request.

## 2026-12-22 — Final hosted verification and branch isolation

- **Did:** Verified automatic production deployment from commit 75a5e20 and reran all 24 E2E scenarios successfully against the stable public URL. PR #3 is ready for review with passing check/e2e jobs.
- **Finding:** Vercel attempted an unrelated pages-builds artifact branch, which failed because it has no package.json. Production was unaffected.
- **Correction:** This project's Ignored Build Step builds state-management_molniagrom and manual releases, while skipping other Git branches. Failed deployment history was retained.
- **Verification:** Production uses Node24 and the Task 3 branch. The public direct product route returns HTTP 200. App source was unchanged by this delivery refinement.

## 2026-12-22 — Vercel onboarding and production release

- **Did:** Followed the user's requested Vercel setup guide, retained the existing plugin guidance, added the official user-wide MCP endpoint, and verified successful CLI login as molniagrom. The user completed both device authorisation and the separate MCP OAuth consent for android-biocomponents.
- **Decision & justification:** Retained project-only MCP permission. Created the new storefront project in the confirmed team, pinned Node24 instead of detected Node26, and changed the production branch from main to state-management_molniagrom so unrelated course branches cannot replace the storefront.
- **Verification:** All 24 E2E scenarios passed against the staged remote Node24 build before promotion. Verified anonymous direct-route access, correct JSON/SVG content types, and public HTTP 200 at https://android-biocomponents.vercel.app/.
- **Configuration:** Production is public, previews retain Vercel authentication. Added pnpm e2e:deployed for repeatable hosted checks. MCP setup is global and OAuth succeeded, while a live MCP tool call in this already-running chat is not claimed. Existing app-connector authorisation is separate from the new connection.
- **AI usage:** Account consent was completed by the user. AI performed configuration, publication, checks and documentation. No credential material was read or committed.

## 2026-12-22 — Remote checks and narrow-cart review

- **Did:** Created draft PR #3 into state-management, observed successful check/e2e jobs in GitHub Actions run 51073875075, and extended responsive verification to populated Russian carts at 320px.
- **Decision & justification:** Kept the PR in draft because Vercel publication still requires team-access consent after a verified 403. Used smaller mobile cart tracks to avoid fixed-width overflow, and updated deprecated Node20 Actions to verified official Node24 releases.
- **Verification:** The revised local browser suite passes 24 tests. Application/E2E typechecks and lint pass. Unit coverage remains 98.40/95.00/97.40/98.68 across 43 tests. Remote CI for the latest commit will be observed separately.
- **AI usage:** Implementation and review refinements were authored by AI under the student's explicit request, with full disclosure in the PR.

## 2026-12-22 — Implementation and adversarial review

- **Did:** At the student's explicit request, AI implemented the modular storefront, domain stores, safe persistence, theme, translations, fixed currency prices, favourites, original SVG artwork and automated tests. Added deployment configuration and mentor preparation material.
- **Options considered:** The student explicitly superseded FSD with modular architecture and disabled-at-1 decrement with removal at zero. A static same-origin catalogue preserves the selected local JSON source while supporting genuine HTTP failure tests.
- **Decision & justification:** The student requested complete implementation and iterative verification under the agreed plan. Minor implementation choices include six products, self-hosted Oswald/Manrope/JetBrains Mono, original SVG illustrations instead of photos, and a darker semantic accent for small light-theme text after measured contrast failure.
- **Concepts explained:** Buffered recovery reporting prevents writes before hydration. Request settlement must follow pending assignment. Persistent keyed controls and layout cleanup preserve native focus behaviour. Storage unavailability needs a different message from data repair.
- **Verification:** 43 unit tests and 23 Chromium E2E tests pass. Production coverage is 98.40% statements, 95.00% branches, 97.40% functions and 98.68% lines. Typechecks, lint and the original harness check pass. Detailed findings are in docs/REVIEW.md.
- **Remaining work:** Vercel team authorisation is required for publication. Remote PR/CI and the student's actual mentor rehearsal require separate evidence.
- **AI usage:** AI authored source code, tests, artwork generation and documentation. This must not be described as independently student-written implementation or coaching-only assistance.
- **Skills used:** frontend-design, software-architect, frontend-development, deployments-cicd.

## 2026-12-22 — Cart review and recovery confirmed

- **Did:** Updated the implementation plan and visual direction following the student's explicit approval.
- **Options considered:** An in-place selection summary instead of payment, recovery while catalogue data loads, stock reconciliation, and persist middleware versus a manual subscription.
- **Decision & justification:** The student approved Review selection with a demo notice and Continue browsing, without a separate checkout page. After explanation, the student approved preserving IDs during loading/failure, Retry, stock-based quantity reductions, and removing missing/out-of-stock items with notification after successful loading. The student explicitly selected Zustand persist with a custom adapter.
- **Concepts explained:** ID-only saved entries need the catalogue for display, prices and stock checks. A failed catalogue request does not prove that products are unavailable. The adapter is planned application code rather than an existing dependency.
- **TODO:** Finalise product content, imagery, fonts and complete-recovery-failure wording during the relevant steps. Application implementation has not started.
- **Skills used:** plan:plan.

## 2026-12-22 — Language, prices and saved preferences clarified

- **Did:** Updated the implementation brief from the student's follow-up answers. No application code was changed.
- **Options considered:** English/Russian defaults, fixed per-currency prices versus conversion, saved preferences, system-theme tracking, and checkout scope.
- **Decision & justification:** The student confirmed full EN/RU interface and product translations with English as default, independently specified USD/EUR prices with USD as default, and persisted favourites/language/currency. Read system theme only at startup when there is no saved explicit theme. Payment integration and a separate checkout page are excluded.
- **Concepts explained:** A storage adapter is a planned module for reading and writing browser storage. The previous wording could imply an existing implementation, which does not exist yet.
- **TODO:** Explain restoration with ID-only cart items and adapter integration. Review selection is an AI proposal for an in-place dialog, awaiting the student's choice.
- **Skills used:** plan:plan.

## 2026-12-22 — Планирование Task 3

- **Did:** По просьбе автора ИИ сопоставил задание, общие требования и сценарий защиты, подготовил [план](docs/PLAN.md). Создана рабочая ветка. Реализация не начата.
- **Options considered:** В план включены Redux Toolkit и Zustand, вопросы о модели данных, Context, навигации, сохранении и тестировании. Материалы собраны в [docs/README.md](docs/README.md).
- **Decision & justification:** Unresolved (not student's call) — на этапе планирования архитектурные решения ещё не обсуждались с автором.
- **Concepts explained:** Разделены проверки сохранения корзины при навигации и после перезагрузки, критерии кросс-чека и защиты.
- **TODO:** Проверить окружение, наметить дерево компонентов и обсудить выбор библиотеки с учётом Task 4.

## 2026-12-22 — Student architecture and product decisions

- **Did:** AI recorded the student's batch answers in [the implementation plan](docs/ANDROID-BIOCOMPONENTS-PLAN.md) and [visual direction](docs/DESIGN.md). Application implementation has not started.
- **Options considered:** Redux Toolkit/Zustand, separate/combined stores, array/dictionary/normalised items, product IDs/snapshots, computed/stored totals, routing, styling, persistence and test strategies from the earlier questionnaire. Reading is indexed in docs/README.md.
- **Decision & justification:** The student chose Zustand because the relevant state is client state and requires little setup. Separate product and cart stores were chosen because they have different responsibilities and the cart is shared across screens. Items are a dictionary keyed by ID because the operations address products by ID. Cart entries contain ID and quantity. Totals are selectors to avoid duplicated state and UI calculation logic. Prices use integer minor units.
- **Concepts explained:** The plan identifies the resulting cross-store dependency for prices and stock, the need to defer catalogue reconciliation until loading succeeds, and the limits of assumptions about dictionary update cost and rendering.
- **TODO:** Resolve currency and recovery behaviour. FSD, React Router, CSS Modules, local JSON, all six screens and favourites are selected. Further reasoning for choices supplied without an explanation can be discussed during their implementation stage. No refusal to justify was expressed.
- **Skills used:** plan:plan.

## 2026-12-22 — Cart, persistence and theme decisions

- **Did:** Recorded cart behaviour, storage recovery, theme design and remaining integration questions.
- **Options considered:** Card add controls, minimum and maximum quantities, badge counts, clear confirmation, storage adapter/middleware/subscription/hook, validation, versioning, combined/separate Contexts and theme preferences.
- **Decision & justification:** The student selected quantity controls in place of Add to Cart, minus disabled at 1, stock-based maximum, total-unit badge, clear confirmation and an illustrated empty state. Persistence uses a separate adapter, Zod and versioned data to recover valid entries and avoid crashes from older formats. Recover valid items with a notification for lost entries. Theme uses separate state/actions Contexts, system-based initial selection, saved explicit choice, two modes and data-theme with CSS variables. The student's rationale is that theme changes rarely and can update its consumers, while cart changes need subscriptions to specific values.
- **Concepts explained:** A stable actions Context avoids context-value-triggered updates for actions-only readers, but does not prevent every possible render. Product loading failure and invalid browser storage require separate recovery tests.
- **TODO:** Choose middleware versus subscription integration, clarify complete-failure notification, catalogue reconciliation, and system preference behaviour before the first manual theme choice.
- **Skills used:** plan:plan.

## 2026-12-22 — Design, verification and delivery decisions

- **Did:** Recorded the supplied visual palette and the student's testing and delivery scope in English.
- **Options considered:** Visual direction, responsive widths, loading/error feedback, test placement, request mocking, store isolation, Page Objects/helpers, network paths, E2E scope, coverage targets and deployment providers.
- **Decision & justification:** The student selected Android Biocomponents with an industrial premium showroom aesthetic, both themes, mobile/tablet/desktop, skeletons and Retry. Unit tests are colocated, use vi.mock/vi.fn for a lightweight request boundary, and receive fresh stores. E2E uses Page Objects and helpers, the real served catalogue plus targeted request interception, and all listed extra journeys. Working coverage targets are 85/70/75/80 for statements/branches/functions/lines, with enforced course floors of 80/50/50/50. Deployment is Vercel, new documentation is English, and mentor preparation runs alongside development with a final mock interview.
- **Concepts explained:** The local JSON file can be served over HTTP for genuine loading/error paths without a backend. Both English/Russian and USD/EUR were selected, while defaults and conversion rules remain unconfirmed.
- **TODO:** Clarify preference persistence and Checkout scope. Font and image choices remain open. No automated application tests were run for this documentation change.
- **Skills used:** plan:plan.
