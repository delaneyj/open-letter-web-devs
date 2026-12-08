// Port of the Remix demo's app/ui/breadcrumbs.tsx.
export function Breadcrumbs({
  items,
}: {
  items: { label: string; href: string; current?: boolean }[];
}): JSX.Element {
  return (
    <nav class="breadcrumb" aria-label="Breadcrumbs" data-ignore>
      <ol>
        {items.map((item, idx) => (
          <li>
            <a href={item.href} aria-current={item.current ? "page" : undefined}>
              {idx === 0 ? (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  aria-hidden="true"
                >
                  <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
              ) : (
                ""
              )}
              <span safe>{item.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
