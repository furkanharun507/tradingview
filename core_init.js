/* ==========================================================================
   CORE_INIT.JS (BÖLÜM 2) - Grafik Motoru, Ölçekleme ve Panel Bağlayıcıları
   ========================================================================== */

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

    // Ana Mum Serisi
    candleSeries = chart.addCandlestickSeries({
        upColor: candleColors.upColor,
        downColor: candleColors.downColor,
        borderUpColor: candleColors.borderUpColor,
        borderDownColor: candleColors.borderDownColor,
        wickUpColor: candleColors.wickUpColor,
        wickDownColor: candleColors.wickDownColor
    });

    // Hacim Serisi
    volumeSeries = chart.addHistogramSeries({
        color: "#26a69a",
        priceFormat: { type: "volume" },
        priceScaleId: "volume_scale"
    });

    chart.priceScale("volume_scale").applyOptions({
        scaleMargins: { top: 0.82, bottom: 0 }
    });

    // Hacim Hareketli Ortalama Serisi
    volumeMASeries = chart.addLineSeries({
        color: "#ff9800",
        lineWidth: 1,
        priceScaleId: "volume_scale",
        lastValueVisible: false,
        priceLineVisible: false
    });

    // Çizim Canvas Katmanı
    drawCanvas = document.getElementById("drawingCanvas");
    if (drawCanvas) {
        ctx = drawCanvas.getContext("2d");
    }

    // Geriye gidince sağ altta "Son Muma Git" butonunu göster/gizle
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