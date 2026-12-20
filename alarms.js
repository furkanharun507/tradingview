// alarms.js — Fiyat ve Yüzdesel Değişim Alarm Sistemi

function saveAlarms() {
  localStorage.setItem('harun_terminal_alarms', JSON.stringify(state.alarms));
  renderAlarmsList();
}

function renderAlarmsList() {
  const list = document.getElementById('activeAlarmsList');
  const badge = document.getElementById('alarmCountBadge');
  if (badge) badge.textContent = state.alarms.length;
  if (!list) return;

  list.innerHTML = '';
  if (!state.alarms.length) {
    list.innerHTML = '<div style="font-size:11px; color:#787b86; padding:6px;">Aktif alarm bulunmuyor.</div>';
    return;
  }

  state.alarms.forEach(al => {
    const condText = {
      cross_up: '≥',
      cross_down: '≤',
      pct_up: '% ≥',
      pct_down: '% ≤'
    }[al.condition] || '≥';

    const row = document.createElement('div');
    row.className = 'alarm-item';
    row.innerHTML = `
      <div>
        <strong>${al.symbol}</strong> ${condText} <span style="color:#2962ff;">${al.target}</span>
        ${al.note ? `<div style="font-size:10px; color:#787b86;">${al.note}</div>` : ''}
      </div>
      <button class="watch-del" title="Sil" onclick="deleteAlarm('${al.id}')">✕</button>
    `;
    list.appendChild(row);
  });
}

function deleteAlarm(id) {
  state.alarms = state.alarms.filter(a => a.id !== id);
  saveAlarms();
}

function playAlarmBeep() {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.35);
  } catch {}
}

function checkAlarmsForSymbol(symbol, currentPrice, changePct) {
  if (!state.alarms.length) return;
  let triggeredAny = false;

  state.alarms = state.alarms.filter(al => {
    if (al.symbol !== symbol) return true;
    let hit = false;
    if (al.condition === 'cross_up' && currentPrice >= al.target) hit = true;
    else if (al.condition === 'cross_down' && currentPrice <= al.target) hit = true;
    else if (al.condition === 'pct_up' && changePct >= al.target) hit = true;
    else if (al.condition === 'pct_down' && changePct <= al.target) hit = true;

    if (hit) {
      triggeredAny = true;
      playAlarmBeep();
      showToast(`🔔 ALARM TETİKLENDİ: ${al.symbol} (${formatTrPrice(currentPrice)}) ${al.note ? '— ' + al.note : ''}`, '#089981');
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(`Harun Terminal Alarm: ${al.symbol}`, {
          body: `Fiyat: ${formatTrPrice(currentPrice)} | ${al.note || ''}`
        });
      }
      return false; // Tek seferlik tetiklenen alarmı kaldır
    }
    return true;
  });

  if (triggeredAny) saveAlarms();
}

document.addEventListener('DOMContentLoaded', () => {
  renderAlarmsList();

  const modal = document.getElementById('alarmModal');
  const btnOpen = document.getElementById('btnOpenAlarm');
  const btnClose = document.getElementById('btnCloseAlarmModal');
  const btnCancel = document.getElementById('btnCancelAlarm');
  const btnSave = document.getElementById('btnSaveAlarm');

  if (btnOpen && modal) {
    btnOpen.addEventListener('click', () => {
      if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
      }
      document.getElementById('alarmSymbolInput').value = state.symbol;
      const lastBar = state.candles[state.candles.length - 1];
      document.getElementById('alarmTargetInput').value = lastBar ? lastBar.close : '';
      document.getElementById('alarmNoteInput').value = '';
      modal.classList.remove('hidden');
    });
  }

  [btnClose, btnCancel].forEach(btn => {
    if (btn && modal) btn.addEventListener('click', () => modal.classList.add('hidden'));
  });

  if (btnSave && modal) {
    btnSave.addEventListener('click', () => {
      const symbol = document.getElementById('alarmSymbolInput').value.trim().toUpperCase();
      const condition = document.getElementById('alarmConditionInput').value;
      const target = parseFloat(document.getElementById('alarmTargetInput').value);
      const note = document.getElementById('alarmNoteInput').value.trim();

      if (isNaN(target)) {
        showToast('Geçerli bir hedef değer girin.', '#f23645');
        return;
      }

      state.alarms.push({
        id: 'al_' + Date.now(),
        symbol,
        condition,
        target,
        note
      });
      saveAlarms();
      modal.classList.add('hidden');
      showToast(`🔔 ${symbol} için alarm kuruldu (${target}).`);
    });
  }
});
