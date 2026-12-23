import { getShopByDomain } from "../services/shopService.js";

import type { Shop } from "../entities/index.js";
import type { Context } from "koa";

/** The shop with this domain, or null after answering 404. */
export async function findShopOr404(ctx: Context, shopifyDomain: string): Promise<Shop | null> {
  // Checked first: TypeORM drops an undefined where-value and would return any shop.
  const shop = shopifyDomain ? await getShopByDomain(shopifyDomain) : null;
  if (shop == null) {
    ctx.status = 404;
    ctx.body = { error: "Shop not found" };
  }
  return shop;
}
