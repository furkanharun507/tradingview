// =========================================================================
// 3. PINE SCRIPT v5/v6 DERLEYİCİ, HARUN SİSTEM v2, KAMA (TVta), ATR & KALMAN
//    (TradingView Birebir Görsel Uyum - Kutular & Aç/Kapat + Özelleştirilebilir Simgeler)
// =========================================================================
if (typeof hexToRgba !== 'function') { window.hexToRgba = function(hex, alpha = 0.2) {
  if (!hex || !hex.startsWith("#")) return `rgba(41, 98, 255, ${alpha})`;
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map(c => c + c).join("") : clean;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}; }

function calcEMA(vals, period) {
  const k = 2 / (period + 1);
  const res = new Array(vals.length).fill(null);
  let ema = null;
  for (let i = 0; i < vals.length; i++) {
    const v = vals[i];
    if (v === null || v === undefined || isNaN(v)) { res[i] = ema; continue; }
    ema = ema === null ? v : v * k + ema * (1 - k);
    res[i] = ema;
  }
  return res;
}

function calcSMA(vals, period) {
  const res = new Array(vals.length).fill(null);
  let sum = 0, validCount = 0;
  for (let i = 0; i < vals.length; i++) {
    const v = vals[i];
    if (v !== null && v !== undefined && !isNaN(v)) { sum += v; validCount++; }
    if (i >= period) {
      const old = vals[i - period];
      if (old !== null && old !== undefined && !isNaN(old)) { sum -= old; validCount--; }
    }
    if (i >= period - 1 && validCount > 0) res[i] = sum / validCount;
  }
  return res;
}

function calcRMA(vals, period) {
  const alpha = 1 / period;
  const res = new Array(vals.length).fill(null);
  let rma = null;
  for (let i = 0; i < vals.length; i++) {
    const v = vals[i];
    if (v === null || v === undefined || isNaN(v)) { res[i] = rma; continue; }
    rma = rma === null ? v : alpha * v + (1 - alpha) * rma;
    res[i] = rma;
  }
  return res;
}

function calcWMA(vals, period) {
  const res = new Array(vals.length).fill(null);
  const denom = (period * (period + 1)) / 2;
  for (let i = period - 1; i < vals.length; i++) {
    let sum = 0, valid = true;
    for (let j = 0; j < period; j++) {
      const v = vals[i - j];
      if (v === null || v === undefined || isNaN(v)) { valid = false; break; }
      sum += v * (period - j);
    }
    if (valid) res[i] = sum / denom;
  }
  return res;
}

function calcVWMA(vals, vols, period) {
  const res = new Array(vals.length).fill(null);
  for (let i = period - 1; i < vals.length; i++) {
    let pv = 0, vSum = 0;
    for (let j = 0; j < period; j++) {
      const c = vals[i - j], v = vols[i - j] || 0;
      if (c !== null && c !== undefined && !isNaN(c)) { pv += c * v; vSum += v; }
    }
    res[i] = vSum > 0 ? pv / vSum : vals[i];
  }
  return res;
}

function calcStdev(vals, period) {
  const res = new Array(vals.length).fill(null);
  for (let i = period - 1; i < vals.length; i++) {
    const slice = vals.slice(i - period + 1, i + 1).filter(x => x !== null && !isNaN(x));
    if (slice.length < period) continue;
    const mean = slice.reduce((a, b) => a + b, 0) / period;
    const variance = slice.reduce((a, b) => a + (b - mean) ** 2, 0) / period;
    res[i] = Math.sqrt(variance);
  }
  return res;
}

function calcKAMA(src, erLen = 10, fastLen = 2, slowLen = 30) {
  const fastSC = 2 / (fastLen + 1);
  const slowSC = 2 / (slowLen + 1);
  const res = new Array(src.length).fill(null);
  let kama = null;
  for (let i = 0; i < src.length; i++) {
    if (i < erLen) { kama = src[i]; res[i] = kama; continue; }
    const change = Math.abs(src[i] - src[i - erLen]);
    let volatility = 0;
    for (let j = i - erLen + 1; j <= i; j++) volatility += Math.abs(src[j] - src[j - 1]);
    const er = volatility !== 0 ? change / volatility : 0;
    const sc = Math.pow(er * (fastSC - slowSC) + slowSC, 2);
    kama = kama === null ? src[i] : kama + sc * (src[i] - kama);
    res[i] = kama;
  }
  return res;
}

function calcRSI(closes, period = 14) {
  const gains = [0], losses = [0];
  for (let i = 1; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    gains.push(diff > 0 ? diff : 0);
    losses.push(diff < 0 ? -diff : 0);
  }
  const avgG = calcRMA(gains, period);
  const avgL = calcRMA(losses, period);
  return closes.map((_, i) => {
    if (avgG[i] === null || avgL[i] === null) return 50;
    if (avgL[i] === 0) return 100;
    const rs = avgG[i] / avgL[i];
    return 100 - 100 / (1 + rs);
  });
}

function calcATR(candles, period = 14, smoothing = "RMA") {
  const tr = candles.map((c, i) => {
    if (i === 0) return c.high - c.low;
    const pc = candles[i - 1].close;
    return Math.max(c.high - c.low, Math.abs(c.high - pc), Math.abs(c.low - pc));
  });
  if (smoothing === "SMA") return calcSMA(tr, period);
  if (smoothing === "EMA") return calcEMA(tr, period);
  if (smoothing === "WMA") return calcWMA(tr, period);
  return calcRMA(tr, period);
}

function calcADX(candles, diLen = 14, adxSmooth = 14) {
  const tr = [], plusDM = [], minusDM = [];
  for (let i = 0; i < candles.length; i++) {
    if (i === 0) { tr.push(candles[i].high - candles[i].low); plusDM.push(0); minusDM.push(0); continue; }
    const h = candles[i].high, l = candles[i].low, ph = candles[i - 1].high, pl = candles[i - 1].low, pc = candles[i - 1].close;
    tr.push(Math.max(h - l, Math.abs(h - pc), Math.abs(l - pc)));
    const up = h - ph, down = pl - l;
    plusDM.push(up > down && up > 0 ? up : 0);
    minusDM.push(down > up && down > 0 ? down : 0);
  }
  const str = calcRMA(tr, diLen);
  const spdm = calcRMA(plusDM, diLen);
  const smdm = calcRMA(minusDM, diLen);
  const dx = candles.map((_, i) => {
    if (!str[i]) return 0;
    const pdi = (100 * spdm[i]) / str[i];
    const mdi = (100 * smdm[i]) / str[i];
    return (pdi + mdi) > 0 ? (100 * Math.abs(pdi - mdi)) / (pdi + mdi) : 0;
  });
  return calcRMA(dx, adxSmooth);
}

function calcKalmanFilter(src, length, R = 0.01, Q = 0.1) {
  const res = new Array(src.length).fill(null);
  let estimate = null;
  let errorEst = 1.0;
  const errorMeas = R * length;
  for (let i = 0; i < src.length; i++) {
    if (i === 0) { estimate = src[0]; res[i] = estimate; continue; }
    if (estimate === null) estimate = src[i - 1];
    const prediction = estimate;
    const kalmanGain = errorEst / (errorEst + errorMeas);
    estimate = prediction + kalmanGain * (src[i] - prediction);
    errorEst = (1 - kalmanGain) * errorEst + Q / length;
    res[i] = estimate;
  }
  return res;
}

// Çakılı Şablonlar (KAMA ve ATR her zaman sabit kalır, silinemez)
const PINNED_TEMPLATE_KEYS = ["kama", "atr"];

const BUILTIN_TEMPLATE_META = {
  kama: {
    label: "📌 Kaufman's adaptive moving average (KAMA)",
    code: `//@version=6
indicator("Kaufman's adaptive moving average", "KAMA", true, timeframe = "", timeframe_gaps = true)

import TradingView/ta/11 as TVta

// Inputs
float sourceInput  = input.source(close, "Source")
int   erLenInput   = input.int(10, "ER length",   1)
int   fastLenInput = input.int(2,  "Fast length", 1)
int   slowLenInput = input.int(30, "Slow length", 1)

// Calculate and plot the KAMA value.
plot(TVta.kama(sourceInput, erLenInput, fastLenInput, slowLenInput), "KAMA", color=#ff9800, linewidth=2)`
  },
  atr: {
    label: "📌 Average true range (ATR)",
    code: `//@version=6
indicator(title="Average true range", shorttitle="ATR", overlay=false, timeframe="", timeframe_gaps=true)
length = input.int(title="Length", defval=14, minval=1)
smoothing = input.string(title="Smoothing", defval="RMA", options=["RMA", "SMA", "EMA", "WMA"])
ma_function(source, length) =>
	switch smoothing
		"RMA" => ta.rma(source, length)
		"SMA" => ta.sma(source, length)
		"EMA" => ta.ema(source, length)
		=> ta.wma(source, length)
plot(ma_function(ta.tr(true), length), title = "ATR", color=color.new(#B71C1C, 0))`
  },
  harun_sistem_v2: {
    label: "Harun Sistem v2 (Tam Sürüm + BB)",
    code: `//@version=6
indicator("Harun Sistem v2 - Tam Sürüm (Ay Döngüsü Fix & ATR Risk & VCC Fix)", overlay=true)
int ema_len         = input.int(200, title="EMA Periyodu")
int kama_len        = input.int(21, title="KAMA Periyodu")
int adx_len         = input.int(14, title="ADX Periyodu")
int adx_esik        = input.int(20, title="ADX Yatay Piyasa Eşiği")
int m_length1       = input.int(20, title="Kısa Vade Mum Kontrolü (M1)")
int m_length2       = input.int(50, title="Orta Vade Mum Kontrolü (M2)")
int vol_ma_len      = input.int(20, title="Hacim Ortalaması Periyodu")
int rsi_len         = input.int(14, title="RSI Periyodu")
int max_signal_age  = input.int(5, title="Ham Sinyal Hafıza Süresi (Mum)")
int row_count       = input.int(30, title="VCC Satır Sayısı")
int bar_lookback    = input.int(200, title="Geriye Dönük Mum Sayısı")
int profile_width   = input.int(30, title="Profil Genişliği (Bar)")
int atr_len         = input.int(14, title="ATR Periyodu")
float atr_mult_sl   = input.float(1.5, title="Stop Loss ATR Çarpanı")
float rr_ratio      = input.float(2.0, title="Risk / Ödül Oranı")
int length          = input.int(20, title="BB Length")
float mult          = input.float(2.0, title="BB StdDev")
bool show_ralli_long   = input.bool(true, title="Ralli Long Simgesini Göster")
string ralli_long_shape  = input.string("arrowUp", title="Ralli Long Simgesi", options=["arrowUp", "arrowDown", "circle", "square"])
bool show_tuzak_long   = input.bool(true, title="Tuzak Long Simgesini Göster")
string tuzak_long_shape  = input.string("square", title="Tuzak Long Simgesi", options=["arrowUp", "arrowDown", "circle", "square"])
bool show_ralli_short  = input.bool(true, title="Ralli Short Simgesini Göster")
string ralli_short_shape = input.string("arrowDown", title="Ralli Short Simgesi", options=["arrowUp", "arrowDown", "circle", "square"])
bool show_tuzak_short  = input.bool(true, title="Tuzak Short Simgesini Göster")
string tuzak_short_shape = input.string("square", title="Tuzak Short Simgesi", options=["arrowUp", "arrowDown", "circle", "square"])`
  },
  harun_trade_core_v1: {
    label: "Harun Trade Core v1",
    code: `//@version=6
indicator("Harun Trade Core v1", overlay=true)

emaLen      = input.int(200, "EMA Periyodu", minval=1)
adxLen      = input.int(14, "ADX Periyodu", minval=1)
adxEsik     = input.int(20, "ADX Trend Esigi", minval=1)

brkLen      = input.int(20, "Kirilim / Tuzak Penceresi", minval=2)
volLen      = input.int(20, "Hacim Ortalamasi", minval=1)
rsiLen      = input.int(14, "RSI Periyodu", minval=1)

atrLen      = input.int(14, "ATR Periyodu", minval=1)
slAtrMult   = input.float(1.5, "Stop Loss (x ATR)", minval=0.1, step=0.1)
tpAtrMult   = input.float(3.0, "Take Profit (x ATR)", minval=0.1, step=0.1)`
  },
  kalman_bigbeluga: {
    label: "Kalman Trend Levels [BigBeluga]",
    code: `//@version=5
indicator("Kalman Trend Levels [BigBeluga]", overlay = true)
int short_len     = input.int(50, title="Short Kalman Length")
int long_len      = input.int(150, title="Long Kalman Length")
bool retest_sig   = input.bool(true, "Retest Signals")
bool candle_color = input.bool(true, "Candle Color")
color upper_col = input.color(#13bd6e, "up")
color lower_col = input.color(#af0d4b, "dn")`
  },
  market_bias: {
    label: "Market Bias (CEREBR)",
    code: `//@version=5
indicator(title='Market Bias (CEREBR)', shorttitle='Market Bias', overlay=true)
ha_len = input.int(100, 'Period')
ha_len2 = input.int(100, 'Smoothing')
osc_len = input.int(7, 'Oscillator Period')
show_ha = input.bool(true, 'Show HA Candles')
show_mb = input.bool(true, 'Show Market Bias')
col_bull = input.color(#00e676, 'Bullish')
col_bear = input.color(#ef5350, 'Bearish')`
  },
  volume_profile: {
    label: "Yatay Hacim Profili (Volume Profile)",
    code: `//@version=5
indicator("Ücretsiz Yatay Hacim Profili (Volume Profile)", overlay=true)
row_count = input.int(30, title="Hacim Satır Sayısı (Hassasiyet)")
bar_lookback = input.int(200, title="Geriye Dönük Kaç Mum Ölçülsün?")
profile_width = input.int(30, title="Profil Genişliği (Bar Sayısı Olarak)")`
  },
  bb: {
    label: "Bollinger Bantları (20, 2.0)",
    code: `//@version=5
indicator("Bollinger Bantları (20, 2.0)", overlay=true)
length = input.int(20, "Length")
maType = input.string("SMA", "Basis MA Type")
mult = input.float(2.0, "StdDev")
offset = input.int(0, "Offset")
basis = ta.sma(close, length)
dev = mult * ta.stdev(close, length)
plot(basis, "Basis", color=#2962FF)
plot(basis + dev, "Upper", color=#F23645)
plot(basis - dev, "Lower", color=#089981)`
  },
  ema_ribbon: {
    label: "EMA 21 / 50 / 200 Ribbon",
    code: `//@version=5
indicator("EMA 21 / 50 / 200 Ribbon", overlay=true)
plot(ta.ema(close, 21), "EMA 21", color=#26a69a, linewidth=2)
plot(ta.ema(close, 50), "EMA 50", color=#ff9800, linewidth=2)
plot(ta.ema(close, 200), "EMA 200", color=#ef5350, linewidth=2)`
  }
};

function getHiddenBuiltinTemplates() {
  return JSON.parse(localStorage.getItem("fh_hidden_builtin_templates") || "[]");
}

function renderTemplateDropdown() {
  const sel = document.getElementById("pine-templates");
  if (!sel) return;
  const hidden = getHiddenBuiltinTemplates();
  sel.innerHTML = `<option value="">-- Hazır İndikatör Şablonları --</option>`;
  Object.entries(BUILTIN_TEMPLATE_META).forEach(([key, meta]) => {
    if (!PINNED_TEMPLATE_KEYS.includes(key) && hidden.includes(key)) return;
    const opt = document.createElement("option");
    opt.value = key;
    opt.textContent = meta.label;
    sel.appendChild(opt);
  });

  let delBtn = document.getElementById("delete-builtin-tpl-btn");
  if (!delBtn && sel.parentElement) {
    delBtn = document.createElement("button");
    delBtn.id = "delete-builtin-tpl-btn";
    delBtn.className = "icon-btn";
    delBtn.title = "Seçili Hazır Şablonu Listeden Sil";
    delBtn.style.cssText = "color:#ef5350; padding:3px 7px; font-size:11px;";
    delBtn.textContent = "🗑️ Şablonu Sil";
    sel.parentElement.insertBefore(delBtn, sel.nextSibling);
    delBtn.addEventListener("click", () => {
      const selectedKey = sel.value;
      if (!selectedKey || !BUILTIN_TEMPLATE_META[selectedKey]) {
        alert("Lütfen önce açılır listeden silmek istediğiniz hazır şablonu seçin.");
        return;
      }
      if (PINNED_TEMPLATE_KEYS.includes(selectedKey)) {
        alert("KAMA ve ATR şablonları sistemde çakılıdır, silinemez.");
        return;
      }
      if (!confirm(`"${BUILTIN_TEMPLATE_META[selectedKey].label}" şablonunu listeden kaldırmak istiyor musunuz?`)) return;
      const curHidden = getHiddenBuiltinTemplates();
      if (!curHidden.includes(selectedKey)) curHidden.push(selectedKey);
      localStorage.setItem("fh_hidden_builtin_templates", JSON.stringify(curHidden));
      renderTemplateDropdown();
    });
  }
}
renderTemplateDropdown();

document.addEventListener("change", (e) => {
  if (e.target && e.target.id === "pine-templates") {
    const key = e.target.value;
    const codeEl = document.getElementById("pine-code-input");
    if (key && BUILTIN_TEMPLATE_META[key] && codeEl) {
      codeEl.value = BUILTIN_TEMPLATE_META[key].code;
    }
  }
});

// Hem klasik input(14, "Length") hem defval/title isimli Pine v5/v6 parametrelerini ayrıştırır
function parsePineInputs(code) {
  const inputs = [];
  const lines = code.split(/\r?\n/);
  lines.forEach((line) => {
    const clean = line.trim();
    if (clean.startsWith("//")) return;

    const mSrc = clean.match(/^(?:float\s+|series\s+float\s+)?(\w+)\s*=\s*input\.source\(\s*(?:defval\s*=\s*)?(\w+)(?:\s*,\s*(?:title\s*=\s*)?["']([^"']+)["'])?/);
    if (mSrc) {
      inputs.push({ varName: mSrc[1], type: "source", val: mSrc[2], label: mSrc[3] || mSrc[1] });
      return;
    }

    const mStr = clean.match(/^(?:string\s+)?(\w+)\s*=\s*input\.string\(([^)]+)\)/);
    if (mStr) {
      const args = mStr[2];
      const defM = args.match(/(?:defval\s*=\s*)?["']([^"']+)["']/);
      const titM = args.match(/title\s*=\s*["']([^"']+)["']/);
      const optM = args.match(/options\s*=\s*\[([^\]]+)\]/);
      const options = optM ? optM[1].split(",").map(s => s.trim().replace(/^["']|["']$/g, "")) : null;
      let val = defM ? defM[1] : "RMA";
      if (titM && defM && titM[1] === val) {
        const allQuotes = [...args.matchAll(/["']([^"']+)["']/g)].map(x => x[1]);
        val = allQuotes.find(q => q !== titM[1]) || val;
      }
      inputs.push({ varName: mStr[1], type: "string", val, options, label: titM ? titM[1] : mStr[1] });
      return;
    }

    const mIntNamed = clean.match(/^(?:int\s+)?(\w+)\s*=\s*input(?:\.int)?\(([^)]+)\)/);
    if (mIntNamed && !clean.includes("input.float") && !clean.includes("input.bool") && !clean.includes("input.color")) {
      const args = mIntNamed[2];
      const defM = args.match(/defval\s*=\s*(-?\d+)/) || args.match(/(?:^|,)\s*(-?\d+)\s*(?:,|$)/);
      const titM = args.match(/title\s*=\s*["']([^"']+)["']/) || args.match(/["']([^"']+)["']/);
      if (defM) {
        inputs.push({ varName: mIntNamed[1], type: "int", val: parseInt(defM[1], 10), label: titM ? titM[1] : mIntNamed[1] });
        return;
      }
    }

    const mFlt = clean.match(/^(?:float\s+)?(\w+)\s*=\s*input\.float\(([^)]+)\)/);
    if (mFlt) {
      const args = mFlt[2];
      const defM = args.match(/defval\s*=\s*(-?[\d.]+)/) || args.match(/(?:^|,)\s*(-?[\d.]+)\s*(?:,|$)/);
      const titM = args.match(/title\s*=\s*["']([^"']+)["']/) || args.match(/["']([^"']+)["']/);
      if (defM) {
        inputs.push({ varName: mFlt[1], type: "float", val: parseFloat(defM[1]), label: titM ? titM[1] : mFlt[1] });
        return;
      }
    }

    const mBool = clean.match(/^(?:bool\s+)?(\w+)\s*=\s*input\.bool\(\s*(?:defval\s*=\s*)?(true|false)\s*(?:,\s*(?:title\s*=\s*)?["']([^"']+)["'])?/);
    if (mBool) {
      inputs.push({ varName: mBool[1], type: "bool", val: mBool[2] === "true", label: mBool[3] || mBool[1] });
      return;
    }

    const mCol = clean.match(/^(?:color\s+)?(\w+)\s*=\s*input\.color\(\s*(?:defval\s*=\s*)?(#[0-9a-fA-F]{6}|color\.\w+)\s*(?:,\s*(?:title\s*=\s*)?["']([^"']+)["'])?/);
    if (mCol) {
      const cMap = { "color.lime": "#00e676", "color.green": "#26a69a", "color.red": "#ef5350", "color.blue": "#2962ff" };
      inputs.push({ varName: mCol[1], type: "color", val: cMap[mCol[2]] || mCol[2], label: mCol[3] || mCol[1] });
    }
  });
  return inputs;
}

function getSourceArray(srcName, candles) {
  if (srcName === "open") return candles.map(c => c.open);
  if (srcName === "high") return candles.map(c => c.high);
  if (srcName === "low") return candles.map(c => c.low);
  if (srcName === "hl2") return candles.map(c => (c.high + c.low) / 2);
  if (srcName === "hlc3") return candles.map(c => (c.high + c.low + c.close) / 3);
  if (srcName === "ohlc4") return candles.map(c => (c.open + c.high + c.low + c.close) / 4);
  return candles.map(c => c.close);
}

function resolvePineColor(rawCol, fallback = "#2962ff") {
  if (!rawCol) return fallback;
  const clean = rawCol.trim();
  const newMatch = clean.match(/color\.new\(\s*(#[0-9a-fA-F]{6}|color\.\w+)\s*,/);
  const base = newMatch ? newMatch[1] : clean;
  const colorMap = {
    "color.red": "#ef5350", "color.green": "#26a69a", "color.blue": "#2962ff",
    "color.orange": "#ff9800", "color.yellow": "#fbc02d", "color.white": "#ffffff",
    "color.lime": "#00e676", "color.purple": "#ab47bc"
  };
  return colorMap[base] || (base.startsWith("#") ? base : fallback);
}

function buildVolumeProfileBins(candles, vols, rowCount = 30, barLookback = 200, profileWidth = 30) {
  if (!candles || candles.length < 5) return { bins: [], width: profileWidth };
  const lookback = Math.min(barLookback, candles.length);
  const sliceC = candles.slice(-lookback);
  const sliceV = vols.slice(-lookback);
  const minP = Math.min(...sliceC.map(x => x.low));
  const maxP = Math.max(...sliceC.map(x => x.high));
  const step = (maxP - minP) / rowCount || 1;
  const bins = Array.from({ length: rowCount }, (_, b) => ({
    pLow: minP + b * step,
    pHigh: minP + (b + 1) * step,
    vol: 0
  }));
  sliceC.forEach((c, idx) => {
    if (c.close >= minP && c.close <= maxP) {
      const bIdx = Math.min(rowCount - 1, Math.max(0, Math.floor((c.close - minP) / step)));
      bins[bIdx].vol += sliceV[idx] || 0;
    }
  });
  const maxVol = Math.max(...bins.map(b => b.vol)) || 1;
  return {
    bins: bins.map(b => ({ pLow: b.pLow, pHigh: b.pHigh, ratio: b.vol / maxVol, isPoc: b.vol === maxVol && b.vol > 0 })),
    width: profileWidth
  };
}

function evaluatePineScript(indObj) {
  const candles = state.candles;
  if (!candles || candles.length === 0) return;
  const opens = candles.map(c => c.open);
  const closes = candles.map(c => c.close);
  const highs = candles.map(c => c.high);
  const lows = candles.map(c => c.low);
  const vols = state.volumes.map(v => v.value || 0);
  const code = indObj.code || "";
  const inpMap = {};
  (indObj.inputs || []).forEach(inp => { inpMap[inp.varName] = inp.val; });

  indObj.plots = [];
  indObj.markers = [];
  indObj.adxBgZones = [];
  indObj.fillBands = [];
  indObj.vgcBins = [];
  indObj.boxes = [];
  indObj.customMarkers = [];
  indObj.overlay = !/overlay\s*=\s*false/.test(code);

  // =========================================================================
  // 1. HARUN SİSTEM v2 (Yazısız, Aç/Kapat + Özelleştirilebilir Simgeler, Mum Bazlı KAMA, Ay Döngüsü, ATR SL/TP, VCC)
  // =========================================================================
  if (code.includes("Harun Sistem v2") || indObj.isHarunV2) {
    indObj.isHarunV2 = true;
    const emaLen = Number(inpMap.ema_len || inpMap.emaLen || 200);
    const emaSrc = getSourceArray(inpMap.type_source || "close", candles);
    const kamaLen = Number(inpMap.kama_len || inpMap.kamaLen || 21);
    const adxLen = Number(inpMap.adx_len || inpMap.adxLen || 14);
    const adxThresh = Number(inpMap.adx_esik || inpMap.adxThresh || 20);
    const mLen1 = Number(inpMap.m_length1 || 20);
    const mLen2 = Number(inpMap.m_length2 || 50);
    const volMaLen = Number(inpMap.vol_ma_len || 20);
    const rsiLen = Number(inpMap.rsi_len || 14);
    const maxSigAge = Number(inpMap.max_signal_age || 5);
    const atrLen = Number(inpMap.atr_len || inpMap.atrLen || 14);
    const atrMultSl = Number(inpMap.atr_mult_sl || 1.5);
    const rrRatio = Number(inpMap.rr_ratio || 2.0);
    const rowCount = Number(inpMap.row_count || 30);
    const barLookback = Number(inpMap.bar_lookback || 200);
    const profileWidth = Number(inpMap.profile_width || 30);

    const showRalliLong   = inpMap.show_ralli_long !== false;
    const showTuzakLong   = inpMap.show_tuzak_long !== false;
    const showRalliShort  = inpMap.show_ralli_short !== false;
    const showTuzakShort  = inpMap.show_tuzak_short !== false;
    const ralliLongShape  = inpMap.ralli_long_shape  || "arrowUp";
    const tuzakLongShape  = inpMap.tuzak_long_shape  || "square";
    const ralliShortShape = inpMap.ralli_short_shape || "arrowDown";
    const tuzakShortShape = inpMap.tuzak_short_shape || "square";

    const emaArr = calcEMA(emaSrc, emaLen);
    const kamaArr = calcKAMA(closes, kamaLen);
    const adxArr = calcADX(candles, adxLen, adxLen);
    const atrArr = calcATR(candles, atrLen);
    const volMaArr = calcSMA(vols, volMaLen);
    const rsiArr = calcRSI(closes, rsiLen);

    const highM1 = candles.map((_, i) => i < mLen1 ? null : Math.max(...highs.slice(i - mLen1, i)));
    const lowM1  = candles.map((_, i) => i < mLen1 ? null : Math.min(...lows.slice(i - mLen1, i)));
    const highM2 = candles.map((_, i) => i < mLen2 ? null : Math.max(...highs.slice(i - mLen2, i)));
    const lowM2  = candles.map((_, i) => i < mLen2 ? null : Math.min(...lows.slice(i - mLen2, i)));

    const longSlArr = new Array(candles.length).fill(null);
    const longTpArr = new Array(candles.length).fill(null);
    const shortSlArr = new Array(candles.length).fill(null);
    const shortTpArr = new Array(candles.length).fill(null);

    let activeLongSl = null, activeLongTp = null, activeShortSl = null, activeShortTp = null;
    let lastHamLongIdx = -999, lastHamShortIdx = -999;
    let prevTazeLong = false, prevTazeShort = false;

    for (let i = 1; i < candles.length; i++) {
      const c = candles[i], prev = candles[i - 1];
      const piyasaTrendde = (adxArr[i] || 0) > adxThresh;
      if (!piyasaTrendde) indObj.adxBgZones.push({ idx: i, color: "rgba(120, 123, 134, 0.08)" });

      const hacimArtti = volMaArr[i] !== null && vols[i] > volMaArr[i];
      const highestRsi = i >= mLen1 ? Math.max(...rsiArr.slice(i - mLen1, i)) : rsiArr[i];
      const lowestRsi  = i >= mLen1 ? Math.min(...rsiArr.slice(i - mLen1, i)) : rsiArr[i];
      const momKaybiUp   = rsiArr[i] < highestRsi;
      const momKaybiDown = rsiArr[i] > lowestRsi;

      const crossOverM1 = highM1[i] !== null && highM1[i - 1] !== null && prev.close <= highM1[i - 1] && c.close > highM1[i];
      const crossOverM2 = highM2[i] !== null && highM2[i - 1] !== null && prev.close <= highM2[i - 1] && c.close > highM2[i];
      const crossUnderM1 = lowM1[i] !== null && lowM1[i - 1] !== null && prev.close >= lowM1[i - 1] && c.close < lowM1[i];
      const crossUnderM2 = lowM2[i] !== null && lowM2[i - 1] !== null && prev.close >= lowM2[i - 1] && c.close < lowM2[i];

      const rawLongRalli  = (crossOverM1 || crossOverM2) && hacimArtti;
      const rawShortRalli = (crossUnderM1 || crossUnderM2) && hacimArtti;

      const ayiTuzagiM1 = lowM1[i] !== null && c.low < lowM1[i] && c.close > lowM1[i] && c.close > c.open;
      const ayiTuzagiM2 = lowM2[i] !== null && c.low < lowM2[i] && c.close > lowM2[i] && c.close > c.open;
      const rawAyiTuzagi = (ayiTuzagiM1 || ayiTuzagiM2) && momKaybiDown;

      const bogaTuzagiM1 = highM1[i] !== null && c.high > highM1[i] && c.close < highM1[i] && c.close < c.open;
      const bogaTuzagiM2 = highM2[i] !== null && c.high > highM2[i] && c.close < highM2[i] && c.close < c.open;
      const rawBogaTuzagi = (bogaTuzagiM1 || bogaTuzagiM2) && momKaybiUp;

      const hamLong = rawLongRalli || rawAyiTuzagi;
      const hamShort = rawShortRalli || rawBogaTuzagi;
      if (hamLong) lastHamLongIdx = i;
      if (hamShort) lastHamShortIdx = i;

      const tazeLong = (i - lastHamLongIdx) <= maxSigAge;
      const tazeShort = (i - lastHamShortIdx) <= maxSigAge;

      const longSinyal = hamLong && (piyasaTrendde || prevTazeLong);
      const shortSinyal = hamShort && (piyasaTrendde || prevTazeShort);
      prevTazeLong = tazeLong;
      prevTazeShort = tazeShort;

      if (longSinyal && atrArr[i]) {
        activeLongSl = c.close - atrArr[i] * atrMultSl;
        activeLongTp = c.close + (c.close - activeLongSl) * rrRatio;
        activeShortSl = null; activeShortTp = null;
        if (rawLongRalli && showRalliLong) {
          indObj.markers.push({ time: c.time, position: "belowBar", color: "#ff9800", shape: ralliLongShape, text: "" });
        }
        if (rawAyiTuzagi && showTuzakLong) {
          indObj.markers.push({ time: c.time, position: "belowBar", color: "#ff9800", shape: tuzakLongShape, text: "" });
        }
      }
      if (shortSinyal && atrArr[i]) {
        activeShortSl = c.close + atrArr[i] * atrMultSl;
        activeShortTp = c.close - (activeShortSl - c.close) * rrRatio;
        activeLongSl = null; activeLongTp = null;
        if (rawShortRalli && showRalliShort) {
          indObj.markers.push({ time: c.time, position: "aboveBar", color: "#ab47bc", shape: ralliShortShape, text: "" });
        }
        if (rawBogaTuzagi && showTuzakShort) {
          indObj.markers.push({ time: c.time, position: "aboveBar", color: "#ab47bc", shape: tuzakShortShape, text: "" });
        }
      }

      if (activeLongSl !== null && (c.low <= activeLongSl || c.high >= activeLongTp)) { activeLongSl = null; activeLongTp = null; }
      if (activeShortSl !== null && (c.high >= activeShortSl || c.low <= activeShortTp)) { activeShortSl = null; activeShortTp = null; }

      longSlArr[i] = activeLongSl;
      longTpArr[i] = activeLongTp;
      shortSlArr[i] = activeShortSl;
      shortTpArr[i] = activeShortTp;
    }

    const synodicSec = 2551442.8768992;
    const newMoonRef = 1610514000;
    let prevNew = false, prevFull = false;
    let sumHigh = 0, sumLow = 0, barCount = 0;
    let alisOrt = null, satisOrt = null;
    const alisArr = new Array(candles.length).fill(null);
    const satisArr = new Array(candles.length).fill(null);
    const tahminiAlisArr = new Array(candles.length).fill(null);
    const tahminiSatisArr = new Array(candles.length).fill(null);

    candles.forEach((c, i) => {
      const diff = Math.abs((chartTimeToUnixSec(c.time) - newMoonRef) % synodicSec) / synodicSec;
      const inNew = diff < 0.05 || diff > 0.95;
      const inFull = diff >= 0.45 && diff <= 0.55;
      const isNewMoon = inNew && !prevNew;
      const isFullMoon = inFull && !prevFull;
      prevNew = inNew; prevFull = inFull;

      sumHigh += c.high; sumLow += c.low; barCount++;
      tahminiAlisArr[i] = barCount > 0 ? sumLow / barCount : null;
      tahminiSatisArr[i] = barCount > 0 ? sumHigh / barCount : null;

      if (isNewMoon || isFullMoon) {
        if (barCount > 0) { alisOrt = sumLow / barCount; satisOrt = sumHigh / barCount; }
        sumHigh = 0; sumLow = 0; barCount = 0;
        indObj.markers.push({
          time: c.time, position: isNewMoon ? "belowBar" : "aboveBar",
          color: isNewMoon ? "#26a69a" : "#ef5350",
          shape: "circle", text: isNewMoon ? "🌑" : "🌕"
        });
      }
      alisArr[i] = alisOrt;
      satisArr[i] = satisOrt;
    });

    const slCutoff = Math.max(0, candles.length - 500);
    const maskOld = (arr) => arr.map((v, i) => (i >= slCutoff ? v : null));

    const kamaDataColored = candles.map((c, i) => {
      const v = kamaArr[i];
      if (v === null) return { time: c.time, value: null };
      return { time: c.time, value: v, color: c.close > v ? "#26a69a" : "#ef5350" };
    });

    indObj.plots.push(
      { key: "ema200", title: `EMA ${emaLen}`, color: "#f321f3", lineWidth: 3, shape: "line", visible: true, data: candles.map((c, i) => ({ time: c.time, value: emaArr[i] })) },
      { key: "kama21", title: `KAMA ${kamaLen}`, color: "#26a69a", lineWidth: 2, shape: "line", visible: true, data: kamaDataColored },
      { key: "m1_high", title: `${mLen1} Mum En Yüksek`, color: "#26a69a", lineWidth: 1, shape: "dashed", visible: false, data: candles.map((c, i) => ({ time: c.time, value: highM1[i] })) },
      { key: "m1_low", title: `${mLen1} Mum En Düşük`, color: "#ef5350", lineWidth: 1, shape: "dashed", visible: false, data: candles.map((c, i) => ({ time: c.time, value: lowM1[i] })) },
      { key: "m2_high", title: `${mLen2} Mum En Yüksek`, color: "#2962ff", lineWidth: 1, shape: "dashed", visible: false, data: candles.map((c, i) => ({ time: c.time, value: highM2[i] })) },
      { key: "m2_low", title: `${mLen2} Mum En Düşük`, color: "#ab47bc", lineWidth: 1, shape: "dashed", visible: false, data: candles.map((c, i) => ({ time: c.time, value: lowM2[i] })) },
      { key: "long_sl", title: "Long Stop Loss", color: "#ef5350", lineWidth: 2, shape: "dashed", visible: true, breaks: true, data: candles.map((c, i) => ({ time: c.time, value: maskOld(longSlArr)[i] })) },
      { key: "long_tp", title: "Long Take Profit", color: "#26a69a", lineWidth: 2, shape: "dashed", visible: true, breaks: true, data: candles.map((c, i) => ({ time: c.time, value: maskOld(longTpArr)[i] })) },
      { key: "short_sl", title: "Short Stop Loss", color: "#ef5350", lineWidth: 2, shape: "dashed", visible: true, breaks: true, data: candles.map((c, i) => ({ time: c.time, value: maskOld(shortSlArr)[i] })) },
      { key: "short_tp", title: "Short Take Profit", color: "#26a69a", lineWidth: 2, shape: "dashed", visible: true, breaks: true, data: candles.map((c, i) => ({ time: c.time, value: maskOld(shortTpArr)[i] })) },
      { key: "moon_buy", title: "Dönemsel Alış Hattı", color: "#26a69a", lineWidth: 2, shape: "line", visible: true, data: candles.map((c, i) => ({ time: c.time, value: alisArr[i] })) },
      { key: "moon_sell", title: "Dönemsel Satış Hattı", color: "#ef5350", lineWidth: 2, shape: "line", visible: true, data: candles.map((c, i) => ({ time: c.time, value: satisArr[i] })) },
      { key: "moon_buy_est", title: "Tahmini Alış Hattı", color: "rgba(38,166,154,0.65)", lineWidth: 1, shape: "dotted", visible: true, data: candles.map((c, i) => ({ time: c.time, value: tahminiAlisArr[i] })) },
      { key: "moon_sell_est", title: "Tahmini Satış Hattı", color: "rgba(239,83,80,0.65)", lineWidth: 1, shape: "dotted", visible: true, data: candles.map((c, i) => ({ time: c.time, value: tahminiSatisArr[i] })) }
    );

    if (code.includes("stdev") || code.includes("BB")) {
      const bbLen = Number(inpMap.length || 20);
      const bbMult = Number(inpMap.mult || 2.0);
      const basis = calcSMA(closes, bbLen);
      const sd = calcStdev(closes, bbLen);
      const upper = basis.map((b, i) => (b !== null && sd[i] !== null) ? b + bbMult * sd[i] : null);
      const lower = basis.map((b, i) => (b !== null && sd[i] !== null) ? b - bbMult * sd[i] : null);
      indObj.plots.push(
        { key: "bb_basis", title: "BB Basis", color: "#2962ff", lineWidth: 1, shape: "line", visible: true, data: candles.map((c, i) => ({ time: c.time, value: basis[i] })) },
        { key: "bb_upper", title: "BB Upper", color: "#f23645", lineWidth: 1, shape: "line", visible: true, data: candles.map((c, i) => ({ time: c.time, value: upper[i] })) },
        { key: "bb_lower", title: "BB Lower", color: "#089981", lineWidth: 1, shape: "line", visible: true, data: candles.map((c, i) => ({ time: c.time, value: lower[i] })) }
      );
      indObj.fillBands.push({
        visible: true,
        color: "rgba(33, 150, 243, 0.06)",
        points: candles.map((_, i) => ({ idx: i, top: upper[i], bottom: lower[i] }))
      });
    }

    const vp = buildVolumeProfileBins(candles, vols, rowCount, barLookback, profileWidth);
    indObj.vgcBins = vp.bins;
    indObj.vgcProfileWidth = vp.width;
    const pocBin = vp.bins.find(b => b.isPoc);
    if (pocBin) {
      const pocPrice = (pocBin.pLow + pocBin.pHigh) / 2;
      indObj.plots.push({
        key: "vcc_poc", title: "VCC POC", color: "#ef5350", lineWidth: 1, shape: "dashed", visible: true,
        data: candles.slice(-Math.min(barLookback, candles.length)).map(c => ({ time: c.time, value: pocPrice }))
      });
    }
    return;
  }

  // 1B. HARUN TRADE CORE v1
  if (code.includes("Harun Trade Core") || indObj.isHarunTradeCore) {
    indObj.isHarunTradeCore = true;
    const emaLen    = Number(inpMap.emaLen || 200);
    const adxLen    = Number(inpMap.adxLen || 14);
    const adxEsik   = Number(inpMap.adxEsik || 20);
    const brkLen    = Number(inpMap.brkLen || 20);
    const volLen    = Number(inpMap.volLen || 20);
    const rsiLen    = Number(inpMap.rsiLen || 14);
    const atrLen    = Number(inpMap.atrLen || 14);
    const slAtrMult = Number(inpMap.slAtrMult || 1.5);
    const tpAtrMult = Number(inpMap.tpAtrMult || 3.0);

    const emaArr   = calcEMA(closes, emaLen);
    const adxArr   = calcADX(candles, adxLen, adxLen);
    const volAvg   = calcSMA(vols, volLen);
    const rsiArr   = calcRSI(closes, rsiLen);
    const atrArr   = calcATR(candles, atrLen, "RMA");

    const prevHigh = candles.map((_, i) => i < brkLen ? null : Math.max(...highs.slice(i - brkLen, i)));
    const prevLow  = candles.map((_, i) => i < brkLen ? null : Math.min(...lows.slice(i - brkLen, i)));

    const activeSlArr = new Array(candles.length).fill(null);
    const activeTpArr = new Array(candles.length).fill(null);

    let dir = 0;
    let activeSl = null;
    let activeTp = null;

    for (let i = 1; i < candles.length; i++) {
      const c = candles[i];
      const prev = candles[i - 1];
      const emaTrend = emaArr[i];
      const trendVar = (adxArr[i] || 0) > adxEsik;
      const hacimOk = (volAvg[i] === null || volAvg[i] === 0) ? true : vols[i] > volAvg[i];
      const rsiVal = rsiArr[i];
      const pH = prevHigh[i];
      const pL = prevLow[i];
      const pHPrev = prevHigh[i - 1];
      const pLPrev = prevLow[i - 1];

      const crossOverHigh = pH !== null && pHPrev !== null && prev.close <= pHPrev && c.close > pH;
      const crossUnderLow = pL !== null && pLPrev !== null && prev.close >= pLPrev && c.close < pL;

      const longBreak  = crossOverHigh && emaTrend !== null && c.close > emaTrend && trendVar && hacimOk && rsiVal > 50;
      const shortBreak = crossUnderLow && emaTrend !== null && c.close < emaTrend && trendVar && hacimOk && rsiVal < 50;

      const ayiTuzagi  = pL !== null && (c.low < pL) && (c.close > pL) && (c.close > c.open) && emaTrend !== null && (c.close > emaTrend) && (rsiVal < 45);
      const bogaTuzagi = pH !== null && (c.high > pH) && (c.close < pH) && (c.close < c.open) && emaTrend !== null && (c.close < emaTrend) && (rsiVal > 55);

      const longSignal  = longBreak || ayiTuzagi;
      const shortSignal = shortBreak || bogaTuzagi;
      const atrVal = atrArr[i];

      if (longSignal && atrVal !== null) {
        dir = 1;
        activeSl = c.close - (atrVal * slAtrMult);
        activeTp = c.close + (atrVal * tpAtrMult);
        indObj.markers.push({
          time: c.time, position: "belowBar", color: "#26a69a", shape: "arrowUp", text: "LONG"
        });
      } else if (shortSignal && atrVal !== null) {
        dir = -1;
        activeSl = c.close + (atrVal * slAtrMult);
        activeTp = c.close - (atrVal * tpAtrMult);
        indObj.markers.push({
          time: c.time, position: "aboveBar", color: "#ef5350", shape: "arrowDown", text: "SHORT"
        });
      } else if (dir === 1 && activeSl !== null && activeTp !== null && (c.low <= activeSl || c.high >= activeTp)) {
        dir = 0; activeSl = null; activeTp = null;
      } else if (dir === -1 && activeSl !== null && activeTp !== null && (c.high >= activeSl || c.low <= activeTp)) {
        dir = 0; activeSl = null; activeTp = null;
      }

      activeSlArr[i] = activeSl;
      activeTpArr[i] = activeTp;
    }

    const slCutoff = Math.max(0, candles.length - 500);
    const maskOld = (arr) => arr.map((v, i) => (i >= slCutoff ? v : null));

    indObj.plots.push(
      { key: "tc_ema",  title: "EMA Trend",   color: "#ff9800", lineWidth: 2, shape: "line",   visible: true, data: candles.map((c, i) => ({ time: c.time, value: emaArr[i] })) },
      { key: "tc_high", title: "Ust Seviye",  color: "#26a69a", lineWidth: 1, shape: "line",   visible: true, data: candles.map((c, i) => ({ time: c.time, value: prevHigh[i] })) },
      { key: "tc_low",  title: "Alt Seviye",  color: "#ef5350", lineWidth: 1, shape: "line",   visible: true, data: candles.map((c, i) => ({ time: c.time, value: prevLow[i] })) },
      { key: "tc_sl",   title: "Stop Loss",   color: "#ef5350", lineWidth: 2, shape: "dashed", visible: true, breaks: true, data: candles.map((c, i) => ({ time: c.time, value: maskOld(activeSlArr)[i] })) },
      { key: "tc_tp",   title: "Take Profit", color: "#26a69a", lineWidth: 2, shape: "dashed", visible: true, breaks: true, data: candles.map((c, i) => ({ time: c.time, value: maskOld(activeTpArr)[i] })) }
    );
    return;
  }

  // 2. KAUFMAN'S ADAPTIVE MOVING AVERAGE (TVta.kama & ta.kama v5/v6)
  if (code.includes("TVta.kama") || code.includes("Kaufman's adaptive moving average") || code.includes("ta.kama")) {
    const srcName = inpMap.sourceInput || inpMap.src || "close";
    const erLen = Number(inpMap.erLenInput || inpMap.kLen || inpMap.length || 10);
    const fastLen = Number(inpMap.fastLenInput || 2);
    const slowLen = Number(inpMap.slowLenInput || 30);
    const srcArr = getSourceArray(srcName, candles);
    const kamaVals = calcKAMA(srcArr, erLen, fastLen, slowLen);
    const colMatch = code.match(/color\s*=\s*(#[0-9a-fA-F]{6}|color\.\w+)/);
    const col = resolvePineColor(colMatch ? colMatch[1] : "#ff9800", "#ff9800");
    indObj.plots.push({
      key: "kama_plot",
      title: "KAMA",
      color: col,
      lineWidth: 2,
      shape: "line",
      visible: true,
      data: candles.map((c, i) => ({ time: c.time, value: kamaVals[i] }))
    });
    return;
  }

  // 3. AVERAGE TRUE RANGE (ATR - Alt Panel)
  if (code.includes("Average true range") || code.includes("ta.tr(") || code.includes("ta.atr(")) {
    const len = Number(inpMap.length || inpMap.atr_len || 14);
    const smoothing = String(inpMap.smoothing || "RMA").toUpperCase();
    const atrVals = calcATR(candles, len, smoothing);
    const colMatch = code.match(/color\s*=\s*(color\.new\([^)]+\)|#[0-9a-fA-F]{6}|color\.\w+)/);
    const col = resolvePineColor(colMatch ? colMatch[1] : "#B71C1C", "#B71C1C");
    indObj.plots.push({
      key: "atr_plot",
      title: `ATR (${len})`,
      color: col,
      lineWidth: 2,
      shape: "line",
      visible: true,
      priceScaleId: indObj.overlay ? "right" : "atr_pane_scale",
      data: candles.map((c, i) => ({ time: c.time, value: atrVals[i] }))
    });
    return;
  }

  // =========================================================================
  // 4. KALMAN TREND LEVELS [BigBeluga] (Yeşil/Kırmızı Destek-Direnç Kutuları + Retest + ve x)
  // =========================================================================
  if (code.includes("Kalman Trend Levels") || code.includes("kalman_filter")) {
    const shortLen = Number(inpMap.short_len || 50);
    const longLen = Number(inpMap.long_len || 150);
    const retestSig = inpMap.retest_sig !== false;
    const upCol = inpMap.upper_col || "#13bd6e";
    const dnCol = inpMap.lower_col || "#af0d4b";

    const shortK = calcKalmanFilter(closes, shortLen);
    const longK = calcKalmanFilter(closes, longLen);
    const atr200 = calcATR(candles, 200);

    let upperBox = null;
    let lowerBox = null;

    for (let i = 1; i < candles.length; i++) {
      const trendUp = shortK[i] > longK[i];
      const prevTrendUp = shortK[i - 1] > longK[i - 1];
      const halfAtr = (atr200[i] || (closes[i] * 0.01)) * 0.5;

      if (trendUp && !prevTrendUp) {
        if (lowerBox) lowerBox.endIdx = i;
        lowerBox = {
          startIdx: i,
          endIdx: null,
          top: candles[i].low + halfAtr,
          bottom: candles[i].low,
          bgColor: hexToRgba(upCol, 0.22),
          borderColor: hexToRgba(upCol, 0.65)
        };
        indObj.boxes.push(lowerBox);
        indObj.customMarkers.push({
          idx: i,
          price: candles[i].low,
          text: `🡹 ${formatTrPrice(closes[i])}`,
          color: upCol,
          offsetY: 16,
          bold: true
        });
      }

      if (!trendUp && prevTrendUp) {
        if (upperBox) upperBox.endIdx = i;
        upperBox = {
          startIdx: i,
          endIdx: null,
          top: candles[i].high,
          bottom: candles[i].high - halfAtr,
          bgColor: hexToRgba(dnCol, 0.22),
          borderColor: hexToRgba(dnCol, 0.65)
        };
        indObj.boxes.push(upperBox);
        indObj.customMarkers.push({
          idx: i,
          price: candles[i].high,
          text: `${formatTrPrice(closes[i])} 🢃`,
          color: dnCol,
          offsetY: -16,
          bold: true
        });
      }

      if (retestSig) {
        if (upperBox && candles[i].high < upperBox.bottom && candles[i - 1].high >= upperBox.bottom) {
          indObj.customMarkers.push({
            idx: i - 1,
            price: candles[i - 1].high,
            text: "x",
            color: dnCol,
            offsetY: -10,
            bold: true
          });
        }
        if (lowerBox && candles[i].low > lowerBox.top && candles[i - 1].low <= lowerBox.top) {
          indObj.customMarkers.push({
            idx: i - 1,
            price: candles[i - 1].low,
            text: "+",
            color: upCol,
            offsetY: 10,
            bold: true
          });
        }
      }
    }

    const shortDataColored = candles.map((c, i) => {
      const v = shortK[i];
      if (v === null) return { time: c.time, value: null };
      const col = (i >= 2 && shortK[i - 2] !== null && v > shortK[i - 2]) ? upCol : dnCol;
      return { time: c.time, value: v, color: col };
    });

    const longDataColored = candles.map((c, i) => {
      const v = longK[i];
      if (v === null) return { time: c.time, value: null };
      const col = (shortK[i] !== null && shortK[i] > v) ? upCol : dnCol;
      return { time: c.time, value: v, color: col };
    });

    indObj.plots.push(
      { key: "short_kalman", title: `Short Kalman (${shortLen})`, color: upCol, lineWidth: 1.5, shape: "line", visible: true, data: shortDataColored },
      { key: "long_kalman", title: `Long Kalman (${longLen})`, color: dnCol, lineWidth: 2, shape: "line", visible: true, data: longDataColored }
    );
    indObj.fillBands.push({
      visible: true,
      points: candles.map((_, i) => ({
        idx: i,
        top: Math.max(shortK[i] || 0, longK[i] || 0),
        bottom: Math.min(shortK[i] || 0, longK[i] || 0),
        color: (shortK[i] >= longK[i]) ? hexToRgba(upCol, 0.2) : hexToRgba(dnCol, 0.2)
      }))
    });
    return;
  }

  // 5. MARKET BIAS (CEREBR)
  if (code.includes("Market Bias") || code.includes("CEREBR")) {
    const haLen = Number(inpMap.ha_len || 100);
    const haLen2 = Number(inpMap.ha_len2 || 100);
    const oscLen = Number(inpMap.osc_len || 7);
    const colBull = inpMap.col_bull || "#00e676";
    const colBear = inpMap.col_bear || "#ef5350";

    const oEma = calcEMA(opens, haLen);
    const cEma = calcEMA(closes, haLen);
    const hEma = calcEMA(highs, haLen);
    const lEma = calcEMA(lows, haLen);

    const haClose = candles.map((_, i) => (oEma[i] + hEma[i] + lEma[i] + cEma[i]) / 4);
    const haOpen = new Array(candles.length).fill(null);
    const haHigh = new Array(candles.length).fill(null);
    const haLow = new Array(candles.length).fill(null);

    for (let i = 0; i < candles.length; i++) {
      haOpen[i] = i === 0 ? (oEma[i] + cEma[i]) / 2 : (haOpen[i - 1] + haClose[i - 1]) / 2;
      haHigh[i] = Math.max(hEma[i], haOpen[i], haClose[i]);
      haLow[i] = Math.min(lEma[i], haOpen[i], haClose[i]);
    }

    const o2 = calcEMA(haOpen, haLen2);
    const c2 = calcEMA(haClose, haLen2);
    const h2 = calcEMA(haHigh, haLen2);
    const l2 = calcEMA(haLow, haLen2);
    const haAvg = candles.map((_, i) => (h2[i] + l2[i]) / 2);

    const oscBias = candles.map((_, i) => 100 * (c2[i] - o2[i]));
    const oscSmooth = calcEMA(oscBias, oscLen);

    indObj.plots.push(
      { key: "mb_high", title: "Bias High", color: colBull, lineWidth: 1, shape: "line", visible: true, data: candles.map((c, i) => ({ time: c.time, value: h2[i] })) },
      { key: "mb_avg", title: "Bias Avg", color: "#fbc02d", lineWidth: 1.5, shape: "line", visible: true, data: candles.map((c, i) => ({ time: c.time, value: haAvg[i] })) },
      { key: "mb_low", title: "Bias Low", color: colBear, lineWidth: 1, shape: "line", visible: true, data: candles.map((c, i) => ({ time: c.time, value: l2[i] })) }
    );
    indObj.fillBands.push({
      visible: true,
      points: candles.map((_, i) => {
        const b = oscBias[i], s = oscSmooth[i];
        let fillCol = "rgba(0,0,0,0)";
        if (b > 0 && b >= s) fillCol = hexToRgba(colBull, 0.35);
        else if (b > 0 && b < s) fillCol = hexToRgba(colBull, 0.16);
        else if (b < 0 && b <= s) fillCol = hexToRgba(colBear, 0.35);
        else if (b < 0 && b > s) fillCol = hexToRgba(colBear, 0.16);
        return { idx: i, top: h2[i], bottom: l2[i], color: fillCol };
      })
    });
    return;
  }

  // 6. YATAY HACİM PROFİLİ (Volume Profile)
  if (code.includes("Yatay Hacim Profili") || code.includes("Volume Profile")) {
    const rowCount = Number(inpMap.row_count || 30);
    const barLookback = Number(inpMap.bar_lookback || 200);
    const profileWidth = Number(inpMap.profile_width || 30);
    const vp = buildVolumeProfileBins(candles, vols, rowCount, barLookback, profileWidth);
    indObj.vgcBins = vp.bins;
    indObj.vgcProfileWidth = vp.width;
    const pocBin = vp.bins.find(b => b.isPoc);
    if (pocBin) {
      const pocPrice = (pocBin.pLow + pocBin.pHigh) / 2;
      indObj.plots.push({
        key: "vp_poc", title: "POC Seviyesi", color: "#ef5350", lineWidth: 1.5, shape: "dashed", visible: true,
        data: candles.slice(-Math.min(barLookback, candles.length)).map(c => ({ time: c.time, value: pocPrice }))
      });
    }
    return;
  }

  // 7. BOLLINGER BANTLARI
  if (code.includes("stdev") || code.includes("Bollinger") || code.includes("BB")) {
    const len = Number(inpMap.length || inpMap.len || 20);
    const mult = Number(inpMap.mult || 2.0);
    const maType = String(inpMap.maType || "SMA").toUpperCase();
    let basis = calcSMA(closes, len);
    if (maType === "EMA") basis = calcEMA(closes, len);
    else if (maType.includes("RMA") || maType === "SMMA") basis = calcRMA(closes, len);
    else if (maType === "WMA") basis = calcWMA(closes, len);
    else if (maType === "VWMA") basis = calcVWMA(closes, vols, len);

    const sd = calcStdev(closes, len);
    const upper = basis.map((b, i) => (b !== null && sd[i] !== null) ? b + mult * sd[i] : null);
    const lower = basis.map((b, i) => (b !== null && sd[i] !== null) ? b - mult * sd[i] : null);

    indObj.plots.push(
      { key: "bb_basis", title: `BB Basis (${len})`, color: "#2962ff", lineWidth: 1.5, shape: "line", visible: true, data: candles.map((c, i) => ({ time: c.time, value: basis[i] })) },
      { key: "bb_upper", title: "BB Upper", color: "#f23645", lineWidth: 1.5, shape: "line", visible: true, data: candles.map((c, i) => ({ time: c.time, value: upper[i] })) },
      { key: "bb_lower", title: "BB Lower", color: "#089981", lineWidth: 1.5, shape: "line", visible: true, data: candles.map((c, i) => ({ time: c.time, value: lower[i] })) }
    );
    indObj.fillBands.push({
      visible: true,
      color: "rgba(33, 150, 243, 0.08)",
      points: candles.map((_, i) => ({ idx: i, top: upper[i], bottom: lower[i] }))
    });
    return;
  }

  // 8. GENEL PINE SCRIPT PLOT & DEĞİŞKEN DERLEYİCİ
  const varSeriesMap = {
    close: closes, open: opens, high: highs, low: lows, volume: vols,
    hl2: candles.map(c => (c.high + c.low) / 2),
    hlc3: candles.map(c => (c.high + c.low + c.close) / 3),
    ohlc4: candles.map(c => (c.open + c.high + c.low + c.close) / 4)
  };

  function resolveExprToArray(exprRaw) {
    if (!exprRaw) return null;
    const expr = exprRaw.trim();
    if (varSeriesMap[expr]) return varSeriesMap[expr];
    if (!isNaN(Number(expr))) { const num = Number(expr); return candles.map(() => num); }

    const mKama = expr.match(/(?:TVta|ta)\.kama\(\s*([^,)]+)(?:\s*,\s*([^,)]+))?(?:\s*,\s*([^,)]+))?(?:\s*,\s*([^,)]+))?\s*\)/);
    if (mKama) {
      const srcArr = resolveExprToArray(mKama[1]) || closes;
      const p1 = mKama[2] ? (isNaN(Number(mKama[2])) ? Number(inpMap[mKama[2].trim()] || 10) : Number(mKama[2])) : 10;
      const p2 = mKama[3] ? (isNaN(Number(mKama[3])) ? Number(inpMap[mKama[3].trim()] || 2) : Number(mKama[3])) : 2;
      const p3 = mKama[4] ? (isNaN(Number(mKama[4])) ? Number(inpMap[mKama[4].trim()] || 30) : Number(mKama[4])) : 30;
      return calcKAMA(srcArr, p1, p2, p3);
    }
    const mAtr = expr.match(/ta\.atr\(\s*([^)]+)\s*\)/);
    if (mAtr) {
      const lenVal = isNaN(Number(mAtr[1])) ? Number(inpMap[mAtr[1].trim()] || 14) : Number(mAtr[1]);
      return calcATR(candles, lenVal, "RMA");
    }
    const mRsi = expr.match(/ta\.rsi\(\s*([^,)]+)\s*,\s*([^)]+)\s*\)/);
    if (mRsi) {
      const srcArr = resolveExprToArray(mRsi[1]) || closes;
      const lenVal = isNaN(Number(mRsi[2])) ? Number(inpMap[mRsi[2].trim()] || 14) : Number(mRsi[2]);
      return calcRSI(srcArr, lenVal);
    }
    const mTa = expr.match(/(?:ta|TVta)\.(ema|sma|rma|wma|vwma|stdev)\(\s*([^,)]+)\s*,\s*([^)]+)\s*\)/);
    if (mTa) {
      const fn = mTa[1];
      const srcArr = resolveExprToArray(mTa[2]) || closes;
      const pVal = isNaN(Number(mTa[3])) ? Number(inpMap[mTa[3].trim()] || 20) : Number(mTa[3]);
      if (fn === "ema") return calcEMA(srcArr, pVal);
      if (fn === "sma") return calcSMA(srcArr, pVal);
      if (fn === "rma") return calcRMA(srcArr, pVal);
      if (fn === "wma") return calcWMA(srcArr, pVal);
      if (fn === "vwma") return calcVWMA(srcArr, vols, pVal);
      if (fn === "stdev") return calcStdev(srcArr, pVal);
    }
    const mBin = expr.match(/^(\w+)\s*([+-])\s*(\w+)$/);
    if (mBin && varSeriesMap[mBin[1]] && varSeriesMap[mBin[3]]) {
      const a = varSeriesMap[mBin[1]], b = varSeriesMap[mBin[3]];
      return a.map((v, idx) => (v !== null && b[idx] !== null) ? (mBin[2] === "+" ? v + b[idx] : v - b[idx]) : null);
    }
    return null;
  }

  code.split(/\r?\n/).forEach(rawLine => {
    const line = rawLine.trim();
    if (!line || line.startsWith("//") || line.startsWith("plot") || line.includes("input")) return;
    const mAssign = line.match(/^(?:float\s+|series\s+float\s+)?(\w+)\s*=\s*(.+)$/);
    if (mAssign) {
      const varName = mAssign[1];
      const rhs = mAssign[2].trim();
      const mMult = rhs.match(/^([\d.]+|\w+)\s*\*\s*(.+)$/);
      if (mMult && varSeriesMap[mMult[2].trim()]) {
        const factor = isNaN(Number(mMult[1])) ? Number(inpMap[mMult[1]] || 1) : Number(mMult[1]);
        varSeriesMap[varName] = varSeriesMap[mMult[2].trim()].map(v => v !== null ? v * factor : null);
      } else {
        const resolved = resolveExprToArray(rhs);
        if (resolved) varSeriesMap[varName] = resolved;
      }
    }
  });

  const plotRegex = /plot\s*\(([\s\S]*?)\)(?=\s*(?:\r?\n|$|\/\/))/g;
  let m, pIndex = 0;
  while ((m = plotRegex.exec(code)) !== null) {
    const inside = m[1].trim();
    let depth = 0, firstComma = -1;
    for (let i = 0; i < inside.length; i++) {
      if (inside[i] === "(") depth++;
      else if (inside[i] === ")") depth--;
      else if (inside[i] === "," && depth === 0) { firstComma = i; break; }
    }
    const expr = (firstComma !== -1 ? inside.slice(0, firstComma) : inside).trim();
    const rest = firstComma !== -1 ? inside.slice(firstComma + 1) : "";
    const mTitle = rest.match(/(?:title\s*=\s*)?["']([^"']+)["']/);
    const title = mTitle ? mTitle[1].trim() : `Plot ${pIndex + 1}`;
    const mCol = rest.match(/color\s*=\s*(color\.new\([^)]+\)|#[0-9a-fA-F]{6}|color\.\w+)/);
    const col = resolvePineColor(mCol ? mCol[1] : null, ["#2962ff", "#ff9800", "#26a69a", "#ef5350", "#ab47bc"][pIndex % 5]);
    const mLw = rest.match(/linewidth\s*=\s*(\d+)/);
    const lw = mLw ? parseInt(mLw[1], 10) : 2;
    const arr = resolveExprToArray(expr) || closes;
    const scaleId = indObj.overlay ? "right" : `pane_${indObj.id || "sub"}`;
    indObj.plots.push({
      key: `plot_${pIndex++}`, title, color: col, lineWidth: lw, shape: "line", visible: true, priceScaleId: scaleId,
      data: candles.map((c, i) => ({ time: c.time, value: arr[i] }))
    });
  }
}

const subPaneCharts = new Map();
let isSyncingSubTime = false;

function resetMainPriceScales() {
  try {
    chart.priceScale("right").applyOptions({ autoScale: true, scaleMargins: { top: 0.06, bottom: 0.22 } });
    chart.priceScale("volume_scale").applyOptions({ scaleMargins: { top: 0.78, bottom: 0.01 } });
  } catch (_) {}
}

function syncMainChartHeightForSubpanes() {
  const subContainer = document.getElementById("subpane-container");
  const mainChartEl = document.getElementById("chart-container");
  if (!subContainer || !mainChartEl) return;
  const activeSubPanes = Array.from(subPaneCharts.values()).filter(p => p.visible);
  subContainer.style.display = activeSubPanes.length === 0 ? "none" : "flex";
  resetMainPriceScales();
  requestAnimationFrame(() => {
    if (typeof resizeChart === "function") resizeChart();
    else {
      const w = mainChartEl.clientWidth, h = mainChartEl.clientHeight;
      if (w > 0 && h > 0) chart.applyOptions({ width: w, height: h });
    }
    activeSubPanes.forEach(pane => {
      if (pane.box && pane.chart) {
        pane.chart.applyOptions({ width: pane.box.clientWidth || mainChartEl.clientWidth, height: pane.box.clientHeight || 140 });
      }
    });
  });
}

function destroySubPane(indId) {
  const existing = subPaneCharts.get(indId);
  if (existing) {
    try { existing.chart.remove(); } catch (_) {}
    try { existing.wrapper.remove(); } catch (_) {}
    subPaneCharts.delete(indId);
  }
}

function getOrCreateSubPane(indObj) {
  const subContainer = document.getElementById("subpane-container");
  if (!subContainer) return null;
  let pane = subPaneCharts.get(indObj.id);
  if (pane) {
    const show = indObj.visible && !state.allIndicatorsHidden;
    pane.wrapper.style.display = show ? "flex" : "none";
    pane.visible = show;
    pane.titleEl.textContent = indObj.name;
    return pane;
  }
  const wrapper = document.createElement("div");
  wrapper.className = "fh-subpane-wrapper";
  const header = document.createElement("div");
  header.style.cssText = "position:absolute; top:4px; left:10px; z-index:15; display:flex; align-items:center; gap:7px; background:rgba(19,23,34,0.85); padding:2px 7px; border-radius:4px; font-size:11px; pointer-events:auto;";
  const titleEl = document.createElement("span");
  titleEl.style.cssText = "color:#d1d4dc; font-weight:700;";
  titleEl.textContent = indObj.name;
  const valEl = document.createElement("span");
  valEl.style.cssText = "color:#ef5350; font-weight:700; font-variant-numeric:tabular-nums;";
  const eyeBtn = document.createElement("button");
  eyeBtn.className = "legend-action-btn"; eyeBtn.title = "Göster / Gizle"; eyeBtn.textContent = "👁";
  eyeBtn.addEventListener("click", () => { indObj.visible = !indObj.visible; renderIndicatorSeries(indObj); renderIndicatorsLegend(null); });
  const cfgBtn = document.createElement("button");
  cfgBtn.className = "legend-action-btn"; cfgBtn.title = "Ayarlar"; cfgBtn.textContent = "⚙";
  cfgBtn.addEventListener("click", () => { const idx = state.indicators.findIndex(x => x.id === indObj.id); if (idx !== -1) openIndicatorSettingsModal(idx); });
  const closeBtn = document.createElement("button");
  closeBtn.className = "legend-action-btn"; closeBtn.title = "Alt Paneli Kaldır"; closeBtn.style.color = "#ef5350"; closeBtn.textContent = "✕";
  closeBtn.addEventListener("click", () => {
    const idx = state.indicators.findIndex(x => x.id === indObj.id);
    if (idx !== -1) { destroySubPane(indObj.id); state.indicators.splice(idx, 1); rebuildAllIndicators(); syncMainChartHeightForSubpanes(); saveAllWorkspaceState(false); }
  });
  header.appendChild(titleEl); header.appendChild(valEl); header.appendChild(eyeBtn); header.appendChild(cfgBtn); header.appendChild(closeBtn);
  const box = document.createElement("div");
  box.style.cssText = "width:100%; height:100%;";
  wrapper.appendChild(header); wrapper.appendChild(box);
  subContainer.appendChild(wrapper); subContainer.style.display = "flex";
  const subChart = LightweightCharts.createChart(box, {
    width: box.clientWidth || chartContainer.clientWidth, height: 140,
    layout: { background: { type: "solid", color: "#131722" }, textColor: "#d1d4dc", attributionLogo: false },
    grid: { vertLines: { color: "#1e222d" }, horzLines: { color: "#1e222d" } },
    rightPriceScale: { borderColor: "#2a2e39", autoScale: true, minimumWidth: 68 },
    timeScale: { borderColor: "#2a2e39", timeVisible: true, visible: true },
    crosshair: { mode: LightweightCharts.CrosshairMode.Normal }
  });
  subChart.timeScale().subscribeVisibleLogicalRangeChange((range) => {
    if (isSyncingSubTime || !range) return;
    isSyncingSubTime = true;
    try { chart.timeScale().setVisibleLogicalRange(range); } catch (_) {}
    subPaneCharts.forEach((other, id) => { if (id !== indObj.id) { try { other.chart.timeScale().setVisibleLogicalRange(range); } catch (_) {} } });
    isSyncingSubTime = false;
  });
  pane = { id: indObj.id, wrapper, box, chart: subChart, titleEl, valEl, eyeBtn, seriesList: [], visible: true };
  subPaneCharts.set(indObj.id, pane);
  return pane;
}

if (typeof chart !== "undefined" && chart.timeScale) {
  chart.timeScale().subscribeVisibleLogicalRangeChange((range) => {
    if (isSyncingSubTime || !range) return;
    isSyncingSubTime = true;
    subPaneCharts.forEach((pane) => { if (pane.visible) { try { pane.chart.timeScale().setVisibleLogicalRange(range); } catch (_) {} } });
    isSyncingSubTime = false;
  });
}

function renderIndicatorSeries(indObj) {
  (indObj.seriesList || []).forEach(s => { try { chart.removeSeries(s.series); } catch (_) {} });
  indObj.seriesList = [];
  const isSubPane = indObj.overlay === false;
  if (!indObj.visible || state.allIndicatorsHidden) {
    if (isSubPane) { const p = subPaneCharts.get(indObj.id); if (p) { p.wrapper.style.display = "none"; p.visible = false; } }
    candleSeries.setMarkers([]);
    syncMainChartHeightForSubpanes();
    return;
  }
  const lastClose = state.candles.length ? state.candles[state.candles.length - 1].close : 1;
  const prec = getPriceFormat(state.symbol, lastClose, state.type);
  if (isSubPane) {
    const pane = getOrCreateSubPane(indObj);
    if (!pane) return;
    pane.seriesList.forEach(s => { try { pane.chart.removeSeries(s); } catch (_) {} });
    pane.seriesList = [];
    pane.wrapper.style.display = "flex"; pane.visible = true;
    if (pane.eyeBtn) pane.eyeBtn.textContent = indObj.visible ? "👁" : "🚫";
    let lastBadgeHtml = [];
    (indObj.plots || []).forEach((p, idx) => {
      const cfg = (indObj.plotConfigs && indObj.plotConfigs[idx]) || {};
      const isVis = cfg.visible !== undefined ? cfg.visible : (p.visible !== false);
      const col = cfg.color || p.color || "#B71C1C";
      const lw = cfg.lineWidth || p.lineWidth || 2;
      const shape = cfg.shape || p.shape || "line";
      if (!isVis) return;
      const validData = (p.data || []).filter(d => d.value !== null && d.value !== undefined && !isNaN(d.value));
      let s;
      if (shape === "histogram") s = pane.chart.addHistogramSeries({ color: col, lastValueVisible: true, priceLineVisible: false, priceFormat: { type: "price", precision: prec.precision, minMove: prec.minMove } });
      else if (shape === "area") s = pane.chart.addAreaSeries({ lineColor: col, topColor: hexToRgba(col, 0.28), bottomColor: hexToRgba(col, 0.02), lineWidth: lw, lastValueVisible: true, priceLineVisible: false, priceFormat: { type: "price", precision: prec.precision, minMove: prec.minMove } });
      else s = pane.chart.addLineSeries({ color: col, lineWidth: lw, lineStyle: shape === "dashed" ? 2 : (shape === "dotted" ? 1 : 0), lastValueVisible: true, priceLineVisible: true, priceFormat: { type: "price", precision: prec.precision, minMove: prec.minMove } });
      s.setData(validData); pane.seriesList.push(s);
      if (validData.length > 0) lastBadgeHtml.push(`<span style="color:${col};">${formatTrPrice(validData[validData.length - 1].value)}</span>`);
    });
    pane.valEl.innerHTML = lastBadgeHtml.join(" ");
    const mainRange = chart.timeScale().getVisibleLogicalRange();
    if (mainRange) { try { pane.chart.timeScale().setVisibleLogicalRange(mainRange); } catch (_) {} }
    syncMainChartHeightForSubpanes();
    return;
  }
  (indObj.plots || []).forEach((p, idx) => {
    const cfg = (indObj.plotConfigs && indObj.plotConfigs[idx]) || {};
    const isVis = cfg.visible !== undefined ? cfg.visible : (p.visible !== false);
    const col = cfg.color || p.color || "#2962ff";
    const lw = cfg.lineWidth || p.lineWidth || 2;
    const shape = cfg.shape || p.shape || "line";
    if (!isVis) return;
    if (p.breaks) {
      let chunk = [];
      const flushChunk = () => {
        if (chunk.length === 0) return;
        const s = chart.addLineSeries({ color: col, lineWidth: lw, priceScaleId: "right", lineStyle: shape === "dashed" ? 2 : (shape === "dotted" ? 1 : 0), lastValueVisible: false, priceLineVisible: false, priceFormat: { type: "price", precision: prec.precision, minMove: prec.minMove } });
        s.setData(chunk); indObj.seriesList.push({ series: s, title: p.title }); chunk = [];
      };
      (p.data || []).forEach(pt => { if (pt.value === null || pt.value === undefined || isNaN(pt.value)) flushChunk(); else chunk.push(pt); });
      flushChunk();
      return;
    }
    const validData = (p.data || []).filter(d => d.value !== null && d.value !== undefined && !isNaN(d.value));
    let series;
    if (shape === "histogram") series = chart.addHistogramSeries({ color: col, priceScaleId: "right", lastValueVisible: false, priceLineVisible: false, priceFormat: { type: "price", precision: prec.precision, minMove: prec.minMove } });
    else if (shape === "area") series = chart.addAreaSeries({ lineColor: col, topColor: hexToRgba(col, 0.28), bottomColor: hexToRgba(col, 0.02), lineWidth: lw, priceScaleId: "right", lastValueVisible: false, priceLineVisible: false, priceFormat: { type: "price", precision: prec.precision, minMove: prec.minMove } });
    else series = chart.addLineSeries({ color: col, lineWidth: lw, priceScaleId: "right", lineStyle: shape === "dashed" ? 2 : (shape === "dotted" ? 1 : 0), pointMarkersVisible: shape === "circles", lastValueVisible: false, priceLineVisible: false, priceFormat: { type: "price", precision: prec.precision, minMove: prec.minMove } });
    series.setData(validData); indObj.seriesList.push({ series, title: p.title });
  });
  const allMarkers = [];
  state.indicators.forEach(ind => { if (ind.visible && ind.markers?.length) allMarkers.push(...ind.markers); });
  allMarkers.sort((a, b) => chartTimeToUnixSec(a.time) - chartTimeToUnixSec(b.time));
  candleSeries.setMarkers(allMarkers);
  syncMainChartHeightForSubpanes();
}

state.allIndicatorsHidden = state.allIndicatorsHidden || false;

function renderIndicatorsLegend(targetTime = null) {
  const container = document.getElementById("custom-indicators-legend");
  if (!container) return;
  container.innerHTML = "";
  if (!state.allIndicatorsHidden) {
    state.indicators.forEach((ind, idx) => {
      const row = document.createElement("div");
      row.className = "legend-row transparent-legend";
      const valsHtml = (ind.plots || []).map((p, pIdx) => {
        const cfg = (ind.plotConfigs && ind.plotConfigs[pIdx]) || {};
        const isVis = cfg.visible !== undefined ? cfg.visible : (p.visible !== false);
        if (!isVis || !ind.visible) return "";
        const pt = targetTime !== null ? (p.data || []).find(x => x.time === targetTime && x.value !== null && x.value !== undefined) : (p.data || []).slice().reverse().find(x => x.value !== null && x.value !== undefined);
        if (!pt) return "";
        return `<span style="color:${cfg.color || p.color || "#d1d4dc"}; font-weight:700; font-variant-numeric:tabular-nums;">${formatTrPrice(pt.value)}</span>`;
      }).filter(Boolean).join(" ");
      row.innerHTML = `
        <span class="ind-title-badge">${ind.name}</span>
        <div class="ind-values-inline">${valsHtml}</div>
        <div class="ind-controls-inline">
          <button class="legend-action-btn ind-eye-btn" title="Göster / Gizle">${ind.visible ? "👁" : "🚫"}</button>
          <button class="legend-action-btn ind-cfg-btn" title="Ayarlar">⚙</button>
          <button class="legend-action-btn ind-del-btn" title="Kaldır" style="color:#ef5350;">✕</button>
        </div>`;
      row.querySelector(".ind-eye-btn").addEventListener("click", () => { ind.visible = !ind.visible; renderIndicatorSeries(ind); renderIndicatorsLegend(targetTime); if (typeof renderDrawings === "function") renderDrawings(); });
      row.querySelector(".ind-cfg-btn").addEventListener("click", () => openIndicatorSettingsModal(idx));
      row.querySelector(".ind-del-btn").addEventListener("click", () => {
        (ind.seriesList || []).forEach(s => { try { chart.removeSeries(s.series); } catch (_) {} });
        if (typeof destroySubPane === "function") destroySubPane(ind.id);
        state.indicators.splice(idx, 1); rebuildAllIndicators();
        if (typeof syncMainChartHeightForSubpanes === "function") syncMainChartHeightForSubpanes();
        saveAllWorkspaceState(false);
      });
      container.appendChild(row);
    });
  }
  if (state.indicators.length > 0) {
    const toggleWrap = document.createElement("div");
    toggleWrap.style.cssText = "pointer-events:auto; margin-top:3px; position:relative; display:inline-flex; align-items:center;";
    const toggleBtn = document.createElement("button");
    const hoverText = state.allIndicatorsHidden ? `Göstergeleri Göster (${state.indicators.length})` : "Göstergeleri Gizle";
    toggleBtn.className = "icon-btn"; toggleBtn.title = hoverText;
    toggleBtn.style.cssText = "width:24px; height:22px; padding:0; display:inline-flex; align-items:center; justify-content:center; font-size:11px; border-radius:4px; background:rgba(30,34,45,0.82); border:1px solid #2a2e39; color:#d1d4dc; cursor:pointer;";
    toggleBtn.style.width = state.allIndicatorsHidden ? "auto" : "24px";
    toggleBtn.style.padding = state.allIndicatorsHidden ? "0 7px" : "0";
    toggleBtn.innerHTML = state.allIndicatorsHidden ? `▼ <span style="color:#2962ff; font-weight:700; margin-left:3px;">${state.indicators.length}</span>` : "▲";
    toggleBtn.addEventListener("click", () => {
      state.allIndicatorsHidden = !state.allIndicatorsHidden;
      state.indicators.forEach(ind => renderIndicatorSeries(ind));
      candleSeries.setMarkers(state.allIndicatorsHidden ? [] : state.indicators.flatMap(i => i.visible ? (i.markers || []) : []));
      renderIndicatorsLegend(targetTime);
      if (typeof syncMainChartHeightForSubpanes === "function") syncMainChartHeightForSubpanes();
      if (typeof renderDrawings === "function") renderDrawings();
    });
    toggleWrap.appendChild(toggleBtn);
    container.appendChild(toggleWrap);
  }
}

function rebuildAllIndicators() {
  const activeIds = new Set(state.indicators.map(x => x.id));
  subPaneCharts.forEach((_, id) => { if (!activeIds.has(id)) destroySubPane(id); });
  state.indicators.forEach(ind => { evaluatePineScript(ind); renderIndicatorSeries(ind); });
  renderIndicatorsLegend(null);
  syncMainChartHeightForSubpanes();
  if (typeof renderDrawings === "function") renderDrawings();
}

function addIndicatorFromPine(code, customName = null, savedMeta = null) {
  const mTitle = code.match(/indicator\(\s*(?:title\s*=\s*)?["']([^"']+)["']/);
  const name = customName || (savedMeta && savedMeta.name) || (mTitle ? mTitle[1] : `Gösterge #${state.indicators.length + 1}`);
  const inputs = (savedMeta && savedMeta.inputs) ? savedMeta.inputs : parsePineInputs(code);
  const indObj = {
    id: `ind_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, code, name,
    isHarunV2: code.includes("Harun Sistem v2") || !!(savedMeta && savedMeta.isHarunV2),
    isHarunTradeCore: code.includes("Harun Trade Core") || !!(savedMeta && savedMeta.isHarunTradeCore),
    overlay: !/overlay\s*=\s*false/.test(code), inputs,
    plotConfigs: (savedMeta && savedMeta.plotConfigs) || {},
    visible: savedMeta ? savedMeta.visible !== false : true,
    plots: [], markers: [], boxes: [], customMarkers: [], seriesList: []
  };
  state.indicators.push(indObj);
  evaluatePineScript(indObj); renderIndicatorSeries(indObj); renderIndicatorsLegend(null);
  if (typeof renderDrawings === "function") renderDrawings();
  return indObj;
}

function handleApplyPineClick() {
  const statusEl = document.getElementById("pine-status");
  const codeEl = document.getElementById("pine-code-input");
  const code = codeEl ? codeEl.value.trim() : "";
  if (!code) { if (statusEl) { statusEl.textContent = "⚠ Önce Pine kodu girin veya şablon seçin"; statusEl.style.color = "#ff9800"; } return; }
  if (!state.candles || state.candles.length === 0) { if (statusEl) { statusEl.textContent = "⚠ Grafik mum verisi bekleniyor..."; statusEl.style.color = "#ff9800"; } return; }
  try {
    state.allIndicatorsHidden = false;
    const indObj = addIndicatorFromPine(code);
    saveAllWorkspaceState(false);
    if (statusEl) { statusEl.textContent = `✓ "${indObj.name}" (${indObj.plots.length} çizgi) grafiğe eklendi`; statusEl.style.color = "#26a69a"; }
  } catch (err) {
    console.error("Pine Script ekleme hatası:", err);
    if (statusEl) { statusEl.textContent = `✕ Hata: ${err.message || err}`; statusEl.style.color = "#ef5350"; }
  }
}

document.addEventListener("click", (e) => {
  if (e.target && e.target.closest("#apply-pine-btn")) { e.preventDefault(); handleApplyPineClick(); }
});

function renderSavedPineScriptsList() {
  const listEl = document.getElementById("saved-scripts-list");
  const cntEl = document.getElementById("saved-scripts-count");
  if (!listEl) return;
  const scripts = JSON.parse(localStorage.getItem("fh_pine_library") || "[]");
  if (cntEl) cntEl.textContent = scripts.length;
  listEl.innerHTML = "";
  scripts.forEach((sc, idx) => {
    const row = document.createElement("div");
    row.style.cssText = "display:flex; justify-content:space-between; align-items:center; background:#1e222d; padding:4px 7px; border-radius:4px; font-size:11px;";
    row.innerHTML = `
      <span style="color:#fff; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${sc.name}</span>
      <div style="display:flex; gap:4px;">
        <button class="icon-btn sc-load" style="padding:2px 5px; font-size:10px;">Yükle</button>
        <button class="icon-btn sc-add" style="padding:2px 5px; font-size:10px; color:#26a69a;">+ Ekle</button>
        <button class="icon-btn sc-del" style="padding:2px 5px; font-size:10px; color:#ef5350;">✕</button>
      </div>`;
    row.querySelector(".sc-load").addEventListener("click", () => { document.getElementById("pine-code-input").value = sc.code; });
    row.querySelector(".sc-add").addEventListener("click", () => { addIndicatorFromPine(sc.code, sc.name); saveAllWorkspaceState(false); });
    row.querySelector(".sc-del").addEventListener("click", () => { scripts.splice(idx, 1); localStorage.setItem("fh_pine_library", JSON.stringify(scripts)); renderSavedPineScriptsList(); });
    listEl.appendChild(row);
  });
}

document.getElementById("save-pine-script-btn")?.addEventListener("click", () => {
  const code = document.getElementById("pine-code-input").value.trim();
  if (!code) return;
  const mTitle = code.match(/indicator\(\s*(?:title\s*=\s*)?["']([^"']+)["']/);
  const name = prompt("Script kayıt adı:", mTitle ? mTitle[1] : "Özel İndikatör");
  if (!name || !name.trim()) return;
  const scripts = JSON.parse(localStorage.getItem("fh_pine_library") || "[]");
  scripts.unshift({ name: name.trim(), code });
  localStorage.setItem("fh_pine_library", JSON.stringify(scripts));
  renderSavedPineScriptsList();
  document.getElementById("pine-status").textContent = "💾 Kütüphaneye kaydedildi";
});
renderSavedPineScriptsList();

let editingIndIdx = -1;
function openIndicatorSettingsModal(idx) {
  editingIndIdx = idx;
  const ind = state.indicators[idx];
  if (!ind) return;
  document.getElementById("ind-modal-title").textContent = `${ind.name} Ayarları`;
  const inpBody = document.getElementById("ind-modal-inputs-body");
  const styBody = document.getElementById("ind-modal-style-body");
  inpBody.innerHTML = ""; styBody.innerHTML = "";
  if (!ind.inputs || ind.inputs.length === 0) {
    inpBody.innerHTML = `<div style="color:var(--text-muted);">Bu göstergede düzenlenebilir girdi bulunmuyor.</div>`;
  } else {
    ind.inputs.forEach((inp, iIdx) => {
      const row = document.createElement("div"); row.className = "setting-row";
      if (inp.type === "bool") row.innerHTML = `<span>${inp.label}</span><input type="checkbox" data-inp-idx="${iIdx}" ${inp.val ? "checked" : ""} />`;
      else if (inp.type === "color") row.innerHTML = `<span>${inp.label}</span><input type="color" data-inp-idx="${iIdx}" value="${inp.val}" />`;
      else if (inp.type === "source") {
        const opts = ["close", "open", "high", "low", "hl2", "hlc3", "ohlc4"].map(o => `<option value="${o}" ${inp.val === o ? "selected" : ""}>${o}</option>`).join("");
        row.innerHTML = `<span>${inp.label}</span><select class="replay-select" data-inp-idx="${iIdx}">${opts}</select>`;
      } else if (inp.type === "string" && inp.options) {
        const opts = inp.options.map(o => `<option value="${o}" ${inp.val === o ? "selected" : ""}>${o}</option>`).join("");
        row.innerHTML = `<span>${inp.label}</span><select class="replay-select" data-inp-idx="${iIdx}">${opts}</select>`;
      } else row.innerHTML = `<span>${inp.label}</span><input type="number" step="any" class="setting-input" data-inp-idx="${iIdx}" value="${inp.val}" />`;
      inpBody.appendChild(row);
    });
  }
  (ind.plots || []).forEach((p, pIdx) => {
    const cfg = (ind.plotConfigs && ind.plotConfigs[pIdx]) || {};
    const isVis = cfg.visible !== undefined ? cfg.visible : (p.visible !== false);
    const row = document.createElement("div"); row.className = "setting-row";
    row.innerHTML = `
      <label style="display:flex; align-items:center; gap:6px;"><input type="checkbox" data-plot-vis="${pIdx}" ${isVis ? "checked" : ""} /><span>${p.title}</span></label>
      <div style="display:flex; gap:5px; align-items:center;">
        <select class="replay-select" data-plot-shape="${pIdx}">
          <option value="line" ${(cfg.shape || p.shape) === "line" ? "selected" : ""}>Çizgi</option>
          <option value="dashed" ${(cfg.shape || p.shape) === "dashed" ? "selected" : ""}>Kesikli</option>
          <option value="dotted" ${(cfg.shape || p.shape) === "dotted" ? "selected" : ""}>Noktalı</option>
          <option value="circles" ${(cfg.shape || p.shape) === "circles" ? "selected" : ""}>Daireler</option>
          <option value="area" ${(cfg.shape || p.shape) === "area" ? "selected" : ""}>Alan</option>
          <option value="histogram" ${(cfg.shape || p.shape) === "histogram" ? "selected" : ""}>Histogram</option>
        </select>
        <select class="replay-select" data-plot-lw="${pIdx}">
          <option value="1" ${(cfg.lineWidth || p.lineWidth) == 1 ? "selected" : ""}>1px</option>
          <option value="2" ${(cfg.lineWidth || p.lineWidth || 2) == 2 ? "selected" : ""}>2px</option>
          <option value="3" ${(cfg.lineWidth || p.lineWidth) == 3 ? "selected" : ""}>3px</option>
          <option value="4" ${(cfg.lineWidth || p.lineWidth) == 4 ? "selected" : ""}>4px</option>
        </select>
        <input type="color" data-plot-col="${pIdx}" value="${cfg.color || p.color || "#2962ff"}" />
      </div>`;
    styBody.appendChild(row);
  });
  document.getElementById("ind-settings-modal").style.display = "flex";
}

document.querySelectorAll(".settings-tab[data-ind-tab]").forEach(t => {
  t.addEventListener("click", () => {
    document.querySelectorAll(".settings-tab[data-ind-tab]").forEach(x => x.classList.remove("active"));
    t.classList.add("active");
    const isInp = t.dataset.indTab === "inputs";
    document.getElementById("ind-modal-inputs-body").style.display = isInp ? "flex" : "none";
    document.getElementById("ind-modal-style-body").style.display = isInp ? "none" : "flex";
  });
});

document.getElementById("close-ind-modal")?.addEventListener("click", () => document.getElementById("ind-settings-modal").style.display = "none");
document.getElementById("save-ind-settings")?.addEventListener("click", () => {
  if (editingIndIdx >= 0 && state.indicators[editingIndIdx]) {
    const ind = state.indicators[editingIndIdx];
    document.querySelectorAll("#ind-modal-inputs-body [data-inp-idx]").forEach(el => {
      const i = parseInt(el.dataset.inpIdx, 10);
      if (el.type === "checkbox") ind.inputs[i].val = el.checked;
      else if (el.type === "color" || el.tagName === "SELECT") ind.inputs[i].val = el.value;
      else ind.inputs[i].val = parseFloat(el.value);
    });
    if (!ind.plotConfigs) ind.plotConfigs = {};
    document.querySelectorAll("#ind-modal-style-body [data-plot-vis]").forEach(el => {
      const pIdx = parseInt(el.dataset.plotVis, 10);
      if (!ind.plotConfigs[pIdx]) ind.plotConfigs[pIdx] = {};
      ind.plotConfigs[pIdx].visible = el.checked;
    });
    document.querySelectorAll("#ind-modal-style-body [data-plot-col]").forEach(el => { ind.plotConfigs[parseInt(el.dataset.plotCol, 10)].color = el.value; });
    document.querySelectorAll("#ind-modal-style-body [data-plot-lw]").forEach(el => { ind.plotConfigs[parseInt(el.dataset.plotLw, 10)].lineWidth = parseInt(el.value, 10); });
    document.querySelectorAll("#ind-modal-style-body [data-plot-shape]").forEach(el => { ind.plotConfigs[parseInt(el.dataset.plotShape, 10)].shape = el.value; });
    evaluatePineScript(ind); renderIndicatorSeries(ind); renderIndicatorsLegend(null);
    if (typeof renderDrawings === "function") renderDrawings();
    saveAllWorkspaceState(false);
  }
  document.getElementById("ind-settings-modal").style.display = "none";
});

function refreshAllIndicatorMarkers() {
  const allMarkers = [];
  (state.indicators || []).forEach(ind => { if (ind.visible && Array.isArray(ind._lastMarkers)) allMarkers.push(...ind._lastMarkers); });
  allMarkers.sort((a, b) => (a.time > b.time ? 1 : a.time < b.time ? -1 : 0));
  candleSeries.setMarkers(allMarkers);
}