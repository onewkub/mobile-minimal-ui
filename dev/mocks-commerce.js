// Harness mocks for the NPC and commerce Windows that harness.html does not build itself:
// NPC Dialogue, NPC Store, the vending windows and Mail (RODEX). Each starts hidden.

// The client draws these as black text on white, and server color codes are written for that.
const CLIENT_CSS = `<style>.content, .middle, .content-text { color: #000; }</style>`;

const NPC_BOX = `${CLIENT_CSS}
<div id="NpcBox"><div class="border">
  <div class="content">
    <span style="color:#0000ff">[Kafra Employee]</span><br>
    Welcome to Kafra Services. Storage costs <span style="color:#ff0000">40 Zeny</span>,
    and members get <span style="color:#008000">free teleport</span> to
    <span style="color:#800080">Prontera</span> and <span style="color:#8b4513">Payon</span>.<br>
    <span style="color:#000000">Please choose a service.</span> <span style="color:#777777">(Ticket holders first.)</span>
  </div>
  <div class="btns"><button class="btn next" type="button"></button><button class="btn close" type="button" style="display:none"></button></div>
</div></div>`;

const NPC_MENU = `${CLIENT_CSS}
<div id="NpcMenu"><div class="container">
  <div class="middle">
    <div class="title">Where would you like to go?</div>
    <div class="content">
      <div data-index="1" class="selected">Use Storage</div>
      <div data-index="2"><span style="color:#0000ff">Teleport Service</span></div>
      <div data-index="3"><span style="color:#ff0000">Cancel membership</span></div>
    </div>
  </div>
  <button class="btn cancel" type="button"></button><button class="btn ok" type="button"></button>
</div></div>`;

const storeItem = (index, name, price) =>
  `<div class="item" data-index="${index}"><div class="icon">🧪</div><div class="name">${name}</div><div class="price">${price} Z</div><div class="amount"></div></div>`;

const NPC_STORE = `
<div class="ui-component-root"><div id="NpcStore">
  <div class="InputWindow">
    <div class="titlebar"><span class="text"><span class="WinBuy">Buy</span><span class="WinSell" style="display:none">Sell</span></span></div>
    <div class="container"><div class="content">
      ${storeItem(0, "Red Potion", "50")}${storeItem(1, "Butterfly Wing", "300")}${storeItem(2, "Arrow Quiver", "1,200")}
    </div></div>
  </div>
  <div class="OutputWindow">
    <div class="content"></div>
    <div class="footer"><span class="total">0</span><button class="btn buy" type="button">Buy</button><button class="btn cancel" type="button">Cancel</button></div>
  </div>
</div></div>`;

const vendRow = (name, amount, price) =>
  `<tr><td class="name">${name}</td><td class="amount">${amount}</td><td>${price} z</td></tr>`;

const VENDING_SHOP = `
<div id="vendingshop">
  <div class="titlebar"><div class="left"><span class="text">Aria's Potion Stall</span></div><div class="right"><button class="base close" type="button"></button></div></div>
  <div class="panel"><div class="content"><table>${vendRow("Red Potion", 120, "450")}${vendRow("Blue Potion", 30, "5,000")}</table></div></div>
  <div class="footer"><button class="btn" type="button">Close Shop</button></div>
</div>`;

const vendingSide = (cls, title) => `
  <div class="${cls}">
    <div class="titlebar"><div class="left"><span class="text">${title}</span></div></div>
    <div class="container">
      <input class="shopname" type="text" value="Aria's Potion Stall">
      <div class="content"><table>${vendRow("Red Potion", 120, "450")}${vendRow("Blue Potion", 30, "5,000")}</table></div>
    </div>
    <div class="footer ${cls}"><span>Total 204,000 z</span><button class="btn ok" type="button">OK</button><button class="btn cancel" type="button">Cancel</button></div>
  </div>`;

const VENDING = `<div id="vending">${vendingSide("WinSell", "Cart Items")}${vendingSide("WinBuy", "Buying Store")}</div>`;

const CART_ITEMS = `
<div id="cartitems">
  <div class="titlebar"><div class="left"><span class="text">Pushcart</span></div><div class="right"><button class="base close" type="button"></button></div></div>
  <div class="panel"><div class="content"><table>${vendRow("Red Potion", 120, "450")}${vendRow("Jellopy", 999, "3")}</table></div></div>
  <div class="footer"><span class="cnt">2 / 100</span><span class="wt">840 / 8000</span><button type="button">Close</button></div>
</div>`;

const mail = (id, title, sender, image, content, expire) => `
  <li class="mail-item">
    <div class="mail-image" data-background="${image}"></div>
    <div class="mail-content" data-background="${content}"></div>
    <div class="mail-text"><div class="title"><span class="text" id="mail_${id}">${title}</span></div><div class="sender"><span class="text" id="sender_${id}" sender="${sender}">${sender}</span></div></div>
    <div class="expire-days">${expire}</div>
  </li>`;

const RODEX = `
<div id="Rodex"><div class="body">
  <div class="titlebar"><button class="close" type="button"></button></div>
  <div class="iconbar"><button class="refresh" type="button"></button><button class="write" type="button"></button></div>
  <div class="rodex-list"><ul class="mail-list">
    ${mail(1, "Event reward", "GM_Support", "mail_received", "icon_zeny_n_item", "14d")}
    ${mail(2, "Potions as promised", "Aria_HP", "mail_read", "icon_item", "6d")}
    ${mail(3, "See you at the War of Emperium", "Leonard", "mail_read", "icon_none", "3d")}
  </ul></div>
  <div class="footer"><button class="previous-page" type="button"></button><button class="next-page" type="button"></button><button class="retrieve-all" type="button"></button></div>
</div></div>`;

const READ_RODEX = `
<div id="ReadRodex">
  <div class="sender"><span class="name">GM_Support</span></div>
  <div class="title"><span class="title-text">Event reward</span></div>
  <div class="content"><div class="content-text">Thank you for joining the event.
Your reward is attached below.</div></div>
  <div class="zeny"><span class="value">50,000</span><button class="get-zeny" type="button"></button></div>
  <div class="items"><div class="item-list"><div class="item"><div class="icon"></div><span class="amount">10</span></div></div><button class="get-content" type="button"></button></div>
  <div class="footer"><button class="reply" type="button"></button><button class="delete" type="button"></button></div>
</div>`;

const WRITE_RODEX = `
<div id="WriteRodex">
  <div class="titlebar"><button class="close" type="button"></button></div>
  <input class="name"><button class="validate-name" type="button"></button><input class="title-text"><textarea class="content-text"></textarea>
  <div class="zeny"><input class="value"><span class="character-zeny">2,450,000</span></div>
  <div class="items"><div class="item-list"><div class="item"><div class="icon"></div><span class="amount">5</span><span class="name">Red Potion</span></div></div></div>
  <div class="footer"><button class="send" type="button"></button></div>
</div>`;

export function mountCommerceMocks({ createShadowComp, toggleWindow }) {
  const bar = document.getElementById("dev-bar");
  const comps = {};
  for (const [name, html] of [
    ["NpcBox", NPC_BOX],
    ["NpcMenu", NPC_MENU],
    ["NpcStore", NPC_STORE],
    ["VendingShop", VENDING_SHOP],
    ["Vending", VENDING],
    ["CartItems", CART_ITEMS],
    ["Rodex", RODEX],
    ["ReadRodex", READ_RODEX],
    ["WriteRodex", WRITE_RODEX],
  ]) {
    comps[name] = createShadowComp(name, html);
    comps[name].host.style.display = "none";
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = name;
    button.dataset.toggle = name;
    button.className = "off";
    button.addEventListener("click", () => toggleWindow(name));
    bar?.appendChild(button);
  }

  // Just enough of the client for the store stepper and the inbox to respond.
  const store = comps.NpcStore.root;
  store.querySelector(".InputWindow .content").addEventListener("dblclick", (e) => {
    const item = e.target.closest(".item");
    const cart = store.querySelector(".OutputWindow .content");
    if (item && !cart.querySelector(`[data-index="${item.dataset.index}"]`)) {
      const copy = document.createElement("div");
      copy.className = "item";
      copy.dataset.index = item.dataset.index;
      copy.textContent = item.querySelector(".name").textContent;
      cart.appendChild(copy);
    }
  });
  comps.Rodex.root.querySelector(".mail-list").addEventListener("click", () => toggleWindow("ReadRodex", true));
  comps.Rodex.root.querySelector(".iconbar .write").addEventListener("click", () => toggleWindow("WriteRodex", true));
}
