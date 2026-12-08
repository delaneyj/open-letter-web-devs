import type { Context } from "hono";
import type { PageModule } from "@/app/page-module";
import { getProductsBySubcategory, getSubcategory, type ProductInfo, type SubcategoryInfo } from "@/data/catalog";
import type { AppVariables } from "@/lib/auth";
import { NotFoundPage, notFoundMeta } from "@/pages/not-found/page";
import { SubcategoryPage } from "./page";

type SubcategoryData = { found: false } | { found: true; subcategory: SubcategoryInfo; products: ProductInfo[] };
export type SubcategoryPageData = Extract<SubcategoryData, { found: true }>;

const NOT_FOUND = { message: "Subcategory not found", description: "The subcategory you requested could not be found on StarMaster." };

export function subcategoryHttpStatus(data: SubcategoryData): 200 | 404 {
  return data.found ? 200 : 404;
}

export const subcategoryModule: PageModule<SubcategoryData> = {
  loader: (c: Context<{ Variables: AppVariables }>) => {
    const subcategory = getSubcategory(c.req.param("category") ?? "", c.req.param("subcategory") ?? "");
    return subcategory ? { found: true, subcategory, products: getProductsBySubcategory(subcategory) } : { found: false };
  },
  meta: (data) =>
    data.found
      ? {
          title: `${data.subcategory.name} | StarMaster`,
          description: `Explore ${data.products.length.toLocaleString("en-US")} ${data.subcategory.name} products.`,
          activeCollectionSlug: data.subcategory.collectionSlug,
          activeCollectionAriaCurrent: "location",
        }
      : notFoundMeta(NOT_FOUND.description),
  Page: (data) => (data.found ? SubcategoryPage(data) : NotFoundPage(NOT_FOUND)),
};
