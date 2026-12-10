# Decision log — Weather Dashboard (Task 1)

## 2026-12-10 — Armored dark interface

- **Did:** Restyled the dashboard, weather panels, forms, saved cards, demonstration controls, and error fallback with a dark steel palette, angular edges, technical lines, and restrained accent glow.
- **Options considered:** Keep the light dashboard or use a dark G1-inspired palette; the student supplied the colors, geometry, and roles for red and purple.
- **Decision & justification:** The student chose graphite surfaces, metallic text, red action buttons, and purple status accents to express the Megatron-inspired direction while keeping the interface readable.
- **Concepts explained:** Shared CSS tokens keep the palette consistent; visible focus and reduced motion preserve usability in a decorative theme.
- **Skills used:** frontend-design.
- **Validation:** All 57 tests passed; lint, formatting, build, and harness checks passed. Browser review at 1280 px and 320 px confirmed the search, results, and saved-card layouts. A 320 px horizontal-overflow issue was found and fixed; live search and saving a city still worked.
- **TODO:** Deployment remains separate from this visual change.

## 2026-12-10 — GitHub Pages asset path

- **Did:** Configured Vite to build assets for the repository subpath `/rs_school_a_g/`.
- **Options considered:** The default root path `/` or the repository path `/rs_school_a_g/`; Vite's GitHub Pages guide distinguishes root sites from project sites.
- **Decision & justification:** The student chose `/rs_school_a_g/` because the app will be published inside that repository subpath and the browser must load JavaScript and CSS from the correct URLs.
- **Concepts explained:** Vite's `base` prefixes generated asset URLs for deployment under a subpath.
- **TODO:** Deploy and verify the live GitHub Pages URL.

## 2026-12-10 — Application README

- **Did:** Replaced starter-focused README content with the implemented dashboard features, setup commands, modular structure, state and persistence overview, test commands, verified coverage, and submission instructions.
- **Options considered:** Retain template onboarding or document the current application with links to the existing course references.
- **Decision & justification:** The student requested updating the README to describe the completed application, local startup, and deployment link.
- **Concepts explained:** A production build and local preview do not publish the application. Coverage figures are a dated verification result.
- **TODO:** Add the verified live demo URL after deployment and include it in the pull request description.

## 2026-12-10 — Behavioral verification and project checks

- **Did:** Audited existing tests against task requirements. Added tests for immutable submitted city/units while editing the draft, replacing a saved city with new weather and units, deletion surviving remount, recovery after failed storage writes, uncached-city refresh with zero temperature, malformed API payloads, and invalid JSON. Added a global fetch guard so unmocked calls fail tests instead of reaching the network, and isolated browser storage between tests. Coverage now explicitly includes application source and excludes test fixtures.
- **Options considered:** Add tests for missing observable behavior rather than duplicate existing assertions or chase an arbitrary coverage number. Keep Vitest fetch mocks instead of adding another dependency.
- **Decision & justification:** The student approved the fifth-stage plan and requested implementation, project checks, and adversarial review with fixes.
- **Concepts explained:** Coverage shows executed code; behavioral assertions establish what the user should observe. A network guard also catches requests whose errors are swallowed by application handlers.
- **Browser validation:** Live Open-Meteo search for Chisinau, match selection, current weather, saving, refetch, reload restoration, section-error recovery, removal and reload all passed. At a 320 px viewport the document had no horizontal overflow; keyboard activation of the test-error and retry buttons worked.
- **Adversarial review:** Rechecked stale responses, unit changes during a pending search, duplicate replacement, storage read/write failures, recovery boundaries, API schema failures, and test isolation. Closed test-infrastructure gaps (unmocked network and fixture inclusion in coverage); no new application defect was confirmed in tested scenarios.
- **Skills used:** frontend-development, code-reviewer.
- **Validation:** All 57 tests in 11 files passed. Coverage: statements 99.06%, branches 95.55%, functions 100%, lines 99.47%. Lint, formatting, production build, harness, and diff checks passed. The full report is in `docs/VERIFICATION.md`.
- **TODO:** Deployment and PR submission.

## 2026-12-10 — Section error boundaries

- **Did:** Implemented separate class error boundaries around search and saved locations, with readable fallbacks, diagnostics, local retry, and demonstration render-error buttons.
- **Options considered:** One boundary for the dashboard or independent section boundaries; reload the page or remount the failed section.
- **Decision & justification:** The student chose separate boundaries so a local error does not stop the whole application, and selected Try again for local recovery. The student authorized implementation followed by adversarial review.
- **Concepts explained:** Boundaries catch errors from child rendering. The demonstration button changes state so the error occurs during rendering; retry remounts the child subtree. Saves made while the saved section is unavailable are queued at the app level.
- **Skills used:** frontend-development, code-reviewer.
- **Validation:** All 49 tests passed; statement coverage is 97.71%. Lint, formatting, production build, harness verification, and diff checks passed. Browser checks confirmed both demonstration errors, fallback isolation, and successful local retry.
- **Adversarial review:** Verified independent recovery with both sections failed under StrictMode, persistent failures returning to fallback, multiple saves queued during a saved-section failure, cancellation of in-flight requests, and rejection of late weather results. No additional confirmed functional defects remained in these scenarios. Removed a test-scoping lint warning.
- **TODO:** Full live-API verification and deployment remain outstanding. Error boundaries handle child rendering failures; asynchronous request errors keep their existing explicit handling.

## 2026-12-10 — Adversarial review after readability refactoring

- **Did:** Reviewed the extracted mapping, temperature helpers, storage decoders, split tests, page styles, and request cleanup. No new functional regression was confirmed. Found and fixed a pre-existing validation gap: a finite timestamp outside the JavaScript Date range was accepted and rendered as Invalid Date.
- **Options considered:** Check timestamp numeric finiteness alone or also validate that it can represent a date. Keep existing rejection behavior for malformed stored weather.
- **Decision & justification:** The student requested adversarial review and fixes for confirmed issues.
- **Concepts explained:** A finite number is not necessarily a valid JavaScript timestamp; stored dates need a representable date range.
- **Validation:** A failing regression test reproduced the timestamp issue; added valid epoch and no-cache restoration checks.
- **Skills used:** code-reviewer.
- **Validation result:** All 42 tests passed; statement coverage is 96.87%. Lint, formatting, production build, harness verification, and diff checks passed.
- **TODO:** Live-browser verification remains outstanding.

## 2026-12-10 — Readability refactoring of saved locations

- **Did:** Extracted `createSavedLocation` at the app composition boundary and shared temperature helpers. Split stored-data decoding into weather, location, and list functions. Moved page styles into `app/App.module.css`. Split tests by reducer, decoding, refetch hook, and integration behavior; shared fixtures now live in one file. Named read/write storage errors explicitly and documented the stale-refetch guard.
- **Options considered:** Extract only responsibilities that obscure reading; keep small components and the reducer intact. Avoid introducing extra abstractions for individual UI lines.
- **Decision & justification:** The student approved the proposed readability-refactoring plan.
- **Concepts explained:** Cross-module mapping belongs at the composition boundary; separate test scenarios make failures easier to locate.
- **Skills used:** frontend-development.
- **Validation:** All 40 tests passed; statement coverage is 96.35%. Lint, formatting, production build, harness verification, and diff checks passed.
- **TODO:** Live-browser verification remains outstanding.

## 2026-12-10 — Adversarial review of persistence

- **Did:** Reproduced a destructive startup write: a failed storage read was followed by an automatic write of an empty list. Persistence now writes only after reducer state changes. Corrected cached timestamps so saving an old search result retains the actual fetch time instead of the save time.
- **Options considered:** Persist immediately on mount or wait for a list change; timestamp a result at retrieval or at saving. Criteria: preserve existing storage after read failures and accurately represent cached weather freshness.
- **Decision & justification:** The student requested adversarial review and fixes. Existing duplicate handling, reducer ownership, and modular boundaries are preserved.
- **Concepts explained:** A fallback after a failed read must not automatically overwrite stored data; fetch time and save time represent different events.
- **Validation:** Added regression tests for failed-read preservation and delayed saving. All 35 tests passed; lint and build passed.
- **Skills used:** code-reviewer.
- **TODO:** Live-browser verification remains outstanding.

## 2026-12-10 — Saved locations and browser persistence

- **Did:** Added the saved-locations module with a pure reducer, Save/Remove/Refresh controls, per-card request effects and cancellation, and persistence through a reusable `useLocalStorage` hook. Restored data is validated and transient loading/error states are normalized. Storage failures are surfaced without disabling the in-memory list.
- **Options considered:** One entry per city or one entry per city and units; reducer state with browser persistence.
- **Decision & justification:** The student chose one entry per city: saving the same city updates its existing card to prevent duplicates. The student authorized the third-stage plan, including `useReducer`, per-item refetch, and `useLocalStorage`.
- **Concepts explained:** The reducer owns the live list; storage supplies its initial value and persists later changes. Cached temperatures use Celsius regardless of display units.
- **Validation:** 33 tests passed, including save/restore, duplicate replacement, Fahrenheit-to-Celsius conversion, independent refetch, stale-response cancellation, malformed storage, and blocked storage access. Statement coverage: 97.2%; lint, formatting, build, and harness checks passed.
- **TODO:** Verify the live browser flow, then continue with the Error Boundary stage.

## 2026-12-09 — Weather data source

- **Did:** Selected a data source for city search and current weather; implementation had not started yet.
- **Options considered:** Open-Meteo, another public API without a key, or local data. Criteria: access without registration, coordinate lookup, unit support, and error handling. Reviewed `docs/TASK.md` and the Open-Meteo documentation.
- **Decision & justification:** Chose Open-Meteo: “It is a public API that does not require an API key or registration. This lets us focus on React fundamentals, state management, and testing instead of backend setup or secret-key storage.”
- **Concepts explained:** The Geocoding API is used to find a city; the Forecast API is used to retrieve weather by coordinates.
- **TODO:** Agree on the state model, request flow, and testing strategy before implementation.

## 2026-12-09 — Saved-location state

- **Did:** Selected the tool for managing the saved-location list and each item's request state; no code changed yet.
- **Options considered:** `useState` and `useReducer`. Criteria: consistency of adding, removing, and updating items; `idle → loading → success/error` transitions; and the ability to test update logic separately. Reading: `docs/hooks.md` → Basic Hooks (`useState`) and Advanced Hooks (`useReducer`).
- **Decision & justification:** Chose `useReducer`: “The reducer `(state, action) => nextState` is already a pure function, so it can be tested directly in Vitest for all `idle → loading → success/error` transitions and list operations without rendering components. The request lifecycle for one item is described by explicit reducer events (`FETCH_START`, `FETCH_SUCCESS`, `FETCH_ERROR`). This makes it easier to update an item's state consistently when it enters `loading` or `success`. All operations are named actions: add a city, remove it, start a refetch, and record a result or error. The transitions are collected in one pure reducer.”
- **Concepts explained:** A reducer returns new state without side effects; named actions describe list operations and request transitions.
- **TODO:** Define component and state boundaries, then implement the reducer and test its transitions.

## 2026-12-09 — Search-form state

- **Did:** Defined the boundary between the form draft and the active request; implementation had not started yet.
- **Options considered:** Keep `query` and `units` in `SearchBar` or in `App`. Criteria: which components use the draft, when the request should start, and how many props the form needs. Reading: `docs/hooks.md` → Basic Hooks (`useState`).
- **Decision & justification:** Keep the draft in `SearchBar` and pass `{ query, units }` to `App` on submit: “While the user types a city or changes units, only `SearchBar` needs to re-render”; `useEffect` in `App` reacts to the submitted request, and the form needs only one `onSearch` callback.
- **Concepts explained:** The input draft and active request are different states; form submission captures the values for a request.
- **TODO:** Add the form and result area, then connect the weather request through `useEffect`.

## 2026-12-09 — Initial search slice

- **Did:** Added a controlled form with a unit selector and a message for whitespace-only input. `SearchBar` sends `{ query, units }` only on submit; `App` stores the active request and displays it in the result area.
- **Options considered:** The form-state boundary was covered by the previous entry; form validation compared browser-required input with explicit whitespace handling.
- **Decision & justification:** Implemented the student's selected boundary: the draft stays in `SearchBar`, while the submitted value is stored in `App` so editing the form does not start a weather request.
- **Concepts explained:** Controlled input, form submission, local validation error, and active request.
- **Skills used:** frontend-development, react-best-practices.
- **TODO:** Connect the Geocoding and Forecast APIs through `useEffect`; define behavior for ambiguous city searches and the testing strategy.

## 2026-12-09 — Initial screen styling

- **Did:** Added responsive styles for the header, search form, result area, error state, and keyboard focus. Checked the layout at wide, 768, 390, and 320 px widths; removed horizontal overflow and unit-selector clipping at 320 px.
- **Options considered:** There was no ready-made design reference; readability, contrast, field and button widths, mobile layout, and future weather data were considered.
- **Decision & justification:** Unresolved (not student's call) — the student asked to “add some styles” without choosing a palette or composition, so this is a draft visual direction.
- **Concepts explained:** Styles are attached to semantic sections; the error area keeps its space so the form does not jump when an error appears.
- **Skills used:** frontend-design.
- **TODO:** Style loading, success, and error states once weather data is displayed; refine the visual direction if the student wants to.

## 2026-12-09 — CSS Modules for components

- **Did:** Moved screen styles to `App.module.css`, form styles to `SearchBar.module.css`, and document-wide rules to `global.css`. Removed the old `styles.css`. Checked the wide layout and 320 px layout, including the error message.
- **Options considered:** One global stylesheet or CSS Modules per component; the split considered selector scope and rules that need global reach (`body`, box sizing, and form-element fonts).
- **Decision & justification:** The student chose CSS Modules by directly asking “make it module CSS”; a separate justification was not requested (Unresolved — not student's call).
- **Concepts explained:** CSS Module classes are imported as an object; document-level rules remain global.
- **Skills used:** frontend-design.
- **TODO:** Continue the Weather Dashboard functionality; keep new component styles next to their components.

## 2026-12-09 — Form submit event type

- **Did:** Replaced the deprecated `FormEvent<HTMLFormElement>` in `SearchBar` with `SubmitEvent<HTMLFormElement>` without changing behavior.
- **Options considered:** Keep the deprecated `FormEvent`, use a generic `SyntheticEvent`, or use the precise `SubmitEvent`; checked the installed React types and the `onSubmit` handler type.
- **Decision & justification:** Used `SubmitEvent` because the current `@types/react` expects `SubmitEventHandler`, while `FormEvent` is deprecated. The fix followed the student's report.
- **Concepts explained:** Choose an event type for the specific handler; form submission uses `SubmitEvent`.
- **TODO:** Continue the functional steps.

## 2026-12-09 — App decomposition

- **Did:** Moved the search and result sections from `App` into `SearchPanel` and `WeatherResult`; submitted-request state stayed in `App`. Markup, styling, and behavior were preserved.
- **Options considered:** Keep sections inside `App` or extract components with explicit props; evaluated `App` size and state ownership.
- **Decision & justification:** The student asked to decompose and refactor `App.tsx`; no separate rationale for the component boundaries was provided.
- **Concepts explained:** `App` passes `onSearch` to the search section and the submitted request to the result section.
- **Skills used:** frontend-development.
- **TODO:** Connect the weather request and replace the temporary result message with real states.

## 2026-12-09 — Choosing a city from matches

- **Did:** Refined the search plan: after Geocoding responds, show matching cities with region and country; request weather only after the user selects a city.
- **Options considered:** Automatically use the first result or show a list of matches; compared selection accuracy and interface size, and reviewed the Open-Meteo Geocoding API documentation.
- **Decision & justification:** The student chose a list: “we need to give our user a wide choice.”
- **Concepts explained:** Coordinate lookup and weather retrieval are two sequential stages; one search can return multiple cities.
- **Skills used:** frontend-development.
- **TODO:** Implement the matches list, city selection, weather request, loading and error states, stale-request cancellation, and tests.

## 2026-12-09 — City search and current weather

- **Did:** Connected the Open-Meteo Geocoding and Forecast APIs. Form submission now shows up to 100 matches with region and country; weather loads after a city is selected. Added loading, empty, error, retry, stale-request cancellation, responsive list styling, and network-mocked tests.
- **Options considered:** Automatically use the first result or let the user choose from a list; compared accuracy and choice. For stale requests, considered `AbortController` cancellation and ignoring late responses. Reading: `docs/hooks.md` → `useEffect`.
- **Decision & justification:** The student chose a matches list: “we need to give our user a wide choice.” Requests start only after form submission and selection of a specific city, following the previously selected state boundary.
- **Concepts explained:** `useEffect` cancels a request when its dependency changes or the component unmounts; an aborted response cannot update the screen.
- **Skills used:** frontend-development.
- **TODO:** Add saved locations with `useReducer`, individual refetch, persistence, and the remaining tests.

## 2026-12-09 — Adversarial review of the first two stages

- **Did:** Reviewed edge cases and fixed: missing custom feedback for an empty field, numeric weather-code display, loss of valid matches when one API record was incomplete, and an overly broad live region around a list of up to 100 cities. Added regression tests for these cases and unmount cancellation.
- **Options considered:** Native `required` validation or one explicit form check; numeric WMO code or a readable description; reject the entire Geocoding response or preserve usable records; announce the whole section or a short status. Criteria were message clarity, result preservation, and accessibility.
- **Decision & justification:** The student requested an adversarial review and fixes. No separate student rationale was requested for each implementation fix; the existing state boundary and matches-list choice were preserved.
- **Concepts explained:** Native validation can stop submission before the React handler; external API data must be narrowed before use; a live region should announce a short status rather than a long list.
- **Skills used:** code-reviewer, frontend-development.
- **TODO:** Check the interface with the live API in a browser when network access is available, then move to saved locations.

## 2026-12-09 — App and SearchBar decomposition

- **Did:** Moved the search workflow from `App` into `useWeatherSearch`: state, Open-Meteo effects, retry, and request cancellation now live in one testable hook. Split form markup into `CityField`, `UnitsField`, and `ValidationMessage` in `SearchFormFields`.
- **Options considered:** Keep logic and markup in the components, extract only request functions, or move orchestration into a custom hook; for the form, keep one markup block or extract fields. Criteria: component size, single responsibility, preserved public props, and unchanged behavior.
- **Decision & justification:** The student asked to refactor and decompose `App.tsx` and `SearchBar.tsx`; existing boundaries remain: `SearchBar` owns the draft, `App` composes the screen, and the hook owns the search lifecycle.
- **Concepts explained:** A component handles rendering and user events; a custom hook handles reusable stateful logic and effects.
- **Skills used:** frontend-development.
- **TODO:** Move to saved-location functionality using the selected `useReducer`.

## 2026-12-10 — Modular weather-search structure

- **Did:** Moved the search workflow from the `src` root into `src/modules/weather-search`: UI, model, API, and tests are separated into directories. The application entry composition moved to `src/app`, global styles moved to `src/app/styles`, and the module's public parts are exported through `modules/weather-search/index.ts`.
- **Options considered:** Keep files in the `src` root, split by FSD layers, or group by functional module. Criteria: proximity of related files, local imports, a clear module boundary, and preserved behavior.
- **Decision & justification:** The student chose a modular architecture: “Let's distribute the files using modular architecture.”
- **Concepts explained:** In a modular architecture, one feature owns its `ui`, `model`, `api`, and `tests`; `app` composes the application, while the module exposes a public API through `index.ts`.
- **Skills used:** frontend-development.
- **TODO:** Create a separate module for saved locations rather than mixing it into `weather-search`.

## 2026-12-10 — Adversarial review after modular migration

- **Did:** Reviewed module imports, request cancellation, retry behavior, and API validation. Reproduced invalid coordinate acceptance and an overflowing JSON temperature being treated as successful weather data. Added finite-number, coordinate-range, and weather-code validation, with regression tests and valid-boundary checks.
- **Options considered:** Accept all JavaScript numbers or validate finite values and geographical bounds at the API boundary. Preserve usable location records while rejecting invalid forecast data.
- **Decision & justification:** The student requested an adversarial review and fixes for confirmed issues. These changes strengthen the existing response-validation behavior.
- **Concepts explained:** `typeof value === 'number'` also accepts `NaN` and infinity; even JSON numeric overflow can produce infinity during parsing.
- **Skills used:** code-reviewer.
- **TODO:** Consider moving page-level styles out of the module's internal UI stylesheet; browser verification against the live API remains outstanding.

## 2026-12-10 — Student rationale for custom hooks and testing

- **Did:** Added the student's retrospective explanation of the existing custom-hook boundaries and testing strategy. Earlier entries are preserved; no application or test code changed.
- **Options considered:** Keep storage and request logic inside UI components or extract it into hooks with separate responsibilities; test application behavior with mocked responses or depend on the live API during tests.
- **Decision & justification — custom hooks:** The student explained: “We extracted hooks to separate storage and request handling from the UI, and to separate the UI, DAL, and API responsibilities so they can be used independently or one of them can be replaced.”
- **Decision & justification — testing:** The student explained: “Tests should verify application behavior, and mocks make them independent of API availability.”
- **Concepts explained:** Separation of responsibilities and independence of tests from external service availability, as articulated by the student.
- **TODO:** Add the verified live demo URL after deployment and complete the pull request submission.

## 2026-12-10 — C4 architecture documentation

- **Did:** Documented the current system context, single SPA container, module and component dependencies, state ownership, contracts, and runtime flows for search, persistence, refresh, and section recovery in `docs/ARCHITECTURE.md`. Linked it from the README.
- **Options considered:** A single overview or separate C4 views supplemented by runtime sequence diagrams. The documentation follows the existing implementation without changing its architecture.
- **Decision & justification:** The student requested detailed C4 diagrams covering the application's main components, modules, relationships, behavior, and dependencies.
- **Concepts explained:** C4 containers versus source modules; composition and injected loaders; UI, model, API, and persistence responsibilities; in-memory pending saves versus persisted locations.
- **Skills used:** software-architect.
- **TODO:** Keep the diagrams aligned with future code changes; add the verified deployment URL when available.

## 2026-12-10 — Bilingual architecture diagrams

- **Did:** Organized Russian and English architecture documentation under `docs/diagrams/ru` and `docs/diagrams/en`, with matching Mermaid sources, language navigation, and an index. Preserved the original documentation entry paths as language selectors and updated README links.
- **Options considered:** Mixed-language diagrams in one directory or matching language-specific directories with shared filenames.
- **Decision & justification:** The student requested separate English and Russian folders and two language versions of the diagrams.
- **Concepts explained:** Markdown previews render fenced Mermaid blocks; standalone `.mermaid` files contain diagram source. Both language versions retain the same relationships and technical identifiers.
- **TODO:** Update both language versions when the architecture changes.

## 2026-12-10 — Mermaid sequence syntax fix

- **Did:** Replaced bare semicolons in sequence message and note text with commas in both languages, updating standalone sources and matching Markdown blocks together.
- **Options considered:** Escape semicolons using Mermaid entities or use plain comma punctuation; chose commas to preserve meaning without special escaping.
- **Decision & justification:** The student reported diagram parse errors in WebStorm. Mermaid treats bare semicolons as instruction separators, so these labels required correction.
- **Validation:** Mermaid 10.9.3 parsed all 20 standalone sources and all 20 embedded diagrams. Restoring an original semicolon reproduced the parse failure. The parser ran in memory with existing jsdom; project dependencies were unchanged.
- **TODO:** Keep standalone sources and embedded diagrams synchronized and validate syntax when changing them.

## 2026-12-10 — GitHub Pages deployment workflow

- **Did:** Added `.github/workflows/deploy.yml` for pushes to `functional-components_molniagrom`. The build job uses the project's pnpm version and Node.js configuration, runs harness, lint, formatting, coverage, and production-build checks, and uploads `dist`. A dependent deployment job publishes the artifact to GitHub Pages.
- **Options considered:** Publish from a branch or use GitHub Actions to build and publish Vite output. The deployment job receives Pages and OIDC write permissions; build steps retain read-only repository access.
- **Decision & justification:** The student selected GitHub Actions in Pages settings, confirmed the local preview works with the configured base path, and requested the publication workflow.
- **Concepts explained:** The deployment waits for the build and checks to pass. Publishing runs after a push to the working branch; it does not require merging the course PR.
- **Validation:** All 57 tests passed with 99.06% statement coverage; lint, formatting, harness verification, production build, and diff checks passed. Applied formatting only to the concurrently edited global stylesheet after Oxfmt flagged it. Workflow execution and environment permissions still need confirmation on GitHub.
- **TODO:** Commit and push the workflow, confirm the GitHub Actions deployment, verify the published site, and add its confirmed URL to the README and PR.

## 2026-12-10 — Use the existing course Pages publisher

- **Did:** Investigated the failed dashboard deployment and found the existing `.github/workflows/pages.yml` on `main`. It publishes course modules after successful push CI runs, builds with a module-specific base path, and preserves other modules. Removed the redundant working-branch `deploy.yml` added in the previous step.
- **Options considered:** Allow two publishers to overwrite the same Pages site or retain the existing course publisher. The existing publisher already completed successfully for commit `9565051`.
- **Decision & justification:** The student reported a deployment failure and requested help diagnosing it. The dashboard publisher was rejected by environment branch rules; the existing course publisher successfully deployed the same revision. Removing the redundant workflow resolves the conflicting publication paths without changing environment protection.
- **Concepts explained:** Successful CI triggers the course publisher from `main`; it checks out the working-branch revision and publishes this task under `/rs_school_a_g/functional-components/`. This does not merge task code into `main`. The build command overrides the Vite base path for the module URL.
- **TODO:** Commit and push the redundant-workflow removal, verify application behavior at the module URL, and use that URL in the README and PR.

## 2026-12-10 — Deployment link and pull request preparation

- **Did:** Added the confirmed module deployment URL to the README and enabled CI for pull requests targeting `functional-components`. Prepared a draft PR description with the deployment link, feature-by-feature self-assessment, validation results, and remaining submission details.
- **Options considered:** Keep checks limited to pushes or also run them against the PR merge revision; create a ready PR immediately or retain draft status until the screenshot and deadline are supplied.
- **Decision & justification:** The student confirmed both publication workflows were green and the deployed application worked, then requested the README deployment link and preparation of a PR with self-assessment and check results.
- **Concepts explained:** PR CI checks the proposed merge revision. The course Pages publisher accepts successful push CI only, so PR checks do not publish the merge revision. A self-assessment is provisional until reviewed.
- **Browser check:** Confirmed the published application loads at `https://molniagrom.github.io/rs_school_a_g/functional-components/` with the current interface. The student's full functional deployment check is recorded above as their confirmation.
- **Validation:** All 57 tests in 11 files passed; statements 99.06%, branches 95.55%, functions 100%, lines 99.47%. Lint, formatting, harness verification, production build, and diff checks passed before PR preparation.
- **TODO:** Attach the final application screenshot, supply the course deadline, confirm PR checks, mark the PR ready, and submit its URL in RS App without merging it.
