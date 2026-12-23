import Router from "@koa/router";

import { getDataSource } from "../db/registry.js";
import { findShopOr404 } from "../utils/findShop.js";

import type { ApiContext } from "../types.js";
import type { Context } from "koa";
import type { EntityTarget, ObjectLiteral } from "typeorm";

/**
 * An app's settings entity: one row per shop, keyed by a unique `shopId` column.
 * Every other column, except the primary key and the create/update dates, is a
 * setting, read and written by the routes below.
 */
export type SettingsEntity = EntityTarget<ObjectLiteral>;

function settingsRepo(entity: SettingsEntity) {
  const repo = getDataSource().getRepository(entity);
  const fields = repo.metadata.ownColumns
    .filter((c) => !c.isPrimary && !c.isCreateDate && !c.isUpdateDate && c.propertyName !== "shopId")
    .map((c) => c.propertyName);
  const pick = (row: ObjectLiteral) => Object.fromEntries(fields.map((f) => [f, row[f] as unknown]));
  return { repo, fields, pick };
}

/** GET/PUT /settings for the given settings entity. Mount after apiAuth. */
export function createSettingsRoutes(entity: SettingsEntity): Router {
  const router = new Router({ prefix: "/settings" });

  router.get("/", async (ctx: ApiContext) => {
    const shop = await findShopOr404(ctx, ctx.state.userShop);
    if (shop == null) return;
    const { repo, pick } = settingsRepo(entity);

    let settings = await repo.findOne({ where: { shopId: shop.id } });
    if (settings == null) {
      settings = repo.create({ shopId: shop.id });
      try {
        await repo.save(settings);
      } catch {
        console.error("Failed to save default settings for shop", shop.id);
      }
    }
    ctx.body = pick(settings);
  });

  router.put("/", async (ctx: ApiContext) => {
    const shop = await findShopOr404(ctx, ctx.state.userShop);
    if (shop == null) return;
    const { repo, fields, pick } = settingsRepo(entity);

    const body = (ctx.request.body ?? {}) as Record<string, unknown>;
    const settings = (await repo.findOne({ where: { shopId: shop.id } })) ?? repo.create({ shopId: shop.id });
    for (const f of fields) settings[f] = body[f] ?? settings[f];

    await repo.save(settings);
    ctx.body = pick(settings);
  });

  return router;
}

/** Unauthenticated GET /public/config?shop=<domain>: the shop's settings, for the storefront SDK. */
export function createPublicConfigRoutes(entity: SettingsEntity): Router {
  const router = new Router({ prefix: "/public" });

  router.get("/config", async (ctx: Context) => {
    const shopDomain = ctx.request.query.shop;
    if (typeof shopDomain !== "string" || shopDomain === "") {
      ctx.status = 400;
      ctx.body = { error: "Missing shop" };
      return;
    }

    const shop = await findShopOr404(ctx, shopDomain.replace(/^https?:\/\//, ""));
    if (shop == null) return;
    const { repo, pick } = settingsRepo(entity);

    const settings = await repo.findOne({ where: { shopId: shop.id } });
    if (settings == null) {
      ctx.status = 404;
      ctx.body = { error: "Settings not found" };
      return;
    }
    ctx.body = pick(settings);
  });

  return router;
}
