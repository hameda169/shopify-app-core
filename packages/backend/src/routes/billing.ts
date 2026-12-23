import Router from "@koa/router";

import { getDataSource } from "../db/registry.js";
import { Shop, Subscription } from "../entities/index.js";
import { findShopOr404 } from "../utils/findShop.js";

import type { ApiContext } from "../types.js";
import type { PlanName } from "@hameda169/shopify-core-shared";

const PLANS: PlanName[] = ["Basic", "Pro", "Business"];

/** GET/PUT /billing. Mount after apiAuth. */
export function createBillingRoutes(): Router {
  const router = new Router({ prefix: "/billing" });

  router.get("/", async (ctx: ApiContext) => {
    const shop = await findShopOr404(ctx, ctx.state.userShop);
    if (shop == null) return;
    ctx.body = { currentPlan: shop.planName };
  });

  router.put("/", async (ctx: ApiContext) => {
    const shop = await findShopOr404(ctx, ctx.state.userShop);
    if (shop == null) return;

    const newPlan = (ctx.request.body as { plan?: PlanName }).plan;
    if (newPlan == null || !PLANS.includes(newPlan)) {
      ctx.status = 400;
      ctx.body = { error: "Invalid plan" };
      return;
    }

    // TODO: Integrate with Shopify Billing to create/activate subscriptions.
    // For now, we simulate immediate activation.
    if (shop.planName !== newPlan) {
      const subscriptionRepo = getDataSource().getRepository(Subscription);
      await subscriptionRepo.save(
        subscriptionRepo.create({ shopId: shop.id, planName: newPlan, status: "active", currentPeriodStart: new Date() })
      );

      shop.planName = newPlan;
      shop.subscriptionStatus = "active";
      await getDataSource().getRepository(Shop).save(shop);
    }

    ctx.body = { currentPlan: shop.planName };
  });

  return router;
}
