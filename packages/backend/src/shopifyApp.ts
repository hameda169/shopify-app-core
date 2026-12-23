import Router from "@koa/router";

import { createApp, startApp } from "./app.js";
import { apiAuth } from "./middleware/apiAuth.js";
import { createBillingRoutes } from "./routes/billing.js";
import { createCoreApiRoutes } from "./routes/coreApi.js";
import { createPublicConfigRoutes, createSettingsRoutes, type SettingsEntity } from "./routes/settings.js";
import { createUserSettingsRoutes } from "./routes/userSettings.js";
import { createWebhookRouter } from "./routes/webhooks.js";

import type { WebhookContext } from "./types.js";
import type { DataSource } from "typeorm";

export interface ShopifyAppOptions {
  dataSource: DataSource;
  /** Adds GET/PUT /api/settings and GET /public/config for this entity (see SettingsEntity). */
  settingsEntity?: SettingsEntity;
  /** App routers mounted under /api, behind apiAuth. */
  apiRouters?: Router[];
  /** App routers mounted as they are (e.g. one with the /public prefix). */
  routers?: Router[];
  /** App webhook handlers by name: `orders_paid` is served at /webhooks/app/orders_paid. */
  webhooks?: Record<string, (ctx: WebhookContext) => Promise<void> | void>;
  port?: number;
}

/**
 * The whole backend of a standard app: /install, /api (shop-info,
 * check-app-embed, user-settings, billing, settings), /webhooks (uninstall,
 * scopes update, compliance) and /public/config, plus what the app adds.
 */
export async function startShopifyApp(options: ShopifyAppOptions): Promise<void> {
  const { settingsEntity } = options;

  const api = new Router({ prefix: "/api" });
  api.use(apiAuth);
  const apiRouters = [createCoreApiRoutes(), createUserSettingsRoutes(), createBillingRoutes(), ...(options.apiRouters ?? [])];
  if (settingsEntity != null) apiRouters.push(createSettingsRoutes(settingsEntity));
  for (const r of apiRouters) api.use(r.routes());

  const webhooks = createWebhookRouter();
  for (const [name, handler] of Object.entries(options.webhooks ?? {})) webhooks.post(`/app/${name}`, handler);

  const routers = [api, webhooks, ...(options.routers ?? [])];
  if (settingsEntity != null) routers.push(createPublicConfigRoutes(settingsEntity));

  await startApp(createApp({ routers }), { dataSource: options.dataSource, port: options.port });
}
