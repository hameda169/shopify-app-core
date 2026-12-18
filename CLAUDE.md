# shopify-app-core

Shared core packages for our Shopify apps, published to GitHub Packages as `@hameda169/shopify-core-*`. Apps such as `sticky-add-to-cart` (cloned next to this repo) consume them. `README.md` has the per-package contents and usage examples.

Workflow rules (git branches, yarn in app repos, `.npmrc` auth) are in the parent folder's `CLAUDE.md`.

## Layout

npm workspaces monorepo (`packages/*`). This repo uses **npm** and `package-lock.json`; the app repos use yarn.

| Package | Layer |
|---|---|
| `packages/backend` | Koa + TypeORM server: app factory, Shopify client, auth and webhook middleware, base entities and routes |
| `packages/frontend` | React + Polaris admin: api clients, react-query hooks, layout and components |
| `packages/sdk` | Framework-free storefront utilities |
| `packages/shared` | Types used across layers |
| `packages/app-cli` | `shopify-core-app build\|deploy` binary and templates for an app's `shopify-app/` folder |

## Commands

```bash
npm run build     # builds shared first, then the rest
npm run check     # type-check all packages
npm run clean
```

There are no tests. Verify with `npm run check` and `npm run build`.

## Rules

- Shared code lives in `@hameda169/shopify-core-{backend,frontend,sdk,shared}`.
- `@hameda169/shopify-core-app-cli` is the tooling package for the app's `shopify-app/`
  folder: it provides the `shopify-core-app build|deploy` binary and the base
  theme-extension / `shopify.app.toml` templates, replacing each app's local
  `scripts/build-dist.ts`. It ships `templates/` alongside `dist/`, so bump and
  rebuild it when a template changes, not just when `src/` changes.
- `app-cli` requires **Shopify CLI 4+**: CLI 4 removed `--force`, so deploy passes
  `--allow-updates` (and `--allow-deletes` only on explicit opt-in — never default
  it on in CI, it deletes live extensions). CI authenticates with
  `SHOPIFY_APP_AUTOMATION_TOKEN`, not the deprecated `SHOPIFY_CLI_PARTNERS_TOKEN`.
- Migrations always live in the app, never in core. Framework deps are peerDependencies in core.
- Publishing: bump version, `npm run build`, `npm publish -w <pkg>` (publishConfig points at npm.pkg.github.com).
- A change here reaches an app only after publishing and bumping the dependency in that app.
