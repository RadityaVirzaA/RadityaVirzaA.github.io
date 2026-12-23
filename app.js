// Builder Workbench Controller: 5-Room App Navigation (Keys 1-5, Hash, Dock, ⌘K) + Live Interactive Tools

const ROOM_ORDER = ["overview", "export", "idx", "radar", "ventures"];
const ROOM_SLUGS = {
  overview: "overview",
  export: "export-copilot-id",
  idx: "idx-macro-brief",
  radar: "seminar-radar-ai",
  ventures: "ventures-and-notes",
};

let currentRoom = "overview";

function switchRoom(room, pushHash = true) {
  if (!ROOM_ORDER.includes(room)) room = "overview";
  currentRoom = room;

  document.querySelectorAll(".room").forEach((el) => {
    el.classList.toggle("active", el.id === `room-${room}`);
  });
  document.querySelectorAll("[data-room]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.room === room);
  });

  const crumb = document.getElementById("crumbLabel");
  if (crumb) crumb.textContent = ROOM_SLUGS[room] || room;

  if (pushHash) {
    try { history.replaceState(null, "", `#${room}`); } catch (_) {}
  }
  window.scrollTo({ top: 0, behavior: "instant" });
}

document.querySelectorAll("[data-room]").forEach((btn) => {
  btn.addEventListener("click", () => switchRoom(btn.dataset.room));
});
document.querySelectorAll("[data-goto]").forEach((btn) => {
  btn.addEventListener("click", () => switchRoom(btn.dataset.goto));
});

// Restore room from URL hash if present
const initHash = (window.location.hash || "").replace("#", "").trim();
if (ROOM_ORDER.includes(initHash)) switchRoom(initHash, false);

// 1. Live Jakarta WIB Clock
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

// 2. Pointer Spotlight on Cards
document.querySelectorAll(".spot-card").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  });
});

// 3. Theme Toggle (Studio Dark default <-> Warm Paper Light)
const themeBtn = document.getElementById("themeBtn");
function applyTheme(theme) {
  if (theme === "light") {
    document.documentElement.setAttribute("data-theme", "light");
    if (themeBtn) themeBtn.textContent = "Dark";
  } else {
    document.documentElement.removeAttribute("data-theme");
    if (themeBtn) themeBtn.textContent = "Light";
  }
  try { localStorage.setItem("rv_wb_theme", theme); } catch (_) {}
}
const savedTheme = (() => { try { return localStorage.getItem("rv_wb_theme"); } catch (_) { return null; } })();
if (savedTheme === "light") applyTheme("light");
themeBtn?.addEventListener("click", () => {
  const isLight = document.documentElement.getAttribute("data-theme") === "light";
  applyTheme(isLight ? "dark" : "light");
});

// 4. Copy Email Helpers
function wireCopy(id) {
  const btn = document.getElementById(id);
  if (!btn) return;
  const orig = btn.textContent;
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText("radityavirza2629@gmail.com");
      btn.textContent = "Copied ✓";
      setTimeout(() => (btn.textContent = orig), 1600);
    } catch (_) {
      window.open("https://mail.google.com/mail/?view=cm&to=radityavirza2629@gmail.com", "_blank", "noopener");
    }
  });
}
wireCopy("railCopyBtn");
wireCopy("ovCopyBtn");

// 5. ROOM 2 — Export Copilot ID Multi-Commodity Live Workbench + Quick HS Tester
const EXPORT_PRESETS = {
  charcoal: { hs: "4402.20", buyIdr: 17500, sellUsd: 1.45, inlandIdr: 6500000, docsIdr: 5200000, freightBase: 2400, defaultTons: 18 },
  coffee:   { hs: "0901.11", buyIdr: 118000, sellUsd: 9.80, inlandIdr: 3200000, docsIdr: 3800000, freightBase: 1650, defaultTons: 5 },
  teak:     { hs: "9403.60", buyIdr: 72000, sellUsd: 6.40, inlandIdr: 7500000, docsIdr: 6800000, freightBase: 2900, defaultTons: 6 },
};
let exPresetKey = "charcoal";
let exTerm = "FOB";
let spotUsdIdr = 16200;

async function syncSpotFx() {
  try {
    const r = await fetch("https://open.er-api.com/v6/latest/USD");
    if (r.ok) {
      const d = await r.json();
      if (d?.rates?.IDR) {
        spotUsdIdr = Math.round(d.rates.IDR);
        updateExportWorkbench();
      }
    }
  } catch (_) {}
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

  document.getElementById("exVolText").textContent = `${kg.toLocaleString("en-US")} kg (${tons}T)`;
  document.getElementById("exFxText").textContent = `Rp ${fx.toLocaleString("id-ID")} (${shockPct >= 0 ? "+" : ""}${shockPct.toFixed(1)}%)`;
  document.getElementById("exBasisLabel").textContent = `NET PROFIT · ${exTerm}`;
  document.getElementById("exProfitUsd").textContent = `${profitUsd < 0 ? "-$" : "$"}${Math.abs(Math.round(profitUsd)).toLocaleString("en-US")}`;
  document.getElementById("exProfitIdr").textContent = `Rp ${Math.round(profitIdr).toLocaleString("id-ID")}`;
  document.getElementById("exMarginPill").textContent = `${margin.toFixed(1)}% margin`;
  document.getElementById("exRev").textContent = `$${Math.round(revUsd).toLocaleString("en-US")}`;
  document.getElementById("exBe").textContent = `$${be.toFixed(2)}/kg`;
  document.getElementById("exHsBadge").textContent = p.hs;

  const base = Math.max(revUsd, totalCostUsd, 1);
  document.getElementById("exBarCogs").style.width = `${(cogsUsd / base) * 100}%`;
  document.getElementById("exBarLog").style.width = `${(logUsd / base) * 100}%`;
  document.getElementById("exBarProf").style.width = `${(Math.max(0, profitUsd) / base) * 100}%`;
}

document.querySelectorAll("#exPresetGroup .seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#exPresetGroup .seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    exPresetKey = btn.dataset.preset;
    const range = document.getElementById("exVolRange");
    if (range) range.value = String(EXPORT_PRESETS[exPresetKey].defaultTons);
    updateExportWorkbench();
  });
});
document.querySelectorAll("#exTermGroup .seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#exTermGroup .seg-btn").forEach((b) => b.classList.remove("active"));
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

// 6. ROOM 3 — IDX Macro & Commodity Brief Terminal Stage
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

function renderIdxStage() {
  const box = document.getElementById("idxStageBody");
  if (!box) return;

  if (idxActiveTab === "macro") {
    box.innerHTML = `<div class="idx-stage-grid">${(idxData.macro || []).slice(0, 6).map((m) => {
      const cls = m.change_1d_pct >= 0 ? "color:var(--pos);" : "color:var(--neg);";
      const s = m.change_1d_pct >= 0 ? "+" : "";
      const pfx = m.unit === "IDR" ? "Rp " : (m.unit || "").startsWith("USD") ? "$" : "";
      const val = m.unit === "IDR" ? Math.round(m.price).toLocaleString("id-ID") : m.price.toLocaleString("en-US", { maximumFractionDigits: 2 });
      return `<div class="idx-card">
        <div class="idx-card-k">${m.label.replace(" (IDX Composite)", "")}</div>
        <div class="idx-card-v">${pfx}${val}</div>
        <div class="idx-card-d" style="${cls}">1D ${s}${m.change_1d_pct.toFixed(2)}%</div>
      </div>`;
    }).join("")}</div>`;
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
      const w = Math.max(8, (Math.abs(r.avg) / maxAbs) * 100);
      const col = r.avg >= 0 ? "var(--pos)" : "var(--neg)";
      const s = r.avg >= 0 ? "+" : "";
      return `<div class="sector-row">
        <span>${r.sec}</span>
        <div class="sector-track"><div class="sector-fill" style="width:${w}%;background:${col};"></div></div>
        <span style="font-family:'IBM Plex Mono',monospace;font-size:0.78rem;text-align:right;color:${col};">${s}${r.avg.toFixed(1)}%</span>
      </div>`;
    }).join("");
    return;
  }

  box.innerHTML = `<div class="idx-stage-grid">${(idxData.stocks || []).slice(0, 6).map((st) => {
    const cls = st.change_1m_pct >= 0 ? "color:var(--pos);" : "color:var(--neg);";
    const s = st.change_1m_pct >= 0 ? "+" : "";
    return `<div class="idx-card">
      <div class="idx-card-k">${st.symbol.replace(".JK", "")} · ${st.sector.split(" ")[0]}</div>
      <div class="idx-card-v">Rp ${Math.round(st.price).toLocaleString("id-ID")}</div>
      <div class="idx-card-d" style="${cls}">1M ${s}${st.change_1m_pct.toFixed(1)}%</div>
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
        if (stamp) stamp.textContent = `SYNCED · ${d.updated_at_wib || "Live"}`;
        renderIdxStage();
      }
    }
  } catch (_) {}
}

document.querySelectorAll("#idxTabGroup .seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#idxTabGroup .seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    idxActiveTab = btn.dataset.tab;
    renderIdxStage();
  });
});

// 7. ROOM 4 — Seminar Radar AI Pipeline Inspector & Filter
const PIPE_EXPLANATIONS = {
  collect: "Stage 01 — Pulls Luma Jakarta & Meetup physical events FIRST, then AllEvents Jabodetabek and Google News RSS. Deduplicates by normalized title so official registration links always beat third-party mirrors.",
  prefilter: "Stage 02 — Deterministic guard drops all webinars/Zoom/online listings, non-Jabodetabek cities, past-event news recaps, and template spam containing 'lorem ipsum'.",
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
        <div style="font-size:0.75rem;color:var(--muted);">${e.venue}</div>
      </div>
      <span class="pill-pos">${e.score}</span>
    </div>
  `).join("");
}
document.querySelectorAll("#radarFilterGroup .seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#radarFilterGroup .seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderRadarStage(btn.dataset.cat);
  });
});

// 8. ROOM 5 — Expandable Experience Ledger
document.querySelectorAll(".exp-trigger").forEach((t) => {
  t.addEventListener("click", () => t.closest(".exp-item")?.classList.toggle("open"));
});

// 9. Command Palette (⌘K / Ctrl+K) & Keyboard Room Shortcuts (1–5)
const COMMANDS = [
  { label: "1 · Go to Overview", hint: "Key 1", run: () => switchRoom("overview") },
  { label: "2 · Go to Export Copilot ID Stage", hint: "Key 2", run: () => switchRoom("export") },
  { label: "3 · Go to IDX Macro Brief Stage", hint: "Key 3", run: () => switchRoom("idx") },
  { label: "4 · Go to Seminar Radar AI Stage", hint: "Key 4", run: () => switchRoom("radar") },
  { label: "5 · Go to Ventures, Experience & Notes", hint: "Key 5", run: () => switchRoom("ventures") },
  { label: "Launch Full Export Copilot ID App", hint: "External", run: () => window.open("https://radityavirzaa.github.io/export-copilot-id/", "_blank", "noopener") },
  { label: "Launch Full IDX Macro Dashboard", hint: "External", run: () => window.open("https://radityavirzaa.github.io/idx-macro-brief/", "_blank", "noopener") },
  { label: "Copy Email Address", hint: "radityavirza2629@gmail.com", run: () => navigator.clipboard?.writeText("radityavirza2629@gmail.com") },
  { label: "Open LinkedIn Profile", hint: "External", run: () => window.open("https://www.linkedin.com/in/radityavirza/", "_blank", "noopener") },
  { label: "Toggle Dark / Light Theme", hint: "Appearance", run: () => themeBtn?.click() },
];

const cmdBackdrop = document.getElementById("cmdBackdrop");
const cmdInput = document.getElementById("cmdInput");
const cmdList = document.getElementById("cmdList");

function renderCommands(q = "") {
  const low = q.trim().toLowerCase();
  const filtered = COMMANDS.filter((c) => !low || c.label.toLowerCase().includes(low) || c.hint.toLowerCase().includes(low));
  cmdList.innerHTML = filtered.map((c) =>
    `<button class="cmd-item" type="button"><span>${c.label}</span><span class="cmd-hint">${c.hint}</span></button>`
  ).join("");
  cmdList.querySelectorAll(".cmd-item").forEach((btn, i) => {
    btn.onclick = () => { filtered[i].run(); closeCmd(); };
  });
}
function openCmd() {
  cmdBackdrop.classList.add("open");
  cmdBackdrop.setAttribute("aria-hidden", "false");
  cmdInput.value = "";
  renderCommands();
  setTimeout(() => cmdInput.focus(), 20);
}
function closeCmd() {
  cmdBackdrop.classList.remove("open");
  cmdBackdrop.setAttribute("aria-hidden", "true");
}

document.getElementById("cmdBtn")?.addEventListener("click", openCmd);
document.getElementById("topCmdBtn")?.addEventListener("click", openCmd);
cmdBackdrop?.addEventListener("click", (e) => { if (e.target === cmdBackdrop) closeCmd(); });
cmdInput?.addEventListener("input", (e) => renderCommands(e.target.value));

document.addEventListener("keydown", (e) => {
  const tag = (e.target?.tagName || "").toLowerCase();
  const inInput = tag === "input" || tag === "textarea" || tag === "select";

  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    cmdBackdrop.classList.contains("open") ? closeCmd() : openCmd();
    return;
  }
  if (e.key === "Escape" && cmdBackdrop.classList.contains("open")) {
    closeCmd();
    return;
  }
  if (!inInput && !e.metaKey && !e.ctrlKey && !e.altKey && !cmdBackdrop.classList.contains("open")) {
    const idx = parseInt(e.key, 10);
    if (idx >= 1 && idx <= 5) {
      switchRoom(ROOM_ORDER[idx - 1]);
    }
  }
});

// Init All Rooms
updateClock();
setInterval(updateClock, 30000);
updateExportWorkbench();
syncSpotFx();
renderQuickHs("");
renderIdxStage();
fetchLiveIdxData();
renderPipeStep("collect");
renderRadarStage("all");
