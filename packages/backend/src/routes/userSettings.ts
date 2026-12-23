import Router from "@koa/router";

import { getDataSource } from "../db/registry.js";
import { UserSettings } from "../entities/index.js";
import { findShopOr404 } from "../utils/findShop.js";

import type { ApiContext } from "../types.js";

function getResponse(userSettings: UserSettings, shopUrl: string) {
  return {
    shopUrl,
    emailAddress: userSettings.emailAddress,
    emailUpdates: userSettings.emailUpdates,
    weeklyReports: userSettings.weeklyReports,
  };
}

/** GET/PUT /user-settings. Mount after apiAuth. */
export function createUserSettingsRoutes(): Router {
  const router = new Router({ prefix: "/user-settings" });

  router.get("/", async (ctx: ApiContext) => {
    const shop = await findShopOr404(ctx, ctx.state.userShop);
    if (shop == null) return;
    const repo = getDataSource().getRepository(UserSettings);

    let userSettings = await repo.findOne({ where: { shopId: shop.id } });
    if (userSettings == null) {
      userSettings = repo.create({ shopId: shop.id });
      try {
        await repo.save(userSettings);
      } catch {
        console.error("Failed to save default user settings for shop", shop.id);
      }
    }
    ctx.body = getResponse(userSettings, shop.shopifyDomain);
  });

  router.put("/", async (ctx: ApiContext) => {
    const shop = await findShopOr404(ctx, ctx.state.userShop);
    if (shop == null) return;
    const repo = getDataSource().getRepository(UserSettings);

    const userSettings = await repo.findOne({ where: { shopId: shop.id } });
    if (userSettings == null) {
      ctx.status = 404;
      ctx.body = { error: "User settings not found" };
      return;
    }

    const body = ctx.request.body as { emailAddress?: string; emailUpdates?: boolean; weeklyReports?: boolean };
    userSettings.emailAddress = body.emailAddress ?? userSettings.emailAddress;
    userSettings.emailUpdates = body.emailUpdates ?? userSettings.emailUpdates;
    userSettings.weeklyReports = body.weeklyReports ?? userSettings.weeklyReports;

    await repo.save(userSettings);
    ctx.body = getResponse(userSettings, shop.shopifyDomain);
  });

  return router;
}
