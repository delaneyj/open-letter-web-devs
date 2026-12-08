import { Hono } from "hono";
import type { AppVariables } from "@/lib/auth";
import { sseElementPatches } from "@/lib/datastar";
import { isTheme, nextThemeForForm, setThemeCookie } from "@/lib/theme";
import { isDatastarRequest } from "./_shared";

export const themeRoutes = new Hono<{ Variables: AppVariables }>();

/**
 * Command: store the theme cookie. Datastar posts the target theme (?to=) and applies it when the
 * server confirms (patch-signals $theme). A plain form POST (no JS) flips the cookie
 * and redirects back so the server renders the new theme.
 */
themeRoutes.post("/theme", async (c) => {
  if (isDatastarRequest(c)) {
    // Target state in the URL (idempotent); the confirmed theme comes back as $theme.
    const theme = c.req.query("to");
    if (!isTheme(theme)) return c.text("Bad Request", 400);
    setThemeCookie(c, theme);
    return sseElementPatches(c, [], { theme });
  }
  setThemeCookie(c, nextThemeForForm(c));
  let back = "/";
  try {
    const url = new URL(c.req.header("Referer") ?? "", c.req.url);
    if (url.origin === new URL(c.req.url).origin) back = url.pathname + url.search;
  } catch {}
  return c.redirect(back, 303);
});
