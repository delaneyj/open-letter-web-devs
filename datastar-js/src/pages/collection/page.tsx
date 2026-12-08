// Port of the Remix demo's app/actions/collection-page.tsx (body only).
import { Breadcrumbs } from "@/ui/breadcrumbs";
import type { CollectionPageData } from "./index";

export function CollectionPage({ collection }: CollectionPageData): JSX.Element {
  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: collection.name, href: `/${encodeURIComponent(collection.slug)}`, current: true },
        ]}
      />
      <div class="catalog-page">
        <h1 id="main-heading" class="count-heading" tabindex="-1" safe>
          {collection.name}
        </h1>
        <div class="category-grid" data-ignore>
          {collection.categories.map((cat, idx) => (
            <a class="category-tile" href={`/products/${encodeURIComponent(cat.slug)}`}>
              <img
                src={`/img/48/${encodeURIComponent(cat.imageKey)}`}
                alt=""
                width="48"
                height="48"
                loading={idx < 12 ? "eager" : "lazy"}
                decoding="async"
                fetchpriority={idx === 0 ? "high" : undefined}
              />
              <span safe>{cat.name}</span>
            </a>
          ))}
        </div>
      </div>
    </>
  );
}
