# Implementation and adversarial review report

The local application implements the agreed Android Biocomponents storefront. This report distinguishes
verified local behaviour from account-dependent publication and student-led mentor preparation.

## Delivered behaviour

- Modular React/TypeScript application with catalogue, product details, cart, favourites, About and 404 routes.
- Six validated fictional products with EN/RU content, stock, ratings and independent integer-cent USD/EUR prices.
- Self-hosted typography, original component illustrations, responsive layouts and both supplied theme palettes.
- Zustand store factories, selective cart subscriptions, derived counts/totals and enforced stock limits.
- Add/increase/decrease/remove, 1 to 0 deletion, confirmed clearing, drawer/page agreement and an in-place selection review.
- Versioned Zustand persist with a safe custom adapter, Zod partial recovery and stock reconciliation.
- Restored cart preservation during catalogue failures, unresolved totals, Retry locking and request deduplication.
- Saved favourites, language, currency and explicit theme. The system theme is read only on startup.
- EN/RU copy, keyboard controls, native modal dialogs, focus restoration and reduced-motion styling.
- CI on push and pull_request, typechecking for application and E2E, and Vercel SPA configuration.

## Findings and corrections

| Severity | Finding                                                                                                                            | Correction and evidence                                                                                                                                                            |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Medium   | Reporting recovery during a storage read could persist the initial empty cart before hydration merged valid entries.               | Buffer initial reports until synchronous rehydration completes. store.test.ts verifies that every write during partial recovery retains the valid item.                            |
| Medium   | A synchronously throwing request implementation could leave the pending request assigned to a completed promise and prevent Retry. | Cross a microtask boundary before requesting, ensuring pending is assigned before settlement. model.test.ts verifies failure followed by successful Retry.                         |
| Medium   | A generic recovery notice misrepresented storage quota/access failures.                                                            | Distinguish unavailable storage from repaired data and report each cause once, avoiding recursive warning writes. Unit and browser tests verify the in-memory cart remains usable. |
| Medium   | Passive modal cleanup ran after removal, preventing the native dialog from restoring trigger focus.                                | Close through layout cleanup before DOM removal. The Escape browser test verifies focus returns to the cart trigger.                                                               |
| Medium   | Swapping Add to Cart for a different control lost keyboard focus and changed the control footprint.                                | Keep the keyed increase button mounted inside one Quantity component. A browser regression checks focus through add/remove and equal control heights.                              |
| Medium   | Small brass rating text on the light base measured 4.02:1 contrast.                                                                | Add --accent-text with #745625 in light mode. Axe scans now pass for both themes and populated cart dialogs.                                                                       |
| Medium   | Older plan text still required FSD and disabled decrement at 1.                                                                    | Reconcile the plan with the latest explicit requirements for modular architecture and 1 to 0 removal.                                                                              |
| Low      | A standalone card Profiler test omitted the router required by product links.                                                      | Wrap isolated cards in MemoryRouter and verify a different card does not commit after a cart quantity change.                                                                      |
| Low      | Browser tests could reuse an unrelated existing preview server.                                                                    | Always start a fresh production build/preview. Apply TypeScript checking to E2E and Page Objects as well.                                                                          |

No unresolved critical or medium findings remain within the reviewed local scope. This is a scoped code/test
review, not proof that every possible defect is absent.

## Reviewed failure boundaries

A further responsive review identified that the original fixed cart-row tracks could overflow a narrow
320px screen. Use 64px/minmax(0,1fr)/32px tracks, smaller gaps and shrinkable content on mobile. The added
Russian populated-cart test verifies the page, drawer and selection-review dialog at 320px, bringing the
browser suite to 24 passing tests.

Review covered malformed JSON, unsupported versions, invalid quantities and IDs, mismatched entry keys,
independent store instances, partial hydration, writes denied by storage, missing or zero-stock products,
exact money totals, repeated add, invalid action inputs, concurrent load/Retry, and route changes.

There are no application timers or manually retained store subscriptions. React/Zustand hooks own component
subscriptions. Request deduplication is scoped to a catalogue store, which lives for the application lifetime.
The normal browser path uses the actual served local catalogue. page.route intercepts only deliberate fault cases.
POM locators use accessible roles/names scoped to named product articles rather than CSS implementation classes.

## Verification evidence

| Check                   | Last completed result                                                                                  |
| ----------------------- | ------------------------------------------------------------------------------------------------------ |
| pnpm verify:harness     | Pass, original instruction files and sentinel blocks intact                                            |
| pnpm typecheck          | Pass for application and E2E/Page Objects                                                              |
| pnpm lint               | Pass with no warnings                                                                                  |
| pnpm coverage           | 43 tests pass across 7 files                                                                           |
| Statement coverage      | 98.40%                                                                                                 |
| Branch coverage         | 95.00%                                                                                                 |
| Function coverage       | 97.40%                                                                                                 |
| Line coverage           | 98.68%                                                                                                 |
| pnpm build              | Pass, production Vite output generated                                                                 |
| pnpm e2e                | 24 Chromium tests pass against build plus preview                                                      |
| Automated accessibility | No axe violations under the selected WCAG A/AA tags in either catalogue theme or populated cart dialog |
| Responsive checks       | No horizontal overflow at widths 320, 390, 820 and 1440, including Russian UI                          |
| Visual inspection       | Desktop and mobile dark screenshots inspected, both theme captures generated                           |

Source coverage explicitly includes all production TS/TSX except main bootstrap and type declarations,
excluding unit tests and fixtures. Existing coverage floors were preserved, including the starter's 80% line floor.
Automated accessibility checks and keyboard regression tests do not constitute a complete WCAG certification.

## Implementation assumptions

The concrete plan path is docs/ANDROID-BIOCOMPONENTS-PLAN.md. The latest explicit request supersedes its earlier
FSD and minimum-quantity rules. The real API for this static application is the same-origin products.json
request, consistent with the previously selected local data source. No external product service is introduced.
Original generated SVG illustrations are used in place of photographic product assets. The selected family
choices are Oswald, Manrope and JetBrains Mono. Version 1 has no historical format to migrate, so unknown
versions reset with notification. Review selection is an intentional agreed demo feature without payment.

## External completion evidence

Final hosted verification passed all 24 browser scenarios on the stable public URL for the automatic Git
deployment of commit 75a5e20. An unrelated pages-builds preview failed because that artifact branch has
no package.json. The project's Ignored Build Step now excludes other Git branches, preserving Task 3
builds and manual releases. Production was unaffected by the unrelated preview failure.

Draft PR [#3](https://github.com/molniagrom/rs_school_a_g/pull/3) targets state-management and has no merge conflicts.
GitHub Actions [run 51074532767](https://github.com/molniagrom/rs_school_a_g/actions/runs/51074532767)
passed check and e2e for implementation commit 5634967, including the final narrow-cart refinements.
The corresponding push workflow also passed. Node20 action deprecation annotations were addressed by
using official Node24 action releases, preserving all existing quality gates.

Vercel CLI authentication was completed by the user and verified as molniagrom. The project is published at
https://android-biocomponents.vercel.app/ using Node.js 24.x and production branch state-management_molniagrom.
All 24 browser scenarios passed against the remote Node24 production deployment before promotion.
Anonymous HTTPS requests verified direct routes, application/json for products.json, and SVG asset delivery.
The previously configured app connector remains separately scoped; publication used the authorised CLI.
The shared official Codex MCP endpoint was added globally and its OAuth flow completed successfully.
See VERCEL-SETUP.md for the setup and verification limits. The mentor preparation guide exists, while an
actual student rehearsal and live session cannot be inferred from automated checks.

AI authored implementation, tests, documentation and illustration generation at the student's request.
The decision log records the student's choices. This implementation authorship differs from the course's
coaching-only workflow and must be disclosed during review.
