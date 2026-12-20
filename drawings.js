// drawings.js — Profesyonel Çizim Araçları (Trend, Yatay, Dikey, Fib, Kutu, Yönlü Ok Ölçüm, Metin)

const overlayCanvas = document.getElementById('overlayCanvas');
const ctx = overlayCanvas.getContext('2d');

let isDrawing = false;
let currentDraft = null;
let draggingHandle = null;

function getStorageKeyDrawings() {
  return `harun_drawings_${state.market}_${state.symbol}`;
}

function loadDrawingsForSymbol() {
  try {
    const raw = localStorage.getItem(getStorageKeyDrawings());
    state.drawings = raw ? JSON.parse(raw) : [];
  } catch {
    state.drawings = [];
  }
  state.selectedDrawingId = null;
  updateStyleBarVisibility();
  renderDrawings();
}

function saveDrawingsForSymbol() {
  localStorage.setItem(getStorageKeyDrawings(), JSON.stringify(state.drawings));
}

function setActiveTool(tool) {
  state.activeTool = tool;
  document.querySelectorAll('.draw-btn[data-tool]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tool === tool);
  });
  overlayCanvas.style.pointerEvents = tool === 'cursor' ? 'none' : 'auto';
  overlayCanvas.style.cursor = tool === 'cursor' ? 'default' : 'crosshair';
}

function snapToCandle(x, y) {
  if (!state.magnet || !state.candles.length) return { x, y };
  const time = chart.timeScale().coordinateToTime(x);
  if (!time) return { x, y };
  const bar = state.candles.find(c => c.time === time);
  if (!bar) return { x, y };

  const candidates = [bar.open, bar.high, bar.low, bar.close]
    .map(p => ({ p, py: candleSeries.priceToCoordinate(p) }))
    .filter(item => item.py !== null);

  if (!candidates.length) return { x, y };
  candidates.sort((a, b) => Math.abs(a.py - y) - Math.abs(b.py - y));
  const bestX = chart.timeScale().timeToCoordinate(bar.time);
  return { x: bestX !== null ? bestX : x, y: candidates[0].py };
}

function screenToPoint(x, y) {
  const snapped = snapToCandle(x, y);
  const logical = chart.timeScale().coordinateToLogical(snapped.x);
  const price = candleSeries.coordinateToPrice(snapped.y);
  return { logical, price };
}

function pointToScreen(pt) {
  if (!pt || pt.logical === null || pt.price === null) return null;
  const x = chart.timeScale().logicalToCoordinate(pt.logical);
  const y = candleSeries.priceToCoordinate(pt.price);
  if (x === null || y === null) return null;
  return { x, y };
}

function applyDashStyle(context, dash) {
  if (dash === 'dashed') context.setLineDash([7, 5]);
  else if (dash === 'dotted') context.setLineDash([2, 4]);
  else context.setLineDash([]);
}

function drawArrowHead(context, fromX, fromY, toX, toY, size = 9) {
  const angle = Math.atan2(toY - fromY, toX - fromX);
  context.beginPath();
  context.moveTo(toX, toY);
  context.lineTo(toX - size * Math.cos(angle - Math.PI / 6), toY - size * Math.sin(angle - Math.PI / 6));
  context.lineTo(toX - size * Math.cos(angle + Math.PI / 6), toY - size * Math.sin(angle + Math.PI / 6));
  context.closePath();
  context.fill();
}

function renderSingleDrawing(d, isDraft = false) {
  const p1 = pointToScreen(d.p1);
  const p2 = d.p2 ? pointToScreen(d.p2) : p1;
  if (!p1) return;

  ctx.save();
  ctx.strokeStyle = d.color || '#2962ff';
  ctx.fillStyle = d.color || '#2962ff';
  ctx.lineWidth = d.width || 2;
  applyDashStyle(ctx, d.dash || 'solid');

  const w = overlayCanvas.clientWidth;
  const h = overlayCanvas.clientHeight;

  if (d.type === 'trendline' && p2) {
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
  } else if (d.type === 'hline') {
    ctx.beginPath();
    ctx.moveTo(0, p1.y);
    ctx.lineTo(w, p1.y);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.fillStyle = d.color || '#2962ff';
    ctx.fillRect(w - 68, p1.y - 10, 64, 20);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(formatTrPrice(d.p1.price), w - 64, p1.y + 4);
  } else if (d.type === 'vline') {
    ctx.beginPath();
    ctx.moveTo(p1.x, 0);
    ctx.lineTo(p1.x, h);
    ctx.stroke();
  } else if (d.type === 'rect' && p2) {
    const rx = Math.min(p1.x, p2.x);
    const ry = Math.min(p1.y, p2.y);
    const rw = Math.abs(p2.x - p1.x);
    const rh = Math.abs(p2.y - p1.y);
    ctx.fillStyle = (d.color || '#2962ff') + '26';
    ctx.fillRect(rx, ry, rw, rh);
    ctx.strokeRect(rx, ry, rw, rh);
  } else if (d.type === 'fib' && p2) {
    const levels = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1];
    const minX = Math.min(p1.x, p2.x);
    const maxX = Math.max(p1.x, p2.x, minX + 120);
    const priceDiff = d.p2.price - d.p1.price;

    levels.forEach(lvl => {
      const lvlPrice = d.p1.price + priceDiff * lvl;
      const ly = candleSeries.priceToCoordinate(lvlPrice);
      if (ly === null) return;
      ctx.beginPath();
      ctx.moveTo(minX, ly);
      ctx.lineTo(maxX, ly);
      ctx.stroke();

      ctx.font = '10px monospace';
      ctx.fillText(`${(lvl * 100).toFixed(1)}% (${formatTrPrice(lvlPrice)})`, minX + 4, ly - 3);
    });
  } else if (d.type === 'measure' && p2) {
    // Yönlü Ok Ölçüm Aracı
    const diff = d.p2.price - d.p1.price;
    const pct = d.p1.price !== 0 ? (diff / d.p1.price) * 100 : 0;
    const bars = Math.round(Math.abs(d.p2.logical - d.p1.logical));
    const isUp = diff >= 0;
    const col = isUp ? '#089981' : '#f23645';

    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();

    ctx.setLineDash([]);
    drawArrowHead(ctx, p1.x, p1.y, p2.x, p2.y, 10);

    const sign = isUp ? '+' : '';
    const label = `${sign}${formatTrPrice(diff)} (${sign}${pct.toFixed(2)}%) • ${bars} mum`;
    ctx.font = 'bold 11px sans-serif';
    const tw = ctx.measureText(label).width + 14;
    const bx = (p1.x + p2.x) / 2 - tw / 2;
    const by = (p1.y + p2.y) / 2 - 24;

    ctx.fillStyle = col;
    ctx.fillRect(bx, by, tw, 20);
    ctx.fillStyle = '#fff';
    ctx.fillText(label, bx + 7, by + 14);
  } else if (d.type === 'text') {
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(d.text || 'Not', p1.x, p1.y);
  }

  // Seçiliyse tutamaç noktaları çiz
  if (d.id === state.selectedDrawingId && !isDraft) {
    ctx.setLineDash([]);
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#2962ff';
    ctx.lineWidth = 2;
    [p1, p2].forEach(pt => {
      if (!pt) return;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }

  ctx.restore();
}

function renderDrawings() {
  if (!ctx) return;
  ctx.clearRect(0, 0, overlayCanvas.clientWidth, overlayCanvas.clientHeight);
  state.drawings.forEach(d => renderSingleDrawing(d, false));
  if (currentDraft) renderSingleDrawing(currentDraft, true);
}

function updateStyleBarVisibility() {
  const bar = document.getElementById('drawStyleBar');
  if (!bar) return;
  if (state.selectedDrawingId) bar.classList.remove('hidden');
  else bar.classList.add('hidden');
}

// Mouse Etkileşimleri
overlayCanvas.addEventListener('mousedown', (e) => {
  const rect = overlayCanvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  if (state.activeTool === 'cursor') return;

  const pt = screenToPoint(x, y);
  if (pt.logical === null || pt.price === null) return;

  if (state.activeTool === 'hline' || state.activeTool === 'vline') {
    const item = {
      id: Date.now().toString(),
      type: state.activeTool,
      p1: pt,
      color: state.drawColor,
      width: state.drawWidth,
      dash: state.drawDash
    };
    state.drawings.push(item);
    saveDrawingsForSymbol();
    setActiveTool('cursor');
    renderDrawings();
    return;
  }

  if (state.activeTool === 'text') {
    const txt = prompt('Grafiğe eklenecek notu yazın:');
    if (txt && txt.trim()) {
      state.drawings.push({
        id: Date.now().toString(),
        type: 'text',
        p1: pt,
        text: txt.trim(),
        color: state.drawColor
      });
      saveDrawingsForSymbol();
    }
    setActiveTool('cursor');
    renderDrawings();
    return;
  }

  isDrawing = true;
  currentDraft = {
    id: Date.now().toString(),
    type: state.activeTool,
    p1: pt,
    p2: pt,
    color: state.drawColor,
    width: state.drawWidth,
    dash: state.drawDash
  };
});

overlayCanvas.addEventListener('mousemove', (e) => {
  if (!isDrawing || !currentDraft) return;
  const rect = overlayCanvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const pt = screenToPoint(x, y);
  if (pt.logical !== null && pt.price !== null) {
    currentDraft.p2 = pt;
    renderDrawings();
  }
});

overlayCanvas.addEventListener('mouseup', () => {
  if (!isDrawing || !currentDraft) return;
  isDrawing = false;
  state.drawings.push(currentDraft);
  state.selectedDrawingId = currentDraft.id;
  currentDraft = null;
  saveDrawingsForSymbol();
  setActiveTool('cursor');
  updateStyleBarVisibility();
  renderDrawings();
});

// Grafik Kaydırıldığında veya Yakınlaştırıldığında Çizimleri Yeniden Çiz
chart.timeScale().subscribeVisibleLogicalRangeChange(() => {
  requestAnimationFrame(renderDrawings);
});

// Sol Araç Çubuğu Butonları
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.draw-btn[data-tool]').forEach(btn => {
    btn.addEventListener('click', () => setActiveTool(btn.dataset.tool));
  });

  const btnMagnet = document.getElementById('btnMagnet');
  if (btnMagnet) {
    btnMagnet.addEventListener('click', () => {
      state.magnet = !state.magnet;
      btnMagnet.classList.toggle('active', state.magnet);
      showToast(state.magnet ? 'Mıknatıs modu aktif (OHLC)' : 'Mıknatıs modu kapatıldı');
    });
  }

  const btnUndo = document.getElementById('btnUndoDraw');
  if (btnUndo) {
    btnUndo.addEventListener('click', () => {
      if (!state.drawings.length) return;
      state.drawings.pop();
      state.selectedDrawingId = null;
      saveDrawingsForSymbol();
      updateStyleBarVisibility();
      renderDrawings();
    });
  }

  const btnClear = document.getElementById('btnClearDraw');
  if (btnClear) {
    btnClear.addEventListener('click', () => {
      if (!state.drawings.length) return;
      state.drawings = [];
      state.selectedDrawingId = null;
      saveDrawingsForSymbol();
      updateStyleBarVisibility();
      renderDrawings();
      showToast(`${state.symbol} üzerindeki çizimler temizlendi.`);
    });
  }

  const colorInp = document.getElementById('drawColorInput');
  const widthInp = document.getElementById('drawWidthInput');
  const dashInp = document.getElementById('drawDashInput');
  const delSelBtn = document.getElementById('btnDeleteSelectedDraw');

  if (colorInp) {
    colorInp.addEventListener('input', (e) => {
      state.drawColor = e.target.value;
      const sel = state.drawings.find(d => d.id === state.selectedDrawingId);
      if (sel) { sel.color = e.target.value; saveDrawingsForSymbol(); renderDrawings(); }
    });
  }
  if (widthInp) {
    widthInp.addEventListener('change', (e) => {
      state.drawWidth = Number(e.target.value);
      const sel = state.drawings.find(d => d.id === state.selectedDrawingId);
      if (sel) { sel.width = state.drawWidth; saveDrawingsForSymbol(); renderDrawings(); }
    });
  }
  if (dashInp) {
    dashInp.addEventListener('change', (e) => {
      state.drawDash = e.target.value;
      const sel = state.drawings.find(d => d.id === state.selectedDrawingId);
      if (sel) { sel.dash = state.drawDash; saveDrawingsForSymbol(); renderDrawings(); }
    });
  }
  if (delSelBtn) {
    delSelBtn.addEventListener('click', () => {
      state.drawings = state.drawings.filter(d => d.id !== state.selectedDrawingId);
      state.selectedDrawingId = null;
      saveDrawingsForSymbol();
      updateStyleBarVisibility();
      renderDrawings();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setActiveTool('cursor');
      state.selectedDrawingId = null;
      updateStyleBarVisibility();
      renderDrawings();
    }
  });
});
