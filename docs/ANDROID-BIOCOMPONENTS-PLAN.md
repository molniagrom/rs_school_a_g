# Android Biocomponents implementation plan

Build a responsive storefront for fictional android biocomponents inspired by the world of Detroit.
Customers browse products, view details, manage a cart and favourites, and switch between light and dark themes.
This brief records the student's answers. Open questions remain explicit until answered.

See [TASK.md](TASK.md) for grading, [DESIGN.md](DESIGN.md) for visual direction,
[CHANGELOG.md](../CHANGELOG.md) for decisions, and [the initial checklist](PLAN.md) for submission details.
All new project documentation is written in English, as requested. Earlier session notes retain their original language.

## Agreed scope

| Area              | Decision                                                                            |
| ----------------- | ----------------------------------------------------------------------------------- |
| State             | Zustand, with independent product and cart stores                                   |
| Architecture      | Modular architecture                                                                |
| Routing           | React Router                                                                        |
| Styling           | CSS Modules and shared theme tokens                                                 |
| Data              | Local products.json, no application backend                                         |
| Identity          | Android Biocomponents, fictional android replacement components                     |
| Screens           | Catalogue, product details, cart, About, favourites, 404                            |
| Cart access       | Dedicated page and right-hand drawer, with a global summary                         |
| Product cards     | Image, name, price, category, rating, short description, add control, cart quantity |
| Catalogue scope   | Required catalogue behaviour only, without search, filters, sorting or pagination   |
| Responsive layout | Desktop, tablet and mobile                                                          |
| Feedback          | Skeleton cards during loading, error message and Retry on failure                   |
| Deployment        | Vercel                                                                              |
| Preparation       | Theory alongside development, followed by a mock mentor interview                   |

Provide an EN/RU switch for the interface and product descriptions, with English on the first visit.
Each product has independently specified USD and EUR prices, with USD selected on the first visit.
Persist favourites, language and currency across reloads.
Favourites are explicitly selected. Mentions of checkout, filters, coupons, taxes, server synchronisation and order splitting
inside explanatory examples do not independently establish those features as scope.

## State and data contracts

**Independent product and cart stores.** Products contain catalogue data and loading status. The cart contains
a dictionary keyed by product ID, with only product ID and quantity per entry. The student's reason is that
these domains have different responsibilities and the cart is shared across screens.

**Derived values through selectors.** Calculate the total unit count and monetary total from source data.
Use individual selectors and memoised or shallow-compared results where appropriate. Keep monetary amounts
in integer minor units, with separate USD and EUR prices per product. Switching currency selects that price
without converting it through an exchange rate.

**Cross-store dependency.** Product names, prices and stock must be read from the product store to display a
restored cart. Preserve cart IDs while the catalogue is loading or unavailable. Show loading placeholders
until product details resolve, or an error with Retry if loading fails. Do not display an unresolved total as a valid zero.

**Selective subscriptions.** A quantity change must update its controls and the cart summary without needlessly
updating unrelated cards. Confirm this in React DevTools Profiler. Independent stores alone do not prove this.

**Immutable updates.** All changes go through store actions. Dictionary lookup simplifies locating a position,
while constructing an immutable replacement dictionary can still require copying its entries.

## Cart behaviour

- Adding a new product creates one position. Repeated additions increase its quantity.
- On the card, Add to Cart becomes a control with minus, quantity and plus in the same footprint.
- Decreasing quantity from 1 to 0 removes the position. A separate remove action is also available. This supersedes the earlier disable-at-1 choice under the latest implementation request.
- Limit quantity to the stock supplied by the catalogue. Enforce the limit in actions as well as buttons.
- The header badge shows total units, so three units of one product and two of another display 5.
- Clear Cart requires confirmation. Cancelling preserves the cart. Confirming clears live and persisted contents.
- The empty state includes an illustration, explanatory text and a link to the catalogue.
- Drawer and cart page read the same state and show consistent amounts throughout navigation.

## Persistence and recovery

Use Zustand persist with a custom storage adapter, Zod validation and a versioned envelope. Keep browser
storage details behind the adapter. The student confirmed this connection after discussing middleware and
manual subscription options. No adapter module has been implemented yet.

Recover individually valid entries when possible and report partial recovery to the user. Invalid JSON or
an unsupported version must not crash the app. The user selected recovery with notification, while exact
notification behaviour for complete failure remains open. Test storage access failures as well as parsing.

Catalogue reconciliation follows successful catalogue loading. Reduce quantities that exceed stock to the available
amount, remove unknown or out-of-stock products, and notify the user about those adjustments. A failed request
does not establish that a product is missing. Do not overwrite saved contents with an empty initial state before
hydration has completed.

## Theme

Use separate Contexts for theme state and stable actions. Apply CSS custom properties through data-theme on HTML,
with the theme attribute updated inside useEffect. The two explicit modes are light and dark. The initial theme
comes from prefers-color-scheme when there is no saved choice. Save explicit choices to localStorage.

The student's rationale is that theme changes are infrequent and broadly relevant, while cart updates require
subscriptions to specific values. An actions-only Context avoids updates caused by changing the other Context's
value. Parent renders, props or other subscriptions can still cause a component to render.

A persistent third system mode was not selected. Read the operating system preference only at application startup
when no saved explicit preference exists. Do not follow operating system changes while the application is open.

## Cart completion control

The student excluded payment integration and a separate checkout page, and approved the proposed
Review selection button opening an in-place dialog with the selected components, quantities and total.
Clearly label the storefront as a demo with ordering unavailable. Close or Continue browsing dismisses
the dialog without clearing the cart or claiming an order was submitted.

## Implemented module boundaries

The latest implementation request explicitly supersedes the earlier FSD selection.

```text
src/
  app/                    runtime composition, routes, page layout and header
  modules/
    catalog/              product schema, request lifecycle, cards and details
    cart/                 store factory, recovery, quantities, summaries and dialogs
    preferences/          saved language, currency and favourite IDs
    theme/                separate state/actions Contexts
  shared/                 native dialog, icons, formatting and safe storage adapter
  test/                   reusable fixtures for isolated unit tests
```

Runtime composition injects a product lookup into createCartStore. Catalogue loading and cart state remain
independent. Components subscribe through selectors. Every unit test receives new store instances.
The normal request path serves the real local products.json over HTTP. No external API or backend is used.

## Verification strategy

Vitest and RTL tests live next to the tested code. Use vi.mock and vi.fn for request boundaries and a fresh
store for each test. Cover actions, selectors, stock enforcement, monetary totals, components, theme and recovery.

Playwright uses Page Objects with small helpers or fixtures for initial cart and theme state. Specs live in e2e
and run headlessly against build plus preview. With the selected local JSON source, the normal integration path
requests that real file from the app server. Use page.route for failed, delayed, empty and malformed responses.
Prepare corrupted localStorage separately through browser initialisation. A malformed response and corrupted
browser storage are different failure cases.

Required journeys cover adding items, changing quantity, navigation persistence and theme switching. The selected
additional journeys cover reload recovery, damaged localStorage, removing a product, loading failure and empty cart.
Also check stock boundaries, clear confirmation, Retry and the drawer/page agreement.

The student's numeric coverage targets take precedence over the copied menu options in the answer.

| Metric     | Enforced course minimum | Working target |
| ---------- | ----------------------: | -------------: |
| Statements |                     80% |            85% |
| Branches   |                     50% |            70% |
| Functions  |                     50% |            75% |
| Lines      |                     50% |            80% |

## Implementation sequence

### 1. Confirm contracts and establish a baseline

- [x] Resolve the open questions below and record the answers in the decision log.
- [x] Verify Node 24, pnpm, dependencies, current tests, quality tools and build.
- [x] Document product fields, stock, price units and recovery states.
- [x] Review the module boundaries and trace adding one item through the component tree.

Completion evidence is a baseline report and data contracts that cover two currencies and restored IDs.

### 2. Build the application shell and visual foundation

- [x] Set up the selected modular structure, React Router, header and required routes.
- [x] Add CSS Modules, both palettes, typography and responsive layout.
- [x] Add theme state/actions Contexts, initial preference and saved choice.
- [x] Include keyboard operation and visible focus for interactive elements.

Completion evidence is navigation across all screens in both themes and at mobile, tablet and desktop widths.

### 3. Build the product catalogue and detail screen

- [x] Prepare fictional product content, stock, imagery and prices using the agreed contracts.
- [x] Load products.json and validate it, then implement loading, error, Retry, empty and success states.
- [x] Display all selected card fields and product detail content.
- [x] Verify loading and errors with controlled responses.

Completion evidence is a catalogue and directly accessible details page with reliable loading feedback.

### 4. Build cart actions, summary, drawer and page

- [x] Add immutable actions and selectors for add, remove, quantity, count and totals.
- [x] Connect card quantity controls and enforce stock limits.
- [x] Implement the drawer, dedicated page, clear confirmation and empty state.
- [x] Verify exact totals, navigation persistence and subscriptions through Profiler.

Completion evidence includes adding a 10.25 item twice and a 3.40 item once, giving 3 units and 23.90
in the relevant currency. Removing or changing quantities updates every cart view consistently.

### 5. Add persistence, reconciliation and selected preferences

- [x] Connect the storage adapter and chosen store integration, including version handling.
- [x] Restore valid entries, reconcile stock after loading and notify about lost entries.
- [x] Add favourites and the confirmed language/currency controls.
- [x] Verify reload, unavailable storage, damaged records and a failed catalogue request.

Completion evidence is recovery without premature data loss and consistent favourites/preferences according to the answers below.

### 6. Complete automated and manual verification

- [x] Expand meaningful Vitest/RTL coverage alongside each feature.
- [x] Implement all selected E2E scenarios with independent initial state.
- [x] Run verify:harness, lint, format, test, coverage, build and e2e through pnpm.
- [x] Review keyboard use, drawer focus, reduced motion, both languages, currencies and themes.

Completion evidence is green checks, coverage above the enforced floors, and recorded Profiler observations.

### 7. Prepare deployment and submission

- [x] Update English README with setup, scope, decisions, verification and the live URL.
- [x] Deploy to Vercel and verify direct route visits and reloads using all 24 E2E scenarios against the remote production build.
- [x] Create draft PR #3 from state-management_molniagrom into state-management, complete provisional self-assessment and confirm green check/e2e jobs. Final submission remains dependent on deployment.
- [x] Publish with the user's authorised account at https://android-biocomponents.vercel.app/. Leave the PR open.

Completion evidence is a working deployed URL and correctly targeted PR with green check and e2e jobs.

### 8. Prepare the mentor review

- [ ] Explain library choice, state boundaries, selectors, money, hydration and Context in the student's own words.
- [ ] Demonstrate edge cases and selective subscriptions.
- [ ] Practise one fresh live change and run a mock interview.
- [x] Reconcile the decision log with the final implementation and document AI assistance accurately.

Completion evidence is the student's ability to explain and extend the code independently.

## Implementation decisions and remaining external work

Six fictional products have English/Russian content, independent USD/EUR integer prices, ratings and stock.
Original SVG illustrations are generated by scripts/generate-catalogue.mjs. Oswald, Manrope and JetBrains Mono
are self-hosted through Fontsource. These are implementation choices made under the instruction to resolve
minor details autonomously. The artwork uses vector rendering instead of photographic assets.

Unreadable saved cart data produces an explanatory notice and an empty usable cart. Storage access or quota
failure has a separate notice that changes may not survive reload. Light-theme small accent text uses #745625
to pass contrast checks while surfaces and primary accent retain the supplied palette.

Application implementation and local verification are tracked in [the review report](REVIEW.md). Vercel access,
remote CI/PR state, and an actual student mentor rehearsal require separate evidence and are never inferred
from local tests. The original checkboxes above are updated only for completed work.
