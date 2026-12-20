// data_watchlist.js — Veri Çekme Motoru (Binance + BIST + ABD + Emtia) ve İzleme Listesi

const SYMBOL_CATALOG = [
  { symbol: 'PLTUR', name: 'Platform Turizm', market: 'bist' },
  { symbol: 'KTLEV', name: 'Katılımevim Tasarruf', market: 'bist' },
  { symbol: 'DOFRB', name: 'DOF Robotik', market: 'bist' },
  { symbol: 'BETAE', name: 'Beta Enerji', market: 'bist' },
  { symbol: 'THYAO', name: 'Türk Hava Yolları', market: 'bist' },
  { symbol: 'ASELS', name: 'Aselsan Elektronik', market: 'bist' },
  { symbol: 'EREGL', name: 'Ereğli Demir Çelik', market: 'bist' },
  { symbol: 'TUPRS', name: 'Tüpraş', market: 'bist' },
  { symbol: 'KCHOL', name: 'Koç Holding', market: 'bist' },
  { symbol: 'SISE', name: 'Şişecam', market: 'bist' },
  { symbol: 'XU100', name: 'BIST 100 Endeksi', market: 'bist' },
  { symbol: 'TRHPI', name: 'TCMB Konut Fiyat Endeksi', market: 'bist' },
  { symbol: 'BTCUSDT', name: 'Bitcoin / Tether', market: 'kripto' },
  { symbol: 'ETHUSDT', name: 'Ethereum / Tether', market: 'kripto' },
  { symbol: 'SOLUSDT', name: 'Solana / Tether', market: 'kripto' },
  { symbol: 'TNSRUSDT', name: 'Tensor / Tether', market: 'kripto' },
  { symbol: 'LSKUSDT', name: 'Lisk / Tether', market: 'kripto' },
  { symbol: 'NDX', name: 'Nasdaq 100 Endeksi', market: 'abd' },
  { symbol: 'AAPL', name: 'Apple Inc.', market: 'abd' },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', market: 'abd' },
  { symbol: 'TSLA', name: 'Tesla Inc.', market: 'abd' },
  { symbol: 'XAUUSD', name: 'Ons Altın (USD)', market: 'emtia' },
  { symbol: 'UKOIL', name: 'Brent Petrol', market: 'emtia' },
  { symbol: 'USDTRY', name: 'Dolar / Türk Lirası', market: 'emtia' }
];

function detectMarketForSymbol(sym) {
  const s = sym.toUpperCase();
  const found = SYMBOL_CATALOG.find(item => item.symbol === s);
  if (found) return found.market;
  if (s.endsWith('USDT') || s.endsWith('BTC')) return 'kripto';
  if (['NDX', 'SPX', 'AAPL', 'MSFT', 'NVDA', 'TSLA', 'AMZN'].includes(s)) return 'abd';
  if (['XAUUSD', 'XAGUSD', 'UKOIL', 'USOIL', 'USDTRY', 'EURTRY'].includes(s)) return 'emtia';
  return 'bist';
}

function mapYahooTicker(symbol, market) {
  const s = symbol.toUpperCase();
  if (s === 'XU100') return 'XU100.IS';
  if (s === 'NDX') return '^NDX';
  if (s === 'XAUUSD') return 'GC=F';
  if (s === 'UKOIL') return 'BZ=F';
  if (s === 'USDTRY') return 'TRY=X';
  if (market === 'bist') return `${s}.IS`;
  return s;
}

// BIST Seans Zaman Damgası Düzeltme (09:55 -> 10:00, 18:10 -> 18:00 ve TR+3 Saat Dilimi)
function normalizeTimestamp(unixSec, market, tf) {
  let ts = unixSec + 3 * 3600; // UTC+3 Türkiye saati hizalaması
  if (market === 'bist' && ['1m', '5m', '15m', '1h', '4h'].includes(tf)) {
    const d = new Date(ts * 1000);
    const h = d.getUTCHours();
    const m = d.getUTCMinutes();
    if (h === 9 && m >= 55) {
      d.setUTCHours(10, 0, 0, 0);
      ts = Math.floor(d.getTime() / 1000);
    } else if (h === 18 && m > 0) {
      d.setUTCHours(18, 0, 0, 0);
      ts = Math.floor(d.getTime() / 1000);
    }
  }
  return ts;
}

// Binance Kripto Veri Çekici
async function fetchBinanceCandles(symbol, tf) {
  const tfMap = { '1m': '1m', '5m': '5m', '15m': '15m', '1h': '1h', '4h': '4h', '1d': '1d', '1w': '1w' };
  const interval = tfMap[tf] || '1d';
  const url = `[https://api.binance.com/api/v3/klines?symbol=$](https://api.binance.com/api/v3/klines?symbol=$){symbol.toUpperCase()}&interval=${interval}&limit=1000`;
  const resp = await fetch(url);
  if (!resp.ok) throw new Error('Binance API yanıt vermedi');
  const raw = await resp.json();

  return raw.map(k => ({
    time: normalizeTimestamp(Math.floor(k[0] / 1000), 'kripto', tf),
    open: parseFloat(k[1]),
    high: parseFloat(k[2]),
    low: parseFloat(k[3]),
    close: parseFloat(k[4]),
    volume: parseFloat(k[5])
  }));
}

// Yahoo Finance (CORS Proxy Üzerinden BIST / ABD / Emtia) Veri Çekici
async function fetchYahooCandles(symbol, market, tf) {
  const ticker = mapYahooTicker(symbol, market);
  const intervalMap = { '1m': '1m', '5m': '5m', '15m': '15m', '1h': '60m', '4h': '60m', '1d': '1d', '1w': '1wk' };
  const rangeMap = { '1m': '5d', '5m': '1mo', '15m': '1mo', '1h': '6mo', '4h': '1y', '1d': '5y', '1w': '10y' };

  const interval = intervalMap[tf] || '1d';
  const range = rangeMap[tf] || '2y';
  const targetUrl = `[https://query1.finance.yahoo.com/v8/finance/chart/$](https://query1.finance.yahoo.com/v8/finance/chart/$){encodeURIComponent(ticker)}?interval=${interval}&range=${range}`;
  const proxyUrl = `[https://corsproxy.io/?$](https://corsproxy.io/?$){encodeURIComponent(targetUrl)}`;

  const resp = await fetch(proxyUrl);
  if (!resp.ok) throw new Error('Yahoo proxy hatası');
  const json = await resp.json();
  const result = json?.chart?.result?.[0];
  if (!result || !result.timestamp) throw new Error('Veri bulunamadı');

  const timestamps = result.timestamp;
  const quote = result.indicators.quote[0];
  const candles = [];
  const seenTimes = new Set();

  for (let i = 0; i < timestamps.length; i++) {
    const o = quote.open[i];
    const h = quote.high[i];
    const l = quote.low[i];
    const c = quote.close[i];
    if (o === null || c === null || o === undefined || c === undefined) continue;

    const t = normalizeTimestamp(timestamps[i], market, tf);
    if (seenTimes.has(t)) continue;
    seenTimes.add(t);

    candles.push({
      time: t,
      open: Number(o),
      high: Number(h ?? Math.max(o, c)),
      low: Number(l ?? Math.min(o, c)),
      close: Number(c),
      volume: Number(quote.volume?.[i] || 0)
    });
  }

  candles.sort((a, b) => a.time - b.time);
  return candles;
}

// Çevrimdışı / Hata Durumu Yedek Gerçekçi Mum Üretici
function generateFallbackCandles(symbol, tf) {
  const basePrices = { PLTUR: 31.40, KTLEV: 64.20, DOFRB: 42.80, BETAE: 28.50, THYAO: 298.50, TRHPI: 1480.0 };
  let price = basePrices[symbol] || 50.0;
  const stepMap = { '1m': 60, '5m': 300, '15m': 900, '1h': 3600, '4h': 14400, '1d': 86400, '1w': 604800 };
  const step = stepMap[tf] || 86400;
  const now = Math.floor(Date.now() / 1000);
  const candles = [];

  for (let i = 250; i >= 0; i--) {
    const t = now - i * step;
    const change = (Math.random() - 0.485) * price * 0.025;
    const open = price;
    const close = Math.max(0.01, price + change);
    const high = Math.max(open, close) + Math.random() * price * 0.01;
    const low = Math.max(0.01, Math.min(open, close) - Math.random() * price * 0.01);
    candles.push({
      time: t,
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume: Math.floor(150000 + Math.random() * 900000)
    });
    price = close;
  }
  return candles;
}

async function loadSymbolData(symbol, marketOverride = null, tfOverride = null) {
  const sym = symbol.trim().toUpperCase();
  const market = marketOverride || detectMarketForSymbol(sym);
  let tf = tfOverride || state.tf;

  // TRHPI için otomatik 1G seçimi
  if (sym === 'TRHPI' && tf !== '1d') {
    tf = '1d';
  }

  state.symbol = sym;
  state.market = market;
  state.tf = tf;

  // Üst bar UI senkronizasyonu
  const symInput = document.getElementById('symbolInput');
  if (symInput) symInput.value = sym;
  document.getElementById('legSymbol').textContent = sym;
  document.getElementById('legMarket').textContent = market.toUpperCase();
  document.getElementById('legTf').textContent = tf.toUpperCase();

  document.querySelectorAll('.market-btn').forEach(b => b.classList.toggle('active', b.dataset.market === market));
  document.querySelectorAll('.tf-btn').forEach(b => b.classList.toggle('active', b.dataset.tf === tf));

  let candles = [];
  try {
    if (market === 'kripto') {
      candles = await fetchBinanceCandles(sym, tf);
    } else {
      candles = await fetchYahooCandles(sym, market, tf);
    }
  } catch (err) {
    console.warn(`${sym} canlı veri çekilemedi, yedek veri kullanılıyor:`, err.message);
    candles = generateFallbackCandles(sym, tf);
    showToast(`${sym} canlı akışa ulaşılamadı, simülasyon verisi yüklendi.`, '#ff9800');
  }

  if (!candles.length) {
    candles = generateFallbackCandles(sym, tf);
  }

  state.candles = candles;
  const last = candles[candles.length - 1];
  const prev = candles.length > 1 ? candles[candles.length - 2] : last;

  // Fiyat Hassasiyeti ve Mum/Hacim Güncelleme
  candleSeries.applyOptions({ priceFormat: getPriceFormat(sym, last.close) });
  candleSeries.setData(candles);

  volumeSeries.setData(candles.map(c => ({
    time: c.time,
    value: c.volume,
    color: c.close >= c.open ? 'rgba(8, 153, 129, 0.45)' : 'rgba(242, 54, 69, 0.45)'
  })));

  updateSymbolStatsUI(sym, market, last, prev);
  loadDrawingsForSymbol();
  rebuildAllIndicators();
  chart.timeScale().fitContent();
  renderWatchlist();
}

function updateSymbolStatsUI(sym, market, last, prev) {
  const diff = last.close - prev.close;
  const pct = prev.close ? (diff / prev.close) * 100 : 0;
  const sign = pct >= 0 ? '+' : '';
  const isUp = pct >= 0;

  state.quoteCache[sym] = { price: last.close, pct };

  const legChg = document.getElementById('legChange');
  if (legChg) {
    legChg.textContent = `${sign}${formatTrPrice(diff)} (${sign}${pct.toFixed(2)}%)`;
    legChg.className = `leg-chg ${isUp ? 'up' : 'down'}`;
  }

  document.getElementById('legOhlc').textContent =
    `A: ${formatTrPrice(last.open)}  Y: ${formatTrPrice(last.high)}  D: ${formatTrPrice(last.low)}  K: ${formatTrPrice(last.close)}`;

  // Sağ Alt Sembol Detay Kartı
  document.getElementById('detSymbol').textContent = sym;
  document.getElementById('detExchange').textContent = `${market.toUpperCase()} • CANLI`;
  document.getElementById('detPrice').textContent = formatTrPrice(last.close);

  const detChg = document.getElementById('detChange');
  detChg.textContent = `${sign}${formatTrPrice(diff)} (${sign}${pct.toFixed(2)}%)`;
  detChg.className = `det-chg ${isUp ? 'up' : 'down'}`;

  document.getElementById('detHigh').textContent = formatTrPrice(last.high);
  document.getElementById('detLow').textContent = formatTrPrice(last.low);
  document.getElementById('detVol').textContent = Number(last.volume || 0).toLocaleString('tr-TR');
  const vwap = (last.high + last.low + last.close) / 3;
  document.getElementById('detVwap').textContent = formatTrPrice(vwap);

  checkAlarmsForSymbol(sym, last.close, pct);
}

function saveWatchlist() {
  localStorage.setItem('harun_terminal_watchlist', JSON.stringify(state.watchlist));
}

function renderWatchlist() {
  const container = document.getElementById('watchlistContainer');
  if (!container) return;
  container.innerHTML = '';

  state.watchlist.forEach((item, idx) => {
    const q = state.quoteCache[item.symbol];
    const priceStr = q ? formatTrPrice(q.price) : '...';
    const pct = q ? q.pct : 0;
    const sign = pct >= 0 ? '+' : '';
    const chgClass = pct >= 0 ? 'up' : 'down';

    const row = document.createElement('div');
    row.className = `watch-row ${item.symbol === state.symbol ? 'active' : ''}`;
    row.innerHTML = `
      <div class="watch-left">
        <span class="watch-sym">${item.symbol}</span>
        <span class="watch-mkt">${item.market.toUpperCase()}</span>
      </div>
      <div class="watch-right">
        <div>
          <div class="watch-price">${priceStr}</div>
          <div class="watch-chg ${chgClass}">${q ? sign + pct.toFixed(2) + '%' : '-'}</div>
        </div>
        <button class="watch-del" title="Listeden Çıkar">✕</button>
      </div>
    `;

    row.addEventListener('click', (e) => {
      if (e.target.classList.contains('watch-del')) {
        state.watchlist.splice(idx, 1);
        saveWatchlist();
        renderWatchlist();
        return;
      }
      loadSymbolData(item.symbol, item.market);
      const rightbar = document.getElementById('rightbar');
      if (rightbar) rightbar.classList.remove('open'); // Mobilde seçince çekmeceyi kapat
    });

    container.appendChild(row);
  });
}

async function refreshAllWatchlistQuotes() {
  // Kripto fiyatları için toplu Binance ticker isteği
  try {
    const res = await fetch('[https://api.binance.com/api/v3/ticker/24hr](https://api.binance.com/api/v3/ticker/24hr)');
    if (res.ok) {
      const tickers = await res.json();
      const map = new Map(tickers.map(t => [t.symbol, t]));
      state.watchlist.forEach(w => {
        if (w.market === 'kripto' && map.has(w.symbol)) {
          const t = map.get(w.symbol);
          state.quoteCache[w.symbol] = {
            price: parseFloat(t.lastPrice),
            pct: parseFloat(t.priceChangePercent)
          };
        }
      });
    }
  } catch {}

  // Diğer BIST / ABD / Emtia sembolleri için hızlı son 2 gün verisi
  for (const w of state.watchlist) {
    if (w.market === 'kripto' && state.quoteCache[w.symbol]) continue;
    try {
      const candles = await fetchYahooCandles(w.symbol, w.market, '1d');
      if (candles.length >= 2) {
        const last = candles[candles.length - 1];
        const prev = candles[candles.length - 2];
        const pct = prev.close ? ((last.close - prev.close) / prev.close) * 100 : 0;
        state.quoteCache[w.symbol] = { price: last.close, pct };
      }
    } catch {}
  }
  renderWatchlist();
}

function resetToHome() {
  loadSymbolData('PLTUR', 'bist', '1d');
}

// Arama Kutusu, Zaman Dilimi ve İzleme Listesi Olayları
document.addEventListener('DOMContentLoaded', () => {
  const symInput = document.getElementById('symbolInput');
  const searchBox = document.getElementById('searchResults');

  if (symInput && searchBox) {
    symInput.addEventListener('input', () => {
      const q = symInput.value.trim().toUpperCase();
      if (!q) {
        searchBox.style.display = 'none';
        return;
      }
      const matches = SYMBOL_CATALOG.filter(s => s.symbol.includes(q) || s.name.toUpperCase().includes(q));
      searchBox.innerHTML = '';
      matches.forEach(m => {
        const div = document.createElement('div');
        div.className = 'search-item';
        div.innerHTML = `<div><strong>${m.symbol}</strong> <small>${m.name}</small></div><small>${m.market.toUpperCase()}</small>`;
        div.onclick = () => {
          searchBox.style.display = 'none';
          loadSymbolData(m.symbol, m.market);
        };
        searchBox.appendChild(div);
      });
      searchBox.style.display = matches.length ? 'block' : 'none';
    });

    symInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        searchBox.style.display = 'none';
        const val = symInput.value.trim().toUpperCase();
        if (val) loadSymbolData(val);
      }
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-wrapper')) searchBox.style.display = 'none';
    });
  }

  document.querySelectorAll('.market-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const mkt = btn.dataset.market;
      const defaults = { bist: 'PLTUR', kripto: 'BTCUSDT', abd: 'NDX', emtia: 'XAUUSD' };
      loadSymbolData(defaults[mkt] || 'PLTUR', mkt);
    });
  });

  document.querySelectorAll('.tf-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      loadSymbolData(state.symbol, state.market, btn.dataset.tf);
    });
  });

  const btnAddWatch = document.getElementById('btnAddWatch');
  const watchAddInput = document.getElementById('watchAddInput');
  if (btnAddWatch && watchAddInput) {
    const addHandler = () => {
      const sym = watchAddInput.value.trim().toUpperCase();
      if (!sym) return;
      if (!state.watchlist.some(w => w.symbol === sym)) {
        state.watchlist.unshift({ symbol: sym, market: detectMarketForSymbol(sym) });
        saveWatchlist();
        renderWatchlist();
        refreshAllWatchlistQuotes();
        showToast(`${sym} izleme listesine eklendi.`);
      }
      watchAddInput.value = '';
    };
    btnAddWatch.addEventListener('click', addHandler);
    watchAddInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') addHandler(); });
  }

  const btnRefresh = document.getElementById('btnRefreshWatchlist');
  if (btnRefresh) {
    btnRefresh.addEventListener('click', () => {
      refreshAllWatchlistQuotes();
      loadSymbolData(state.symbol, state.market, state.tf);
      showToast('Fiyatlar güncellendi.');
    });
  }

  const btnMobileWatch = document.getElementById('btnToggleWatchlist');
  if (btnMobileWatch) {
    btnMobileWatch.addEventListener('click', () => {
      document.getElementById('rightbar').classList.toggle('open');
    });
  }

  // Başlangıç Yüklemesi (PLTUR 1G) ve Arka Plan İzleme Listesi Güncellemesi
  loadSymbolData('PLTUR', 'bist', '1d').then(() => {
    refreshAllWatchlistQuotes();
  });

  // 20 Saniyede Bir Aktif Grafiği ve İzleme Listesini Canlı Güncelle
  setInterval(() => {
    refreshAllWatchlistQuotes();
  }, 20000);
});
