import type { Context } from "hono";
import { AuthErrorPage } from "@/components/auth/auth-responses";
import type { AppVariables } from "@/lib/auth";
import { sseElementPatches } from "@/lib/datastar";
import { escapeHtml } from "@/lib/html";

export function isDatastarRequest(c: Context): boolean {
  return Boolean(c.req.header("Datastar-Request"));
}

export function authErrorResponse(
  c: Context<{ Variables: AppVariables }>,
  mode: "login" | "signup",
  formPrefix: string,
  message: string,
  status: 400 | 429 = 400,
) {
  if (isDatastarRequest(c)) {
    // Only the message text: the error element carries Datastar bindings (its id follows the mode).
    return sseElementPatches(
      c,
      [{ html: escapeHtml(message), mode: "inner", selector: `#${formPrefix}-${mode}-error` }],
      { [`_${formPrefix}AuthError`]: true },
    );
  }
  return c.html(AuthErrorPage({ message }) as string, status);
}

export const AUTH_RATE_LIMIT_MESSAGE = "Too many login attempts. Please try again later.";
