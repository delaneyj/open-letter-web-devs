// Port of the Remix demo's app/ui/not-found-page.tsx (body only; the layout is shared).
export function NotFoundPage({
  message = "Page not found",
  description = "The page you requested could not be found on StarMaster.",
}: {
  message?: string;
  description?: string;
} = {}): JSX.Element {
  return (
    <section class="not-found-card" aria-labelledby="main-heading">
      <div class="not-found-code" aria-hidden="true">
        404
      </div>
      <h1 id="main-heading" tabindex="-1" safe>
        {message}
      </h1>
      <p class="muted" safe>
        {description}
      </p>
      <a href="/" class="btn-primary">
        Back home
      </a>
    </section>
  );
}

export function notFoundMeta(
  description = "The page you requested could not be found on StarMaster.",
) {
  return { title: "Not Found | StarMaster", description, includeDeferredStyles: true };
}
