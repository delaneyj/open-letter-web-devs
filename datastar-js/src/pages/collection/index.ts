import type { Context } from "hono";
import type { PageModule } from "@/app/page-module";
import { type CollectionInfo, getCollection } from "@/data/catalog";
import type { AppVariables } from "@/lib/auth";
import { NotFoundPage, notFoundMeta } from "@/pages/not-found/page";
import { CollectionPage } from "./page";

type CollectionData = { found: false } | { found: true; collection: CollectionInfo };
export type CollectionPageData = Extract<CollectionData, { found: true }>;

const NOT_FOUND = { message: "Collection not found", description: "The collection you requested could not be found on StarMaster." };

export function collectionHttpStatus(data: CollectionData): 200 | 404 {
  return data.found ? 200 : 404;
}

export const collectionModule: PageModule<CollectionData> = {
  loader: (c: Context<{ Variables: AppVariables }>) => {
    const collection = getCollection(c.req.param("collection") ?? "");
    return collection ? { found: true, collection } : { found: false };
  },
  meta: (data) =>
    data.found
      ? {
          title: `${data.collection.name} | StarMaster`,
          description: `Browse ${data.collection.categories.length} categories in ${data.collection.name}.`,
          activeCollectionSlug: data.collection.slug,
          activeCollectionAriaCurrent: "page",
        }
      : notFoundMeta(NOT_FOUND.description),
  Page: (data) => (data.found ? CollectionPage(data) : NotFoundPage(NOT_FOUND)),
};
