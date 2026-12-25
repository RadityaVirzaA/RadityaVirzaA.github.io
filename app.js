// Separated Top-Bottom Architecture Controller
// Zone 1: Sculpted Three.js Armillary + Monolith 3D Stage (pauses off-screen via IntersectionObserver)
// Zone 2: Solid Surface + Option B 2.5D Layered Deck + Live Interactive Labs + Dedicated Project Pages

const CHAPTERS = ["overview", "identity", "export", "idx", "radar", "ventures"];
const LAB_META = {
  export:   { eyebrow: "LAB 01 · EXPORT TRADE TOOLING", title: "Export Copilot ID" },
  idx:      { eyebrow: "LAB 02 · MARKET INTELLIGENCE", title: "IDX Macro & Commodity Brief" },
  radar:    { eyebrow: "LAB 03 · SCHEDULED AI PIPELINE", title: "Seminar Radar AI" },
  ventures: { eyebrow: "LAB 04 · REAL-WORLD OPERATIONS", title: "Ventures, Experience & Notes" },
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const isHomePage = Boolean(document.getElementById("sceneCanvas"));

let activeChapter = "overview";
let threeThemeSync = null;

// =========================================================
// 1. LIVE JAKARTA CLOCK
// =========================================================
function updateClock() {
  const el = document.getElementById("jakartaClock");
  if (!el) return;
  try {
    const t = new Date().toLocaleTimeString("en-GB", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    el.textContent = `Depok, ID · ${t} WIB`;
  } catch (_) {
    el.textContent = "Depok, ID · WIB";
  }
}

// =========================================================
// 2. THEME TOGGLE (WARM OBSIDIAN DARK <-> SUNLIT GALLERY LIGHT)
// =========================================================
const themeBtn = document.getElementById("themeBtn");

function applyTheme(theme) {
  const isLight = theme === "light";
  if (isLight) {
    document.documentElement.setAttribute("data-theme", "light");
    if (themeBtn) themeBtn.textContent = "Dark";
  } else {
    document.documentElement.removeAttribute("data-theme");
    if (themeBtn) themeBtn.textContent = "Light";
  }
  if (typeof threeThemeSync === "function") threeThemeSync(isLight);
  try { localStorage.setItem("rv_mix_theme", theme); } catch (_) {}
}

const savedTheme = (() => {
  try { return localStorage.getItem("rv_mix_theme"); } catch (_) { return null; }
})();
if (savedTheme === "light") applyTheme("light");

themeBtn?.addEventListener("click", () => {
  const isLight = document.documentElement.getAttribute("data-theme") === "light";
  applyTheme(isLight ? "dark" : "light");
});

// =========================================================
// 3. HOME CHAPTER NAVIGATION, HASH NORMALIZATION & RAIL SYNC
// =========================================================
function setActiveChapterUI(chapter, syncHash = false) {
  if (!CHAPTERS.includes(chapter)) chapter = "overview";
  activeChapter = chapter;

  document.querySelectorAll("[data-chapter]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.chapter === chapter);
  });

  if (syncHash && isHomePage && window.location.hash !== `#${chapter}`) {
    try { history.replaceState(null, "", `#${chapter}`); } catch (_) {}
  }
}

function goToChapter(chapter, instant = false) {
  if (!CHAPTERS.includes(chapter)) chapter = "overview";
  const target = document.getElementById(chapter);
  if (target) {
    target.scrollIntoView({ behavior: (instant || prefersReducedMotion) ? "auto" : "smooth", block: "start" });
  }
  setActiveChapterUI(chapter, true);
}

if (isHomePage) {
  document.querySelectorAll("[data-chapter]").forEach((btn) => {
    btn.addEventListener("click", () => goToChapter(btn.dataset.chapter, false));
  });
  document.querySelectorAll("[data-chapter-link]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      goToChapter(link.dataset.chapterLink, false);
    });
  });

  function handleInitialOrChangedHash(isInitial = false) {
    const raw = (window.location.hash || "").replace("#", "").trim().toLowerCase();
    if (!raw) {
      setActiveChapterUI("overview", false);
      return;
    }
    if (CHAPTERS.includes(raw)) {
      if (isInitial) {
        setActiveChapterUI(raw, false);
        if (raw !== "overview") setTimeout(() => goToChapter(raw, true), 40);
      } else {
        goToChapter(raw, true);
      }
    } else {
      try { history.replaceState(null, "", "#overview"); } catch (_) {}
      setActiveChapterUI("overview", false);
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }

  window.addEventListener("hashchange", () => handleInitialOrChangedHash(false));

  function updateScrollRail() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const prog = Math.min(1, Math.max(0.05, window.scrollY / maxScroll));
    const railFill = document.getElementById("railProgress");
    if (railFill) railFill.style.transform = `scaleY(${prog})`;

    const probeY = window.innerHeight * 0.38;
    let closest = activeChapter;
    let bestDist = Infinity;
    CHAPTERS.forEach((id) => {
      const sec = document.getElementById(id);
      if (!sec) return;
      const rect = sec.getBoundingClientRect();
      const dist = Math.abs(rect.top - probeY * 0.4);
      if (rect.top <= probeY && rect.bottom >= 80 && dist < bestDist) {
        bestDist = dist;
        closest = id;
      }
    });
    if (closest !== activeChapter) setActiveChapterUI(closest, true);
  }

  window.addEventListener("scroll", updateScrollRail, { passive: true });
  handleInitialOrChangedHash(true);
  updateScrollRail();
}

// =========================================================
// 4. COPY EMAIL (FIXED WIDTH — 0px LAYOUT SHIFT)
// =========================================================
function wireCopy(id) {
  const btn = document.getElementById(id);
  if (!btn) return;
  const orig = btn.textContent;
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText("radityavirza2629@gmail.com");
      btn.textContent = "Copied ✓";
      setTimeout(() => { btn.textContent = orig; }, 1600);
    } catch (_) {
      window.open("https://mail.google.com/mail/?view=cm&to=radityavirza2629@gmail.com", "_blank", "noopener");
    }
  });
}
wireCopy("heroCopyBtn");
wireCopy("ventCopyBtn");

// =========================================================
// 5. OPTION B LAYERED 2.5D PERSPECTIVE DECK + CARD TILT
// =========================================================
const deckPlanes = Array.from(document.querySelectorAll(".deck-plane"));
const deckPills = Array.from(document.querySelectorAll("[data-deck-select]"));

function focusDeckLayer(frontIdx) {
  if (!deckPlanes.length) return;
  // Re-assign data-slot 0 (front), 1 (mid), 2 (back) cyclically
  deckPlanes.forEach((plane) => {
    const idx = parseInt(plane.dataset.deckIndex || "0", 10);
    const slot = (idx - frontIdx + 3) % 3;
    plane.setAttribute("data-slot", String(slot));
    plane.classList.toggle("active-plane", slot === 0);
  });
  deckPills.forEach((pill) => {
    const pIdx = parseInt(pill.dataset.deckSelect || "0", 10);
    pill.classList.toggle("active", pIdx === frontIdx);
  });
}

if (deckPlanes.length) {
  focusDeckLayer(0);
  deckPlanes.forEach((plane) => {
    plane.addEventListener("click", () => {
      focusDeckLayer(parseInt(plane.dataset.deckIndex || "0", 10));
    });
  });
  deckPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      focusDeckLayer(parseInt(pill.dataset.deckSelect || "0", 10));
    });
  });
}

if (isFinePointer && !prefersReducedMotion) {
  document.querySelectorAll("[data-tilt-card]").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `rotateY(${(nx * 7).toFixed(2)}deg) rotateX(${(-ny * 5).toFixed(2)}deg) translateZ(4px)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "rotateY(0deg) rotateX(0deg) translateZ(0)";
    });
  });
}

// =========================================================
// 6. SLIDE-OVER INTERACTIVE LAB DRAWER
// =========================================================
const drawerBackdrop = document.getElementById("drawerBackdrop");
const drawerTitle = document.getElementById("drawerTitle");
const drawerEyebrow = document.getElementById("drawerEyebrow");

function switchLabTab(tab) {
  if (!LAB_META[tab]) tab = "export";
  document.querySelectorAll(".dtab").forEach((btn) => {
    const isAct = btn.dataset.labTab === tab;
    btn.classList.toggle("active", isAct);
    btn.setAttribute("aria-selected", isAct ? "true" : "false");
  });
  document.querySelectorAll(".lab-panel").forEach((panel) => {
    panel.classList.toggle("active", panel.id === `lab-${tab}`);
  });
  if (drawerEyebrow) drawerEyebrow.textContent = LAB_META[tab].eyebrow;
  if (drawerTitle) drawerTitle.textContent = LAB_META[tab].title;
}

function openLab(tab = "export") {
  if (!drawerBackdrop) return;
  switchLabTab(tab);
  drawerBackdrop.classList.add("open");
  drawerBackdrop.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeLab() {
  if (!drawerBackdrop) return;
  drawerBackdrop.classList.remove("open");
  drawerBackdrop.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

document.querySelectorAll("[data-open-lab]").forEach((btn) => {
  btn.addEventListener("click", () => openLab(btn.dataset.openLab));
});
document.querySelectorAll("[data-callout]").forEach((pin) => {
  pin.addEventListener("click", () => openLab(pin.dataset.callout));
});
document.querySelectorAll(".dtab").forEach((btn) => {
  btn.addEventListener("click", () => switchLabTab(btn.dataset.labTab));
});
document.getElementById("drawerCloseBtn")?.addEventListener("click", closeLab);
drawerBackdrop?.addEventListener("click", (e) => {
  if (e.target === drawerBackdrop) closeLab();
});
document.getElementById("topContactBtn")?.addEventListener("click", () => {
  goToChapter("ventures", false);
});

// =========================================================
// 7. EXPORT COPILOT ID SIMULATOR + HS 2022 TESTER (SHARED)
// =========================================================
const EXPORT_PRESETS = {
  charcoal: { hs: "4402.20", buyIdr: 17500, sellUsd: 1.45, inlandIdr: 6500000, docsIdr: 5200000, freightBase: 2400, defaultTons: 18 },
  coffee:   { hs: "0901.11", buyIdr: 118000, sellUsd: 9.80, inlandIdr: 3200000, docsIdr: 3800000, freightBase: 1650, defaultTons: 5 },
  teak:     { hs: "9403.60", buyIdr: 72000, sellUsd: 6.40, inlandIdr: 7500000, docsIdr: 6800000, freightBase: 2900, defaultTons: 6 },
};
let exPresetKey = "charcoal";
let exTerm = "FOB";
let spotUsdIdr = 16200;

function applyScaleBar(cogsId, logId, profId, cogsRatio, logRatio, profRatio) {
  const c = Math.max(0, Math.min(1, cogsRatio));
  const l = Math.max(0, Math.min(1, cogsRatio + logRatio));
  const p = Math.max(0, Math.min(1, cogsRatio + logRatio + profRatio));
  const cEl = document.getElementById(cogsId);
  const lEl = document.getElementById(logId);
  const pEl = document.getElementById(profId);
  if (cEl) cEl.style.transform = `scaleX(${c})`;
  if (lEl) lEl.style.transform = `scaleX(${l})`;
  if (pEl) pEl.style.transform = `scaleX(${p})`;
}

function updateExportWorkbench() {
  const p = EXPORT_PRESETS[exPresetKey];
  const tons = parseInt(document.getElementById("exVolRange")?.value || String(p.defaultTons), 10);
  const shockPct = parseFloat(document.getElementById("exFxRange")?.value || "0");
  const kg = tons * 1000;
  const fx = Math.round(spotUsdIdr * (1 + shockPct / 100));

  const revUsd = kg * p.sellUsd;
  const cogsUsd = (kg * p.buyIdr) / fx;
  const localUsd = exTerm === "EXW" ? 0 : (p.inlandIdr + p.docsIdr) / fx;
  const freightUsd = (exTerm === "CFR" || exTerm === "CIF") ? Math.round((tons / Math.max(5, p.defaultTons)) * p.freightBase) : 0;
  const insUsd = exTerm === "CIF" ? revUsd * 1.1 * 0.005 : 0;
  const bankUsd = revUsd * 0.005;

  const logUsd = localUsd + freightUsd + insUsd + bankUsd;
  const totalCostUsd = cogsUsd + logUsd;
  const profitUsd = revUsd - totalCostUsd;
  const profitIdr = profitUsd * fx;
  const margin = revUsd > 0 ? (profitUsd / revUsd) * 100 : 0;
  const be = totalCostUsd / kg;

  const set = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
  const profitStr = `${profitUsd < 0 ? "-$" : "$"}${Math.abs(Math.round(profitUsd)).toLocaleString("en-US")}`;
  const marginStr = `${margin.toFixed(1)}% margin`;
  const revStr = `$${Math.round(revUsd).toLocaleString("en-US")}`;
  const beStr = `$${be.toFixed(2)}/kg`;

  set("exVolText", `${kg.toLocaleString("en-US")} kg (${tons}T)`);
  set("exFxText", `Rp ${fx.toLocaleString("id-ID")} (${shockPct >= 0 ? "+" : ""}${shockPct.toFixed(1)}%)`);
  set("exBasisLabel", `NET PROFIT · ${exTerm}`);
  set("exProfitUsd", profitStr);
  set("exProfitIdr", `Rp ${Math.round(profitIdr).toLocaleString("id-ID")}`);
  set("exMarginPill", marginStr);
  set("exRev", revStr);
  set("exBe", beStr);
  set("exHsBadge", p.hs);

  const base = Math.max(revUsd, totalCostUsd, 1);
  applyScaleBar("exBarCogs", "exBarLog", "exBarProf", cogsUsd / base, logUsd / base, Math.max(0, profitUsd) / base);

  if (exPresetKey === "charcoal" && exTerm === "FOB" && shockPct === 0) {
    set("prevExportUsd", profitStr);
    set("prevExportMargin", marginStr);
    set("prevExportRev", revStr);
    set("prevExportBe", beStr);
    set("deckExportUsd", profitStr);
    set("deckExportMargin", marginStr);
    applyScaleBar("prevBarCogs", "prevBarLog", "prevBarProf", cogsUsd / base, logUsd / base, Math.max(0, profitUsd) / base);
    applyScaleBar("deckBarCogs", "deckBarLog", "deckBarProf", cogsUsd / base, logUsd / base, Math.max(0, profitUsd) / base);
  }
}

async function syncSpotFx() {
  try {
    const r = await fetch("https://open.er-api.com/v6/latest/USD");
    if (r.ok) {
      const d = await r.json();
      if (d?.rates?.IDR) {
        spotUsdIdr = Math.round(d.rates.IDR);
        const fxLabel = `FX Rp ${spotUsdIdr.toLocaleString("id-ID")}`;
        const badge = document.getElementById("prevFxBadge");
        const deckBadge = document.getElementById("deckFxStamp");
        if (badge) badge.textContent = fxLabel;
        if (deckBadge) deckBadge.textContent = fxLabel;
        updateExportWorkbench();
      }
    }
  } catch (_) {}
}

document.querySelectorAll("#exPresetGroup .chip-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#exPresetGroup .chip-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    exPresetKey = btn.dataset.preset;
    const range = document.getElementById("exVolRange");
    if (range) range.value = String(EXPORT_PRESETS[exPresetKey].defaultTons);
    updateExportWorkbench();
  });
});

document.querySelectorAll("#exTermGroup .chip-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#exTermGroup .chip-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    exTerm = btn.dataset.term;
    updateExportWorkbench();
  });
});
document.getElementById("exVolRange")?.addEventListener("input", updateExportWorkbench);
document.getElementById("exFxRange")?.addEventListener("input", updateExportWorkbench);

const HS_MINI = [
  { q: "arang briket charcoal kelapa", code: "4402.20", name: "Coconut Shell Charcoal (MSDS + SHT)" },
  { q: "kopi coffee arabica robusta", code: "0901.11", name: "Green Coffee Beans (Phyto + ICO + EUDR)" },
  { q: "udang shrimp seafood ikan", code: "0306.17", name: "Frozen Shrimps & Prawns (BKIPM + HACCP)" },
  { q: "nikel nickel tambang mineral", code: "2604.00", name: "Nickel Ores & Concentrates (Surveyor LS + PE)" },
  { q: "rotan kayu furnitur mebel furniture teak", code: "9403.60", name: "Wooden / Rattan Furniture (SVLK / V-Legal)" },
  { q: "cengkeh cloves pala lada rempah spices", code: "0907.10", name: "Whole Cloves & Spices (Phyto + Fumigation)" },
  { q: "baju kaos pakaian apparel garment tshirt", code: "6109.10", name: "Knitted Cotton Apparel (Invoice + FTA COO)" },
  { q: "sawit cpo palm oil", code: "1511.90", name: "Refined Palm Olein (PE Kemendag + LS)" },
];

function renderQuickHs(val = "") {
  const box = document.getElementById("exHsHits");
  if (!box) return;
  const low = val.trim().toLowerCase();
  const matches = low
    ? HS_MINI.filter((x) => x.q.includes(low) || x.code.includes(low) || x.name.toLowerCase().includes(low)).slice(0, 3)
    : HS_MINI.slice(0, 2);
  box.innerHTML = matches.length
    ? matches.map((m) => `<div class="hs-hit"><span>${m.name}</span><code>HS ${m.code}</code></div>`).join("")
    : `<div class="hs-hit"><span>Open full app to search all 5,613 HS 2022 codes</span><code>5,613 →</code></div>`;
}
document.getElementById("exHsInput")?.addEventListener("input", (e) => renderQuickHs(e.target.value));

// =========================================================
// 8. IDX MACRO & COMMODITY BRIEF (SHARED)
// =========================================================
let idxData = {
  updated_at_wib: "Live Feed",
  macro: [
    { label: "IHSG", price: 5213.26, change_1d_pct: 0.41, change_1m_pct: -0.05, unit: "pts" },
    { label: "USD / IDR", price: 16210, change_1d_pct: 0.28, change_1m_pct: 0.81, unit: "IDR" },
    { label: "Gold (COMEX)", price: 2642.5, change_1d_pct: 0.85, change_1m_pct: 2.4, unit: "USD/oz" },
    { label: "WTI Crude Oil", price: 69.8, change_1d_pct: -0.45, change_1m_pct: -1.2, unit: "USD/bbl" },
    { label: "Copper", price: 4.12, change_1d_pct: 0.62, change_1m_pct: 1.8, unit: "USD/lb" },
    { label: "Arabica Coffee", price: 318.4, change_1d_pct: 1.15, change_1m_pct: 5.3, unit: "USc/lb" },
  ],
  stocks: [
    { symbol: "ANTM.JK", name: "Aneka Tambang", sector: "Energy & Commodities", price: 1580, change_1d_pct: 1.6, change_1m_pct: 6.4 },
    { symbol: "ADRO.JK", name: "Alamtri Resources", sector: "Energy & Commodities", price: 2490, change_1d_pct: 0.8, change_1m_pct: 4.1 },
    { symbol: "INCO.JK", name: "Vale Indonesia", sector: "Energy & Commodities", price: 3720, change_1d_pct: 1.1, change_1m_pct: 3.2 },
    { symbol: "AMRT.JK", name: "Sumber Alfaria", sector: "Consumer & Retail", price: 2890, change_1d_pct: 0.4, change_1m_pct: 2.5 },
    { symbol: "BBCA.JK", name: "Bank Central Asia", sector: "Financials", price: 9850, change_1d_pct: 0.3, change_1m_pct: 1.9 },
    { symbol: "TLKM.JK", name: "Telkom Indonesia", sector: "Tech & Telco", price: 2740, change_1d_pct: -0.7, change_1m_pct: -1.6 },
  ],
};
let idxActiveTab = "macro";

function formatMacroCell(m, compact = false) {
  const cls = m.change_1d_pct >= 0 ? "color:var(--pos);" : "color:var(--neg);";
  const s = m.change_1d_pct >= 0 ? "+" : "";
  const pfx = m.unit === "IDR" ? "Rp " : (m.unit || "").startsWith("USD") ? "$" : "";
  const val = m.unit === "IDR" ? Math.round(m.price).toLocaleString("id-ID") : m.price.toLocaleString("en-US", { maximumFractionDigits: 2 });
  if (compact) {
    return `<div class="deck-mini-cell">
      <div class="k">${m.label.replace(" (IDX Composite)", "")}</div>
      <div class="v">${pfx}${val}</div>
    </div>`;
  }
  return `<div class="mini-mk-cell">
    <div class="k">${m.label.replace(" (IDX Composite)", "")}</div>
    <div class="v">${pfx}${val}</div>
    <div class="d" style="${cls}">1D ${s}${m.change_1d_pct.toFixed(2)}%</div>
  </div>`;
}

function renderIdxStage() {
  const prevBox = document.getElementById("prevIdxGrid");
  if (prevBox) prevBox.innerHTML = (idxData.macro || []).slice(0, 4).map((m) => formatMacroCell(m, false)).join("");

  const deckBox = document.getElementById("deckIdxMini");
  if (deckBox) deckBox.innerHTML = (idxData.macro || []).slice(0, 4).map((m) => formatMacroCell(m, true)).join("");

  const box = document.getElementById("idxStageBody");
  if (!box) return;

  if (idxActiveTab === "macro") {
    box.innerHTML = `<div class="idx-grid">${(idxData.macro || []).slice(0, 6).map((m) => formatMacroCell(m, false)).join("")}</div>`;
    return;
  }

  if (idxActiveTab === "sectors") {
    const groups = {};
    (idxData.stocks || []).forEach((st) => {
      if (!groups[st.sector]) groups[st.sector] = [];
      groups[st.sector].push(st.change_1m_pct);
    });
    const rows = Object.entries(groups)
      .map(([sec, arr]) => ({ sec, avg: arr.reduce((a, b) => a + b, 0) / arr.length }))
      .sort((a, b) => b.avg - a.avg);
    const maxAbs = Math.max(...rows.map((r) => Math.abs(r.avg)), 1);
    box.innerHTML = rows.map((r) => {
      const ratio = Math.max(0.08, Math.abs(r.avg) / maxAbs);
      const col = r.avg >= 0 ? "var(--pos)" : "var(--neg)";
      const s = r.avg >= 0 ? "+" : "";
      return `<div class="sector-row">
        <span>${r.sec}</span>
        <div class="sector-track"><div class="sector-fill" style="transform:scaleX(${ratio.toFixed(3)});background:${col};"></div></div>
        <span style="font-family:'IBM Plex Mono',monospace;font-size:0.78rem;text-align:right;color:${col};">${s}${r.avg.toFixed(1)}%</span>
      </div>`;
    }).join("");
    return;
  }

  box.innerHTML = `<div class="idx-grid">${(idxData.stocks || []).slice(0, 6).map((st) => {
    const cls = st.change_1m_pct >= 0 ? "color:var(--pos);" : "color:var(--neg);";
    const s = st.change_1m_pct >= 0 ? "+" : "";
    return `<div class="mini-mk-cell">
      <div class="k">${st.symbol.replace(".JK", "")} · ${st.sector.split(" ")[0]}</div>
      <div class="v">Rp ${Math.round(st.price).toLocaleString("id-ID")}</div>
      <div class="d" style="${cls}">1M ${s}${st.change_1m_pct.toFixed(1)}%</div>
    </div>`;
  }).join("")}</div>`;
}

async function fetchLiveIdxData() {
  try {
    const r = await fetch("/idx-macro-brief/data/market_data.json");
    if (r.ok) {
      const d = await r.json();
      if (d?.macro?.length) {
        idxData = d;
        const stamp = document.getElementById("idxSyncStamp");
        const prevStamp = document.getElementById("prevIdxStamp");
        const deckStamp = document.getElementById("deckIdxStamp");
        if (stamp) stamp.textContent = `SYNCED · ${d.updated_at_wib || "Live"}`;
        if (prevStamp) prevStamp.textContent = d.updated_at_wib || "SYNCED";
        if (deckStamp) deckStamp.textContent = "SYNCED";
        renderIdxStage();
      }
    }
  } catch (_) {}
}

document.querySelectorAll("#idxTabGroup .chip-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#idxTabGroup .chip-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    idxActiveTab = btn.dataset.tab;
    renderIdxStage();
  });
});

// =========================================================
// 9. SEMINAR RADAR AI PIPELINE & FILTER (SHARED)
// =========================================================
const PIPE_EXPLANATIONS = {
  collect: "Stage 01 — Pulls Luma Jakarta & Meetup physical events FIRST, then AllEvents Jabodetabek and Google News RSS. Deduplicates by normalized title so official registration links always beat third-party mirrors.",
  prefilter: "Stage 02 — Deterministic guard drops webinars, Zoom/online listings, non-Jabodetabek cities, past-event news recaps, and template spam containing placeholder text.",
  gemini: "Stage 03 — Sends remaining candidates in one single JSON batch call to Gemini 2.5 Flash to score relevance (1–10), classify topic, and write a 1-sentence Indonesian takeaway.",
  digest: "Stage 04 — Hashes approved event URLs into seen_events.json (committed back via GitHub Actions) so no event is ever emailed twice, then delivers a mobile HTML digest via Gmail SMTP.",
};

function renderPipeStep(step = "collect") {
  const box = document.getElementById("pipeDetail");
  if (box) box.textContent = PIPE_EXPLANATIONS[step] || "";
}
document.querySelectorAll("#pipeSteps .pipe-node").forEach((node) => {
  node.addEventListener("click", () => {
    document.querySelectorAll("#pipeSteps .pipe-node").forEach((n) => n.classList.remove("active"));
    node.classList.add("active");
    renderPipeStep(node.dataset.step);
  });
});

const RADAR_EVENTS = [
  { cat: "ai", title: "ERIA × AI Salon Indonesia: What Machines Cannot Make", venue: "Sentral Senayan II, Jakarta · Offline", score: "10/10" },
  { cat: "ai", title: "AI for Indonesia Builders Gathering", venue: "BINUS JWC Campus, Senayan · Luma Official", score: "9/10" },
  { cat: "export", title: "Indonesia International Furniture Expo (IFEX)", venue: "ICE BSD City, Tangerang · B2B Trade", score: "9/10" },
  { cat: "idx", title: "Sekolah Pasar Modal (SPM) Tatap Muka", venue: "Gedung Bursa Efek Indonesia, SCBD · IDX", score: "9/10" },
  { cat: "export", title: "Indonesia Warehousing & Logistics Expo (IWALEX)", venue: "Cikarang Selatan, Bekasi · Supply Chain", score: "8/10" },
];

function renderRadarStage(cat = "all") {
  const box = document.getElementById("radarStageList");
  if (!box) return;
  const list = cat === "all" ? RADAR_EVENTS : RADAR_EVENTS.filter((e) => e.cat === cat);
  box.innerHTML = list.map((e) => `
    <div class="radar-feed-row">
      <div>
        <strong>${e.title}</strong>
        <div style="font-size:0.78rem;color:var(--muted);margin-top:2px;">${e.venue}</div>
      </div>
      <span class="pill-pos">${e.score}</span>
    </div>
  `).join("");
}

document.querySelectorAll("#radarFilterGroup .chip-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#radarFilterGroup .chip-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderRadarStage(btn.dataset.cat);
  });
});

// =========================================================
// 10. ACCESSIBLE EXPERIENCE LEDGER ACCORDION
// =========================================================
document.querySelectorAll(".exp-trigger").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const item = trigger.closest(".exp-item");
    if (!item) return;
    const isOpen = item.classList.toggle("open");
    trigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });
});

// =========================================================
// 11. COMMAND PALETTE (⌘K) — FULL KEYBOARD NAV
// =========================================================
const cmdBackdrop = document.getElementById("cmdBackdrop");
const cmdInput = document.getElementById("cmdInput");
const cmdList = document.getElementById("cmdList");

if (cmdBackdrop && cmdInput && cmdList) {
  const COMMANDS = [
    { label: "01 · 3D Architectural Stage", hint: "Key 1", run: () => goToChapter("overview", true) },
    { label: "02 · Overview & Spatial Deck", hint: "Key 2", run: () => goToChapter("identity", true) },
    { label: "03 · Export Copilot ID Section", hint: "Key 3", run: () => goToChapter("export", true) },
    { label: "04 · IDX Macro Brief Section", hint: "Key 4", run: () => goToChapter("idx", true) },
    { label: "05 · Seminar Radar AI Section", hint: "Key 5", run: () => goToChapter("radar", true) },
    { label: "06 · Ventures, Experience & Notes", hint: "Key 6", run: () => goToChapter("ventures", true) },
    { label: "Page · Export Copilot ID Deep-Dive", hint: "Page", run: () => { window.location.href = "projects/export-copilot.html"; } },
    { label: "Page · IDX Macro Brief Deep-Dive", hint: "Page", run: () => { window.location.href = "projects/idx-macro-brief.html"; } },
    { label: "Page · Seminar Radar AI Deep-Dive", hint: "Page", run: () => { window.location.href = "projects/seminar-radar.html"; } },
    { label: "Lab · Open Export Margin Calculator", hint: "Drawer", run: () => openLab("export") },
    { label: "Lab · Open IDX Market Terminal", hint: "Drawer", run: () => openLab("idx") },
    { label: "Lab · Open Seminar Radar Pipeline", hint: "Drawer", run: () => openLab("radar") },
    { label: "Copy Email Address", hint: "radityavirza2629@gmail.com", run: () => navigator.clipboard?.writeText("radityavirza2629@gmail.com") },
    { label: "Toggle Dark / Light Gallery Theme", hint: "Theme", run: () => themeBtn?.click() },
  ];

  let cmdFiltered = [...COMMANDS];
  let cmdSelectedIndex = 0;

  function updateCmdSelection() {
    cmdList.querySelectorAll(".cmd-item").forEach((btn, i) => {
      const isSel = i === cmdSelectedIndex;
      btn.classList.toggle("selected", isSel);
      btn.setAttribute("aria-selected", isSel ? "true" : "false");
      if (isSel) btn.scrollIntoView({ block: "nearest" });
    });
  }

  function renderCommands(q = "") {
    const low = q.trim().toLowerCase();
    cmdFiltered = COMMANDS.filter((c) => !low || c.label.toLowerCase().includes(low) || c.hint.toLowerCase().includes(low));
    cmdSelectedIndex = 0;
    cmdList.innerHTML = cmdFiltered.length
      ? cmdFiltered.map((c, i) =>
          `<button class="cmd-item${i === 0 ? " selected" : ""}" role="option" aria-selected="${i === 0}" type="button"><span>${c.label}</span><span class="cmd-hint">${c.hint}</span></button>`
        ).join("")
      : `<div class="cmd-item" style="color:var(--muted);cursor:default;">No matching command</div>`;

    cmdList.querySelectorAll(".cmd-item[role='option']").forEach((btn, i) => {
      btn.addEventListener("mouseenter", () => { cmdSelectedIndex = i; updateCmdSelection(); });
      btn.addEventListener("click", () => { cmdFiltered[i]?.run(); closeCmd(); });
    });
  }

  function openCmd() {
    cmdBackdrop.classList.add("open");
    cmdBackdrop.setAttribute("aria-hidden", "false");
    cmdInput.value = "";
    renderCommands("");
    cmdInput.focus();
  }

  function closeCmd() {
    cmdBackdrop.classList.remove("open");
    cmdBackdrop.setAttribute("aria-hidden", "true");
  }

  document.getElementById("topCmdBtn")?.addEventListener("click", openCmd);
  cmdBackdrop.addEventListener("click", (e) => { if (e.target === cmdBackdrop) closeCmd(); });
  cmdInput.addEventListener("input", (e) => renderCommands(e.target.value));

  document.addEventListener("keydown", (e) => {
    const cmdOpen = cmdBackdrop.classList.contains("open");
    const drawerOpen = drawerBackdrop?.classList.contains("open");

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      cmdOpen ? closeCmd() : openCmd();
      return;
    }

    if (cmdOpen) {
      if (e.key === "Escape") { e.preventDefault(); closeCmd(); return; }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (cmdFiltered.length) { cmdSelectedIndex = (cmdSelectedIndex + 1) % cmdFiltered.length; updateCmdSelection(); }
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        if (cmdFiltered.length) { cmdSelectedIndex = (cmdSelectedIndex - 1 + cmdFiltered.length) % cmdFiltered.length; updateCmdSelection(); }
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        if (cmdFiltered[cmdSelectedIndex]) { cmdFiltered[cmdSelectedIndex].run(); closeCmd(); }
        return;
      }
      return;
    }

    if (drawerOpen && e.key === "Escape") {
      e.preventDefault();
      closeLab();
      return;
    }

    const tag = (e.target?.tagName || "").toLowerCase();
    const inInput = tag === "input" || tag === "textarea" || tag === "select";
    if (!inInput && !drawerOpen && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const idx = parseInt(e.key, 10);
      if (idx >= 1 && idx <= CHAPTERS.length) {
        goToChapter(CHAPTERS[idx - 1], true);
      }
    }
  });
}

// =========================================================
// 12. ZONE 1 SCULPTED THREE.JS ARCHITECTURAL STAGE (OPTION A)
// Clean brass armillary rings + dark obsidian monoliths + smoked glass
// Strictly scoped inside #overview hero & auto-paused off-screen
// =========================================================
function initThreeStage() {
  const heroSection = document.getElementById("overview");
  const stageWrap = document.getElementById("stage3d");
  const canvas = document.getElementById("sceneCanvas");
  if (!heroSection || !stageWrap || !canvas || typeof window.THREE === "undefined") {
    stageWrap?.classList.add("no-webgl");
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (_) {
    stageWrap.classList.add("no-webgl");
    return;
  }

  const getSize = () => ({
    w: stageWrap.clientWidth || window.innerWidth,
    h: stageWrap.clientHeight || window.innerHeight,
  });

  let { w, h } = getSize();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 60);
  camera.position.set(0, 1.55, 7.2);

  // Studio Museum Lighting
  const ambientLight = new THREE.AmbientLight(0xf6efe2, 0.72);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffe7c2, 1.5);
  keyLight.position.set(5, 8.5, 6);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0xd4b483, 1.8, 22);
  rimLight.position.set(-4.5, 3.4, -3.2);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight(0x9b8260, 0.9, 18);
  fillLight.position.set(3.5, -1.8, 4.0);
  scene.add(fillLight);

  const root = new THREE.Group();
  root.position.set(0, 0.15, 0);
  scene.add(root);

  // Materials
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4b483,
    metalness: 0.85,
    roughness: 0.24,
  });

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x1c1a17,
    metalness: 0.15,
    roughness: 0.72,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x2c2721,
    metalness: 0.1,
    roughness: 0.18,
    transparent: true,
    opacity: 0.56,
  });

  const edgeLineMat = new THREE.LineBasicMaterial({
    color: 0xd4b483,
    transparent: true,
    opacity: 0.42,
  });

  // 1) Sculpted Armillary Brass Sphere (Smooth Torus Rings — Zero Triangulated Wireframe)
  const armillary = new THREE.Group();
  armillary.position.set(-0.35, 0.38, 0.12);
  root.add(armillary);

  const rMain = 1.12;
  // 3 Meridian rings
  [0, Math.PI / 3, (2 * Math.PI) / 3].forEach((ang) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rMain, 0.017, 14, 72), brassMat);
    ring.rotation.y = ang;
    armillary.add(ring);
  });
  // Equator + 2 Latitude rings
  const eqRing = new THREE.Mesh(new THREE.TorusGeometry(rMain, 0.018, 14, 72), brassMat);
  eqRing.rotation.x = Math.PI / 2;
  armillary.add(eqRing);

  [-0.55, 0.55].forEach((yOff) => {
    const latR = Math.sqrt(Math.max(0.1, rMain * rMain - yOff * yOff));
    const lat = new THREE.Mesh(new THREE.TorusGeometry(latR, 0.012, 12, 64), brassMat);
    lat.rotation.x = Math.PI / 2;
    lat.position.y = yOff;
    armillary.add(lat);
  });

  // Tilted outer orbital ring + axis spindle + brass center core
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.013, 12, 84), brassMat);
  outerRing.rotation.set(Math.PI * 0.38, Math.PI * 0.18, 0);
  armillary.add(outerRing);

  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 2.55, 14), brassMat);
  spindle.rotation.z = 0.24;
  armillary.add(spindle);

  const coreOrb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 24), brassMat);
  armillary.add(coreOrb);

  // 2) Architectural Obsidian Stone Monoliths + Smoked Glass Panes + Brass Rails
  const stoneBlocks = [
    { size: [2.5, 0.2, 2.1], pos: [0.05, -0.98, 0], rot: [0, 0.35, 0] },
    { size: [0.24, 2.55, 1.3], pos: [0.95, 0.22, -0.58], rot: [0, 0.35, 0] },
    { size: [0.18, 1.85, 0.95], pos: [0.42, -0.15, 0.72], rot: [0, 0.35, 0] },
  ];
  stoneBlocks.forEach((b) => {
    const geom = new THREE.BoxGeometry(...b.size);
    const mesh = new THREE.Mesh(geom, stoneMat);
    mesh.position.set(...b.pos);
    mesh.rotation.set(...b.rot);
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geom), edgeLineMat));
    root.add(mesh);
  });

  const glassPanes = [
    { size: [0.05, 1.65, 1.25], pos: [1.32, 0.18, 0.18], rot: [0, 0.35, 0] },
    { size: [1.35, 0.05, 0.95], pos: [-1.05, -0.22, 0.52], rot: [0, 0.35, 0] },
  ];
  glassPanes.forEach((g) => {
    const geom = new THREE.BoxGeometry(...g.size);
    const mesh = new THREE.Mesh(geom, glassMat);
    mesh.position.set(...g.pos);
    mesh.rotation.set(...g.rot);
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geom), edgeLineMat));
    root.add(mesh);
  });

  // Clean structural brass frame bars around the plinth
  const barGeom = new THREE.BoxGeometry(2.05, 0.024, 0.024);
  [-0.55, 0.55].forEach((zPos) => {
    const bar = new THREE.Mesh(barGeom, brassMat);
    bar.position.set(0.1, -0.62, zPos);
    bar.rotation.y = 0.35;
    root.add(bar);
  });

  // Subtle architectural base reflection disc (no harsh grid)
  const floorDisc = new THREE.Mesh(
    new THREE.CircleGeometry(4.6, 64),
    new THREE.MeshStandardMaterial({ color: 0x12110f, metalness: 0.4, roughness: 0.78, transparent: true, opacity: 0.85 })
  );
  floorDisc.rotation.x = -Math.PI / 2;
  floorDisc.position.y = -1.25;
  scene.add(floorDisc);

  // Sync Dark <-> Light Studio Theme
  threeThemeSync = (isLight) => {
    if (isLight) {
      brassMat.color.setHex(0x8c6936);
      stoneMat.color.setHex(0xd6cfc2);
      glassMat.color.setHex(0xf4efe6);
      glassMat.opacity = 0.62;
      edgeLineMat.color.setHex(0x8c6936);
      edgeLineMat.opacity = 0.36;
      floorDisc.material.color.setHex(0xe2dbd0);
      ambientLight.intensity = 1.15;
      keyLight.intensity = 1.45;
    } else {
      brassMat.color.setHex(0xd4b483);
      stoneMat.color.setHex(0x1c1a17);
      glassMat.color.setHex(0x2c2721);
      glassMat.opacity = 0.56;
      edgeLineMat.color.setHex(0xd4b483);
      edgeLineMat.opacity = 0.42;
      floorDisc.material.color.setHex(0x12110f);
      ambientLight.intensity = 0.72;
      keyLight.intensity = 1.5;
    }
  };
  threeThemeSync(document.documentElement.getAttribute("data-theme") === "light");

  // 3 Widely-Separated 3D Callout Anchors (left globe, right glass pane, lower right base)
  const callouts = [
    { el: document.querySelector('[data-callout="export"]'), local: new THREE.Vector3(-1.35, 0.95, 0.25), side: "left" },
    { el: document.querySelector('[data-callout="idx"]'),    local: new THREE.Vector3(1.38, 0.72, 0.15),  side: "right" },
    { el: document.querySelector('[data-callout="radar"]'),  local: new THREE.Vector3(1.1, -0.78, 0.58),  side: "right" },
  ];
  const projVec = new THREE.Vector3();

  // Smooth Interactive Drag-to-Orbit + Gentle Pointer Parallax
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let targetRotY = -0.22;
  let targetRotX = 0.06;
  let currRotY = targetRotY;
  let currRotX = targetRotX;

  canvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    targetRotY += dx * 0.006;
    targetRotX = Math.max(-0.35, Math.min(0.38, targetRotX + dy * 0.004));
  });
  const endDrag = () => { dragging = false; };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  function updateCallouts() {
    if (w <= 1020) return;
    callouts.forEach(({ el, local, side }) => {
      if (!el) return;
      projVec.copy(local);
      root.localToWorld(projVec);
      projVec.project(camera);

      const px = (projVec.x * 0.5 + 0.5) * w;
      const py = (-projVec.y * 0.5 + 0.5) * h;
      const visible = projVec.z < 1 && px > 120 && px < w - 160 && py > 86 && py < h - 160;
      el.classList.toggle("visible", visible);
      if (visible) {
        if (side === "left") {
          el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-100%, -50%)`;
        } else {
          el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(0, -50%)`;
        }
      }
    });
  }

  let isHeroVisible = true;
  let rafId = null;
  let spinT = 0;

  function renderFrame() {
    if (!isHeroVisible || document.hidden) {
      rafId = null;
      return;
    }

    if (!prefersReducedMotion) {
      if (!dragging) spinT += 0.0038;
      armillary.rotation.y = spinT;
      outerRing.rotation.z = spinT * 0.55;
      currRotY += (targetRotY - currRotY) * 0.08;
      currRotX += (targetRotX - currRotX) * 0.08;
      root.rotation.y = currRotY;
      root.rotation.x = currRotX;
    }

    camera.lookAt(0, -0.05, 0);
    renderer.render(scene, camera);
    updateCallouts();

    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(renderFrame);
    } else {
      rafId = null;
    }
  }

  // Pause 3D GPU rendering automatically when scrolled past Zone 1
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      isHeroVisible = entries[0]?.isIntersecting ?? true;
      if (isHeroVisible && !rafId) renderFrame();
    }, { threshold: 0.04 });
    io.observe(heroSection);
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && isHeroVisible && !rafId) renderFrame();
  });

  window.addEventListener("resize", () => {
    const s = getSize();
    w = s.w;
    h = s.h;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    if (prefersReducedMotion || !rafId) renderFrame();
  });

  renderFrame();
}

// =========================================================
// INIT (SHARED ACROSS HOME & PROJECT PAGES)
// =========================================================
updateClock();
setInterval(updateClock, 30000);
updateExportWorkbench();
syncSpotFx();
renderQuickHs("");
renderIdxStage();
fetchLiveIdxData();
renderPipeStep("collect");
renderRadarStage("all");
if (isHomePage) initThreeStage();
