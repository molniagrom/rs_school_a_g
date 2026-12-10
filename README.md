# Weather Dashboard

A weather dashboard built for RS School React Task 1 — Functional Components, State & Testing.
Search for a city, choose a matching location, check its current weather, and keep saved cities
available across page reloads.

**Live demo:** [Weather Dashboard](https://molniagrom.github.io/rs_school_a_g/functional-components/)

## Features

- Search for cities using Open-Meteo and choose from up to 100 matches with region and country.
- Select metric (°C) or imperial (°F) units for each search. Editing the form does not change an already submitted request.
- View current temperature and weather conditions, with loading indicators, readable errors, and retry controls.
- Save locations, refresh each city independently, or remove it. Saving the same city again updates its existing card, including weather and units.
- Restore saved cities and cached weather from localStorage. Storage failures display a message while the in-memory list remains usable.
- Recover search and saved-location sections independently through Error Boundaries. Each section includes a test-error button and a **Try again** action.
- Cancel obsolete requests when a search changes, a saved card is removed or replaced, or its section unmounts.

The app uses the public Open-Meteo Geocoding and Forecast APIs. No API key, registration, backend,
or environment variables are required. Weather requests need an internet connection.

## Run locally

Requirements: **Node.js 24** (see `.nvmrc`) and **pnpm 12.4.1** (see `package.json`).

```sh
git clone https://github.com/molniagrom/rs_school_a_g.git
cd rs_school_a_g
git switch functional-components_molniagrom
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed by Vite in the terminal.

To build and inspect the production bundle locally:

```sh
pnpm build
pnpm preview
```

The build output is written to `dist/`. `pnpm preview` serves that output locally; publishing the
app to a hosting provider is a separate step.

## Stack and structure

React, TypeScript, Vite, CSS Modules, Vitest, React Testing Library, Oxlint, Oxfmt, and Husky.
The application uses a modular structure:

```text
src/
  app/                       Dashboard composition, section boundaries, and app-level tests
  modules/
    weather-search/          City search, weather API, request lifecycle, and result UI
    saved-locations/         Saved-city reducer, storage validation, per-card refresh, and list UI
  shared/
    lib/                     useLocalStorage and temperature helpers
    ui/error-boundary/       Reusable class Error Boundary and recovery UI
```

The search form owns its draft with `useState`. Submitted searches and per-city refreshes run
through `useEffect` with cancellation and stale-response guards. A pure `useReducer` manages saved
locations and their request states. The reusable `useLocalStorage` hook handles persistence;
cached temperatures are stored in Celsius and converted to each card's selected display units.

## Tests and checks

| Command               | Purpose                                                          |
| --------------------- | ---------------------------------------------------------------- |
| `pnpm test`           | Run all tests once                                               |
| `pnpm test:watch`     | Run tests in watch mode                                          |
| `pnpm coverage`       | Run tests with coverage checks and an HTML report in `coverage/` |
| `pnpm lint`           | Check code with Oxlint                                           |
| `pnpm format`         | Check formatting with Oxfmt                                      |
| `pnpm format:fix`     | Apply formatting                                                 |
| `pnpm build`          | Type-check and build for production                              |
| `pnpm verify:harness` | Check course instruction files and source markers                |

Tests cover form behavior, API validation, request cancellation, reducer transitions, persistence,
storage failures, independent section recovery, and complete dashboard flows. Network calls are
mocked; a default fetch guard fails tests that attempt an unmocked request.

As of the verification on **2026-12-10**, all **57 tests in 11 files** passed:

| Coverage metric | Result |
| --------------- | ------ |
| Statements      | 99.06% |
| Branches        | 95.55% |
| Functions       | 100%   |
| Lines           | 99.47% |

Configured coverage minimums are 80% for statements and lines, and 50% for branches and functions.
See [the verification report](./docs/VERIFICATION.md) for scope, live-browser checks, and limitations.

Husky runs harness, lint, and formatting checks before commits, and harness checks and tests before
pushes. GitHub Actions runs harness, lint, formatting, coverage, and build checks on pushes and pull
requests targeting `functional-components`. After successful push CI, the course Pages workflow
publishes this module under `/rs_school_a_g/functional-components/`.

## Course documentation and submission

- [Task requirements and scoring](./docs/TASK.md)
- [Decision log](./CHANGELOG.md)
- [Verification and review report](./docs/VERIFICATION.md)
- [C4 architecture and runtime flows — English](./docs/diagrams/en/ARCHITECTURE.md)
- [C4 architecture and runtime flows — Russian](./docs/diagrams/ru/ARCHITECTURE.md)
- [All architecture diagrams](./docs/diagrams/README.md)
- [Theory and reference index](./docs/README.md)
- [Hooks reading](./docs/hooks.md)

The repository retains the course's AI coaching instructions in `AGENTS.md`, `CLAUDE.md`, and their
mirrors. The student owns the submitted code and must be able to explain its behavior and design decisions.

The working branch is `functional-components_molniagrom`. Submit a pull request into
**`functional-components`**, with the deployed application URL in its description.
