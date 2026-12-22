# Verified Vercel setup

Followed the requested [Vercel onboarding playbook](https://vercel.com/get-started.md?user=molniagrom).
The user completed CLI device authorisation and the separate Codex MCP OAuth flow. No credentials or
OAuth codes are stored in this repository.

## CLI and guidance

- Existing Vercel CLI 54.14.0 is installed globally and authenticated as molniagrom.
- Account access to team alinas-projects-c57554e7 was verified through the CLI.
- Vercel plugin tools and guidance were already present in this Codex environment. No duplicate standalone pack was installed.
- Project settings and deployment operations use the authorised CLI because the separately configured app connector initially returned 403.

## Shared MCP configuration

- Added the user-wide server named vercel at exactly https://mcp.vercel.com using codex mcp add.
- Inspected the prior server configuration first, preserving unrelated servers.
- The user authorised only project android-biocomponents. Broad access to every current/future project was not selected.
- The OAuth command completed with Successfully logged in, and codex mcp list reports the enabled OAuth server.
- Configuration is user-wide and independent of this repository. Tokens are managed by Codex rather than project files.
- The newly added MCP server's tools have not been invoked inside this already-running chat. A successful CLI request is not treated as an authenticated MCP read. The current chat's existing app connector is a separate connection.

## Project and release

| Setting           | Verified value                                                |
| ----------------- | ------------------------------------------------------------- |
| Project           | android-biocomponents                                         |
| Team              | alinas-projects-c57554e7                                      |
| Public URL        | https://android-biocomponents.vercel.app/                     |
| Git source        | molniagrom/rs_school_a_g                                      |
| Production branch | state-management_molniagrom                                   |
| Framework         | Vite                                                          |
| Node              | 24.x, also pinned in package.json                             |
| Install           | pnpm install --frozen-lockfile                                |
| Build             | pnpm build                                                    |
| Output            | dist                                                          |
| Authentication    | Preview deployments protected, production publicly accessible |

The first detected defaults were Node26 and main. Updated both before the final production release. The
production branch was changed through the same branch endpoint used by Vercel's official Terraform provider.
The final Node24 deployment was built with --prod --skip-domain, passed all 24 remote E2E scenarios,
and was then promoted to the project's stable public URL.

No private project setting, paid add-on or unrelated project was changed. No new API key was created.

Final verification confirmed that production was deployed automatically from Git commit 75a5e20 and
passed all 24 hosted browser scenarios on the stable public URL. A separate failed preview came from
pages-builds, a GitHub Pages artifact branch without package.json. The project-level Ignored Build Step
now builds state-management_molniagrom or manual releases, while skipping other Git branches.
Existing failed history was preserved. Exit-code semantics follow
[Vercel project settings](https://vercel.com/docs/project-configuration/project-settings#ignored-build-step).

## Repeatable verification

Run pnpm e2e:deployed against the stable URL. Set PLAYWRIGHT_BASE_URL to another HTTPS deployment to
check a staged build instead. This uses the same Page Objects and scenarios as local production-preview
tests, with no local web server. Deployment-test output is ignored by Git.

Anonymous requests confirm HTTP 200 for the home page, direct product/cart/favourites routes, products.json
and the original hero.svg. Current catalogue JPEGs and JSON retain their own content types through SPA rewrites.

## Mentor preparation

The application and delivery configuration are complete. The preparation guide is in MENTOR-REVIEW.md.
An actual student-led rehearsal and the mentor's assessment are separate human activities and have not
been claimed as completed by these automated deployment checks.
