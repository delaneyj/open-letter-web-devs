import { type WishlistBoardColumn } from "@/data/wishlist";

/** The board root has no id in Remix's markup; responses patch it by this selector. */
export const WISHLIST_BOARD_SELECTOR = ".wishlist-page > div:last-child";

const js = (value: unknown) => JSON.stringify(value);
const CART_BTN_STYLE = "padding:.22rem .55rem;font-size:.76rem";

/** Marks the element busy (and dimmed) while the request keyed `key` is in flight. */
function busy(key: string, style = ""): Record<string, string> {
  return {
    "data-attr:aria-busy": `$_wishPending === ${js(key)} ? 'true' : false`,
    "data-attr:style": `$_wishPending === ${js(key)} ? ${js(`${style}opacity:.55`)} : ${style ? js(style) : "false"}`,
  };
}

function post(key: string, url: string): string {
  return `$_wishPending = ${js(key)}; @post(${url})`;
}

export function WishlistBoard({
  columns,
  statusMsg = "",
}: {
  columns: WishlistBoardColumn[];
  statusMsg?: string;
}): JSX.Element {
  return (
    <div
      data-signals__ifmissing={js({
        _wishPending: "",
        _drag: "",
        _overCol: 0,
        _overSlug: "",
        _overSlugCol: 0,
        _overPos: -1,
        _cartMsgAt: 0,
        _newListName: "",
      })}
      data-signals:_board-msg={js(statusMsg)}
      // The status line exists only once there is a message (as in Remix). Server answers render it;
      // a failure before any answer creates it here, so `$_boardMsg` always has somewhere to show.
      data-effect={
        "const m = $_boardMsg; let p = el.querySelector(':scope > .form-msg'); " +
        "m && !p && el.prepend(p = Object.assign(document.createElement('p'), {className: 'form-msg', role: 'status', ariaLive: 'polite', style: 'margin-bottom:.75rem'})); " +
        "p && (p.textContent = m)"
      }
      // On a failed request keep the last confirmed board: reset the selects and list names, say so.
      data-on:datastar-fetch__window={
        "const t = evt.detail.type; t === 'finished' && ($_wishPending = ''); " +
        "(t === 'error' || t === 'retries-failed') && el.contains(evt.detail.el) && (" +
        `$_boardMsg = ${js("Couldn’t save that change. Try again.")}, ` +
        "el.querySelectorAll('option').forEach(o => o.selected = o.defaultSelected), " +
        "el.querySelectorAll('.wishlist-col-input').forEach(i => i.value = i.defaultValue))"
      }
    >
      {statusMsg ? (
        <p class="form-msg" role="status" aria-live="polite" style="margin-bottom:.75rem" safe>
          {statusMsg}
        </p>
      ) : (
        ""
      )}
      <div id="wishlist-columns-body" class="wishlist-columns">
        {columns.map((col) => {
          const key = `col:${col.id}`;
          return (
            <section
              class="wishlist-col"
              aria-label={col.name}
              data-on:dragover__prevent={`$_overCol = ${col.id}`}
              data-on:dragleave={`$_overCol === ${col.id} && ($_overCol = 0)`}
              data-on:drop__prevent={
                `const s = $_drag, pos = $_overSlugCol === ${col.id} ? $_overPos : ${col.items.length}; ` +
                `$_drag = ''; $_overCol = 0; $_overSlug = ''; ` +
                `s && ($_wishPending = 'item:' + s, @post('/wishlist/move?productSlug=' + encodeURIComponent(s) + '&targetListId=${col.id}&position=' + pos))`
              }
              data-class:drag-over={`$_overCol === ${col.id}`}
              {...busy(key)}
            >
              <div class="wishlist-col-head">
                {col.isDefault ? (
                  <h2 class="wishlist-col-title" safe>
                    {`${col.name} (${col.items.length})`}
                  </h2>
                ) : (
                  <input
                    type="text"
                    class="wishlist-col-input"
                    aria-label={`Rename ${col.name} list`}
                    value={col.name}
                    maxlength="80"
                    data-on:blur={`const v = el.value.trim(); v && v !== el.defaultValue && ($_wishPending = ${js(key)}, @post('/wishlist/lists/rename?listId=${col.id}&name=' + encodeURIComponent(v)))`}
                    data-on:keydown="evt.key === 'Enter' && el.blur()"
                  />
                )}
                {!col.isDefault ? (
                  <button
                    type="button"
                    class="btn-danger"
                    aria-label={`Delete ${col.name} list`}
                    title="Delete list (items move back to Wishlist)"
                    data-on:click={`$_wishPending = ${js(key)}; @delete('/wishlist/lists/${col.id}')`}
                  >
                    ✕
                  </button>
                ) : (
                  ""
                )}
              </div>

              {col.items.length === 0 ? (
                <p class="muted" style="font-size:.82rem">
                  Drag saved items here or save any product from its page.
                </p>
              ) : (
                col.items.map((item, index) => {
                  const slug = js(item.productSlug);
                  const key = `item:${item.productSlug}`;
                  return (
                    <article
                      class="wishlist-card"
                      draggable="true"
                      data-on:dragstart={`$_drag = ${slug}; evt.dataTransfer.effectAllowed = 'move'; evt.dataTransfer.setData('text/plain', ${slug})`}
                      data-on:dragend={`$_drag = ''; $_overCol = 0; $_overSlug = ''`}
                      data-on:dragover__prevent={`$_drag && $_drag !== ${slug} && ($_overSlug = ${slug}, $_overSlugCol = ${col.id}, $_overPos = ${index}, $_overCol = ${col.id})`}
                      data-class:drag-target-before={`$_overSlug === ${slug}`}
                      {...busy(key)}
                    >
                      <div class="wishlist-card-row">
                        <button
                          type="button"
                          class="wishlist-drag-handle"
                          aria-label={`Drag ${item.name}`}
                          title="Drag to reorder or move"
                        >
                          ⋮⋮
                        </button>
                        <img
                          src={`/img/96/${encodeURIComponent(item.imageKey)}`}
                          alt=""
                          width="72"
                          height="72"
                          decoding="async"
                        />
                        <a
                          href={`/products/${encodeURIComponent(item.categorySlug)}/${encodeURIComponent(item.subcategorySlug)}/${encodeURIComponent(item.productSlug)}`}
                          class="wishlist-card-link"
                        >
                          <div style="font-weight:650;font-size:.86rem" safe>
                            {item.name}
                          </div>
                          <div class="subcategory-meta">${(item.priceCents / 100).toFixed(2)}</div>
                        </a>
                        <button
                          type="button"
                          class="btn-danger"
                          aria-label={`Remove ${item.name}`}
                          data-on:click={post(
                            key,
                            `'/wishlist/toggle?saved=false&board=1&productSlug=${encodeURIComponent(item.productSlug)}'`,
                          )}
                        >
                          ✕
                        </button>
                      </div>

                      <div class="wishlist-card-footer">
                        <button
                          type="button"
                          class="btn-outline"
                          style={CART_BTN_STYLE}
                          data-on:click={`const t = $_cartMsgAt; ${post(`cart:${item.productSlug}`, `'/api/cart/add?productSlug=${encodeURIComponent(item.productSlug)}'`)}.then(() => $_cartMsgAt !== t && ($_boardMsg = ${js(`Added "${item.name}" to cart`)}))`}
                          {...busy(`cart:${item.productSlug}`, `${CART_BTN_STYLE};`)}
                        >
                          Add to cart
                        </button>
                        <select
                          class="wishlist-select"
                          aria-label={`Move ${item.name} to list`}
                          data-on:change={post(
                            key,
                            `'/wishlist/move?productSlug=${encodeURIComponent(item.productSlug)}&targetListId=' + el.value`,
                          )}
                        >
                          {columns.map((target) => (
                            <option value={String(target.id)} selected={target.id === col.id} safe>
                              {target.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </article>
                  );
                })
              )}
            </section>
          );
        })}

        <section
          class="wishlist-col wishlist-col--add"
          aria-label="Add a new list"
          {...busy("new")}
        >
          <div class="wishlist-col-head">
            <h2 class="wishlist-col-title">Add list</h2>
          </div>
          <form
            method="post"
            action="/wishlist/lists"
            class="auth-form"
            data-on:submit__prevent={`$_wishPending = 'new'; @post('/wishlist/lists', {contentType: 'form'})`}
          >
            <div class="field">
              <label for="new-wishlist-name">List name</label>
              <input
                id="new-wishlist-name"
                name="name"
                type="text"
                placeholder="e.g. Summer BBQ"
                maxlength="80"
                required
                data-bind:_new-list-name
              />
            </div>
            <button type="submit" class="btn-primary">
              Add list
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
