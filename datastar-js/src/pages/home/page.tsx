// Port of the Remix demo's app/actions/home.tsx (body only).
import type { HomePageData } from "./index";

export function HomePage({ stats, collections }: HomePageData): JSX.Element {
  return (
    <>
      <section class="hero-card" aria-labelledby="main-heading" data-ignore>
        <div>
          <p class="hero-eyebrow">Meridian Index</p>
          <h1 id="main-heading" class="catalog-banner" tabindex="-1">
            Browse the <em>{stats.totalProducts.toLocaleString("en-US")}</em>-SKU catalog
          </h1>
          <p class="hero-lede">
            Server-rendered shelves, live cart and search over the wire—built with Remix 3 for instant paint, zero
            layout shift, and sub-frame interaction latency.
          </p>
        </div>
        <dl class="hero-stats">
          <div class="hero-stat">
            <dt class="hero-stat-label">Products</dt>
            <dd class="hero-stat-val">{stats.totalProducts.toLocaleString("en-US")}</dd>
          </div>
          <div class="hero-stat">
            <dt class="hero-stat-label">Collections</dt>
            <dd class="hero-stat-val">{String(stats.totalCollections)}</dd>
          </div>
          <div class="hero-stat">
            <dt class="hero-stat-label">Categories</dt>
            <dd class="hero-stat-val">{String(stats.totalCategories)}</dd>
          </div>
        </dl>
      </section>

      <div data-ignore>
        {collections.map((col, colIdx) => {
          const isFirst = colIdx === 0;
          return (
            <section class={isFirst ? "collection-section" : "collection-section collection-section--deferred"}>
              <div class="collection-header">
                <span class="collection-num">{String(col.index).padStart(2, "0")} ·</span>
                <h2>
                  <a href={`/${encodeURIComponent(col.slug)}`} class="collection-heading" safe>
                    {col.name}
                  </a>
                </h2>
              </div>
              <div class="category-grid">
                {col.categories.map((cat, catIdx) => (
                  <a class="category-tile" href={`/products/${encodeURIComponent(cat.slug)}`}>
                    <img
                      src={`/img/48/${encodeURIComponent(cat.imageKey)}`}
                      alt=""
                      width="48"
                      height="48"
                      loading={isFirst && catIdx < 8 ? "eager" : "lazy"}
                      decoding="async"
                      fetchpriority={isFirst && catIdx === 0 ? "high" : undefined}
                    />
                    <span safe>{cat.name}</span>
                  </a>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
