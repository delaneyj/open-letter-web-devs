import { db } from "../db/client";

export function getImageSourceUrl(key: string): string | null {
  db.exec(`
    CREATE TABLE IF NOT EXISTS image_sources (
      key TEXT PRIMARY KEY,
      url TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS image_sources_url_idx ON image_sources(url);
  `);
  return (
    db.query<{ url: string }, [string]>("SELECT url FROM image_sources WHERE key = ?").get(key)
      ?.url ?? null
  );
}
