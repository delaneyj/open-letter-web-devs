import { Hono } from "hono";
import { SearchResults } from "@/components/search/search-results";
import { searchCatalog } from "@/data/catalog";
import type { AppVariables } from "@/lib/auth";
import { sseElementPatches } from "@/lib/datastar";
import { isDatastarRequest } from "./_shared";

export const searchRoutes = new Hono<{ Variables: AppVariables }>();

searchRoutes.get("/api/search", (c) => {
  if (!isDatastarRequest(c)) return c.body(null, 204);
  // Datastar sends its signals ($q) as the `datastar` query parameter.
  let q = (c.req.query("q") ?? "").trim();
  if (!q) {
    try {
      const fromSignals = (JSON.parse(c.req.query("datastar") ?? "{}") as Record<string, unknown>).q;
      if (typeof fromSignals === "string") q = fromSignals.trim();
    } catch {}
  }
  // Query: the response is the patch. Datastar aborts the previous in-flight search from the
  // same input, so a slow older answer cannot overwrite a newer one.
  return sseElementPatches(c, [SearchResults({ query: q, results: q ? searchCatalog(q) : [] }) as string], {
    _searchOpen: q.length > 0,
  });
});
