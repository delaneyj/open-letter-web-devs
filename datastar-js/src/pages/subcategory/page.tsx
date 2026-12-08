// Port of the Remix demo's app/actions/products/subcategory-page.tsx (body only).
import { formatPrice } from "@/data/catalog";
import { Breadcrumbs } from "@/ui/breadcrumbs";
import type { SubcategoryPageData } from "./index";

export function SubcategoryPage({ subcategory, products }: SubcategoryPageData): JSX.Element {
  const catEncoded = encodeURIComponent(subcategory.categorySlug);
  const basePath = `/products/${catEncoded}/${encodeURIComponent(subcategory.slug)}`;
  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: subcategory.collectionName, href: `/${encodeURIComponent(subcategory.collectionSlug)}` },
          { label: subcategory.categoryName, href: `/products/${catEncoded}` },
          { label: subcategory.name, href: basePath, current: true },
        ]}
      />
      <div class="catalog-page">
        <h1 id="main-heading" class="count-heading" tabindex="-1">
          {products.length.toLocaleString("en-US")} {products.length === 1 ? "Product" : "Products"}
        </h1>
        <div class="product-grid" data-ignore>
          {products.map((prod, idx) => (
            <a class="product-card" href={`${basePath}/${encodeURIComponent(prod.slug)}`}>
              <img
                src={`/img/48/${encodeURIComponent(prod.imageKey)}`}
                alt=""
                width="48"
                height="48"
                loading={idx < 8 ? "eager" : "lazy"}
                decoding="async"
                fetchpriority={idx === 0 ? "high" : undefined}
              />
              <div class="product-card-body">
                <div class="product-card-name" safe>
                  {prod.name}
                </div>
                <p class="product-card-desc" safe>
                  {prod.description}
                </p>
                <div class="product-card-price" safe>
                  {formatPrice(prod.priceCents)}
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </>
  );
}
