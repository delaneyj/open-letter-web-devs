// Port of the Remix demo's app/actions/products/category-page.tsx (body only).
import { Breadcrumbs } from "@/ui/breadcrumbs";
import type { CategoryPageData } from "./index";

export function CategoryPage({ category, sections }: CategoryPageData): JSX.Element {
  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: category.collectionName, href: `/${encodeURIComponent(category.collectionSlug)}` },
          { label: category.name, href: `/products/${encodeURIComponent(category.slug)}`, current: true },
        ]}
      />
      <div class="catalog-page">
        <h1 id="main-heading" class="count-heading" tabindex="-1">
          {category.productCount.toLocaleString("en-US")} Products
        </h1>
        {sections.map((section, sectionIdx) => (
          <section class={sectionIdx < 2 ? "subcollection-section" : "subcollection-section collection-section--deferred"} data-ignore>
            <h2 safe>{section.name}</h2>
            <div class="subcategory-grid">
              {section.subcategories.map((sub, subIdx) => (
                <a class="subcategory-card" href={`/products/${encodeURIComponent(category.slug)}/${encodeURIComponent(sub.slug)}`}>
                  <img
                    src={`/img/48/${encodeURIComponent(sub.imageKey)}`}
                    alt=""
                    width="48"
                    height="48"
                    loading={sectionIdx === 0 && subIdx < 6 ? "eager" : "lazy"}
                    decoding="async"
                    fetchpriority={sectionIdx === 0 && subIdx === 0 ? "high" : undefined}
                  />
                  <div>
                    <div class="subcategory-name" safe>
                      {sub.name}
                    </div>
                    <div class="subcategory-meta">{sub.productCount.toLocaleString("en-US")} products</div>
                  </div>
                </a>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
