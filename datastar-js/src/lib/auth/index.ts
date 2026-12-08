import type { Context, Next } from "hono";
import { getCookie } from "hono/cookie";
import { isValidTabId, setTabCookie } from "./cart-principal";
import { getUserFromRequest } from "./session";

export {
  cartOwnerForRead,
  ensureTabId,
  findGuestForRequest,
  isValidTabId,
  startGuestCleanup,
} from "./cart-principal";

export {
  authenticateUser,
  hashPassword,
  isRegisteredUser,
  registerUser,
  validatePassword,
  validateUsername,
} from "./credentials";
export { createUserSession, destroySession, setSessionCookie } from "./session";
export type { AppVariables, AuthUser } from "./types";

export async function authMiddleware(c: Context, next: Next) {
  if (c.req.path.startsWith("/img/")) {
    c.set("user", null);
    c.set("tabId", "");
    await next();
    return;
  }

  const user = getUserFromRequest(c);
  c.set("user", user);

  // Guest carts are keyed by the tab_id cookie (set on the first page view, refreshed here).
  const cookie = getCookie(c, "tab_id");
  const tabId = isValidTabId(cookie) ? cookie : "";
  if (tabId) setTabCookie(c, tabId);
  c.set("tabId", tabId);

  await next();
}
