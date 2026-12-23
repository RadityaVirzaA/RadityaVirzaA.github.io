// Studio-Editorial Portfolio: Pointer spotlight, Case Study drawer, Live Export/IDX/Radar sandboxes, Theme & ⌘K

const CASE_STUDIES = {
  export: {
    tag: "EXPORT TRADE · WEB APP",
    title: "Export Copilot ID",
    live: "https://radityavirzaa.github.io/export-copilot-id/",
    repo: "https://github.com/RadityaVirzaA/export-copilot-id",
    problem: "Small Indonesian exporters quote FOB/CIF prices in messy spreadsheets, miscalculate FX shifts, and waste hours hunting 6-digit HS codes and mandatory LARTAS documents.",
    architecture: [
      "Zero-backend static web app hosted on GitHub Pages for instant load on mobile & desktop.",
      "Live spot FX rates (USD, EUR, AED, SGD, JPY → IDR) fetched from open.er-api.com with offline fallback.",
      "Bundled 5,613 official HS 2022 6-digit codes (~646 KB JSON) with Indonesian-to-English alias search and chapter-level export document rules.",
      "Dedicated @media print layout turns live quote inputs into a clean Proforma Quotation PDF with one click.",
    ],
    decision: "Kept everything client-side with vanilla JS so exporters can run sensitive margin simulations privately without logins or server costs.",
  },
  idx: {
    tag: "FINTECH & MARKETS · DATA PIPELINE",
    title: "IDX Macro & Commodity Brief",
    live: "https://radityavirzaa.github.io/idx-macro-brief/",
    repo: "https://github.com/RadityaVirzaA/idx-macro-brief",
    problem: "Most retail stock tools show isolated tickers without connecting global commodities (Gold, Oil, Copper, Coffee) and USD/IDR directly to multi-sector Indonesian equities.",
    architecture: [
      "Python pipeline (fetch_market.py) pulls 30-day historical closes from Yahoo Finance v8 Chart API + live Indonesian headlines via Google News RSS.",
      "GitHub Actions cron refreshes data/market_data.json automatically every weekday at 17:30 WIB (post-IDX close).",
      "Gemini 2.5 Flash synthesizes daily regime & commodity-to-IDX transmission, with a deterministic quantitative engine fallback.",
      "Frontend renders pure inline SVG sparklines, sector rotation horizontal bars, and a slide-in 30D stock detail drawer.",
    ],
    decision: "Pre-computing JSON on GitHub Actions eliminates CORS failures, API rate-limits on visitor browsers, and backend hosting bills.",
  },
  radar: {
    tag: "AI AUTOMATION · SCHEDULED AGENT",
    title: "Seminar Radar AI",
    live: "",
    repo: "https://github.com/RadityaVirzaA/seminar-radar-ai",
    problem: "High-signal offline tech, IDX, and business networking events in Jabodetabek are scattered across Luma, Meetup, AllEvents, and news sites—buried under webinars and placeholder spam.",
    architecture: [
      "Multi-source Python collectors prioritize official Luma & Meetup in-person listings over AllEvents mirrors and deduplicate by normalized title.",
      "Strict pre-filter blocks webinars/online events, non-Jabodetabek cities, stale news recaps, and 'lorem ipsum' placeholder spam.",
      "Single batch prompt to Gemini 2.5 Flash scores relevance (1–10) and writes 1-sentence Indonesian takeaways; seen_events.json prevents repeat emails.",
    ],
    decision: "Batching all candidates into 1 Gemini API call per run keeps usage under 1% of the free tier while maintaining high curation quality.",
  },
};

// 1. Live Jakarta WIB Clock
function updateJakartaClock() {
  const el = document.getElementById("jakartaClock");
  if (!el) return;
  try {
    const now = new Date().toLocaleTimeString("en-GB", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    el.textContent = `Depok, ID · ${now} WIB`;
  } catch (_) {
    el.textContent = "Depok, ID · WIB";
  }
}

// 2. Scroll Progress Hairline
window.addEventListener("scroll", () => {
  const docH = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docH > 0 ? Math.min(100, (window.scrollY / docH) * 100) : 0;
  const bar = document.getElementById("progressBar");
  if (bar) bar.style.width = `${pct}%`;
}, { passive: true });

// 3. Pointer-Tracking Subtle Spotlight on Cards (Linear / Raycast craft)
document.querySelectorAll(".spot-card").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  });
});

// 4. Theme Toggle (Default: Studio Dark <-> Warm Paper Light)
const themeBtn = document.getElementById("themeBtn");
function applyTheme(theme) {
  if (theme === "light") {
    document.documentElement.setAttribute("data-theme", "light");
    if (themeBtn) themeBtn.textContent = "Dark";
  } else {
    document.documentElement.removeAttribute("data-theme");
    if (themeBtn) themeBtn.textContent = "Light";
  }
  try { localStorage.setItem("rv_theme_v2", theme); } catch (_) {}
}
const savedTheme = (() => { try { return localStorage.getItem("rv_theme_v2"); } catch (_) { return null; } })();
if (savedTheme === "light") applyTheme("light");
themeBtn?.addEventListener("click", () => {
  const isLight = document.documentElement.getAttribute("data-theme") === "light";
  applyTheme(isLight ? "dark" : "light");
});

// 5. Copy Email Buttons
function wireCopyButton(btnId) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  const orig = btn.textContent;
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText("radityavirza2629@gmail.com");
      btn.textContent = "Copied ✓";
      setTimeout(() => (btn.textContent = orig), 1700);
    } catch (_) {
      window.open("https://mail.google.com/mail/?view=cm&to=radityavirza2629@gmail.com", "_blank", "noopener");
    }
  });
}

// 6. Case Study Slide-Over Drawer
const csBackdrop = document.getElementById("csBackdrop");
const csDrawer = document.getElementById("csDrawer");

function openCaseStudy(key) {
  const cs = CASE_STUDIES[key];
  if (!cs) return;
  csDrawer.innerHTML = `
    <div class="cs-head">
      <div>
        <div class="w-meta">${cs.tag}</div>
        <h3 class="cs-title">${cs.title}</h3>
      </div>
      <button class="icon-pill" id="closeCsBtn" type="button">Esc</button>
    </div>
    <div class="cs-block">
      <h4>The Problem</h4>
      <p>${cs.problem}</p>
    </div>
    <div class="cs-block">
      <h4>Architecture &amp; Build</h4>
      <ul>${cs.architecture.map((a) => `<li>${a}</li>`).join("")}</ul>
    </div>
    <div class="cs-block">
      <h4>Key Engineering Decision</h4>
      <p>${cs.decision}</p>
    </div>
    <div class="w-actions" style="margin-top:auto;padding-top:12px;border-top:1px solid var(--line);">
      ${cs.live ? `<a class="w-btn w-btn-primary" href="${cs.live}" target="_blank" rel="noopener">Open Live App ↗</a>` : ""}
      <a class="w-btn" href="${cs.repo}" target="_blank" rel="noopener">View GitHub Repo ↗</a>
    </div>
  `;
  csBackdrop.classList.add("open");
  csDrawer.classList.add("open");
  csDrawer.setAttribute("aria-hidden", "false");
  document.getElementById("closeCsBtn").onclick = closeCaseStudy;
}

function closeCaseStudy() {
  csBackdrop.classList.remove("open");
  csDrawer.classList.remove("open");
  csDrawer.setAttribute("aria-hidden", "true");
}

document.querySelectorAll("[data-case]").forEach((btn) => {
  btn.addEventListener("click", () => openCaseStudy(btn.dataset.case));
});
csBackdrop?.addEventListener("click", closeCaseStudy);

// 7. Live Export Margin Sandbox
let sbTerm = "FOB";
function updateExportSandbox() {
  const tons = parseInt(document.getElementById("sbVolSlider")?.value || "18", 10);
  const kg = tons * 1000;
  const fx = 16200;
  const buyUsd = (kg * 17500) / fx;
  const sellUsd = kg * 1.45;
  const inlandDocsUsd = sbTerm === "EXW" ? 0 : (6500000 + 5200000) / fx;
  const freightUsd = sbTerm === "CIF" ? Math.round((tons / 18) * 2400) : 0;
  const insUsd = sbTerm === "CIF" ? sellUsd * 1.1 * 0.005 : 0;
  const logUsd = inlandDocsUsd + freightUsd + insUsd;
  const costUsd = buyUsd + logUsd;
  const profitUsd = sellUsd - costUsd;
  const margin = (profitUsd / sellUsd) * 100;
  const be = costUsd / kg;

  document.getElementById("sbVolLabel").textContent = `${tons}T`;
  document.getElementById("sbProfit").textContent = (profitUsd < 0 ? "-$" : "$") + Math.abs(Math.round(profitUsd)).toLocaleString("en-US");
  document.getElementById("sbMargin").textContent = `${margin.toFixed(1)}% margin`;
  document.getElementById("sbRev").textContent = `$${Math.round(sellUsd).toLocaleString("en-US")}`;
  document.getElementById("sbBe").textContent = `$${be.toFixed(2)}/kg`;

  const base = Math.max(sellUsd, costUsd, 1);
  document.getElementById("sbBarCogs").style.width = `${(buyUsd / base) * 100}%`;
  document.getElementById("sbBarLog").style.width = `${(logUsd / base) * 100}%`;
  document.getElementById("sbBarProf").style.width = `${(Math.max(0, profitUsd) / base) * 100}%`;
}

document.querySelectorAll("#sbIncotermGroup .seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#sbIncotermGroup .seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    sbTerm = btn.dataset.term;
    updateExportSandbox();
  });
});
document.getElementById("sbVolSlider")?.addEventListener("input", updateExportSandbox);

// 8. Live IDX Market Widget
let idxPayload = {
  updated_at_wib: "Live Feed",
  macro: [
    { label: "IHSG", price: 5213.26, change_1d_pct: 0.41, unit: "pts" },
    { label: "USD / IDR", price: 16210, change_1d_pct: 0.28, unit: "IDR" },
    { label: "Gold", price: 2642.5, change_1d_pct: 0.85, unit: "USD/oz" },
    { label: "WTI Oil", price: 69.8, change_1d_pct: -0.45, unit: "USD/bbl" },
  ],
  stocks: [
    { symbol: "ANTM.JK", price: 1580, change_1m_pct: 6.4 },
    { symbol: "ADRO.JK", price: 2490, change_1m_pct: 4.1 },
    { symbol: "BBCA.JK", price: 9850, change_1m_pct: 1.9 },
    { symbol: "TLKM.JK", price: 2740, change_1m_pct: -1.6 },
  ],
};
let idxView = "macro";

function renderIdxSandbox() {
  const grid = document.getElementById("sbIdxGrid");
  if (!grid) return;
  if (idxView === "macro") {
    grid.innerHTML = (idxPayload.macro || []).slice(0, 4).map((m) => {
      const cls = m.change_1d_pct >= 0 ? "color:var(--pos);" : "color:var(--neg);";
      const sign = m.change_1d_pct >= 0 ? "+" : "";
      const pfx = m.unit === "IDR" ? "Rp " : (m.unit || "").startsWith("USD") ? "$" : "";
      const val = m.unit === "IDR" ? Math.round(m.price).toLocaleString("id-ID") : m.price.toLocaleString("en-US", { maximumFractionDigits: 1 });
      return `<div class="idx-tile">
        <div><div class="idx-k">${m.label.replace(" (IDX Composite)", "").replace(" (COMEX)", "")}</div><div class="idx-v">${pfx}${val}</div></div>
        <span class="idx-d" style="${cls}">${sign}${m.change_1d_pct.toFixed(1)}%</span>
      </div>`;
    }).join("");
  } else {
    grid.innerHTML = [...(idxPayload.stocks || [])]
      .sort((a, b) => Math.abs(b.change_1m_pct) - Math.abs(a.change_1m_pct))
      .slice(0, 4)
      .map((s) => {
        const cls = s.change_1m_pct >= 0 ? "color:var(--pos);" : "color:var(--neg);";
        const sign = s.change_1m_pct >= 0 ? "+" : "";
        return `<div class="idx-tile">
          <div><div class="idx-k">${s.symbol.replace(".JK", "")}</div><div class="idx-v">Rp ${Math.round(s.price).toLocaleString("id-ID")}</div></div>
          <span class="idx-d" style="${cls}">${sign}${s.change_1m_pct.toFixed(1)}%</span>
        </div>`;
      }).join("");
  }
}

async function fetchLiveIdx() {
  try {
    const res = await fetch("/idx-macro-brief/data/market_data.json");
    if (res.ok) {
      const d = await res.json();
      if (d?.macro?.length) {
        idxPayload = d;
        const st = document.getElementById("sbIdxStamp");
        if (st) st.textContent = `SYNCED · ${d.updated_at_wib || "Live"}`;
        renderIdxSandbox();
      }
    }
  } catch (_) {}
}

document.querySelectorAll("#sbIdxTabs .seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#sbIdxTabs .seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    idxView = btn.dataset.view;
    renderIdxSandbox();
  });
});

// 9. Seminar Radar Filter
const RADAR_SAMPLES = [
  { cat: "ai", title: "ERIA × AI Salon Indonesia", sub: "Sentral Senayan II · Offline", score: "10/10" },
  { cat: "ai", title: "AI for Indonesia Hackathon", sub: "BINUS JWC Senayan · Luma", score: "9/10" },
  { cat: "export", title: "Indonesia Furniture Expo (IFEX)", sub: "ICE BSD · B2B Export", score: "9/10" },
];
function renderRadar(cat = "all") {
  const list = document.getElementById("sbRadarList");
  if (!list) return;
  const rows = cat === "all" ? RADAR_SAMPLES : RADAR_SAMPLES.filter((r) => r.cat === cat);
  list.innerHTML = rows.map((r) => `
    <div class="radar-row">
      <div><strong>${r.title}</strong><div class="radar-sub">${r.sub}</div></div>
      <span class="radar-score">${r.score}</span>
    </div>
  `).join("");
}
document.querySelectorAll("#sbRadarTabs .seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#sbRadarTabs .seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderRadar(btn.dataset.cat);
  });
});

// 10. Expandable Experience
document.querySelectorAll(".exp-trigger").forEach((t) => {
  t.addEventListener("click", () => t.closest(".exp-item")?.classList.toggle("open"));
});

// 11. Command Palette (⌘K)
const COMMANDS = [
  { label: "Open Export Copilot ID", hint: "Live App", run: () => window.open("https://radityavirzaa.github.io/export-copilot-id/", "_blank", "noopener") },
  { label: "Open IDX Macro & Commodity Brief", hint: "Live App", run: () => window.open("https://radityavirzaa.github.io/idx-macro-brief/", "_blank", "noopener") },
  { label: "Read Export Copilot Case Study", hint: "Drawer", run: () => openCaseStudy("export") },
  { label: "Read IDX Brief Case Study", hint: "Drawer", run: () => openCaseStudy("idx") },
  { label: "Read Seminar Radar Case Study", hint: "Drawer", run: () => openCaseStudy("radar") },
  { label: "Jump to Ventures", hint: "#ventures", run: () => document.getElementById("ventures")?.scrollIntoView({ behavior: "smooth" }) },
  { label: "Copy Email", hint: "radityavirza2629@gmail.com", run: () => navigator.clipboard?.writeText("radityavirza2629@gmail.com") },
  { label: "Toggle Dark / Light Theme", hint: "Theme", run: () => themeBtn?.click() },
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
cmdBackdrop?.addEventListener("click", (e) => { if (e.target === cmdBackdrop) closeCmd(); });
cmdInput?.addEventListener("input", (e) => renderCommands(e.target.value));

document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    cmdBackdrop.classList.contains("open") ? closeCmd() : openCmd();
  } else if (e.key === "Escape") {
    if (cmdBackdrop.classList.contains("open")) closeCmd();
    if (csDrawer.classList.contains("open")) closeCaseStudy();
  }
});

// 12. Scroll Reveal
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1 }
);
document.querySelectorAll(".reveal:not(.in)").forEach((el) => observer.observe(el));

// Init
updateJakartaClock();
setInterval(updateJakartaClock, 30000);
wireCopyButton("heroCopyEmail");
wireCopyButton("footerCopyEmail");
updateExportSandbox();
renderIdxSandbox();
fetchLiveIdx();
renderRadar("all");
