import { randomBytes } from "node:crypto";
import type { Context } from "hono";
import { getCookie, setCookie } from "hono/cookie";
import { deleteStaleGuests, findUserByTabId, touchGuestUser } from "@/db/queries";
import { isRegisteredUser } from "./credentials";
import type { AppVariables, AuthUser } from "./types";

const TAB_COOKIE = "tab_id";
const SESSION_DAYS = 7;

export function isValidTabId(value: string | null | undefined): value is string {
  return typeof value === "string" && /^[a-f0-9]{32}$/.test(value);
}

export function setTabCookie(c: Context, tabId: string) {
  setCookie(c, TAB_COOKIE, tabId, {
    httpOnly: false,
    sameSite: "Lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
    secure: process.env.NODE_ENV === "production",
  });
}

export function ensureTabId(c: Context): string {
  const existing = getCookie(c, TAB_COOKIE);
  if (isValidTabId(existing)) {
    c.set("tabId", existing);
    return existing;
  }

  const tabId = randomBytes(16).toString("hex");
  setTabCookie(c, tabId);
  c.set("tabId", tabId);
  return tabId;
}

export function cartOwnerForRead(c: Context<{ Variables: AppVariables }>): AuthUser | null {
  const user = c.get("user");
  if (isRegisteredUser(user)) return user;
  const tabId = c.get("tabId");
  if (!isValidTabId(tabId)) return null;
  const guest = findUserByTabId(tabId);
  if (guest) touchGuestUser(guest.id);
  return guest;
}

export function findGuestForRequest(c: Context<{ Variables: AppVariables }>): AuthUser | null {
  const tabId = c.get("tabId");
  return isValidTabId(tabId) ? findUserByTabId(tabId) : null;
}

export function startGuestCleanup() {
  const sweep = () => deleteStaleGuests(Date.now() - SESSION_DAYS * 24 * 60 * 60 * 1000);
  sweep();
  setInterval(sweep, 60 * 60 * 1000).unref?.(); // hourly
}
