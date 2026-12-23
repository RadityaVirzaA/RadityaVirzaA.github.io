// Portfolio interactivity: live Export sandbox, live IDX JSON fetch, filterable Radar, stack filter, theme toggle, expandable timeline & ⌘K palette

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

// 3. Theme Toggle (Ivory Paper <-> Warm Charcoal)
const themeBtn = document.getElementById("themeBtn");
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  if (themeBtn) themeBtn.textContent = theme === "dark" ? "Light" : "Dark";
  try { localStorage.setItem("rv_theme", theme); } catch (_) {}
}
const savedTheme = (() => { try { return localStorage.getItem("rv_theme"); } catch (_) { return null; } })();
if (savedTheme === "dark") applyTheme("dark");
themeBtn?.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
});

// 4. Copy Email Buttons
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

// 5. Stack Filter -> Highlights matching project cards
document.querySelectorAll("#stackFilter .stack-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    const skill = chip.dataset.skill;
    document.querySelectorAll("#stackFilter .stack-chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");

    let matches = 0;
    document.querySelectorAll(".showcase-card").forEach((card) => {
      const skills = (card.dataset.skills || "").split(" ");
      if (skill === "all") {
        card.classList.remove("dimmed", "highlighted");
        matches++;
      } else if (skills.includes(skill)) {
        card.classList.remove("dimmed");
        card.classList.add("highlighted");
        matches++;
      } else {
        card.classList.add("dimmed");
        card.classList.remove("highlighted");
      }
    });
    const status = document.getElementById("stackStatus");
    if (status) status.textContent = skill === "all" ? `All (${matches})` : `${matches} match${matches > 1 ? "es" : ""}`;
  });
});

// 6. Live Mini-Sandbox 1: Export Copilot ID (Charcoal Briquettes live math)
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

// 7. Live Mini-Sandbox 2: IDX Macro & Commodity Brief (real same-origin fetch)
let idxPayload = {
  updated_at_wib: "Market Snapshot",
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
    const items = (idxPayload.macro || []).slice(0, 4);
    grid.innerHTML = items.map((m) => {
      const cls = m.change_1d_pct >= 0 ? "color:#15803d;" : "color:#b91c1c;";
      const sign = m.change_1d_pct >= 0 ? "+" : "";
      const pfx = m.unit === "IDR" ? "Rp " : (m.unit || "").startsWith("USD") ? "$" : "";
      const val = m.unit === "IDR" ? Math.round(m.price).toLocaleString("id-ID") : m.price.toLocaleString("en-US", { maximumFractionDigits: 1 });
      return `<div class="idx-tile">
        <div><div class="idx-tile-k">${m.label.replace(" (IDX Composite)", "").replace(" (COMEX)", "")}</div><div class="idx-tile-v">${pfx}${val}</div></div>
        <span class="idx-tile-d" style="${cls}">${sign}${m.change_1d_pct.toFixed(2)}%</span>
      </div>`;
    }).join("");
  } else {
    const items = [...(idxPayload.stocks || [])]
      .sort((a, b) => Math.abs(b.change_1m_pct) - Math.abs(a.change_1m_pct))
      .slice(0, 4);
    grid.innerHTML = items.map((s) => {
      const cls = s.change_1m_pct >= 0 ? "color:#15803d;" : "color:#b91c1c;";
      const sign = s.change_1m_pct >= 0 ? "+" : "";
      return `<div class="idx-tile">
        <div><div class="idx-tile-k">${s.symbol.replace(".JK", "")}</div><div class="idx-tile-v">Rp ${Math.round(s.price).toLocaleString("id-ID")}</div></div>
        <span class="idx-tile-d" style="${cls}">${sign}${s.change_1m_pct.toFixed(1)}% 1M</span>
      </div>`;
    }).join("");
  }
}

async function fetchLiveIdxForPortfolio() {
  try {
    const res = await fetch("/idx-macro-brief/data/market_data.json");
    if (res.ok) {
      const d = await res.json();
      if (d?.macro?.length) {
        idxPayload = d;
        const st = document.getElementById("sbIdxStamp");
        if (st) st.textContent = `LIVE · ${d.updated_at_wib || "Synced"}`;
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

// 8. Live Mini-Sandbox 3: Seminar Radar AI Filter
const RADAR_SAMPLES = [
  { cat: "ai", title: "ERIA × AI Salon Indonesia", sub: "Sentral Senayan II · Offline", score: "10/10" },
  { cat: "ai", title: "AI for Indonesia Hackathon", sub: "BINUS JWC Senayan · Luma", score: "9/10" },
  { cat: "export", title: "Indonesia Furniture Expo (IFEX)", sub: "ICE BSD Tangerang · B2B Export", score: "9/10" },
  { cat: "idx", title: "Sekolah Pasar Modal (Offline)", sub: "Gedung BEI SCBD · IDX Official", score: "9/10" },
];
function renderRadarSandbox(cat = "all") {
  const list = document.getElementById("sbRadarList");
  if (!list) return;
  const rows = cat === "all" ? RADAR_SAMPLES.slice(0, 3) : RADAR_SAMPLES.filter((r) => r.cat === cat);
  list.innerHTML = rows.map((r) => `
    <div class="radar-item">
      <div><strong>${r.title}</strong><div class="radar-sub">${r.sub}</div></div>
      <span class="radar-score">${r.score}</span>
    </div>
  `).join("");
}
document.querySelectorAll("#sbRadarTabs .seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#sbRadarTabs .seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderRadarSandbox(btn.dataset.cat);
  });
});

// 9. Expandable Experience Timeline
document.querySelectorAll(".exp-trigger").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    trigger.closest(".exp-item")?.classList.toggle("open");
  });
});

// 10. Command Palette (⌘K / Ctrl+K)
const COMMANDS = [
  { label: "Open Export Copilot ID", hint: "Live App", run: () => window.open("https://radityavirzaa.github.io/export-copilot-id/", "_blank", "noopener") },
  { label: "Open IDX Macro & Commodity Brief", hint: "Live App", run: () => window.open("https://radityavirzaa.github.io/idx-macro-brief/", "_blank", "noopener") },
  { label: "Inspect Seminar Radar AI", hint: "GitHub", run: () => window.open("https://github.com/RadityaVirzaA/seminar-radar-ai", "_blank", "noopener") },
  { label: "Jump to Selected Work", hint: "#work", run: () => document.getElementById("work")?.scrollIntoView({ behavior: "smooth" }) },
  { label: "Jump to Experience", hint: "#experience", run: () => document.getElementById("experience")?.scrollIntoView({ behavior: "smooth" }) },
  { label: "Copy Email Address", hint: "radityavirza2629@gmail.com", run: () => navigator.clipboard?.writeText("radityavirza2629@gmail.com") },
  { label: "Open LinkedIn Profile", hint: "External", run: () => window.open("https://www.linkedin.com/in/radityavirza/", "_blank", "noopener") },
  { label: "Toggle Light / Dark Theme", hint: "Appearance", run: () => themeBtn?.click() },
];

const cmdBackdrop = document.getElementById("cmdBackdrop");
const cmdInput = document.getElementById("cmdInput");
const cmdList = document.getElementById("cmdList");

function renderCommands(q = "") {
  const low = q.trim().toLowerCase();
  const filtered = COMMANDS.filter((c) => !low || c.label.toLowerCase().includes(low) || c.hint.toLowerCase().includes(low));
  cmdList.innerHTML = filtered.map((c, idx) =>
    `<button class="cmd-item" data-idx="${idx}" type="button"><span>${c.label}</span><span class="cmd-hint">${c.hint}</span></button>`
  ).join("");
  cmdList.querySelectorAll(".cmd-item").forEach((btn, i) => {
    btn.onclick = () => {
      filtered[i].run();
      closeCmd();
    };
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
  } else if (e.key === "Escape" && cmdBackdrop.classList.contains("open")) {
    closeCmd();
  }
});

// 11. Scroll Reveal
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
fetchLiveIdxForPortfolio();
renderRadarSandbox("all");
