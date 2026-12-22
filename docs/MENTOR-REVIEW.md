# Mentor review preparation

Use the actual implementation while answering. The student must practise explaining and modifying it independently.
This guide is preparation material and does not claim a mentor session or live exercise has taken place.

## Demonstration sequence

1. Open the collection, add Optic module twice and inspect the 2-unit badge.
2. Navigate to About and the cart. Confirm the USD total is 1,790.00.
3. Change currency to EUR. Confirm 1,658.00, using the separate catalogue price.
4. Reload. Show that IDs, quantities and preferences survive.
5. Decrease twice, showing 1 to 0 removal and the empty state. Reload again.
6. Restore a damaged envelope through a browser test. Show that valid positions remain.
7. Fail the catalogue request, Retry, and explain why unresolved IDs stay in the cart.
8. Show stock enforcement in the UI and store tests. Confirm clear cancellation and confirmation.
9. Switch themes, navigate, and demonstrate the in-place Review selection dialog.
10. Run pnpm coverage and pnpm e2e. Inspect screenshots in artifacts and the Playwright report.

## Explain with the code open

| Topic                   | Evidence                             | Question to answer independently                                         |
| ----------------------- | ------------------------------------ | ------------------------------------------------------------------------ |
| Zustand choice          | modules/cart/store.ts, CHANGELOG.md  | Which trade-offs led to this choice and its Task 4 query pairing?        |
| Modular architecture    | app, modules, shared                 | Who owns each kind of state and where are stores composed?               |
| Cart shape              | recoverCart and itemSchema           | Why store IDs and quantities, and what happens before prices load?       |
| Selective subscriptions | Quantity.tsx, subscriptions.test.tsx | Why does changing one quantity leave the other card unchanged?           |
| Money                   | selectTotal, products.json           | Why do integer minor units and independent currency prices matter?       |
| Immutability            | cartCreator                          | Which references change after adding a product?                          |
| Hydration               | createCartStore, safeStorage         | Why must warnings wait until synchronous restoration finishes?           |
| Data validation         | catalogSchema, recoverCart           | What data is rejected and which valid cart entries survive?              |
| Theme                   | Theme.tsx                            | What does splitting Contexts achieve and what can still trigger renders? |
| Request lifecycle       | createCatalogStore                   | How do concurrent calls share one request, including Retry?              |
| Test isolation          | fixtures.ts, createCartStore         | How does each test start independently?                                  |
| Dialog accessibility    | shared/Dialog.tsx                    | Why use a native modal and close it during layout cleanup?               |

## Live exercise practice

Practise one change in a separate local branch, with a regression test. Examples include a per-product cart
badge, a configurable limit below stock, a system theme mode, or a new recovery test. Clear Cart is already
implemented, so a mentor may choose a different exercise.

## Mock interview

Explain the path of a click from a product control to the persisted record, then name every subscriber that
needs the update. Next, explain a reload while products.json returns 500. Finally, show how a test proves
that decreasing the final unit removes it from both the live and restored cart.

## Authorship

The student supplied product and architectural decisions. At the student's explicit implementation request,
AI authored application code, tests, artwork generation and documentation. Do not present this as
independently student-written implementation. Review the course's coaching expectations before submission.
