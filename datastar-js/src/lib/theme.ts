import type { Context } from "hono";
import { getCookie, setCookie } from "hono/cookie";

/** Color theme, rendered by the server from a cookie: no client script runs before paint. */
export type Theme = "system" | "light" | "dark";

const THEME_COOKIE = "theme";

export function isTheme(value: unknown): value is Theme {
  return value === "system" || value === "light" || value === "dark";
}

export function themeFromRequest(c: Context): Theme {
  const value = getCookie(c, THEME_COOKIE);
  return isTheme(value) ? value : "system";
}

export function setThemeCookie(c: Context, theme: Theme): void {
  setCookie(c, THEME_COOKIE, theme, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "Lax",
    secure: c.req.url.startsWith("https:"),
  });
}

/**
 * No-JS toggle: flip what the visitor currently sees. Without JS the server can only know the
 * OS preference from the `Sec-CH-Prefers-Color-Scheme` client hint (Chromium); else assume light.
 */
export function nextThemeForForm(c: Context): Theme {
  const current = themeFromRequest(c);
  const systemDark = c.req.header("Sec-CH-Prefers-Color-Scheme") === "dark";
  // Flip the theme the visitor currently sees.
  const next =
    (current === "system" ? (systemDark ? "dark" : "light") : current) === "dark"
      ? "light"
      : "dark";
  return next === (systemDark ? "dark" : "light") ? "system" : next;
}
