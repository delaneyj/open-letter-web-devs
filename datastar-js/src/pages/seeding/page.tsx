/** Shown while the catalog database is still being imported. */
export function SeedingPage(): JSX.Element {
  return (
    <div class="catalog-page">
      <h1 id="main-heading" tabindex="-1">
        Initializing catalog…
      </h1>
      <p>The product database is being imported. Refresh in a moment.</p>
    </div>
  );
}
