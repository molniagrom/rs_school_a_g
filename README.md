# Android Biocomponents

[Open the live storefront](https://android-biocomponents.vercel.app/)

![Desktop storefront preview](docs/screenshots/desktop.png)

[Mobile preview](docs/screenshots/mobile.png)

A fictional android component atelier inspired by the industrial world of Detroit. Browse eight components,
save favourites, build a cart and review the selection in place. The storefront supports EN/RU, independent
USD/EUR prices and light/dark themes. It accepts no orders or payments.

## Run locally

Use Node.js 24 and pnpm 12.4.1, as recorded in .nvmrc and package.json.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

For a production preview, run pnpm build followed by pnpm preview. Vite prints the local URL.

## Verification

```sh
pnpm verify:harness
pnpm typecheck
pnpm lint
pnpm format
pnpm test
pnpm coverage
pnpm build
pnpm exec playwright install chromium
pnpm e2e
```

Playwright builds and starts a fresh production preview on port 4173, with two Chromium workers. It never
reuses an existing server. Unit tests are colocated and use fresh stores. Browser tests use Page Objects,
the real served catalogue, and request interception for failures. Screenshots are written to artifacts/.

Coverage includes all source TS/TSX files except the bootstrap entry, type declarations and test fixtures.
Enforced floors are 80% statements, 50% branches, 50% functions and the starter's stricter 80% lines.
Cart/storage working targets are 85/70/75/80. See [the review report](docs/REVIEW.md) for measured results.

## Architecture and state

This is a modular React/TypeScript application, with app composition, domain modules and shared utilities.
Zustand owns products, cart and preferences through independent store factories. The cart uses a dictionary
of productId/quantity entries. Names, stock and prices come from the validated catalogue. Integer cents and
selectors avoid duplicated totals and floating-point accumulation. Unrelated quantity readers have selective
subscriptions, verified with React Profiler in a regression test.

Theme belongs in Context because it changes infrequently and affects UI across the tree. The cart uses
Zustand because individual quantities, counts and totals need selective subscriptions. State/actions theme
Contexts are separate. Initial theme reads the system only at startup unless an explicit saved choice exists.
React applies data-theme to HTML in an effect. A native dialog is controlled through refs to preserve browser
modal semantics, keyboard containment and focus restoration.

Zustand persist connects the cart to a custom safe localStorage adapter. Zod validates version-1 envelopes and
each entry, retaining valid positions during partial recovery. Unsupported versions reset with a notice.
Hydration completes synchronously before recovery notices can trigger writes. Catalogue failure preserves
restored IDs and leaves totals unresolved. Successful loading reconciles missing products and reduced stock.
Access/quota failures keep the in-memory cart usable and display a persistence warning.

## Content and design

The real local catalogue is public/products.json, served through fetch. It contains EN/RU names, descriptions,
categories, independent USD/EUR prices in cents, stock and ratings. To regenerate the fictional catalogue and
original vector illustrations, run node scripts/generate-catalogue.mjs. Fonts are self-hosted Fontsource
packages for Oswald, Manrope and JetBrains Mono. There are no runtime image/font service dependencies.

See [the implementation plan](docs/ANDROID-BIOCOMPONENTS-PLAN.md), [visual direction](docs/DESIGN.md),
[review findings](docs/REVIEW.md), [mentor preparation](docs/MENTOR-REVIEW.md) and [decision log](CHANGELOG.md).

## Deployment and course submission

Vercel configuration uses pnpm build, the dist output and SPA deep-link rewrites while excluding data/assets.
The public storefront is https://android-biocomponents.vercel.app/. The Vercel project uses Node.js 24.x
and the production branch state-management_molniagrom. Pull request #3 targets state-management and remains open.
Run pnpm e2e:deployed to check the live site, or set PLAYWRIGHT_BASE_URL to an HTTPS deployment URL.
See [Vercel setup](docs/VERCEL-SETUP.md) for the verified account/project configuration.

The original course requirements and assistant instructions are preserved. The student supplied product and
architectural choices. At the student's explicit request, AI generated implementation code, tests, documentation
and vector artwork. This differs from the course's coaching-only workflow and must be disclosed at review.
An actual mentor rehearsal has not been performed by the student in this session.
