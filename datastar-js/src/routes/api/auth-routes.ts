import type { Context } from "hono";
import { Hono } from "hono";
import { AuthNav } from "@/components/auth/auth-responses";
import { deleteUser, findUserByUsername, mergeUserCart, promoteGuestUser } from "@/db/queries";
import {
  type AppVariables,
  authenticateUser,
  createUserSession,
  destroySession,
  findGuestForRequest,
  hashPassword,
  registerUser,
  setSessionCookie,
  validatePassword,
  validateUsername,
} from "@/lib/auth";
import { sseElementPatches } from "@/lib/datastar";
import { createRateLimiter } from "@/lib/rate-limit";
import { authRedirectTarget } from "@/lib/validate";
import { AUTH_RATE_LIMIT_MESSAGE, authErrorResponse, isDatastarRequest } from "./_shared";

/** The client-supplied form prefix ends up in element ids and signal names: letters, digits, _ and -. */
function formPrefixFrom(value: string): string {
  return /^[a-zA-Z][a-zA-Z0-9_-]{0,32}$/.test(value) ? value : "header";
}

export const authRoutes = new Hono<{ Variables: AppVariables }>();

const authRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message: AUTH_RATE_LIMIT_MESSAGE,
  onLimit: async (c) => {
    if (!isDatastarRequest(c)) return null;
    let formPrefix = "order";
    try {
      formPrefix = formPrefixFrom(
        String((await c.req.parseBody()).formPrefix ?? c.req.query("formPrefix") ?? ""),
      );
    } catch {
      /* use default */
    }
    return authErrorResponse(
      c,
      c.req.path.endsWith("/signup") ? "signup" : "login",
      formPrefix,
      AUTH_RATE_LIMIT_MESSAGE,
      429,
    );
  },
});

async function handleAuth(c: Context<{ Variables: AppVariables }>, mode: "login" | "signup") {
  const body = await c.req.parseBody();
  const username = String(body.username ?? "");
  const password = String(body.password ?? "");
  const formPrefix = formPrefixFrom(String(body.formPrefix ?? c.req.query("formPrefix") ?? ""));
  const guest = findGuestForRequest(c);
  const redirectTo = authRedirectTarget(String(body.returnTo ?? ""), c.req.header("referer"));

  const fail = (message: string) => authErrorResponse(c, mode, formPrefix, message);

  // Signed in: Datastar navigates via an appended element; a plain form post redirects.
  const succeed = () =>
    isDatastarRequest(c)
      ? sseElementPatches(c, [
          {
            html: AuthNav({ formPrefix, path: redirectTo }) as string,
            mode: "append",
            selector: "body",
          },
        ])
      : c.redirect(redirectTo, 303);

  if (mode === "signup" && guest) {
    const name = validateUsername(username);
    if (!name.ok) return fail(name.error);
    const pw = validatePassword(password);
    if (!pw.ok) return fail(pw.error);
    if (findUserByUsername(name.username)) {
      return fail("Username already taken.");
    }

    const user = promoteGuestUser(guest.id, name.username, await hashPassword(password));
    setSessionCookie(c, createUserSession(user.id));
    c.set("user", user);

    return succeed();
  }

  const result =
    mode === "signup"
      ? await registerUser(username, password)
      : await authenticateUser(username, password);

  if (!result.ok) {
    return fail(result.error);
  }

  if (guest && guest.id !== result.user.id) {
    mergeUserCart(guest.id, result.user.id);
    deleteUser(guest.id);
  }

  setSessionCookie(c, createUserSession(result.user.id));

  return succeed();
}

authRoutes.post("/auth/login", authRateLimit, (c) => handleAuth(c, "login"));
authRoutes.post("/auth/signup", authRateLimit, (c) => handleAuth(c, "signup"));

authRoutes.post("/auth/logout", (c) => {
  destroySession(c);
  return c.redirect("/", 303);
});
