// =========================================================================
// 1. STATE, GRAFİK KURULUMU, SEKME BAŞLIĞI (7 SN) & ÇALIŞMA ALANI KAYDI
// =========================================================================
const brandLink = document.getElementById("brand-link");
if (brandLink) brandLink.href = window.location.origin;

let titleSplashDone = false;
setTimeout(() => {
  titleSplashDone = true;
  updateBrowserTabTitle();
}, 7000);

function isBistSymbol(symbol, explicitType = null) {
  if (explicitType) return String(explicitType).toUpperCase() === "BIST";
  const sym = String(symbol || "").toUpperCase().trim();
  if (!sym) return false;
  if (typeof state !== "undefined" && sym === (state.symbol || "").toUpperCase() && state.type) {
    return state.type === "BIST";
  }
  if (typeof state !== "undefined" && state.watchlists && state.watchlists.lists) {
    for (const arr of Object.values(state.watchlists.lists)) {
      const found = arr.find(x => String(x.symbol || "").toUpperCase() === sym);
      if (found && found.type) return String(found.type).toUpperCase() === "BIST";
    }
  }
  return !/(USDT|USDC|BUSD|BTC|ETH|\.P$|USD|EUR|XAU|XAG|NDX|SPX|DJI|OIL|DXY)/i.test(sym);
}

function getPriceFormat(symbol, lastPrice, explicitType = null) {
  const sym = String(symbol || (typeof state !== "undefined" ? state.symbol : "") || "").toUpperCase().trim();
  const manualSettings = JSON.parse(localStorage.getItem("symbolPrecisions") || "{}");

  // 1. Önce kullanıcının manuel seçimi var mı kontrol et
  if (sym && manualSettings[sym] !== undefined && manualSettings[sym] !== null) {
    const p = Math.max(0, Math.min(8, Number(manualSettings[sym])));
    return { type: "price", precision: p, minMove: Number(Math.pow(10, -p).toFixed(p)) };
  }

  const price = Math.abs(Number(lastPrice));

  // 2. BIST sembolleri için sabit 2 basamak (veya fiyata göre otomatik aralık)
  if (isBistSymbol(sym, explicitType) || !price || isNaN(price) || price >= 1) {
    return { type: "price", precision: 2, minMove: 0.01 };
  }
  if (price >= 0.01) {
    return { type: "price", precision: 4, minMove: 0.0001 };
  }
  return { type: "price", precision: 6, minMove: 0.000001 };
}

function getDynamicPrecision(samplePrice, symbol = (typeof state !== "undefined" ? state.symbol : ""), explicitType = null) {
  return getPriceFormat(symbol, samplePrice, explicitType);
}

function formatTrPrice(v, symbol = (typeof state !== "undefined" ? state.symbol : ""), explicitType = null) {
  if (v === null || v === undefined || isNaN(Number(v))) return "-";
  const num = Number(v);
  const pf = getPriceFormat(symbol, num, explicitType);
  return num.toLocaleString("tr-TR", {
    minimumFractionDigits: pf.precision,
    maximumFractionDigits: pf.precision
  });
}

function setSymbolPrecision(symbol, precisionValue) {
  const sym = String(symbol || state.symbol || "").toUpperCase().trim();
  if (!sym) return;
  const manualSettings = JSON.parse(localStorage.getItem("symbolPrecisions") || "{}");
  if (precisionValue === null || precisionValue === "auto") {
    delete manualSettings[sym];
  } else {
    manualSettings[sym] = Math.max(0, Math.min(8, Number(precisionValue)));
  }
  localStorage.setItem("symbolPrecisions", JSON.stringify(manualSettings));

  const lastP = state.candles?.length ? state.candles[state.candles.length - 1].close : 1;
  const pf = getPriceFormat(sym, lastP, state.type);
  candleSeries.applyOptions({ priceFormat: pf });

  if (typeof rebuildAllIndicators === "function") rebuildAllIndicators();
  if (typeof renderWatchlistItems === "function") renderWatchlistItems();
  if (typeof renderDrawings === "function") renderDrawings();
  if (typeof updateBrowserTabTitle === "function") updateBrowserTabTitle();
  if (state.candles?.length) {
    const lastC = state.candles[state.candles.length - 1];
    const lastV = state.volumes[state.volumes.length - 1]?.value;
    if (typeof updateOhlcLegend === "function") updateOhlcLegend(lastC, lastV, null, false);
  }
}

function updateBrowserTabTitle() {
  if (!titleSplashDone) {
    document.title = "furkanharun | Trading Terminal v2.21";
    return;
  }
  const sym = state.symbol || "BTCUSDT.P";
  let price = null;
  if (state.candles && state.candles.length > 0) {
    price = state.candles[state.candles.length - 1].close;
  } else if (state.watchlists && state.watchlists.lists) {
    Object.values(state.watchlists.lists).forEach(arr => {
      const found = arr.find(x => x.symbol.toUpperCase() === sym.toUpperCase());
      if (found && found.last !== undefined && found.last !== "-") price = Number(found.last);
    });
  }
  if (price === null || isNaN(price)) {
    document.title = `${sym} | furkanharun`;
    return;
  }
  const cachedMeta = state.dailyVolCache[sym.toUpperCase()];
  const baseRef = (cachedMeta && cachedMeta.prevClose) ? cachedMeta.prevClose : (state.prevClose || state.refOpen);
  let chg = 0;
  if (baseRef) {
    chg = ((price - baseRef) / baseRef) * 100;
  } else if (state.watchlists && state.watchlists.lists) {
    Object.values(state.watchlists.lists).forEach(arr => {
      const found = arr.find(x => x.symbol.toUpperCase() === sym.toUpperCase());
      if (found && found.change !== undefined) chg = Number(found.change);
    });
  }
  const arrow = chg >= 0 ? "▲" : "▼";
  const sign = chg >= 0 ? "+" : "";
  document.title = `${sym} ${formatTrPrice(price)} ${arrow} ${sign}${chg.toFixed(2).replace(".", ",")}% | furkanharun`;
}

function updateTrClock() {
  const now = new Date();
  const trStr = now.toLocaleTimeString("tr-TR", { timeZone: "Europe/Istanbul", hour12: false });
  const el = document.getElementById("live-tr-clock");
  if (el) el.textContent = `${trStr} (UTC+3)`;
}
setInterval(updateTrClock, 1000);
updateTrClock();

const defaultTFs = [
  { tf: "1m", label: "1d", starred: true },
  { tf: "5m", label: "5d", starred: true },
  { tf: "15m", label: "15d", starred: true },
  { tf: "1h", label: "1S", starred: true },
  { tf: "2h", label: "2S", starred: false },
  { tf: "4h", label: "4S", starred: true },
  { tf: "8h", label: "8S", starred: false },
  { tf: "1d", label: "1G", starred: true },
  { tf: "3d", label: "3G", starred: false },
  { tf: "1w", label: "1H", starred: true },
  { tf: "1M", label: "1A", starred: true },
  { tf: "1y", label: "1Y", starred: false }
];

function tfToSeconds(tf) {
  const raw = String(tf || "").trim();
  const mx = raw.match(/^(\d+)[xX](\d+)([mhdwMyY])$/);
  if (mx) {
    return parseInt(mx[1], 10) * tfToSeconds(`${mx[2]}${mx[3]}`);
  }
  const m = raw.match(/^(\d+)([mhdwMyY])$/);
  if (!m) return 999999999;
  const val = parseInt(m[1], 10);
  const mult = { m: 60, h: 3600, d: 86400, w: 604800, M: 2592000, y: 31536000, Y: 31536000 }[m[2]] || 60;
  return val * mult;
}

function sortTimeframesAsc(list) {
  return [...list].sort((a, b) => tfToSeconds(a.tf) - tfToSeconds(b.tf));
}

let savedTFs = sortTimeframesAsc(JSON.parse(localStorage.getItem("fh_timeframes")) || defaultTFs);

const defaultChartTypes = [
  { id: "candles", label: "Mumlar", starred: true },
  { id: "hollow_candles", label: "İçi Boş Mumlar", starred: false },
  { id: "ohlc_bars", label: "Çubuklar (OHLC)", starred: false },
  { id: "line", label: "Çizgi", starred: false },
  { id: "area", label: "Alan", starred: false },
  { id: "baseline", label: "Temel Çizgi (Baseline)", starred: false },
  { id: "heikin_ashi", label: "Heikin Ashi", starred: true },
  { id: "high_low", label: "Yüksek-Düşük", starred: false },
  { id: "renko", label: "Renko", starred: false },
  { id: "line_break", label: "Çizgi kesme", starred: false },
  { id: "kagi", label: "Kagi", starred: false },
  { id: "pnf", label: "Nokta & şekil", starred: false },
  { id: "range", label: "Aralık", starred: false }
];

let savedChartTypes = (() => {
  try {
    const raw = JSON.parse(localStorage.getItem("fh_chart_types"));
    if (Array.isArray(raw) && raw.length) {
      return defaultChartTypes.map(def => {
        const found = raw.find(x => x.id === def.id);
        return found ? { ...def, starred: !!found.starred } : def;
      });
    }
  } catch (_) {}
  return defaultChartTypes;
})();

let savedChartTypeParams = JSON.parse(localStorage.getItem("fh_chart_type_params")) || {
  atrLen: 14,
  lineBreakCount: 3,
  kagiReversalPct: 1.0,
  pnfReversalBoxes: 3
};
let candleColors = JSON.parse(localStorage.getItem("fh_candle_colors")) || {
  upColor: "#26a69a", downColor: "#ef5350", wickUpColor: "#26a69a", wickDownColor: "#ef5350"
};

let state = {
  symbol: "BTCUSDT.P",
  type: "CRYPTO",
  interval: "15m",
  chartType: localStorage.getItem("fh_active_chart_type") || "candles",
  chartTypeParams: savedChartTypeParams,
  cryptoMode: "TR03",
  candlesVisible: true,
  volVisible: true,
  volMaVisible: true,
  volMaLength: 20,
  volMaColor: "#ff9800",
  refOpen: null,
  prevClose: null,
  activeDailyVol: null,
  activeAvgDailyVol30: null,
  dailyVolCache: {},
  fullCandles: [],
  fullVolumes: [],
  candles: [],
  volumes: [],
  loadedSymbol: null,
  isLoadingChart: false,
  loadSeqId: 0,
  activeFetchController: null,
  watchlists: null,
  filterStar: false,
  filterFlag: null,
  filterCategory: "ALL",
  addToListMode: false,
  activeTool: "cursor",
  magnetMode: false,
  stayInDrawingMode: false,
  allDrawingsLocked: false,
  drawingsHidden: false,
  rulerEphemeralActive: false,
  drawings: [],
  undoStack: [],
  redoStack: [],
  selectedDrawIdx: -1,
  dragTarget: null,
  dragStartPt: null,
  dragStartPx: null,
  tempDrawing: null,
  drawingStep: 0,
  replayActive: false,
  replaySelecting: false,
  replayIndex: 0,
  replayPlaying: false,
  replayTimer: null,
  hoverX: null,
  hoverY: null,
  indicators: [],
  compareSeries: null,
  compareSymbol: null,
  compareType: "CRYPTO",
  compareColor: localStorage.getItem("fh_compare_color") || "#fbc02d",
  compareVisible: true
};

function parseChartTimeToDate(t) {
  if (typeof t === "string") {
    const parts = t.split("-").map(Number);
    if (parts.length === 3) return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 12, 0, 0));
  }
  if (t && typeof t === "object" && "year" in t) {
    return new Date(Date.UTC(t.year, t.month - 1, t.day, 12, 0, 0));
  }
  const num = Number(t);
  return Number.isFinite(num) ? new Date(num * 1000) : new Date();
}

function chartTimeToUnixSec(t) {
  if (typeof t === "number") return t;
  if (typeof t === "string") {
    const parts = t.split("-").map(Number);
    if (parts.length === 3) return Math.floor(Date.UTC(parts[0], parts[1] - 1, parts[2], 0, 0, 0) / 1000);
  }
  if (t && typeof t === "object" && "year" in t) {
    return Math.floor(Date.UTC(t.year, t.month - 1, t.day, 0, 0, 0) / 1000);
  }
  return 0;
}

const formatIstanbulCrosshairTime = (timeVal) => {
  const isBusinessStr = typeof timeVal === "string" || (timeVal && typeof timeVal === "object" && "year" in timeVal);
  const d = parseChartTimeToDate(timeVal);
  const isDaily = isBusinessStr || tfToSeconds(state.interval) >= 86400;
  if (isDaily) {
    return d.toLocaleDateString("tr-TR", { timeZone: isBusinessStr ? "UTC" : "Europe/Istanbul", day: "2-digit", month: "short", year: "2-digit" });
  }
  return d.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "2-digit", month: "short", year: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false });
};

const chartContainer = document.getElementById("chart-container");
const chart = LightweightCharts.createChart(chartContainer, {
  layout: {
    background: { type: "solid", color: "#131722" },
    textColor: "#d1d4dc",
    attributionLogo: false
  },
  grid: { vertLines: { color: "#1e222d" }, horzLines: { color: "#1e222d" } },
  crosshair: { mode: LightweightCharts.CrosshairMode.Normal },
  localization: { locale: "tr-TR", timeFormatter: formatIstanbulCrosshairTime },
  rightPriceScale: { borderColor: "#2a2e39", scaleMargins: { top: 0.12, bottom: 0.22 } },
  timeScale: {
    borderColor: "#2a2e39",
    timeVisible: true,
    secondsVisible: false,
    tickMarkFormatter: (time, tickMarkType) => {
      const isBusinessStr = typeof time === "string" || (time && typeof time === "object" && "year" in time);
      const d = parseChartTimeToDate(time);
      const isDaily = isBusinessStr || tfToSeconds(state.interval) >= 86400;
      if (isDaily || tickMarkType <= 2) {
        return d.toLocaleDateString("tr-TR", { timeZone: isBusinessStr ? "UTC" : "Europe/Istanbul", day: "2-digit", month: "short" });
      }
      return d.toLocaleTimeString("tr-TR", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit", hour12: false });
    }
  },
  handleScroll: { mouseWheel: true, pressedMouseMove: true, horzTouchDrag: true, vertTouchDrag: true },
  handleScale: { axisPressedMouseMove: true, mouseWheel: true, pinch: true },
});

// Sol Alt TradingView Logosunu Kaldır & Sadece "furkanharun" IP Yolu Bağlantısı Ekle
(function initChartCornerBranding() {
  const wrapper = chartContainer.parentElement || chartContainer;
  let link = document.getElementById("fh-chart-corner-brand");
  if (!link) {
    link = document.createElement("a");
    link.id = "fh-chart-corner-brand";
    link.className = "fh-chart-corner-brand";
    link.textContent = "furkanharun";
    link.title = "Ana Sayfa / Sunucu Bağlantısı";
    wrapper.appendChild(link);
  }
  link.href = window.location.origin + "/";
})();

function setChartPanEnabled(enabled) {
  chart.applyOptions({
    handleScroll: { mouseWheel: true, pressedMouseMove: enabled, horzTouchDrag: enabled, vertTouchDrag: enabled }
  });
}

const candleSeries = chart.addCandlestickSeries({
  upColor: candleColors.upColor,
  downColor: candleColors.downColor,
  borderVisible: false,
  wickUpColor: candleColors.wickUpColor,
  wickDownColor: candleColors.wickDownColor,
});

let openRefLine = null;

const volumeSeries = chart.addHistogramSeries({
  priceFormat: { type: "volume" },
  priceScaleId: "volume_scale",
});
chart.priceScale("volume_scale").applyOptions({ scaleMargins: { top: 0.80, bottom: 0 } });

const volumeMASeries = chart.addLineSeries({
  color: state.volMaColor,
  lineWidth: 2,
  priceFormat: { type: "volume" },
  priceScaleId: "volume_scale",
  lastValueVisible: false,
  priceLineVisible: false,
  crosshairMarkerVisible: true,
});

const drawCanvas = document.getElementById("drawing-canvas");
const ctx = drawCanvas.getContext("2d");

// Son Muma Git Butonu
(function initJumpToLatestButton() {
  const wrapper = chartContainer.parentElement || chartContainer;
  let btn = document.getElementById("jump-to-latest-btn");
  if (!btn) {
    btn = document.createElement("button");
    btn.id = "jump-to-latest-btn";
    btn.className = "jump-to-latest-btn";
    btn.title = "En Son Muma Git";
    btn.innerHTML = "»";
    wrapper.appendChild(btn);
  }
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    chart.timeScale().scrollToRealTime();
    btn.classList.remove("visible");
  });
})();

let altMainSeries = null;

function clearAltMainSeries() {
  if (altMainSeries) {
    try { chart.removeSeries(altMainSeries); } catch (_) {}
    altMainSeries = null;
  }
}

function updateJumpToLatestVisibility() {
  const btn = document.getElementById("jump-to-latest-btn");
  if (!btn) return;
  const priceScaleW = chart.priceScale("right").width() || 65;
  btn.style.right = `${Math.round(priceScaleW + 14)}px`;
  const scrollPos = chart.timeScale().scrollPosition();
  if (scrollPos < -1.5) btn.classList.add("visible");
  else btn.classList.remove("visible");
}

let scaleState = {
  autoScale: true,
  lockRatio: false,
  priceOnly: true,
  invertScale: false,
  mode: 0
};

function applyScaleOptions() {
  chart.priceScale("right").applyOptions({
    autoScale: scaleState.autoScale,
    invertScale: scaleState.invertScale,
    mode: scaleState.mode
  });
  document.getElementById("btn-scale-auto")?.classList.toggle("active", scaleState.autoScale);
  document.getElementById("btn-scale-log")?.classList.toggle("active", scaleState.mode === 1);
  document.getElementById("btn-scale-pct")?.classList.toggle("active", scaleState.mode === 2);
  const chkAuto = document.getElementById("chk-auto");
  if (chkAuto) chkAuto.textContent = scaleState.autoScale ? "✓" : "";
  const chkInv = document.getElementById("chk-invert");
  if (chkInv) chkInv.textContent = scaleState.invertScale ? "✓" : "";
  [0, 1, 2, 3].forEach(m => {
    const el = document.getElementById(`chk-mode-${m}`);
    if (el) el.textContent = scaleState.mode === m ? "✓" : "";
  });
}

function fitChartDataAuto() {
  scaleState.autoScale = true;
  applyScaleOptions();
  chart.timeScale().fitContent();
}

function resizeChart() {
  const w = chartContainer.clientWidth;
  const h = chartContainer.clientHeight;
  chart.applyOptions({ width: w, height: h });
  drawCanvas.width = w;
  drawCanvas.height = h;
  if (typeof renderDrawings === "function") renderDrawings();
}
new ResizeObserver(resizeChart).observe(chartContainer);

chart.timeScale().subscribeVisibleLogicalRangeChange(() => {
  updateJumpToLatestVisibility();
  if (typeof updateFloatingBar === "function") updateFloatingBar();
  if (typeof renderDrawings === "function") renderDrawings();
});
chart.timeScale().subscribeVisibleTimeRangeChange(() => {
  updateJumpToLatestVisibility();
  if (typeof updateFloatingBar === "function") updateFloatingBar();
  if (typeof renderDrawings === "function") renderDrawings();
});
chartContainer.addEventListener("wheel", () => requestAnimationFrame(() => {
  updateJumpToLatestVisibility();
  if (typeof updateFloatingBar === "function") updateFloatingBar();
  if (typeof renderDrawings === "function") renderDrawings();
}));

function saveAllWorkspaceState(showBadge = true) {
  if (typeof saveDrawings === "function") saveDrawings();
  const indMeta = state.indicators.map(ind => ({
    code: ind.code,
    name: ind.name,
    isHarunV2: !!ind.isHarunV2,
    inputs: ind.inputs,
    plotConfigs: ind.plotConfigs,
    visible: ind.visible
  }));
  localStorage.setItem("fh_saved_indicators", JSON.stringify(indMeta));
  localStorage.setItem("fh_workspace_prefs", JSON.stringify({
    symbol: state.symbol,
    type: state.type,
    interval: state.interval,
    cryptoMode: state.cryptoMode,
    volVisible: state.volVisible,
    volMaVisible: state.volMaVisible,
    volMaLength: state.volMaLength,
    volMaColor: state.volMaColor
  }));
  if (state.watchlists && typeof persistWatchlists === "function") {
    localStorage.setItem("fh_watchlists_backup", JSON.stringify(state.watchlists));
    persistWatchlists();
  }
  if (showBadge) {
    const badge = document.getElementById("save-status-badge");
    if (badge) {
      badge.style.display = "inline-block";
      setTimeout(() => { badge.style.display = "none"; }, 2200);
    }
  }
}
document.getElementById("save-workspace-btn")?.addEventListener("click", () => {
  saveAllWorkspaceState(true);
  if (typeof syncWorkspaceToCloud === "function") syncWorkspaceToCloud();
});
// Sağ Fiyat Ölçeği Üzerinde Sağ Tık ile Ondalık Basamak Seçimi
(function initPriceScalePrecisionMenu() {
  if (!chartContainer) return;
  chartContainer.addEventListener("contextmenu", (e) => {
    const rect = chartContainer.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const priceScaleW = chart.priceScale("right").width() || 65;
    if (clickX < rect.width - priceScaleW) return;

    e.preventDefault();
    let menu = document.getElementById("fh-precision-menu");
    if (!menu) {
      menu = document.createElement("div");
      menu.id = "fh-precision-menu";
      menu.style.cssText = "position:fixed; z-index:9999; background:#1e222d; border:1px solid #2a2e39; border-radius:6px; padding:4px; min-width:175px; box-shadow:0 8px 24px rgba(0,0,0,0.45); font-size:12px; color:#d1d4dc;";
      document.body.appendChild(menu);
      document.addEventListener("click", () => { menu.style.display = "none"; });
    }

    const sym = (state.symbol || "").toUpperCase();
    const manual = JSON.parse(localStorage.getItem("symbolPrecisions") || "{}");
    const cur = manual[sym] !== undefined ? Number(manual[sym]) : "auto";
    const opts = [
      { val: "auto", label: "Otomatik Hassasiyet" },
      { val: 0, label: "0 Basamak (1)" },
      { val: 2, label: "2 Basamak (0,01)" },
      { val: 3, label: "3 Basamak (0,001)" },
      { val: 4, label: "4 Basamak (0,0001)" },
      { val: 5, label: "5 Basamak (0,00001)" },
      { val: 6, label: "6 Basamak (0,000001)" },
      { val: 8, label: "8 Basamak (0,00000001)" }
    ];

    menu.innerHTML = `
      <div id="fh-ctx-invert-scale" style="padding:6px 8px; border-radius:4px; cursor:pointer; display:flex; justify-content:space-between; align-items:center; font-weight:600; color:#fff; background:${scaleState.invertScale ? "rgba(41,98,255,0.22)" : "transparent"};">
        <span>⇅ Fiyat ölçeğini ters çevir</span>
        <strong style="color:#2962ff;">${scaleState.invertScale ? "✓" : ""}</strong>
      </div>
      <div id="fh-ctx-auto-scale" style="padding:6px 8px; border-radius:4px; cursor:pointer; display:flex; justify-content:space-between; align-items:center; color:#d1d4dc;">
        <span>Otomatik ölçek</span>
        <strong style="color:#2962ff;">${scaleState.autoScale ? "✓" : ""}</strong>
      </div>
      <div style="height:1px; background:#2a2e39; margin:4px 0;"></div>
      <div style="padding:4px 8px; font-size:11px; color:#787b86; margin-bottom:2px;">${sym} Ondalık Gösterim</div>` +
      opts.map(o => `
        <div data-prec="${o.val}" style="padding:5px 8px; border-radius:4px; cursor:pointer; display:flex; justify-content:space-between; background:${cur === o.val ? "rgba(41,98,255,0.22)" : "transparent"};">
          <span>${o.label}</span>
          <strong style="color:#2962ff;">${cur === o.val ? "✓" : ""}</strong>
        </div>
      `).join("");

    menu.querySelector("#fh-ctx-invert-scale")?.addEventListener("click", () => {
      scaleState.invertScale = !scaleState.invertScale;
      applyScaleOptions();
      menu.style.display = "none";
    });
    menu.querySelector("#fh-ctx-auto-scale")?.addEventListener("click", () => {
      scaleState.autoScale = !scaleState.autoScale;
      applyScaleOptions();
      menu.style.display = "none";
    });

    menu.querySelectorAll("[data-prec]").forEach(el => {
      el.addEventListener("click", () => {
        const raw = el.getAttribute("data-prec");
        setSymbolPrecision(sym, raw === "auto" ? null : Number(raw));
        menu.style.display = "none";
      });
    });

    menu.style.left = `${Math.min(window.innerWidth - 190, e.clientX)}px`;
    menu.style.top = `${Math.min(window.innerHeight - 260, e.clientY)}px`;
    menu.style.display = "block";
  });
})();