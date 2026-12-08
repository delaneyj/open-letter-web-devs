import type { Context } from "hono";
import type { PageModule } from "@/app/page-module";
import { type CategorySummary, getCategory, getCategorySubcollections, type SubcollectionSection } from "@/data/catalog";
import type { AppVariables } from "@/lib/auth";
import { NotFoundPage, notFoundMeta } from "@/pages/not-found/page";
import { CategoryPage } from "./page";

type CategoryData = { found: false } | { found: true; category: CategorySummary; sections: SubcollectionSection[] };
export type CategoryPageData = Extract<CategoryData, { found: true }>;

const NOT_FOUND = { message: "Category not found", description: "The category you requested could not be found on StarMaster." };

export function categoryHttpStatus(data: CategoryData): 200 | 404 {
  return data.found ? 200 : 404;
}

export const categoryModule: PageModule<CategoryData> = {
  loader: (c: Context<{ Variables: AppVariables }>) => {
    const category = getCategory(c.req.param("category") ?? "");
    return category ? { found: true, category, sections: getCategorySubcollections(category) } : { found: false };
  },
  meta: (data) =>
    data.found
      ? {
          title: `${data.category.name} | StarMaster`,
          description: `Browse ${data.category.productCount.toLocaleString("en-US")} products in ${data.category.name}.`,
          activeCollectionSlug: data.category.collectionSlug,
          activeCollectionAriaCurrent: "location",
        }
      : notFoundMeta(NOT_FOUND.description),
  Page: (data) => (data.found ? CategoryPage(data) : NotFoundPage(NOT_FOUND)),
};
