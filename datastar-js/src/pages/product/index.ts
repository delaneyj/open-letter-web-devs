import type { Context } from "hono";
import type { PageModule } from "@/app/page-module";
import { getProduct, type ProductInfo } from "@/data/catalog";
import { isProductOnWishlist } from "@/db/queries";
import { type AppVariables, isRegisteredUser } from "@/lib/auth";
import { NotFoundPage, notFoundMeta } from "@/pages/not-found/page";
import { HeroPreload, ProductPage } from "./page";

type ProductData =
  | { found: false }
  | { found: true; product: ProductInfo; related: ProductInfo[]; isLoggedIn: boolean; isSaved: boolean };
export type ProductPageData = Extract<ProductData, { found: true }>;

const NOT_FOUND = { message: "Product not found", description: "The product you requested could not be found on StarMaster." };

export function productHttpStatus(data: ProductData): 200 | 404 {
  return data.found ? 200 : 404;
}

export const productModule: PageModule<ProductData> = {
  loader: (c: Context<{ Variables: AppVariables }>) => {
    const found = getProduct(c.req.param("category") ?? "", c.req.param("subcategory") ?? "", c.req.param("product") ?? "");
    if (!found) return { found: false };
    const user = c.get("user");
    const registered = isRegisteredUser(user) ? user : null;
    return {
      found: true,
      product: found.product,
      related: found.related,
      isLoggedIn: registered !== null,
      isSaved: registered ? isProductOnWishlist(registered.id, found.product.slug) : false,
    };
  },
  meta: (data) =>
    data.found
      ? {
          title: `${data.product.name} | StarMaster`,
          description: data.product.description,
          activeCollectionSlug: data.product.collectionSlug,
          activeCollectionAriaCurrent: "location",
          head: HeroPreload({ imageKey: data.product.imageKey }),
        }
      : notFoundMeta(NOT_FOUND.description),
  Page: (data) => (data.found ? ProductPage(data) : NotFoundPage(NOT_FOUND)),
};
