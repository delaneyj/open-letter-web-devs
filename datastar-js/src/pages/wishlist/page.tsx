// Port of the Remix demo's app/actions/wishlist/wishlist-page.tsx (body only).
import { AuthBlock } from "@/components/layout/islands";
import { WishlistBoard } from "@/components/wishlist/wishlist-board";
import type { WishlistPageData } from "./index";

export function WishlistPage({ isLoggedIn, columns }: WishlistPageData): JSX.Element {
  return (
    <div class="wishlist-page">
      <div class="page-heading">
        <h1 id="main-heading" tabindex="-1">
          Wishlist board
        </h1>
        <p class="muted">
          <span class="desktop-only">Drag gifts between columns — Christmas, birthdays, or your own lists.</span>
          <span class="mobile-only">Move gifts between lists with the grip handle.</span>
        </p>
      </div>

      {!isLoggedIn ? (
        <div class="summary-box" style="max-width:24rem">
          <p class="muted" style="margin-bottom:.75rem">
            Sign in to save a wishlist and sync it across tabs.
          </p>
          <AuthBlock prefix="wishlist" title="Log in to manage your wishlist" returnTo="/wishlist" />
        </div>
      ) : (
        <WishlistBoard columns={columns} />
      )}
    </div>
  );
}
