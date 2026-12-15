# Decision log — Character Catalog (Task 2)

## 2026-12-15 — Fix Playwright configuration type checking

- **Did:** Added explicit Node 24 type definitions and included `playwright.config.ts` and `e2e` in the TypeScript project. The production build now type-checks these files as well.
- **Decision & justification:** The student reported an IDE error for `process`; investigation confirmed missing Node types and missing Playwright files in the compiler include list. This corrects tooling configuration.
- **Concepts explained:** Playwright running a test does not replace TypeScript checking its configuration; files outside `include` escaped the previous build check.
- **TODO:** Continue the routing task after validating the updated build.

## 2026-12-15 — Prepare the routing branch and review the environment

- **Did:** Created `routing_molniagrom` from `origin/routing` at `7cfdfeb`. Confirmed Task 1 remains at `0057ae7`, matching its GitHub branch. Installed frozen dependencies with Node 24.24.0 and pnpm 12.4.1. Added Windows session instructions, PR CI for `routing`, and isolated E2E preview startup. Tested and discarded an ineffective `.npmrc` engine guard for the installed pnpm executable.
- **Options considered:** Reviewed the prepared environment against branch provenance, reproducible installation, runtime requirements, PR checks, and stale-server risks.
- **Decision & justification:** The student requested stage 1 preparation and then adversarial review with fixes. These changes correct tooling and record the work; application design decisions have not been made.
- **Concepts explained:** A session PATH change does not update future terminals. Starter smoke tests and coverage validate the scaffold only. E2E must exercise its own production build.
- **Validation:** Initial test, lint, format, build, harness, and Chromium smoke test passed. Offline frozen reinstallation and coverage passed during review. Final checks are recorded in `docs/STAGE-1-REVIEW.md`.
- **Skills used:** code-reviewer.
- **TODO:** Router, mode, URL schema, unit testing strategy, and E2E scope remain unresolved (not student's call): they were not chosen during environment preparation. Revisit before their respective implementation steps.

## 2026-12-15 — Choose React Router

- **Did:** Discussed React Router and TanStack Router; recorded the student's router choice.
- **Options considered:** React Router and TanStack Router; compared routing APIs, URL parameters, typing, and data loading, with official documentation links.
- **Decision & justification:** The student chose React Router: "хочу сначала разобраться с обычной маршрутизацией и параметрами URL".
- **Concepts explained:** Declarative and data modes differ in responsibility for loading route data and coordinating navigation states.
- **TODO:** Mode remains unresolved: the student requested an explanation before choosing. URL schema and test strategies will be discussed separately.

## 2026-12-15 — Choose declarative mode

- **Did:** Discussed declarative and data modes; recorded the student's mode choice.
- **Options considered:** Component-driven requests in declarative mode and route loaders in data mode; compared where data, loading, errors, and navigation are coordinated.
- **Decision & justification:** The student chose declarative mode: "хочу сначала разобраться, как компоненты реагируют на URL и управляют загрузкой данных через хуки".
- **Concepts explained:** In declarative mode, components read route values and application hooks manage requests and their lifecycle.
- **TODO:** Choose the URL schema next, then outline nested layouts and implement the route skeleton. Test strategies remain to be discussed.

## 2026-12-15 — Choose the URL schema

- **Did:** Compared pagination in search parameters versus the route path; recorded the student's choice of option A.
- **Options considered:** `/characters/42?page=2&search=rick` versus `/characters/page/2/42?search=rick`; considered preserving list state and nested details.
- **Decision & justification:** The student chose page and search in query parameters and character ID in the path: "Так мне понятнее".
- **Concepts explained:** Query parameters describe the list state; a dynamic child route identifies the selected character. Shared and catalog layouts each have their own Outlet.
- **TODO:** Discuss the route tree and responsibilities before implementing its skeleton. Test strategies remain open.

## 2026-12-15 — Build the route skeleton

- **Decision & justification:** The student confirmed that the list stays in CatalogPage so opening details does not hide it, and Outlet displays the selected character alongside it. The student chose redirecting `/` to `/characters?page=1` and requested the route skeleton.
- **Did:** Added React Router 8.5.4, the shared layout, catalog with nested details, About and 404 placeholders, and root redirect. Missing page defaults to 1 without losing the selected ID or search. Added focused route skeleton checks; catalog data and controls remain placeholders.
- **Concepts explained:** The outer Outlet selects an application page; the catalog Outlet selects details. Closing details preserves list search parameters.
- **Validation:** Build, lint, formatting, harness and diff checks passed. Five RTL tests cover the catalog entry, nested details and close, default page insertion, About navigation, and unknown nested URL. Existing Chromium smoke test passed against the production build.
- **TODO:** Connect API data after reviewing the skeleton; decide behavior for invalid URL values and the full test strategy separately.

## 2026-12-15 — Choose the noir visual style and CSS Modules

- **Did:** Applied the supplied graphite/slate/cognac palette to the shared navigation, catalog, detail panel, About, and 404. Component styles use CSS Modules; global CSS holds tokens and baseline rules. Added responsive typography, visible keyboard focus, hover states, and reduced-motion handling.
- **Options considered:** The student supplied a complete palette and explicitly selected CSS Modules; no alternative styling approach was requested.
- **Decision & justification:** The student chose «интеллектуального нуара и мужского минимализма»: restrained graphite and slate surfaces, warm alabaster text, and a limited cognac accent to preserve «магия дорогого минимализма». Explicit instruction: «используй module css».
- **Concepts explained:** Global custom properties provide shared semantic colors; CSS Modules scope component styles without changing routing or data ownership.
- **Skills used:** frontend-design, frontend-development.
- **Validation:** Visually inspected the catalog and detail panels at 1280px and 375px and About at 1280px. Five RTL tests and the production build passed. Lint, formatting, and harness checks passed before concurrent character-loading edits appeared. A later lint run reported issues in those concurrent changes. E2E did not complete while launching Chromium and was interrupted; no E2E pass is claimed.
- **TODO:** Recheck the full application after parallel character-loading work is finished. API behavior and the full test strategy remain outside this styling step.

## 2026-12-15 — Load the URL-driven character list

- **Decision & justification:** The student chose to correct invalid page values to the first page while preserving search, and requested implementation of the list hook. Earlier decisions place page/search in the URL and requests in application hooks under declarative mode.
- **Did:** Added `useCharacters(page, search)` with loading/error/empty states, request cleanup, and protection against stale results; connected it to the catalog using the Rick and Morty character endpoint. Added typed response validation, links to nested detail placeholders, CSS Modules matching the existing palette, and URL correction for missing/invalid/duplicate page values. Existing route tests now mock all network calls.
- **Concepts explained:** The page component validates URL values. Primitive page/search dependencies trigger requests; ID-only navigation does not. Requests are tied to their parameters and cancelled on cleanup.
- **Validation:** Build, lint, formatting, harness and whitespace checks passed. All 19 tests passed with mocked network, including invalid URL correction, successful/empty/error responses, cancellation, stale response protection and no list refetch on detail navigation. Statements: 96.72%, branches: 96.72%, functions: 100%, lines: 100%. Live API availability is not guaranteed by mocked tests.
- **TODO:** Full search and pagination controls and fetched character details remain future steps. A positive page beyond the API's available range is distinct from a syntactically invalid page.

## 2026-12-15 — Adversarial review of the noir styling

- **Decision & justification:** The student requested adversarial review, fixes for identified defects, and a report. Existing palette and CSS Modules decisions remain in force.
- **Did:** Fixed unfiltered character images, low-contrast text selection on accent buttons, and offscreen mobile details without focus transfer. Added a focus regression assertion and documented evidence in `docs/STYLE-ADVERSARIAL-REVIEW.md`.
- **Concepts explained:** A global selection color must work on accent surfaces too; a route change alone does not move keyboard focus to newly displayed detail content.
- **Skills used:** code-reviewer, frontend-design, frontend-development.
- **Validation:** 19 tests, coverage thresholds, lint, production build, formatting, harness, and diff checks passed. Browser checks at 320, 768, and 1280px confirmed the fixes. The E2E smoke test passed, but the command exited 1 on a 30-second infrastructure teardown timeout.
- **TODO:** Investigate Playwright teardown separately; full accessibility certification and the remaining catalog features were not part of this styling review.

## 2026-12-15 — Add URL-driven search and pagination

- **Decision & justification:** The student requested stage 7: submit search and change pages through the URL, reset page to 1 on new search, and verify Back/Forward. Four baseline commits were pushed to `routing_molniagrom` before implementation.
- **Did:** Added submitted search with a local input draft and URL-backed applied search, plus pagination after successful loading. User navigation pushes history entries; invalid URL correction replaces entries. Existing selected ID and unrelated query parameters are preserved. Empty submitted search removes the search filter.
- **Concepts explained:** URL changes trigger the data hook; history navigation restores the applied search and page. The form draft is keyed by URL search parameters so Back/Forward updates the input.
- **Validation:** All 22 component/hook tests passed with mocked network. MemoryRouter history checks cover pagination, search reset, input/results restoration on Back/Forward, preserved parameters/selected ID, empty results and disabled boundary buttons. Coverage: statements 97.67%, branches 94.2%, functions/lines 100%. Build, lint, formatting, harness, diff checks and the existing production Chromium smoke test passed. Full browser history E2E coverage remains for the E2E stage.
- **TODO:** Full E2E scope and fetched details remain future steps. Stage 7 edits are local; the four baseline commits were published before these edits.

## 2026-12-15 — Replace detail placeholder with the selected character

- **Decision & justification:** The student pointed out the missing photo in the selected character panel. Connecting the previously agreed nested detail route to its API endpoint provides the selected character's image and information.
- **Did:** Replaced the placeholder with detail loading by route ID, photo, name, status and species; loading, missing-character and request-error states; cancellation and stale-response protection. Closing details continues to preserve list parameters.
- **Validation:** All 28 tests passed with mocked network, including direct detail photo rendering, close behavior, invalid IDs, 404/500, mismatched response ID, cancellation and late responses. Build, lint, formatting, harness and diff checks passed. Live browser check at `/characters/5?page=1` confirmed Jerry Smith and a successfully loaded 300px image from `/api/character/avatar/5.jpeg`.
- **TODO:** Continue final task verification and full E2E coverage; changes remain local.

## 2026-12-15 — Adversarial review of stages 7 and 8

- **Decision & justification:** The student requested adversarial review and fixes for stages 7 and 8. Existing decisions on URL ownership, first-page correction and hook-driven data fetching remain in force.
- **Did:** Reproduced and fixed five regression cases: focus loss on search submission, pagination and detail close, unavailable list-page recovery, and failed portrait loading. Added regression tests and documented evidence in `docs/STAGES-7-8-REVIEW.md`.
- **Concepts explained:** Remounting a keyed form removes its focused input. Removing loading-time controls or closing a focused panel needs an explicit focus destination. A valid positive page can still be outside the API's result range.
- **Skills used:** code-reviewer.
- **Validation:** All 33 tests passed; coverage statements 97.77%, branches 94.59%, functions/lines 100%. Build, lint, formatting, harness and diff checks passed. Production Chromium smoke passed with exit 0. Live browser verified search focus, Next, Back/Forward, detail open/close focus, and correction of page 999 while preserving filters and selected ID.
- **TODO:** Full E2E scenario coverage remains for stage 11. Review fixes are local, uncommitted.

## 2026-12-15 — Finish About and route/request error states

- **Decision & justification:** The student requested stage 9 after committing and pushing prior work. Commits `a344d5f`, `5124907`, and `0c9dcb2` were pushed before this step. About author/course link and wildcard 404 already exist; verification now covers their user-visible behavior and request failures.
- **Did:** Added retry actions for transient list/detail request failures without reloading the app or changing URL parameters, with focus transferred to the corresponding heading. Missing characters remain a distinct message with a close link; a missing route remains the application 404 page. Verified the existing author and course link on About.
- **Concepts explained:** A missing route, missing API resource, empty search and temporary network/server failure have different meanings and recovery paths.
- **Validation:** All 41 tests passed. Added checks for About, three unknown route shapes, invalid/missing character IDs, network failure/retry, and isolated detail server failure/retry. Coverage: statements 98.67%, branches 95.57%, functions/lines 100%. Build, lint, formatting, harness, diff and production Chromium smoke checks passed. Live localhost checks confirmed direct `/arbitrary/missing-page` shows 404, About contains author/course link, missing ID 999999 leaves the list intact, and closing its error preserves `page=1&search=rick`. Transient failure/retry cases were verified with mocked network.
- **TODO:** Stage 9 edits remain local. Continue with the full test-strategy review and E2E scenarios in stages 10 and 11; publication is stage 12.

## 2026-12-15 — Complete unit and component verification

- **Decision & justification:** The student requested stage 10 after committing and pushing stage 9. Commits `a138a91` and `48f4ad1` were pushed before this work. Continue the existing Vitest + RTL behavior tests with mocked fetch; no new testing library or application architecture is introduced.
- **Did:** Added API contract, malformed JSON, invalid payload/ID, transport error, late rejection, pending-unmount and StrictMode tests. Added root-entry, loading-time pagination and unchanged-search history tests. Coverage now explicitly includes source TS/TSX; a default fetch guard detects unmocked requests even if the application catches them. Fixed the catalog/detail integration mock to provide separate fresh Response objects and verify successful details rather than only the route shell.
- **Concepts explained:** Coverage measures executed code, not correctness of assertions. API boundary tests verify received data; component tests verify user-visible behavior. Browser E2E remains a separate layer.
- **Validation:** All 76 tests in 10 files passed with coverage statements/functions/lines 100%, branches 98.23%. Build, lint, formatting, harness and diff checks passed. The network guard was challenged with a temporary test that failed as expected despite a caught fetch error; the probe was removed. Scope and limitations are recorded in `docs/TESTING.md`.
- **TODO:** Stage 10 changes remain local. Decide full E2E scope and structure for stage 11 separately.

## 2026-12-15 — Adversarial review of stages 9 and 10

- **Decision & justification:** The student requested adversarial review and fixes for stages 9 and 10.
- **Did:** Reproduced premature fetch mock restoration during automatic component cleanup, centralized cleanup before guard verification/restoration, and removed seven per-file early resets. Added an isolation regression and four retry lifecycle checks covering both hooks. Verified and rejected the suspicion that spec tests were included in coverage.
- **Concepts explained:** Test isolation must cover effect cleanup as well as the test body. Missing retry scenarios are a test gap, not proof of a runtime defect.
- **Skills used:** code-reviewer.
- **Validation:** All 81 tests passed; coverage statements/functions/lines 100%, branches 98.23%. Build, lint, formatting, harness and diff checks passed. Temporary probes reproduced the cleanup defect and then confirmed detection of a caught unexpected cleanup request; probes were removed. No real network request was made by those probes.
- **TODO:** Full E2E coverage remains for stage 11. Changes are local; report: `docs/STAGES-9-10-REVIEW.md`.

## 2026-12-15 — Choose E2E structure and deterministic API responses

- **Options considered:** Direct locators/assertions with shared data fixtures versus Page Objects; intercepted API responses versus the live public API.
- **Decision & justification:** The student selected "Прямые getByRole/expect внутри каждого сценария, с общими фикстурами данных" and "Перехватываем API-запросы и возвращаем фиксированные ответы: результат не зависит от внешнего сервиса".
- **Did:** Commits `d030c25`, `5f8b17e`, and `ab597cc` were pushed before E2E implementation. Replaced the starter smoke test with 12 user-journey specs in three files against the existing production build/preview server. Shared fixtures intercept API and image requests, reject unexpected external requests, and detect uncaught page errors. Added `docs/E2E.md` and updated test documentation.
- **Concepts explained:** The browser executes the built app and real routing/history; fixtures stabilize external data. Assertions wait for visible outcomes rather than fixed delays.
- **Validation:** All 12 headless Chromium E2E scenarios passed against the production build (final run: 13.3 s, exit 0). Includes desktop side-by-side panel geometry and loaded fixture image, pagination/search Back/Forward, direct-detail reload, delayed details and server-error retry. All 81 Vitest tests passed; build/type checking, lint, formatting, harness and diff checks passed. API data and image pixels are fixtures; deployed-host fallback is not covered by localhost checks.
- **TODO:** Stage 11 changes remain local. Stage 12: publication, deployed deep links, CI verification and PR submission preparation.

## 2026-12-15 — Adversarial review of Playwright scenarios

- **Decision & justification:** The student requested adversarial review and fixes for stage 11. Retain direct role-based assertions and deterministic intercepted API data.
- **Did:** Reproduced and fixed three false-positive paths: unexpected POST accepted by the fixture, stale page-three data accepted by the last Previous URL-only assertion, and the wrong portrait accepted by a dimensions-only assertion. Added exact list/photo assertions, context-wide request validation/routing, blocked service workers and SPA document-load checks. Retained the chosen direct-locator structure.
- **Concepts explained:** A correct URL does not prove correct results; a loaded image does not prove it belongs to the selected ID. A permissive mock can hide an invalid request method.
- **Skills used:** code-reviewer.
- **Validation:** Three temporary probes passed despite incorrect data before fixes and produced three expected failures with the stronger checks. Probes were removed. The main 12 E2E tests then passed (9.2 s, exit 0), as did all 81 Vitest tests, build/type checking, lint, formatting, harness and diff checks. Evidence and limits: `docs/STAGE-11-REVIEW.md`.
- **TODO:** Stage 11/review changes remain local. Hosted CI, deployment and deployed deep links remain for stage 12.

## 2026-12-15 — Check the complete task against current requirements

- **Decision & justification:** The student requested a complete requirements/penalties audit and corrections. Existing GitHub Pages publication uses `/rs_school_a_g/routing/`; adapting the router to the Vite build base corrects that existing hosting configuration.
- **Did:** Confirmed the published module currently renders application 404 because BrowserRouter lacks basename. Connected basename to Vite BASE_URL; added a separate production-subpath regression suite and its CI command. Updated README and prepared `docs/TASK-2-AUDIT.md` with requirement/penalty evidence and publication gaps. GitHub repository is public and the working branch descends from routing; no Task 2 PR exists yet. Latest remote CI is green for `ab597cc`, predating local E2E changes.
- **Concepts explained:** Vite asset base and router basename must agree. Local green tests do not prove that the latest revision is published or checked in a PR.
- **Skills used:** code-reviewer.
- **Validation:** All 81 Vitest tests passed; coverage statements/functions/lines 100%, branches 98.23%. Main E2E 12/12 passed (7.4 s); publication-subpath E2E 3/3 passed (4.6 s). Initial subpath runner failed because preview lacked the build's base flag; corrected the runner to serve the same base. Local prefix tests exercise the basename fix but do not prove hosted fallback. Type checking/build, lint, formatting, harness and diff checks passed.
- **TODO:** Changes remain local. Push the reviewed changes, confirm current CI and deployment, retest hosted direct links/reload, then open a PR into routing with live link, screenshot, dates and self-check. Do not merge the PR. Cross-check submission and the student's ability to explain the implementation remain separate from automated checks.

## 2026-12-15 — Publish the reviewed routing task and open its PR

- **Decision & justification:** The student explicitly authorized commits, push and a PR targeting routing without merging, and requested verification of CI, publication, direct character URLs and reload.
- **Did:** Pushed commits f964011, 07afca0 and dcbb8f4; opened PR #2 from routing_molniagrom into routing without merging. Added the published-result screenshot and updated the audit with hosted checks. The student supplied the deadline: 22 December 2026.
- **Concepts explained:** Push CI, PR CI and Pages publication are separate runs; the deployed revision and deep-link behavior must be verified after publication.
- **Validation:** Push CI 49595387622 and PR CI 49595493611 succeeded (check/e2e); Pages run 49595583689 published dcbb8f4 successfully. Live direct URLs for Jerry (id 5, search Smith) and Aqua Morty (id 21, page 2) survived reload with real loaded portraits. Verified list pagination, search reset, Back/Forward, closing details, About and hosted unknown-route recovery. An initial search request failed and remained failed after retry; subsequent direct entry/reload and another search/history run succeeded. Cause unconfirmed; public API availability remains external.
- **TODO:** Publish this documentation/screenshot follow-up and verify its final CI/publication; keep final links in PR metadata to avoid documentation-only verification loops. The student submits PR #2 in RS App before 22.12.2026. Do not merge the PR or submit it on the student's behalf.
