// =========================================================================
// 4. ÇOKLU KOŞULLU FİYAT & İNDİKATÖR ALARM MOTORU + SAĞ DOCK PANEL GEÇİŞLERİ
// =========================================================================
let savedAlarms = JSON.parse(localStorage.getItem("fh_saved_alarms_v2") || "[]");

function persistAlarms() {
  localStorage.setItem("fh_saved_alarms_v2", JSON.stringify(savedAlarms));
  const badge = document.getElementById("active-alarm-badge");
  const activeCount = savedAlarms.filter(a => a.active).length;
  if (badge) {
    badge.textContent = String(activeCount);
    badge.classList.toggle("has-items", activeCount > 0);
  }
  renderAlarmsPanelList();
  if (typeof renderDrawings === "function") renderDrawings();
}

function showAlarmToast(title, msg) {
  const container = document.getElementById("alarm-toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = "alarm-toast";
  toast.innerHTML = `<div style="font-weight:700; color:#2962ff; margin-bottom:3px;">⏰ ${title}</div><div>${msg}</div>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 6500);
}

function getAvailableIndicatorSources() {
  const sources = [
    { id: "PRICE", label: "Fiyat (Son Kapanış)", isEvent: false }
  ];
  (state.indicators || []).forEach(ind => {
    if (!ind.visible) return;
    (ind.plots || []).forEach((pl, pIdx) => {
      if (pl && pl.title && !pl.title.startsWith("_")) {
        sources.push({
          id: `PLOT:${ind.id}:${pIdx}`,
          label: `${ind.name} • ${pl.title}`,
          indId: ind.id,
          plotIdx: pIdx,
          isEvent: false
        });
      }
    });
    if (ind.isHarunV2) {
      ["AL", "SAT", "TUZAK+", "TUZAK-"].forEach(sig => {
        sources.push({
          id: `SIG:${ind.id}:${sig}`,
          label: `${ind.name} • Sinyal: ${sig}`,
          indId: ind.id,
          sigText: sig,
          isEvent: true
        });
      });
    }
  });
  return sources;
}

function resolveAlarmSourcePair(sourceId) {
  if (!sourceId || sourceId === "PRICE") {
    if (!state.candles || state.candles.length < 2) return null;
    const prev = state.candles[state.candles.length - 2].close;
    const curr = state.candles[state.candles.length - 1].close;
    return { prev, curr, label: "Fiyat" };
  }
  if (sourceId.startsWith("PLOT:")) {
    const parts = sourceId.split(":");
    const indId = parts[1];
    const pIdx = parseInt(parts[2], 10);
    const ind = (state.indicators || []).find(x => x.id === indId);
    const pl = ind?.plots?.[pIdx];
    if (!pl || !Array.isArray(pl.data) || pl.data.length < 2) return null;
    const prev = pl.data[pl.data.length - 2];
    const curr = pl.data[pl.data.length - 1];
    if (prev === null || prev === undefined || curr === null || curr === undefined) return null;
    return { prev: Number(prev), curr: Number(curr), label: `${ind.name} • ${pl.title}` };
  }
  return null;
}

function addAlarmConditionRow(defaultPrice = "") {
  const container = document.getElementById("alarm-conditions-container");
  if (!container) return;
  const sources = getAvailableIndicatorSources();
  const leftOptionsHtml = sources.map(s => `<option value="${s.id}">${s.label}</option>`).join("");
  const rightSeriesHtml = sources
    .filter(s => !s.isEvent)
    .map(s => `<option value="${s.id}">${s.label}</option>`)
    .join("");

  const card = document.createElement("div");
  card.className = "alarm-cond-card";
  card.innerHTML = `
    <div class="alarm-grid-2">
      <select class="alarm-select cond-left">${leftOptionsHtml}</select>
      <select class="alarm-select cond-op">
        <option value="CROSS_UP">Yukarı Keser</option>
        <option value="CROSS_DOWN">Aşağı Keser</option>
        <option value="GREATER">Büyüktür (&gt;)</option>
        <option value="LESS">Küçüktür (&lt;)</option>
      </select>
    </div>
    <div class="cond-target-row" style="display:flex; gap:6px; align-items:center;">
      <select class="alarm-select cond-right-mode" style="width:110px; flex-shrink:0;">
        <option value="VALUE">Sabit Değer</option>
        <option value="SERIES">İndikatör / Seri</option>
      </select>
      <input type="number" step="any" class="alarm-input cond-val" placeholder="Hedef değer..." value="${defaultPrice}" />
      <select class="alarm-select cond-right-series" style="display:none; flex:1;">${rightSeriesHtml}</select>
      <button type="button" class="icon-btn cond-del-btn" style="color:#ef5350;">✕</button>
    </div>
  `;

  const leftSel = card.querySelector(".cond-left");
  const opSel = card.querySelector(".cond-op");
  const modeSel = card.querySelector(".cond-right-mode");
  const valInp = card.querySelector(".cond-val");
  const rightSeriesSel = card.querySelector(".cond-right-series");
  const targetRow = card.querySelector(".cond-target-row");

  // Default right series to first indicator plot if available (e.g. EMA 200 or KAMA 21)
  const firstIndPlot = sources.find(s => s.id.startsWith("PLOT:"));
  if (firstIndPlot) rightSeriesSel.value = firstIndPlot.id;

  function syncConditionRowUi() {
    const isSignalEvent = leftSel.value.startsWith("SIG:");
    opSel.style.display = isSignalEvent ? "none" : "";
    modeSel.style.display = isSignalEvent ? "none" : "";
    if (isSignalEvent) {
      valInp.style.display = "none";
      rightSeriesSel.style.display = "none";
    } else if (modeSel.value === "SERIES") {
      valInp.style.display = "none";
      rightSeriesSel.style.display = "";
    } else {
      valInp.style.display = "";
      rightSeriesSel.style.display = "none";
      if (!valInp.value && leftSel.value.startsWith("PLOT:")) {
        const pair = resolveAlarmSourcePair(leftSel.value);
        if (pair && !isNaN(pair.curr)) valInp.value = Number(pair.curr.toFixed(4));
      }
    }
  }

  leftSel.addEventListener("change", syncConditionRowUi);
  modeSel.addEventListener("change", syncConditionRowUi);
  card.querySelector(".cond-del-btn").addEventListener("click", () => card.remove());
  container.appendChild(card);
}

function openAlarmModal() {
  document.getElementById("alarm-modal-sym").textContent = state.symbol;
  const container = document.getElementById("alarm-conditions-container");
  container.innerHTML = "";
  const lastP = state.candles.length ? state.candles[state.candles.length - 1].close : "";
  addAlarmConditionRow(lastP);
  document.getElementById("alarm-name-input").value = `${state.symbol} Alarmı`;
  document.getElementById("alarm-message-input").value = `${state.symbol} alarm koşulu tetiklendi!`;
  document.getElementById("alarm-modal").style.display = "flex";
}

document.getElementById("open-alarm-modal-btn")?.addEventListener("click", openAlarmModal);
document.getElementById("panel-new-alarm-btn")?.addEventListener("click", openAlarmModal);
document.getElementById("add-alarm-condition-btn")?.addEventListener("click", () => addAlarmConditionRow(""));
document.getElementById("close-alarm-modal")?.addEventListener("click", () => document.getElementById("alarm-modal").style.display = "none");
document.getElementById("cancel-alarm-modal")?.addEventListener("click", () => document.getElementById("alarm-modal").style.display = "none");

document.getElementById("save-alarm-btn")?.addEventListener("click", () => {
  const cards = document.querySelectorAll("#alarm-conditions-container .alarm-cond-card");
  const sources = getAvailableIndicatorSources();
  const conditions = [];

  cards.forEach(c => {
    const leftId = c.querySelector(".cond-left").value;
    const leftMeta = sources.find(s => s.id === leftId) || { label: "Fiyat" };
    if (leftId.startsWith("SIG:")) {
      conditions.push({
        leftId,
        leftLabel: leftMeta.label,
        op: "EVENT",
        rightMode: "EVENT",
        rightValue: 0,
        isEvent: true
      });
      return;
    }

    const op = c.querySelector(".cond-op").value;
    const rightMode = c.querySelector(".cond-right-mode").value;
    if (rightMode === "SERIES") {
      const rightId = c.querySelector(".cond-right-series").value;
      const rightMeta = sources.find(s => s.id === rightId) || { label: "Seri" };
      conditions.push({
        leftId,
        leftLabel: leftMeta.label,
        op,
        rightMode: "SERIES",
        rightId,
        rightLabel: rightMeta.label,
        isEvent: false
      });
    } else {
      const val = parseFloat(c.querySelector(".cond-val").value);
      if (!isNaN(val)) {
        conditions.push({
          leftId,
          leftLabel: leftMeta.label,
          op,
          rightMode: "VALUE",
          rightValue: val,
          isEvent: false
        });
      }
    }
  });

  if (!conditions.length) return;
  savedAlarms.push({
    id: "alm_" + Date.now(),
    symbol: state.symbol,
    name: document.getElementById("alarm-name-input").value.trim() || `${state.symbol} Alarm`,
    message: document.getElementById("alarm-message-input").value.trim(),
    freq: document.getElementById("alarm-trigger-freq").value,
    active: true,
    triggered: false,
    conditions
  });
  persistAlarms();
  document.getElementById("alarm-modal").style.display = "none";
});

function formatConditionSummary(c) {
  if (c.isEvent || c.rightMode === "EVENT") return `${c.leftLabel}`;
  const opMap = { CROSS_UP: "↗", CROSS_DOWN: "↘", GREATER: ">", LESS: "<" };
  const rhs = c.rightMode === "SERIES" ? (c.rightLabel || "Seri") : formatTrPrice(c.rightValue);
  return `${c.leftLabel} ${opMap[c.op] || c.op} ${rhs}`;
}

function renderAlarmsPanelList() {
  const listEl = document.getElementById("alarm-active-list");
  if (!listEl) return;
  listEl.innerHTML = "";
  if (savedAlarms.length === 0) {
    listEl.innerHTML = `<div style="padding:14px; color:var(--text-muted); font-size:12px; text-align:center;">Henüz tanımlı alarm yok.</div>`;
    return;
  }
  savedAlarms.forEach((alm, idx) => {
    const card = document.createElement("div");
    card.className = "alarm-item-card" + (!alm.active ? " paused" : "") + (alm.triggered ? " triggered" : "");
    const condDesc = alm.conditions.map(formatConditionSummary).join(" VE ");
    card.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <strong style="color:#fff;">${alm.symbol} • ${alm.name}</strong>
        <div style="display:flex; gap:4px;">
          <button class="icon-btn alm-toggle-btn" style="padding:2px 6px;">${alm.active ? "⏸" : "▶"}</button>
          <button class="icon-btn alm-del-btn" style="padding:2px 6px; color:#ef5350;">✕</button>
        </div>
      </div>
      <div style="color:#9db2bd; font-size:11px; margin-top:2px;">Koşul: ${condDesc}</div>
    `;
    card.querySelector(".alm-toggle-btn").addEventListener("click", () => {
      alm.active = !alm.active;
      if (alm.active) alm.triggered = false;
      persistAlarms();
    });
    card.querySelector(".alm-del-btn").addEventListener("click", () => {
      savedAlarms.splice(idx, 1);
      persistAlarms();
    });
    listEl.appendChild(card);
  });
}

function evaluateAllAlarms() {
  if (!state.candles || state.candles.length < 2) return;
  const last = state.candles[state.candles.length - 1];
  let changed = false;

  savedAlarms.forEach(alm => {
    if (!alm.active || alm.symbol.toUpperCase() !== state.symbol.toUpperCase()) return;
    if (alm.freq === "ONCE_PER_BAR" && alm.lastTriggeredBarTime === last.time) return;

    const allMet = alm.conditions.every(c => {
      if (c.isEvent || (c.leftId && c.leftId.startsWith("SIG:"))) {
        const parts = (c.leftId || "").split(":");
        const indId = parts[1];
        const sigText = parts[2];
        const ind = (state.indicators || []).find(x => x.id === indId);
        if (!ind || !Array.isArray(ind.markers)) return false;
        return ind.markers.some(m => m.time === last.time && m.text === sigText);
      }

      const lhs = resolveAlarmSourcePair(c.leftId || "PRICE");
      if (!lhs) return false;

      let rhsPrev, rhsCurr;
      if (c.rightMode === "SERIES") {
        const rhs = resolveAlarmSourcePair(c.rightId);
        if (!rhs) return false;
        rhsPrev = rhs.prev;
        rhsCurr = rhs.curr;
      } else {
        rhsPrev = Number(c.rightValue);
        rhsCurr = Number(c.rightValue);
      }

      if (c.op === "CROSS_UP") return lhs.prev <= rhsPrev && lhs.curr > rhsCurr;
      if (c.op === "CROSS_DOWN") return lhs.prev >= rhsPrev && lhs.curr < rhsCurr;
      if (c.op === "GREATER") return lhs.curr > rhsCurr;
      if (c.op === "LESS") return lhs.curr < rhsCurr;
      return false;
    });

    if (allMet) {
      alm.triggered = true;
      alm.lastTriggeredBarTime = last.time;
      if (alm.freq === "ONCE") alm.active = false;
      changed = true;
      showAlarmToast(alm.name, alm.message || `${alm.symbol} koşulu gerçekleşti (${formatTrPrice(last.close)})`);
    }
  });
  if (changed) persistAlarms();
}

// Sağ Dock Butonları (İzleme Listesi / Alarm / Pine)
(function initRightDock() {
  const dockMap = {
    "dock-watchlist-btn": "watchlist-view",
    "dock-alarm-btn": "alarm-view",
    "dock-pine-btn": "pine-view"
  };
  const rp = document.getElementById("right-panel");
  Object.entries(dockMap).forEach(([btnId, viewId]) => {
    document.getElementById(btnId)?.addEventListener("click", () => {
      if (rp) rp.classList.remove("collapsed");
      ["watchlist-view", "alarm-view", "pine-view", "ai-view"].forEach(v => {
        const el = document.getElementById(v);
        if (el) el.style.display = v === viewId ? "flex" : "none";
      });
      document.querySelectorAll(".dock-btn").forEach(b => b.classList.remove("active"));
      document.getElementById(btnId)?.classList.add("active");
    });
  });
  persistAlarms();
})();
