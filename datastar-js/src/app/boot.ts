import { getCollections } from "@/data/catalog";
import { startWalCheckpointWorker } from "@/db/checkpoint";
import { startLifetimePageViewsFlush } from "@/lib/analytics";
import { startGuestCleanup } from "@/lib/auth";
import { imageCacheMissingCount, warmImageCacheFromDisk } from "@/lib/image-transform";
import { ensureDataDirs } from "@/lib/paths";
import "@/db/client";

export async function bootApplication(): Promise<void> {
  ensureDataDirs();
  startGuestCleanup();
  startLifetimePageViewsFlush();
  getCollections(); // load the catalog snapshot before the first request
  if (process.env.WARM_IMAGE_CACHE_ON_BOOT !== "false") {
    const { keys, missing } = imageCacheMissingCount();
    if (keys === 0) {
      console.log("[boot] image warm skipped (no originals on disk)");
    } else if (missing === 0 && process.env.FORCE_IMAGE_WARM !== "1") {
      console.log("[boot] image cache already complete");
    } else {
      console.log(`[boot] warming image cache (${missing} variants missing for ${keys} originals)`);
      const result = await warmImageCacheFromDisk((msg) => console.log(`[boot] ${msg}`));
      if (result.failed > 0) console.warn(`[boot] image warm finished with ${result.failed} failed variants`);
    }
  }
  startWalCheckpointWorker();
}
