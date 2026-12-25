// Mix A + B Portfolio Controller
// Procedural Three.js Architectural Stage + 3D Callout Projection + Spatial CSS 3D Cards + Interactive Lab Drawers

const CHAPTERS = ["overview", "export", "idx", "radar", "ventures"];
const CHAPTER_META = {
  overview: { num: "01", label: "ARRIVAL · DEPOK, ID" },
  export:   { num: "02", label: "EXPORT COPILOT ID" },
  idx:      { num: "03", label: "IDX MACRO & COMMODITIES" },
  radar:    { num: "04", label: "SEMINAR RADAR AI" },
  ventures: { num: "05", label: "VENTURES & NOTES" },
};
const LAB_META = {
  export:   { eyebrow: "LAB 01 · EXPORT TRADE TOOLING", title: "Export Copilot ID" },
  idx:      { eyebrow: "LAB 02 · MARKET INTELLIGENCE", title: "IDX Macro & Commodity Brief" },
  radar:    { eyebrow: "LAB 03 · SCHEDULED AI PIPELINE", title: "Seminar Radar AI" },
  ventures: { eyebrow: "LAB 04 · REAL-WORLD OPERATIONS", title: "Ventures, Experience & Notes" },
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

let activeChapter = "overview";
let scrollProgress = 0;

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
let threeThemeSync = null;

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
// 3. CHAPTER NAVIGATION, HASH NORMALIZATION & SCROLL HUD
// =========================================================
function setActiveChapterUI(chapter, syncHash = false) {
  if (!CHAPTERS.includes(chapter)) chapter = "overview";
  activeChapter = chapter;

  document.querySelectorAll("[data-chapter]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.chapter === chapter);
  });

  const meta = CHAPTER_META[chapter] || CHAPTER_META.overview;
  const hudLabel = document.getElementById("hudChapterLabel");
  if (hudLabel) hudLabel.textContent = `${meta.num} / 05 · ${meta.label}`;

  if (syncHash && window.location.hash !== `#${chapter}`) {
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

document.querySelectorAll("[data-chapter]").forEach((btn) => {
  btn.addEventListener("click", () => goToChapter(btn.dataset.chapter, false));
});
document.querySelectorAll("[data-chapter-link]").forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    goToChapter(link.dataset.chapterLink, false);
  });
});

// Normalize invalid hash (e.g. #overvie -> #overview) on load
function handleInitialOrChangedHash(isInitial = false) {
  const raw = (window.location.hash || "").replace("#", "").trim().toLowerCase();
  if (!raw) {
    setActiveChapterUI("overview", false);
    return;
  }
  if (CHAPTERS.includes(raw)) {
    if (isInitial) {
      setActiveChapterUI(raw, false);
      if (raw !== "overview") {
        setTimeout(() => goToChapter(raw, true), 40);
      }
    } else {
      goToChapter(raw, true);
    }
  } else {
    // Normalize invalid hash cleanly to #overview
    try { history.replaceState(null, "", "#overview"); } catch (_) {}
    setActiveChapterUI("overview", false);
    window.scrollTo({ top: 0, behavior: "auto" });
  }
}

window.addEventListener("hashchange", () => handleInitialOrChangedHash(false));

function updateScrollTelemetry() {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));

  const hudFill = document.getElementById("hudProgressFill");
  const railFill = document.getElementById("railProgress");
  const clamped = Math.max(0.05, scrollProgress);
  if (hudFill) hudFill.style.transform = `scaleX(${clamped})`;
  if (railFill) railFill.style.transform = `scaleY(${clamped})`;

  // Detect active chapter nearest to viewport center
  const mid = window.innerHeight * 0.42;
  let closest = activeChapter;
  let bestDist = Infinity;
  CHAPTERS.forEach((id) => {
    const sec = document.getElementById(id);
    if (!sec) return;
    const rect = sec.getBoundingClientRect();
    const dist = Math.abs(rect.top - mid * 0.35);
    if (rect.top <= mid && rect.bottom >= 80 && dist < bestDist) {
      bestDist = dist;
      closest = id;
    }
  });
  if (closest !== activeChapter) {
    setActiveChapterUI(closest, true);
  }
}

window.addEventListener("scroll", updateScrollTelemetry, { passive: true });

// =========================================================
// 4. COPY EMAIL (ZERO WIDTH SHIFT)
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
// 5. OPTION B SPATIAL CSS 3D CARD TILT (FINE POINTER ONLY)
// =========================================================
if (isFinePointer && !prefersReducedMotion) {
  document.querySelectorAll("[data-tilt-card]").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      const rotY = (-6 + nx * 10).toFixed(2);
      const rotX = (2 - ny * 8).toFixed(2);
      card.style.transform = `rotateY(${rotY}deg) rotateX(${rotX}deg) translateZ(6px)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "rotateY(-6deg) rotateX(2deg) translateZ(0)";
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
  switchLabTab(tab);
  drawerBackdrop?.classList.add("open");
  drawerBackdrop?.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeLab() {
  drawerBackdrop?.classList.remove("open");
  drawerBackdrop?.setAttribute("aria-hidden", "true");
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
// 7. LAB 1 — EXPORT COPILOT ID SIMULATOR + HS 2022 TESTER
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

  // Sync default Charcoal FOB preview card on Chapter 02
  if (exPresetKey === "charcoal" && exTerm === "FOB" && shockPct === 0) {
    set("prevExportUsd", profitStr);
    set("prevExportMargin", marginStr);
    set("prevExportRev", revStr);
    set("prevExportBe", beStr);
    applyScaleBar("prevBarCogs", "prevBarLog", "prevBarProf", cogsUsd / base, logUsd / base, Math.max(0, profitUsd) / base);
  }
}

async function syncSpotFx() {
  try {
    const r = await fetch("https://open.er-api.com/v6/latest/USD");
    if (r.ok) {
      const d = await r.json();
      if (d?.rates?.IDR) {
        spotUsdIdr = Math.round(d.rates.IDR);
        const badge = document.getElementById("prevFxBadge");
        if (badge) badge.textContent = `FX Rp ${spotUsdIdr.toLocaleString("id-ID")}`;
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
// 8. LAB 2 — IDX MACRO & COMMODITY BRIEF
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

function formatMacroCell(m) {
  const cls = m.change_1d_pct >= 0 ? "color:var(--pos);" : "color:var(--neg);";
  const s = m.change_1d_pct >= 0 ? "+" : "";
  const pfx = m.unit === "IDR" ? "Rp " : (m.unit || "").startsWith("USD") ? "$" : "";
  const val = m.unit === "IDR" ? Math.round(m.price).toLocaleString("id-ID") : m.price.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return `<div class="mini-mk-cell">
    <div class="k">${m.label.replace(" (IDX Composite)", "")}</div>
    <div class="v">${pfx}${val}</div>
    <div class="d" style="${cls}">1D ${s}${m.change_1d_pct.toFixed(2)}%</div>
  </div>`;
}

function renderIdxPreviewCard() {
  const box = document.getElementById("prevIdxGrid");
  if (!box) return;
  box.innerHTML = (idxData.macro || []).slice(0, 4).map(formatMacroCell).join("");
}

function renderIdxStage() {
  renderIdxPreviewCard();
  const box = document.getElementById("idxStageBody");
  if (!box) return;

  if (idxActiveTab === "macro") {
    box.innerHTML = `<div class="idx-grid">${(idxData.macro || []).slice(0, 6).map(formatMacroCell).join("")}</div>`;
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
        if (stamp) stamp.textContent = `SYNCED · ${d.updated_at_wib || "Live"}`;
        if (prevStamp) prevStamp.textContent = d.updated_at_wib || "SYNCED";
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
// 9. LAB 3 — SEMINAR RADAR AI PIPELINE & FILTER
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
// 10. LAB 4 — ACCESSIBLE EXPERIENCE LEDGER ACCORDION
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
// 11. COMMAND PALETTE (⌘K) — FULL KEYBOARD NAVIGATION (P0 FIX)
// =========================================================
const COMMANDS = [
  { label: "01 · Arrival / Overview", hint: "Key 1", run: () => goToChapter("overview", true) },
  { label: "02 · Export Copilot ID Chapter", hint: "Key 2", run: () => goToChapter("export", true) },
  { label: "03 · IDX Macro Brief Chapter", hint: "Key 3", run: () => goToChapter("idx", true) },
  { label: "04 · Seminar Radar AI Chapter", hint: "Key 4", run: () => goToChapter("radar", true) },
  { label: "05 · Ventures & Contact Chapter", hint: "Key 5", run: () => goToChapter("ventures", true) },
  { label: "Open Export Margin Calculator Lab", hint: "Drawer", run: () => openLab("export") },
  { label: "Open IDX Market Terminal Lab", hint: "Drawer", run: () => openLab("idx") },
  { label: "Open Seminar Radar Pipeline Lab", hint: "Drawer", run: () => openLab("radar") },
  { label: "Open Ventures & Notes Dossier", hint: "Drawer", run: () => openLab("ventures") },
  { label: "Copy Email Address", hint: "radityavirza2629@gmail.com", run: () => navigator.clipboard?.writeText("radityavirza2629@gmail.com") },
  { label: "Toggle Dark / Light Gallery Theme", hint: "Theme", run: () => themeBtn?.click() },
];

const cmdBackdrop = document.getElementById("cmdBackdrop");
const cmdInput = document.getElementById("cmdInput");
const cmdList = document.getElementById("cmdList");
let cmdFiltered = [...COMMANDS];
let cmdSelectedIndex = 0;

function updateCmdSelection() {
  const buttons = cmdList?.querySelectorAll(".cmd-item") || [];
  buttons.forEach((btn, i) => {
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
  if (!cmdList) return;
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
  cmdBackdrop?.classList.add("open");
  cmdBackdrop?.setAttribute("aria-hidden", "false");
  if (cmdInput) cmdInput.value = "";
  renderCommands("");
  cmdInput?.focus();
}

function closeCmd() {
  cmdBackdrop?.classList.remove("open");
  cmdBackdrop?.setAttribute("aria-hidden", "true");
}

document.getElementById("topCmdBtn")?.addEventListener("click", openCmd);
cmdBackdrop?.addEventListener("click", (e) => { if (e.target === cmdBackdrop) closeCmd(); });
cmdInput?.addEventListener("input", (e) => renderCommands(e.target.value));

document.addEventListener("keydown", (e) => {
  const cmdOpen = cmdBackdrop?.classList.contains("open");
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
      if (cmdFiltered.length) {
        cmdSelectedIndex = (cmdSelectedIndex + 1) % cmdFiltered.length;
        updateCmdSelection();
      }
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (cmdFiltered.length) {
        cmdSelectedIndex = (cmdSelectedIndex - 1 + cmdFiltered.length) % cmdFiltered.length;
        updateCmdSelection();
      }
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (cmdFiltered[cmdSelectedIndex]) {
        cmdFiltered[cmdSelectedIndex].run();
        closeCmd();
      }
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
    if (idx >= 1 && idx <= 5) {
      goToChapter(CHAPTERS[idx - 1], true);
    }
  }
});

// =========================================================
// 12. OPTION A PROCEDURAL THREE.JS ARCHITECTURAL STAGE
// =========================================================
function initThreeStage() {
  const stageEl = document.getElementById("stage3d");
  const canvas = document.getElementById("sceneCanvas");
  if (!stageEl || !canvas || typeof window.THREE === "undefined") {
    stageEl?.classList.add("no-webgl");
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (_) {
    stageEl.classList.add("no-webgl");
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.position.set(1.2, 1.8, 7.6);

  // Studio Lights
  const ambientLight = new THREE.AmbientLight(0xf6efe2, 0.72);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffe7c2, 1.35);
  keyLight.position.set(5, 8, 6);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0xd4b483, 1.5, 22);
  rimLight.position.set(-4.5, 3.2, -3.5);
  scene.add(rimLight);

  // Architectural Sculpture Group (centered slightly left-of-right so it frames cleanly behind chapters)
  const root = new THREE.Group();
  root.position.set(0.35, -0.15, 0);
  scene.add(root);

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4b483,
    metalness: 0.78,
    roughness: 0.28,
  });

  const wireMat = new THREE.LineBasicMaterial({
    color: 0xd4b483,
    transparent: true,
    opacity: 0.45,
  });

  const slabMat = new THREE.MeshPhysicalMaterial({
    color: 0x26221e,
    metalness: 0.15,
    roughness: 0.25,
    transparent: true,
    opacity: 0.62,
  });

  // 1) Central Brass Wireframe Trade Globe
  const globeGroup = new THREE.Group();
  globeGroup.position.set(-0.3, 0.45, 0.2);
  root.add(globeGroup);

  const sphereWire = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.SphereGeometry(1.18, 16, 12)),
    wireMat
  );
  globeGroup.add(sphereWire);

  const coreDot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 20), brassMat);
  globeGroup.add(coreDot);

  const eqRing = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.018, 12, 80), brassMat);
  eqRing.rotation.x = Math.PI * 0.44;
  globeGroup.add(eqRing);

  const tiltRing = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.012, 12, 80), brassMat);
  tiltRing.rotation.set(Math.PI * 0.22, Math.PI * 0.35, 0);
  globeGroup.add(tiltRing);

  // 2) Intersecting Architectural Smoked-Glass Monolith Slabs
  const slabDefs = [
    { size: [2.4, 0.14, 1.9], pos: [0, -0.95, 0], rot: [0, 0.22, 0] },
    { size: [0.12, 2.35, 1.45], pos: [1.15, 0.25, -0.35], rot: [0, -0.26, 0] },
    { size: [1.55, 0.1, 1.1], pos: [-0.95, -0.15, 0.55], rot: [0.06, 0.3, 0] },
    { size: [0.1, 1.65, 1.2], pos: [0.4, -0.1, 1.05], rot: [0, 0.48, 0] },
  ];

  slabDefs.forEach((def) => {
    const geom = new THREE.BoxGeometry(...def.size);
    const mesh = new THREE.Mesh(geom, slabMat);
    mesh.position.set(...def.pos);
    mesh.rotation.set(...def.rot);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geom), wireMat);
    mesh.add(edges);
    root.add(mesh);
  });

  // 3) Subtle Architectural Floor Grid
  const gridHelper = new THREE.GridHelper(18, 28, 0x8f7754, 0x3b352d);
  gridHelper.position.y = -1.65;
  gridHelper.material.transparent = true;
  gridHelper.material.opacity = 0.22;
  scene.add(gridHelper);

  // Dynamic Dark <-> Light Theme Re-Lighting
  threeThemeSync = (isLight) => {
    if (isLight) {
      brassMat.color.setHex(0x8c6936);
      wireMat.color.setHex(0x8c6936);
      wireMat.opacity = 0.38;
      slabMat.color.setHex(0xded6c8);
      slabMat.opacity = 0.56;
      ambientLight.intensity = 1.15;
      keyLight.intensity = 1.5;
      gridHelper.material.opacity = 0.16;
    } else {
      brassMat.color.setHex(0xd4b483);
      wireMat.color.setHex(0xd4b483);
      wireMat.opacity = 0.45;
      slabMat.color.setHex(0x26221e);
      slabMat.opacity = 0.62;
      ambientLight.intensity = 0.72;
      keyLight.intensity = 1.35;
      gridHelper.material.opacity = 0.22;
    }
  };
  threeThemeSync(document.documentElement.getAttribute("data-theme") === "light");

  // 3D Anchor Points for Floating HUD Callouts
  const calloutAnchors = {
    export:   { el: document.querySelector('[data-callout="export"]'),   local: new THREE.Vector3(-1.35, 1.05, 0.45) },
    idx:      { el: document.querySelector('[data-callout="idx"]'),      local: new THREE.Vector3(1.25, 0.9, -0.25) },
    radar:    { el: document.querySelector('[data-callout="radar"]'),    local: new THREE.Vector3(0.65, -0.75, 1.15) },
    ventures: { el: document.querySelector('[data-callout="ventures"]'), local: new THREE.Vector3(-1.15, -0.85, -0.45) },
  };
  const projVec = new THREE.Vector3();

  // Camera Waypoints across the 5 Scroll Chapters
  const waypoints = [
    { pos: new THREE.Vector3(1.1, 1.5, 7.2),  look: new THREE.Vector3(0.2, 0.1, 0) },    // 01 Arrival
    { pos: new THREE.Vector3(-2.6, 1.2, 6.2), look: new THREE.Vector3(-0.3, 0.35, 0.2) },// 02 Export
    { pos: new THREE.Vector3(3.4, 1.7, 5.8),  look: new THREE.Vector3(0.8, 0.2, -0.2) }, // 03 IDX
    { pos: new THREE.Vector3(1.6, -0.2, 6.6), look: new THREE.Vector3(0.2, -0.3, 0.5) }, // 04 Radar
    { pos: new THREE.Vector3(-1.8, 2.3, 6.8), look: new THREE.Vector3(0.1, 0.0, 0) },    // 05 Ventures
  ];

  const targetCamPos = new THREE.Vector3().copy(waypoints[0].pos);
  const currentLook = new THREE.Vector3().copy(waypoints[0].look);
  const targetLook = new THREE.Vector3().copy(waypoints[0].look);
  let pointerX = 0;
  let pointerY = 0;

  if (isFinePointer && !prefersReducedMotion) {
    window.addEventListener("pointermove", (e) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
  }

  function updateCallouts() {
    if (window.innerWidth <= 1020) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    Object.values(calloutAnchors).forEach(({ el, local }) => {
      if (!el) return;
      projVec.copy(local);
      root.localToWorld(projVec);
      projVec.project(camera);

      const x = (projVec.x * 0.5 + 0.5) * w;
      const y = (-projVec.y * 0.5 + 0.5) * h;
      const inView = projVec.z < 1 && x > 40 && x < w - 180 && y > 84 && y < h - 84;
      el.classList.toggle("visible", inView);
      if (inView) {
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      }
    });
  }

  let rafId = null;
  let clockT = 0;

  function renderFrame() {
    if (document.hidden) {
      rafId = null;
      return;
    }

    // Interpolate camera along scroll chapters
    const scaled = scrollProgress * (waypoints.length - 1);
    const idx = Math.min(waypoints.length - 2, Math.floor(scaled));
    const frac = scaled - idx;

    targetCamPos.lerpVectors(waypoints[idx].pos, waypoints[idx + 1].pos, frac);
    targetCamPos.x += pointerX * 0.35;
    targetCamPos.y -= pointerY * 0.22;

    targetLook.lerpVectors(waypoints[idx].look, waypoints[idx + 1].look, frac);

    if (prefersReducedMotion) {
      camera.position.copy(targetCamPos);
      currentLook.copy(targetLook);
    } else {
      camera.position.lerp(targetCamPos, 0.075);
      currentLook.lerp(targetLook, 0.08);
      clockT += 0.0045;
      globeGroup.rotation.y = clockT;
      eqRing.rotation.z = clockT * 0.6;
      root.rotation.y = Math.sin(clockT * 0.35) * 0.08;
    }

    camera.lookAt(currentLook);
    renderer.render(scene, camera);
    updateCallouts();

    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(renderFrame);
    } else {
      rafId = null;
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !rafId) {
      renderFrame();
    }
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (prefersReducedMotion) renderFrame();
  });

  if (prefersReducedMotion) {
    window.addEventListener("scroll", () => { renderFrame(); }, { passive: true });
  }

  renderFrame();
}

// =========================================================
// INIT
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
handleInitialOrChangedHash(true);
updateScrollTelemetry();
initThreeStage();
