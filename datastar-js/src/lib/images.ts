import { statSync } from "node:fs";
import { rename } from "node:fs/promises";
import { join } from "node:path";
import { placeholderSrc } from "./cdn";
import { hydrateOriginalIfNeeded } from "./fetch-original";
import { clampQuality, isValidImageKey, snapWidth, transformOriginal } from "./image-transform";
import { ensureDataDirs, IMAGE_CACHE_DIR } from "./paths";

const inFlight = new Map<string, Promise<Uint8Array>>();

export async function serveOptimizedImage(
  key: string,
  widthRaw?: string,
  qualityRaw?: string,
): Promise<Response> {
  if (!isValidImageKey(key)) {
    return new Response("Not Found", { status: 404 });
  }

  ensureDataDirs();

  const width = snapWidth(widthRaw ? Number(widthRaw) : undefined);
  const quality = clampQuality(qualityRaw ? Number(qualityRaw) : undefined);
  const cacheName = `${key}-w${width}-q${quality}.webp`;
  const cachePath = join(IMAGE_CACHE_DIR, cacheName);

  try {
    const st = statSync(cachePath);
    if (st.isFile() && st.size > 0) {
      return new Response(Bun.file(cachePath), {
        headers: {
          "Content-Type": "image/webp",
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }
  } catch {
    // Cache miss — generate below.
  }

  const flightKey = cacheName;
  let promise = inFlight.get(flightKey);
  if (!promise) {
    promise = (async () => {
      if (!(await hydrateOriginalIfNeeded(key))) {
        throw new Error(`missing original: ${key}`);
      }
      const bytes = await transformOriginal(key, width, quality);
      const tmp = `${cachePath}.${process.pid}.${Date.now()}.tmp`;
      await Bun.write(tmp, bytes);
      await rename(tmp, cachePath);
      return bytes;
    })().finally(() => {
      inFlight.delete(flightKey);
    });
    inFlight.set(flightKey, promise);
  }

  try {
    return new Response(Buffer.from(await promise), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return Response.redirect(placeholderSrc(), 302);
  }
}
