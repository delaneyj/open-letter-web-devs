// The Remix demo's showToast (app/actions/public/shell-islands.tsx) as a server-rendered element:
// a command response appends it to #toast-container and it removes itself after 4 s.
import { escapeHtml } from "@kitajs/html";
import type { SseElementPatch } from "../../lib/datastar";

const TOAST_MS = 4000;

export function Toast({
  message,
  link,
}: {
  message: string;
  link?: { href: string; label: string };
}): JSX.Element {
  return (
    <div class="toast" role="status" {...{ [`data-init__delay.${TOAST_MS}ms`]: "el.remove()" }}>
      {escapeHtml(message)}
      {link ? (
        <a href={link.href} safe>
          {link.label}
        </a>
      ) : (
        ""
      )}
    </div>
  );
}

/** Patch that appends a toast to the layout's #toast-container. */
export function toastPatch(props: Parameters<typeof Toast>[0]): SseElementPatch {
  return { html: Toast(props) as string, mode: "append", selector: "#toast-container" };
}

/**
 * Client-side failure toast, for a `data-on:datastar-fetch__window` handler: the request failed,
 * so nothing changed on the server and the page keeps its last confirmed state.
 */
export function failureToastExpr(message: string): string {
  return `(() => { const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = '${message.replace(/['\\]/g, "\\$&")}'; document.getElementById('toast-container').append(t); setTimeout(() => t.remove(), ${TOAST_MS}) })()`;
}
