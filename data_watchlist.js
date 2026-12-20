// =========================================================================
// 0. STATİK PİYASA VERİ MOTORU (BINANCE DOĞRUDAN + BIST/EMTİA YEDEKLİ PROXY)
// =========================================================================
const DEFAULT_STATIC_WATCHLISTS = {
  active_list: "Ana İzleme Listem",
  lists: {
    "Ana İzleme Listem": [
      { symbol: "BTCUSDT.P", type: "CRYPTO", flag: "orange", starred: true },
      { symbol: "ETHUSDT.P", type: "CRYPTO", flag: "blue", starred: true },
      { symbol: "SOLUSDT.P", type: "CRYPTO", flag: "none", starred: false },
      { symbol: "LSKUSDT", type: "CRYPTO", flag: "orange", starred: true },
      { symbol: "PLTUR", type: "BIST", flag: "green", starred: true },
      { symbol: "KTLEV", type: "BIST", flag: "green", starred: true },
      { symbol: "DOFRB", type: "BIST", flag: "none", starred: false },
      { symbol: "BETAE", type: "BIST", flag: "none", starred: false },
      { symbol: "THYAO", type: "BIST", flag: "blue", starred: false },
      { symbol: "XU100", type: "BIST", flag: "red", starred: true },
      { symbol: "XAUUSD", type: "COMMODITY", flag: "orange", starred: true },
      { symbol: "USDTRY", type: "COMMODITY", flag: "none", starred: false }
    ]
  }
};

const STATIC_SYMBOL_CATALOG = [
  { symbol: "BTCUSDT.P", description: "Bitcoin Vadeli (Binance Futures)", exchange: "BINANCE FUTURES", type: "CRYPTO" },
  { symbol: "ETHUSDT.P", description: "Ethereum Vadeli (Binance Futures)", exchange: "BINANCE FUTURES", type: "CRYPTO" },
  { symbol: "SOLUSDT.P", description: "Solana Vadeli (Binance Futures)", exchange: "BINANCE FUTURES", type: "CRYPTO" },
  { symbol: "AVAXUSDT.P", description: "Avalanche Vadeli (Binance Futures)", exchange: "BINANCE FUTURES", type: "CRYPTO" },
  { symbol: "XRPUSDT.P", description: "Ripple Vadeli (Binance Futures)", exchange: "BINANCE FUTURES", type: "CRYPTO" },
  { symbol: "DOGEUSDT.P", description: "Dogecoin Vadeli (Binance Futures)", exchange: "BINANCE FUTURES", type: "CRYPTO" },
  { symbol: "LSKUSDT", description: "Lisk Spot (Binance)", exchange: "BINANCE SPOT", type: "CRYPTO" },
  { symbol: "BTCUSDT", description: "Bitcoin Spot (Binance)", exchange: "BINANCE SPOT", type: "CRYPTO" },
  { symbol: "ETHUSDT", description: "Ethereum Spot (Binance)", exchange: "BINANCE SPOT", type: "CRYPTO" },
  { symbol: "PLTUR", description: "Platform Turizm Taşımacılık", exchange: "BIST", type: "BIST" },
  { symbol: "KTLEV", description: "Katılımevim Tasarruf Finansman", exchange: "BIST", type: "BIST" },
  { symbol: "DOFRB", description: "Dof Robotik Sanayi", exchange: "BIST", type: "BIST" },
  { symbol: "BETAE", description: "Beta Enerji ve Teknoloji", exchange: "BIST", type: "BIST" },
  { symbol: "XU100", description: "BIST 100 Endeksi", exchange: "BIST", type: "BIST" },
  { symbol: "XU030", description: "BIST 30 Endeksi", exchange: "BIST", type: "BIST" },
  { symbol: "THYAO", description: "Türk Hava Yolları", exchange: "BIST", type: "BIST" },
  { symbol: "ASELS", description: "Aselsan Elektronik", exchange: "BIST", type: "BIST" },
  { symbol: "GARAN", description: "Garanti BBVA", exchange: "BIST", type: "BIST" },
  { symbol: "AKBNK", description: "Akbank", exchange: "BIST", type: "BIST" },
  { symbol: "YKBNK", description: "Yapı Kredi Bankası", exchange: "BIST", type: "BIST" },
  { symbol: "ISCTR", description: "İş Bankası (C)", exchange: "BIST", type: "BIST" },
  { symbol: "KCHOL", description: "Koç Holding", exchange: "BIST", type: "BIST" },
  { symbol: "SAHOL", description: "Sabancı Holding", exchange: "BIST", type: "BIST" },
  { symbol: "TUPRS", description: "Tüpraş", exchange: "BIST", type: "BIST" },
  { symbol: "EREGL", description: "Ereğli Demir Çelik", exchange: "BIST", type: "BIST" },
  { symbol: "BIMAS", description: "BİM Birleşik Mağazalar", exchange: "BIST", type: "BIST" },
  { symbol: "SASA", description: "Sasa Polyester", exchange: "BIST", type: "BIST" },
  { symbol: "HEKTS", description: "Hektaş", exchange: "BIST", type: "BIST" },
  { symbol: "FROTO", description: "Ford Otosan", exchange: "BIST", type: "BIST" },
  { symbol: "TOASO", description: "Tofaş Oto. Fab.", exchange: "BIST", type: "BIST" },
  { symbol: "SISE", description: "Şişecam", exchange: "BIST", type: "BIST" },
  { symbol: "TCELL", description: "Turkcell", exchange: "BIST", type: "BIST" },
  { symbol: "TTKOM", description: "Türk Telekom", exchange: "BIST", type: "BIST" },
  { symbol: "ENKAI", description: "Enka İnşaat", exchange: "BIST", type: "BIST" },
  { symbol: "ASTOR", description: "Astor Enerji", exchange: "BIST", type: "BIST" },
  { symbol: "EUPWR", description: "Europower Enerji", exchange: "BIST", type: "BIST" },
  { symbol: "MIATK", description: "Mia Teknoloji", exchange: "BIST", type: "BIST" },
  { symbol: "KONTR", description: "Kontrolmatik Teknoloji", exchange: "BIST", type: "BIST" },
  { symbol: "GUBRF", description: "Gübre Fabrikaları", exchange: "BIST", type: "BIST" },
  { symbol: "KOZAL", description: "Koza Altın", exchange: "BIST", type: "BIST" },
  { symbol: "PGSUS", description: "Pegasus Hava Taşımacılığı", exchange: "BIST", type: "BIST" },
  { symbol: "MGROS", description: "Migros Ticaret", exchange: "BIST", type: "BIST" },
  { symbol: "AEFES", description: "Anadolu Efes", exchange: "BIST", type: "BIST" },
  { symbol: "XAUUSD", description: "Ons Altın / USD", exchange: "EMTİA", type: "COMMODITY" },
  { symbol: "XAGUSD", description: "Ons Gümüş / USD", exchange: "EMTİA", type: "COMMODITY" },
  { symbol: "USOIL", description: "WTI Ham Petrol", exchange: "EMTİA", type: "COMMODITY" },
  { symbol: "UKOIL", description: "Brent Petrol", exchange: "EMTİA", type: "COMMODITY" },
  { symbol: "USDTRY", description: "Dolar / Türk Lirası", exchange: "DÖVİZ", type: "COMMODITY" },
  { symbol: "EURTRY", description: "Euro / Türk Lirası", exchange: "DÖVİZ", type: "COMMODITY" },
  { symbol: "NDX", description: "NASDAQ 100 Endeksi", exchange: "ENDEKS", type: "COMMODITY" },
  { symbol: "SPX", description: "S&P 500 Endeksi", exchange: "ENDEKS", type: "COMMODITY" }
];

let binanceFuturesSymbolsCache = null;
let binanceSpotSymbolsCache = null;

function mapSymbolToYahoo(sym, type) {
  const s = sym.toUpperCase().trim();
  const special = {
    XU100: "XU100.IS",
    XU030: "XU030.IS",
    XBANK: "XBANK.IS",
    XUSIN: "XUSIN.IS",
    XAUUSD: "GC=F",
    XAGUSD: "SI=F",
    USOIL: "CL=F",
    UKOIL: "BZ=F",
    USDTRY: "USDTRY=X",
    EURTRY: "EURTRY=X",
    EURUSD: "EURUSD=X",
    DXY: "DX-Y.NYB",
    NDX: "^NDX",
    SPX: "^GSPC",
    DJI: "^DJI"
  };
  if (special[s]) return special[s];
  if (s.includes(".") || s.includes("=") || s.startsWith("^")) return s;
  if (type === "BIST") return `${s}.IS`;
  return `${s}.IS`;
}

async function safeFetchJson(url, timeoutMs = 11000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    const trimmed = text.trim();
    if (!trimmed || trimmed.startsWith("<")) {
      throw new Error("HTML yanıtı döndü");
    }
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed.contents === "string") {
      return JSON.parse(parsed.contents);
    }
    return parsed;
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
}

async function fetchJsonWithCorsProxy(targetUrl) {
  const proxies = [
    (u) => "https://api.codetabs.com/v1/proxy?quest=" + encodeURIComponent(u),
    (u) => "https://corsproxy.org/?" + encodeURIComponent(u),
    (u) => "https://api.allorigins.win/get?url=" + encodeURIComponent(u),
    (u) => "https://thingproxy.freeboard.io/fetch/" + u,
    (u) => "https://corsproxy.io/?url=" + encodeURIComponent(u)
  ];
  let lastErr = null;
  for (const buildUrl of proxies) {
    try {
      const data = await safeFetchJson(buildUrl(targetUrl), 10000);
      if (data && data.chart) return data;
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error("CORS proxy yanıt vermedi");
}

function parseIntervalSpec(intervalStr) {
  const m = String(intervalStr || "15m").trim().match(/^(\d+)x(.+)$/i);
  if (m) {
    return { count: Math.max(2, parseInt(m[1], 10)), baseTf: m[2] };
  }
  return { count: 1, baseTf: String(intervalStr || "15m").trim() };
}

function aggregateCandlesByCount(candles, volumes, factor) {
  if (!factor || factor <= 1 || !candles.length) return { candles, volumes };
  const outC = [];
  const outV = [];
  for (let i = 0; i < candles.length; i += factor) {
    const chunk = candles.slice(i, i + factor);
    const vChunk = volumes.slice(i, i + factor);
    const open = chunk[0].open;
    const close = chunk[chunk.length - 1].close;
    let high = -Infinity;
    let low = Infinity;
    let vSum = 0;
    chunk.forEach(c => {
      if (c.high > high) high = c.high;
      if (c.low < low) low = c.low;
    });
    vChunk.forEach(v => { vSum += Number(v.value || 0); });
    const t = chunk[0].time;
    outC.push({ time: t, open, high, low, close });
    outV.push({
      time: t,
      value: vSum,
      color: close >= open ? "rgba(38, 166, 154, 0.55)" : "rgba(239, 83, 80, 0.55)"
    });
  }
  return { candles: outC, volumes: outV };
}

function alignBistTimestamp(tsSec, tf) {
  if (["1d", "1w", "1M", "1y"].includes(tf)) return tsSec;
  const trOffset = 3 * 3600;
  const trSec = tsSec + trOffset;
  const dayStart = Math.floor(trSec / 86400) * 86400;
  const secOfDay = trSec - dayStart;
  const mins = Math.floor(secOfDay / 60);

  if (mins >= 595 && mins < 600) {
    return dayStart + 600 * 60 - trOffset;
  }
  if (mins > 1080 && mins <= 1095) {
    if (tf === "1h" || tf === "60m") {
      return dayStart + 1080 * 60 - trOffset;
    }
  }
  return tsSec;
}

function getTr03BoundaryUnixSec() {
  const nowSec = Math.floor(Date.now() / 1000);
  return Math.floor(nowSec / 86400) * 86400;
}

async function fetchBinanceKlinesStatic(symbol, interval, isPoll = false) {
  const cleanSym = symbol.toUpperCase().trim();
  const isFutures = cleanSym.endsWith(".P");
  const apiSym = isFutures ? cleanSym.slice(0, -2) : cleanSym;
  const baseUrl = isFutures
    ? "https://fapi.binance.com/fapi/v1/klines"
    : "https://api.binance.com/api/v3/klines";

  const { count: mergeFactor, baseTf } = parseIntervalSpec(interval);
  const tfMap = {
    "1m": "1m", "3m": "3m", "5m": "5m", "15m": "15m", "30m": "30m",
    "1h": "1h", "2h": "2h", "4h": "4h", "6h": "6h", "8h": "8h", "12h": "12h",
    "1d": "1d", "3d": "3d", "1w": "1w", "1M": "1M"
  };
  const bTf = tfMap[baseTf] || "15m";

  if (isPoll) {
    const pollUrl = baseUrl + "?symbol=" + encodeURIComponent(apiSym) + "&interval=" + bTf + "&limit=" + Math.max(5, mergeFactor * 3);
    const raw = await safeFetchJson(pollUrl);
    if (!Array.isArray(raw)) throw new Error("Binance poll hatası");
    let candles = raw.map(r => ({
      time: Math.floor(r[0] / 1000),
      open: parseFloat(r[1]),
      high: parseFloat(r[2]),
      low: parseFloat(r[3]),
      close: parseFloat(r[4])
    }));
    let volumes = raw.map((r, idx) => ({
      time: candles[idx].time,
      value: parseFloat(r[5]),
      color: candles[idx].close >= candles[idx].open ? "rgba(38, 166, 154, 0.55)" : "rgba(239, 83, 80, 0.55)"
    }));
    if (mergeFactor > 1) {
      const agg = aggregateCandlesByCount(candles, volumes, mergeFactor);
      candles = agg.candles;
      volumes = agg.volumes;
    }

    let dailyVolume = null;
    try {
      if (state.cryptoMode === "24H") {
        const t24Url = isFutures
          ? "https://fapi.binance.com/fapi/v1/ticker/24hr?symbol=" + encodeURIComponent(apiSym)
          : "https://api.binance.com/api/v3/ticker/24hr?symbol=" + encodeURIComponent(apiSym);
        const t24 = await safeFetchJson(t24Url);
        dailyVolume = parseFloat(t24.volume || 0);
      } else {
        const dArr = await safeFetchJson(baseUrl + "?symbol=" + encodeURIComponent(apiSym) + "&interval=1d&limit=1");
        if (Array.isArray(dArr) && dArr[0]) {
          dailyVolume = parseFloat(dArr[0][5] || 0);
        }
      }
    } catch (_) {}

    return { candles, volumes, daily_volume: dailyVolume };
  }

  const batchLimit = isFutures ? 1500 : 1000;
  const targetBars = 6000;
  let allRows = [];
  let endTime = null;

  while (allRows.length < targetBars) {
    const url = baseUrl + "?symbol=" + encodeURIComponent(apiSym) + "&interval=" + bTf + "&limit=" + batchLimit + (endTime ? "&endTime=" + endTime : "");
    const batch = await safeFetchJson(url);
    if (!Array.isArray(batch) || batch.length === 0) break;
    allRows = batch.concat(allRows);
    endTime = batch[0][0] - 1;
    if (batch.length < batchLimit) break;
  }

  const seen = new Set();
  let candles = [];
  let volumes = [];
  for (const r of allRows) {
    const t = Math.floor(r[0] / 1000);
    if (seen.has(t)) continue;
    seen.add(t);
    const o = parseFloat(r[1]), h = parseFloat(r[2]), l = parseFloat(r[3]), c = parseFloat(r[4]), v = parseFloat(r[5]);
    candles.push({ time: t, open: o, high: h, low: l, close: c });
    volumes.push({
      time: t,
      value: v,
      color: c >= o ? "rgba(38, 166, 154, 0.55)" : "rgba(239, 83, 80, 0.55)"
    });
  }

  if (mergeFactor > 1) {
    const agg = aggregateCandlesByCount(candles, volumes, mergeFactor);
    candles = agg.candles;
    volumes = agg.volumes;
  }

  let refOpen = candles.length ? candles[0].open : null;
  let dailyVolume = 0;
  try {
    if (state.cryptoMode === "24H") {
      const t24Url = isFutures
        ? "https://fapi.binance.com/fapi/v1/ticker/24hr?symbol=" + encodeURIComponent(apiSym)
        : "https://api.binance.com/api/v3/ticker/24hr?symbol=" + encodeURIComponent(apiSym);
      const t24 = await safeFetchJson(t24Url);
      dailyVolume = parseFloat(t24.volume || 0);
      refOpen = parseFloat(t24.openPrice || refOpen);
    } else {
      const dArr = await safeFetchJson(baseUrl + "?symbol=" + encodeURIComponent(apiSym) + "&interval=1d&limit=2");
      if (Array.isArray(dArr) && dArr.length) {
        const curDay = dArr[dArr.length - 1];
        refOpen = parseFloat(curDay[1] || refOpen);
        dailyVolume = parseFloat(curDay[5] || 0);
      } else {
        const tr03 = getTr03BoundaryUnixSec();
        const dayCandles = candles.filter(c => c.time >= tr03);
        if (dayCandles.length) {
          refOpen = dayCandles[0].open;
          dailyVolume = volumes.filter(v => v.time >= tr03).reduce((acc, x) => acc + x.value, 0);
        }
      }
    }
  } catch (_) {}

  return {
    candles,
    volumes,
    ref_open: refOpen,
    prev_close: refOpen,
    daily_volume: dailyVolume
  };
}

async function fetchYahooKlinesStatic(symbol, interval, type) {
  const ySym = mapSymbolToYahoo(symbol, type);
  const { count: mergeFactor, baseTf } = parseIntervalSpec(interval);

  const yTfMap = {
    "1m": { yInt: "1m", range: "7d" },
    "2m": { yInt: "2m", range: "60d" },
    "5m": { yInt: "5m", range: "60d" },
    "15m": { yInt: "15m", range: "60d" },
    "30m": { yInt: "30m", range: "60d" },
    "1h": { yInt: "60m", range: "730d" },
    "2h": { yInt: "60m", range: "730d" },
    "4h": { yInt: "60m", range: "730d" },
    "1d": { yInt: "1d", range: "10y" },
    "1w": { yInt: "1wk", range: "10y" },
    "1M": { yInt: "1mo", range: "10y" }
  };
  const cfg = yTfMap[baseTf] || { yInt: "15m", range: "60d" };
  let json = null;
  try {
    const url1 = "https://query1.finance.yahoo.com/v8/finance/chart/" + encodeURIComponent(ySym) + "?interval=" + cfg.yInt + "&range=" + cfg.range + "&includePrePost=false";
    json = await fetchJsonWithCorsProxy(url1);
  } catch (_) {
    const url2 = "https://query2.finance.yahoo.com/v8/finance/chart/" + encodeURIComponent(ySym) + "?interval=" + cfg.yInt + "&range=" + cfg.range + "&includePrePost=false";
    json = await fetchJsonWithCorsProxy(url2);
  }
  const result = json?.chart?.result?.[0];
  if (!result || !Array.isArray(result.timestamp)) {
    throw new Error("Yahoo grafik verisi boş");
  }

  const tsList = result.timestamp;
  const quote = result.indicators?.quote?.[0] || {};
  const opens = quote.open || [];
  const highs = quote.high || [];
  const lows = quote.low || [];
  const closes = quote.close || [];
  const vols = quote.volume || [];

  const mergedByTime = new Map();
  for (let i = 0; i < tsList.length; i++) {
    const o = opens[i], h = highs[i], l = lows[i], c = closes[i];
    if (o == null || h == null || l == null || c == null) continue;
    let t = Number(tsList[i]);
    if (type === "BIST") {
      t = alignBistTimestamp(t, cfg.yInt);
    }
    const v = Number(vols[i] || 0);
    if (mergedByTime.has(t)) {
      const prev = mergedByTime.get(t);
      prev.high = Math.max(prev.high, h);
      prev.low = Math.min(prev.low, l);
      prev.close = c;
      prev.volume += v;
    } else {
      mergedByTime.set(t, { time: t, open: o, high: h, low: l, close: c, volume: v });
    }
  }

  let sorted = Array.from(mergedByTime.values()).sort((a, b) => a.time - b.time);
  let effectiveFactor = mergeFactor;
  if (baseTf === "2h") effectiveFactor *= 2;
  if (baseTf === "4h") effectiveFactor *= 4;

  let candles = sorted.map(({ time, open, high, low, close }) => ({ time, open, high, low, close }));
  let volumes = sorted.map(x => ({
    time: x.time,
    value: x.volume,
    color: x.close >= x.open ? "rgba(38, 166, 154, 0.55)" : "rgba(239, 83, 80, 0.55)"
  }));

  if (effectiveFactor > 1) {
    const agg = aggregateCandlesByCount(candles, volumes, effectiveFactor);
    candles = agg.candles;
    volumes = agg.volumes;
  }

  if (candles.length > 10000) {
    candles = candles.slice(-10000);
    volumes = volumes.slice(-10000);
  }

  const meta = result.meta || {};
  const prevClose = meta.chartPreviousClose || meta.previousClose || (candles.length > 1 ? candles[candles.length - 2].close : null);
  const dailyVol = meta.regularMarketVolume || (volumes.length ? volumes[volumes.length - 1].value : 0);

  return {
    candles,
    volumes,
    ref_open: prevClose,
    prev_close: prevClose,
    daily_volume: dailyVol
  };
}

async function fetchStaticKlinesUnified(symbol, interval, type, isPoll = false) {
  const s = symbol.toUpperCase().trim();
  const isCrypto = type === "CRYPTO" || s.endsWith("USDT") || s.endsWith(".P");
  if (isCrypto) {
    return await fetchBinanceKlinesStatic(s, interval, isPoll);
  }
  return await fetchYahooKlinesStatic(s, interval, type);
}

// =========================================================================
// 5. VERİ ÇEKME (10.000 MUM), GENİŞLETİLEBİLİR İZLEME LİSTESİ, REPLAY & BAŞLATMA
// =========================================================================
let isChartFetching = false;
let isQuotesFetching = false;

function formatCompactVol(num) {
  if (!num || isNaN(num)) return "-";
  if (num >= 1e9) return (num / 1e9).toFixed(2).replace(".", ",") + "B";
  if (num >= 1e6) return (num / 1e6).toFixed(2).replace(".", ",") + "M";
  if (num >= 1e3) return (num / 1e3).toFixed(2).replace(".", ",") + "K";
  return Number(num).toFixed(0);
}

let wlColsState = JSON.parse(localStorage.getItem("fh_wl_cols_v212") || localStorage.getItem("fh_wl_cols_v210") || "null") || {
  last: true,
  diff: true,
  chgPct: true,
  vol: true,
  veder: true
};

function getWatchlistGridTemplate() {
  const cols = ["12px", "22px", "minmax(74px, 1.3fr)"];
  if (wlColsState.last) cols.push("minmax(58px, 1fr)");
  if (wlColsState.diff) cols.push("minmax(56px, 0.95fr)");
  if (wlColsState.chgPct) cols.push("minmax(56px, 0.95fr)");
  if (wlColsState.vol) cols.push("minmax(52px, 0.9fr)");
  if (wlColsState.veder) cols.push("minmax(56px, 0.95fr)");
  cols.push("22px");
  return cols.join(" ");
}

function getWatchlistTableMinWidth() {
  let w = 132;
  if (wlColsState.last) w += 62;
  if (wlColsState.diff) w += 60;
  if (wlColsState.chgPct) w += 60;
  if (wlColsState.vol) w += 56;
  if (wlColsState.veder) w += 60;
  return w;
}

(function initWatchlistResizeAndColumns() {
  const rightPanel = document.getElementById("right-panel") || document.querySelector(".right-panel");
  if (!rightPanel) return;

  const savedWidth = parseInt(localStorage.getItem("fh_wl_panel_width") || "0", 10);
  if (savedWidth >= 230 && savedWidth <= 820) {
    rightPanel.style.width = `${savedWidth}px`;
    rightPanel.style.flexBasis = `${savedWidth}px`;
  }

  if (!document.getElementById("wl-horizontal-resizer")) {
    if (getComputedStyle(rightPanel).position === "static") rightPanel.style.position = "relative";
    const resizer = document.createElement("div");
    resizer.id = "wl-horizontal-resizer";
    resizer.className = "wl-horizontal-resizer";
    resizer.title = "İzleme Listesini Sağa / Sola Çekerek Genişlet veya Daralt";
    rightPanel.appendChild(resizer);

    let resizing = false, startX = 0, startW = 0;

    const onStart = (clientX) => {
      resizing = true;
      startX = clientX;
      startW = rightPanel.getBoundingClientRect().width;
      resizer.classList.add("dragging");
      document.body.style.cursor = "ew-resize";
      document.body.style.userSelect = "none";
    };

    const onMove = (clientX) => {
      if (!resizing) return;
      const maxAllowed = Math.min(820, window.innerWidth - 260);
      const newW = Math.max(230, Math.min(maxAllowed, startW + (startX - clientX)));
      rightPanel.style.width = `${newW}px`;
      rightPanel.style.flexBasis = `${newW}px`;
      if (typeof resizeChart === "function") resizeChart();
    };

    const onEnd = () => {
      if (!resizing) return;
      resizing = false;
      resizer.classList.remove("dragging");
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      localStorage.setItem("fh_wl_panel_width", String(Math.round(rightPanel.getBoundingClientRect().width)));
      if (typeof resizeChart === "function") resizeChart();
    };

    resizer.addEventListener("mousedown", (e) => { e.preventDefault(); e.stopPropagation(); onStart(e.clientX); });
    window.addEventListener("mousemove", (e) => onMove(e.clientX));
    window.addEventListener("mouseup", onEnd);

    resizer.addEventListener("touchstart", (e) => {
      if (e.touches.length === 1) { e.preventDefault(); onStart(e.touches[0].clientX); }
    }, { passive: false });
    window.addEventListener("touchmove", (e) => {
      if (resizing && e.touches.length === 1) onMove(e.touches[0].clientX);
    }, { passive: true });
    window.addEventListener("touchend", onEnd);
  }
})();

function renderWatchlistHeaderRow() {
  const wlItemsEl = document.getElementById("wl-items");
  if (!wlItemsEl || !wlItemsEl.parentElement) return;

  document.querySelectorAll(".wl-cols").forEach(el => { el.style.display = "none"; });

  let scrollWrap = document.getElementById("wl-table-scroll-wrap");
  if (!scrollWrap) {
    scrollWrap = document.createElement("div");
    scrollWrap.id = "wl-table-scroll-wrap";
    scrollWrap.className = "wl-table-scroll";
    wlItemsEl.parentElement.insertBefore(scrollWrap, wlItemsEl);
    scrollWrap.appendChild(wlItemsEl);
  }

  let hdr = document.getElementById("wl-dynamic-header");
  if (!hdr) {
    hdr = document.createElement("div");
    hdr.id = "wl-dynamic-header";
    hdr.className = "wl-table-header";
    scrollWrap.insertBefore(hdr, wlItemsEl);
  }

  const tpl = getWatchlistGridTemplate();
  const minW = getWatchlistTableMinWidth();
  hdr.style.gridTemplateColumns = tpl;
  hdr.style.minWidth = `${minW}px`;
  wlItemsEl.style.minWidth = `${minW}px`;

  hdr.innerHTML = `
    <span></span>
    <span></span>
    <span>Sembol</span>
    ${wlColsState.last ? `<span style="text-align:right;">Son</span>` : ""}
    ${wlColsState.diff ? `<span style="text-align:right;">Değişim</span>` : ""}
    ${wlColsState.chgPct ? `<span style="text-align:right;">Değ%</span>` : ""}
    ${wlColsState.vol ? `<span style="text-align:right;">Hacim</span>` : ""}
    ${wlColsState.veder ? `<span style="text-align:right;" title="Son Fiyat × Hacim">Veder</span>` : ""}
    <span id="wl-col-gear-btn" class="wl-col-gear-btn" title="Sütunları Aç / Kapat">⋮</span>
  `;

  hdr.querySelector("#wl-col-gear-btn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    let menu = document.getElementById("wl-col-toggle-menu");
    if (!menu) {
      menu = document.createElement("div");
      menu.id = "wl-col-toggle-menu";
      menu.className = "wl-col-menu";
      document.body.appendChild(menu);
      document.addEventListener("click", () => menu.classList.remove("visible"));
      menu.addEventListener("click", (ev) => ev.stopPropagation());
    }
    const labels = [
      { key: "last", name: "Son Fiyat" },
      { key: "diff", name: "Değişim (Fark)" },
      { key: "chgPct", name: "Değişim %" },
      { key: "vol", name: "Hacim" },
      { key: "veder", name: "Veder (Fiyat × Hacim)" }
    ];
    menu.innerHTML = `<div class="wl-col-menu-title">İzleme Listesi Sütunları</div>` + labels.map(l => `
      <div class="wl-col-opt" data-col-key="${l.key}">
        <span>${l.name}</span>
        <strong>${wlColsState[l.key] ? "✓" : ""}</strong>
      </div>
    `).join("");

    menu.querySelectorAll(".wl-col-opt").forEach(opt => {
      opt.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const k = opt.dataset.colKey;
        wlColsState[k] = !wlColsState[k];
        localStorage.setItem("fh_wl_cols_v212", JSON.stringify(wlColsState));
        renderWatchlistHeaderRow();
        renderWatchlistItems();
        opt.querySelector("strong").textContent = wlColsState[k] ? "✓" : "";
      });
    });

    const rect = e.currentTarget.getBoundingClientRect();
    menu.style.left = `${Math.max(10, Math.min(window.innerWidth - 210, rect.right - 195))}px`;
    menu.style.top = `${rect.bottom + 4}px`;
    menu.classList.toggle("visible");
  });
}

function removeCompareSymbol() {
  if (state.compareSeries) {
    try { chart.removeSeries(state.compareSeries); } catch (_) {}
    state.compareSeries = null;
  }
  state.compareSymbol = null;
  state.compareCandles = [];
  renderCompareLegend(null);
}

function setCompareSymbolColor(newColor) {
  state.compareColor = newColor;
  localStorage.setItem("fh_compare_color", newColor);
  if (state.compareSeries) {
    state.compareSeries.applyOptions({ color: newColor });
  }
  renderCompareLegend(null);
}

function renderCompareLegend(targetTime = null) {
  const container = document.getElementById("compare-symbol-legend");
  if (!container) return;
  if (!state.compareSymbol || !state.compareSeries) {
    container.style.display = "none";
    container.innerHTML = "";
    return;
  }
  container.style.display = "flex";
  let valStr = "-";
  const list = state.compareCandles || [];
  if (list.length > 0) {
    let pt = null;
    if (targetTime !== null) {
      pt = list.find(x => x.time === targetTime);
    }
    if (!pt) pt = list[list.length - 1];
    if (pt && pt.close !== undefined) {
      valStr = formatTrPrice(pt.close);
    }
  }

  container.innerHTML = `
    <div class="legend-row transparent-legend" style="align-items:center; gap:6px;">
      <span style="display:inline-block; width:9px; height:9px; border-radius:50%; background:${state.compareColor}; flex-shrink:0;"></span>
      <span class="ind-title-badge" style="color:${state.compareColor}; font-weight:700;">Karşılaştır: ${state.compareSymbol}</span>
      <span style="color:${state.compareColor}; font-weight:700; font-variant-numeric:tabular-nums;">${valStr}</span>
      <div class="ind-controls-inline" style="display:inline-flex; align-items:center; gap:3px;">
        <label class="legend-action-btn" title="Karşılaştırma Rengini Değiştir" style="cursor:pointer; display:inline-flex; align-items:center; position:relative; padding:0 3px;">
          🎨
          <input type="color" id="compare-color-picker" value="${state.compareColor}" style="position:absolute; opacity:0; width:18px; height:18px; cursor:pointer; left:0; top:0;" />
        </label>
        <button class="legend-action-btn" id="compare-eye-btn" title="Göster / Gizle">${state.compareVisible ? "👁" : "🚫"}</button>
        <button class="legend-action-btn" id="compare-del-btn" title="Karşılaştırmayı Kaldır" style="color:#ef5350;">✕</button>
      </div>
    </div>
  `;

  container.querySelector("#compare-color-picker")?.addEventListener("input", (e) => {
    setCompareSymbolColor(e.target.value);
  });
  container.querySelector("#compare-eye-btn")?.addEventListener("click", () => {
    state.compareVisible = !state.compareVisible;
    if (state.compareSeries) state.compareSeries.applyOptions({ visible: state.compareVisible });
    renderCompareLegend(targetTime);
  });
  container.querySelector("#compare-del-btn")?.addEventListener("click", () => {
    removeCompareSymbol();
  });
}

async function toggleCompareSymbol(sym, type, forceReload = false) {
  if (state.compareSeries) {
    try { chart.removeSeries(state.compareSeries); } catch (_) {}
    state.compareSeries = null;
    if (!forceReload && state.compareSymbol === sym) {
      state.compareSymbol = null;
      state.compareCandles = [];
      renderCompareLegend(null);
      return;
    }
  }
  state.compareSymbol = sym;
  state.compareType = type || state.compareType || "CRYPTO";
  state.compareVisible = true;
  try {
    const data = await fetchStaticKlinesUnified(sym, state.interval, state.compareType, false);
    if (!data.candles || data.candles.length === 0) return;
    state.compareCandles = data.candles;
    state.compareSeries = chart.addLineSeries({
      color: state.compareColor || "#fbc02d",
      lineWidth: 2,
      priceScaleId: "compare_scale",
      title: `Karşılaştır: ${sym}`
    });
    chart.priceScale("compare_scale").applyOptions({ visible: false });
    state.compareSeries.setData(data.candles.map(c => ({ time: c.time, value: c.close })));
    renderCompareLegend(null);
  } catch (err) {
    console.error("Karşılaştırma hatası:", err);
  }
}

function renderTimeframesBar() {
  const bar = document.getElementById("starred-tf-bar");
  const mobSingleTfBtn = document.getElementById("mob-single-tf-btn");
  const mobDrawerTfBar = document.getElementById("mob-star-tf-list");
  savedTFs = sortTimeframesAsc(savedTFs);
  const activeTfObj = savedTFs.find(x => x.tf === state.interval);
  if (mobSingleTfBtn) {
    mobSingleTfBtn.innerHTML = `<span>${activeTfObj?.label || state.interval}</span> <span style="font-size:10px;opacity:0.8;">▾</span>`;
  }
  if (bar) bar.innerHTML = "";
  if (mobDrawerTfBar) mobDrawerTfBar.innerHTML = "";

  savedTFs.filter(t => t.starred).forEach(item => {
    const makeBtn = () => {
      const btn = document.createElement("button");
      btn.className = "tf-btn" + (state.interval === item.tf ? " active" : "");
      btn.textContent = item.label || item.tf;
      btn.addEventListener("click", () => {
        state.interval = item.tf;
        renderTimeframesBar();
        loadChartData(false);
      });
      return btn;
    };
    if (bar) bar.appendChild(makeBtn());
    if (mobDrawerTfBar) mobDrawerTfBar.appendChild(makeBtn());
  });
}

window.toggleTfStar = function(tfCode) {
  const target = savedTFs.find(x => x.tf === tfCode);
  if (!target) return;
  target.starred = !target.starred;
  savedTFs = sortTimeframesAsc(savedTFs);
  localStorage.setItem("fh_timeframes", JSON.stringify(savedTFs));
  renderTimeframesBar();
  renderTfModalList();
};

document.getElementById("open-tf-manager")?.addEventListener("click", () => {
  renderTfModalList();
  document.getElementById("tf-modal").style.display = "flex";
});
document.getElementById("close-tf-modal")?.addEventListener("click", () => document.getElementById("tf-modal").style.display = "none");
document.getElementById("add-custom-tf-btn")?.addEventListener("click", () => {
  const rawVal = document.getElementById("custom-tf-input").value.trim();
  const val = rawVal.endsWith("M") ? rawVal : rawVal.toLowerCase();
  if (!val) return;
  if (!savedTFs.some(x => x.tf === val)) {
    savedTFs.push({ tf: val, label: val, starred: true });
    savedTFs = sortTimeframesAsc(savedTFs);
    localStorage.setItem("fh_timeframes", JSON.stringify(savedTFs));
  }
  state.interval = val;
  renderTimeframesBar();
  renderTfModalList();
  loadChartData(false);
});

document.getElementById("add-merged-tf-btn")?.addEventListener("click", () => {
  const rawBase = document.getElementById("merge-base-tf-input").value.trim();
  const baseTf = rawBase.endsWith("M") ? rawBase : rawBase.toLowerCase();
  const cnt = Math.max(2, parseInt(document.getElementById("merge-count-input").value, 10) || 4);
  if (!baseTf) return;
  const val = `${cnt}x${baseTf}`;
  const label = `${cnt}×${baseTf.replace("h", "S").replace("m", "d").replace("d", "G").replace("w", "H").replace("y", "Y")}`;
  if (!savedTFs.some(x => x.tf === val)) {
    savedTFs.push({ tf: val, label, starred: true });
    savedTFs = sortTimeframesAsc(savedTFs);
    localStorage.setItem("fh_timeframes", JSON.stringify(savedTFs));
  }
  state.interval = val;
  renderTimeframesBar();
  renderTfModalList();
  loadChartData(false);
});

function renderTfModalList() {
  const box = document.getElementById("tf-list-container");
  if (!box) return;
  savedTFs = sortTimeframesAsc(savedTFs);
  box.innerHTML = savedTFs.map(item => `
    <div class="tf-item-row">
      <span style="color:#fff; font-weight:600;">${item.label} (${item.tf})</span>
      <div style="display:flex; gap:6px;">
        <button class="icon-btn" onclick="toggleTfStar('${item.tf}')">${item.starred ? "★" : "☆"}</button>
      </div>
    </div>
  `).join("");
}

const CHART_TYPE_ICONS = {
  hollow_candles: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><line x1="7" y1="3" x2="7" y2="21"/><rect x="4.5" y="7" width="5" height="9" fill="none"/><line x1="17" y1="2" x2="17" y2="20"/><rect x="14.5" y="6" width="5" height="8" fill="currentColor"/></svg>`,
  ohlc_bars: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="7" y1="3" x2="7" y2="21"/><line x1="4" y1="8" x2="7" y2="8"/><line x1="7" y1="15" x2="10" y2="15"/><line x1="17" y1="2" x2="17" y2="20"/><line x1="14" y1="14" x2="17" y2="14"/><line x1="17" y1="7" x2="20" y2="7"/></svg>`,
  line: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="3 16 9 10 14 13 21 5"/></svg>`,
  area: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><polygon points="3 16 9 10 14 13 21 5 21 20 3 20" fill="rgba(41,98,255,0.28)"/><polyline points="3 16 9 10 14 13 21 5"/></svg>`,
  baseline: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><line x1="2" y1="12" x2="22" y2="12" stroke-dasharray="2 2"/><polyline points="3 16 8 7 14 17 21 6"/></svg>`,
  high_low: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="7" y1="4" x2="7" y2="19"/><line x1="17" y1="6" x2="17" y2="21"/></svg>`,
  candles: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><line x1="7" y1="3" x2="7" y2="21"/><rect x="4.5" y="7" width="5" height="9" fill="#1e222d"/><line x1="17" y1="2" x2="17" y2="20"/><rect x="14.5" y="6" width="5" height="8" fill="#1e222d"/></svg>`,
  heikin_ashi: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><line x1="7" y1="4" x2="7" y2="21"/><rect x="4.5" y="7" width="5" height="11" fill="#1e222d"/><line x1="17" y1="2" x2="17" y2="16"/><rect x="14.5" y="4" width="5" height="8" fill="#1e222d"/></svg>`,
  renko: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="14" width="4.5" height="6"/><rect x="9.5" y="9" width="4.5" height="6"/><rect x="16" y="4" width="4.5" height="6"/></svg>`,
  line_break: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3.5" y="10" width="4" height="7"/><rect x="9.5" y="4" width="4" height="7"/><rect x="15.5" y="10" width="4" height="9"/></svg>`,
  kagi: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><polyline points="3,18 6,18 6,6 11,6 11,15 16,15 16,4 20,4 20,17"/></svg>`,
  pnf: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 5l3 3m0-3l-3 3M4 11l3 3m0-3l-3 3M4 17l3 3m0-3l-3 3"/><circle cx="11.5" cy="9.5" r="1.7"/><circle cx="11.5" cy="15.5" r="1.7"/><path d="M16 5l3 3m0-3l-3 3M16 11l3 3m0-3l-3 3"/></svg>`,
  range: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 19h3V8h3"/><path d="M12 5h3v10h3"/><text x="15.5" y="21" font-size="6.5" fill="currentColor" stroke="none" font-family="sans-serif" font-weight="700">R</text></svg>`
};

function computeAtrSeries(candles, len = 14) {
  if (!candles || candles.length === 0) return [];
  const trs = candles.map((c, i) => {
    if (i === 0) return Math.max(1e-8, c.high - c.low);
    const pc = candles[i - 1].close;
    return Math.max(c.high - c.low, Math.abs(c.high - pc), Math.abs(c.low - pc));
  });
  let sum = 0;
  for (let i = 0; i < Math.min(len, trs.length); i++) sum += trs[i];
  let atr = sum / Math.min(len, trs.length);
  return trs.map((tr, i) => {
    if (i >= len) atr = (atr * (len - 1) + tr) / len;
    return Math.max(1e-8, atr);
  });
}

function makeUniqueAscendingTimes(items) {
  let prev = -Infinity;
  return items.map(item => {
    let t = Number(item.time);
    if (t <= prev) t = prev + 1;
    prev = t;
    return { ...item, time: t };
  });
}

function transformCandlesByChartType(rawCandles, rawVolumes, chartType) {
  if (!Array.isArray(rawCandles) || rawCandles.length === 0) {
    return { candles: [], volumes: [] };
  }
  const volByTime = new Map((rawVolumes || []).map(v => [v.time, v.value || 0]));
  const params = state.chartTypeParams || { atrLen: 14, lineBreakCount: 3, kagiReversalPct: 1.0, pnfReversalBoxes: 3 };

  if (!chartType || chartType === "candles") {
    return { candles: rawCandles, volumes: rawVolumes || [] };
  }

  if (chartType === "heikin_ashi") {
    const outC = [];
    const outV = [];
    for (let i = 0; i < rawCandles.length; i++) {
      const c = rawCandles[i];
      const haClose = (c.open + c.high + c.low + c.close) / 4;
      const haOpen = i === 0
        ? (c.open + c.close) / 2
        : (outC[i - 1].open + outC[i - 1].close) / 2;
      const haHigh = Math.max(c.high, haOpen, haClose);
      const haLow = Math.min(c.low, haOpen, haClose);
      outC.push({ time: c.time, open: haOpen, high: haHigh, low: haLow, close: haClose });
      const vVal = volByTime.get(c.time) || 0;
      outV.push({
        time: c.time,
        value: vVal,
        color: haClose >= haOpen ? "rgba(38, 166, 154, 0.55)" : "rgba(239, 83, 80, 0.55)"
      });
    }
    return { candles: outC, volumes: outV };
  }

  const atrs = computeAtrSeries(rawCandles, params.atrLen || 14);
  const boxSize = atrs[atrs.length - 1] || Math.max(1e-6, (rawCandles[0].high - rawCandles[0].low));

  if (chartType === "renko") {
    const bricks = [];
    let refPrice = rawCandles[0].close;
    let dir = 0;
    let accVol = 0;
    for (let i = 0; i < rawCandles.length; i++) {
      const c = rawCandles[i];
      accVol += volByTime.get(c.time) || 0;
      const diff = c.close - refPrice;
      if (dir >= 0 && diff >= boxSize) {
        const steps = Math.floor(diff / boxSize);
        for (let s = 0; s < steps; s++) {
          const o = refPrice;
          const cl = o + boxSize;
          bricks.push({ time: c.time, open: o, high: cl, low: o, close: cl, volume: s === steps - 1 ? accVol : 0 });
          refPrice = cl;
        }
        dir = 1;
        accVol = 0;
      } else if (dir <= 0 && diff <= -boxSize) {
        const steps = Math.floor(Math.abs(diff) / boxSize);
        for (let s = 0; s < steps; s++) {
          const o = refPrice;
          const cl = o - boxSize;
          bricks.push({ time: c.time, open: o, high: o, low: cl, close: cl, volume: s === steps - 1 ? accVol : 0 });
          refPrice = cl;
        }
        dir = -1;
        accVol = 0;
      } else if (dir === 1 && diff <= -2 * boxSize) {
        const steps = Math.floor(Math.abs(diff) / boxSize) - 1;
        refPrice -= boxSize;
        for (let s = 0; s < steps; s++) {
          const o = refPrice;
          const cl = o - boxSize;
          bricks.push({ time: c.time, open: o, high: o, low: cl, close: cl, volume: s === steps - 1 ? accVol : 0 });
          refPrice = cl;
        }
        dir = -1;
        accVol = 0;
      } else if (dir === -1 && diff >= 2 * boxSize) {
        const steps = Math.floor(diff / boxSize) - 1;
        refPrice += boxSize;
        for (let s = 0; s < steps; s++) {
          const o = refPrice;
          const cl = o + boxSize;
          bricks.push({ time: c.time, open: o, high: cl, low: o, close: cl, volume: s === steps - 1 ? accVol : 0 });
          refPrice = cl;
        }
        dir = 1;
        accVol = 0;
      }
    }
    if (bricks.length === 0) return { candles: rawCandles.slice(-2), volumes: (rawVolumes || []).slice(-2) };
    const norm = makeUniqueAscendingTimes(bricks);
    return {
      candles: norm.map(({ time, open, high, low, close }) => ({ time, open, high, low, close })),
      volumes: norm.map(b => ({
        time: b.time,
        value: b.volume,
        color: b.close >= b.open ? "rgba(38, 166, 154, 0.55)" : "rgba(239, 83, 80, 0.55)"
      }))
    };
  }

  if (chartType === "line_break") {
    const nLines = Math.max(2, Math.min(10, parseInt(params.lineBreakCount || 3, 10)));
    const lines = [];
    const first = rawCandles[0];
    lines.push({
      time: first.time,
      open: first.open,
      close: first.close,
      high: Math.max(first.open, first.close),
      low: Math.min(first.open, first.close),
      volume: volByTime.get(first.time) || 0
    });
    let accVol = 0;
    for (let i = 1; i < rawCandles.length; i++) {
      const c = rawCandles[i];
      accVol += volByTime.get(c.time) || 0;
      const prev = lines[lines.length - 1];
      const isUp = prev.close >= prev.open;
      const recent = lines.slice(-nLines);
      const maxHigh = Math.max(...recent.map(x => Math.max(x.open, x.close)));
      const minLow = Math.min(...recent.map(x => Math.min(x.open, x.close)));
      if (isUp) {
        if (c.close > prev.close) {
          lines.push({ time: c.time, open: prev.close, close: c.close, high: c.close, low: prev.close, volume: accVol });
          accVol = 0;
        } else if (c.close < minLow) {
          lines.push({ time: c.time, open: prev.open, close: c.close, high: prev.open, low: c.close, volume: accVol });
          accVol = 0;
        }
      } else {
        if (c.close < prev.close) {
          lines.push({ time: c.time, open: prev.close, close: c.close, high: prev.close, low: c.close, volume: accVol });
          accVol = 0;
        } else if (c.close > maxHigh) {
          lines.push({ time: c.time, open: prev.open, close: c.close, high: c.close, low: prev.open, volume: accVol });
          accVol = 0;
        }
      }
    }
    const norm = makeUniqueAscendingTimes(lines);
    return {
      candles: norm.map(({ time, open, high, low, close }) => ({ time, open, high, low, close })),
      volumes: norm.map(b => ({
        time: b.time,
        value: b.volume,
        color: b.close >= b.open ? "rgba(38, 166, 154, 0.55)" : "rgba(239, 83, 80, 0.55)"
      }))
    };
  }

  if (chartType === "kagi") {
    const revAmt = Math.max(boxSize * 1.5, rawCandles[0].close * ((params.kagiReversalPct || 1.0) / 100));
    const segs = [];
    let dir = 0;
    let pivotStart = rawCandles[0].close;
    let extreme = pivotStart;
    let accVol = 0;
    for (let i = 1; i < rawCandles.length; i++) {
      const c = rawCandles[i];
      accVol += volByTime.get(c.time) || 0;
      if (dir === 0) {
        if (c.close - pivotStart >= revAmt) { dir = 1; extreme = c.close; }
        else if (pivotStart - c.close >= revAmt) { dir = -1; extreme = c.close; }
      } else if (dir === 1) {
        if (c.close > extreme) extreme = c.close;
        else if (extreme - c.close >= revAmt) {
          segs.push({ time: c.time, open: pivotStart, close: extreme, high: extreme, low: pivotStart, volume: accVol });
          pivotStart = extreme;
          extreme = c.close;
          dir = -1;
          accVol = 0;
        }
      } else {
        if (c.close < extreme) extreme = c.close;
        else if (c.close - extreme >= revAmt) {
          segs.push({ time: c.time, open: pivotStart, close: extreme, high: pivotStart, low: extreme, volume: accVol });
          pivotStart = extreme;
          extreme = c.close;
          dir = 1;
          accVol = 0;
        }
      }
    }
    const lastC = rawCandles[rawCandles.length - 1];
    segs.push({
      time: lastC.time,
      open: pivotStart,
      close: extreme,
      high: Math.max(pivotStart, extreme),
      low: Math.min(pivotStart, extreme),
      volume: accVol
    });
    const norm = makeUniqueAscendingTimes(segs);
    return {
      candles: norm.map(({ time, open, high, low, close }) => ({ time, open, high, low, close })),
      volumes: norm.map(b => ({
        time: b.time,
        value: b.volume,
        color: b.close >= b.open ? "rgba(38, 166, 154, 0.55)" : "rgba(239, 83, 80, 0.55)"
      }))
    };
  }

  if (chartType === "pnf") {
    const revBoxes = Math.max(2, parseInt(params.pnfReversalBoxes || 3, 10));
    const cols = [];
    let colDir = 0;
    let colLow = Math.floor(rawCandles[0].close / boxSize) * boxSize;
    let colHigh = colLow + boxSize;
    let accVol = 0;
    for (let i = 1; i < rawCandles.length; i++) {
      const c = rawCandles[i];
      accVol += volByTime.get(c.time) || 0;
      if (colDir === 0) {
        if (c.high >= colHigh + boxSize) {
          colDir = 1;
          colHigh = Math.floor(c.high / boxSize) * boxSize;
        } else if (c.low <= colLow - boxSize) {
          colDir = -1;
          colLow = Math.ceil(c.low / boxSize) * boxSize;
        }
      } else if (colDir === 1) {
        if (c.high >= colHigh + boxSize) {
          colHigh = Math.floor(c.high / boxSize) * boxSize;
        } else if (c.low <= colHigh - revBoxes * boxSize) {
          cols.push({ time: c.time, open: colLow, close: colHigh, high: colHigh, low: colLow, volume: accVol });
          colDir = -1;
          colHigh = colHigh - boxSize;
          colLow = Math.ceil(c.low / boxSize) * boxSize;
          accVol = 0;
        }
      } else {
        if (c.low <= colLow - boxSize) {
          colLow = Math.ceil(c.low / boxSize) * boxSize;
        } else if (c.high >= colLow + revBoxes * boxSize) {
          cols.push({ time: c.time, open: colHigh, close: colLow, high: colHigh, low: colLow, volume: accVol });
          colDir = 1;
          colLow = colLow + boxSize;
          colHigh = Math.floor(c.high / boxSize) * boxSize;
          accVol = 0;
        }
      }
    }
    const lastC = rawCandles[rawCandles.length - 1];
    cols.push({
      time: lastC.time,
      open: colDir >= 0 ? colLow : colHigh,
      close: colDir >= 0 ? colHigh : colLow,
      high: colHigh,
      low: colLow,
      volume: accVol
    });
    const norm = makeUniqueAscendingTimes(cols);
    return {
      candles: norm.map(({ time, open, high, low, close }) => ({ time, open, high, low, close })),
      volumes: norm.map(b => ({
        time: b.time,
        value: b.volume,
        color: b.close >= b.open ? "rgba(38, 166, 154, 0.55)" : "rgba(239, 83, 80, 0.55)"
      }))
    };
  }

  if (chartType === "range") {
    const rSize = Math.max(1e-6, boxSize * 1.2);
    const bars = [];
    let cur = {
      time: rawCandles[0].time,
      open: rawCandles[0].open,
      high: rawCandles[0].open,
      low: rawCandles[0].open,
      close: rawCandles[0].open,
      volume: 0
    };
    for (let i = 0; i < rawCandles.length; i++) {
      const c = rawCandles[i];
      cur.volume += volByTime.get(c.time) || 0;
      const pts = [c.open, c.high, c.low, c.close];
      for (const p of pts) {
        const nextH = Math.max(cur.high, p);
        const nextL = Math.min(cur.low, p);
        if (nextH - nextL >= rSize) {
          if (p >= cur.open) {
            cur.high = cur.low + rSize;
            cur.close = cur.high;
          } else {
            cur.low = cur.high - rSize;
            cur.close = cur.low;
          }
          bars.push({ ...cur, time: c.time });
          cur = { time: c.time, open: cur.close, high: Math.max(cur.close, p), low: Math.min(cur.close, p), close: p, volume: 0 };
        } else {
          cur.high = nextH;
          cur.low = nextL;
          cur.close = p;
        }
      }
    }
    bars.push(cur);
    const norm = makeUniqueAscendingTimes(bars);
    return {
      candles: norm.map(({ time, open, high, low, close }) => ({ time, open, high, low, close })),
      volumes: norm.map(b => ({
        time: b.time,
        value: b.volume,
        color: b.close >= b.open ? "rgba(38, 166, 154, 0.55)" : "rgba(239, 83, 80, 0.55)"
      }))
    };
  }

  return { candles: rawCandles, volumes: rawVolumes || [] };
}

function applyActiveChartTypeTransform(fitRange = false) {
  const baseCandles = state.replayActive
    ? (state.rawFullCandles || state.fullCandles).slice(0, state.replayIndex + 1)
    : (state.rawFullCandles || state.fullCandles);
  const baseVolumes = state.replayActive
    ? (state.rawFullVolumes || state.fullVolumes).slice(0, state.replayIndex + 1)
    : (state.rawFullVolumes || state.fullVolumes);

  const transformed = transformCandlesByChartType(baseCandles, baseVolumes, state.chartType);
  state.candles = transformed.candles;
  state.volumes = transformed.volumes;

  candleSeries.setData(state.candles);
  if (typeof applyActiveChartSeriesType === "function") applyActiveChartSeriesType(state.candles);
  volumeSeries.setData(state.volumes);

  const vmaVals = calcSMA(state.volumes.map(v => v.value), state.volMaLength);
  const vmaSeriesData = state.volumes.map((v, i) => ({ time: v.time, value: vmaVals[i] })).filter(x => x.value !== null);
  volumeMASeries.applyOptions({ visible: state.volMaVisible, color: state.volMaColor });
  volumeMASeries.setData(vmaSeriesData);

  const activeDef = savedChartTypes.find(x => x.id === state.chartType);
  const typeTag = state.chartType && state.chartType !== "candles" ? ` (${activeDef?.label || state.chartType})` : "";
  document.getElementById("bar-count-badge").textContent = `${state.candles.length.toLocaleString("tr-TR")} Mum${typeTag}`;

  if (state.candles.length > 0) {
    if (fitRange) {
      const visibleCount = Math.min(180, state.candles.length);
      chart.timeScale().setVisibleLogicalRange({ from: state.candles.length - visibleCount, to: state.candles.length + 5 });
    }
    const last = state.candles[state.candles.length - 1];
    updateOhlcLegend(last, state.volumes[state.volumes.length - 1]?.value, vmaVals[vmaVals.length - 1]);
  }
  if (typeof rebuildAllIndicators === "function") rebuildAllIndicators();
}

function setActiveChartType(typeId) {
  state.chartType = typeId;
  localStorage.setItem("fh_active_chart_type", typeId);
  renderChartTypesBar();
  renderChartTypeDropdownMenu();
  applyActiveChartTypeTransform(false);
}

window.toggleChartTypeStar = function(e, typeId) {
  e.stopPropagation();
  const item = savedChartTypes.find(x => x.id === typeId);
  if (!item) return;
  item.starred = !item.starred;
  localStorage.setItem("fh_chart_types", JSON.stringify(savedChartTypes));
  renderChartTypesBar();
  renderChartTypeDropdownMenu();
};

function renderChartTypesBar() {
  const bar = document.getElementById("starred-ctype-bar");
  const mobDrawerCtBar = document.getElementById("mob-star-ctype-list");
  const menuBtn = document.getElementById("open-ctype-menu-btn");
  const activeItem = savedChartTypes.find(x => x.id === state.chartType) || savedChartTypes[0];
  if (menuBtn && activeItem) {
    const shortLbl = activeItem.id === "candles" ? "Mum" : (activeItem.id === "heikin_ashi" ? "HA" : activeItem.label);
    menuBtn.innerHTML = `<span style="display:inline-flex;align-items:center;gap:4px;">${CHART_TYPE_ICONS[activeItem.id] || "🕯"} <span class="ctype-desktop-lbl">${activeItem.label}</span><span class="ctype-mobile-lbl">${shortLbl}</span> ▾</span>`;
  }
  if (bar) bar.innerHTML = "";
  if (mobDrawerCtBar) mobDrawerCtBar.innerHTML = "";

  savedChartTypes.filter(t => t.starred).forEach(item => {
    const makeBtn = () => {
      const btn = document.createElement("button");
      btn.className = "tf-btn" + (state.chartType === item.id ? " active" : "");
      btn.title = item.label;
      btn.innerHTML = `<span style="display:inline-flex;align-items:center;gap:4px;">${CHART_TYPE_ICONS[item.id] || ""}<span>${item.id === "candles" ? "Mum" : (item.id === "heikin_ashi" ? "HA" : item.label)}</span></span>`;
      btn.addEventListener("click", () => setActiveChartType(item.id));
      return btn;
    };
    if (bar) bar.appendChild(makeBtn());
    if (mobDrawerCtBar) mobDrawerCtBar.appendChild(makeBtn());
  });
}

function renderChartTypeDropdownMenu() {
  const menu = document.getElementById("ctype-dropdown-menu");
  if (!menu) return;
  const rowsHtml = savedChartTypes.map(item => `
    <div class="ctype-menu-item ${state.chartType === item.id ? "active" : ""}" data-ctype-id="${item.id}">
      <div class="ctype-item-left">
        <span class="ctype-item-icon">${CHART_TYPE_ICONS[item.id] || ""}</span>
        <span>${item.label}</span>
      </div>
      <button type="button" class="ctype-star-btn ${item.starred ? "starred" : ""}" onclick="toggleChartTypeStar(event, '${item.id}')" title="Üst çubuğa sabitle">${item.starred ? "★" : "☆"}</button>
    </div>
  `).join("");

  const p = state.chartTypeParams;
  menu.innerHTML = `
    ${rowsHtml}
    <div class="ctype-params-footer" onclick="event.stopPropagation()">
      <div class="ctype-params-row"><span>ATR Periyodu (Renko/Aralık)</span><input type="number" id="ctype-atr-inp" min="2" max="100" value="${p.atrLen || 14}" /></div>
      <div class="ctype-params-row"><span>Çizgi Kesme Satır Sayısı</span><input type="number" id="ctype-lb-inp" min="2" max="10" value="${p.lineBreakCount || 3}" /></div>
    </div>
  `;

  menu.querySelectorAll(".ctype-menu-item").forEach(el => {
    el.addEventListener("click", () => {
      const id = el.getAttribute("data-ctype-id");
      setActiveChartType(id);
      menu.style.display = "none";
    });
  });

  menu.querySelector("#ctype-atr-inp")?.addEventListener("change", (e) => {
    state.chartTypeParams.atrLen = Math.max(2, parseInt(e.target.value, 10) || 14);
    localStorage.setItem("fh_chart_type_params", JSON.stringify(state.chartTypeParams));
    applyActiveChartTypeTransform(false);
  });
  menu.querySelector("#ctype-lb-inp")?.addEventListener("change", (e) => {
    state.chartTypeParams.lineBreakCount = Math.max(2, parseInt(e.target.value, 10) || 3);
    localStorage.setItem("fh_chart_type_params", JSON.stringify(state.chartTypeParams));
    applyActiveChartTypeTransform(false);
  });
}

document.getElementById("open-ctype-menu-btn")?.addEventListener("click", (e) => {
  e.stopPropagation();
  const menu = document.getElementById("ctype-dropdown-menu");
  if (!menu) return;
  const isOpen = menu.style.display === "flex";
  if (!isOpen) {
    renderChartTypeDropdownMenu();
    menu.style.display = "flex";
  } else {
    menu.style.display = "none";
  }
});

document.addEventListener("click", (e) => {
  const menu = document.getElementById("ctype-dropdown-menu");
  if (menu && menu.style.display === "flex" && !e.target.closest(".ctype-dropdown-wrap")) {
    menu.style.display = "none";
  }
});

renderChartTypesBar();

function updateOhlcLegend(bar, volVal, vmaVal, isHistoricalHover = false) {
  if (!bar) return;
  document.getElementById("leg-sym").textContent = state.symbol;
  document.getElementById("leg-tf").textContent = state.interval;
  document.getElementById("val-o").textContent = formatTrPrice(bar.open);
  document.getElementById("val-h").textContent = formatTrPrice(bar.high);
  document.getElementById("val-l").textContent = formatTrPrice(bar.low);
  document.getElementById("val-c").textContent = formatTrPrice(bar.close);
  if (volVal !== undefined) document.getElementById("val-v").textContent = formatCompactVol(volVal);
  if (vmaVal !== undefined && vmaVal !== null) document.getElementById("val-vma").textContent = formatCompactVol(vmaVal);

  const barIdx = state.candles.findIndex(c => c.time === bar.time);
  const prevBar = barIdx > 0 ? state.candles[barIdx - 1] : null;
  const baseRef = (state.type === "BIST")
    ? (prevBar && prevBar.close ? prevBar.close : (state.prevClose || bar.open))
    : bar.open;
  const diff = bar.close - baseRef;
  const pct = baseRef ? (diff / baseRef) * 100 : 0;
  const chgText = `${diff >= 0 ? "+" : ""}${formatTrPrice(diff)} (${pct >= 0 ? "+" : ""}${pct.toFixed(2).replace(".", ",")}%)`;
  const legChg = document.getElementById("leg-change");
  legChg.textContent = chgText;
  legChg.className = pct >= 0 ? "val-up" : "val-down";

  if (!isHistoricalHover) {
    const dailyRef = state.prevClose || state.refOpen || bar.open;
    const dailyDiff = bar.close - dailyRef;
    const dailyPct = dailyRef ? (dailyDiff / dailyRef) * 100 : 0;
    const dailyChgText = `${dailyDiff >= 0 ? "+" : ""}${formatTrPrice(dailyDiff)} (${dailyPct >= 0 ? "+" : ""}${dailyPct.toFixed(2).replace(".", ",")}%)`;

    const mobChg = document.getElementById("mobile-top-chg");
    if (mobChg) {
      mobChg.textContent = `${dailyPct >= 0 ? "+" : ""}${dailyPct.toFixed(2).replace(".", ",")}%`;
      mobChg.style.color = dailyPct >= 0 ? "#26a69a" : "#ef5350";
    }
    document.getElementById("detail-sym-name").textContent = state.symbol;
    document.getElementById("detail-price").textContent = formatTrPrice(bar.close);
    document.getElementById("detail-curr").textContent = state.type === "BIST" ? "TRY" : "USDT";
    const dChg = document.getElementById("detail-chg");
    dChg.textContent = dailyChgText;
    dChg.className = "detail-chg " + (dailyPct >= 0 ? "val-up" : "val-down");
    const dVol = state.activeDailyVol || volVal || 0;
    document.getElementById("detail-vol-val").textContent = formatCompactVol(dVol);
    document.getElementById("detail-avg-vol-val").textContent = formatCompactVol(state.activeAvgDailyVol30 || dVol * 0.85);
  }
}

chart.subscribeCrosshairMove(param => {
  if (!param || !param.time || !state.candles.length) {
    const last = state.candles[state.candles.length - 1];
    const lastV = state.volumes[state.volumes.length - 1]?.value;
    if (last) updateOhlcLegend(last, lastV, null, false);
    if (typeof renderIndicatorsLegend === "function") renderIndicatorsLegend(null);
    if (typeof renderCompareLegend === "function") renderCompareLegend(null);
    return;
  }
  const bar = param.seriesData.get(candleSeries);
  const vBar = param.seriesData.get(volumeSeries);
  const vmaBar = param.seriesData.get(volumeMASeries);
  const lastCandleTime = state.candles[state.candles.length - 1]?.time;
  const isHistorical = bar && bar.time !== lastCandleTime;

  if (bar) updateOhlcLegend(bar, vBar?.value, vmaBar?.value, isHistorical);
  if (typeof renderIndicatorsLegend === "function") renderIndicatorsLegend(param.time);
  if (typeof renderCompareLegend === "function") renderCompareLegend(param.time);
});

async function loadChartData(isLivePoll = false) {
  if (state.replayActive && isLivePoll) return;
  if (isLivePoll && isChartFetching) return;

  const isCrypto = state.type === "CRYPTO" || state.symbol.toUpperCase().endsWith("USDT") || state.symbol.toUpperCase().endsWith(".P");
  if (isLivePoll && !isCrypto) {
    const nowMs = Date.now();
    if (window._lastNonCryptoPollMs && (nowMs - window._lastNonCryptoPollMs) < 45000) return;
    window._lastNonCryptoPollMs = nowMs;
  }

  const seq = ++state.loadSeqId;
  isChartFetching = true;

  if (!isLivePoll) {
    document.getElementById("current-symbol-label").textContent = state.symbol;
    if (state.loadedSymbol !== state.symbol) {
      state.drawings = JSON.parse(localStorage.getItem(`fh_drawings_${state.symbol}`) || "[]");
      state.selectedDrawIdx = -1;
      if (typeof updateFloatingBar === "function") updateFloatingBar();
    }
  }

  try {
    const canFastPoll = isLivePoll && isCrypto && state.fullCandles.length > 0 && state.loadedSymbol === state.symbol;
    const data = await fetchStaticKlinesUnified(state.symbol, state.interval, state.type, canFastPoll);
    if (seq !== state.loadSeqId || !data || !data.candles) return;

    if (canFastPoll && Array.isArray(data.candles) && data.candles.length > 0) {
      if (!state.rawFullCandles) state.rawFullCandles = [...state.fullCandles];
      if (!state.rawFullVolumes) state.rawFullVolumes = [...state.fullVolumes];
      const prevLastTime = state.rawFullCandles[state.rawFullCandles.length - 1].time;
      let newBarOpened = false;

      data.candles.forEach(c => {
        if (c.time === prevLastTime) {
          state.rawFullCandles[state.rawFullCandles.length - 1] = c;
          if (state.chartType === "candles") candleSeries.update(c);
        } else if (c.time > prevLastTime) {
          state.rawFullCandles.push(c);
          if (state.rawFullCandles.length > 10000) state.rawFullCandles.shift();
          if (state.chartType === "candles") candleSeries.update(c);
          newBarOpened = true;
        }
      });

      (data.volumes || []).forEach(v => {
        const lastV = state.rawFullVolumes[state.rawFullVolumes.length - 1];
        if (lastV && v.time === lastV.time) {
          state.rawFullVolumes[state.rawFullVolumes.length - 1] = v;
          if (state.chartType === "candles") volumeSeries.update(v);
        } else if (!lastV || v.time > lastV.time) {
          state.rawFullVolumes.push(v);
          if (state.rawFullVolumes.length > 10000) state.rawFullVolumes.shift();
          if (state.chartType === "candles") volumeSeries.update(v);
        }
      });

      if (state.chartType && state.chartType !== "candles") {
        applyActiveChartTypeTransform(false);
        if (typeof evaluateAllAlarms === "function") evaluateAllAlarms();
        if (typeof updateVwapAndBistLimits === "function") updateVwapAndBistLimits();
        if (typeof updateBrowserTabTitle === "function") updateBrowserTabTitle();
        return;
      }

      state.fullCandles = state.rawFullCandles;
      state.fullVolumes = state.rawFullVolumes;
      state.candles = state.fullCandles;
      state.volumes = state.fullVolumes;
      if (state.volumes.length >= state.volMaLength) {
        const sliceSum = state.volumes.slice(-state.volMaLength).reduce((acc, x) => acc + (x.value || 0), 0);
        const lastVma = sliceSum / state.volMaLength;
        volumeMASeries.update({ time: state.volumes[state.volumes.length - 1].time, value: lastVma });
      }
      if (data.daily_volume !== null && data.daily_volume !== undefined) state.activeDailyVol = data.daily_volume;

      const lastC = state.candles[state.candles.length - 1];
      const lastVol = state.volumes[state.volumes.length - 1]?.value;
      updateOhlcLegend(lastC, lastVol);

      if (newBarOpened && typeof rebuildAllIndicators === "function") {
        rebuildAllIndicators();
      }
      if (typeof evaluateAllAlarms === "function") evaluateAllAlarms();
      if (typeof updateVwapAndBistLimits === "function") updateVwapAndBistLimits();
      if (typeof updateBrowserTabTitle === "function") updateBrowserTabTitle();
      return;
    }

    state.rawFullCandles = data.candles || [];
    state.rawFullVolumes = data.volumes || [];
    state.fullCandles = state.rawFullCandles;
    state.fullVolumes = state.rawFullVolumes;
    state.refOpen = data.ref_open;
    if (data.prev_close) state.prevClose = data.prev_close;
    if (data.daily_volume !== null && data.daily_volume !== undefined) state.activeDailyVol = data.daily_volume;
    state.loadedSymbol = state.symbol;

    if (state.rawFullCandles.length > 0) {
      const lastPrice = state.rawFullCandles[state.rawFullCandles.length - 1].close;
      candleSeries.applyOptions({
        priceFormat: getPriceFormat(state.symbol, lastPrice, state.type)
      });
    }

    if (openRefLine) { try { candleSeries.removePriceLine(openRefLine); } catch (_) {} openRefLine = null; }
    if (state.refOpen && chartSettings.openRefLineVisible !== false) {
      openRefLine = candleSeries.createPriceLine({
        price: state.refOpen, color: "#787b86", lineWidth: 1, lineStyle: 2, axisLabelVisible: true, title: "Açılış"
      });
    }

    applyActiveChartTypeTransform(!isLivePoll);
    if (typeof resizeChart === "function") resizeChart();
    if (!isLivePoll && state.compareSymbol) {
      toggleCompareSymbol(state.compareSymbol, state.compareType, true);
    }
    if (typeof evaluateAllAlarms === "function") evaluateAllAlarms();
    if (typeof updateVwapAndBistLimits === "function") updateVwapAndBistLimits();
    if (typeof updateBrowserTabTitle === "function") updateBrowserTabTitle();
  } catch (err) {
    console.error("Veri yükleme hatası:", err);
  } finally {
    if (seq === state.loadSeqId) isChartFetching = false;
  }
}

const replayBar = document.getElementById("replay-bar");
const replayBanner = document.getElementById("replay-banner");
document.getElementById("toggle-replay-mode")?.addEventListener("click", () => {
  if (state.replayActive) { exitReplayMode(); return; }
  state.replayActive = true;
  state.replaySelecting = true;
  document.getElementById("toggle-replay-mode").classList.add("active");
  replayBanner.style.display = "block";
  replayBar.classList.add("visible");
  if (typeof renderDrawings === "function") renderDrawings();
});

chartContainer.addEventListener("click", (e) => {
  if (!state.replaySelecting || state.fullCandles.length === 0) return;
  const rect = chartContainer.getBoundingClientRect();
  const logical = chart.timeScale().coordinateToLogical(e.clientX - rect.left);
  if (logical === null) return;
  state.replayIndex = Math.max(10, Math.min(state.fullCandles.length - 1, Math.round(logical)));
  state.replaySelecting = false;
  replayBanner.style.display = "none";
  applyReplaySlice();
});

function applyReplaySlice() {
  const baseArr = state.rawFullCandles || state.fullCandles;
  document.getElementById("replay-progress").textContent = `${state.replayIndex + 1} / ${baseArr.length}`;
  try { applyActiveChartTypeTransform(false); } catch (_) {}
}

function exitReplayMode() {
  state.replayActive = false; state.replaySelecting = false; state.replayPlaying = false;
  if (state.replayTimer) clearInterval(state.replayTimer);
  document.getElementById("toggle-replay-mode")?.classList.remove("active");
  replayBanner.style.display = "none";
  replayBar.classList.remove("visible");
  try { applyActiveChartTypeTransform(false); } catch (_) {}
}

document.getElementById("replay-exit-btn")?.addEventListener("click", exitReplayMode);
document.getElementById("replay-step-btn")?.addEventListener("click", () => {
  if (state.replayIndex < state.fullCandles.length - 1) { state.replayIndex++; applyReplaySlice(); }
});
document.getElementById("replay-play-btn")?.addEventListener("click", (e) => {
  state.replayPlaying = !state.replayPlaying;
  e.currentTarget.textContent = state.replayPlaying ? "⏸ Duraklat" : "▶ Oynat";
  if (state.replayPlaying) {
    const spd = parseInt(document.getElementById("replay-speed").value, 10) || 500;
    state.replayTimer = setInterval(() => {
      if (state.replayIndex < state.fullCandles.length - 1) { state.replayIndex++; applyReplaySlice(); }
      else { clearInterval(state.replayTimer); state.replayPlaying = false; e.currentTarget.textContent = "▶ Oynat"; }
    }, spd);
  } else if (state.replayTimer) clearInterval(state.replayTimer);
});

function loadWatchlists() {
  try {
    const saved = JSON.parse(localStorage.getItem("fh_watchlists_backup") || "null");
    if (saved && saved.lists && Object.keys(saved.lists).length > 0) {
      state.watchlists = saved;
    } else {
      state.watchlists = JSON.parse(JSON.stringify(DEFAULT_STATIC_WATCHLISTS));
      persistWatchlists();
    }
  } catch (_) {
    state.watchlists = JSON.parse(JSON.stringify(DEFAULT_STATIC_WATCHLISTS));
  }
  renderWatchlistSelect();
  renderWatchlistHeaderRow();
  renderWatchlistItems();
  refreshWatchlistQuotes(true);
}

function persistWatchlists() {
  if (!state.watchlists) return;
  localStorage.setItem("fh_watchlists_backup", JSON.stringify(state.watchlists));
}

function renderWatchlistSelect() {
  const sel = document.getElementById("wl-select");
  if (!sel || !state.watchlists) return;
  sel.innerHTML = "";
  Object.keys(state.watchlists.lists).forEach(name => {
    const opt = document.createElement("option");
    opt.value = name; opt.textContent = name;
    if (name === state.watchlists.active_list) opt.selected = true;
    sel.appendChild(opt);
  });
}

document.getElementById("wl-select")?.addEventListener("change", (e) => {
  state.watchlists.active_list = e.target.value;
  persistWatchlists();
  renderWatchlistItems();
});

document.getElementById("new-list-btn")?.addEventListener("click", () => {
  const name = prompt("Yeni izleme listesi adı:");
  if (!name || !name.trim()) return;
  state.watchlists.lists[name.trim()] = [];
  state.watchlists.active_list = name.trim();
  persistWatchlists(); renderWatchlistSelect(); renderWatchlistItems();
});

function renderWatchlistItems() {
  const container = document.getElementById("wl-items");
  if (!container || !state.watchlists) return;
  renderWatchlistHeaderRow();
  const activeName = state.watchlists.active_list;
  const items = state.watchlists.lists[activeName] || [];
  container.innerHTML = "";

  const tpl = getWatchlistGridTemplate();
  const flagColors = { red: "#ef5350", blue: "#2962ff", green: "#26a69a", orange: "#ff9800", none: "transparent" };

  items.forEach((item, idx) => {
    if (state.filterStar && !item.starred) return;
    if (state.filterFlag && item.flag !== state.filterFlag) return;
    if (state.filterCategory === "BIST" && item.type !== "BIST") return;
    if (state.filterCategory === "CRYPTO" && item.type === "BIST") return;

    const row = document.createElement("div");
    row.className = "wl-row" + (item.symbol.toUpperCase() === state.symbol.toUpperCase() ? " active-sym" : "");
    row.style.gridTemplateColumns = tpl;

    const lastVal = item.last !== undefined ? Number(item.last) : null;
    const chg = Number(item.change || 0);
    const prevVal = item.prev_close ? Number(item.prev_close) : (lastVal && chg !== -100 ? lastVal / (1 + chg / 100) : null);
    const diffVal = (lastVal !== null && prevVal !== null) ? (lastVal - prevVal) : 0;
    const volVal = Number(item.daily_volume || 0);
    const vederVal = (lastVal !== null && volVal > 0) ? (lastVal * volVal) : 0;
    const chgCls = chg >= 0 ? "val-up" : "val-down";
    const bgAvatar = item.type === "BIST" ? "#2962ff" : (item.type === "CRYPTO" ? "#ff9800" : "#26a69a");

    row.innerHTML = `
      <div class="row-ribbon" style="background:${flagColors[item.flag || "none"]}; border:1px solid #363a45;"></div>
      <div class="sym-avatar" style="background:${bgAvatar};">${item.symbol.slice(0, 2)}</div>
      <div class="sym-name-cell"><span class="sym-ticker">${item.symbol}</span><span class="status-dot open"></span></div>
      ${wlColsState.last ? `<div style="text-align:right; color:#fff; font-variant-numeric:tabular-nums;">${lastVal !== null ? formatTrPrice(lastVal, item.symbol, item.type) : "-"}</div>` : ""}
      ${wlColsState.diff ? `<div class="${chgCls}" style="text-align:right; font-size:11px; font-variant-numeric:tabular-nums;">${lastVal !== null ? `${diffVal >= 0 ? "+" : ""}${formatTrPrice(diffVal, item.symbol, item.type)}` : "-"}</div>` : ""}
      ${wlColsState.chgPct ? `<div class="${chgCls}" style="text-align:right; font-weight:700;">${chg >= 0 ? "+" : ""}${chg.toFixed(2).replace(".", ",")}%</div>` : ""}
      ${wlColsState.vol ? `<div style="text-align:right; color:var(--text-muted); font-size:11px;">${formatCompactVol(volVal)}</div>` : ""}
      ${wlColsState.veder ? `<div style="text-align:right; color:#90caf9; font-size:11px;" title="Son Fiyat × Hacim">${formatCompactVol(vederVal)}</div>` : ""}
      <span class="wl-del-btn" style="color:var(--text-muted); text-align:center;" title="Listeden Çıkar">×</span>
    `;

    row.addEventListener("click", (e) => {
      if (e.target.classList.contains("wl-del-btn")) {
        items.splice(idx, 1); persistWatchlists(); renderWatchlistItems(); return;
      }
      if (e.target.classList.contains("row-ribbon")) {
        const order = ["none", "red", "blue", "green", "orange"];
        item.flag = order[(order.indexOf(item.flag || "none") + 1) % order.length];
        persistWatchlists(); renderWatchlistItems(); return;
      }
      state.symbol = item.symbol;
      state.type = item.type || "CRYPTO";
      if (item.prev_close) state.prevClose = item.prev_close;
      renderWatchlistItems();
      loadChartData(false);
    });

    row.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      let ctxMenu = document.getElementById("wl-row-context-menu");
      if (!ctxMenu) {
        ctxMenu = document.createElement("div");
        ctxMenu.id = "wl-row-context-menu";
        ctxMenu.className = "wl-col-menu";
        document.body.appendChild(ctxMenu);
        document.addEventListener("click", () => ctxMenu.classList.remove("visible"));
      }
      const isComparing = state.compareSymbol === item.symbol;
      ctxMenu.innerHTML = `
        <div class="wl-col-opt" id="wl-ctx-compare"><span>${isComparing ? "✕ Karşılaştırmayı Kaldır" : "📈 Grafikte Karşılaştır"}</span></div>
        <div class="wl-col-opt" id="wl-ctx-star"><span>${item.starred ? "☆ Favoriden Çıkar" : "★ Favoriye Ekle"}</span></div>
      `;
      ctxMenu.querySelector("#wl-ctx-compare").addEventListener("click", () => {
        toggleCompareSymbol(item.symbol, item.type);
        ctxMenu.classList.remove("visible");
      });
      ctxMenu.querySelector("#wl-ctx-star").addEventListener("click", () => {
        item.starred = !item.starred;
        persistWatchlists();
        renderWatchlistItems();
        ctxMenu.classList.remove("visible");
      });
      ctxMenu.style.left = `${Math.max(10, e.clientX - 165)}px`;
      ctxMenu.style.top = `${e.clientY}px`;
      ctxMenu.classList.add("visible");
    });

    container.appendChild(row);
  });
}

let lastNonCryptoQuoteRefreshMs = 0;

async function refreshWatchlistQuotes(forceAll = false) {
  if (isQuotesFetching || !state.watchlists) return;
  isQuotesFetching = true;
  try {
    const uniqueItems = new Map();
    Object.values(state.watchlists.lists).forEach(list => {
      list.forEach(item => uniqueItems.set(item.symbol.toUpperCase(), item));
    });
    if (!uniqueItems.has(state.symbol.toUpperCase())) {
      uniqueItems.set(state.symbol.toUpperCase(), { symbol: state.symbol, type: state.type });
    }

    const cryptoSyms = [];
    const nonCryptoSyms = [];
    uniqueItems.forEach((item, sym) => {
      if (item.type === "CRYPTO" || sym.endsWith("USDT") || sym.endsWith(".P")) {
        cryptoSyms.push(sym);
      } else {
        nonCryptoSyms.push(item);
      }
    });

    const quotes = {};

    if (cryptoSyms.length > 0) {
      const hasFutures = cryptoSyms.some(s => s.endsWith(".P"));
      const hasSpot = cryptoSyms.some(s => !s.endsWith(".P"));
      const [futArr, spotArr] = await Promise.all([
        hasFutures ? safeFetchJson("https://fapi.binance.com/fapi/v1/ticker/24hr").catch(() => []) : Promise.resolve([]),
        hasSpot ? safeFetchJson("https://api.binance.com/api/v3/ticker/24hr").catch(() => []) : Promise.resolve([])
      ]);
      const futMap = new Map(Array.isArray(futArr) ? futArr.map(x => [x.symbol, x]) : []);
      const spotMap = new Map(Array.isArray(spotArr) ? spotArr.map(x => [x.symbol, x]) : []);

      await Promise.all(cryptoSyms.map(async (sym) => {
        const isFut = sym.endsWith(".P");
        const clean = isFut ? sym.slice(0, -2) : sym;
        const tick = isFut ? futMap.get(clean) : spotMap.get(clean);
        if (!tick) return;
        const last = parseFloat(tick.lastPrice);
        let dailyVol = parseFloat(tick.volume || 0);
        let prevClose = parseFloat(tick.openPrice || last);
        let chgPct = parseFloat(tick.priceChangePercent || 0);

        if (state.cryptoMode === "TR03") {
          try {
            const kUrl = isFut
              ? "https://fapi.binance.com/fapi/v1/klines?symbol=" + clean + "&interval=1d&limit=1"
              : "https://api.binance.com/api/v3/klines?symbol=" + clean + "&interval=1d&limit=1";
            const kArr = await safeFetchJson(kUrl);
            if (Array.isArray(kArr) && kArr[0]) {
              prevClose = parseFloat(kArr[0][1]);
              dailyVol = parseFloat(kArr[0][5] || dailyVol);
              chgPct = prevClose ? ((last - prevClose) / prevClose) * 100 : chgPct;
            }
          } catch (_) {}
        }
        quotes[sym] = { last, change: chgPct, daily_volume: dailyVol, prev_close: prevClose };
      }));
    }

    const nowMs = Date.now();
    if (nonCryptoSyms.length > 0 && (forceAll || (nowMs - lastNonCryptoQuoteRefreshMs) > 45000)) {
      lastNonCryptoQuoteRefreshMs = nowMs;
      await Promise.all(nonCryptoSyms.map(async (item) => {
        try {
          const ySym = mapSymbolToYahoo(item.symbol, item.type);
          const url1 = "https://query1.finance.yahoo.com/v8/finance/chart/" + encodeURIComponent(ySym) + "?interval=1d&range=5d";
          const json = await fetchJsonWithCorsProxy(url1);
          const res0 = json?.chart?.result?.[0];
          const meta = res0?.meta;
          if (meta && meta.regularMarketPrice != null) {
            const last = Number(meta.regularMarketPrice);
            const closes = res0?.indicators?.quote?.[0]?.close?.filter(x => x != null) || [];
            const prev = Number(meta.chartPreviousClose || meta.previousClose || (closes.length > 1 ? closes[closes.length - 2] : last));
            const chg = prev ? ((last - prev) / prev) * 100 : 0;
            const vols = res0?.indicators?.quote?.[0]?.volume?.filter(x => x != null) || [];
            const dVol = Number(meta.regularMarketVolume || (vols.length ? vols[vols.length - 1] : 0));
            quotes[item.symbol.toUpperCase()] = {
              last,
              change: chg,
              daily_volume: dVol,
              prev_close: prev
            };
          }
        } catch (_) {}
      }));
    }

    Object.values(state.watchlists.lists).forEach(list => {
      list.forEach(item => {
        const q = quotes[item.symbol.toUpperCase()];
        if (q) {
          item.last = q.last;
          item.change = q.change;
          item.daily_volume = q.daily_volume;
          if (q.prev_close) item.prev_close = q.prev_close;
        }
      });
    });

    const activeQ = quotes[state.symbol.toUpperCase()];
    if (activeQ) {
      if (activeQ.prev_close) state.prevClose = activeQ.prev_close;
      if (activeQ.daily_volume !== undefined) state.activeDailyVol = activeQ.daily_volume;
    }
    if (state.candles && state.candles.length > 0) {
      const lastBar = state.candles[state.candles.length - 1];
      const lastVol = state.volumes[state.volumes.length - 1]?.value;
      updateOhlcLegend(lastBar, lastVol, null, false);
    }
    renderWatchlistItems();
    if (typeof updateVwapAndBistLimits === "function") updateVwapAndBistLimits();
    if (typeof updateBrowserTabTitle === "function") updateBrowserTabTitle();
  } catch (_) {
  } finally {
    isQuotesFetching = false;
  }
}

const searchModal = document.getElementById("search-modal");
const searchInput = document.getElementById("search-input");
document.getElementById("open-search-btn")?.addEventListener("click", () => {
  state.addToListMode = false; searchModal.style.display = "flex"; searchInput.focus(); runSymbolSearch("");
});
document.getElementById("add-sym-to-list-btn")?.addEventListener("click", () => {
  state.addToListMode = true; searchModal.style.display = "flex"; searchInput.focus(); runSymbolSearch("");
});
document.getElementById("close-search-btn")?.addEventListener("click", () => searchModal.style.display = "none");

let searchTimer = null;
searchInput?.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => runSymbolSearch(searchInput.value.trim()), 200);
});

searchInput?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const q = searchInput.value.trim().toUpperCase();
    if (!q) return;
    const firstPart = q.split("/")[0].trim();
    const guessedType = (firstPart.endsWith("USDT") || firstPart.endsWith(".P"))
      ? "CRYPTO"
      : (["XAUUSD", "XAGUSD", "USOIL", "UKOIL", "USDTRY", "EURTRY", "NDX", "SPX"].includes(firstPart) ? "COMMODITY" : "BIST");
    if (state.addToListMode && state.watchlists) {
      const activeList = state.watchlists.lists[state.watchlists.active_list];
      if (!activeList.some(x => x.symbol === q)) {
        activeList.push({ symbol: q, type: guessedType, flag: "none", starred: false });
        persistWatchlists(); renderWatchlistItems(); refreshWatchlistQuotes(true);
      }
    } else {
      state.symbol = q;
      state.type = guessedType;
      loadChartData(false);
    }
    searchModal.style.display = "none";
  }
});

async function ensureBinanceExchangeCatalog() {
  if (binanceFuturesSymbolsCache && binanceSpotSymbolsCache) return;
  try {
    const [fRes, sRes] = await Promise.all([
      safeFetchJson("https://fapi.binance.com/fapi/v1/exchangeInfo").catch(() => ({ symbols: [] })),
      safeFetchJson("https://api.binance.com/api/v3/exchangeInfo").catch(() => ({ symbols: [] }))
    ]);
    binanceFuturesSymbolsCache = (fRes.symbols || [])
      .filter(s => s.status === "TRADING" && s.quoteAsset === "USDT")
      .map(s => ({
        symbol: `${s.symbol}.P`,
        description: `${s.baseAsset}/USDT Perpetual`,
        exchange: "BINANCE FUTURES",
        type: "CRYPTO"
      }));
    binanceSpotSymbolsCache = (sRes.symbols || [])
      .filter(s => s.status === "TRADING" && s.quoteAsset === "USDT")
      .map(s => ({
        symbol: s.symbol,
        description: `${s.baseAsset}/USDT Spot`,
        exchange: "BINANCE SPOT",
        type: "CRYPTO"
      }));
  } catch (_) {
    binanceFuturesSymbolsCache = [];
    binanceSpotSymbolsCache = [];
  }
}

async function runSymbolSearch(q) {
  const box = document.getElementById("search-results");
  if (!box) return;
  const term = q.toUpperCase();
  if (term.length >= 2) {
    await ensureBinanceExchangeCatalog();
  }

  const combined = [...STATIC_SYMBOL_CATALOG];
  const seen = new Set(combined.map(x => x.symbol));
  (binanceFuturesSymbolsCache || []).forEach(x => { if (!seen.has(x.symbol)) { seen.add(x.symbol); combined.push(x); } });
  (binanceSpotSymbolsCache || []).forEach(x => { if (!seen.has(x.symbol)) { seen.add(x.symbol); combined.push(x); } });

  let list = term
    ? combined.filter(item => item.symbol.includes(term) || item.description.toUpperCase().includes(term)).slice(0, 40)
    : STATIC_SYMBOL_CATALOG.slice(0, 25);

  if (term && !list.some(x => x.symbol === term)) {
    const guessedType = (term.endsWith("USDT") || term.endsWith(".P")) ? "CRYPTO" : "BIST";
    list.unshift({
      symbol: term,
      description: `${term} (Doğrudan Aç / Listeye Ekle)`,
      exchange: guessedType,
      type: guessedType
    });
  }

  box.innerHTML = "";
  list.forEach(item => {
    const row = document.createElement("div");
    row.className = "search-item";
    row.innerHTML = `
      <div><strong style="color:#fff;">${item.symbol}</strong> <span style="color:var(--text-muted); font-size:11px;">${item.description}</span></div>
      <span class="badge-info">${item.exchange}</span>
    `;
    row.addEventListener("click", () => {
      if (state.addToListMode && state.watchlists) {
        const activeList = state.watchlists.lists[state.watchlists.active_list];
        if (!activeList.some(x => x.symbol === item.symbol)) {
          activeList.push({ symbol: item.symbol, type: item.type, flag: "none", starred: false });
          persistWatchlists(); renderWatchlistItems(); refreshWatchlistQuotes(true);
        }
      } else {
        state.symbol = item.symbol;
        state.type = item.type;
        loadChartData(false);
      }
      searchModal.style.display = "none";
    });
    box.appendChild(row);
  });
}

document.querySelectorAll(".range-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const bars = parseInt(btn.dataset.bars, 10) || 200;
    if (state.candles.length > 0) {
      chart.timeScale().setVisibleLogicalRange({ from: Math.max(0, state.candles.length - bars), to: state.candles.length + 5 });
    }
  });
});

document.getElementById("btn-scale-auto")?.addEventListener("click", fitChartDataAuto);
document.getElementById("btn-scale-log")?.addEventListener("click", () => { scaleState.mode = scaleState.mode === 1 ? 0 : 1; applyScaleOptions(); });
document.getElementById("btn-scale-pct")?.addEventListener("click", () => { scaleState.mode = scaleState.mode === 2 ? 0 : 2; applyScaleOptions(); });
document.getElementById("btn-scale-gear")?.addEventListener("click", (e) => {
  e.stopPropagation();
  document.getElementById("scale-context-menu").classList.toggle("visible");
});
document.addEventListener("click", (e) => {
  const menu = document.getElementById("scale-context-menu");
  const gear = document.getElementById("btn-scale-gear");
  if (menu && menu.classList.contains("visible") && !menu.contains(e.target) && e.target !== gear) {
    menu.classList.remove("visible");
  }
});
document.getElementById("sm-auto")?.addEventListener("click", () => {
  scaleState.autoScale = !scaleState.autoScale;
  applyScaleOptions();
  document.getElementById("scale-context-menu").classList.remove("visible");
});
document.getElementById("sm-invert")?.addEventListener("click", () => {
  scaleState.invertScale = !scaleState.invertScale;
  applyScaleOptions();
  document.getElementById("scale-context-menu").classList.remove("visible");
});
[0, 1, 2].forEach(m => {
  document.getElementById(`sm-mode-${m}`)?.addEventListener("click", () => {
    scaleState.mode = m;
    applyScaleOptions();
    document.getElementById("scale-context-menu").classList.remove("visible");
  });
});
document.getElementById("sm-reset")?.addEventListener("click", () => { fitChartDataAuto(); document.getElementById("scale-context-menu").classList.remove("visible"); });

document.getElementById("mode-tr03")?.addEventListener("click", () => {
  state.cryptoMode = "TR03";
  document.getElementById("mode-tr03").classList.add("active");
  document.getElementById("mode-24h").classList.remove("active");
  loadChartData(false); refreshWatchlistQuotes(true);
});
document.getElementById("mode-24h")?.addEventListener("click", () => {
  state.cryptoMode = "24H";
  document.getElementById("mode-24h").classList.add("active");
  document.getElementById("mode-tr03").classList.remove("active");
  loadChartData(false); refreshWatchlistQuotes(true);
});

document.getElementById("toggle-candles-eye")?.addEventListener("click", () => {
  state.candlesVisible = !state.candlesVisible;
  candleSeries.applyOptions({ visible: state.candlesVisible });
});
document.getElementById("toggle-vol-eye")?.addEventListener("click", () => {
  state.volVisible = !state.volVisible;
  volumeSeries.applyOptions({ visible: state.volVisible });
});
function refreshVolumeMaSeries() {
  const vmaVals = calcSMA(state.volumes.map(v => v.value), state.volMaLength);
  const vmaSeriesData = state.volumes.map((v, i) => ({ time: v.time, value: vmaVals[i] })).filter(x => x.value !== null);
  volumeMASeries.applyOptions({ visible: state.volMaVisible, color: state.volMaColor });
  volumeMASeries.setData(vmaSeriesData);
  const lastVol = state.volumes[state.volumes.length - 1]?.value;
  const lastVma = vmaVals[vmaVals.length - 1];
  const vmaEl = document.getElementById("val-vma");
  if (vmaEl) {
    vmaEl.style.display = state.volMaVisible ? "inline" : "none";
    vmaEl.style.color = state.volMaColor;
    if (lastVma !== null && lastVma !== undefined) vmaEl.textContent = formatCompactVol(lastVma);
  }
  if (lastVol !== undefined) document.getElementById("val-v").textContent = formatCompactVol(lastVol);
}

document.getElementById("open-vol-settings")?.addEventListener("click", () => {
  document.getElementById("input-ma-length").value = state.volMaLength;
  document.getElementById("input-ma-visible").checked = state.volMaVisible;
  document.getElementById("input-ma-color").value = state.volMaColor;
  document.getElementById("vol-settings-modal").style.display = "flex";
});
document.getElementById("close-vol-settings")?.addEventListener("click", () => document.getElementById("vol-settings-modal").style.display = "none");
document.getElementById("save-vol-settings")?.addEventListener("click", () => {
  state.volMaLength = Math.max(1, parseInt(document.getElementById("input-ma-length").value, 10) || 20);
  state.volMaVisible = document.getElementById("input-ma-visible").checked;
  state.volMaColor = document.getElementById("input-ma-color").value;
  document.getElementById("vol-ma-label").textContent = `MA ${state.volMaLength}`;
  document.getElementById("vol-settings-modal").style.display = "none";
  refreshVolumeMaSeries();
  if (typeof saveAllWorkspaceState === "function") saveAllWorkspaceState(false);
});

(function bootstrapTerminal() {
  const prefs = JSON.parse(localStorage.getItem("fh_workspace_prefs") || "null");
  if (prefs) {
    if (prefs.symbol) state.symbol = prefs.symbol;
    if (prefs.type) state.type = prefs.type;
    if (prefs.interval) state.interval = prefs.interval;
    if (prefs.cryptoMode) state.cryptoMode = prefs.cryptoMode;
    if (prefs.volVisible !== undefined) state.volVisible = prefs.volVisible;
    if (prefs.volMaVisible !== undefined) state.volMaVisible = prefs.volMaVisible;
    if (prefs.volMaLength) state.volMaLength = prefs.volMaLength;
    if (prefs.volMaColor) state.volMaColor = prefs.volMaColor;
    document.getElementById("vol-ma-label").textContent = `MA ${state.volMaLength}`;
    volumeSeries.applyOptions({ visible: state.volVisible });
    volumeMASeries.applyOptions({ visible: state.volMaVisible, color: state.volMaColor });
  }
  const savedInds = JSON.parse(localStorage.getItem("fh_saved_indicators") || "[]");
  savedInds.forEach(meta => {
    try { addIndicatorFromPine(meta.code, meta.name, meta); } catch (_) {}
  });

  if (typeof resizeChart === "function") resizeChart();
  renderTimeframesBar();
  applyChartSettings();
  loadWatchlists();
  loadChartData(false);

  setInterval(() => loadChartData(true), 4000);
  setInterval(() => refreshWatchlistQuotes(false), 8000);
})();

// =========================================================================
// 6. EKRAN GÖRÜNTÜSÜ ALMA & 1-4 SEMBOL ÇOKLU EKRAN YERLEŞİMİ (GRID)
// =========================================================================
(function initScreenshotAndMultiLayout() {
  const settingsBtn = document.getElementById("open-chart-settings-btn") || document.getElementById("open-settings-btn");
  const toolbarTarget = settingsBtn ? settingsBtn.parentElement : document.querySelector(".topbar, .top-toolbar, header");
  if (!toolbarTarget) return;

  if (!document.getElementById("take-chart-screenshot-btn")) {
    const shotBtn = document.createElement("button");
    shotBtn.id = "take-chart-screenshot-btn";
    shotBtn.className = "icon-btn";
    shotBtn.title = "Grafiğin Ekran Görüntüsünü İndir (PNG)";
    shotBtn.innerHTML = "📷 Ekran Görüntüsü";
    toolbarTarget.appendChild(shotBtn);

    shotBtn.addEventListener("click", () => {
      try {
        const lwCanvas = chart.takeScreenshot();
        const outCanvas = document.createElement("canvas");
        outCanvas.width = lwCanvas.width;
        outCanvas.height = lwCanvas.height;
        const oCtx = outCanvas.getContext("2d");
        oCtx.drawImage(lwCanvas, 0, 0);
        if (drawCanvas && drawCanvas.width > 0) {
          oCtx.drawImage(drawCanvas, 0, 0, outCanvas.width, outCanvas.height);
        }
        oCtx.fillStyle = "rgba(19, 23, 34, 0.78)";
        oCtx.fillRect(12, 12, 270, 28);
        oCtx.fillStyle = "#ffffff";
        oCtx.font = "bold 13px sans-serif";
        const ts = new Date().toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" });
        oCtx.fillText(`${state.symbol} • ${state.interval} • ${ts}`, 20, 30);

        const link = document.createElement("a");
        const safeSym = state.symbol.replace(/[^a-zA-Z0-9._-]/g, "_");
        link.download = `${safeSym}_${state.interval}_${Date.now()}.png`;
        link.href = outCanvas.toDataURL("image/png");
        link.click();
      } catch (err) {
        console.error("Ekran görüntüsü hatası:", err);
        alert("Ekran görüntüsü oluşturulurken hata oluştu.");
      }
    });
  }

  if (!document.getElementById("multi-layout-btn")) {
    const layoutBtn = document.createElement("button");
    layoutBtn.id = "multi-layout-btn";
    layoutBtn.className = "icon-btn";
    layoutBtn.title = "Çoklu Grafik Yerleşimi (1–4 Sembol)";
    layoutBtn.innerHTML = "⊞ Yerleşim";
    toolbarTarget.appendChild(layoutBtn);

    const popover = document.createElement("div");
    popover.id = "multi-layout-popover";
    popover.style.cssText = `
      display:none; position:fixed; z-index:9999; background:#1e222d; border:1px solid #363a45;
      border-radius:8px; padding:12px; box-shadow:0 12px 32px rgba(0,0,0,0.68); width:268px; max-width:calc(100vw - 24px);
    `;
    popover.innerHTML = `
      <div style="font-size:11px; color:#9db2bd; font-weight:700; margin-bottom:8px; letter-spacing:0.3px;">EKRAN YERLEŞİMİ SEÇİN (1–4)</div>
      <div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:7px;">
        <button class="icon-btn ml-opt" data-layout="1" style="padding:9px 8px; text-align:center; font-size:12px; font-weight:600;">▢ Tek Grafik (1)</button>
        <button class="icon-btn ml-opt" data-layout="2v" style="padding:9px 8px; text-align:center; font-size:12px; font-weight:600;">◫ 2 Dikey (Yan Yana)</button>
        <button class="icon-btn ml-opt" data-layout="2h" style="padding:9px 8px; text-align:center; font-size:12px; font-weight:600;">⊟ 2 Yatay (Alt Alta)</button>
        <button class="icon-btn ml-opt" data-layout="3" style="padding:9px 8px; text-align:center; font-size:12px; font-weight:600;">◩ 3 Grafik (1+2)</button>
        <button class="icon-btn ml-opt" data-layout="4" style="padding:9px 8px; text-align:center; font-size:12px; font-weight:600; grid-column:span 2;">⊞ 4 Grafik (2×2 Tam Ekran)</button>
      </div>
    `;
    document.body.appendChild(popover);

    layoutBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isHidden = popover.style.display === "none";
      if (!isHidden) {
        popover.style.display = "none";
        return;
      }
      popover.style.display = "block";
      const r = layoutBtn.getBoundingClientRect();
      const popW = popover.offsetWidth || 268;
      const safeLeft = Math.max(12, Math.min(window.innerWidth - popW - 12, r.right - popW));
      popover.style.left = `${safeLeft}px`;
      popover.style.top = `${Math.min(window.innerHeight - 180, r.bottom + 6)}px`;
    });
    document.addEventListener("click", () => { popover.style.display = "none"; });
    popover.addEventListener("click", (e) => e.stopPropagation());

    popover.querySelectorAll(".ml-opt").forEach(btn => {
      btn.addEventListener("click", () => {
        applyMultiChartLayout(btn.dataset.layout);
        popover.style.display = "none";
      });
    });
  }
})();

let extraMultiCharts = [];

function clearMultiChartGrid() {
  extraMultiCharts.forEach(item => {
    try { item.chart.remove(); } catch (_) {}
  });
  extraMultiCharts = [];
  const gridOverlay = document.getElementById("fh-multi-grid-overlay");
  if (gridOverlay) gridOverlay.remove();
  const mainWrapper = chartContainer.parentElement;
  if (mainWrapper) mainWrapper.style.display = "";
  if (typeof resizeChart === "function") resizeChart();
}

async function applyMultiChartLayout(mode) {
  clearMultiChartGrid();
  if (mode === "1") return;

  const mainWrapper = chartContainer.parentElement;
  const hostContainer = mainWrapper.parentElement;
  mainWrapper.style.display = "none";

  const count = mode === "4" ? 4 : (mode === "3" ? 3 : 2);
  const savedSlots = JSON.parse(localStorage.getItem("fh_multi_slots_v1") || "null") || [
    { symbol: state.symbol, type: state.type, interval: state.interval },
    { symbol: "ETHUSDT.P", type: "CRYPTO", interval: "15m" },
    { symbol: "PLTUR", type: "BIST", interval: "1h" },
    { symbol: "XAUUSD", type: "COMMODITY", interval: "1h" }
  ];
  savedSlots[0] = { symbol: state.symbol, type: state.type, interval: state.interval };

  const overlay = document.createElement("div");
  overlay.id = "fh-multi-grid-overlay";
  overlay.style.gridTemplateColumns = mode === "2h" ? "minmax(0, 1fr)" : "repeat(2, minmax(0, 1fr))";
  overlay.style.gridTemplateRows = mode === "2v" ? "minmax(0, 1fr)" : "repeat(2, minmax(0, 1fr))";
  hostContainer.insertBefore(overlay, mainWrapper);

  let isSyncingCrosshair = false;

  for (let i = 0; i < count; i++) {
    const slot = savedSlots[i] || { symbol: "BTCUSDT.P", type: "CRYPTO", interval: "15m" };
    const cell = document.createElement("div");
    cell.className = "fh-multi-cell" + (i === 0 ? " active-slot" : "");
    if (mode === "3" && i === 0) cell.style.gridRow = "span 2";

    const bar = document.createElement("div");
    bar.style.cssText = "display:flex; align-items:center; justify-content:space-between; padding:4px 8px; background:#1e222d; border-bottom:1px solid #2a2e39; font-size:11px; gap:6px; flex-shrink:0;";
    bar.innerHTML = `
      <div style="display:flex; align-items:center; gap:5px; min-width:0; flex-wrap:wrap;">
        <input type="text" class="slot-sym-inp" value="${slot.symbol}" style="width:92px; background:#131722; color:#fff; border:1px solid #363a45; border-radius:4px; padding:2px 6px; font-weight:700; font-size:11px;" />
        <select class="slot-type-sel" style="background:#131722; color:#9db2bd; border:1px solid #363a45; border-radius:4px; padding:2px; font-size:10px;">
          <option value="CRYPTO" ${slot.type === "CRYPTO" ? "selected" : ""}>KRİPTO</option>
          <option value="BIST" ${slot.type === "BIST" ? "selected" : ""}>BIST</option>
          <option value="COMMODITY" ${(slot.type === "COMMODITY" || slot.type === "EMTIA") ? "selected" : ""}>EMTİA</option>
        </select>
        <select class="slot-tf-sel" style="background:#131722; color:#fff; border:1px solid #363a45; border-radius:4px; padding:2px; font-size:10px;">
          ${["1m", "5m", "15m", "1h", "2h", "4h", "1d", "1w", "1M"].map(tf => `<option value="${tf}" ${slot.interval === tf ? "selected" : ""}>${tf}</option>`).join("")}
        </select>
        <button class="icon-btn slot-go-btn" style="padding:2px 7px; font-size:10.5px; color:#26a69a; font-weight:600;">Getir</button>
      </div>
      <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
        <span class="slot-price-lbl" style="color:#d1d4dc; font-weight:700;">Yükleniyor...</span>
        <button class="icon-btn slot-expand-btn" title="Bu Grafiği Ana Ekranda Tam Boyut Aç" style="padding:2px 6px; font-size:11px; color:#5b9cf6;">⤢</button>
      </div>
    `;
    const cBox = document.createElement("div");
    cBox.className = "fh-multi-cbox";
    cell.appendChild(bar);
    cell.appendChild(cBox);
    overlay.appendChild(cell);

    cell.addEventListener("mousedown", () => {
      overlay.querySelectorAll(".fh-multi-cell").forEach(el => el.classList.remove("active-slot"));
      cell.classList.add("active-slot");
    });

    const subChart = LightweightCharts.createChart(cBox, {
      layout: { background: { type: "solid", color: "#131722" }, textColor: "#d1d4dc", attributionLogo: false },
      grid: { vertLines: { color: "#1e222d" }, horzLines: { color: "#1e222d" } },
      rightPriceScale: { borderColor: "#2a2e39" },
      timeScale: { borderColor: "#2a2e39", timeVisible: true }
    });
    const subCandle = subChart.addCandlestickSeries({
      upColor: candleColors.upColor, downColor: candleColors.downColor,
      borderVisible: false, wickUpColor: candleColors.wickUpColor, wickDownColor: candleColors.wickDownColor
    });
    const subEma21 = subChart.addLineSeries({ color: "#2962ff", lineWidth: 1.5, priceLineVisible: false, lastValueVisible: false });
    const subEma50 = subChart.addLineSeries({ color: "#ff9800", lineWidth: 1.5, priceLineVisible: false, lastValueVisible: false });
    let slotCandles = [];

    const loadSlot = async () => {
      const sym = bar.querySelector(".slot-sym-inp").value.trim().toUpperCase();
      const typ = bar.querySelector(".slot-type-sel").value;
      const tf = bar.querySelector(".slot-tf-sel").value;
      savedSlots[i] = { symbol: sym, type: typ, interval: tf };
      localStorage.setItem("fh_multi_slots_v1", JSON.stringify(savedSlots));
      try {
        const data = await fetchStaticKlinesUnified(sym, tf, typ, false);
        if (data.candles && data.candles.length) {
          slotCandles = data.candles;
          const lastSlotPrice = data.candles[data.candles.length - 1].close;
          subCandle.applyOptions({ priceFormat: getPriceFormat(sym, lastSlotPrice, typ) });
          subCandle.setData(data.candles);
          if (typeof calcEMA === "function") {
            const closes = data.candles.map(x => x.close);
            const e21 = calcEMA(closes, 21);
            const e50 = calcEMA(closes, 50);
            subEma21.setData(data.candles.map((x, idx) => ({ time: x.time, value: e21[idx] })).filter(x => x.value !== null));
            subEma50.setData(data.candles.map((x, idx) => ({ time: x.time, value: e50[idx] })).filter(x => x.value !== null));
          }
          subChart.timeScale().fitContent();
          const last = data.candles[data.candles.length - 1];
          const base = data.prev_close || data.ref_open || last.open;
          const pct = base ? ((last.close - base) / base) * 100 : 0;
          const lbl = bar.querySelector(".slot-price-lbl");
          lbl.textContent = `${formatTrPrice(last.close)} (${pct >= 0 ? "+" : ""}%${pct.toFixed(2).replace(".", ",")})`;
          lbl.style.color = pct >= 0 ? "#26a69a" : "#ef5350";
        }
      } catch (_) {
        bar.querySelector(".slot-price-lbl").textContent = "Hata";
      }
    };

    subChart.subscribeCrosshairMove((param) => {
      if (isSyncingCrosshair || !param || !param.time) return;
      isSyncingCrosshair = true;
      try {
        extraMultiCharts.forEach(other => {
          if (other.chart === subChart || !other.getCandles) return;
          const oCandles = other.getCandles();
          const match = oCandles.find(c => c.time === param.time);
          if (match) {
            other.chart.setCrosshairPosition(match.close, match.time, other.series);
          }
        });
      } finally {
        isSyncingCrosshair = false;
      }
    });

    bar.querySelector(".slot-go-btn").addEventListener("click", loadSlot);
    bar.querySelector(".slot-tf-sel").addEventListener("change", loadSlot);
    bar.querySelector(".slot-sym-inp").addEventListener("keydown", (e) => { if (e.key === "Enter") loadSlot(); });
    bar.querySelector(".slot-expand-btn").addEventListener("click", () => {
      const sym = bar.querySelector(".slot-sym-inp").value.trim().toUpperCase();
      const typ = bar.querySelector(".slot-type-sel").value;
      const tf = bar.querySelector(".slot-tf-sel").value;
      clearMultiChartGrid();
      state.symbol = sym;
      state.type = typ;
      state.interval = tf;
      if (typeof renderTimeframesBar === "function") renderTimeframesBar();
      loadChartData(false);
    });

    new ResizeObserver(() => {
      if (cBox.clientWidth > 0 && cBox.clientHeight > 0) {
        subChart.applyOptions({ width: cBox.clientWidth, height: cBox.clientHeight });
      }
    }).observe(cBox);

    extraMultiCharts.push({ chart: subChart, series: subCandle, loadSlot, getCandles: () => slotCandles });
    loadSlot();
  }
}

// =========================================================================
// 7. BIST TAVAN / TABAN FİYAT & GÜN İÇİ VWAP (AĞIRLIKLI ORTALAMA FİYAT)
// =========================================================================
let vwapEnabled = localStorage.getItem("fh_vwap_enabled") === "1";
const vwapLineSeries = chart.addLineSeries({
  color: "#00bcd4",
  lineWidth: 1.8,
  lineStyle: 0,
  priceLineVisible: true,
  lastValueVisible: true,
  title: "VWAP"
});

function computeIntradayVwapSeries(candles, volumes) {
  if (!Array.isArray(candles) || !candles.length) return [];
  const volMap = new Map((volumes || []).map(v => [v.time, Number(v.value || 0)]));
  let curDay = "";
  let cumPV = 0;
  let cumV = 0;
  const out = [];
  for (const c of candles) {
    let dayKey = "";
    if (typeof c.time === "string") {
      dayKey = c.time;
    } else {
      dayKey = new Date(Number(c.time) * 1000).toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });
    }
    if (dayKey !== curDay) {
      curDay = dayKey;
      cumPV = 0;
      cumV = 0;
    }
    const typical = (c.high + c.low + c.close) / 3;
    const v = volMap.get(c.time) || 0;
    cumPV += typical * v;
    cumV += v;
    const vwapVal = cumV > 0 ? (cumPV / cumV) : typical;
    out.push({ time: c.time, value: vwapVal });
  }
  return out;
}

function updateVwapAndBistLimits() {
  const vwapBtn = document.getElementById("toggle-vwap-btn");
  if (vwapBtn) {
    vwapBtn.style.background = vwapEnabled ? "rgba(0, 188, 212, 0.22)" : "transparent";
    vwapBtn.style.borderColor = vwapEnabled ? "#00bcd4" : "#363a45";
  }
  const vwapData = computeIntradayVwapSeries(state.candles, state.volumes);
  if (vwapEnabled && vwapData.length > 0) {
    vwapLineSeries.setData(vwapData);
  } else {
    vwapLineSeries.setData([]);
  }

  const strip = document.getElementById("bist-limits-strip");
  if (!strip) return;
  if (state.type === "BIST" && state.candles && state.candles.length > 0) {
    strip.style.display = "grid";
    const lastClose = state.candles[state.candles.length - 1].close;
    const prevCl = state.prevClose || state.refOpen || lastClose;
    const floorP = prevCl * 0.90;
    const ceilP = prevCl * 1.10;
    const lastVwap = vwapData.length ? vwapData[vwapData.length - 1].value : lastClose;
    document.getElementById("bist-floor-val").textContent = formatTrPrice(floorP);
    document.getElementById("bist-vwap-val").textContent = formatTrPrice(lastVwap);
    document.getElementById("bist-ceil-val").textContent = formatTrPrice(ceilP);
  } else {
    strip.style.display = "none";
  }
}

document.getElementById("toggle-vwap-btn")?.addEventListener("click", () => {
  vwapEnabled = !vwapEnabled;
  localStorage.setItem("fh_vwap_enabled", vwapEnabled ? "1" : "0");
  updateVwapAndBistLimits();
});

// =========================================================================
// 8. MUM GRAFİK TÜRLERİ MOTORU, JSON YEDEKLEME & DOĞRUDAN GEMINI AI ASİSTAN
// =========================================================================
function applyActiveChartSeriesType(candlesData) {
  const list = candlesData || state.candles || [];
  if (!list.length) return;
  const cType = state.chartType || "candles";
  const lastP = list[list.length - 1].close;
  const pf = getPriceFormat(state.symbol, lastP, state.type);

  clearAltMainSeries();

  if (cType === "candles" || cType === "heikin_ashi") {
    candleSeries.applyOptions({
      visible: state.candlesVisible,
      upColor: candleColors.upColor,
      downColor: candleColors.downColor,
      wickUpColor: candleColors.wickUpColor,
      wickDownColor: candleColors.wickDownColor,
      borderVisible: false,
      priceFormat: pf
    });
    candleSeries.setData(list);
    return;
  }

  if (cType === "hollow_candles") {
    candleSeries.applyOptions({
      visible: state.candlesVisible,
      upColor: "transparent",
      downColor: candleColors.downColor,
      borderVisible: true,
      borderUpColor: candleColors.upColor,
      borderDownColor: candleColors.downColor,
      wickUpColor: candleColors.upColor,
      wickDownColor: candleColors.downColor,
      priceFormat: pf
    });
    candleSeries.setData(list);
    return;
  }

  candleSeries.applyOptions({ visible: false });
  if (!state.candlesVisible) return;

  if (cType === "ohlc_bars") {
    altMainSeries = chart.addBarSeries({
      upColor: candleColors.upColor,
      downColor: candleColors.downColor,
      priceFormat: pf
    });
    altMainSeries.setData(list);
  } else if (cType === "line") {
    altMainSeries = chart.addLineSeries({
      color: "#2962ff",
      lineWidth: 2,
      priceFormat: pf
    });
    altMainSeries.setData(list.map(c => ({ time: c.time, value: c.close })));
  } else if (cType === "area") {
    altMainSeries = chart.addAreaSeries({
      lineColor: "#2962ff",
      topColor: "rgba(41, 98, 255, 0.35)",
      bottomColor: "rgba(41, 98, 255, 0.02)",
      lineWidth: 2,
      priceFormat: pf
    });
    altMainSeries.setData(list.map(c => ({ time: c.time, value: c.close })));
  } else if (cType === "baseline") {
    const baseVal = state.prevClose || state.refOpen || list[0].open;
    altMainSeries = chart.addBaselineSeries({
      baseValue: { type: "price", price: baseVal },
      topLineColor: candleColors.upColor,
      topFillColor1: "rgba(38, 166, 154, 0.28)",
      topFillColor2: "rgba(38, 166, 154, 0.02)",
      bottomLineColor: candleColors.downColor,
      bottomFillColor1: "rgba(239, 83, 80, 0.02)",
      bottomFillColor2: "rgba(239, 83, 80, 0.28)",
      priceFormat: pf
    });
    altMainSeries.setData(list.map(c => ({ time: c.time, value: c.close })));
  } else if (cType === "high_low") {
    altMainSeries = chart.addBarSeries({
      upColor: "#00bcd4",
      downColor: "#00bcd4",
      openVisible: false,
      thinBars: false,
      priceFormat: pf
    });
    altMainSeries.setData(list.map(c => ({
      time: c.time,
      open: c.high,
      high: c.high,
      low: c.low,
      close: c.low
    })));
  } else {
    candleSeries.applyOptions({ visible: true, priceFormat: pf });
    candleSeries.setData(list);
  }
}

document.getElementById("open-auth-modal-btn")?.addEventListener("click", () => {
  document.getElementById("auth-modal").style.display = "flex";
});
document.getElementById("close-auth-modal")?.addEventListener("click", () => {
  document.getElementById("auth-modal").style.display = "none";
});

document.getElementById("export-workspace-json-btn")?.addEventListener("click", () => {
  const dump = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith("fh_")) {
      dump[k] = localStorage.getItem(k);
    }
  }
  const blob = new Blob([JSON.stringify(dump, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `furkanharun_terminal_yedek_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
});

document.getElementById("import-workspace-json-btn")?.addEventListener("click", () => {
  document.getElementById("import-workspace-file-input")?.click();
});

document.getElementById("import-workspace-file-input")?.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || "{}"));
      Object.entries(parsed).forEach(([k, v]) => {
        if (k.startsWith("fh_") && typeof v === "string") {
          localStorage.setItem(k, v);
        }
      });
      alert("Yedek başarıyla yüklendi. Sayfa yenileniyor...");
      location.reload();
    } catch (err) {
      alert("Geçersiz JSON yedek dosyası.");
    }
  };
  reader.readAsText(file);
});

let activeAiTask = "chart";
let lastGeneratedPineCode = "";

const savedAiKey = localStorage.getItem("fh_gemini_api_key");
if (savedAiKey && document.getElementById("ai-api-key-input")) {
  document.getElementById("ai-api-key-input").value = savedAiKey;
}
document.getElementById("ai-api-key-input")?.addEventListener("change", (e) => {
  localStorage.setItem("fh_gemini_api_key", e.target.value.trim());
});

function openAiRightPanel(defaultTask = "chart") {
  activeAiTask = defaultTask;
  const rp = document.getElementById("right-panel");
  if (rp) rp.classList.remove("collapsed");
  document.getElementById("watchlist-view").style.display = "none";
  document.getElementById("pine-view").style.display = "none";
  document.getElementById("alarm-view").style.display = "none";
  document.getElementById("ai-view").style.display = "flex";
  document.querySelectorAll(".dock-btn").forEach(b => b.classList.remove("active"));
  document.getElementById("dock-ai-btn")?.classList.add("active");

  document.getElementById("ai-tab-chart")?.classList.toggle("active", activeAiTask === "chart");
  document.getElementById("ai-tab-pine")?.classList.toggle("active", activeAiTask === "pine");
  const inp = document.getElementById("ai-prompt-input");
  if (inp) {
    inp.placeholder = activeAiTask === "pine"
      ? "Örn: RSI 14 ve KAMA 21 kesişiminde AL/SAT sinyali veren Pine Script v6 kodu yaz..."
      : "Örn: Son mumlar, EMA 200, KAMA 21 ve ADX 14'e göre destek/direnç ve senaryo analizi yap...";
  }
}

document.getElementById("open-ai-panel-btn")?.addEventListener("click", () => openAiRightPanel("chart"));
document.getElementById("dock-ai-btn")?.addEventListener("click", () => openAiRightPanel("chart"));
document.getElementById("ai-tab-chart")?.addEventListener("click", () => openAiRightPanel("chart"));
document.getElementById("ai-tab-pine")?.addEventListener("click", () => openAiRightPanel("pine"));

function buildChartAiContext() {
  const recentBars = (state.candles || []).slice(-30);
  const closes = (state.candles || []).map(c => c.close);
  const ema200Arr = typeof calcEMA === "function" ? calcEMA(closes, 200) : [];
  const kama21Arr = typeof calcKAMA === "function" ? calcKAMA(closes, 21, 2, 30) : [];
  const lastIdx = closes.length - 1;
  const highs30 = recentBars.map(b => b.high);
  const lows30 = recentBars.map(b => b.low);

  return {
    symbol: state.symbol,
    interval: state.interval,
    last_close: closes[lastIdx] || null,
    ema_200: ema200Arr[lastIdx] ? Number(ema200Arr[lastIdx].toFixed(4)) : null,
    kama_21: kama21Arr[lastIdx] ? Number(kama21Arr[lastIdx].toFixed(4)) : null,
    recent_30_high: highs30.length ? Math.max(...highs30) : null,
    recent_30_low: lows30.length ? Math.min(...lows30) : null,
    last_10_candles: recentBars.slice(-10)
  };
}

document.getElementById("run-ai-btn")?.addEventListener("click", async () => {
  const promptText = document.getElementById("ai-prompt-input").value.trim();
  const apiKey = document.getElementById("ai-api-key-input")?.value.trim() || "";
  const statusEl = document.getElementById("ai-status-text");
  const respBox = document.getElementById("ai-response-box");
  const applyBar = document.getElementById("ai-pine-apply-bar");

  if (!apiKey) {
    alert("Lütfen yukarıdaki kutuya Google Gemini API anahtarınızı girin.");
    return;
  }
  if (activeAiTask === "pine" && !promptText) {
    alert("Lütfen üretmek istediğiniz gösterge veya stratejiyi yazın.");
    return;
  }

  statusEl.textContent = "⏳ Gemini analiz ediyor...";
  respBox.textContent = "Yanıt hazırlanıyor...";
  applyBar.style.display = "none";

  const context = activeAiTask === "pine"
    ? { current_code: document.getElementById("pine-code-input")?.value || "" }
    : buildChartAiContext();

  const fullPrompt = activeAiTask === "pine"
    ? `Sen uzman bir TradingView Pine Script v5/v6 geliştiricisisin. Kullanıcının isteğine uygun temiz, çalışır Pine Script kodu üret ve pinescript kod bloğu içinde ver.\nİstek: ${promptText}\nMevcut Editör Kodu:\n${context.current_code}`
    : `Sen profesyonel bir teknik analiz uzmanısın. Aşağıdaki grafik verilerine göre Türkçe teknik analiz, destek/direnç seviyeleri ve olası senaryoları özetle.\nGrafik Verisi: ${JSON.stringify(context)}\nKullanıcı Sorusu: ${promptText || "Genel teknik görünüm ve kritik seviyeleri yorumla."}`;

  try {
    const endpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + encodeURIComponent(apiKey);
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: fullPrompt }] }]
      })
    });
    const data = await res.json();
    if (!res.ok) {
      statusEl.textContent = "⚠ Hata";
      respBox.textContent = data?.error?.message || "Gemini API yanıtı alınamadı.";
      return;
    }
    const replyText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    statusEl.textContent = "✓ Tamamlandı";
    respBox.textContent = replyText;

    const codeMatch = replyText.match(new RegExp("`{3}(?:pinescript|pine|js|javascript)?\\s*([\\s\\S]*?)`{3}", "i"));
    if (codeMatch && codeMatch[1]) {
      lastGeneratedPineCode = codeMatch[1].trim();
      applyBar.style.display = "flex";
    }
  } catch (err) {
    statusEl.textContent = "⚠ Bağlantı Hatası";
    respBox.textContent = String(err);
  }
});

document.getElementById("ai-send-to-pine-btn")?.addEventListener("click", () => {
  if (!lastGeneratedPineCode) return;
  document.getElementById("ai-view").style.display = "none";
  document.getElementById("pine-view").style.display = "flex";
  document.querySelectorAll(".dock-btn").forEach(b => b.classList.remove("active"));
  document.getElementById("dock-pine-btn")?.classList.add("active");
  const pineInput = document.getElementById("pine-code-input");
  if (pineInput) {
    pineInput.value = lastGeneratedPineCode;
    document.getElementById("apply-pine-btn")?.click();
  }
});

(function initMobileUiControls() {
  const mobSingleTfBtn = document.getElementById("mob-single-tf-btn");
  const starDrawerToggleBtn = document.getElementById("mob-star-drawer-toggle");
  const starDrawerEl = document.getElementById("mob-star-drawer");
  const rightPanel = document.getElementById("right-panel");
  const leftToolbar = document.getElementById("left-toolbar");
  const favDrawToolbar = document.getElementById("fav-draw-toolbar");
  const drawerTitle = document.getElementById("mobile-drawer-title");

  mobSingleTfBtn?.addEventListener("click", () => {
    if (typeof renderTfModalList === "function") renderTfModalList();
    const m = document.getElementById("tf-modal");
    if (m) m.style.display = "flex";
  });

  starDrawerToggleBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = starDrawerEl?.classList.toggle("open");
    starDrawerToggleBtn.classList.toggle("active", !!isOpen);
    if (favDrawToolbar && window.innerWidth <= 900) {
      favDrawToolbar.classList.toggle("mob-star-visible", !!isOpen);
    }
  });

  function setMobileActiveTab(tab) {
    document.querySelectorAll(".mob-nav-btn").forEach(b => {
      b.classList.toggle("active", b.dataset.mobTab === tab);
    });

    if (tab === "chart") {
      rightPanel?.classList.remove("mobile-sheet-open");
      leftToolbar?.classList.remove("mobile-open");
      setTimeout(() => window.dispatchEvent(new Event("resize")), 80);
      return;
    }

    if (tab === "draw") {
      rightPanel?.classList.remove("mobile-sheet-open");
      const opened = leftToolbar?.classList.toggle("mobile-open");
      if (!opened) {
        document.querySelectorAll(".mob-nav-btn").forEach(b => b.classList.toggle("active", b.dataset.mobTab === "chart"));
      }
      return;
    }

    leftToolbar?.classList.remove("mobile-open");
    rightPanel?.classList.add("mobile-sheet-open");
    rightPanel?.classList.remove("collapsed");

    const viewMap = {
      watchlist: { id: "watchlist-view", title: "İzleme Listesi", dock: "dock-watchlist-btn" },
      alarm: { id: "alarm-view", title: "Alarmlar", dock: "dock-alarm-btn" },
      pine: { id: "pine-view", title: "Pine Script Editörü", dock: "dock-pine-btn" },
      ai: { id: "ai-view", title: "Gemini AI Asistan", dock: "dock-ai-btn" }
    };
    const target = viewMap[tab];
    if (target) {
      ["watchlist-view", "alarm-view", "pine-view", "ai-view"].forEach(v => {
        const el = document.getElementById(v);
        if (el) el.style.display = v === target.id ? "flex" : "none";
      });
      if (drawerTitle) drawerTitle.textContent = target.title;
      document.querySelectorAll(".dock-btn").forEach(b => b.classList.remove("active"));
      document.getElementById(target.dock)?.classList.add("active");
    }
  }

  document.querySelectorAll(".mob-nav-btn").forEach(btn => {
    btn.addEventListener("click", () => setMobileActiveTab(btn.dataset.mobTab));
  });

  document.getElementById("close-mobile-drawer-btn")?.addEventListener("click", () => {
    setMobileActiveTab("chart");
  });

  if (window.innerWidth <= 900) {
    setMobileActiveTab("chart");
  }
})();
