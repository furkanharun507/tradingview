// indicators.js — Teknik İndikatörler, Harun Sistem v2 ve Pine Script v5/v6 Yorumlayıcı

function calcSMA(values, period) {
  const out = new Array(values.length).fill(null);
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
    if (i >= period) sum -= values[i - period];
    if (i >= period - 1) out[i] = sum / period;
  }
  return out;
}

function calcEMA(values, period) {
  const out = new Array(values.length).fill(null);
  if (values.length < period) return out;
  const k = 2 / (period + 1);
  let sum = 0;
  for (let i = 0; i < period; i++) sum += values[i];
  let ema = sum / period;
  out[period - 1] = ema;
  for (let i = period; i < values.length; i++) {
    ema = values[i] * k + ema * (1 - k);
    out[i] = ema;
  }
  return out;
}

function calcKAMA(values, period = 21, fast = 2, slow = 30) {
  const out = new Array(values.length).fill(null);
  if (values.length <= period) return out;
  const fastSC = 2 / (fast + 1);
  const slowSC = 2 / (slow + 1);
  out[period - 1] = values[period - 1];

  for (let i = period; i < values.length; i++) {
    const change = Math.abs(values[i] - values[i - period]);
    let volatility = 0;
    for (let j = 0; j < period; j++) {
      volatility += Math.abs(values[i - j] - values[i - j - 1]);
    }
    const er = volatility !== 0 ? change / volatility : 0;
    const sc = Math.pow(er * (fastSC - slowSC) + slowSC, 2);
    out[i] = out[i - 1] + sc * (values[i] - out[i - 1]);
  }
  return out;
}

function calcBollinger(values, period = 20, mult = 2) {
  const mid = calcSMA(values, period);
  const upper = new Array(values.length).fill(null);
  const lower = new Array(values.length).fill(null);

  for (let i = period - 1; i < values.length; i++) {
    let sumSq = 0;
    for (let j = 0; j < period; j++) {
      const diff = values[i - j] - mid[i];
      sumSq += diff * diff;
    }
    const std = Math.sqrt(sumSq / period);
    upper[i] = mid[i] + mult * std;
    lower[i] = mid[i] - mult * std;
  }
  return { upper, mid, lower };
}

function calcRSI(values, period = 14) {
  const out = new Array(values.length).fill(null);
  if (values.length <= period) return out;
  let gainSum = 0, lossSum = 0;
  for (let i = 1; i <= period; i++) {
    const diff = values[i] - values[i - 1];
    if (diff >= 0) gainSum += diff;
    else lossSum -= diff;
  }
  let avgGain = gainSum / period;
  let avgLoss = lossSum / period;
  out[period] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);

  for (let i = period + 1; i < values.length; i++) {
    const diff = values[i] - values[i - 1];
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? -diff : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    out[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
  }
  return out;
}

function calcATR(candles, period = 14) {
  const tr = candles.map((c, i) => {
    if (i === 0) return c.high - c.low;
    const prevC = candles[i - 1].close;
    return Math.max(c.high - c.low, Math.abs(c.high - prevC), Math.abs(c.low - prevC));
  });
  return calcEMA(tr, period);
}

// Ay Evresi Hesaplayıcı (Harun Sistem v2 için)
function getMoonPhase(unixSeconds) {
  const synodicMonth = 2551443; // saniye cinsinden (~29.53 gün)
  const knownNewMoon = 947182440; // 6 Ocak 2000 Yeni Ay
  const phase = ((unixSeconds - knownNewMoon) % synodicMonth) / synodicMonth;
  return phase < 0 ? phase + 1 : phase;
}

function removeIndicator(id) {
  const idx = state.indicators.findIndex(ind => ind.id === id);
  if (idx === -1) return;
  const ind = state.indicators[idx];
  (ind.seriesList || []).forEach(s => {
    try { chart.removeSeries(s); } catch {}
  });
  if (ind.hasMarkers) {
    try { candleSeries.setMarkers([]); } catch {}
  }
  state.indicators.splice(idx, 1);
  renderIndicatorLegend();
}

function renderIndicatorLegend() {
  const list = document.getElementById('activeIndicatorsList');
  if (!list) return;
  list.innerHTML = '';
  state.indicators.forEach(ind => {
    const pill = document.createElement('div');
    pill.className = 'ind-pill';
    pill.innerHTML = `<span style="color:${ind.color || '#2962ff'}; font-weight:700;">●</span>
      <span>${ind.name}</span>
      <button title="Kaldır" onclick="removeIndicator('${ind.id}')">✕</button>`;
    list.appendChild(pill);
  });
}

function mapSeriesData(candles, arr) {
  const res = [];
  for (let i = 0; i < candles.length; i++) {
    if (arr[i] !== null && arr[i] !== undefined && !isNaN(arr[i])) {
      res.push({ time: candles[i].time, value: arr[i] });
    }
  }
  return res;
}

function buildIndicatorInstance(config) {
  const candles = state.candles;
  if (!candles || !candles.length) return;

  // Varsa eski serileri temizle
  (config.seriesList || []).forEach(s => {
    try { chart.removeSeries(s); } catch {}
  });
  config.seriesList = [];

  const closes = candles.map(c => c.close);

  if (config.type === 'bb') {
    const { upper, mid, lower } = calcBollinger(closes, config.period || 20, config.mult || 2);
    const sU = chart.addLineSeries({ color: '#2962ff', lineWidth: 1, title: 'BB Üst' });
    const sM = chart.addLineSeries({ color: '#ff9800', lineWidth: 1, title: 'BB Orta' });
    const sL = chart.addLineSeries({ color: '#2962ff', lineWidth: 1, title: 'BB Alt' });
    sU.setData(mapSeriesData(candles, upper));
    sM.setData(mapSeriesData(candles, mid));
    sL.setData(mapSeriesData(candles, lower));
    config.seriesList.push(sU, sM, sL);
  } else if (config.type === 'kama') {
    const kama = calcKAMA(closes, config.period || 21);
    const sK = chart.addLineSeries({ color: config.color || '#e040fb', lineWidth: 2, title: `KAMA (${config.period || 21})` });
    sK.setData(mapSeriesData(candles, kama));
    config.seriesList.push(sK);
  } else if (config.type === 'ema_triple') {
    const e20 = calcEMA(closes, 20);
    const e50 = calcEMA(closes, 50);
    const e200 = calcEMA(closes, 200);
    const s1 = chart.addLineSeries({ color: '#00e676', lineWidth: 1, title: 'EMA 20' });
    const s2 = chart.addLineSeries({ color: '#ffeb3b', lineWidth: 1, title: 'EMA 50' });
    const s3 = chart.addLineSeries({ color: '#ff5252', lineWidth: 2, title: 'EMA 200' });
    s1.setData(mapSeriesData(candles, e20));
    s2.setData(mapSeriesData(candles, e50));
    s3.setData(mapSeriesData(candles, e200));
    config.seriesList.push(s1, s2, s3);
  } else if (config.type === 'rsi') {
    const rsi = calcRSI(closes, config.period || 14);
    const sR = chart.addLineSeries({
      color: '#ab47bc',
      lineWidth: 2,
      priceScaleId: 'rsi_scale',
      title: 'RSI (14)'
    });
    chart.priceScale('rsi_scale').applyOptions({
      scaleMargins: { top: 0.78, bottom: 0.02 }
    });
    sR.setData(mapSeriesData(candles, rsi));
    config.seriesList.push(sR);
  } else if (config.type === 'vpvr') {
    // POC (Point of Control) ve Hacim Ağırlıklı Değer Bölgesi Çizgileri
    const minP = Math.min(...candles.map(c => c.low));
    const maxP = Math.max(...candles.map(c => c.high));
    const bins = 24;
    const step = (maxP - minP) / bins || 1;
    const volBins = new Array(bins).fill(0);

    candles.forEach(c => {
      const idx = Math.min(bins - 1, Math.floor((c.close - minP) / step));
      volBins[idx] += c.volume || 1;
    });

    let maxBinIdx = 0;
    for (let i = 1; i < bins; i++) {
      if (volBins[i] > volBins[maxBinIdx]) maxBinIdx = i;
    }
    const pocPrice = minP + (maxBinIdx + 0.5) * step;
    const pocLine = chart.addLineSeries({
      color: '#ff9800',
      lineWidth: 2,
      lineStyle: 2,
      title: `POC (${formatTrPrice(pocPrice)})`
    });
    pocLine.setData(candles.map(c => ({ time: c.time, value: pocPrice })));
    config.seriesList.push(pocLine);
  } else if (config.type === 'harun_v2') {
    // Harun Sistem v2: EMA 200 + KAMA 21 + ATR Risk Bandı + Likidite Tuzakları & Ay Evreleri
    const ema200 = calcEMA(closes, 200);
    const kama21 = calcKAMA(closes, 21);
    const atr14 = calcATR(candles, 14);

    const sEma = chart.addLineSeries({ color: '#ff5252', lineWidth: 2, title: 'EMA 200' });
    const sKama = chart.addLineSeries({ color: '#00e5ff', lineWidth: 2, title: 'KAMA 21' });
    const sRiskUp = chart.addLineSeries({ color: 'rgba(242,54,69,0.55)', lineWidth: 1, lineStyle: 2, title: 'ATR Direnç' });
    const sRiskDn = chart.addLineSeries({ color: 'rgba(8,153,129,0.55)', lineWidth: 1, lineStyle: 2, title: 'ATR Destek' });

    const upBand = kama21.map((k, i) => (k !== null && atr14[i] !== null ? k + atr14[i] * 2 : null));
    const dnBand = kama21.map((k, i) => (k !== null && atr14[i] !== null ? k - atr14[i] * 2 : null));

    sEma.setData(mapSeriesData(candles, ema200));
    sKama.setData(mapSeriesData(candles, kama21));
    sRiskUp.setData(mapSeriesData(candles, upBand));
    sRiskDn.setData(mapSeriesData(candles, dnBand));
    config.seriesList.push(sEma, sKama, sRiskUp, sRiskDn);

    // Likidite Tuzağı Sinyalleri ve Ay Evresi İşaretçileri
    const markers = [];
    for (let i = 2; i < candles.length; i++) {
      const c = candles[i];
      const prev = candles[i - 1];
      // Ayı Tuzağı (Önceki dibin altına sarkıp üstünde kapanış)
      if (c.low < prev.low && c.close > prev.low && c.close > c.open) {
        markers.push({
          time: c.time,
          position: 'belowBar',
          color: '#089981',
          shape: 'arrowUp',
          text: 'AL TUZAK'
        });
      }
      // Boğa Tuzağı (Önceki tepenin üstüne çıkıp altında kapanış)
      else if (c.high > prev.high && c.close < prev.high && c.close < c.open) {
        markers.push({
          time: c.time,
          position: 'aboveBar',
          color: '#f23645',
          shape: 'arrowDown',
          text: 'SAT TUZAK'
        });
      }

      // Dolunay / Yeni Ay Evresi Kontrolü
      const pNow = getMoonPhase(c.time);
      const pPrev = getMoonPhase(prev.time);
      if (pPrev > 0.9 && pNow < 0.1) {
        markers.push({ time: c.time, position: 'aboveBar', color: '#ffd54f', shape: 'circle', text: '🌑' });
      } else if (pPrev < 0.5 && pNow >= 0.5) {
        markers.push({ time: c.time, position: 'belowBar', color: '#fff59d', shape: 'circle', text: '🌕' });
      }
    }
    candleSeries.setMarkers(markers);
    config.hasMarkers = true;
  } else if (config.type === 'custom_pine') {
    // Pine Script Kodundan Derlenen Çoklu Plot Serileri
    const plots = parseAndComputePine(config.code, candles);
    plots.forEach(p => {
      const s = chart.addLineSeries({
        color: p.color,
        lineWidth: p.linewidth,
        title: p.title
      });
      s.setData(mapSeriesData(candles, p.data));
      config.seriesList.push(s);
    });
  }
}

// Pine Script v5/v6 Hafif Yorumlayıcısı (ta.ema, ta.sma, ta.kama, ta.bb, ta.rsi, plot)
function parseAndComputePine(code, candles) {
  const closes = candles.map(c => c.close);
  const opens = candles.map(c => c.open);
  const highs = candles.map(c => c.high);
  const lows = candles.map(c => c.low);
  const vars = { close: closes, open: opens, high: highs, low: lows };
  const plots = [];

  const lines = code.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('//'));

  // input.int veya input.float değişkenlerini oku
  lines.forEach(line => {
    const inpMatch = line.match(/^([a-zA-Z0-9_]+)\s*=\s*input(?:\.(?:int|float))?\(\s*([0-9.]+)/);
    if (inpMatch) {
      vars[inpMatch[1]] = Number(inpMatch[2]);
    }
  });

  const evalExpr = (expr) => {
    expr = expr.trim();
    if (vars[expr] && Array.isArray(vars[expr])) return vars[expr];

    // ta.ema(src, len)
    let m = expr.match(/ta\.ema\(\s*([a-zA-Z0-9_]+)\s*,\s*([a-zA-Z0-9_.]+)\s*\)/);
    if (m) {
      const src = vars[m[1]] || closes;
      const len = Number(vars[m[2]] !== undefined ? vars[m[2]] : m[2]) || 20;
      return calcEMA(src, len);
    }

    // ta.sma(src, len)
    m = expr.match(/ta\.sma\(\s*([a-zA-Z0-9_]+)\s*,\s*([a-zA-Z0-9_.]+)\s*\)/);
    if (m) {
      const src = vars[m[1]] || closes;
      const len = Number(vars[m[2]] !== undefined ? vars[m[2]] : m[2]) || 20;
      return calcSMA(src, len);
    }

    // ta.kama(src, len)
    m = expr.match(/ta\.kama\(\s*([a-zA-Z0-9_]+)\s*,\s*([a-zA-Z0-9_.]+)\s*\)/);
    if (m) {
      const src = vars[m[1]] || closes;
      const len = Number(vars[m[2]] !== undefined ? vars[m[2]] : m[2]) || 21;
      return calcKAMA(src, len);
    }

    return null;
  };

  lines.forEach(line => {
    // Değişken atamaları: myLine = ta.ema(close, 50)
    const assignMatch = line.match(/^([a-zA-Z0-9_]+)\s*=\s*(.+)$/);
    if (assignMatch && !line.startsWith('indicator') && !line.startsWith('plot')) {
      const val = evalExpr(assignMatch[2]);
      if (val) vars[assignMatch[1]] = val;
    }

    // Bollinger tuple ataması: [mid, upper, lower] = ta.bb(close, 20, 2)
    const bbMatch = line.match(/^\[([a-zA-Z0-9_]+)\s*,\s*([a-zA-Z0-9_]+)\s*,\s*([a-zA-Z0-9_]+)\]\s*=\s*ta\.bb\(\s*([a-zA-Z0-9_]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)\s*\)/);
    if (bbMatch) {
      const src = vars[bbMatch[4]] || closes;
      const bb = calcBollinger(src, Number(bbMatch[5]), Number(bbMatch[6]));
      vars[bbMatch[1]] = bb.mid;
      vars[bbMatch[2]] = bb.upper;
      vars[bbMatch[3]] = bb.lower;
    }

    // plot(...) çağrıları
    const plotMatch = line.match(/^plot\((.+)\)$/);
    if (plotMatch) {
      const args = plotMatch[1];
      const firstArg = args.split(',')[0].trim();
      const data = evalExpr(firstArg);
      if (data) {
        const hexMatch = args.match(/#([0-9a-fA-F]{6})/);
        const lwMatch = args.match(/linewidth\s*=\s*(\d+)/);
        const titleMatch = args.match(/title\s*=\s*['"]([^'"]+)['"]/);
        plots.push({
          data,
          color: hexMatch ? `#${hexMatch[1]}` : '#2962ff',
          linewidth: lwMatch ? Number(lwMatch[1]) : 2,
          title: titleMatch ? titleMatch[1] : firstArg
        });
      }
    }
  });

  if (!plots.length) {
    plots.push({ data: calcEMA(closes, 21), color: '#2962ff', linewidth: 2, title: 'Pine EMA 21' });
  }
  return plots;
}

function addPresetIndicator(presetKey) {
  const names = {
    harun_v2: 'Harun Sistem v2',
    bb: 'Bollinger Bantları (20, 2)',
    kama: 'KAMA (21)',
    ema_triple: 'EMA 20 / 50 / 200',
    vpvr: 'Hacim Profili (POC)',
    rsi: 'RSI (14)'
  };
  const colors = {
    harun_v2: '#00e5ff',
    bb: '#2962ff',
    kama: '#e040fb',
    ema_triple: '#00e676',
    vpvr: '#ff9800',
    rsi: '#ab47bc'
  };

  const ind = {
    id: 'ind_' + Date.now() + '_' + Math.floor(Math.random() * 999),
    type: presetKey,
    name: names[presetKey] || presetKey,
    color: colors[presetKey] || '#2962ff',
    seriesList: []
  };

  buildIndicatorInstance(ind);
  state.indicators.push(ind);
  renderIndicatorLegend();
  showToast(`${ind.name} grafiğe eklendi.`);
}

function addIndicatorFromPine(name, code) {
  const ind = {
    id: 'pine_' + Date.now(),
    type: 'custom_pine',
    name: name || 'Özel Pine Script',
    code,
    color: '#00e676',
    seriesList: []
  };
  buildIndicatorInstance(ind);
  state.indicators.push(ind);
  renderIndicatorLegend();
}

function rebuildAllIndicators() {
  state.indicators.forEach(ind => buildIndicatorInstance(ind));
  renderIndicatorLegend();
}

function renderSavedScriptsList() {
  const container = document.getElementById('savedScriptsList');
  if (!container) return;
  container.innerHTML = '';
  if (!state.savedScripts.length) {
    container.innerHTML = '<span style="font-size:11px; color:#787b86;">Henüz kayıtlı özel Pine Script yok.</span>';
    return;
  }
  state.savedScripts.forEach((sc, idx) => {
    const chip = document.createElement('div');
    chip.className = 'saved-script-chip';
    chip.innerHTML = `<span>${sc.name}</span>
      <button onclick="applySavedScript(${idx})">+ Ekle</button>
      <button style="color:#f23645;" onclick="deleteSavedScript(${idx})">✕</button>`;
    container.appendChild(chip);
  });
}

function applySavedScript(idx) {
  const sc = state.savedScripts[idx];
  if (!sc) return;
  addIndicatorFromPine(sc.name, sc.code);
  showToast(`${sc.name} grafiğe eklendi.`);
}

function deleteSavedScript(idx) {
  state.savedScripts.splice(idx, 1);
  localStorage.setItem('harun_saved_pine_scripts', JSON.stringify(state.savedScripts));
  renderSavedScriptsList();
}

document.addEventListener('DOMContentLoaded', () => {
  const drawer = document.getElementById('pineDrawer');
  const btnToggle = document.getElementById('btnTogglePine');
  const btnClose = document.getElementById('btnClosePine');

  if (btnToggle && drawer) {
    btnToggle.addEventListener('click', () => {
      drawer.classList.toggle('hidden');
      renderSavedScriptsList();
    });
  }
  if (btnClose && drawer) {
    btnClose.addEventListener('click', () => drawer.classList.add('hidden'));
  }

  document.querySelectorAll('.dtab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.dtab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.dataset.dtab;
      document.getElementById('dtabPresets').classList.toggle('hidden', target !== 'presets');
      document.getElementById('dtabEditor').classList.toggle('hidden', target !== 'editor');
    });
  });

  document.querySelectorAll('.add-ind-btn').forEach(btn => {
    btn.addEventListener('click', () => addPresetIndicator(btn.dataset.preset));
  });

  const btnSample = document.getElementById('btnLoadSamplePine');
  if (btnSample) {
    btnSample.addEventListener('click', () => {
      document.getElementById('pineScriptName').value = 'KAMA + Bollinger Kombine';
      document.getElementById('pineCodeInput').value = `//@version=6
indicator("KAMA + Bollinger Kombine", overlay=true)
kamaLine = ta.kama(close, 21)
[mid, upper, lower] = ta.bb(close, 20, 2)
plot(kamaLine, color=#e040fb, linewidth=2, title="KAMA 21")
plot(upper, color=#2962ff, linewidth=1, title="BB Üst")
plot(lower, color=#2962ff, linewidth=1, title="BB Alt")`;
    });
  }

  const btnRunPine = document.getElementById('btnRunPine');
  if (btnRunPine) {
    btnRunPine.addEventListener('click', () => {
      const name = document.getElementById('pineScriptName').value.trim() || 'Özel Script';
      const code = document.getElementById('pineCodeInput').value.trim();
      const status = document.getElementById('pineStatus');
      if (!code) {
        if (status) { status.style.color = '#f23645'; status.textContent = 'Lütfen Pine Script kodu girin.'; }
        return;
      }
      addIndicatorFromPine(name, code);
      state.savedScripts.push({ name, code });
      localStorage.setItem('harun_saved_pine_scripts', JSON.stringify(state.savedScripts));
      renderSavedScriptsList();
      if (status) { status.style.color = '#089981'; status.textContent = `✓ "${name}" derlendi, grafiğe eklendi ve kaydedildi.`; }
      showToast(`${name} grafiğe eklendi ve kaydedildi.`);
    });
  }
});
