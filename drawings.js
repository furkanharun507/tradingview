// =========================================================================
// 2. ÇİZİM MOTORU, 3 NOKTALI KANAL, RAY AÇI/KİLİT, TARİH/FİYAT ÖLÇÜM, ÖZEL FIB
// =========================================================================
const undoBtn = document.getElementById("undo-btn");
const redoBtn = document.getElementById("redo-btn");

function updateHistoryButtons() {
  if (undoBtn) undoBtn.disabled = state.undoStack.length === 0;
  if (redoBtn) redoBtn.disabled = state.redoStack.length === 0;
}

function pushHistorySnapshot() {
  state.undoStack.push(JSON.stringify(state.drawings));
  if (state.undoStack.length > 50) state.undoStack.shift();
  state.redoStack = [];
  updateHistoryButtons();
}

function performUndo() {
  if (state.undoStack.length === 0) return;
  state.redoStack.push(JSON.stringify(state.drawings));
  state.drawings = JSON.parse(state.undoStack.pop());
  state.selectedDrawIdx = -1;
  saveDrawings(); updateFloatingBar(); updateHistoryButtons(); renderDrawings();
}

function performRedo() {
  if (state.redoStack.length === 0) return;
  state.undoStack.push(JSON.stringify(state.drawings));
  state.drawings = JSON.parse(state.redoStack.pop());
  state.selectedDrawIdx = -1;
  saveDrawings(); updateFloatingBar(); updateHistoryButtons(); renderDrawings();
}

undoBtn?.addEventListener("click", performUndo);
redoBtn?.addEventListener("click", performRedo);

const floatBar = document.getElementById("draw-floating-bar");
const drawColorPicker = document.getElementById("draw-color-picker");
const drawWidthSelect = document.getElementById("draw-width-select");
const drawStyleSelect = document.getElementById("draw-style-select");
const drawNoteInput = document.getElementById("draw-note-input");
const drawLockBtn = document.getElementById("draw-lock-btn");
const drawDeleteBtn = document.getElementById("draw-delete-btn");
const posEditGroup = document.getElementById("pos-edit-group");
const posTpInput = document.getElementById("pos-tp-input");
const posEntryInput = document.getElementById("pos-entry-input");
const posSlInput = document.getElementById("pos-sl-input");
const fibColorsBtn = document.getElementById("fib-colors-btn");

const defaultFibLevels = JSON.parse(localStorage.getItem("fh_custom_fib_defaults") || "null") || [
  { ratio: 0, color: "#787b86", visible: true },
  { ratio: 0.236, color: "#ef5350", visible: true },
  { ratio: 0.382, color: "#ff9800", visible: true },
  { ratio: 0.5, color: "#4caf50", visible: true },
  { ratio: 0.618, color: "#26a69a", visible: true },
  { ratio: 0.786, color: "#2962ff", visible: true },
  { ratio: 1, color: "#787b86", visible: true },
  { ratio: 1.618, color: "#e91e63", visible: true }
];

const TOOL_SVG = {
  trendline: '<svg viewBox="0 0 24 24"><line x1="4" y1="19" x2="20" y2="5"/><circle cx="4" cy="19" r="2.2"/><circle cx="20" cy="5" r="2.2"/></svg>',
  ray: '<svg viewBox="0 0 24 24"><line x1="4" y1="19" x2="20" y2="5"/><polyline points="14 5 20 5 20 11"/><circle cx="4" cy="19" r="2"/></svg>',
  infoline: '<svg viewBox="0 0 24 24"><line x1="4" y1="18" x2="20" y2="6"/><rect x="8" y="2" width="8" height="5" rx="1"/></svg>',
  extline: '<svg viewBox="0 0 24 24"><line x1="2" y1="21" x2="22" y2="3"/><circle cx="7" cy="16.5" r="2"/><circle cx="17" cy="7.5" r="2"/></svg>',
  trendangle: '<svg viewBox="0 0 24 24"><line x1="4" y1="18" x2="20" y2="18"/><line x1="4" y1="18" x2="18" y2="6"/><path d="M11 18a7 7 0 0 0-2.2-5.1"/></svg>',
  hline: '<svg viewBox="0 0 24 24"><line x1="2" y1="12" x2="22" y2="12"/><circle cx="12" cy="12" r="2.3"/></svg>',
  hray: '<svg viewBox="0 0 24 24"><line x1="5" y1="12" x2="22" y2="12"/><circle cx="5" cy="12" r="2.3"/></svg>',
  vline: '<svg viewBox="0 0 24 24"><line x1="12" y1="2" x2="12" y2="22"/><circle cx="12" cy="12" r="2.3"/></svg>',
  crossline: '<svg viewBox="0 0 24 24"><line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/><circle cx="12" cy="12" r="2.2"/></svg>',
  channel: '<svg viewBox="0 0 24 24"><line x1="3" y1="15" x2="19" y2="4"/><line x1="5" y1="20" x2="21" y2="9"/><line x1="4" y1="17.5" x2="20" y2="6.5" stroke-dasharray="2 2"/></svg>',
  polyline: '<svg viewBox="0 0 24 24"><polyline points="3 17 9 9 14 14 21 5"/><circle cx="3" cy="17" r="1.8"/><circle cx="9" cy="9" r="1.8"/><circle cx="14" cy="14" r="1.8"/><circle cx="21" cy="5" r="1.8"/></svg>',
  fib: '<svg viewBox="0 0 24 24"><line x1="3" y1="5" x2="21" y2="5"/><line x1="3" y1="10" x2="21" y2="10" stroke-dasharray="2 2"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="3" y1="20" x2="21" y2="20"/></svg>',
  trendfib: '<svg viewBox="0 0 24 24"><polyline points="3 18 10 9 14 13"/><line x1="11" y1="6" x2="21" y2="6"/><line x1="11" y1="12" x2="21" y2="12"/><line x1="11" y1="18" x2="21" y2="18"/></svg>',
  pitchfork: '<svg viewBox="0 0 24 24"><line x1="4" y1="20" x2="20" y2="4"/><polyline points="7 9 12 12 15 17"/><line x1="7" y1="9" x2="17" y2="2"/><line x1="15" y1="17" x2="22" y2="7"/></svg>',
  rect: '<svg viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="12" rx="1.5"/><circle cx="4" cy="6" r="1.8"/><circle cx="20" cy="18" r="1.8"/></svg>',
  ellipse: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="8.5" ry="6"/></svg>',
  triangle: '<svg viewBox="0 0 24 24"><polygon points="12 4 21 19 3 19"/></svg>',
  arc: '<svg viewBox="0 0 24 24"><path d="M4 17a9 9 0 0 1 16 0"/></svg>',
  arrow: '<svg viewBox="0 0 24 24"><line x1="4" y1="19" x2="20" y2="5"/><polyline points="12 5 20 5 20 13"/></svg>',
  brush: '<svg viewBox="0 0 24 24"><path d="M18 3a2.8 2.8 0 0 1 3 3L10 17l-4 1 1-4L18 3z"/><path d="M3 20c2 0 3-1 4-2"/></svg>',
  highlighter: '<svg viewBox="0 0 24 24"><path d="M9 11l-6 6v3h9l3-3"/><path d="M22 12l-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/></svg>',
  text: '<svg viewBox="0 0 24 24"><path d="M5 6h14M12 6v13M9 19h6"/></svg>',
  callout: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4V5z"/></svg>',
  pricelabel: '<svg viewBox="0 0 24 24"><path d="M4 7h11l5 5-5 5H4V7z"/><circle cx="8" cy="12" r="1.5"/></svg>',
  long: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="8" rx="1" stroke="#26a69a"/><rect x="4" y="12" width="16" height="8" rx="1" stroke="#ef5350"/><line x1="3" y1="12" x2="21" y2="12"/></svg>',
  short: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="8" rx="1" stroke="#ef5350"/><rect x="4" y="12" width="16" height="8" rx="1" stroke="#26a69a"/><line x1="3" y1="12" x2="21" y2="12"/></svg>',
  pricerange: '<svg viewBox="0 0 24 24"><line x1="5" y1="5" x2="19" y2="5"/><line x1="5" y1="19" x2="19" y2="19"/><line x1="12" y1="5" x2="12" y2="19"/><polyline points="9 8 12 5 15 8"/><polyline points="9 16 12 19 15 16"/></svg>',
  daterange: '<svg viewBox="0 0 24 24"><line x1="5" y1="5" x2="5" y2="19"/><line x1="19" y1="5" x2="19" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/><polyline points="8 9 5 12 8 15"/><polyline points="16 9 19 12 16 15"/></svg>',
  measure: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="14" rx="1.5" stroke-dasharray="2 2"/><line x1="12" y1="5" x2="12" y2="19"/><line x1="4" y1="12" x2="20" y2="12"/></svg>',
  ruler: '<svg viewBox="0 0 24 24"><path d="M4 16L16 4l4 4L8 20H4v-4z"/><line x1="12" y1="8" x2="14" y2="10"/><line x1="9" y1="11" x2="11" y2="13"/></svg>'
};

const DRAWING_TOOL_GROUPS = {
  lines: [
    { id: "trendline", label: "Trend Çizgisi (Alt+T)", icon: TOOL_SVG.trendline, defaultFav: true },
    { id: "ray", label: "Işın", icon: TOOL_SVG.ray, defaultFav: true },
    { id: "infoline", label: "Bilgi Çizgisi", icon: TOOL_SVG.infoline, defaultFav: false },
    { id: "extline", label: "Uzatılmış Çizgi", icon: TOOL_SVG.extline, defaultFav: false },
    { id: "trendangle", label: "Trend Açısı", icon: TOOL_SVG.trendangle, defaultFav: false },
    { id: "hline", label: "Yatay Çizgi (Alt+H)", icon: TOOL_SVG.hline, defaultFav: true },
    { id: "hray", label: "Yatay Işın", icon: TOOL_SVG.hray, defaultFav: true },
    { id: "vline", label: "Dikey Çizgi (Alt+V)", icon: TOOL_SVG.vline, defaultFav: true },
    { id: "crossline", label: "Artı İşareti", icon: TOOL_SVG.crossline, defaultFav: false },
    { id: "channel", label: "Paralel Kanal", icon: TOOL_SVG.channel, defaultFav: true },
    { id: "polyline", label: "Çoklu Çizgi / Yol", icon: TOOL_SVG.polyline, defaultFav: false }
  ],
  fibs: [
    { id: "fib", label: "Fibonacci Düzeltmesi (Alt+F)", icon: TOOL_SVG.fib, defaultFav: true },
    { id: "trendfib", label: "Trend Temelli Fib Uzatması", icon: TOOL_SVG.trendfib, defaultFav: false },
    { id: "pitchfork", label: "Dirgen (Andrews Pitchfork)", icon: TOOL_SVG.pitchfork, defaultFav: false }
  ],
  shapes: [
    { id: "rect", label: "Dikdörtgen (Alt+R)", icon: TOOL_SVG.rect, defaultFav: true },
    { id: "ellipse", label: "Elips / Çember", icon: TOOL_SVG.ellipse, defaultFav: false },
    { id: "triangle", label: "Üçgen", icon: TOOL_SVG.triangle, defaultFav: false },
    { id: "arc", label: "Yay / Eğri", icon: TOOL_SVG.arc, defaultFav: false },
    { id: "arrow", label: "Ok İşareti", icon: TOOL_SVG.arrow, defaultFav: true },
    { id: "brush", label: "Fırça", icon: TOOL_SVG.brush, defaultFav: true },
    { id: "highlighter", label: "Fosforlu Kalem", icon: TOOL_SVG.highlighter, defaultFav: false }
  ],
  text: [
    { id: "text", label: "Metin / Not", icon: TOOL_SVG.text, defaultFav: true },
    { id: "callout", label: "Açıklama Balonu", icon: TOOL_SVG.callout, defaultFav: false },
    { id: "pricelabel", label: "Fiyat Etiketi", icon: TOOL_SVG.pricelabel, defaultFav: false }
  ],
  measure: [
    { id: "long", label: "Alış Pozisyonu / Lot Hesaplayıcı (Alt+L)", icon: TOOL_SVG.long, defaultFav: true },
    { id: "short", label: "Satış Pozisyonu / Lot Hesaplayıcı (Alt+S)", icon: TOOL_SVG.short, defaultFav: true },
    { id: "pricerange", label: "Fiyat Aralığı", icon: TOOL_SVG.pricerange, defaultFav: false },
    { id: "daterange", label: "Tarih Aralığı", icon: TOOL_SVG.daterange, defaultFav: false },
    { id: "measure", label: "Tarih ve Fiyat Aralığı", icon: TOOL_SVG.measure, defaultFav: true }
  ]
};

const ALL_DRAWING_TOOLS = Object.values(DRAWING_TOOL_GROUPS).flat();
let favoriteDrawTools = JSON.parse(localStorage.getItem("fh_fav_draw_tools") || "null");
if (!Array.isArray(favoriteDrawTools)) {
  favoriteDrawTools = ALL_DRAWING_TOOLS.filter(t => t.defaultFav).map(t => t.id);
}

function renderFavoriteDrawToolbar() {
  const container = document.getElementById("fav-draw-items");
  if (!container) return;
  container.innerHTML = "";
  favoriteDrawTools.forEach(tId => {
    const meta = ALL_DRAWING_TOOLS.find(x => x.id === tId) || (tId === "ruler" ? { id: "ruler", label: "Cetvel", icon: TOOL_SVG.ruler } : null);
    if (!meta) return;
    const btn = document.createElement("button");
    btn.className = "fav-tool-btn" + (state.activeTool === meta.id ? " active" : "");
    btn.innerHTML = meta.icon;
    btn.title = meta.label;
    btn.addEventListener("click", (e) => { e.stopPropagation(); setActiveTool(meta.id); });
    container.appendChild(btn);
  });
}

(function initFavToolbarDrag() {
  const bar = document.getElementById("fav-draw-toolbar");
  const grip = document.getElementById("fav-drag-grip");
  if (!bar || !grip) return;
  let dragging = false, startX = 0, startY = 0, origLeft = 0, origTop = 0;
  grip.addEventListener("mousedown", (e) => {
    e.preventDefault(); e.stopPropagation(); dragging = true;
    const rect = bar.getBoundingClientRect();
    const parentRect = chartContainer.getBoundingClientRect();
    origLeft = rect.left - parentRect.left; origTop = rect.top - parentRect.top;
    bar.style.right = "auto"; bar.style.left = `${origLeft}px`; bar.style.top = `${origTop}px`;
    startX = e.clientX; startY = e.clientY;
  });
  window.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    bar.style.left = `${Math.max(4, Math.min(chartContainer.clientWidth - bar.offsetWidth - 4, origLeft + dx))}px`;
    bar.style.top = `${Math.max(4, Math.min(chartContainer.clientHeight - bar.offsetHeight - 4, origTop + dy))}px`;
  });
  window.addEventListener("mouseup", () => { dragging = false; });
})();

const flyoutMenuEl = document.getElementById("tool-flyout-menu");
let openFlyoutGroup = null;

function openToolFlyout(groupKey, anchorEl) {
  if (openFlyoutGroup === groupKey && flyoutMenuEl.classList.contains("visible")) {
    flyoutMenuEl.classList.remove("visible");
    openFlyoutGroup = null;
    return;
  }
  openFlyoutGroup = groupKey;
  const list = DRAWING_TOOL_GROUPS[groupKey] || [];
  flyoutMenuEl.innerHTML = "";
  list.forEach(item => {
    const isFav = favoriteDrawTools.includes(item.id);
    const row = document.createElement("div");
    row.className = "flyout-item" + (state.activeTool === item.id ? " active" : "");
    row.innerHTML = `
      <div class="flyout-left"><span class="flyout-ico">${item.icon}</span><span>${item.label}</span></div>
      <span class="flyout-fav-star ${isFav ? "starred" : ""}" title="Favori Araç Çubuğuna Ekle / Çıkar">★</span>
    `;
    row.querySelector(".flyout-left").addEventListener("click", () => {
      const grpBtn = document.getElementById(`grp-btn-${groupKey}`);
      if (grpBtn) { grpBtn.dataset.tool = item.id; grpBtn.innerHTML = item.icon; grpBtn.title = item.label; }
      setActiveTool(item.id);
      flyoutMenuEl.classList.remove("visible");
      openFlyoutGroup = null;
    });
    row.querySelector(".flyout-fav-star").addEventListener("click", (e) => {
      e.stopPropagation();
      const idx = favoriteDrawTools.indexOf(item.id);
      if (idx >= 0) favoriteDrawTools.splice(idx, 1);
      else favoriteDrawTools.push(item.id);
      localStorage.setItem("fh_fav_draw_tools", JSON.stringify(favoriteDrawTools));
      renderFavoriteDrawToolbar();
      openToolFlyout(groupKey, anchorEl);
      openToolFlyout(groupKey, anchorEl);
    });
    flyoutMenuEl.appendChild(row);
  });
  const rect = anchorEl.getBoundingClientRect();
  flyoutMenuEl.style.left = `${rect.right + 4}px`;
  flyoutMenuEl.style.top = `${Math.max(46, Math.min(window.innerHeight - 340, rect.top))}px`;
  flyoutMenuEl.classList.add("visible");
}

document.querySelectorAll(".tool-flyout-arrow").forEach(arrow => {
  arrow.addEventListener("click", (e) => { e.stopPropagation(); openToolFlyout(arrow.dataset.flyout, arrow.parentElement); });
});
document.addEventListener("click", (e) => {
  if (flyoutMenuEl && !flyoutMenuEl.contains(e.target) && !e.target.classList.contains("tool-flyout-arrow")) {
    flyoutMenuEl.classList.remove("visible"); openFlyoutGroup = null;
  }
});

function finalizePolyLineIfActive() {
  if (state.tempDrawing && state.tempDrawing.type === "polyline" && state.tempDrawing.points?.length >= 2) {
    pushHistorySnapshot();
    state.drawings.push(state.tempDrawing);
    state.selectedDrawIdx = state.drawings.length - 1;
    saveDrawings();
  }
}

function finishDrawingOrStay(toolUsed) {
  if (state.stayInDrawingMode && toolUsed !== "ruler") {
    state.tempDrawing = null; state.drawingStep = 0;
    updateFloatingBar(); renderDrawings();
  } else {
    setActiveTool("cursor");
    updateFloatingBar(); renderDrawings();
  }
}

function setActiveTool(toolName) {
  if (state.activeTool === "polyline" && toolName !== "polyline") finalizePolyLineIfActive();
  if (toolName !== "cursor" && state.drawingsHidden) {
    state.drawingsHidden = false;
    const hideBtn = document.getElementById("toggle-hide-drawings-btn");
    if (hideBtn) { hideBtn.classList.remove("active"); hideBtn.style.opacity = "1"; }
  }
  state.activeTool = toolName;
  state.tempDrawing = null;
  state.drawingStep = 0;
  document.querySelectorAll(".tool-icon[data-tool]").forEach(b => b.classList.toggle("active", b.dataset.tool === toolName));
  Object.entries(DRAWING_TOOL_GROUPS).forEach(([gKey, items]) => {
    const grpBtn = document.getElementById(`grp-btn-${gKey}`);
    if (!grpBtn) return;
    const matched = items.find(it => it.id === toolName);
    if (matched) {
      grpBtn.dataset.tool = matched.id; grpBtn.innerHTML = matched.icon; grpBtn.title = matched.label;
      grpBtn.classList.add("active");
    } else grpBtn.classList.remove("active");
  });
  renderFavoriteDrawToolbar();
  drawCanvas.classList.toggle("interactive", toolName !== "cursor");
  setChartPanEnabled(toolName === "cursor");
  updateFloatingBar(); renderDrawings();
}

document.querySelectorAll(".tool-icon[data-tool]").forEach(btn => {
  btn.addEventListener("click", () => setActiveTool(btn.dataset.tool));
});
document.getElementById("toggle-magnet-btn")?.addEventListener("click", (e) => {
  state.magnetMode = !state.magnetMode; e.currentTarget.classList.toggle("active", state.magnetMode);
});
document.getElementById("toggle-stay-in-drawing-btn")?.addEventListener("click", (e) => {
  state.stayInDrawingMode = !state.stayInDrawingMode; e.currentTarget.classList.toggle("active", state.stayInDrawingMode);
});
document.getElementById("toggle-lock-all-btn")?.addEventListener("click", (e) => {
  state.allDrawingsLocked = !state.allDrawingsLocked;
  e.currentTarget.classList.toggle("active", state.allDrawingsLocked);
  e.currentTarget.innerHTML = state.allDrawingsLocked ? '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>' : '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-1.8"/></svg>';
  state.drawings.forEach(d => { d.locked = state.allDrawingsLocked; });
  saveDrawings(); updateFloatingBar(); renderDrawings();
});
document.getElementById("toggle-hide-drawings-btn")?.addEventListener("click", (e) => {
  state.drawingsHidden = !state.drawingsHidden;
  e.currentTarget.classList.toggle("active", state.drawingsHidden);
  e.currentTarget.style.opacity = state.drawingsHidden ? "0.45" : "1";
  if (state.drawingsHidden) { state.selectedDrawIdx = -1; updateFloatingBar(); }
  renderDrawings();
});
document.getElementById("toggle-fav-bar-btn")?.addEventListener("click", (e) => {
  const bar = document.getElementById("fav-draw-toolbar");
  const vis = bar.classList.toggle("visible");
  e.currentTarget.classList.toggle("active", vis);
  e.currentTarget.style.color = vis ? "#fbc02d" : "var(--text-muted)";
});
renderFavoriteDrawToolbar();

function saveDrawings() {
  localStorage.setItem(`fh_drawings_${state.symbol}`, JSON.stringify(state.drawings));
}

function pixelToData(x, y) {
  let price = candleSeries.coordinateToPrice(y);
  const logical = chart.timeScale().coordinateToLogical(x);
  if (price === null || logical === null || state.candles.length === 0) return null;
  const clampedIdx = Math.max(0, Math.min(state.candles.length - 1, Math.round(logical)));
  const bar = state.candles[clampedIdx];
  if (state.magnetMode && bar) {
    const levels = [bar.open, bar.high, bar.low, bar.close];
    price = levels.reduce((prev, curr) => Math.abs(curr - price) < Math.abs(prev - price) ? curr : prev);
  }
  return { logical, time: bar.time, price };
}

function dataToPixel(pt) {
  if (!pt || state.candles.length === 0) return null;
  let x = null;
  if (pt.logical !== undefined && pt.logical !== null) x = chart.timeScale().logicalToCoordinate(pt.logical);
  if (x === null && pt.time !== undefined) x = chart.timeScale().timeToCoordinate(pt.time);
  const y = candleSeries.priceToCoordinate(pt.price);
  if (x === null || y === null) return null;
  return { x, y };
}

function drawPriceAxisTag(y, price, color) {
  if (y === null || y < 0 || y > drawCanvas.height || price === undefined || price === null) return;
  const axisX = drawCanvas.width - 62;
  ctx.fillStyle = color; ctx.fillRect(axisX, y - 9, 62, 18);
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 11px sans-serif";
  const txt = formatTrPrice(price, state.symbol, state.type);
  ctx.fillText(txt, axisX + 4, y + 4);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const l2 = (x2 - x1) ** 2 + (y2 - y1) ** 2;
  if (l2 === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * (x2 - x1)), py - (y1 + t * (y2 - y1)));
}

function drawArrowHead(fromX, fromY, toX, toY, size, color) {
  const angle = Math.atan2(toY - fromY, toX - fromX);
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(toX, toY);
  ctx.lineTo(toX - size * Math.cos(angle - Math.PI / 6), toY - size * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(toX - size * Math.cos(angle + Math.PI / 6), toY - size * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function formatDurationFromBars(bars) {
  const tfMap = { "1m": 1, "3m": 3, "5m": 5, "15m": 15, "30m": 30, "1h": 60, "2h": 120, "4h": 240, "8h": 480, "1d": 1440, "1w": 10080 };
  const stepMin = tfMap[state.interval] || 15;
  const totalMin = bars * stepMin;
  if (totalMin < 60) return `${totalMin} dk`;
  if (totalMin < 1440) {
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    return m > 0 ? `${h} sa ${m} dk` : `${h} sa`;
  }
  const days = Math.floor(totalMin / 1440);
  const remH = Math.floor((totalMin % 1440) / 60);
  return remH > 0 ? `${days} gün ${remH} sa` : `${days} gün`;
}

function applyRayConstraint(p1, rawPt, shiftKey, ctrlKey) {
  if (!p1 || !rawPt) return rawPt;
  if (shiftKey) {
    return { logical: rawPt.logical, time: rawPt.time, price: p1.price };
  }
  if (ctrlKey) {
    return { logical: p1.logical, time: p1.time, price: rawPt.price };
  }
  return rawPt;
}

function hexToRgba(hex, alpha) {
  const clean = (hex || "#2962ff").replace("#", "");
  if (clean.length !== 6) return `rgba(41, 98, 255, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16), g = parseInt(clean.slice(2, 4), 16), b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function hitTestDrawings(mx, my) {
  if (state.drawingsHidden) return null;
  for (let i = state.drawings.length - 1; i >= 0; i--) {
    const d = state.drawings[i];
    const p1 = dataToPixel(d.p1);
    const p2 = d.p2 ? dataToPixel(d.p2) : p1;
    const p3 = d.p3 ? dataToPixel(d.p3) : null;
    if (!p1 || !p2) continue;
    if (d.note && d.note.trim() && d._noteBox) {
      const b = d._noteBox;
      if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) return { idx: i, part: "note" };
    }
    if ((d.type === "polyline" || d.type === "brush" || d.type === "highlighter") && d.points) {
      for (let k = 0; k < d.points.length - 1; k++) {
        const a = dataToPixel(d.points[k]), b = dataToPixel(d.points[k + 1]);
        if (a && b && distToSegment(mx, my, a.x, a.y, b.x, b.y) <= 8) return { idx: i, part: "move" };
      }
      continue;
    }
    if (d.type === "long" || d.type === "short") {
      const xLeft = Math.min(p1.x, p2.x), w = Math.max(95, Math.abs(p2.x - p1.x)), xRight = xLeft + w;
      const yEntry = p1.y, yTp = candleSeries.priceToCoordinate(d.tpPrice), ySl = candleSeries.priceToCoordinate(d.slPrice);
      if (Math.hypot(mx - xLeft, my - yEntry) <= 10) return { idx: i, part: "entry_left" };
      if (Math.hypot(mx - xRight, my - yEntry) <= 10) return { idx: i, part: "entry_right" };
      if (mx >= xLeft + 10 && mx <= xRight - 10 && Math.abs(my - yEntry) <= 8) return { idx: i, part: "entry" };
      if (yTp !== null && mx >= xLeft && mx <= xRight && Math.abs(my - yTp) <= 9) return { idx: i, part: "tp" };
      if (ySl !== null && mx >= xLeft && mx <= xRight && Math.abs(my - ySl) <= 9) return { idx: i, part: "sl" };
      const minY = Math.min(yEntry, yTp ?? yEntry, ySl ?? yEntry), maxY = Math.max(yEntry, yTp ?? yEntry, ySl ?? yEntry);
      if (mx >= xLeft && mx <= xRight && my >= minY && my <= maxY) return { idx: i, part: "move" };
      continue;
    }
    if (d.type !== "hline" && d.type !== "vline") {
      if (p3 && Math.hypot(mx - p3.x, my - p3.y) <= 10) return { idx: i, part: "p3" };
      if (d.p2 && Math.hypot(mx - p2.x, my - p2.y) <= 10) return { idx: i, part: "p2" };
      if (Math.hypot(mx - p1.x, my - p1.y) <= 10) return { idx: i, part: "p1" };
    }
    if (d.type === "hline" && Math.abs(my - p1.y) <= 7) return { idx: i, part: "move" };
    if (d.type === "hray" && Math.abs(my - p1.y) <= 7 && mx >= p1.x - 6) return { idx: i, part: "move" };
    if (d.type === "vline" && Math.abs(mx - p1.x) <= 7) return { idx: i, part: "move" };
    if (d.type === "crossline" && (Math.abs(my - p1.y) <= 7 || Math.abs(mx - p1.x) <= 7)) return { idx: i, part: "move" };
    if ((d.type === "text" || d.type === "pricelabel") && Math.abs(mx - p1.x) <= 65 && Math.abs(my - p1.y) <= 16) return { idx: i, part: "move" };
    if (["trendline", "ray", "infoline", "extline", "trendangle", "arrow", "measure", "ruler"].includes(d.type)) {
      if (distToSegment(mx, my, p1.x, p1.y, p2.x, p2.y) <= 8) return { idx: i, part: "move" };
    }
    if (d.type === "channel") {
      const dy = p3 ? (p3.y - ((p1.y + p2.y) / 2)) : -35;
      if (distToSegment(mx, my, p1.x, p1.y, p2.x, p2.y) <= 8 || distToSegment(mx, my, p1.x, p1.y + dy, p2.x, p2.y + dy) <= 8) {
        return { idx: i, part: "move" };
      }
      const minX = Math.min(p1.x, p2.x) - 6, maxX = Math.max(p1.x, p2.x) + 6;
      const minY = Math.min(p1.y, p2.y, p1.y + dy, p2.y + dy) - 6;
      const maxY = Math.max(p1.y, p2.y, p1.y + dy, p2.y + dy) + 6;
      if (mx >= minX && mx <= maxX && my >= minY && my <= maxY) return { idx: i, part: "move" };
    }
    if (["fib", "trendfib", "measure", "pricerange", "daterange", "rect", "ellipse", "pitchfork", "triangle", "arc", "callout"].includes(d.type)) {
      const minX = Math.min(p1.x, p2.x) - 6, maxX = Math.max(p1.x, p2.x) + 6;
      const minY = Math.min(p1.y, p2.y) - 6, maxY = Math.max(p1.y, p2.y) + 6;
      if (mx >= minX && mx <= maxX && my >= minY && my <= maxY) return { idx: i, part: "move" };
    }
  }
  return null;
}

function updateFloatingBar() {
  if (!floatBar) return;
  if (state.drawingsHidden || state.selectedDrawIdx < 0 || !state.drawings[state.selectedDrawIdx]) {
    floatBar.classList.remove("visible");
    return;
  }
  const d = state.drawings[state.selectedDrawIdx];
  const p1 = dataToPixel(d.p1);
  if (!p1) { floatBar.classList.remove("visible"); return; }
  floatBar.classList.add("visible");
  floatBar.style.left = `${Math.max(55, Math.min(drawCanvas.width - 580, p1.x))}px`;
  floatBar.style.top = `${Math.max(52, p1.y - 48)}px`;
  drawColorPicker.value = d.color || "#2962ff";
  drawWidthSelect.value = String(d.width || 2);
  drawStyleSelect.value = d.style || "solid";
  drawNoteInput.value = d.note || "";
  drawLockBtn.textContent = d.locked ? "🔒 Kilitli" : "🔓 Sabitle";
  drawLockBtn.classList.toggle("locked", !!d.locked);
  const isPos = d.type === "long" || d.type === "short";
  posEditGroup.style.display = isPos ? "flex" : "none";
  if (isPos) {
    const pDec = getPriceFormat(state.symbol, d.p1.price, state.type).precision;
    posTpInput.value = Number(d.tpPrice).toFixed(pDec);
    posEntryInput.value = Number(d.p1.price).toFixed(pDec);
    posSlInput.value = Number(d.slPrice).toFixed(pDec);
    const eqInp = document.getElementById("pos-equity-input");
    const rkInp = document.getElementById("pos-riskpct-input");
    if (eqInp) eqInp.value = d.accountEquity || localStorage.getItem("fh_pos_equity") || 100000;
    if (rkInp) rkInp.value = d.riskPct || localStorage.getItem("fh_pos_riskpct") || 1.0;
  }
  fibColorsBtn.style.display = (d.type === "fib" || d.type === "trendfib") ? "inline-block" : "none";
}

function openFibCustomizerModal() {
  if (state.selectedDrawIdx < 0) return;
  const d = state.drawings[state.selectedDrawIdx];
  if (!d || (d.type !== "fib" && d.type !== "trendfib")) return;
  if (!d.fibLevels) d.fibLevels = JSON.parse(JSON.stringify(defaultFibLevels));

  let modal = document.getElementById("custom-fib-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "custom-fib-modal";
    modal.className = "modal-backdrop";
    modal.innerHTML = `
      <div class="modal-box settings-box" style="width:420px;">
        <div class="modal-top">
          <strong>Fibonacci Seviyelerini Özelleştir</strong>
          <button class="icon-btn" id="close-fib-custom-btn">✕</button>
        </div>
        <div class="settings-body" id="fib-levels-editor-list" style="max-height:340px;"></div>
        <div style="padding:8px 14px; border-top:1px solid var(--border); display:flex; gap:6px;">
          <input type="number" step="0.001" id="new-fib-ratio-inp" class="setting-input" style="width:95px;" placeholder="Oran (0.886)" />
          <input type="color" id="new-fib-color-inp" value="#00bcd4" />
          <button class="icon-btn" id="add-fib-level-btn">+ Seviye Ekle</button>
        </div>
        <div class="settings-footer">
          <button class="icon-btn" id="save-fib-default-btn" title="Yeni Fib çizimleri için varsayılan yap">Varsayılan Kaydet</button>
          <button class="btn-primary" id="apply-fib-custom-btn">Uygula</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector("#close-fib-custom-btn").addEventListener("click", () => { modal.style.display = "none"; });
    modal.querySelector("#add-fib-level-btn").addEventListener("click", () => {
      const r = parseFloat(modal.querySelector("#new-fib-ratio-inp").value);
      const c = modal.querySelector("#new-fib-color-inp").value;
      if (isNaN(r)) return;
      const activeD = state.drawings[state.selectedDrawIdx];
      activeD.fibLevels.push({ ratio: r, color: c, visible: true });
      activeD.fibLevels.sort((a, b) => a.ratio - b.ratio);
      modal.querySelector("#new-fib-ratio-inp").value = "";
      renderFibRows();
    });
    modal.querySelector("#save-fib-default-btn").addEventListener("click", () => {
      const activeD = state.drawings[state.selectedDrawIdx];
      localStorage.setItem("fh_custom_fib_defaults", JSON.stringify(activeD.fibLevels));
      defaultFibLevels.splice(0, defaultFibLevels.length, ...JSON.parse(JSON.stringify(activeD.fibLevels)));
      saveDrawings(); renderDrawings();
      modal.style.display = "none";
    });
    modal.querySelector("#apply-fib-custom-btn").addEventListener("click", () => {
      saveDrawings(); renderDrawings();
      modal.style.display = "none";
    });
  }

  function renderFibRows() {
    const activeD = state.drawings[state.selectedDrawIdx];
    const listEl = modal.querySelector("#fib-levels-editor-list");
    listEl.innerHTML = "";
    activeD.fibLevels.forEach((lvl, i) => {
      const row = document.createElement("div");
      row.className = "setting-row";
      row.innerHTML = `
        <label style="display:flex; align-items:center; gap:6px;">
          <input type="checkbox" ${lvl.visible ? "checked" : ""} />
          <input type="number" step="0.001" class="setting-input" style="width:85px;" value="${lvl.ratio}" />
        </label>
        <div style="display:flex; align-items:center; gap:6px;">
          <input type="color" value="${lvl.color}" />
          <button class="icon-btn" style="color:#ef5350;">✕</button>
        </div>
      `;
      row.querySelector("input[type='checkbox']").addEventListener("change", (e) => { lvl.visible = e.target.checked; renderDrawings(); });
      row.querySelector("input[type='number']").addEventListener("change", (e) => { const v = parseFloat(e.target.value); if (!isNaN(v)) { lvl.ratio = v; renderDrawings(); } });
      row.querySelector("input[type='color']").addEventListener("input", (e) => { lvl.color = e.target.value; renderDrawings(); });
      row.querySelector("button").addEventListener("click", () => { activeD.fibLevels.splice(i, 1); renderFibRows(); renderDrawings(); });
      listEl.appendChild(row);
    });
  }
  renderFibRows();
  modal.style.display = "flex";
}
fibColorsBtn?.addEventListener("click", openFibCustomizerModal);

drawNoteInput?.addEventListener("input", () => { if (state.selectedDrawIdx >= 0) { state.drawings[state.selectedDrawIdx].note = drawNoteInput.value; saveDrawings(); renderDrawings(); } });
document.getElementById("reset-note-pos-btn")?.addEventListener("click", () => { if (state.selectedDrawIdx >= 0) { state.drawings[state.selectedDrawIdx].noteOffsetX = 0; state.drawings[state.selectedDrawIdx].noteOffsetY = 0; saveDrawings(); renderDrawings(); } });
posTpInput?.addEventListener("change", () => { if (state.selectedDrawIdx >= 0) { pushHistorySnapshot(); state.drawings[state.selectedDrawIdx].tpPrice = parseFloat(posTpInput.value); saveDrawings(); renderDrawings(); } });
posEntryInput?.addEventListener("change", () => { if (state.selectedDrawIdx >= 0) { pushHistorySnapshot(); state.drawings[state.selectedDrawIdx].p1.price = parseFloat(posEntryInput.value); saveDrawings(); renderDrawings(); } });
posSlInput?.addEventListener("change", () => { if (state.selectedDrawIdx >= 0) { pushHistorySnapshot(); state.drawings[state.selectedDrawIdx].slPrice = parseFloat(posSlInput.value); saveDrawings(); renderDrawings(); } });
drawColorPicker?.addEventListener("input", () => { if (state.selectedDrawIdx >= 0) { state.drawings[state.selectedDrawIdx].color = drawColorPicker.value; saveDrawings(); renderDrawings(); } });
drawWidthSelect?.addEventListener("change", () => { if (state.selectedDrawIdx >= 0) { state.drawings[state.selectedDrawIdx].width = parseInt(drawWidthSelect.value, 10); saveDrawings(); renderDrawings(); } });
drawStyleSelect?.addEventListener("change", () => { if (state.selectedDrawIdx >= 0) { state.drawings[state.selectedDrawIdx].style = drawStyleSelect.value; saveDrawings(); renderDrawings(); } });
drawLockBtn?.addEventListener("click", () => { if (state.selectedDrawIdx >= 0) { const d = state.drawings[state.selectedDrawIdx]; d.locked = !d.locked; saveDrawings(); updateFloatingBar(); renderDrawings(); } });
drawDeleteBtn?.addEventListener("click", () => { if (state.selectedDrawIdx >= 0) { pushHistorySnapshot(); state.drawings.splice(state.selectedDrawIdx, 1); state.selectedDrawIdx = -1; saveDrawings(); updateFloatingBar(); renderDrawings(); } });

function renderDrawings() {
  ctx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);

  // İndikatör Arka Planları (ADX, Market Bias Dolgusu, Bollinger Dolgusu, VCC Hacim Profili, Kalman Kutuları & Retest İşaretleri)
  state.indicators.forEach(ind => {
    if (!ind.visible) return;
    if (ind.adxBgZones?.length > 0) {
      ctx.save();
      const ts = chart.timeScale();
      let barW = 6;
      if (state.candles.length >= 2) {
        const xA = ts.logicalToCoordinate(state.candles.length - 2), xB = ts.logicalToCoordinate(state.candles.length - 1);
        if (xA !== null && xB !== null) barW = Math.max(2, Math.abs(xB - xA));
      }
      ind.adxBgZones.forEach(z => {
        const x = ts.logicalToCoordinate(z.idx);
        if (x !== null && x >= -barW && x <= drawCanvas.width + barW) { ctx.fillStyle = z.color; ctx.fillRect(x - barW / 2, 0, barW, drawCanvas.height); }
      });
      ctx.restore();
    }
    if (ind.fillBands?.length > 0) {
      const ts = chart.timeScale();
      ind.fillBands.forEach(fb => {
        if (!fb.visible || !fb.points || fb.points.length < 2) return;
        ctx.save();
        for (let k = 0; k < fb.points.length - 1; k++) {
          const a = fb.points[k], b = fb.points[k + 1];
          if (a.top === null || a.bottom === null || b.top === null || b.bottom === null) continue;
          const x1 = ts.logicalToCoordinate(a.idx), x2 = ts.logicalToCoordinate(b.idx);
          if (x1 === null || x2 === null || x2 < 0 || x1 > drawCanvas.width) continue;
          const yt1 = candleSeries.priceToCoordinate(a.top), yb1 = candleSeries.priceToCoordinate(a.bottom);
          const yt2 = candleSeries.priceToCoordinate(b.top), yb2 = candleSeries.priceToCoordinate(b.bottom);
          if (yt1 === null || yb1 === null || yt2 === null || yb2 === null) continue;
          ctx.fillStyle = typeof fb.colorFn === "function" ? fb.colorFn(a) : (a.color || fb.color || "rgba(33, 150, 243, 0.08)");
          ctx.beginPath(); ctx.moveTo(x1, yt1);
          if (fb.step) { ctx.lineTo(x2, yt1); ctx.lineTo(x2, yb1); } else { ctx.lineTo(x2, yt2); ctx.lineTo(x2, yb2); }
          ctx.lineTo(x1, yb1); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      });
    }
    if (ind.vgcBins?.length > 0 && state.candles.length > 0) {
      const ts = chart.timeScale();
      const lastIdx = state.candles.length - 1;
      const lastBarX = ts.logicalToCoordinate(lastIdx);
      const prevBarX = lastIdx > 0 ? ts.logicalToCoordinate(lastIdx - 1) : null;
      const barSpacing = (lastBarX !== null && prevBarX !== null) ? Math.max(2, Math.abs(lastBarX - prevBarX)) : 6;
      const rightEdge = lastBarX !== null ? lastBarX : (drawCanvas.width - 68);
      const maxBarW = Math.max(30, (ind.vgcProfileWidth || 30) * barSpacing);
      ctx.save();
      ind.vgcBins.forEach(bin => {
        const y1 = candleSeries.priceToCoordinate(bin.pHigh), y2 = candleSeries.priceToCoordinate(bin.pLow);
        if (y1 === null || y2 === null) return;
        const barW = Math.max(2, bin.ratio * maxBarW);
        ctx.fillStyle = bin.isPoc ? "rgba(239, 83, 80, 0.55)" : "rgba(41, 98, 255, 0.28)";
        ctx.fillRect(rightEdge - barW, Math.min(y1, y2), barW, Math.max(1, Math.abs(y2 - y1) - 1));
      });
      ctx.restore();
    }
    if (ind.boxes?.length > 0) {
      const ts = chart.timeScale();
      ctx.save();
      ind.boxes.forEach(bx => {
        const x1 = ts.logicalToCoordinate(bx.startIdx);
        const x2 = (bx.endIdx !== null && bx.endIdx !== undefined)
          ? ts.logicalToCoordinate(bx.endIdx)
          : (drawCanvas.width - 62);
        const y1 = candleSeries.priceToCoordinate(bx.top);
        const y2 = candleSeries.priceToCoordinate(bx.bottom);
        if (x1 === null || x2 === null || y1 === null || y2 === null) return;
        const left = Math.min(x1, x2);
        const width = Math.max(2, Math.abs(x2 - x1));
        const top = Math.min(y1, y2);
        const height = Math.max(2, Math.abs(y2 - y1));
        ctx.fillStyle = bx.bgColor || "rgba(38, 166, 154, 0.22)";
        ctx.fillRect(left, top, width, height);
        if (bx.borderColor) {
          ctx.strokeStyle = bx.borderColor;
          ctx.lineWidth = 1;
          ctx.strokeRect(left, top, width, height);
        }
      });
      ctx.restore();
    }
    if (ind.customMarkers?.length > 0) {
      const ts = chart.timeScale();
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ind.customMarkers.forEach(mk => {
        const x = ts.logicalToCoordinate(mk.idx);
        const y = candleSeries.priceToCoordinate(mk.price);
        if (x === null || y === null || x < -20 || x > drawCanvas.width + 20) return;
        ctx.fillStyle = mk.color || "#26a69a";
        ctx.font = mk.bold ? "bold 12px sans-serif" : "11px sans-serif";
        ctx.fillText(mk.text, x, y + (mk.offsetY || 0));
      });
      ctx.restore();
    }
  });

  // Aktif Alarmlar Grafik Çizgisi
  if (typeof chartSettings !== "undefined" && chartSettings.showAlarmLines !== false && typeof savedAlarms !== "undefined") {
    savedAlarms.forEach(alm => {
      if (!alm.active || alm.symbol.toUpperCase() !== state.symbol.toUpperCase()) return;
      (alm.conditions || []).forEach(c => {
        if (c.rightMode === "VALUE" && !c.isEvent && typeof c.rightValue === "number") {
          const y = candleSeries.priceToCoordinate(c.rightValue);
          if (y === null || y < 0 || y > drawCanvas.height) return;
          ctx.save(); ctx.strokeStyle = "#ff9800"; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(drawCanvas.width - 62, y); ctx.stroke();
          drawPriceAxisTag(y, c.rightValue, "#ff9800");
          ctx.fillStyle = "#ff9800"; ctx.font = "bold 10px sans-serif"; ctx.fillText(`⏰ ${alm.name || c.leftLabel}`, 14, y - 4);
          ctx.restore();
        }
      });
    });
  }

  if (state.replaySelecting && state.hoverX !== null) {
    ctx.save(); ctx.strokeStyle = "#2962ff"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(state.hoverX, 0); ctx.lineTo(state.hoverX, drawCanvas.height); ctx.stroke();
    ctx.fillStyle = "rgba(41, 98, 255, 0.12)"; ctx.fillRect(state.hoverX, 0, drawCanvas.width - state.hoverX, drawCanvas.height);
    ctx.restore();
  }

  const baseItems = state.drawingsHidden ? [] : state.drawings;
  const allItems = state.tempDrawing ? [...baseItems, state.tempDrawing] : baseItems;
  allItems.forEach((d, idx) => {
    const isTemp = state.tempDrawing && idx === allItems.length - 1;
    const isSelected = !state.drawingsHidden && idx === state.selectedDrawIdx && !state.tempDrawing;
    const p1 = dataToPixel(d.p1);
    const p2 = d.p2 ? dataToPixel(d.p2) : p1;
    const p3 = d.p3 ? dataToPixel(d.p3) : null;
    if (!p1 || !p2) return;

    const col = d.color || "#2962ff";
    const lw = d.width || 2;
    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    if (d.style === "dashed") ctx.setLineDash([6, 4]);

    if (d.type === "trendline") {
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
      if (!isTemp || state.drawingStep >= 1) {
        drawPriceAxisTag(p1.y, d.p1.price, col);
        if (d.p2 && Math.abs(p2.y - p1.y) > 4) drawPriceAxisTag(p2.y, d.p2.price, col);
      }
    } else if (d.type === "arrow") {
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
      drawArrowHead(p1.x, p1.y, p2.x, p2.y, Math.max(10, lw * 4.5), col);
    } else if (d.type === "ray" || d.type === "trendangle") {
      const dx = p2.x - p1.x, dy = p2.y - p1.y;
      const dist = Math.hypot(dx, dy);
      const scale = dist > 0 ? (drawCanvas.width * 2) / dist : 100;
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p1.x + dx * scale, p1.y + dy * scale); ctx.stroke();

      const deg = (-Math.atan2(dy, dx) * 180 / Math.PI).toFixed(1);
      ctx.save();
      ctx.setLineDash([]);
      ctx.strokeStyle = hexToRgba(col, 0.55);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p1.x + 42, p1.y);
      ctx.stroke();
      const angleLabel = `${deg}°`;
      ctx.font = "bold 11px sans-serif";
      const tw = ctx.measureText(angleLabel).width + 10;
      ctx.fillStyle = "rgba(30, 34, 45, 0.92)";
      ctx.fillRect(p1.x + 14, p1.y - 20, tw, 17);
      ctx.fillStyle = "#fff";
      ctx.fillText(angleLabel, p1.x + 19, p1.y - 8);
      ctx.restore();
    } else if (d.type === "extline" || d.type === "infoline") {
      const dx = p2.x - p1.x, dy = p2.y - p1.y;
      const scale = Math.hypot(dx, dy) > 0 ? (drawCanvas.width * 2) / Math.hypot(dx, dy) : 100;
      if (d.type === "extline") {
        ctx.beginPath(); ctx.moveTo(p1.x - dx * scale, p1.y - dy * scale); ctx.lineTo(p1.x + dx * scale, p1.y + dy * scale); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
      }
      drawPriceAxisTag(p1.y, d.p1.price, col);
      drawPriceAxisTag(p2.y, d.p2.price, col);
    } else if (d.type === "hline") {
      ctx.beginPath(); ctx.moveTo(0, p1.y); ctx.lineTo(drawCanvas.width - 62, p1.y); ctx.stroke();
      drawPriceAxisTag(p1.y, d.p1.price, col);
    } else if (d.type === "hray") {
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(drawCanvas.width - 62, p1.y); ctx.stroke();
      drawPriceAxisTag(p1.y, d.p1.price, col);
    } else if (d.type === "vline") {
      ctx.beginPath(); ctx.moveTo(p1.x, 0); ctx.lineTo(p1.x, drawCanvas.height); ctx.stroke();
    } else if (d.type === "crossline") {
      ctx.beginPath(); ctx.moveTo(0, p1.y); ctx.lineTo(drawCanvas.width - 62, p1.y); ctx.moveTo(p1.x, 0); ctx.lineTo(p1.x, drawCanvas.height); ctx.stroke();
      drawPriceAxisTag(p1.y, d.p1.price, col);
    } else if (d.type === "rect") {
      const rx = Math.min(p1.x, p2.x), ry = Math.min(p1.y, p2.y), rw = Math.abs(p2.x - p1.x), rh = Math.abs(p2.y - p1.y);
      ctx.fillStyle = hexToRgba(col, 0.16); ctx.fillRect(rx, ry, rw, rh); ctx.strokeRect(rx, ry, rw, rh);
    } else if (d.type === "ellipse") {
      const cx = (p1.x + p2.x) / 2, cy = (p1.y + p2.y) / 2;
      ctx.fillStyle = hexToRgba(col, 0.16); ctx.beginPath(); ctx.ellipse(cx, cy, Math.max(4, Math.abs(p2.x - p1.x) / 2), Math.max(4, Math.abs(p2.y - p1.y) / 2), 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (d.type === "triangle") {
      const pt3 = p3 || p2; ctx.fillStyle = hexToRgba(col, 0.16); ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(pt3.x, pt3.y); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (d.type === "channel") {
      const dy = p3 ? (p3.y - ((p1.y + p2.y) / 2)) : 0;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y);
      if (p3 || !isTemp) {
        ctx.moveTo(p1.x, p1.y + dy); ctx.lineTo(p2.x, p2.y + dy);
      }
      ctx.stroke();
      if (p3 || !isTemp) {
        ctx.fillStyle = hexToRgba(col, 0.14);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y);
        ctx.lineTo(p2.x, p2.y + dy); ctx.lineTo(p1.x, p1.y + dy);
        ctx.closePath(); ctx.fill();
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = hexToRgba(col, 0.6);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y + dy / 2); ctx.lineTo(p2.x, p2.y + dy / 2);
        ctx.stroke();
        ctx.restore();
      }
    } else if (d.type === "fib" || d.type === "trendfib") {
      const levels = d.fibLevels || defaultFibLevels;
      const minX = Math.min(p1.x, p2.x, p3 ? p3.x : p1.x), maxX = Math.max(p1.x, p2.x, p3 ? p3.x : p2.x, minX + 140);
      const diffPrice = d.p2.price - d.p1.price;
      const basePrice = (d.type === "trendfib" && d.p3) ? d.p3.price : d.p1.price;
      levels.forEach(lvl => {
        if (!lvl.visible) return;
        const lvlPrice = basePrice + diffPrice * lvl.ratio;
        const y = candleSeries.priceToCoordinate(lvlPrice);
        if (y === null) return;
        ctx.strokeStyle = lvl.color; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.moveTo(minX, y); ctx.lineTo(maxX, y); ctx.stroke();
        ctx.fillStyle = lvl.color; ctx.font = "bold 11px sans-serif"; ctx.fillText(`${lvl.ratio} (${formatTrPrice(lvlPrice)})`, minX + 4, y - 3);
      });
    } else if (d.type === "long" || d.type === "short") {
      syncPositionFields(d);
      drawTradingViewPositionTool(ctx, d, isSelected);
      ctx.restore(); return;
    } else if (d.type === "daterange") {
      const strokeCol = "#2962ff";
      const x = Math.min(p1.x, p2.x), y = Math.min(p1.y, p2.y);
      const w = Math.abs(p2.x - p1.x), h = Math.abs(p2.y - p1.y);
      ctx.fillStyle = "rgba(41, 98, 255, 0.14)";
      ctx.fillRect(x, y, w, Math.max(24, h));
      ctx.strokeStyle = strokeCol;
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p1.x, p2.y); ctx.moveTo(p2.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();

      const midY = (p1.y + p2.y) / 2;
      ctx.beginPath(); ctx.moveTo(p1.x, midY); ctx.lineTo(p2.x, midY); ctx.stroke();
      if (Math.abs(p2.x - p1.x) > 12) {
        drawArrowHead(p1.x, midY, p2.x, midY, 8, strokeCol);
      }

      const bars = Math.abs(Math.round((d.p2.logical || 0) - (d.p1.logical || 0)));
      const durStr = formatDurationFromBars(bars);
      const label = `${bars} mum (${durStr})`;
      ctx.font = "bold 11px sans-serif";
      const boxW = Math.max(125, ctx.measureText(label).width + 16);
      const midX = (p1.x + p2.x) / 2;
      const boxX = Math.max(4, Math.min(drawCanvas.width - boxW - 66, midX - boxW / 2));
      const boxY = Math.min(drawCanvas.height - 24, Math.max(p1.y, p2.y) + 6);
      ctx.fillStyle = strokeCol; ctx.fillRect(boxX, boxY, boxW, 20);
      ctx.fillStyle = "#fff"; ctx.fillText(label, boxX + 8, boxY + 14);
    } else if (d.type === "pricerange") {
      const diff = d.p2.price - d.p1.price;
      const pct = d.p1.price ? (diff / d.p1.price) * 100 : 0;
      const isUp = diff >= 0;
      const strokeCol = isUp ? "#26a69a" : "#ef5350";
      const x = Math.min(p1.x, p2.x), y = Math.min(p1.y, p2.y);
      const w = Math.max(36, Math.abs(p2.x - p1.x)), h = Math.abs(p2.y - p1.y);
      ctx.fillStyle = isUp ? "rgba(38, 166, 154, 0.16)" : "rgba(239, 83, 80, 0.16)";
      ctx.fillRect(x, y, w, h);

      const midX = (p1.x + p2.x) / 2;
      ctx.strokeStyle = strokeCol;
      ctx.beginPath(); ctx.moveTo(midX, p1.y); ctx.lineTo(midX, p2.y); ctx.stroke();
      if (h > 12) {
        drawArrowHead(midX, p1.y, midX, p2.y, 8, strokeCol);
      }

      const sign = diff >= 0 ? "+" : "";
      const label = `${sign}${formatTrPrice(diff)} (${sign}${pct.toFixed(2)}%)`;
      ctx.font = "bold 11px sans-serif";
      const boxW = Math.max(130, ctx.measureText(label).width + 16);
      const boxX = Math.max(4, Math.min(drawCanvas.width - boxW - 66, midX - boxW / 2));
      const boxY = isUp ? Math.max(4, y - 23) : Math.min(drawCanvas.height - 24, y + h + 5);
      ctx.fillStyle = strokeCol; ctx.fillRect(boxX, boxY, boxW, 20);
      ctx.fillStyle = "#fff"; ctx.fillText(label, boxX + 8, boxY + 14);
      drawPriceAxisTag(p1.y, d.p1.price, strokeCol);
      if (Math.abs(p2.y - p1.y) > 4) {
        drawPriceAxisTag(p2.y, d.p2.price, strokeCol);
      }
    } else if (d.type === "measure" || d.type === "ruler") {
      const isRuler = d.type === "ruler";
      const isUp = d.p2.price >= d.p1.price;
      const strokeCol = isRuler ? "#2962ff" : (isUp ? "#26a69a" : "#ef5350");

      ctx.save();
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = Math.max(2, lw);
      ctx.setLineDash([]);

      ctx.save();
      ctx.strokeStyle = hexToRgba(strokeCol, 0.4);
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y - 12); ctx.lineTo(p1.x, p1.y + 12);
      ctx.moveTo(p2.x, p2.y - 12); ctx.lineTo(p2.x, p2.y + 12);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = strokeCol;
      ctx.beginPath();
      ctx.arc(p1.x, p1.y, 3.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();

      if (Math.hypot(p2.x - p1.x, p2.y - p1.y) > 8) {
        drawArrowHead(p1.x, p1.y, p2.x, p2.y, 11, strokeCol);
      }

      const diff = d.p2.price - d.p1.price;
      const pct = d.p1.price ? (diff / d.p1.price) * 100 : 0;
      const bars = Math.abs(Math.round((d.p2.logical || 0) - (d.p1.logical || 0)));
      const durStr = formatDurationFromBars(bars);
      const label = `${diff >= 0 ? "+" : ""}${formatTrPrice(diff)} (${pct >= 0 ? "+" : ""}${pct.toFixed(2).replace(".", ",")}%) • ${bars} mum (${durStr})`;

      const midX = (p1.x + p2.x) / 2;
      ctx.font = "bold 11px sans-serif";
      const boxW = Math.max(175, ctx.measureText(label).width + 16);
      const boxX = Math.max(6, Math.min(drawCanvas.width - boxW - 68, midX - boxW / 2));
      const boxY = p2.y <= p1.y ? Math.max(6, p2.y - 26) : Math.min(drawCanvas.height - 26, p2.y + 8);

      ctx.fillStyle = "rgba(19, 23, 34, 0.94)";
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, 21, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.fillText(label, boxX + 8, boxY + 14);
      drawPriceAxisTag(p1.y, d.p1.price, strokeCol);
      if (Math.abs(p2.y - p1.y) > 4) {
        drawPriceAxisTag(p2.y, d.p2.price, strokeCol);
      }
      ctx.restore();
    } else if (d.type === "text") {
      const txt = (d.note && d.note.trim()) ? d.note : "Metin";
      ctx.font = "bold 12px sans-serif";
      const tw = ctx.measureText(txt).width + 14;
      ctx.fillStyle = "rgba(19, 23, 34, 0.88)"; ctx.strokeStyle = isSelected ? "#fff" : col;
      ctx.fillRect(p1.x, p1.y - 12, tw, 22); ctx.strokeRect(p1.x, p1.y - 12, tw, 22);
      ctx.fillStyle = "#fff"; ctx.fillText(txt, p1.x + 7, p1.y + 3);
    } else if ((d.type === "brush" || d.type === "highlighter") && d.points?.length > 1) {
      if (d.type === "highlighter") { ctx.strokeStyle = hexToRgba(col, 0.36); ctx.lineWidth = Math.max(12, lw * 5); ctx.lineCap = "round"; }
      ctx.beginPath();
      d.points.forEach((pt, iPt) => { const px = dataToPixel(pt); if (px) { if (iPt === 0) ctx.moveTo(px.x, px.y); else ctx.lineTo(px.x, px.y); } });
      ctx.stroke();
    }

    if (isSelected && d.type !== "long" && d.type !== "short") {
      ctx.setLineDash([]);
      [p1, p2, p3].forEach(pt => {
        if (!pt) return;
        ctx.fillStyle = "#131722"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    }
    ctx.restore();
  });
}

chartContainer.addEventListener("mousedown", (e) => {
  if (e.button !== 0) return;
  const rect = chartContainer.getBoundingClientRect();
  const mx = e.clientX - rect.left, my = e.clientY - rect.top;

  if (state.rulerEphemeralActive) {
    state.rulerEphemeralActive = false; state.tempDrawing = null; renderDrawings();
    if (state.activeTool === "cursor") return;
  }

  if (e.shiftKey && state.activeTool === "cursor") {
    const ptR = pixelToData(mx, my);
    if (ptR) {
      setActiveTool("ruler");
      state.tempDrawing = { type: "ruler", p1: ptR, p2: ptR, color: "#2962ff", width: 2, style: "solid" };
      state.drawingStep = 1; renderDrawings(); return;
    }
  }

  if (state.activeTool === "cursor") {
    const hit = hitTestDrawings(mx, my);
    if (hit) {
      e.preventDefault(); e.stopPropagation();
      setChartPanEnabled(false);
      state.selectedDrawIdx = hit.idx;
      const d = state.drawings[hit.idx];
      if (!d.locked || hit.part === "note") {
        pushHistorySnapshot();
        state.dragTarget = hit.part;
        state.dragStartPt = pixelToData(mx, my);
        state.dragStartPx = { x: mx, y: my };
      }
      updateFloatingBar(); renderDrawings();
    } else {
      setChartPanEnabled(true);
      if (state.selectedDrawIdx !== -1) { state.selectedDrawIdx = -1; updateFloatingBar(); renderDrawings(); }
    }
    return;
  }

  e.preventDefault(); e.stopPropagation();
  const pt = pixelToData(mx, my);
  if (!pt) return;

  if (["hline", "hray", "vline", "crossline", "pricelabel"].includes(state.activeTool)) {
    const usedTool = state.activeTool;
    pushHistorySnapshot();
    state.drawings.push({ type: usedTool, p1: pt, color: "#ff9800", width: 2, style: "solid", locked: false });
    state.selectedDrawIdx = state.drawings.length - 1;
    saveDrawings(); finishDrawingOrStay(usedTool); return;
  }

  if (state.activeTool === "text") {
    const userTxt = prompt("Grafik üzerine eklenecek metin:", "Not / Seviye");
    if (userTxt && userTxt.trim()) {
      pushHistorySnapshot();
      state.drawings.push({ type: "text", p1: pt, note: userTxt.trim(), color: "#2962ff", width: 2, style: "solid", locked: false });
      state.selectedDrawIdx = state.drawings.length - 1;
      saveDrawings();
    }
    finishDrawingOrStay("text"); return;
  }

  if (state.activeTool === "brush" || state.activeTool === "highlighter") {
    state.tempDrawing = { type: state.activeTool, p1: pt, points: [pt], color: state.activeTool === "highlighter" ? "#fbc02d" : "#2962ff", width: 2, style: "solid", locked: false };
    return;
  }

  const isThreePointTool = state.activeTool === "channel" || state.activeTool === "trendfib" || state.activeTool === "triangle";

  if (state.drawingStep === 0) {
    state.tempDrawing = {
      type: state.activeTool,
      p1: pt,
      p2: pt,
      p3: null,
      fibLevels: JSON.parse(JSON.stringify(defaultFibLevels)),
      color: "#2962ff",
      width: 2,
      style: "solid",
      locked: false
    };
    state.drawingStep = 1;
  } else if (state.drawingStep === 1) {
    const constrainedPt = (state.activeTool === "ray" || state.activeTool === "trendangle")
      ? applyRayConstraint(state.tempDrawing.p1, pt, e.shiftKey, e.ctrlKey)
      : pt;
    state.tempDrawing.p2 = constrainedPt;

    if (isThreePointTool) {
      state.tempDrawing.p3 = constrainedPt;
      state.drawingStep = 2;
      renderDrawings();
      return;
    }

    const usedTool = state.activeTool;
    if (usedTool === "ruler") {
      state.rulerEphemeralActive = true;
      setActiveTool("cursor");
      state.tempDrawing = { type: "ruler", p1: state.tempDrawing.p1, p2: constrainedPt, color: "#2962ff", width: 2, style: "solid" };
      renderDrawings(); return;
    }
    if (usedTool === "long" || usedTool === "short") {
      const diff = Math.abs(constrainedPt.price - state.tempDrawing.p1.price) || (state.tempDrawing.p1.price * 0.01);
      const isLong = usedTool === "long";
      state.tempDrawing.tpPrice = isLong ? state.tempDrawing.p1.price + diff : state.tempDrawing.p1.price - diff;
      state.tempDrawing.slPrice = isLong ? state.tempDrawing.p1.price - diff * 0.5 : state.tempDrawing.p1.price + diff * 0.5;
    }
    pushHistorySnapshot();
    state.drawings.push(state.tempDrawing);
    state.selectedDrawIdx = state.drawings.length - 1;
    saveDrawings();
    finishDrawingOrStay(usedTool);
  } else if (state.drawingStep === 2 && isThreePointTool) {
    const usedTool = state.activeTool;
    state.tempDrawing.p3 = pt;
    pushHistorySnapshot();
    state.drawings.push(state.tempDrawing);
    state.selectedDrawIdx = state.drawings.length - 1;
    saveDrawings();
    finishDrawingOrStay(usedTool);
  }
}, true);

window.addEventListener("mousemove", (e) => {
  const rect = chartContainer.getBoundingClientRect();
  const mx = e.clientX - rect.left, my = e.clientY - rect.top;
  state.hoverX = mx; state.hoverY = my;

  if (state.dragTarget && state.selectedDrawIdx >= 0) {
    e.preventDefault();
    const d = state.drawings[state.selectedDrawIdx];
    const pt = pixelToData(mx, my);
    if (pt && !d.locked) {
      if (state.dragTarget === "p1") d.p1 = pt;
      else if (state.dragTarget === "p2") {
        d.p2 = (d.type === "ray" || d.type === "trendangle") ? applyRayConstraint(d.p1, pt, e.shiftKey, e.ctrlKey) : pt;
      } else if (state.dragTarget === "p3") d.p3 = pt;
      else if (state.dragTarget === "entry") d.p1.price = pt.price;
      else if (state.dragTarget === "tp") d.tpPrice = pt.price;
      else if (state.dragTarget === "sl") d.slPrice = pt.price;
      else if (state.dragTarget === "move" && state.dragStartPt) {
        const dPrice = pt.price - state.dragStartPt.price, dLog = pt.logical - state.dragStartPt.logical;
        [d.p1, d.p2, d.p3].forEach(p => { if (p) { p.price += dPrice; p.logical += dLog; } });
        if (d.tpPrice !== undefined) d.tpPrice += dPrice;
        if (d.slPrice !== undefined) d.slPrice += dPrice;
        state.dragStartPt = pt;
      }
      updateFloatingBar();
    }
  } else if (state.tempDrawing && !state.rulerEphemeralActive) {
    const pt = pixelToData(mx, my);
    if (pt) {
      if (state.tempDrawing.type === "brush" || state.tempDrawing.type === "highlighter") {
        state.tempDrawing.points.push(pt);
      } else if (state.drawingStep === 2) {
        state.tempDrawing.p3 = pt;
      } else {
        state.tempDrawing.p2 = (state.tempDrawing.type === "ray" || state.tempDrawing.type === "trendangle")
          ? applyRayConstraint(state.tempDrawing.p1, pt, e.shiftKey, e.ctrlKey)
          : pt;
      }
    }
  }
  requestAnimationFrame(renderDrawings);
});

window.addEventListener("mouseup", () => {
  if (state.dragTarget) { state.dragTarget = null; saveDrawings(); if (state.activeTool === "cursor") setChartPanEnabled(true); }
  if (state.tempDrawing && (state.tempDrawing.type === "brush" || state.tempDrawing.type === "highlighter")) {
    const usedTool = state.tempDrawing.type;
    pushHistorySnapshot(); state.drawings.push(state.tempDrawing); state.selectedDrawIdx = state.drawings.length - 1;
    saveDrawings(); finishDrawingOrStay(usedTool);
  }
});

window.addEventListener("keydown", (e) => {
  const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : "";
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

  if (e.key === "Escape") {
    if (state.tempDrawing || state.activeTool !== "cursor") {
      e.preventDefault();
      state.tempDrawing = null;
      state.drawingStep = 0;
      state.rulerEphemeralActive = false;
      setActiveTool("cursor");
      renderDrawings();
      return;
    }
    if (state.hoverX !== null && state.hoverY !== null) {
      const hit = hitTestDrawings(state.hoverX, state.hoverY);
      if (hit && !state.drawings[hit.idx].locked) {
        e.preventDefault();
        pushHistorySnapshot();
        state.drawings.splice(hit.idx, 1);
        state.selectedDrawIdx = -1;
        saveDrawings();
        updateFloatingBar();
        renderDrawings();
        return;
      }
    }
    if (state.selectedDrawIdx >= 0 && !state.drawings[state.selectedDrawIdx]?.locked) {
      e.preventDefault();
      pushHistorySnapshot();
      state.drawings.splice(state.selectedDrawIdx, 1);
      state.selectedDrawIdx = -1;
      saveDrawings();
      updateFloatingBar();
      renderDrawings();
    }
  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
    e.preventDefault();
    performUndo();
  } else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === "y" || (e.shiftKey && e.key.toLowerCase() === "z"))) {
    e.preventDefault();
    performRedo();
  } else if (e.key === "Delete" || e.key === "Backspace") {
    if (state.selectedDrawIdx >= 0 && !state.drawings[state.selectedDrawIdx]?.locked) {
      e.preventDefault();
      pushHistorySnapshot();
      state.drawings.splice(state.selectedDrawIdx, 1);
      state.selectedDrawIdx = -1;
      saveDrawings();
      updateFloatingBar();
      renderDrawings();
    }
  } else if (e.altKey && !e.ctrlKey && !e.metaKey) {
    const k = e.key.toLowerCase();
    const mapAlt = { t: "trendline", h: "hline", v: "vline", f: "fib", r: "rect", l: "long", s: "short" };
    if (mapAlt[k]) {
      e.preventDefault();
      setActiveTool(mapAlt[k]);
    }
  }
});

document.getElementById("clear-drawings-btn")?.addEventListener("click", () => {
  pushHistorySnapshot(); state.drawings = state.drawings.filter(d => d.locked); state.selectedDrawIdx = -1; saveDrawings(); updateFloatingBar(); renderDrawings();
});

const defaultChartSettings = {
  lastPriceLine: true, openRefLineVisible: true, legOhlc: true, legChg: true, legVol: true, legInd: true,
  bgColor: "#131722", vertGrid: true, vertColor: "#1e222d", horzGrid: true, horzColor: "#1e222d",
  crosshairColor: "#758696", watermarkVisible: true, showAlarmLines: true, alarmSoundDefault: true
};
let chartSettings = Object.assign({}, defaultChartSettings, JSON.parse(localStorage.getItem("fh_chart_settings_v210") || "{}"));

function applyChartSettings() {
  candleSeries.applyOptions({
    upColor: candleColors.upColor, downColor: candleColors.downColor,
    wickUpColor: candleColors.wickUpColor, wickDownColor: candleColors.wickDownColor,
    lastValueVisible: chartSettings.lastPriceLine !== false,
    priceLineVisible: chartSettings.lastPriceLine !== false
  });
  chart.applyOptions({
    layout: { background: { type: "solid", color: chartSettings.bgColor || "#131722" }, textColor: "#d1d4dc" },
    grid: {
      vertLines: { visible: chartSettings.vertGrid !== false, color: chartSettings.vertColor || "#1e222d" },
      horzLines: { visible: chartSettings.horzGrid !== false, color: chartSettings.horzColor || "#1e222d" }
    }
  });
  renderDrawings();
}

document.getElementById("open-chart-settings-btn")?.addEventListener("click", () => {
  document.getElementById("chart-settings-modal").style.display = "flex";
});
document.getElementById("close-chart-settings-modal")?.addEventListener("click", () => document.getElementById("chart-settings-modal").style.display = "none");
document.getElementById("cancel-chart-settings-btn")?.addEventListener("click", () => document.getElementById("chart-settings-modal").style.display = "none");
document.getElementById("save-chart-settings-btn")?.addEventListener("click", () => {
  candleColors = {
    upColor: document.getElementById("cs-up-body").value,
    downColor: document.getElementById("cs-down-body").value,
    wickUpColor: document.getElementById("cs-up-wick").value,
    wickDownColor: document.getElementById("cs-down-wick").value
  };
  localStorage.setItem("fh_candle_colors", JSON.stringify(candleColors));
  applyChartSettings();
  document.getElementById("chart-settings-modal").style.display = "none";
});

document.querySelectorAll(".tv-set-nav[data-cset-tab]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tv-set-nav[data-cset-tab]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const t = btn.dataset.csetTab;
    ["symbol", "status", "scales", "canvas", "alerts"].forEach(k => {
      const pane = document.getElementById(`cset-pane-${k}`);
      if (pane) pane.style.display = k === t ? "flex" : "none";
    });
  });
});

document.getElementById("quick-clear-chart-btn")?.addEventListener("click", () => {
  pushHistorySnapshot(); state.drawings = []; state.selectedDrawIdx = -1; saveDrawings(); updateFloatingBar(); renderDrawings();
});

const isTouchDevice = () => ("ontouchstart" in window) || navigator.maxTouchPoints > 0;
const HIT_TOLERANCE = isTouchDevice() ? 24 : 7;
const HANDLE_RADIUS = isTouchDevice() ? 10 : 5;

drawCanvas.style.touchAction = "none";

let touchStartPos = null;
drawCanvas.addEventListener("touchstart", (e) => {
  if (e.touches.length !== 1) return;
  const t = e.touches[0];
  touchStartPos = { x: t.clientX, y: t.clientY };
  if (state.activeTool !== "cursor") setChartPanEnabled(false);

  const mouseEvt = new MouseEvent("mousedown", {
    clientX: t.clientX, clientY: t.clientY, bubbles: true
  });
  drawCanvas.dispatchEvent(mouseEvt);
}, { passive: false });

drawCanvas.addEventListener("touchmove", (e) => {
  if (e.touches.length !== 1) return;
  if (state.activeTool !== "cursor" || state.dragTarget) e.preventDefault();
  const t = e.touches[0];
  const mouseEvt = new MouseEvent("mousemove", {
    clientX: t.clientX, clientY: t.clientY, bubbles: true
  });
  drawCanvas.dispatchEvent(mouseEvt);
}, { passive: false });

drawCanvas.addEventListener("touchend", (e) => {
  const t = e.changedTouches[0];
  if (!t) return;
  const dist = touchStartPos ? Math.hypot(t.clientX - touchStartPos.x, t.clientY - touchStartPos.y) : 0;

  if (state.activeTool !== "cursor" && state.drawingStep === 1 && dist < 12) {
    return;
  }

  const mouseEvt = new MouseEvent("mouseup", {
    clientX: t.clientX, clientY: t.clientY, bubbles: true
  });
  drawCanvas.dispatchEvent(mouseEvt);
  if (state.activeTool === "cursor") setChartPanEnabled(true);
}, { passive: false });

// ============================================================================
// TRADINGVIEW BİREBİR LONG / SHORT POZİSYON ARACI (R:R 2.0 + CANLI İMLEÇ İZLEME)
// ============================================================================

function createPositionDrawing(type, time, price) {
  const step = price * 0.015;
  const isLong = type === "long";
  const entryPrice = price;
  const stopPrice = isLong ? price - step : price + step;
  const targetPrice = isLong ? price + (step * 2) : price - (step * 2);

  const idx = state.candles.findIndex(c => c.time >= time);
  const startIdx = idx >= 0 ? idx : Math.max(0, state.candles.length - 10);
  const endIdx = Math.min(state.candles.length - 1, startIdx + 18);
  const endTime = state.candles[endIdx]
    ? state.candles[endIdx].time
    : time + (18 * (state.candles[1]?.time - state.candles[0]?.time || 900));

  return {
    id: "pos_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
    type: type,
    time1: time,
    time2: endTime,
    entryPrice: entryPrice,
    targetPrice: targetPrice,
    stopPrice: stopPrice,
    lineWidth: 1,
    tpColor: "rgba(38, 166, 154, 0.24)",
    tpBorder: "#26a69a",
    slColor: "rgba(239, 83, 80, 0.24)",
    slBorder: "#ef5350"
  };
}

function calcPositionMetrics(d) {
  const isLong = d.type === "long";
  const rewardDiff = isLong ? (d.targetPrice - d.entryPrice) : (d.entryPrice - d.targetPrice);
  const riskDiff = isLong ? (d.entryPrice - d.stopPrice) : (d.stopPrice - d.entryPrice);

  const tpPct = d.entryPrice ? (rewardDiff / d.entryPrice) * 100 : 0;
  const slPct = d.entryPrice ? (riskDiff / d.entryPrice) * 100 : 0;
  const rr = riskDiff > 0 ? (rewardDiff / riskDiff) : 0;

  const subsequentBars = state.candles.filter(c => c.time >= d.time1 && c.time <= d.time2);
  const lastBar = subsequentBars.length > 0
    ? subsequentBars[subsequentBars.length - 1]
    : state.candles[state.candles.length - 1];

  let status = "ACTIVE";
  let statusBar = lastBar;

  for (const b of subsequentBars) {
    if (isLong) {
      if (b.low <= d.stopPrice) { status = "SL_HIT"; statusBar = b; break; }
      if (b.high >= d.targetPrice) { status = "TP_HIT"; statusBar = b; break; }
    } else {
      if (b.high >= d.stopPrice) { status = "SL_HIT"; statusBar = b; break; }
      if (b.low <= d.targetPrice) { status = "TP_HIT"; statusBar = b; break; }
    }
  }

  const refClose = statusBar ? statusBar.close : d.entryPrice;
  const currentPnl = isLong ? (refClose - d.entryPrice) : (d.entryPrice - refClose);
  const currentPnlPct = d.entryPrice ? (currentPnl / d.entryPrice) * 100 : 0;

  if (status === "ACTIVE") {
    status = currentPnl >= 0 ? "PROFIT" : "LOSS";
  }

  const isPositive = (status === "TP_HIT" || status === "PROFIT");

  return {
    isLong,
    rewardDiff,
    riskDiff,
    tpPct,
    slPct,
    rr,
    status,
    statusBar,
    refClose,
    currentPnlPct,
    isPositive
  };
}

function drawTradingViewPositionTool(ctx, d, isSelected) {
  const x1 = chart.timeScale().timeToCoordinate(d.time1);
  let x2 = chart.timeScale().timeToCoordinate(d.time2);
  if (x1 === null) return;
  if (x2 === null) x2 = x1 + 140;

  const leftX = Math.min(x1, x2);
  const rightX = Math.max(x1, x2);
  const width = Math.max(40, rightX - leftX);

  const yEntry = candleSeries.priceToCoordinate(d.entryPrice);
  const yTarget = candleSeries.priceToCoordinate(d.targetPrice);
  const yStop = candleSeries.priceToCoordinate(d.stopPrice);
  if (yEntry === null || yTarget === null || yStop === null) return;

  const m = calcPositionMetrics(d);

  ctx.save();

  const tpTop = Math.min(yEntry, yTarget);
  const tpHeight = Math.abs(yTarget - yEntry);
  ctx.fillStyle = d.tpColor || "rgba(38, 166, 154, 0.24)";
  ctx.fillRect(leftX, tpTop, width, tpHeight);
  ctx.strokeStyle = d.tpBorder || "#26a69a";
  ctx.lineWidth = 1;
  ctx.strokeRect(leftX, tpTop, width, tpHeight);

  const slTop = Math.min(yEntry, yStop);
  const slHeight = Math.abs(yStop - yEntry);
  ctx.fillStyle = d.slColor || "rgba(239, 83, 80, 0.24)";
  ctx.fillRect(leftX, slTop, width, slHeight);
  ctx.strokeStyle = d.slBorder || "#ef5350";
  ctx.lineWidth = 1;
  ctx.strokeRect(leftX, slTop, width, slHeight);

  ctx.beginPath();
  ctx.strokeStyle = "#787b86";
  ctx.lineWidth = 1.5;
  ctx.moveTo(leftX, yEntry);
  ctx.lineTo(leftX + width, yEntry);
  ctx.stroke();

  if (m.statusBar) {
    const curXRaw = chart.timeScale().timeToCoordinate(m.statusBar.time);
    const trackX = curXRaw !== null ? Math.min(leftX + width, Math.max(leftX, curXRaw)) : leftX + width;
    const trackPrice = m.status === "TP_HIT" ? d.targetPrice : (m.status === "SL_HIT" ? d.stopPrice : m.refClose);
    const trackY = candleSeries.priceToCoordinate(trackPrice);

    if (trackY !== null) {
      const statusColor = m.isPositive ? "#26a69a" : "#ef5350";

      ctx.beginPath();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = statusColor;
      ctx.lineWidth = 1.6;
      ctx.moveTo(leftX, yEntry);
      ctx.lineTo(trackX, trackY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.fillStyle = m.isPositive ? "rgba(38,166,154,0.28)" : "rgba(239,83,80,0.28)";
      ctx.arc(trackX, trackY, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.fillStyle = statusColor;
      ctx.arc(trackX, trackY, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#131722";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      const badgeText = m.status === "TP_HIT"
        ? `✓ Hedef (+%${Math.abs(m.tpPct).toFixed(2).replace(".", ",")})`
        : m.status === "SL_HIT"
          ? `✕ Stop (-%${Math.abs(m.slPct).toFixed(2).replace(".", ",")})`
          : `${m.isPositive ? "▲ Kârda" : "▼ Terste"} (${m.currentPnlPct >= 0 ? "+" : ""}%${m.currentPnlPct.toFixed(2).replace(".", ",")})`;

      ctx.font = "bold 11px -apple-system, BlinkMacSystemFont, sans-serif";
      const bw = ctx.measureText(badgeText).width + 14;
      const bx = trackX + 8;
      const by = trackY - 10;
      ctx.fillStyle = statusColor;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, 20, 4);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillText(badgeText, bx + 7, by + 14);
    }
  }

  const equity = Number(d.accountEquity || localStorage.getItem("fh_pos_equity") || 100000);
  const riskPct = Number(d.riskPct || localStorage.getItem("fh_pos_riskpct") || 1.0);
  const riskBudget = equity * (riskPct / 100);
  const stopDist = Math.abs(d.p1.price - d.stopPrice);
  const posUnits = stopDist > 0 ? (riskBudget / stopDist) : 0;
  const unitLabel = state.type === "BIST" ? `${Math.max(1, Math.floor(posUnits))} Lot` : `${posUnits.toFixed(2)} Adet`;
  const rrText = `R:R ${m.rr.toFixed(2).replace(".", ",")}  |  ${unitLabel} (Risk: ${formatTrPrice(riskBudget)})  |  TP: +%${Math.abs(m.tpPct).toFixed(2).replace(".", ",")}  |  SL: -%${Math.abs(m.slPct).toFixed(2).replace(".", ",")}`;
  ctx.font = "600 11px -apple-system, BlinkMacSystemFont, sans-serif";
  const textW = ctx.measureText(rrText).width + 18;
  const pillX = leftX + (width / 2) - (textW / 2);
  const pillY = yEntry - 11;

  ctx.fillStyle = "#1e222d";
  ctx.strokeStyle = m.isPositive ? "#26a69a" : "#ef5350";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, textW, 22, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#d1d4dc";
  ctx.fillText(rrText, pillX + 9, pillY + 15);

  if (isSelected) {
    const handles = [
      { x: leftX + width / 2, y: yTarget, color: "#26a69a" },
      { x: leftX + width / 2, y: yStop,   color: "#ef5350" },
      { x: leftX,             y: yEntry,  color: "#ffffff" },
      { x: leftX + width,     y: yEntry,  color: "#ffffff" }
    ];
    handles.forEach(h => {
      ctx.beginPath();
      ctx.fillStyle = "#131722";
      ctx.strokeStyle = h.color;
      ctx.lineWidth = 2;
      ctx.arc(h.x, h.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }

  drawPriceAxisTag(yTarget, d.targetPrice, "#26a69a");
  drawPriceAxisTag(yStop, d.stopPrice, "#ef5350");
  ctx.restore();
}

function hitTestPositionHandles(d, mouseX, mouseY) {
  const x1 = chart.timeScale().timeToCoordinate(d.time1);
  const x2 = chart.timeScale().timeToCoordinate(d.time2) ?? (x1 + 140);
  const leftX = Math.min(x1, x2);
  const rightX = Math.max(x1, x2);
  const midX = (leftX + rightX) / 2;

  const yEntry = candleSeries.priceToCoordinate(d.entryPrice);
  const yTarget = candleSeries.priceToCoordinate(d.targetPrice);
  const yStop = candleSeries.priceToCoordinate(d.stopPrice);

  const dist = (ax, ay) => Math.hypot(mouseX - ax, mouseY - ay);

  if (dist(midX, yTarget) <= 10) return "target";
  if (dist(midX, yStop) <= 10)   return "stop";
  if (dist(rightX, yEntry) <= 10) return "right_entry";
  if (dist(leftX, yEntry) <= 10)  return "left_entry";

  const minY = Math.min(yTarget, yStop, yEntry);
  const maxY = Math.max(yTarget, yStop, yEntry);
  if (mouseX >= leftX && mouseX <= rightX && mouseY >= minY && mouseY <= maxY) {
    return "move_all";
  }
  return null;
}

function updatePositionOnDrag(d, dragMode, newTime, newPrice, deltaPrice, deltaTime) {
  if (dragMode === "target") {
    d.targetPrice = newPrice;
  } else if (dragMode === "stop") {
    d.stopPrice = newPrice;
  } else if (dragMode === "right_entry") {
    d.entryPrice = newPrice;
    if (newTime) d.time2 = newTime;
  } else if (dragMode === "left_entry") {
    d.entryPrice = newPrice;
    if (newTime) d.time1 = newTime;
  } else if (dragMode === "move_all") {
    d.entryPrice += deltaPrice;
    d.targetPrice += deltaPrice;
    d.stopPrice += deltaPrice;
    if (deltaTime) {
      d.time1 += deltaTime;
      d.time2 += deltaTime;
    }
  }
}

document.getElementById("pos-equity-input")?.addEventListener("change", (e) => {
  const v = parseFloat(e.target.value);
  if (!isNaN(v) && v > 0) {
    localStorage.setItem("fh_pos_equity", String(v));
    if (state.selectedDrawIdx >= 0 && state.drawings[state.selectedDrawIdx]) {
      state.drawings[state.selectedDrawIdx].accountEquity = v;
      saveDrawings(); renderDrawings();
    }
  }
});
document.getElementById("pos-riskpct-input")?.addEventListener("change", (e) => {
  const v = parseFloat(e.target.value);
  if (!isNaN(v) && v > 0) {
    localStorage.setItem("fh_pos_riskpct", String(v));
    if (state.selectedDrawIdx >= 0 && state.drawings[state.selectedDrawIdx]) {
      state.drawings[state.selectedDrawIdx].riskPct = v;
      saveDrawings(); renderDrawings();
    }
  }
});

function syncPositionFields(d) {
  if (!d || (d.type !== "long" && d.type !== "short")) return;
  if (d.p1 && d.entryPrice === undefined) d.entryPrice = d.p1.price;
  if (d.p1 && d.time1 === undefined) d.time1 = d.p1.time;
  if (d.p2 && d.time2 === undefined) d.time2 = d.p2.time;
  if (d.tpPrice !== undefined && d.targetPrice === undefined) d.targetPrice = d.tpPrice;
  if (d.slPrice !== undefined && d.stopPrice === undefined) d.stopPrice = d.slPrice;
}