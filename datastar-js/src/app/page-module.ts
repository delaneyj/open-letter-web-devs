import type { Context } from "hono";
import type { SidebarActiveCollection } from "@/components/layout/document";
import type { AppVariables } from "@/lib/auth";

export type LayoutMeta = {
  title?: string;
  description?: string;
  withSidebar?: boolean;
  /** Extra <head> markup (e.g. hero image preload). */
  head?: JSX.Element;
  /** Render-blocking /styles.css (non-catalog pages); catalog pages preload + swap after paint. */
  includeDeferredStyles?: boolean;
  activeCollectionSlug?: string;
  activeCollectionAriaCurrent?: SidebarActiveCollection["ariaCurrent"];
};

export type PageModule<TData> = {
  loader: (c: Context<{ Variables: AppVariables }>) => TData;
  meta: (data: TData) => LayoutMeta;
  Page: (data: TData) => JSX.Element;
};
