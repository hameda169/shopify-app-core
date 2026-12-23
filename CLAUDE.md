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
  `scripts/build-dist.ts`. `build` uses the app's own `extensions/` and
  `shopify.app.template.toml` when present, else the packaged ones (whole folder,
  never merged per file). It ships `templates/` alongside `dist/`, so bump and
  rebuild it when a template changes, not just when `src/` changes.
- `build` renames the block file `main-sdk.liquid` to `$SHOPIFY_EXTENSION_NAME.liquid`.
  The backend's `/check-app-embed` looks for `/blocks/$SHOPIFY_APP_EMBED_BLOCK_NAME/`,
  so the app must set both variables to the same value.
- `app-cli` requires **Shopify CLI 4+**: CLI 4 removed `--force`, so deploy passes
  `--allow-updates` (and `--allow-deletes` only on explicit opt-in — never default
  it on in CI, it deletes live extensions). CI authenticates with
  `SHOPIFY_APP_AUTOMATION_TOKEN`, not the deprecated `SHOPIFY_CLI_PARTNERS_TOKEN`.
- Migrations always live in the app, never in core. Framework deps are peerDependencies in core.
- An app's entry points are one call each: `startShopifyApp` (backend), `renderShopifyApp`
  (frontend), `mountWidget` (sdk). Anything every app would repeat goes behind those, not into the app.
- `createSettingsRoutes` / `createPublicConfigRoutes` treat every column of the app's settings
  entity as a setting, except the primary key, `shopId` and the create/update dates. A column
  added to that entity is therefore public through `/public/config`.
- Webhooks: `createWebhookRouter` handles `app/uninstalled` (marks the shop uninstalled,
  deletes its sessions), `app/scopes_update` (logs only) and `app/compliance`.
- `shop/redact` soft-deletes the shop and never erases data; this is deliberate. It sets
  `Shop.deletedAt` (a TypeORM `@DeleteDateColumn`), unless the shop is installed again.
  TypeORM then leaves that shop out of normal finds, so app routes treat it as unknown.
  `saveShop` finds it `withDeleted` and clears `deletedAt` on reinstall. Any other code
  that creates or looks up shops by domain must do the same, or a reinstall hits the
  unique `shopifyDomain`. `customers/*` are only acknowledged: core stores no customer data.
- A core entity change needs a migration in every app, generated there with
  `migration:generate` after the app bumps core, in the same change. Without it every
  query on that entity fails (e.g. `shop."deletedAt"` since backend 0.1.2).
- Publishing: bump version, `npm run build`, `npm publish -w <pkg>` (publishConfig points at npm.pkg.github.com).
- A change here reaches an app only after publishing and bumping the dependency in that app.
