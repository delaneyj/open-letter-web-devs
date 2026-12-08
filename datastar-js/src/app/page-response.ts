import type { Context } from "hono";
import { layout } from "@/components/layout/document";
import { getCollections } from "@/data/catalog";
import { findUserByTabId, getCartCount } from "@/db/queries";
import { type AppVariables, isRegisteredUser } from "@/lib/auth";
import { themeFromRequest } from "@/lib/theme";
import { pageCacheEnabled, serveCachedPage } from "./page-cache";
import type { PageModule } from "./page-module";

/** The cart's owner: the signed-in user, else the guest behind this tab's cookie. */
export function cartOwnerFromContext(c: Context<{ Variables: AppVariables }>) {
  const user = c.get("user");
  const tabId = c.get("tabId");
  return isRegisteredUser(user) ? user : tabId ? findUserByTabId(tabId) : null;
}

/** Renders a page for this visitor: their account, cart count and theme in the shell. */
export function renderPage<TData>(
  c: Context<{ Variables: AppVariables }>,
  module: PageModule<TData>,
  statusOrFn: 200 | 404 | ((data: TData) => 200 | 404) = 200,
) {
  const data = module.loader(c);
  const user = c.get("user");
  const cartOwner = cartOwnerFromContext(c);
  return c.html(
    layout({
      user: isRegisteredUser(user) ? user : null,
      nonce: c.get("secureHeadersNonce") ?? "",
      cartCount: cartOwner ? getCartCount(cartOwner.id) : 0,
      collections: getCollections(),
      theme: themeFromRequest(c),
      ...module.meta(data),
      canonicalPath: c.req.path,
      body: module.Page(data),
    }),
    typeof statusOrFn === "function" ? statusOrFn(data) : statusOrFn,
  );
}

/**
 * Shared-shell variant of renderPage: rendered as an anonymous visitor with an empty cart and cached
 * per theme and path (see page-cache.ts).
 */
export async function renderCachedPage<TData>(
  c: Context<{ Variables: AppVariables }>,
  module: PageModule<TData>,
  statusOrFn: 200 | 404 | ((data: TData) => 200 | 404) = 200,
): Promise<Response> {
  // Signed-in visitors get their own header (avatar, account menu) rendered in, like the Remix demo;
  // so do guests with items in their cart, whose header badge shows the count. No tab cookie = no
  // cart, no lookup.
  const tabId = c.get("tabId");
  const guest = tabId ? findUserByTabId(tabId) : null;
  if (
    !pageCacheEnabled ||
    isRegisteredUser(c.get("user")) ||
    (guest && getCartCount(guest.id) > 0)
  ) {
    return renderPage(c, module, statusOrFn);
  }
  // One shared shell per path and theme (system | light | dark): the theme is server-rendered.
  const theme = themeFromRequest(c);
  return serveCachedPage(c, `${theme}|${c.req.path}`, async (nonce) => {
    const realUser = c.get("user");
    c.set("user", null); // loaders must not see the visitor
    try {
      const data = module.loader(c);
      return {
        html: layout({
          user: null,
          nonce,
          cartCount: 0,
          collections: getCollections(),
          theme,
          ...module.meta(data),
          canonicalPath: c.req.path,
          body: module.Page(data),
        }),
        status: typeof statusOrFn === "function" ? statusOrFn(data) : statusOrFn,
      };
    } finally {
      c.set("user", realUser);
    }
  });
}
