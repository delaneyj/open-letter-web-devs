import type { PageModule } from "@/app/page-module";
import { ArchitecturePage } from "./page";

export const architectureModule: PageModule<Record<string, never>> = {
  loader: () => ({}),
  meta: () => ({
    title: "Architecture | StarMaster",
    withSidebar: false,
    includeDeferredStyles: true,
  }),
  Page: () => ArchitecturePage(),
};
