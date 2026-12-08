import { createWriteStream, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { pipeline } from "node:stream/promises";
import type { Entry, ZipFile } from "yauzl";
import { open as openZip } from "yauzl";

/** Extract a single member from a zip into `outPath` (used for `data.sql` in seed). */
export async function extractZipMemberToFile(
  zipPath: string,
  memberName: string,
  outPath: string,
): Promise<void> {
  const zipfile = await new Promise<ZipFile>((resolvePromise, reject) => {
    openZip(zipPath, { lazyEntries: true, autoClose: false }, (err, zipfile) => {
      if (err || !zipfile) {
        reject(err ?? new Error(`failed to open zip: ${zipPath}`));
        return;
      }
      resolvePromise(zipfile);
    });
  });
  const want = memberName.replace(/\\/g, "/");

  await new Promise<void>((resolvePromise, reject) => {
    let settled = false;
    const finish = (err?: Error) => {
      if (settled) return;
      settled = true;
      zipfile.close();
      if (err) reject(err);
      else resolvePromise();
    };

    zipfile.on("entry", (entry: Entry) => {
      const norm = entry.fileName.replace(/\\/g, "/");
      if (norm !== want && norm !== `./${want}`) {
        zipfile.readEntry();
        return;
      }
      mkdirSync(dirname(outPath), { recursive: true });
      new Promise<NodeJS.ReadableStream>((resolveStream, rejectStream) => {
        zipfile.openReadStream(entry, (err, stream) => {
          if (err || !stream) {
            rejectStream(err ?? new Error(`failed to read zip entry: ${entry.fileName}`));
            return;
          }
          resolveStream(stream);
        });
      })
        .then((readStream) => pipeline(readStream, createWriteStream(outPath)))
        .then(() => finish())
        .catch((err: Error) => finish(err));
    });
    zipfile.on("end", () => finish(new Error(`zip entry not found: ${memberName}`)));
    zipfile.on("error", (err: Error) => finish(err));
    zipfile.readEntry();
  });
}
