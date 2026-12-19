/**
 * Interactive Skill Tree controller for `#SkillListV2`.
 * Reads skill positions, levels, and prerequisites from `#SkillListV2 .contentbig`
 * and renders a touch-first Skill Tree with SVG connectors and a Skill Detail Bar.
 */

import { enhanceQuickSlotToolbar } from "./win-helpers.js";
import { SKILL_META } from "./skill-prereqs.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const NODE_STEP_X = 76;
const NODE_STEP_Y = 82;
const NODE_W = 62;
const NODE_H = 62;
const PAD_X = 14;
const PAD_Y = 14;

/** Extract clean, line-broken text from `#SkillDescription .content` (preserving `<br>` and block boundaries). */
function formatDescriptionHtml(contentEl) {
  if (!contentEl) return "";
  const clone = contentEl.cloneNode(true);
  clone.querySelectorAll("br").forEach((br) => br.replaceWith("\n"));
  clone.querySelectorAll("p, div, li, tr").forEach((el) => {
    el.append("\n");
  });
  return (clone.textContent || "")
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/(Max Level:|Skill Form:|Requirement:|Description:)/gi, "\n$1")
    .replace(/(\[(?:Lv|Level)\s*\d+[^\]]*\])/gi, "\n$1")
    .replace(/^\n+/, "")
    .trim();
}

/** Parse "current / max" level numbers from a skill element (and optional mini-list counterpart). */
function parseSkillLevels(skillEl, miniEl, maxLevelById, id, skillInfo) {
  const metaMax = id > 0 ? SKILL_META[id]?.m : 0;
  const candidates = [
    skillEl.querySelector(".level")?.textContent,
    miniEl?.querySelector(".level")?.textContent,
    skillEl.textContent,
  ];
  for (const txt of candidates) {
    if (!txt) continue;
    const m = txt.match(/(\d+)\s*\/\s*(\d+)/);
    if (m) {
      const level = Number(m[1]);
      const parsedMax = Number(m[2]);
      const maxLevel = metaMax || parsedMax || 10;
      if (id > 0 && maxLevel > 0) maxLevelById.set(id, maxLevel);
      return { level, maxLevel };
    }
  }
  const curText =
    skillEl.querySelector(".level .current")?.textContent ||
    miniEl?.querySelector(".level .current")?.textContent ||
    skillEl.querySelector(".level")?.textContent ||
    miniEl?.querySelector(".level")?.textContent ||
    "";
  const single = curText.match(/(\d+)/);
  const level = single ? Number(single[1]) : 0;
  const maxLevel =
    metaMax ||
    (id > 0 ? maxLevelById.get(id) : 0) ||
    Number(skillInfo?.maxLevel || skillInfo?.MaxLv || skillEl.dataset.maxLevel || 0) ||
    10;
  return { level, maxLevel };
}

/** Parse prerequisite list [{ id, level }] from DOM attributes, component API, or static SKILL_META. */
function parsePrerequisites(skillEl, comp) {
  const raw = skillEl.getAttribute("data-prereq") || skillEl.dataset.prereq;
  if (raw) {
    return raw
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const [idStr, lvlStr] = part.split(":");
        return { id: Number(idStr), level: Number(lvlStr || 1) };
      })
      .filter((p) => Number.isFinite(p.id) && p.id > 0);
  }
  const id = Number(skillEl.getAttribute("data-index"));
  const info = Number.isFinite(id) ? comp?.getSkillById?.(id) : null;
  if (Array.isArray(info?.NeedSkillList)) {
    return info.NeedSkillList
      .map((p) => ({ id: Number(p.id ?? p.SKID), level: Number(p.level ?? p.lv ?? 1) }))
      .filter((p) => Number.isFinite(p.id) && p.id > 0);
  }
  const metaReqs = Number.isFinite(id) ? SKILL_META[id]?.r : null;
  if (Array.isArray(metaReqs)) {
    return metaReqs.map(([reqId, reqLv]) => ({ id: reqId, level: reqLv }));
  }
  return [];
}

/** Extract skill nodes and grid dimensions from a `.tab-content` table or 6x7 div grid in `.contentbig`. */
function extractTabTree(tabContent, comp, winEl, maxLevelById, iconSrcById) {
  const nodes = [];
  const byId = new Map();
  let maxRow = 0;
  let maxCol = 0;

  const addSkillNode = (skillEl, row, col) => {
    const id = Number(skillEl.getAttribute("data-index") || 0);
    const meta = id > 0 ? SKILL_META[id] : null;
    const skillInfo = id > 0 ? comp?.getSkillById?.(id) : null;
    const miniEl = id > 0 ? winEl?.querySelector(`.content .skill[data-index="${id}"]`) : null;
    const miniNameEl = miniEl?.querySelector('.name, [class*="name"]');
    const bigNameEl = skillEl.querySelector('.name, [class*="name"]');
    const rawName =
      skillInfo?.name ||
      miniNameEl?.childNodes?.[0]?.textContent ||
      miniNameEl?.textContent ||
      meta?.n ||
      bigNameEl?.childNodes?.[0]?.textContent ||
      bigNameEl?.textContent ||
      `Skill #${id}`;
    const name = String(rawName).trim();
    const { level, maxLevel } = parseSkillLevels(skillEl, miniEl, maxLevelById, id, skillInfo);
    const typeText = (
      skillEl.querySelector(".type, td.type")?.textContent ||
      miniEl?.querySelector(".type, td.type")?.textContent ||
      ""
    ).trim();
    const isPassive =
      Boolean(meta?.p) ||
      skillInfo?.type === 0 ||
      /passive/i.test(typeText) ||
      skillEl.dataset.passive === "1";
    const iconContainer = skillEl.querySelector('.icon, [class*="icon"]') || miniEl?.querySelector('.icon, [class*="icon"]');
    const iconImg = iconContainer?.querySelector("img");
    const rawIconSrc = iconImg?.getAttribute("src") || "";
    if (id > 0 && rawIconSrc) iconSrcById.set(id, rawIconSrc);
    const iconSrc = rawIconSrc || (id > 0 ? iconSrcById.get(id) || "" : "");
    const iconBg = iconContainer?.style.backgroundImage || "";
    const incBtn =
      skillEl.querySelector("button.increase, ui-button.levelup, .btn.levelup, .levelupcontainer button, .levelupcontainer ui-button") ||
      miniEl?.querySelector("button.increase, ui-button.levelup, .btn.levelup, .levelupcontainer button, .levelupcontainer ui-button, .increase");
    const hasIncBtn = Boolean(
      incBtn &&
      incBtn.style.display !== "none" &&
      getComputedStyle(incBtn).display !== "none" &&
      !incBtn.disabled &&
      !incBtn.classList.contains("disabled"),
    );
    const prereqs = parsePrerequisites(skillEl, comp);
    maxRow = Math.max(maxRow, row);
    maxCol = Math.max(maxCol, col);
    const node = {
      id,
      row,
      col,
      name,
      level,
      maxLevel,
      typeText: typeText || (isPassive ? "Passive" : "Active"),
      isPassive,
      desc: String(skillInfo?.description || skillInfo?.desc || "").trim(),
      iconSrc,
      iconBg,
      hasIncBtn,
      prereqs,
      sourceEl: skillEl,
      incBtn,
    };
    nodes.push(node);
    if (id > 0) byId.set(id, node);
  };

  const trRows = [...tabContent.querySelectorAll("tr")];
  if (trRows.length > 0) {
    trRows.forEach((tr, rIdx) => {
      const cells = [...tr.children].filter((el) => el.tagName === "TD" || el.tagName === "TH");
      cells.forEach((td, cIdx) => {
        const skillEl = td.querySelector(".skill[data-index], .skill");
        if (!skillEl) return;
        const row = Number(td.dataset.row ?? skillEl.dataset.row ?? rIdx);
        const col = Number(td.dataset.col ?? skillEl.dataset.col ?? cIdx);
        addSkillNode(skillEl, row, col);
      });
    });
  } else {
    // roBrowserLegacy `.contentbig .tab-content` uses a 6x7 div grid inside first child
    const gridContainer = tabContent.firstElementChild;
    const divRows = gridContainer ? [...gridContainer.children] : [];
    let foundInDivGrid = false;
    divRows.forEach((rowEl, rIdx) => {
      const cells = [...rowEl.children];
      cells.forEach((cellEl, cIdx) => {
        const skillEl = cellEl.matches?.(".skill") ? cellEl : cellEl.querySelector?.(".skill[data-index], .skill");
        if (!skillEl) return;
        foundInDivGrid = true;
        const row = Number(cellEl.dataset?.row ?? skillEl.dataset?.row ?? rIdx);
        const col = Number(cellEl.dataset?.col ?? skillEl.dataset?.col ?? cIdx);
        addSkillNode(skillEl, row, col);
      });
    });
    if (!foundInDivGrid) {
      [...tabContent.querySelectorAll(".skill[data-index], .skill")].forEach((skillEl, idx) => {
        addSkillNode(skillEl, Math.floor(idx / 7), idx % 7);
      });
    }
  }

  return {
    nodes,
    byId,
    cols: Math.max(7, maxCol + 1),
    rows: Math.max(1, maxRow + 1),
  };
}

/** Parse remaining skill points from `.footer .text` or `.skillpoints`. */
function parseSkillPoints(winEl) {
  const txt =
    winEl.querySelector(".footer .text")?.textContent ||
    winEl.querySelector(".skillpoints")?.textContent ||
    "";
  const m = txt.match(/(\d+)/);
  return m ? Number(m[1]) : 0;
}

/** Collect ancestor prerequisite node IDs and edges for a selected node. */
function collectAncestorChain(node, byId) {
  const visited = new Set();
  const edgeKeys = new Set();
  const walk = (curr) => {
    if (!curr) return;
    for (const p of curr.prereqs) {
      const parent = byId.get(p.id);
      if (!parent) continue;
      edgeKeys.add(`${parent.id}->${curr.id}`);
      if (!visited.has(parent.id)) {
        visited.add(parent.id);
        walk(parent);
      }
    }
  };
  walk(node);
  return { ancestorIds: visited, edgeKeys };
}

/** Compute node visual state: locked | unlockable | learned | maxed. */
function computeNodeState(node, byId, skillPoints, allSkillsById = byId) {
  const prereqsMet = node.prereqs.every((p) => {
    const parent = allSkillsById.get(p.id) || byId.get(p.id);
    return !parent || parent.level >= p.level;
  });
  if (node.maxLevel > 0 && node.level >= node.maxLevel) return "maxed";
  if (!prereqsMet) return "locked";
  if (node.hasIncBtn || (skillPoints > 0 && node.level < node.maxLevel)) return "unlockable";
  if (node.level > 0) return "learned";
  return "locked";
}

/**
 * Attach the interactive Skill Tree overlay & Skill Detail Bar to `#SkillListV2`.
 * Leaves legacy `#SkillList` untouched as a flat-card fallback.
 */
export function attachSkillTree(root, api, listen, comp) {
  const winEl = root.querySelector("#SkillListV2");
  if (!winEl) return;

  let viewMode = "tree"; // "tree" | "list"
  let activeTabIndex = -1;
  let selectedSkillId = null;
  let assignOpen = false;
  let assignNotice = "";
  let syncing = false;
  let rafSync = 0;
  const maxLevelById = new Map();
  const iconSrcById = new Map();
  const descById = new Map();
  let pendingDescSkillId = null;
  let lastDescComp = null;
  let lastCapturedDescText = "";

  const tryCaptureDesc = (compArg) => {
    if (compArg) lastDescComp = compArg;
    const targetComp = compArg || lastDescComp;
    if (viewMode !== "tree" || !pendingDescSkillId || !targetComp?.root) return false;
    const contentNode = targetComp.root.querySelector("#SkillDescription .content");
    const text = formatDescriptionHtml(contentNode);
    if (!text) return false;
    // Wait if #SkillDescription still holds the exact previous skill's text (unless it's the same skill)
    if (text === lastCapturedDescText && descById.get(pendingDescSkillId) !== text) return false;
    lastCapturedDescText = text;
    descById.set(pendingDescSkillId, text);
    pendingDescSkillId = null;
    targetComp.root.querySelector(".close")?.click();
    scheduleRender();
    return true;
  };

  const captureSkillDescription = (compArg) => {
    if (viewMode !== "tree" || !pendingDescSkillId || !/^SkillDescription/i.test(compArg?.name || "")) return;
    lastDescComp = compArg;
    let attempts = 0;
    const poll = () => {
      if (!pendingDescSkillId || viewMode !== "tree") return;
      if (tryCaptureDesc(compArg)) return;
      if (++attempts < 12) requestAnimationFrame(poll);
    };
    requestAnimationFrame(poll);
  };
  const offUiAppend = api?.on?.("ui:append", captureSkillDescription);

  // Build header Tree/List toggle button
  const titleBar = winEl.querySelector(".titlebar");
  const titleRight = winEl.querySelector(".titlebar .right");
  if (titleBar) {
    const walker = document.createTreeWalker(titleBar, NodeFilter.SHOW_TEXT);
    const toClear = [];
    let tNode;
    while ((tNode = walker.nextNode())) {
      if (/view\s*skill\s*info/i.test(tNode.nodeValue || "")) toClear.push(tNode);
    }
    toClear.forEach((n) => {
      n.nodeValue = "";
    });
  }
  const modeToggleBtn = document.createElement("button");
  modeToggleBtn.type = "button";
  modeToggleBtn.className = "moba-skill-mode-btn";
  modeToggleBtn.textContent = "List";
  modeToggleBtn.title = "Switch between Skill Tree and List view";
  if (titleRight) {
    titleRight.prepend(modeToggleBtn);
  }

  // Build custom Skill Tree shell inside #SkillListV2 .panel (or winEl)
  const panelEl = winEl.querySelector(".panel") || winEl;
  const footerEl = winEl.querySelector(".footer");

  const shell = document.createElement("div");
  shell.className = "moba-skill-tree-shell";
  shell.innerHTML = `
    <div class="moba-st-tabs" role="tablist"></div>
    <div class="moba-st-workspace">
      <div class="moba-st-canvas-scroll">
        <div class="moba-st-canvas">
          <svg class="moba-st-edges" aria-hidden="true"></svg>
          <div class="moba-st-nodes"></div>
        </div>
      </div>
      <aside class="moba-st-detail" aria-label="Skill Detail Bar">
        <div class="moba-st-detail-empty">Tap a skill node to inspect or upgrade.</div>
      </aside>
    </div>
  `;

  if (footerEl && footerEl.parentElement === panelEl) {
    panelEl.insertBefore(shell, footerEl);
  } else {
    panelEl.appendChild(shell);
  }

  const tabsEl = shell.querySelector(".moba-st-tabs");
  const canvasScrollEl = shell.querySelector(".moba-st-canvas-scroll");
  const canvasEl = shell.querySelector(".moba-st-canvas");
  const edgesSvg = shell.querySelector(".moba-st-edges");
  const nodesEl = shell.querySelector(".moba-st-nodes");
  const detailEl = shell.querySelector(".moba-st-detail");

  const syncModeClasses = () => {
    if (winEl.getAttribute("data-moba-skill-view") !== viewMode) {
      winEl.setAttribute("data-moba-skill-view", viewMode);
    }
    const nextBtnText = viewMode === "tree" ? "List" : "Tree";
    if (modeToggleBtn.textContent !== nextBtnText) {
      modeToggleBtn.textContent = nextBtnText;
    }
    const titleTextEl = winEl.querySelector(".titlebar .left .text");
    const nextTitle = viewMode === "tree" ? "Skill Tree" : "Skill List";
    if (titleTextEl && titleTextEl.textContent !== nextTitle) {
      titleTextEl.textContent = nextTitle;
    }
    const contentEl = winEl.querySelector(".content");
    const bigEl = winEl.querySelector(".contentbig");
    const miniBtn = winEl.querySelector(".titlebar .mini");
    // Always keep roBrowserLegacy in Full Tree (Big) mode so Draft + Apply/Reset works in both Tree and List views.
    if (bigEl && bigEl.style.display === "none" && miniBtn) {
      miniBtn.click();
    }
    if (viewMode === "tree") {
      if (shell.style.display !== "") shell.style.display = "";
      if (contentEl && contentEl.style.display !== "none") contentEl.style.display = "none";
    } else {
      if (shell.style.display !== "none") shell.style.display = "none";
      if (contentEl && contentEl.style.display !== "") contentEl.style.display = "";
      const miniRadios = [...winEl.querySelectorAll(".content .tab-switch-mini")];
      const targetIdx = activeTabIndex >= 0 && activeTabIndex < miniRadios.length ? activeTabIndex : 0;
      if (miniRadios[targetIdx] && !miniRadios[targetIdx].checked) {
        miniRadios[targetIdx].checked = true;
      }
    }
  };

  /** Sync custom `+` Draft buttons in List mode so clicking `+` always routes through `.contentbig` Draft+Apply. */
  const syncListDraftButtons = () => {
    for (const cont of winEl.querySelectorAll(".content .levelupcontainer")) {
      const nativeBtn = cont.querySelector("ui-button.levelup, .btn.levelup, button.increase");
      let mobaBtn = cont.querySelector(".moba-list-lvup");
      const nativeHidden =
        !nativeBtn ||
        nativeBtn.style.display === "none" ||
        nativeBtn.disabled ||
        nativeBtn.classList.contains("disabled");
      if (nativeHidden) {
        if (mobaBtn) mobaBtn.remove();
        continue;
      }
      if (!mobaBtn) {
        mobaBtn = document.createElement("button");
        mobaBtn.type = "button";
        mobaBtn.className = "moba-list-lvup";
        mobaBtn.textContent = "+";
        mobaBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          const skillEl = cont.closest(".skill[data-index]");
          const id = skillEl?.getAttribute("data-index");
          const bigSkill = id ? winEl.querySelector(`.contentbig .skill[data-index="${id}"]`) : null;
          if (!bigSkill) return;
          const contentEl = winEl.querySelector(".content");
          const prevDisp = contentEl ? contentEl.style.display : "";
          if (contentEl) contentEl.style.display = "none";
          const target = bigSkill.querySelector(".icon") || bigSkill;
          target.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
          target.click();
          if (contentEl) contentEl.style.display = prevDisp;
          scheduleRender();
        });
        cont.appendChild(mobaBtn);
      }
    }
  };

  /** Remove any legacy wrapper buttons so native `.footer .btn.reset` and `.btn.apply` are used directly. */
  const syncFooterControls = () => {
    footerEl?.querySelector(".moba-st-footer-actions")?.remove();
  };

  const renderDetailBar = (tree, skillPoints, allSkillsById) => {
    const node = selectedSkillId ? tree.byId.get(selectedSkillId) : null;
    if (!node) {
      detailEl.innerHTML = `<div class="moba-st-detail-empty">Tap a skill node to inspect, upgrade, or assign.</div>`;
      return;
    }

    const state = computeNodeState(node, tree.byId, skillPoints, allSkillsById);
    const missingPrereqs = node.prereqs
      .map((p) => {
        const parent = allSkillsById.get(p.id) || tree.byId.get(p.id);
        const cur = parent ? parent.level : 0;
        const metaName = SKILL_META[p.id]?.n;
        return {
          id: p.id,
          name: parent ? parent.name : metaName || `Skill #${p.id}`,
          tabIndex: parent?.tabIndex ?? activeTabIndex,
          required: p.level,
          current: cur,
          met: cur >= p.level,
        };
      })
      .filter((p) => !p.met);

    const canLevelUp = state === "unlockable" && (node.hasIncBtn || skillPoints > 0);
    const canUseOrAssign = !node.isPassive && node.level > 0;

    const prereqHtml = missingPrereqs.length
      ? `<div class="moba-st-prereqs">
          ${missingPrereqs
            .map(
              (p) => `
              <button type="button" class="moba-st-prereq-chip" data-jump-id="${p.id}">
                Requires ${p.name} Lv.${p.required} (${p.current}/${p.required}) →
              </button>`,
            )
            .join("")}
        </div>`
      : "";

    const assignHtml =
      assignOpen && canUseOrAssign
        ? `<div class="moba-st-orb-picker">
            <span>Bind to Skill Orb:</span>
            ${[0, 1, 2, 3]
              .map((slot) => `<button type="button" class="moba-st-orb-btn" data-orb-slot="${slot}">F${slot + 1}</button>`)
              .join("")}
          </div>`
        : assignNotice
          ? `<div class="moba-st-orb-notice">${assignNotice}</div>`
          : "";

    const descText = descById.get(node.id) || node.desc || "";
    const allPrereqSummary = node.prereqs.length
      ? node.prereqs
          .map((p) => {
            const parent = allSkillsById.get(p.id) || tree.byId.get(p.id);
            const cur = parent ? parent.level : 0;
            const pName = parent ? parent.name : SKILL_META[p.id]?.n || `Skill #${p.id}`;
            const met = cur >= p.level;
            return `<div class="moba-st-desc-req ${met ? "is-met" : "is-unmet"}">${met ? "✓" : "•"} ${pName} Lv.${p.level} (${cur}/${p.level})</div>`;
          })
          .join("")
      : `<div class="moba-st-desc-req is-met">No prerequisites</div>`;

    const descHtml = `
      <div class="moba-st-detail-desc">
        <div class="moba-st-desc-title">Skill Info</div>
        <div class="moba-st-desc-reqs">${allPrereqSummary}</div>
        ${
          descText
            ? `<div class="moba-st-desc-body"></div>`
            : `<div class="moba-st-desc-hint">Tap <b>Info</b> to load full skill description here.</div>`
        }
      </div>
    `;

    detailEl.innerHTML = `
      <div class="moba-st-detail-head">
        <div class="moba-st-detail-icon"></div>
        <div class="moba-st-detail-meta">
          <div class="moba-st-detail-name"></div>
          <div class="moba-st-detail-sub">
            <span class="moba-st-detail-lvl">Lv. ${node.level}/${node.maxLevel}</span>
            <span class="moba-st-detail-type">${node.typeText}</span>
            <span class="moba-st-state-pill is-${state}">${state.toUpperCase()}</span>
          </div>
        </div>
      </div>
      ${prereqHtml}
      <div class="moba-st-detail-actions">
        ${state !== "maxed" ? `<button type="button" class="moba-st-btn is-primary" data-act="levelup" ${canLevelUp ? "" : "disabled"}>+1 Level</button>` : ""}
        <button type="button" class="moba-st-btn" data-act="info">Info</button>
        ${
          !node.isPassive
            ? `<button type="button" class="moba-st-btn" data-act="use" ${canUseOrAssign ? "" : "disabled"}>Use</button>
               <button type="button" class="moba-st-btn ${assignOpen ? "is-active" : ""}" data-act="assign" ${canUseOrAssign ? "" : "disabled"}>Assign</button>`
            : ""
        }
      </div>
      ${assignHtml}
      ${descHtml}
    `;

    detailEl.querySelector(".moba-st-detail-name").textContent = node.name;
    const descBodyEl = detailEl.querySelector(".moba-st-desc-body");
    if (descBodyEl) descBodyEl.textContent = descText;
    const dIcon = detailEl.querySelector(".moba-st-detail-icon");
    if (node.iconSrc) {
      const img = document.createElement("img");
      img.src = node.iconSrc;
      img.alt = "";
      dIcon.appendChild(img);
    } else if (node.iconBg) {
      dIcon.style.backgroundImage = node.iconBg;
    }

    detailEl.querySelectorAll("[data-jump-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const jumpId = Number(btn.dataset.jumpId);
        const targetInfo = allSkillsById.get(jumpId);
        if (targetInfo && typeof targetInfo.tabIndex === "number" && targetInfo.tabIndex !== activeTabIndex) {
          activeTabIndex = targetInfo.tabIndex;
        }
        selectedSkillId = jumpId;
        assignOpen = false;
        assignNotice = "";
        renderAll();
      });
    });

    detailEl.querySelector('[data-act="levelup"]')?.addEventListener("click", () => {
      // In Full Tree (Big) mode, roBrowserLegacy handles draft level-up on `.contentbig .skill` / `.icon`.
      const bigTarget =
        node.sourceEl.querySelector(".icon") ||
        node.sourceEl.querySelector(".name") ||
        node.sourceEl;
      const bigEl = winEl.querySelector(".contentbig");
      if (bigEl && bigEl.style.display !== "none" && bigTarget) {
        bigTarget.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
        bigTarget.click();
      } else {
        const miniBtnTarget =
          node.incBtn ||
          winEl.querySelector(`.content .skill[data-index="${node.id}"] .btn.levelup, .content .skill[data-index="${node.id}"] .levelupcontainer button, .content .skill[data-index="${node.id}"] .levelupcontainer ui-button`);
        if (miniBtnTarget) {
          miniBtnTarget.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
          miniBtnTarget.click();
        }
      }
      scheduleRender();
    });

    detailEl.querySelector('[data-act="info"]')?.addEventListener("click", () => {
      pendingDescSkillId = node.id;
      const target =
        winEl.querySelector(`.content .skill[data-index="${node.id}"] .icon, .content .skill[data-index="${node.id}"] .name`) ||
        node.sourceEl.querySelector(".icon, .name") ||
        node.sourceEl;
      target.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
    });

    detailEl.querySelector('[data-act="use"]')?.addEventListener("click", () => {
      const target = node.sourceEl.querySelector(".icon, .name") || node.sourceEl;
      target.dispatchEvent(new MouseEvent("dblclick", { bubbles: true, cancelable: true }));
    });

    detailEl.querySelector('[data-act="assign"]')?.addEventListener("click", () => {
      assignOpen = !assignOpen;
      renderDetailBar(tree, skillPoints, allSkillsById);
    });

    detailEl.querySelectorAll("[data-orb-slot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slot = Number(btn.dataset.orbSlot);
        api?.actions?.perform?.("shortcut:assign", { slot, kind: "skill", id: node.id });
        assignOpen = false;
        assignNotice = `Assigned to Skill Orb F${slot + 1} ✓`;
        renderDetailBar(tree, skillPoints, allSkillsById);
      });
    });
  };

  const renderAll = () => {
    if (syncing) return;
    syncing = true;
    try {
      syncModeClasses();
      syncFooterControls();
      syncListDraftButtons();
      enhanceQuickSlotToolbar(root, listen);

      // Normalize mini radio group name so list mode works cleanly when toggled
      for (const r of winEl.querySelectorAll(".tab-switch-mini")) {
        if (r.name === "css-tabs") r.name = "css-tabs-mini";
      }

      const bigTabs = [...winEl.querySelectorAll(".contentbig .tab")];
      const miniTabs = [...winEl.querySelectorAll(".content .tab-mini")];
      const tabContainers = bigTabs.length > 0 ? bigTabs : miniTabs;

      if (activeTabIndex < 0) {
        const checkedIdx = tabContainers.findIndex((t) => t.querySelector(".tab-switch:checked, .tab-switch-mini:checked"));
        activeTabIndex = checkedIdx >= 0 ? checkedIdx : 0;
      }
      if (activeTabIndex >= tabContainers.length) activeTabIndex = 0;

      // Render job tabs
      tabsEl.innerHTML = "";
      tabContainers.forEach((tabEl, idx) => {
        const label =
          tabEl.querySelector(".tab-label, .tab-label-mini")?.textContent?.trim() ||
          `Job ${idx + 1}`;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `moba-st-tab ${idx === activeTabIndex ? "is-active" : ""}`;
        btn.textContent = label;
        btn.addEventListener("click", () => {
          activeTabIndex = idx;
          selectedSkillId = null;
          assignOpen = false;
          const radio = tabEl.querySelector(".tab-switch, .tab-switch-mini");
          if (radio) radio.click();
          renderAll();
        });
        tabsEl.appendChild(btn);
      });

      const activeContainer = tabContainers[activeTabIndex];
      const tabContent = activeContainer?.querySelector(".tab-content, .tab-content-mini");
      if (!tabContent) {
        nodesEl.innerHTML = "";
        edgesSvg.innerHTML = "";
        detailEl.innerHTML = `<div class="moba-st-detail-empty">No skill tree data available.</div>`;
        return;
      }

      const tree = extractTabTree(tabContent, comp, winEl, maxLevelById, iconSrcById);
      const allSkillsById = new Map();
      tabContainers.forEach((tEl, tIdx) => {
        const tContent = tEl.querySelector(".tab-content, .tab-content-mini");
        if (!tContent) return;
        const tTree = tIdx === activeTabIndex ? tree : extractTabTree(tContent, comp, winEl, maxLevelById, iconSrcById);
        for (const [id, n] of tTree.byId.entries()) {
          if (!allSkillsById.has(id)) allSkillsById.set(id, { ...n, tabIndex: tIdx });
        }
      });
      const skillPoints = parseSkillPoints(winEl);

      // Keep selection valid for active tab
      if (selectedSkillId && !tree.byId.has(selectedSkillId)) {
        selectedSkillId = null;
        assignOpen = false;
      }

      const canvasW = PAD_X * 2 + (tree.cols - 1) * NODE_STEP_X + NODE_W;
      const canvasH = PAD_Y * 2 + (tree.rows - 1) * NODE_STEP_Y + NODE_H;
      canvasEl.style.width = `${canvasW}px`;
      canvasEl.style.height = `${canvasH}px`;
      edgesSvg.setAttribute("viewBox", `0 0 ${canvasW} ${canvasH}`);
      edgesSvg.setAttribute("width", String(canvasW));
      edgesSvg.setAttribute("height", String(canvasH));

      const selectedNode = selectedSkillId ? tree.byId.get(selectedSkillId) : null;
      const { edgeKeys: highlightedEdges } = selectedNode
        ? collectAncestorChain(selectedNode, tree.byId)
        : { edgeKeys: new Set() };

      // Render SVG prerequisite edges
      edgesSvg.innerHTML = "";
      for (const node of tree.nodes) {
        for (const p of node.prereqs) {
          const parent = tree.byId.get(p.id);
          if (!parent) continue;
          const x1 = PAD_X + parent.col * NODE_STEP_X + NODE_W / 2;
          const y1 = PAD_Y + parent.row * NODE_STEP_Y + NODE_H / 2;
          const x2 = PAD_X + node.col * NODE_STEP_X + NODE_W / 2;
          const y2 = PAD_Y + node.row * NODE_STEP_Y + NODE_H / 2;
          const midY = (y1 + y2) / 2;
          const path = document.createElementNS(SVG_NS, "path");
          path.setAttribute("d", `M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}`);
          const met = parent.level >= p.level;
          const isHi = highlightedEdges.has(`${parent.id}->${node.id}`);
          path.setAttribute("class", `moba-st-edge ${met ? "is-met" : "is-locked"} ${isHi ? "is-highlighted" : ""}`);
          edgesSvg.appendChild(path);
        }
      }

      // Render HTML Skill Nodes
      nodesEl.innerHTML = "";
      for (const node of tree.nodes) {
        const state = computeNodeState(node, tree.byId, skillPoints, allSkillsById);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `moba-st-node is-${state} ${node.id === selectedSkillId ? "is-selected" : ""}`;
        btn.style.left = `${PAD_X + node.col * NODE_STEP_X}px`;
        btn.style.top = `${PAD_Y + node.row * NODE_STEP_Y}px`;
        btn.style.width = `${NODE_W}px`;
        btn.style.height = `${NODE_H}px`;
        btn.dataset.skillId = String(node.id);
        btn.title = node.name;

        const iconBox = document.createElement("span");
        iconBox.className = "moba-st-node-icon";
        if (node.iconSrc) {
          const img = document.createElement("img");
          img.src = node.iconSrc;
          img.alt = "";
          iconBox.appendChild(img);
        } else if (node.iconBg) {
          iconBox.style.backgroundImage = node.iconBg;
        }
        btn.appendChild(iconBox);

        const badge = document.createElement("span");
        badge.className = "moba-st-node-lvl";
        badge.textContent = state === "maxed" ? "MAX" : `${node.level}/${node.maxLevel}`;
        btn.appendChild(badge);

        if (state === "locked") {
          const lock = document.createElement("span");
          lock.className = "moba-st-node-lock";
          lock.textContent = "🔒";
          btn.appendChild(lock);
        }

        btn.addEventListener("click", () => {
          selectedSkillId = node.id;
          assignOpen = false;
          assignNotice = "";
          renderAll();
          if (!descById.has(node.id) && !node.desc) {
            pendingDescSkillId = node.id;
            const target =
              winEl.querySelector(`.content .skill[data-index="${node.id}"] .icon, .content .skill[data-index="${node.id}"] .name`) ||
              node.sourceEl.querySelector(".icon, .name") ||
              node.sourceEl;
            target.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
          }
        });

        nodesEl.appendChild(btn);
      }

      renderDetailBar(tree, skillPoints, allSkillsById);
    } finally {
      syncing = false;
    }
  };

  const scheduleRender = () => {
    if (rafSync) return;
    rafSync = requestAnimationFrame(() => {
      rafSync = 0;
      renderAll();
    });
  };

  listen(modeToggleBtn, "click", () => {
    viewMode = viewMode === "tree" ? "list" : "tree";
    pendingDescSkillId = null;
    syncModeClasses();
  });

  // Make the entire card tap-to-select in List mode (excluding level-up buttons).
  listen(root, "click", (e) => {
    if (viewMode !== "list") return;
    if (e.target?.closest?.(".levelupcontainer, button, ui-button")) return;
    const card = e.target?.closest?.(".content .skill");
    if (!card || e.target?.closest?.("td.selectable")) return;
    const selectable = card.querySelector("td.selectable");
    if (selectable) selectable.click();
  }, true);

  const obs = new MutationObserver((mutations) => {
    if (syncing) return;
    const hasExternalChange = mutations.some((m) => {
      const t = m.target;
      const el = t?.nodeType === 1 ? t : t?.parentElement;
      if (!el) return false;
      // Only react to changes inside the underlying roBrowser skill containers or footer text
      return Boolean(el.closest?.(".contentbig, .content, .footer .text"));
    });
    if (hasExternalChange) scheduleRender();
  });
  const bigTarget = winEl.querySelector(".contentbig");
  const contentTarget = winEl.querySelector(".content");
  const footerTextTarget = winEl.querySelector(".footer .text");
  for (const target of [bigTarget, contentTarget, footerTextTarget]) {
    if (target) obs.observe(target, { childList: true, subtree: true, characterData: true, attributeFilter: ["src"] });
  }

  api.cleanup(() => {
    obs.disconnect();
    if (typeof offUiAppend === "function") offUiAppend();
    if (rafSync) cancelAnimationFrame(rafSync);
    modeToggleBtn.remove();
    shell.remove();
  });

  renderAll();
}
