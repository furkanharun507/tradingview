// state.js — Ana Uygulama Durumu, LightweightCharts Kurulumu ve Yardımcı Fonksiyonlar

const state = {
  symbol: 'PLTUR',
  market: 'bist',
  tf: '1d',
  candles: [],
  activeTool: 'cursor',
  magnet: false,
  drawColor: '#2962ff',
  drawWidth: 2,
  drawDash: 'solid',
  drawings: [],
  selectedDrawingId: null,
  indicators: [],
  savedScripts: JSON.parse(localStorage.getItem('harun_saved_pine_scripts') || '[]'),
  alarms: JSON.parse(localStorage.getItem('harun_terminal_alarms') || '[]'),
  watchlist: JSON.parse(localStorage.getItem('harun_terminal_watchlist') || 'null') || [
    { symbol: 'PLTUR', market: 'bist' },
    { symbol: 'KTLEV', market: 'bist' },
    { symbol: 'DOFRB', market: 'bist' },
    { symbol: 'BETAE', market: 'bist' },
    { symbol: 'THYAO', market: 'bist' },
    { symbol: 'ASELS', market: 'bist' },
    { symbol: 'BTCUSDT', market: 'kripto' },
    { symbol: 'ETHUSDT', market: 'kripto' },
    { symbol: 'TNSRUSDT', market: 'kripto' },
    { symbol: 'NDX', market: 'abd' },
    { symbol: 'XAUUSD', market: 'emtia' },
    { symbol: 'UKOIL', market: 'emtia' }
  ],
  quoteCache: {},
  scaleMode: 'auto'
};

// Dinamik Ondalık Hassasiyeti (Kripto düşük fiyatlı coinler ve BIST için)
function getPriceFormat(symbol, samplePrice) {
  const p = Number(samplePrice) || 10;
  if (p < 0.01) return { type: 'price', precision: 6, minMove: 0.000001 };
  if (p < 1) return { type: 'price', precision: 4, minMove: 0.0001 };
  if (p < 10) return { type: 'price', precision: 3, minMove: 0.001 };
  return { type: 'price', precision: 2, minMove: 0.01 };
}

function formatTrPrice(val, symbol) {
  if (val === null || val === undefined || isNaN(val)) return '-';
  const num = Number(val);
  const abs = Math.abs(num);
  let dec = 2;
  if (abs > 0 && abs < 0.01) dec = 6;
  else if (abs < 1) dec = 4;
  else if (abs < 10) dec = 3;
  return num.toLocaleString('tr-TR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
}

function showToast(msg, borderColor = '#2962ff') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.style.borderLeftColor = borderColor;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 250);
  }, 3200);
}

// LightweightCharts Ana Grafik Oluşturma
const chartContainer = document.getElementById('tvChart');
const chart = LightweightCharts.createChart(chartContainer, {
  layout: {
    background: { type: 'solid', color: '#131722' },
    textColor: '#d1d4dc',
    fontSize: 12
  },
  grid: {
    vertLines: { color: 'rgba(42, 46, 57, 0.5)' },
    horzLines: { color: 'rgba(42, 46, 57, 0.5)' }
  },
  crosshair: {
    mode: LightweightCharts.CrosshairMode.Normal,
    vertLine: { color: '#787b86', width: 1, style: 2, labelBackgroundColor: '#2962ff' },
    horzLine: { color: '#787b86', width: 1, style: 2, labelBackgroundColor: '#2962ff' }
  },
  rightPriceScale: {
    borderColor: '#2a2e39',
    autoScale: true,
    scaleMargins: { top: 0.1, bottom: 0.2 }
  },
  timeScale: {
    borderColor: '#2a2e39',
    timeVisible: true,
    secondsVisible: false,
    rightOffset: 8
  },
  handleScroll: { mouseWheel: true, pressedMouseMove: true, horzTouchDrag: true, vertTouchDrag: true },
  handleScale: { axisPressedMouseMove: true, mouseWheel: true, pinch: true }
});

// Ana Mum Serisi
const candleSeries = chart.addCandlestickSeries({
  upColor: '#089981',
  downColor: '#f23645',
  borderUpColor: '#089981',
  borderDownColor: '#f23645',
  wickUpColor: '#089981',
  wickDownColor: '#f23645'
});

// Hacim Serisi (Alt Bölge)
const volumeSeries = chart.addHistogramSeries({
  priceFormat: { type: 'volume' },
  priceScaleId: 'volume_scale'
});

chart.priceScale('volume_scale').applyOptions({
  scaleMargins: { top: 0.82, bottom: 0 }
});

// Canvas & Grafik Boyutlandırma
function resizeChart() {
  const area = document.getElementById('chartArea');
  const canvas = document.getElementById('overlayCanvas');
  if (!area || !canvas) return;
  const w = area.clientWidth;
  const h = area.clientHeight;
  chart.applyOptions({ width: w, height: h });
  const dpr = window.devicePixelRatio || 1;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
  const ctx = canvas.getContext('2d');
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (typeof renderDrawings === 'function') renderDrawings();
}

window.addEventListener('resize', resizeChart);

// Ölçek Butonları (Oto / Log / % / Sığdır)
function bindScaleControls() {
  const btnAuto = document.getElementById('btnScaleAuto');
  const btnLog = document.getElementById('btnScaleLog');
  const btnPct = document.getElementById('btnScalePct');
  const btnReset = document.getElementById('btnResetView');

  const setActivePill = (btn) => {
    [btnAuto, btnLog, btnPct].forEach(b => b && b.classList.remove('active'));
    if (btn) btn.classList.add('active');
  };

  if (btnAuto) {
    btnAuto.onclick = () => {
      state.scaleMode = 'auto';
      chart.priceScale('right').applyOptions({ mode: LightweightCharts.PriceScaleMode.Normal, autoScale: true });
      setActivePill(btnAuto);
    };
  }
  if (btnLog) {
    btnLog.onclick = () => {
      state.scaleMode = 'log';
      chart.priceScale('right').applyOptions({ mode: LightweightCharts.PriceScaleMode.Logarithmic });
      setActivePill(btnLog);
    };
  }
  if (btnPct) {
    btnPct.onclick = () => {
      state.scaleMode = 'pct';
      chart.priceScale('right').applyOptions({ mode: LightweightCharts.PriceScaleMode.Percentage });
      setActivePill(btnPct);
    };
  }
  if (btnReset) {
    btnReset.onclick = () => {
      chart.priceScale('right').applyOptions({ autoScale: true });
      chart.timeScale().fitContent();
    };
  }

  // Geriye gidilince sağ altta "En Son Muma Git" butonunu göster
  const btnLatest = document.getElementById('btnScrollLatest');
  chart.timeScale().subscribeVisibleLogicalRangeChange((range) => {
    if (!range || !state.candles.length || !btnLatest) return;
    const distance = state.candles.length - 1 - range.to;
    btnLatest.style.display = distance > 5 ? 'flex' : 'none';
  });

  if (btnLatest) {
    btnLatest.onclick = () => chart.timeScale().scrollToRealTime();
  }
}

// Crosshair Üzerinde OHLC Bilgisini Canlı Güncelle
chart.subscribeCrosshairMove((param) => {
  const ohlcEl = document.getElementById('legOhlc');
  if (!ohlcEl || !state.candles.length) return;
  let bar = null;
  if (param && param.time) {
    bar = param.seriesData.get(candleSeries);
  }
  if (!bar) {
    bar = state.candles[state.candles.length - 1];
  }
  if (bar) {
    ohlcEl.textContent = `A: ${formatTrPrice(bar.open)}  Y: ${formatTrPrice(bar.high)}  D: ${formatTrPrice(bar.low)}  K: ${formatTrPrice(bar.close)}`;
  }
});

// Sekme Başlığını 7 Saniye Sonra Canlı Fiyat ve Değişime Çevir
let titleRotationStarted = false;
function startDynamicTabTitle() {
  if (titleRotationStarted) return;
  titleRotationStarted = true;
  setTimeout(() => {
    setInterval(() => {
      if (!state.candles.length) return;
      const last = state.candles[state.candles.length - 1];
      const prev = state.candles.length > 1 ? state.candles[state.candles.length - 2] : last;
      const chg = prev.close ? ((last.close - prev.close) / prev.close) * 100 : 0;
      const sign = chg >= 0 ? '+' : '';
      document.title = `${state.symbol} ${formatTrPrice(last.close)} (${sign}${chg.toFixed(2)}%)`;
    }, 3000);
  }, 7000);
}

document.addEventListener('DOMContentLoaded', () => {
  bindScaleControls();
  resizeChart();
  startDynamicTabTitle();
});
