// Harness mocks for the refining Windows that harness.html does not build itself: Refine, Grade
// Enhancement (the client calls it EnchantGrade) and Enchant. Each starts hidden. The structure is
// what the client's templates give these Windows, so the mod's own CSS and enhancers have something
// to work on; the item art is stood in for by plain glyphs, never by game assets.

// Layout the client's own CSS gives these parts and the mocks leave out.
const CLIENT_CSS = `<style>
  .icon { display: inline-block; width: 24px; height: 24px; font-size: 18px; text-align: center; }
  .item { display: inline-block; }
  .titlebar { display: flex; align-items: center; justify-content: space-between; }
  .slot_board, .slot_list { position: relative; }
  .slot_entry { position: absolute; }
</style>`;

const material = (index, glyph, count) =>
  `<div class="mat_overlay"><div class="item" data-index="${index}"><div class="icon">${glyph}</div><div class="mat_count">${count}</div></div></div>`;

const REFINE = `${CLIENT_CSS}
<div id="Refine" class="ui-component-root">
  <div class="titlebar"><div class="left"><span class="text">Refine</span></div><div class="right"><ui-button class="close"></ui-button></div><div class="clear"></div></div>
  <div class="panel"><div class="image-container">
    <div class="success">Success chance <span class="number">60%</span></div>
    <div class="materials">${material(11, "◆", "12/1")}${material(12, "◇", "3/1")}<div class="bsb_overlay"><div class="item" data-index="13"><div class="icon">✦</div><div class="mat_count">2/1</div></div></div></div>
    <div class="item_to_refine"><div class="item" data-index="21"><div class="icon">⚔</div></div></div>
    <div class="item_to_refine_name">+7 Slayer [3]</div>
    <div class="selected_materials"><div class="selected_mat"><div class="item"><div class="icon">◆</div></div></div><div class="bsb_selected"></div></div>
    <div class="refine_button"><div class="refine_enabled"></div><div class="refine_text">Refine</div><div class="refine_zeny">20,000 z</div></div>
    <div class="back_button" style="display:none"><div class="back_success">Back</div></div>
    <div class="refine_cont" style="display:none"><div class="refine_text_cont">Continue</div></div>
  </div></div>
  <div class="footer"><div class="some_notifs"><span class="info_msg">Choose the material to refine with.</span></div><button class="cancel" type="button"></button></div>
</div>`;

const GRADE = `${CLIENT_CSS}
<div id="EnchantGrade" class="ui-component-root"><div class="container">
  <div class="left_panel">
    <div class="titlebar"><button class="close_btn" type="button"></button></div>
    <div class="grade_tank_container"><div class="probability">65%</div><div class="enchant_container"><div class="item" data-index="31"><div class="icon">🛡</div></div></div></div>
    <div class="grade-wheel"></div>
  </div>
  <div class="right_panel">
    <div class="notification_container"><div><span style="color:#de0808">The grade may be lost on failure.</span></div><div><span style="color:#00ef5a">Safe with a Blessing.</span></div></div>
    <div class="materials_container">
      <div class="material_slot" data-index="1"><div class="item"><div class="icon">◆</div></div>Grade Stone 4/1</div>
      <div class="material_slot" data-index="2" data-breakable="1"><div class="item"><div class="icon">◇</div></div>Grade Dust 9/3</div>
      <div class="material_slot"></div>
    </div>
    <div class="additional_materials"><div class="BED_container"><div class="item"><div class="icon">✦</div></div>Blessing x<span class="additonal_mat_amount">0</span></div><div class="chance_panel"><button class="add_material_btn" type="button"></button><button class="remove_material_btn" type="button"></button></div></div>
    <div class="zeny_cost_container">40,000</div>
  </div>
  <div class="footer"><button class="start_grade" type="button"></button></div>
</div></div>`;

const itemEntry = (index, name, active) =>
  `<div class="item_entry${active ? " active" : ""}" data-index="${index}"><div class="item_slot">⚔</div><div class="item_info"><span class="item_name">${name}</span></div></div>`;
const enchantEntry = (name, sub, active) =>
  `<div class="enchant_entry${active ? " active" : ""}" data-name="${name}"><div class="entry_text"><div class="entry_name">${name}</div><div class="entry_sub">${sub}</div></div></div>`;

const ENCHANT = `${CLIENT_CSS}
<div id="Enchant" class="ui-component-root"><div class="container">
  <div class="titlebar"><div class="left"><span class="text">Enchant</span></div><div class="right"><button class="base close" type="button"></button></div><div class="clear"></div></div>
  <div class="item_list">${itemEntry(41, "Mage Hat [1]", true)}${itemEntry(42, "Sword of Calamity [2]")}${itemEntry(43, "Ring of Wisdom [1]")}</div>
  <div class="action_tabs"><button class="tab active" data-action="normal" type="button">Normal</button><button class="tab" data-action="perfect" type="button">Perfect</button><button class="tab" data-action="upgrade" type="button">Upgrade</button><button class="tab disabled" data-action="reset" type="button">Reset</button></div>
  <div class="slot_board"><div class="preview_item"></div><div class="slot_list">
    <div class="slot_empty" style="display:none">No slots</div>
    <div class="slot_entry empty active" data-slot="0"></div><div class="slot_entry empty" data-slot="1"></div><div class="slot_entry locked" data-slot="2"></div><div class="slot_entry locked" data-slot="3"></div>
  </div></div>
  <div class="enchant_list">${enchantEntry("STR +3", "Rate 80%", true)}${enchantEntry("AGI +3", "Rate 80%")}${enchantEntry("DEX +3", "Rate 80%")}${enchantEntry("Max HP +300", "Rate 60%")}${enchantEntry("Max SP +30", "Rate 60%")}</div>
  <div class="materials_panel"><div class="material_list"><div class="material"><div class="icon">◆</div><span class="count">3/1</span></div></div></div>
  <div class="cost_panel"><div class="zeny_cost">100,000</div></div>
  <div class="status"></div>
  <button class="action_btn" type="button" title="Enchant"></button>
  <div class="caution"></div>
</div></div>`;

export function mountRefiningMocks({ createShadowComp, toggleWindow }) {
  const bar = document.getElementById("dev-bar");
  const comps = {};
  for (const [name, html] of [
    ["Refine", REFINE],
    ["EnchantGrade", GRADE],
    ["Enchant", ENCHANT],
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

  comps.Refine.root.querySelector("ui-button.close").addEventListener("click", () => toggleWindow("Refine", false));
  comps.EnchantGrade.root.querySelector(".close_btn").addEventListener("click", () => toggleWindow("EnchantGrade", false));
  comps.Enchant.root.querySelector(".titlebar .close").addEventListener("click", () => toggleWindow("Enchant", false));

  // The client would price a payable material; the mod then reads the button as ready.
  const grade = comps.EnchantGrade.root.querySelector("#EnchantGrade");
  new MutationObserver(() => {
    if (grade.dataset.mobaReady !== "1") grade.dataset.mobaReady = "1";
  }).observe(grade, { attributes: true, attributeFilter: ["data-moba-ready"] });
}
