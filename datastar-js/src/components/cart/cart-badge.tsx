// The Remix demo's CartBadge (app/actions/public/shell-islands.tsx), rendered on the server. The
// header and the account menu each carry one; a command response patches both by id.
/** A pulsing badge drops its pulse class after 280 ms, as the Remix island does. */
export function CartBadge({
  id,
  count,
  pulse = false,
}: {
  id: string;
  count: number;
  pulse?: boolean;
}): JSX.Element {
  return (
    <span
      id={id}
      class={pulse ? "cart-badge cart-badge--pulse" : "cart-badge"}
      hidden={count <= 0}
      aria-live="polite"
      {...(pulse ? { "data-init__delay.280ms": "el.classList.remove('cart-badge--pulse')" } : {})}
    >
      {count > 0 ? String(count) : ""}
      {count > 0 ? <span class="sr-only"> items in cart</span> : ""}
    </span>
  );
}

/** Both badges, for one patch that updates the header and the account menu. */
export function CartBadges({
  count,
  pulse = false,
}: {
  count: number;
  pulse?: boolean;
}): JSX.Element {
  return (
    <>
      {/* Header badge, then account-menu badge. */}
      <CartBadge id="cart-badge" count={count} pulse={pulse} />
      <CartBadge id="cart-badge-auth" count={count} pulse={pulse} />
    </>
  );
}
