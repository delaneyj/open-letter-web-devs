// The search dropdown from the Remix demo's SearchBox island (app/actions/public/shell-islands.tsx),
// rendered on the server; GET /api/search answers a Datastar request with it as a patch.
import type { SearchResult } from "@/data/catalog";
import { formatPrice } from "@/data/catalog";

/** A blank query renders an empty list; a query with no matches renders "No results found". */
export function SearchResults({ query, results }: { query: string; results: SearchResult[] }): JSX.Element {
  return (
    <div id="search-dropdown-results" class="search-results" role="listbox" aria-label="Search results">
      {!query.trim() ? (
        ""
      ) : results.length === 0 ? (
        <div class="search-empty" role="status">
          No results found
        </div>
      ) : (
        results.map((item, idx) => (
          <a id={`search-opt-${idx}`} role="option" aria-selected="false" href={item.href} class="search-option">
            <img src={`/img/40/${encodeURIComponent(item.imageKey)}`} alt="" width="40" height="40" decoding="async" />
            <div class="search-option-body">
              <div class="search-option-title" safe>
                {item.title}
              </div>
              <div class="search-option-sub" safe>
                {item.subtitle}
              </div>
            </div>
            <span class="search-option-price" safe>
              {formatPrice(item.priceCents)}
            </span>
          </a>
        ))
      )}
    </div>
  );
}
