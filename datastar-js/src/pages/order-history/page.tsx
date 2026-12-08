// Port of the Remix demo's app/actions/order-history/order-history-page.tsx (body only).
import { AuthBlock } from "@/components/layout/islands";
import { OrderHistoryLive } from "@/components/orders/order-history-region";
import type { OrderHistoryPageData } from "./index";

export function OrderHistoryPage({ history }: OrderHistoryPageData): JSX.Element {
  return (
    <div class="order-page">
      <div class="page-heading">
        <h1 id="main-heading" tabindex="-1">
          Orders
        </h1>
        {!history ? <p class="muted">Sign in to see past purchases and PO numbers.</p> : ""}
      </div>

      {!history ? (
        <div class="summary-box" style="max-width: 24rem">
          <AuthBlock prefix="history" title="Log in to view order history" returnTo="/order-history" />
        </div>
      ) : (
        <OrderHistoryLive {...history} />
      )}
    </div>
  );
}
