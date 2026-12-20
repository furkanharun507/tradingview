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

async function safeFetchJson(url, timeoutMs = 9500) {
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
    return JSON.parse(trimmed);
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
}

async function fetchJsonWithCorsProxy(targetUrl) {
  const proxies = [
    (u) => `https://corsproxy.io/?url=${encodeURIComponent(u)}`,
    (u) => `https://api.allorigins.win/raw?url=${encodeURIComponent(u)}`,
    (u) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(u)}`
  ];
  let lastErr = null;
  for (const buildUrl of proxies) {
    try {
      return await safeFetchJson(buildUrl(targetUrl), 9500);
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
    const raw = await safeFetchJson(`${baseUrl}?symbol=${encodeURIComponent(apiSym)}&interval=${bTf}&limit=${Math.max(5, mergeFactor * 3)}`);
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
    return { candles, volumes };
  }

  const batchLimit = isFutures ? 1500 : 1000;
  const targetBars = 6000;
  let allRows = [];
  let endTime = null;

  while (allRows.length < targetBars) {
    const url = `${baseUrl}?symbol=${encodeURIComponent(apiSym)}&interval=${bTf}&limit=${batchLimit}${endTime ? `&endTime=${endTime}` : ""}`;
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
    const t24Url = isFutures
      ? `https://fapi.binance.com/fapi/v1/ticker/24hr?symbol=${encodeURIComponent(apiSym)}`
      : `https://api.binance.com/api/v3/ticker/24hr?symbol=${encodeURIComponent(apiSym)}`;
    const t24 = await safeFetchJson(t24Url);
    dailyVolume = parseFloat(t24.volume || 0);
    if (state.cryptoMode === "24H") {
      refOpen = parseFloat(t24.openPrice || refOpen);
    } else {
      const tr03 = getTr03BoundaryUnixSec();
      const dayCandle = candles.find(c => c.time >= tr03);
      if (dayCandle) refOpen = dayCandle.open;
      else {
        const dArr = await safeFetchJson(`${baseUrl}?symbol=${encodeURIComponent(apiSym)}&interval=1d&limit=2`);
        if (Array.isArray(dArr) && dArr.length) refOpen = parseFloat(dArr[dArr.length - 1][1]);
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
    "1d": { yInt: "1d", range: "max" },
    "1w": { yInt: "1wk", range: "max" },
    "1M": { yInt: "1mo", range: "max" }
  };
  const cfg = yTfMap[baseTf] || { yInt: "15m", range: "60d" };
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ySym)}?interval=${cfg.yInt}&range=${cfg.range}&includePrePost=false`;
  const json = await fetchJsonWithCorsProxy(url);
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
