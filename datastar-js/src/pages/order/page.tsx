// Port of the Remix demo's app/actions/order/order-page.tsx (body only).
import { OrderWorkspace } from "@/components/cart/order-cart-region";
import type { OrderPageData } from "./index";

export function OrderPage({ items, isLoggedIn }: OrderPageData): JSX.Element {
  return (
    <div class="order-page">
      <div class="page-heading">
        <h1 id="main-heading" tabindex="-1">
          Cart
        </h1>
      </div>

      <OrderWorkspace items={items} isLoggedIn={isLoggedIn} />
    </div>
  );
}
