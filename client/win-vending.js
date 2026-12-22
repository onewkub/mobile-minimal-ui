// The seller's side of a stall, laid out like the Merchant Shop a buyer sees: the setup
// Window (`Vending`, also used for a Buying Store), the open stall (`VendingShop`) and the
// sales report (`VendingReport`). The client's own elements stay and do the work.
import { dragItemOnto } from "./win-helpers.js";
import { phoneOnly } from "./phone-layout.js";

/** The number in a price such as "Price: 1,000". */
export function parseStallPrice(text) {
  return Number(String(text ?? "").replace(/[^0-9]/g, "")) || 0;
}

/** The client's hover label is "<name> <count> ea". */
export function parseStallItemName(label) {
  return String(label ?? "").replace(/\s+\d+\s+ea\s*$/i, "").trim();
}

/** What the listed items are worth. A single unstackable item shows no amount. */
export function computeStallTotal(rows) {
  return rows.reduce((sum, row) => sum + row.price * (row.amount || 1), 0);
}

// The client draws a stall's items as bare icons. The names and prices typed while setting
// it up are kept here, by cart index, for the open-stall Window.
const stallItems = new Map();

const text = (el, value) => {
  if (el && el.textContent !== value) el.textContent = value;
};

function make(doc, tag, className, content = "") {
  const el = doc.createElement(tag);
  el.className = className;
  el.textContent = content;
  return el;
}

function rowButton(listen, doc, className, label, onTap) {
  const button = make(doc, "button", className, label);
  button.type = "button";
  listen(button, "click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    onTap();
  });
  return button;
}

export function attachVendingEnhancer(root, api, listen) {
  const vending = root.querySelector("#vending");
  const inputWin = vending?.querySelector(".InputWindow");
  const outputWin = vending?.querySelector(".OutputWindow");
  const source = inputWin?.querySelector(".content");
  const stall = outputWin?.querySelector(".content");
  if (!source || !stall) return;
  const doc = vending.ownerDocument;

  const header = make(doc, "div", "moba-vend-header");
  const title = make(doc, "span", "moba-vend-title");
  const badge = make(doc, "span", "moba-vend-badge");
  const close = rowButton(listen, doc, "moba-vend-close", "", () => {
    [...outputWin.querySelectorAll(".btn.cancel")].find((b) => b.closest(".footer").style.display !== "none")?.click();
  });
  close.setAttribute("aria-label", "Cancel stall setup");
  header.append(title, badge, close);
  vending.insertBefore(header, vending.firstChild);

  const shopName = outputWin.querySelector("input.shopname");
  shopName?.setAttribute("placeholder", "Stall name");

  const sourceHead = make(doc, "div", "moba-vend-section");
  inputWin.insertBefore(sourceHead, inputWin.querySelector(".container"));

  const summary = make(doc, "div", "moba-vend-summary");
  const count = make(doc, "span", "");
  const total = make(doc, "span", "moba-vend-total");
  summary.append(make(doc, "span", "", "Items"), count, make(doc, "span", "", "Total value"), total);
  outputWin.insertBefore(summary, outputWin.querySelector(".footer"));

  const isBuying = () => {
    const label = inputWin.querySelector(".titlebar .text .WinBuy");
    return Boolean(label) && label.style.display !== "none";
  };

  // Only the client's hover label knows an unlisted item's name.
  const readName = (item) => {
    item.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    const overlay = vending.querySelector(".overlay");
    const name = parseStallItemName(overlay?.textContent);
    item.dispatchEvent(new MouseEvent("mouseout", { bubbles: true }));
    if (overlay) overlay.textContent = "";
    return name;
  };

  const refresh = () => {
    const buying = isBuying();
    text(title, buying ? "Buying Store" : "Set Up Stall");
    text(badge, buying ? "Buy" : "Sell");
    text(sourceHead, buying ? "Inventory" : "Pushcart");

    for (const item of source.querySelectorAll(".item")) {
      if (item.querySelector(".moba-vend-add")) continue;
      item.append(
        make(doc, "span", "moba-vend-name", readName(item)),
        rowButton(listen, doc, "moba-vend-add", "Add", () => dragItemOnto(item, outputWin)),
      );
    }

    const rows = [...stall.querySelectorAll(".item")];
    for (const item of rows) {
      if (item.querySelector(".moba-vend-remove")) continue;
      const button = rowButton(listen, doc, "moba-vend-remove", "×", () => dragItemOnto(item, inputWin));
      button.setAttribute("aria-label", "Take off the stall");
      item.append(button);
    }

    // The client sizes its list at 32px a slot; that is the only place the limit shows.
    const slots = Math.round((parseFloat(stall.style.height) || 0) / 32);
    text(count, slots ? `${rows.length} / ${slots}` : String(rows.length));
    const value = computeStallTotal(rows.map((item) => ({
      price: parseStallPrice(item.querySelector(".price")?.textContent),
      amount: parseInt(item.querySelector(".amount_, .amount")?.textContent, 10) || 0,
    })));
    text(total, `${value.toLocaleString("en-US")} z`);
  };

  // Captured on the way down: the client's own OK handler empties the lists.
  listen(vending, "click", (e) => {
    if (!e.target?.closest?.(".btn.sell")) return;
    stallItems.clear();
    for (const item of stall.querySelectorAll(".item")) {
      stallItems.set(item.dataset.index, {
        name: item.querySelector(".name")?.textContent || "",
        price: parseStallPrice(item.querySelector(".price")?.textContent),
      });
    }
  }, true);

  const observer = new MutationObserver(refresh);
  observer.observe(vending, { childList: true, subtree: true, characterData: true });
  api.cleanup(() => {
    observer.disconnect();
    header.remove();
    sourceHead.remove();
    summary.remove();
    vending.querySelectorAll(".moba-vend-name, .moba-vend-add, .moba-vend-remove").forEach((el) => el.remove());
  });
  refresh();
}

export function attachVendingShopEnhancer(root, api) {
  const list = root.querySelector("#vendingshop .content");
  if (!list) return;
  const doc = list.ownerDocument;

  const decorate = () => {
    for (const item of list.querySelectorAll(".item")) {
      const known = stallItems.get(item.dataset.index);
      if (!known || item.querySelector(".moba-vend-name")) continue;
      item.append(
        make(doc, "span", "moba-vend-name", known.name),
        make(doc, "span", "moba-vend-price", `${known.price.toLocaleString("en-US")} z`),
      );
    }
  };

  const observer = new MutationObserver(decorate);
  observer.observe(list, { childList: true });
  api.cleanup(() => {
    observer.disconnect();
    list.querySelectorAll(".moba-vend-name, .moba-vend-price").forEach((el) => el.remove());
  });
  decorate();
}

const VENDING = `:host([data-moba-win="1"][data-moba-split="vending"])`;
const STALL = `:host([data-moba-win="1"][data-moba-split="vendingshop"])`;
const REPORT = `:host([data-moba-win="1"][data-moba-split="vendingreport"])`;

export function buildVendingCss(icons) {
  const shopIcon = icons?.shop ? `url("${icons.shop}")` : "none";
  const closeIcon = icons?.close ? `url("${icons.close}")` : "none";
  const headerBar = `
    box-sizing: border-box !important;
    height: 44px !important;
    min-height: 44px !important;
    padding: 0 12px 0 40px !important;
    background-color: var(--moba-c-titlebar-base-85) !important;
    background-image: ${shopIcon}, var(--moba-t-header-fill-78) !important;
    background-repeat: no-repeat, no-repeat !important;
    background-size: 18px 18px, 100% 100% !important;
    background-position: 14px center, 0 0 !important;
    border: none !important;
    border-bottom: 1px solid var(--moba-c-line-18) !important;
    color: var(--moba-c-titlebar-text) !important;
    font-size: 15px !important;
    font-weight: 700 !important;
  `;
  const rowCard = `
    position: relative !important;
    display: grid !important;
    align-items: center !important;
    gap: 2px 10px !important;
    width: 100% !important;
    height: auto !important;
    min-height: 52px !important;
    flex: 0 0 auto !important;
    box-sizing: border-box !important;
    margin: 0 !important;
    padding: 6px 10px !important;
    border-radius: 12px !important;
    border: 1px solid var(--moba-c-line-20) !important;
    background-color: var(--moba-c-cell-bg-72) !important;
  `;
  const rowIcon = `
    position: static !important;
    grid-column: 1;
    grid-row: 1 / span 2;
    width: 24px !important;
    height: 24px !important;
    margin: 0 !important;
    transform: none !important;
    background-repeat: no-repeat !important;
    background-position: center !important;
  `;
  const listBox = `
    display: flex !important;
    flex-direction: column !important;
    align-content: stretch !important;
    gap: 8px !important;
    width: 100% !important;
    box-sizing: border-box !important;
    padding: 10px 12px !important;
    overflow: hidden auto !important;
    background: transparent !important;
    background-image: none !important;
    border: none !important;
    border-radius: 0 !important;
  `;
  const emptyNote = `
    display: block;
    padding: 24px 0;
    text-align: center;
    font-size: 13px;
    color: var(--moba-c-text-muted);
  `;

  return `
  ${VENDING} #vending {
    display: grid !important;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) !important;
    grid-template-rows: auto minmax(0, 1fr) !important;
    align-items: stretch !important;
    gap: 0 !important;
    height: min(560px, calc(var(--ro-view-height, 100dvh) - 90px)) !important;
    overflow: hidden !important;
    border-radius: 16px !important;
    border: 1.5px solid var(--moba-c-line-34) !important;
    background-color: var(--moba-c-window-base) !important;
    background-image: linear-gradient(170deg, var(--moba-c-surface-top-94), var(--moba-c-surface-bottom-96)) !important;
  }
  ${VENDING} #vending > .moba-vend-header {
    ${headerBar}
    grid-column: 1 / -1;
    display: flex !important;
    flex-direction: row !important;
    align-items: center !important;
    gap: 8px;
    border-radius: 0 !important;
    box-shadow: none !important;
  }
  ${VENDING} .moba-vend-badge {
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 600;
    color: var(--moba-c-text-zeny);
    background: var(--moba-c-zeny-badge-fill);
    border: 1px solid var(--moba-c-zeny-badge-line);
  }
  ${VENDING} .moba-vend-close {
    margin-left: auto;
    width: 32px;
    height: 32px;
    padding: 0;
    border-radius: 9px;
    background: ${closeIcon} center / 14px 14px no-repeat var(--moba-c-close-btn-bg-08);
    border: 1px solid var(--moba-c-line-25);
    cursor: pointer;
  }
  ${VENDING} #vending > .InputWindow,
  ${VENDING} #vending > .OutputWindow {
    min-height: 0 !important;
    height: 100% !important;
    border: none !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    background: transparent !important;
  }
  ${VENDING} #vending > .OutputWindow {
    border-left: 1px solid var(--moba-c-line-18) !important;
    background: var(--moba-c-rail-bg-45) !important;
  }
  ${VENDING} #vending .titlebar,
  ${VENDING} #vending .overlay,
  ${VENDING} #vending .InputWindow > .footer,
  ${VENDING} #vending .nstore,
  ${VENDING} #vending .container br {
    display: none !important;
  }
  ${VENDING} .moba-vend-section {
    padding: 10px 14px 0;
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--moba-c-text-muted);
  }
  ${VENDING} #vending .container {
    flex: 1 1 auto !important;
    min-height: 0 !important;
    display: flex !important;
    flex-direction: column !important;
    padding: 0 !important;
    background: transparent !important;
    border: none !important;
  }
  ${VENDING} #vending .OutputWindow input.shopname {
    flex: 0 0 auto !important;
    width: calc(100% - 24px) !important;
    margin: 10px 12px 0 !important;
  }
  ${VENDING} #vending .InputWindow .content,
  ${VENDING} #vending .content.add_shop {
    ${listBox}
    flex: 1 1 0 !important;
    height: 0 !important;
    min-height: 0 !important;
    max-height: none !important;
  }
  ${VENDING} #vending .InputWindow .content:not(:has(.item))::after {
    content: "Nothing left to add";
    ${emptyNote}
  }
  ${VENDING} #vending .content.add_shop:not(:has(.item))::after {
    content: "Tap Add to put an item on the stall";
    ${emptyNote}
  }
  ${VENDING} #vending .InputWindow .content .item {
    ${rowCard}
    grid-template-columns: 32px minmax(0, 1fr) auto auto !important;
  }
  ${VENDING} #vending .item .icon {
    ${rowIcon}
  }
  ${VENDING} #vending .InputWindow .content .item .amount {
    position: static !important;
    grid-column: 3;
    grid-row: 1;
    font-size: 12px !important;
    color: var(--moba-c-text-soft) !important;
  }
  ${VENDING} #vending .InputWindow .content .item .amount:not(:empty)::before {
    content: "×";
  }
  ${VENDING} .moba-vend-name {
    grid-column: 2;
    grid-row: 1 / span 2;
    min-width: 0;
    font-size: 13px;
    font-weight: 700;
    color: var(--moba-c-text-strong);
  }
  ${VENDING} .moba-vend-add,
  ${VENDING} .moba-vend-remove {
    grid-row: 1 / span 2;
    min-height: 34px;
    min-width: 34px;
    padding: 0 10px;
    border-radius: 9px;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
    background: var(--moba-c-fill-10);
    border: 1px solid var(--moba-c-line-34);
    color: var(--moba-c-text-strong);
  }
  ${VENDING} .moba-vend-add {
    grid-column: 4;
  }
  ${VENDING} .moba-vend-remove {
    grid-column: 4;
    font-size: 18px;
  }
  ${VENDING} #vending .item-container {
    width: 100% !important;
    height: auto !important;
    flex: 0 0 auto !important;
    margin: 0 !important;
  }
  ${VENDING} #vending .item.output {
    ${rowCard}
    grid-template-columns: 32px minmax(0, 1fr) auto auto !important;
  }
  ${VENDING} #vending .item.output .name,
  ${VENDING} #vending .item.output .price,
  ${VENDING} #vending .item.output .amount,
  ${VENDING} #vending .item.output .amount_ {
    position: static !important;
    width: auto !important;
    height: auto !important;
    margin: 0 !important;
  }
  ${VENDING} #vending .item.output .name {
    grid-column: 2;
    grid-row: 1;
    font-size: 13px !important;
    font-weight: 700 !important;
  }
  ${VENDING} #vending .item.output .price {
    grid-column: 2;
    grid-row: 2;
    font-size: 12px !important;
    font-weight: 700 !important;
  }
  ${VENDING} #vending .item.output .amount,
  ${VENDING} #vending .item.output .amount_ {
    grid-column: 3;
    grid-row: 1 / span 2;
    font-size: 12px !important;
    color: var(--moba-c-text-soft) !important;
  }
  ${VENDING} #vending .item.output .amount_ {
    grid-row: 2;
  }
  ${VENDING} #vending .item.output .amount:not(:empty)::before {
    content: "×";
  }
  ${VENDING} .moba-vend-summary {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 4px 12px;
    flex: 0 0 auto;
    padding: 8px 14px;
    border-top: 1px solid var(--moba-c-line-18);
    font-size: 13px;
    color: var(--moba-c-text-soft);
    text-align: right;
  }
  ${VENDING} .moba-vend-summary > :nth-child(odd) {
    text-align: left;
  }
  ${VENDING} .moba-vend-total {
    font-weight: 700;
    color: var(--moba-c-text-zeny);
  }
  ${VENDING} #vending .OutputWindow > .footer {
    flex: 0 0 auto !important;
    flex-direction: row-reverse !important;
    justify-content: flex-start !important;
  }
  ${VENDING} #vending .footer ui-button.sell,
  ${VENDING} #vending .footer ui-button.cancel {
    flex: 1 1 0 !important;
    min-height: 40px !important;
    border-radius: 10px !important;
  }
  ${VENDING} #vending .footer ui-button.sell {
    order: -1;
    background: linear-gradient(180deg, var(--moba-c-primary-from), var(--moba-c-primary-to)) !important;
    border-color: transparent !important;
    color: var(--moba-c-on-primary) !important;
  }
  ${VENDING} #vending .footer ui-button.sell::after {
    content: "Open Stall";
  }

  ${STALL} #vendingshop .titlebar,
  ${REPORT} #VendingReport .titlebar {
    ${headerBar}
    display: flex !important;
    align-items: center !important;
  }
  ${STALL} #vendingshop .titlebar .text,
  ${REPORT} #VendingReport .titlebar .text {
    width: auto !important;
    height: auto !important;
    font-size: 15px !important;
    text-shadow: none !important;
    color: var(--moba-c-titlebar-text) !important;
  }
  ${STALL} #vendingshop .content {
    ${listBox}
    height: auto !important;
    min-height: 96px !important;
    max-height: calc(var(--ro-view-height, 100dvh) - 240px) !important;
  }
  ${STALL} #vendingshop .content .item {
    ${rowCard}
    float: none !important;
    grid-template-columns: 32px minmax(0, 1fr) auto !important;
    cursor: default !important;
  }
  ${STALL} #vendingshop .content .item .icon {
    ${rowIcon}
  }
  ${STALL} #vendingshop .content .item .amount {
    position: static !important;
    grid-column: 3;
    grid-row: 1 / span 2;
    justify-self: end;
    font-size: 13px !important;
  }
  ${STALL} #vendingshop .content .item .count::before {
    content: "×";
  }
  ${STALL} .moba-vend-name {
    grid-column: 2;
    grid-row: 1;
    font-size: 13px;
    font-weight: 700;
    color: var(--moba-c-text-strong);
  }
  ${STALL} .moba-vend-price {
    grid-column: 2;
    grid-row: 2;
    font-size: 12px;
    font-weight: 700;
    color: var(--moba-c-text-zeny);
  }
  ` + phoneOnly(`
  ${VENDING},
  ${STALL},
  ${REPORT} {
    top: calc(var(--ro-view-top, 0px) + 6px) !important;
    max-height: calc(var(--ro-view-height, 100dvh) - 12px) !important;
  }
  ${VENDING} #vending {
    height: calc(var(--ro-view-height, 100dvh) - 12px) !important;
  }
  ${VENDING} #vending > .moba-vend-header,
  ${STALL} #vendingshop .titlebar,
  ${REPORT} #VendingReport .titlebar {
    height: 36px !important;
    min-height: 36px !important;
  }
  ${VENDING} .moba-vend-section {
    padding-top: 4px;
  }
  ${VENDING} .moba-vend-summary {
    padding: 2px 14px;
    font-size: 12px;
  }
  ${VENDING} #vending .InputWindow .content,
  ${VENDING} #vending .content.add_shop {
    padding: 6px 10px !important;
    gap: 6px !important;
  }
  ${VENDING} #vending .InputWindow .content .item,
  ${VENDING} #vending .item.output {
    min-height: 42px !important;
    padding: 3px 8px !important;
  }
  ${STALL} #vendingshop .content {
    min-height: 0 !important;
    max-height: calc(var(--ro-view-height, 100dvh) - 112px) !important;
  }
`);
}
