/* ==========================================================================
   CORE_INIT.JS (TAM DOSYA) - Global State, Yardımcılar, Storage ve Grafik Motoru
   ========================================================================== */

const STORAGE_KEYS = {
    WORKSPACE: "tv_pro_workspace_v228",
    WATCHLIST: "tv_pro_watchlist_v228",
    ALARMS: "tv_pro_alarms_v228",
    DRAWINGS: "tv_pro_drawings_v228",
    INDICATORS: "tv_pro_indicators_v228",
    THEME: "tv_pro_theme_v228"
};

let savedTFs = ["1m", "5m", "15m", "1h", "4h", "1d", "1w"];
let savedChartTypes = ["candles", "hollow", "line", "area", "bars"];

let candleColors = {
    upColor: "#089981",
    downColor: "#f23645",
    borderUpColor: "#089981",
    borderDownColor: "#f23645",
    wickUpColor: "#089981",
    wickDownColor: "#f23645"
};

let scaleState = {
    mode: 0, // 0: Normal, 1: Logaritmik, 2: Yüzde
    autoScale: true,
    invertScale: false
};

const state = {
    symbol: "BIST:PLTUR",
    exchange: "BIST",
    timeframe: "1h",
    chartType: "candles",
    candles: [],
    lastPrice: 0,
    prevClose: 0,
    precision: 2,
    minMove: 0.01,
    activeTool: "cursor",
    magnetMode: false,
    drawingsLocked: false,
    drawingsHidden: false,
    snapMode: "weak",
    drawings: [],
    selectedDrawingId: null,
    activeIndicators: [],
    alarms: [],
    watchlist: [
        { symbol: "BIST:PLTUR", name: "Platform Turizm", exchange: "BIST" },
        { symbol: "BIST:KTLEV", name: "Katılımevim", exchange: "BIST" },
        { symbol: "BIST:DOFRB", name: "Dof Robotik", exchange: "BIST" },
        { symbol: "BIST:BETAE", name: "Beta Enerji", exchange: "BIST" },
        { symbol: "BINANCE:BTCUSDT.P", name: "BTC Perpetual", exchange: "BINANCE" }
    ],
    theme: "dark",
    isPanningEnabled: true,
    liveIntervalId: null
};

let chart = null;
let candleSeries = null;
let altMainSeries = null;
let volumeSeries = null;
let volumeMASeries = null;
let drawCanvas = null;
let ctx = null;

// --- Zaman Dönüşüm Yardımcıları ---
function chartTimeToUnixSec(t) {
    if (t === null || t === undefined) return 0;
    if (typeof t === "number") {
        return t > 1e11 ? Math.floor(t / 1000) : Math.floor(t);
    }
    if (typeof t === "object" && t.year && t.month && t.day) {
        return Math.floor(Date.UTC(t.year, t.month - 1, t.day) / 1000);
    }
    if (typeof t === "string") {
        const parsed = Date.parse(t);
        return Number.isFinite(parsed) ? Math.floor(parsed / 1000) : 0;
    }
    return 0;
}

function sortTimeframesAsc(tfList) {
    const weight = (tf) => {
        const m = String(tf).match(/^(\d+)([mhdwM])$/);
        if (!m) return 999999;
        const val = Number(m[1]);
        const unit = m[2];
        if (unit === "m") return val;
        if (unit === "h") return val * 60;
        if (unit === "d") return val * 1440;
        if (unit === "w") return val * 10080;
        if (unit === "M") return val * 43200;
        return 999999;
    };
    return [...tfList].sort((a, b) => weight(a) - weight(b));
}

// --- Fiyat Formatlama ve Ondalık Hassasiyeti ---
function getPriceFormat(symbol, samplePrice = 0) {
    const sym = String(symbol || "").toUpperCase();
    let precision = 2;
    let minMove = 0.01;

    if (sym.includes("BINANCE:") || sym.includes("USDT")) {
        if (samplePrice > 0 && samplePrice < 1) {
            precision = 4;
            minMove = 0.0001;
        } else if (samplePrice >= 1 && samplePrice < 50) {
            precision = 3;
            minMove = 0.001;
        } else {
            precision = 2;
            minMove = 0.01;
        }
    } else if (sym.startsWith("BIST:")) {
        if (samplePrice > 0 && samplePrice < 20) {
            precision = 2;
            minMove = 0.01;
        } else if (samplePrice >= 20 && samplePrice < 50) {
            precision = 2;
            minMove = 0.02;
        } else if (samplePrice >= 50 && samplePrice < 100) {
            precision = 2;
            minMove = 0.05;
        } else if (samplePrice >= 100 && samplePrice < 250) {
            precision = 1;
            minMove = 0.1;
        } else if (samplePrice >= 250) {
            precision = 2;
            minMove = 0.25;
        }
    }

    state.precision = precision;
    state.minMove = minMove;
    return { type: "price", precision, minMove };
}

function formatTrPrice(val, customPrecision = null) {
    if (!Number.isFinite(Number(val))) return "-";
    const prec = customPrecision !== null ? customPrecision : (state.precision || 2);
    return Number(val).toLocaleString("tr-TR", {
        minimumFractionDigits: prec,
        maximumFractionDigits: prec
    });
}

function updateBrowserTabTitle() {
    const cleanSym = String(state.symbol || "").replace(/^(BIST:|BINANCE:)/i, "");
    if (Number.isFinite(state.lastPrice) && state.lastPrice > 0) {
        document.title = `${formatTrPrice(state.lastPrice)} | ${cleanSym} (${state.timeframe})`;
    } else {
        document.title = `${cleanSym} - Pro Terminal`;
    }
}

// --- Çalışma Alanı Kaydetme / Yükleme ---
function saveAllWorkspaceState() {
    try {
        const payload = {
            symbol: state.symbol,
            timeframe: state.timeframe,
            chartType: state.chartType,
            theme: state.theme,
            scaleState,
            candleColors,
            savedTFs
        };
        localStorage.setItem(STORAGE_KEYS.WORKSPACE, JSON.stringify(payload));
        localStorage.setItem(STORAGE_KEYS.WATCHLIST, JSON.stringify(state.watchlist));
        localStorage.setItem(STORAGE_KEYS.ALARMS, JSON.stringify(state.alarms));
        localStorage.setItem(STORAGE_KEYS.DRAWINGS, JSON.stringify(state.drawings));

        const indConfigs = (state.activeIndicators || []).map(ind => ({
            id: ind.id,
            type: ind.type,
            name: ind.name,
            params: ind.params,
            styles: ind.styles,
            visible: ind.visible !== false
        }));
        localStorage.setItem(STORAGE_KEYS.INDICATORS, JSON.stringify(indConfigs));
    } catch (err) {
        console.warn("Workspace kayıt hatası:", err);
    }
}

function loadAllWorkspaceState() {
    try {
        const ws = JSON.parse(localStorage.getItem(STORAGE_KEYS.WORKSPACE) || "null");
        if (ws) {
            if (ws.symbol) state.symbol = ws.symbol;
            if (ws.timeframe) state.timeframe = ws.timeframe;
            if (ws.chartType) state.chartType = ws.chartType;
            if (ws.theme) state.theme = ws.theme;
            if (ws.scaleState) Object.assign(scaleState, ws.scaleState);
            if (ws.candleColors) Object.assign(candleColors, ws.candleColors);
            if (Array.isArray(ws.savedTFs) && ws.savedTFs.length) savedTFs = ws.savedTFs;
        }
        const wl = JSON.parse(localStorage.getItem(STORAGE_KEYS.WATCHLIST) || "null");
        if (Array.isArray(wl) && wl.length) state.watchlist = wl;

        const al = JSON.parse(localStorage.getItem(STORAGE_KEYS.ALARMS) || "null");
        if (Array.isArray(al)) state.alarms = al;

        const dr = JSON.parse(localStorage.getItem(STORAGE_KEYS.DRAWINGS) || "null");
        if (Array.isArray(dr)) state.drawings = dr;
    } catch (err) {
        console.warn("Workspace yükleme hatası:", err);
    }
}

// --- Grafik ve Seri Kontrolleri ---
function clearAltMainSeries() {
    if (altMainSeries && chart) {
        try {
            chart.removeSeries(altMainSeries);
        } catch (e) {}
        altMainSeries = null;
    }
}

function setChartPanEnabled(enabled) {
    state.isPanningEnabled = !!enabled;
    if (!chart) return;
    chart.applyOptions({
        handleScroll: {
            mouseWheel: true,
            pressedMouseMove: enabled,
            horzTouchDrag: enabled,
            vertTouchDrag: enabled
        },
        handleScale: {
            axisPressedMouseMove: true,
            mouseWheel: true,
            pinch: true
        }
    });
}

function applyScaleOptions() {
    if (!chart) return;
    chart.priceScale("right").applyOptions({
        mode: Number(scaleState.mode || 0),
        autoScale: scaleState.autoScale !== false,
        invertScale: !!scaleState.invertScale,
        borderColor: state.theme === "light" ? "#d1d4dc" : "#2a2e39"
    });
}

function fitChartDataAuto() {
    if (!chart) return;
    scaleState.autoScale = true;
    applyScaleOptions();
    chart.timeScale().fitContent();
}

function resizeChart() {
    const container = document.getElementById("chartContainer");
    if (!container || !chart) return;
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (w > 0 && h > 0) {
        chart.resize(w, h);
    }
    if (drawCanvas) {
        const dpr = window.devicePixelRatio || 1;
        drawCanvas.width = Math.floor(w * dpr);
        drawCanvas.height = Math.floor(h * dpr);
        drawCanvas.style.width = w + "px";
        drawCanvas.style.height = h + "px";
        if (ctx) {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        if (typeof renderAllDrawings === "function") {
            renderAllDrawings();
        }
    }
}

function initChartEngine() {
    const container = document.getElementById("chartContainer");
    if (!container || typeof LightweightCharts === "undefined") {
        console.error("chartContainer veya LightweightCharts kütüphanesi bulunamadı.");
        return;
    }

    const isLight = state.theme === "light";

    chart = LightweightCharts.createChart(container, {
        width: container.clientWidth || 800,
        height: container.clientHeight || 500,
        layout: {
            background: { type: "solid", color: isLight ? "#ffffff" : "#131722" },
            textColor: isLight ? "#131722" : "#d1d4dc",
            fontFamily: "-apple-system, BlinkMacSystemFont, 'Trebuchet MS', Roboto, Ubuntu, sans-serif",
            fontSize: 12
        },
        grid: {
            vertLines: { color: isLight ? "#f0f3fa" : "#1e222d" },
            horzLines: { color: isLight ? "#f0f3fa" : "#1e222d" }
        },
        crosshair: {
            mode: LightweightCharts.CrosshairMode.Normal,
            vertLine: { width: 1, color: "#758696", style: LightweightCharts.LineStyle.Dashed },
            horzLine: { width: 1, color: "#758696", style: LightweightCharts.LineStyle.Dashed }
        },
        rightPriceScale: {
            borderColor: isLight ? "#d1d4dc" : "#2a2e39",
            scaleMargins: { top: 0.1, bottom: 0.22 }
        },
        timeScale: {
            borderColor: isLight ? "#d1d4dc" : "#2a2e39",
            timeVisible: true,
            secondsVisible: false,
            rightOffset: 8
        }
    });

    candleSeries = chart.addCandlestickSeries({
        upColor: candleColors.upColor,
        downColor: candleColors.downColor,
        borderUpColor: candleColors.borderUpColor,
        borderDownColor: candleColors.borderDownColor,
        wickUpColor: candleColors.wickUpColor,
        wickDownColor: candleColors.wickDownColor
    });

    volumeSeries = chart.addHistogramSeries({
        color: "#26a69a",
        priceFormat: { type: "volume" },
        priceScaleId: "volume_scale"
    });

    chart.priceScale("volume_scale").applyOptions({
        scaleMargins: { top: 0.82, bottom: 0 }
    });

    volumeMASeries = chart.addLineSeries({
        color: "#ff9800",
        lineWidth: 1,
        priceScaleId: "volume_scale",
        lastValueVisible: false,
        priceLineVisible: false
    });

    drawCanvas = document.getElementById("drawingCanvas");
    if (drawCanvas) {
        ctx = drawCanvas.getContext("2d");
    }

    const btnScrollLatest = document.getElementById("btnScrollLatest");
    chart.timeScale().subscribeVisibleLogicalRangeChange(() => {
        if (typeof renderAllDrawings === "function") {
            renderAllDrawings();
        }
        if (btnScrollLatest) {
            const pos = chart.timeScale().scrollPosition();
            btnScrollLatest.style.display = pos < -3 ? "flex" : "none";
        }
    });

    if (btnScrollLatest) {
        btnScrollLatest.addEventListener("click", () => {
            chart.timeScale().scrollToRealTime();
            btnScrollLatest.style.display = "none";
        });
    }

    applyScaleOptions();
    window.addEventListener("resize", resizeChart);
    resizeChart();
}

// --- Başlangıç (Bootstrap) ---
document.addEventListener("DOMContentLoaded", async () => {
    loadAllWorkspaceState();
    initChartEngine();

    if (typeof initDrawingEvents === "function") initDrawingEvents();
    if (typeof initWatchlistUI === "function") initWatchlistUI();
    if (typeof initAlarmsUI === "function") initAlarmsUI();
    if (typeof initIndicatorsUI === "function") initIndicatorsUI();

    if (typeof loadSymbolData === "function") {
        await loadSymbolData(state.symbol, state.timeframe);
    }
    updateBrowserTabTitle();
});
