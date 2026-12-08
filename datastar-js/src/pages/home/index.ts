import type { PageModule } from "@/app/page-module";
import { getCatalogStats, getCollections } from "@/data/catalog";
import { isCatalogReady } from "@/db/client";
import { SeedingPage } from "@/pages/seeding/page";
import { HomePage } from "./page";

type HomeData =
  | { mode: "seeding" }
  | { mode: "home"; stats: ReturnType<typeof getCatalogStats>; collections: ReturnType<typeof getCollections> };

export type HomePageData = Extract<HomeData, { mode: "home" }>;

export const homeModule: PageModule<HomeData> = {
  loader: () => {
    if (!isCatalogReady()) return { mode: "seeding" };
    return { mode: "home", stats: getCatalogStats(), collections: getCollections() };
  },
  meta: (data) =>
    data.mode === "seeding"
      ? { title: "Initializing | StarMaster", withSidebar: false }
      : {
          title: "StarMaster",
          description: `Explore ${data.stats.totalProducts.toLocaleString("en-US")} products across ${data.stats.totalCollections} collections on StarMaster.`,
        },
  Page: (data) => (data.mode === "seeding" ? SeedingPage() : HomePage(data)),
};
