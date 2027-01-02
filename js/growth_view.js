/**
 * growth_view.js - Clean, Compact & Minimal "My Growth Journal"
 * Exposed as window.Growth.render(store, pane)
 */
(function (root, factory) {
  const mod = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else root.Growth = mod;
}(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  const ICONS = {
    sunrise: '<path d="M12 2v4M4.93 10.93l2.83 2.83M2 18h20M19.07 10.93l-2.83 2.83M17 18a5 5 0 0 0-10 0"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/>',
    dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
    droplet: '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>',
    footprints: '<path d="M7 14c-1.5 0-2.5-1.5-2.5-4s1-5 2.5-5 2.5 2.5 2.5 5-1 4-2.5 4zM17 19c-1.5 0-2.5-1.5-2.5-4s1-5 2.5-5 2.5 2.5 2.5 5-1 4-2.5 4z"/>',
    book: '<path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/>',
    phoneoff: '<path d="M10.5 3h5a2 2 0 0 1 2 2v9M17.5 18.5v.5a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2V7M2 2l20 20"/>',
    feather: '<path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5zM16 8L2 22M17.5 15H9"/>',
    stretch: '<circle cx="12" cy="5" r="2"/><path d="M7 11l5-2 5 2M12 9v7l-3 5M12 16l3 5"/>',
    spark: '<path d="M12 3l2.2 5.3L19.5 10l-5.3 2.2L12 17.5l-2.2-5.3L4.5 10l5.3-2.2z"/>',
    heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    flame: '<path d="M12 2c.5 4-3 6-3 10a4 4 0 0 0 8 0c0-3-2-5-2-8-1 1-2 2-3-2z"/>',
    shield: '<path d="M12 2l7 3v6c0 5-3.5 9-7 11-3.5-2-7-6-7-11V5z"/>',
    trophy: '<path d="M6 4h12v5a6 6 0 0 1-12 0zM6 6H3v2a3 3 0 0 0 3 3M18 6h3v2a3 3 0 0 1-3 3M12 15v5M8 20h8"/>'
  };

  const PICKER_ICONS = Object.keys(ICONS);

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function svgIcon(name, size) {
    const body = ICONS[name] || ICONS.spark;
    const s = size || 16;
    return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  let _monthKey = null;
  let _active24hDate = null;
  let _lastRenderedDate = null;
  let _boundPane = null;
  let _timersBound = false;
  let _resizeObserver = null;
  let _storeRef = null;
  let _paneRef = null;
  let _suppressAutoRender = false;
  let _openMenuId = null;
  let _open24hMenu = false;
  let _openGoalMenuSlot = null;
  let _justStampedId = null;
  let _justCompletedGoalSlot = null;

  function getPageThemeDate(growthDate) {
    if (root.AppState && typeof root.AppState.getAppDayDateString === 'function') {
      return root.AppState.getAppDayDateString() || growthDate;
    }
    return growthDate;
  }

  function getMaps(store) {
    const lectureDatesMap = (store && store.state && store.state.lecture_dates) || {};
    const aptLogsMap = (store && store.state && store.state.aptitude_practice && store.state.aptitude_practice.logs) || {};
    return { lectureDatesMap, aptLogsMap };
  }

  function getFocusSessions() {
    const fe = root.AppFocusEngine;
    if (!fe || typeof fe.getLedger !== 'function') return [];
    const ledger = fe.getLedger();
    if (!ledger) return [];
    const out = Array.isArray(ledger.sessions) ? ledger.sessions.slice() : [];
    if (ledger.running && ledger.running.start) {
      const nowMs = Date.now();
      if (nowMs > ledger.running.start) {
        out.push({ id: 'live', start: ledger.running.start, end: nowMs, subjectId: ledger.running.subjectId || null });
      }
    }
    return out;
  }

  function getDayObj(data, dateStr) {
    const base = (data && data.days && data.days[dateStr]) || { blocks: {}, mood: null };
    if (root.GrowthEngine && typeof root.GrowthEngine.getDayWithFocusSessions === 'function') {
      return root.GrowthEngine.getDayWithFocusSessions(base, dateStr, getFocusSessions());
    }
    return base;
  }

  function getAltAccent(dateStr, prepStart, themeMode) {
    const gradLib = root.GATE_GRADIENTS;
    if (gradLib && typeof gradLib.getAlternateGradient === 'function') {
      const start = new Date(((prepStart || '2026-11-01') + 'T00:00:00'));
      const day = new Date(((dateStr || root.GrowthEngine.getGrowthDate()) + 'T00:00:00'));
      const idx = Math.max(0, Math.round((day - start) / 86400000));
      const g = gradLib.getAlternateGradient(idx);
      if (g) return themeMode === 'light' ? g.priLight : g.priDark;
    }
    const nextDate = root.GrowthEngine.addDays(dateStr, 1);
    return root.GrowthEngine.getDayTheme(nextDate, prepStart, themeMode).pri;
  }

  function applyThemeVars(el, theme, altPri) {
    if (!el || !theme) return;
    el.style.setProperty('--home-pri', theme.pri);
    el.style.setProperty('--home-on', theme.on);
    el.style.setProperty('--home-ink', theme.ink);
    el.style.setProperty('--home-tint', theme.tint);
    el.style.setProperty('--home-line', theme.line);
    el.style.setProperty('--home-grad', theme.grad);
    if (altPri) el.style.setProperty('--home-imp', altPri);
  }

  function formatReadableDay(dateStr) {
    const d = root.GrowthEngine.parseDateLocal(dateStr);
    if (!d) return dateStr;
    return d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });
  }

  function showGrowthToast(msg, theme, opts) {
    if (typeof document === 'undefined') return;
    const o = opts || {};
    document.querySelectorAll('.gr-toast').forEach((n) => n.remove());
    const toast = document.createElement('div');
    toast.className = 'gr-toast';
    toast.setAttribute('role', 'status');
    applyThemeVars(toast, theme);
    const span = document.createElement('span');
    span.textContent = msg;
    toast.appendChild(span);
    if (o.undoLabel && typeof o.onUndo === 'function') {
      const uBtn = document.createElement('button');
      uBtn.type = 'button';
      uBtn.className = 'gr-btn gr-btn-pri';
      uBtn.textContent = o.undoLabel;
      uBtn.onclick = () => { toast.remove(); o.onUndo(); };
      toast.appendChild(uBtn);
    }
    document.body.appendChild(toast);
    setTimeout(() => { if (toast.parentNode) toast.parentNode.removeChild(toast); }, o.duration || 4000);
  }

  function closePopover() {
    const old = document.getElementById('gr-block-popover');
    if (old) old.remove();
  }

  function commit(actionFn, opts) {
    if (!_storeRef || !_paneRef) return;
    const o = opts || {};
    const prevScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
    closePopover();

    _suppressAutoRender = true;
    try { actionFn(); } finally { _suppressAutoRender = false; }

    if (o.stampedId) _justStampedId = o.stampedId;
    render(_storeRef, _paneRef);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo(0, prevScrollY);
    }
  }

  function renderHeader(monthName, monthIdx, stats, nowDate, quote) {
    const boxerSvg = `
      <svg class="gr-hero-mascot-svg" viewBox="0 0 250 152" fill="none" stroke="var(--home-pri, currentColor)" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="16" y1="134" x2="234" y2="134" stroke-dasharray="3 5" opacity="0.35"/>
        <line x1="190" y1="8" x2="190" y2="24" opacity="0.7"/>
        <circle cx="190" cy="24" r="2.2" fill="var(--home-pri, currentColor)" stroke="none"/>
        <g class="gr-punchbag">
          <path d="M180 26 L190 22 L200 26" stroke-width="1.4" opacity="0.75"/>
          <rect x="167" y="28" width="46" height="80" rx="18" fill="var(--home-tint, rgba(94,234,212,0.14))"/>
          <line x1="167" y1="44" x2="213" y2="44" stroke-width="1.3" opacity="0.5"/>
          <line x1="167" y1="92" x2="213" y2="92" stroke-width="1.3" opacity="0.5"/>
          <text x="190" y="64" text-anchor="middle" fill="var(--home-ink, currentColor)" stroke="none" font-size="10.5" font-weight="700">NO</text>
          <text x="190" y="80" text-anchor="middle" fill="var(--home-ink, currentColor)" stroke="none" font-size="8.5" font-weight="700" opacity="0.9">EXCUSES</text>
        </g>
        <g class="gr-impact-sparks">
          <line x1="154" y1="54" x2="146" y2="46"/>
          <line x1="158" y1="67" x2="147" y2="67"/>
          <line x1="154" y1="80" x2="146" y2="88"/>
          <path d="M161 44 L162.6 48.2 L166.8 49.8 L162.6 51.4 L161 55.6 L159.4 51.4 L155.2 49.8 L159.4 48.2 Z" fill="var(--home-pri, currentColor)" stroke="none"/>
        </g>
        <g class="gr-boxer">
          <g class="gr-boxer-legs">
            <path d="M68 96 L56 115 L52 133 L62 133"/>
            <path d="M84 96 L96 114 L102 133 L113 133"/>
          </g>
          <path d="M64 62 Q77 56 90 62 L87 96 L65 96 Z" fill="var(--home-tint, rgba(94,234,212,0.12))"/>
          <line x1="66" y1="83" x2="88" y2="83" stroke-width="1.3" opacity="0.7"/>
          <g class="gr-boxer-head">
            <circle cx="79" cy="43" r="13" fill="var(--surface, #0f172a)"/>
            <path d="M67 39 Q79 35 91 39" stroke-width="2.2"/>
            <path class="gr-band-tail" d="M67 39 L57 35 M67 41 L58 43" stroke-width="1.4"/>
            <circle cx="84" cy="43" r="1.4" fill="var(--home-pri, currentColor)" stroke="none"/>
            <path d="M81 49 Q85 51 89 48" stroke-width="1.4"/>
          </g>
          <g class="gr-arm-guard">
            <path d="M70 67 L62 76 L72 74"/>
            <circle cx="77" cy="72" r="6.5" fill="var(--home-tint, rgba(94,234,212,0.22))"/>
          </g>
          <g class="gr-arm-punch">
            <path d="M87 68 L138 67"/>
            <path d="M138 61 C146 59, 154 62, 154 67 C154 73, 146 75, 138 73 Z" fill="var(--home-tint, rgba(94,234,212,0.28))"/>
            <line x1="138" y1="62" x2="138" y2="72" stroke-width="1.4"/>
          </g>
        </g>
      </svg>`;

    return `
      <header class="gr-month-header">
        <div class="gr-header-main">
          <div class="gr-eyebrow-row">
            <span class="gr-eyebrow-dot" aria-hidden="true"></span>
            <span>Habits &amp; Daily Rhythm · ${stats.todaySummary.positive}/${stats.todaySummary.scheduled} Done Today · ${stats.currentStreak}d Streak</span>
          </div>
          <h1 class="gr-month-title">${esc(monthName)}</h1>
          <p class="gr-header-quote">“${esc(quote)}”</p>
          <div class="gr-hero-actions">
            <button type="button" class="gr-hero-btn gr-hero-btn-ghost" data-gr-action="cal-prev" aria-label="Previous month">&lt; Prev</button>
            <button type="button" class="gr-hero-btn gr-hero-btn-primary" data-gr-action="cal-today">Today</button>
            <button type="button" class="gr-hero-btn gr-hero-btn-ghost" data-gr-action="cal-next" aria-label="Next month">Next &gt;</button>
            <button type="button" class="gr-hero-btn gr-hero-btn-ghost" data-gr-action="open-report-card">Report card</button>
            ${root.GrowthStore && root.GrowthStore.isDemoMode && root.GrowthStore.isDemoMode() ? '<button type="button" class="gr-hero-btn gr-hero-btn-ghost" data-gr-action="exit-demo">Exit Demo</button>' : ''}
          </div>
        </div>
        ${boxerSvg}
      </header>`;
  }

  function renderTodayStrip(habitsToday, data, stats, todayStr, nowDate, lectureDatesMap, aptLogsMap) {
    const stamps = habitsToday.map((h) => {
      const e = root.GrowthEngine.getEffectiveHabitLog(h, todayStr, data.logs, lectureDatesMap, aptLogsMap);
      const isDone = e.status === 'done';
      const isTiny = e.status === 'tiny';
      const isLocked = !h.autoType && root.GrowthEngine.isTimeHabitLocked(h, nowDate);
      const isJust = _justStampedId === h.id;
      return `
        <button type="button"
          class="gr-stamp-btn ${isDone ? 'is-done' : (isTiny ? 'is-tiny' : '')} ${isJust ? 'is-just-stamped' : ''}"
          data-gr-action="${(h.autoType || isLocked) ? 'noop' : 'stamp-today'}"
          data-habit-id="${esc(h.id)}"
          title="${isLocked ? `${esc(h.title)} opens at 7 PM` : esc(h.title)}"
          ${(h.autoType || isLocked) ? 'disabled' : ''}>
          ${svgIcon(h.icon, 14)}
          <span>${isLocked ? `${esc(h.title)} (7 PM)` : esc(h.title)}</span>
        </button>`;
    }).join('');

    return `
      <section class="gr-today-strip" aria-label="Today's stamps">
        <div class="gr-stamps-row">${stamps || '<span class="gr-sec-hint">No habits scheduled today.</span>'}</div>
        <span class="gr-today-meta">${stats.todaySummary.positive} of ${stats.todaySummary.scheduled} inked · ${stats.currentStreak}d streak</span>
      </section>`;
  }

  function renderHabitTracker(data, todayStr, monthKey, lectureDatesMap, aptLogsMap) {
    const [yStr, mStr] = monthKey.split('-');
    const year = Number(yStr);
    const monthIdx = Number(mStr) - 1;
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
    const viewMode = (data.settings && data.settings.trackerView) === 'cards' ? 'cards' : 'grid';
    const isDemo = Boolean(root.GrowthStore && root.GrowthStore.isDemoMode && root.GrowthStore.isDemoMode());
    const habits = (data.habits || [])
      .filter((h) => !h.deletedAt && !h.archivedFrom && !(Array.isArray(h.removedMonths) && h.removedMonths.includes(monthKey)))
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    const renderMenu = (h) => _openMenuId === h.id ? `
      <div class="gr-menu-pop" role="menu">
        ${!h.autoType ? `<button type="button" class="gr-menu-item" data-gr-action="edit-habit" data-habit-id="${esc(h.id)}">Edit</button>` : ''}
        <button type="button" class="gr-menu-item" data-gr-action="move-habit" data-habit-id="${esc(h.id)}" data-delta="-1">Move up</button>
        <button type="button" class="gr-menu-item" data-gr-action="move-habit" data-habit-id="${esc(h.id)}" data-delta="1">Move down</button>
        ${!h.autoType ? `<button type="button" class="gr-menu-item" data-gr-action="pause-habit" data-habit-id="${esc(h.id)}">Pause 7d</button>` : ''}
        <button type="button" class="gr-menu-item is-danger" data-gr-action="remove-habit" data-habit-id="${esc(h.id)}">Delete</button>
      </div>` : '';

    let bodyHtml = '';
    if (viewMode === 'grid') {
      const dayHeaders = Array.from({ length: daysInMonth }, (_, i) => {
        const d = i + 1;
        const dStr = `${yStr}-${mStr}-${d < 10 ? '0' + d : d}`;
        const isToday = dStr === todayStr;
        const weekSep = d % 7 === 0 && d < daysInMonth ? 'gr-grid-week-sep' : '';
        return `<th class="${weekSep} ${isToday ? 'gr-is-today-col' : ''}" style="font-size:10px;color:var(--text-muted);">${d}</th>`;
      }).join('');

      const rows = habits.map((h) => {
        const streak = root.GrowthEngine.computeHabitStreak(h, data, todayStr, lectureDatesMap, aptLogsMap);
        let schedCnt = 0, doneCnt = 0;
        const cells = Array.from({ length: daysInMonth }, (_, i) => {
          const d = i + 1;
          const dStr = `${yStr}-${mStr}-${d < 10 ? '0' + d : d}`;
          const isFuture = !isDemo && dStr > todayStr;
          const isToday = dStr === todayStr;
          const weekSep = d % 7 === 0 && d < daysInMonth ? 'gr-grid-week-sep' : '';
          const sched = root.GrowthEngine.isHabitScheduledOnDate(h, dStr);
          if (sched && !isFuture) schedCnt++;
          const e = root.GrowthEngine.getEffectiveHabitLog(h, dStr, data.logs, lectureDatesMap, aptLogsMap);
          if (e.status === 'done' || e.status === 'tiny') doneCnt++;
          let cls = '';
          let extraAttr = '';
          let dotContent = '';
          const isCountHabit = h.type === 'count';
          const countVal = isCountHabit ? Math.max(0, Number(e.value) || 0) : 0;
          const countTarget = isCountHabit ? Math.max(1, Number(h.target) || 10) : 1;
          const countUnit = isCountHabit ? (h.tinyTarget ? ` ${h.tinyTarget}` : '') : '';
          const pct = isCountHabit ? Math.min(100, Math.round((countVal / countTarget) * 100)) : 0;
          if (isFuture) cls = 'is-future';
          else if (e.status === 'done') cls = 'is-done';
          else if (e.status === 'tiny') cls = 'is-tiny';
          else if (sched && dStr < todayStr) cls = 'is-missed';
          if (isCountHabit && !isFuture) {
            cls += ' is-counter';
            extraAttr = ` style="--gr-cnt-pct:${pct}%;"`;
            dotContent = countVal > 0 ? `<span class="gr-dot-num">${countVal > 99 ? '99+' : countVal}</span>` : '';
          }
          const tipLabel = isCountHabit
            ? `${h.title} · ${dStr}: ${countVal}/${countTarget}${countUnit}`
            : `${h.title} · ${dStr}: ${e.status}`;

          return `<td class="${weekSep} ${isToday ? 'gr-is-today-col' : ''}">
            <button type="button" class="gr-dot-btn ${cls}"${extraAttr}
              data-gr-action="${(isFuture || h.autoType) ? 'noop' : 'cycle-cell'}"
              data-date="${dStr}" data-habit-id="${esc(h.id)}"
              title="${esc(tipLabel)}"
              aria-label="${esc(tipLabel)}" ${isFuture ? 'disabled' : ''}>${dotContent}</button>
          </td>`;
        }).join('');

        return `
          <tr>
            <td>
              <div class="gr-grid-name-cell" title="${esc(h.title)}">
                <span style="display:inline-flex;align-items:center;gap:6px;min-width:0;">${svgIcon(h.icon, 14)}<span class="gr-grid-name-txt">${esc(h.title)}</span></span>
                <div class="gr-menu-wrap">
                  <button type="button" class="gr-btn" style="height:22px;padding:0 5px;" data-gr-action="toggle-menu" data-habit-id="${esc(h.id)}" aria-label="Menu">⋯</button>
                  ${renderMenu(h)}
                </div>
              </div>
            </td>
            ${cells}
            <td class="gr-grid-stat-cell">${doneCnt}/${schedCnt} · ${streak}d</td>
          </tr>`;
      }).join('');

      bodyHtml = `
        <div class="gr-grid-scroll">
          <table class="gr-grid-table">
            <thead><tr><th class="gr-grid-th-name">Habit</th>${dayHeaders}<th class="gr-grid-stat-cell">Total</th></tr></thead>
            <tbody>${rows || `<tr><td colspan="${daysInMonth + 2}" style="padding:12px;color:var(--text-muted);font-size:13px;">No habits yet — click + Add habit.</td></tr>`}</tbody>
          </table>
        </div>`;
    } else {
      const firstDowMon = (new Date(year, monthIdx, 1).getDay() + 6) % 7;
      const cards = habits.map((h) => {
        const streak = root.GrowthEngine.computeHabitStreak(h, data, todayStr, lectureDatesMap, aptLogsMap);
        let blanks = '';
        for (let b = 0; b < firstDowMon; b++) blanks += '<span></span>';
        const squares = Array.from({ length: daysInMonth }, (_, i) => {
          const d = i + 1;
          const dStr = `${yStr}-${mStr}-${d < 10 ? '0' + d : d}`;
          const isFuture = !isDemo && dStr > todayStr;
          const isToday = dStr === todayStr;
          const sched = root.GrowthEngine.isHabitScheduledOnDate(h, dStr);
          const e = root.GrowthEngine.getEffectiveHabitLog(h, dStr, data.logs, lectureDatesMap, aptLogsMap);
          let cls = isToday ? 'is-today' : '';
          if (e.status === 'done') cls += ' is-done';
          else if (e.status === 'tiny') cls += ' is-tiny';
          else if (!isFuture && sched && dStr < todayStr) cls += ' is-missed';
          return `<button type="button" class="gr-sq-cell ${cls}"
            data-gr-action="${(isFuture || h.autoType) ? 'noop' : 'cycle-cell'}"
            data-date="${dStr}" data-habit-id="${esc(h.id)}" ${isFuture ? 'disabled' : ''}>${d}</button>`;
        }).join('');

        return `
          <article class="gr-mini-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <span style="display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${esc(h.title)}">${svgIcon(h.icon, 14)} ${esc(h.title)}</span>
              <div style="display:inline-flex;align-items:center;gap:6px;">
                <span style="font-size:11px;color:var(--text-muted);">${streak}d</span>
                <div class="gr-menu-wrap">
                  <button type="button" class="gr-btn" style="height:22px;padding:0 5px;" data-gr-action="toggle-menu" data-habit-id="${esc(h.id)}">⋯</button>
                  ${renderMenu(h)}
                </div>
              </div>
            </div>
            <div class="gr-mini-cal-wd"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div>
            <div class="gr-mini-cal-grid">${blanks}${squares}</div>
          </article>`;
      }).join('');
      bodyHtml = `<div class="gr-cards-grid">${cards || '<p class="gr-sec-hint">No habits yet.</p>'}</div>`;
    }

    return `
      <section class="gr-card" aria-label="Habit Tracker">
        <div class="gr-sec-head">
          <div class="gr-sec-left">
            <h2 class="gr-sec-title">Habit Tracker</h2>
            <span class="gr-sec-hint">Tap dot: done → tiny → empty</span>
          </div>
          <div class="gr-controls">
            <div class="gr-seg-toggle" role="group" aria-label="Tracker view">
              <button type="button" class="gr-seg-btn ${viewMode === 'grid' ? 'is-active' : ''}" data-gr-action="set-tracker-view" data-view="grid">Grid</button>
              <button type="button" class="gr-seg-btn ${viewMode === 'cards' ? 'is-active' : ''}" data-gr-action="set-tracker-view" data-view="cards">Cards</button>
            </div>
            <button type="button" class="gr-btn gr-btn-pri" data-gr-action="add-habit">+ Add habit</button>
          </div>
        </div>
        ${bodyHtml}
      </section>`;
  }

  function renderMy24Hours(data, dateStr) {
    const dayObj = getDayObj(data, dateStr);
    const s24 = root.GrowthEngine.computeDay24hStats(dayObj);
    const labels = (data.settings && data.settings.kindLabels) || { productive: 'Productive', wasted: 'Wasted', important_lost: 'Important, but time lost' };
    const dur = root.GrowthEngine.formatMinsDuration;
    const kindIcon = { productive: 'spark', wasted: 'clock', important_lost: 'target', sleep: 'moon' };

    const pPct = (s24.productiveMins / 1440) * 100;
    const wPct = (s24.wastedMins / 1440) * 100;
    const iPct = (s24.importantLostMins / 1440) * 100;
    const sPct = (s24.sleepMins / 1440) * 100;

    const timelineEntries = [];
    let cursor = 0;
    s24.blocks.forEach((b) => {
      if (b.start > cursor) timelineEntries.push({ isGap: true, start: cursor, end: b.start });
      timelineEntries.push(b);
      cursor = Math.max(cursor, b.end);
    });
    if (cursor < 1440) timelineEntries.push({ isGap: true, start: cursor, end: 1440 });

    const nodesHtml = timelineEntries.map((entry, idx) => {
      const timeRange = `${root.GrowthEngine.formatMinsHHMM(entry.start)}–${root.GrowthEngine.formatMinsHHMM(entry.end)} · ${dur(entry.end - entry.start)}`;
      if (entry.isGap) {
        return `
          <button type="button" class="gr-flow-node kind-unlogged"
            data-gr-action="open-block-modal" data-start="${entry.start}" data-end="${entry.end}" data-idx="${idx}">
            <span class="gr-flow-time">${svgIcon('clock', 11)} ${timeRange}</span>
            <span class="gr-flow-label">+ Log time</span>
          </button>`;
      }
      return `
        <button type="button" class="gr-flow-node kind-${esc(entry.kind)}"
          data-gr-action="open-block-popover" data-block-id="${esc(entry.id)}" data-idx="${idx}">
          <span class="gr-flow-time">${svgIcon(kindIcon[entry.kind] || 'clock', 11)} ${timeRange}</span>
          <span class="gr-flow-label">${esc(entry.label || labels[entry.kind] || entry.kind)}</span>
        </button>`;
    }).join('');

    const prepStart = (_storeRef && _storeRef.state && _storeRef.state.prep_start_date) || '2026-11-01';
    const themeMode = (_storeRef && _storeRef.theme) || 'dark';
    const dayTheme24 = root.GrowthEngine.getDayTheme(dateStr, prepStart, themeMode);
    const dayImp24 = getAltAccent(dateStr, prepStart, themeMode);

    const hrTicks = [0, 3, 6, 9, 12, 15, 18, 21, 24].map((h) => {
      const pct = (h / 24) * 100;
      const lbl = h < 10 ? `0${h}:00` : `${h}:00`;
      const cls = h === 0 ? 'is-start' : (h === 24 ? 'is-end' : '');
      return `<span class="gr-tl-tick ${cls}" style="left:${pct}%;">${lbl}</span>`;
    }).join('');

    const hrLines = Array.from({ length: 23 }, (_, i) => {
      const h = i + 1;
      const pct = (h / 24) * 100;
      return `<span class="gr-tl-gridline ${h % 3 === 0 ? 'is-major' : ''}" style="left:${pct.toFixed(3)}%;"></span>`;
    }).join('');

    const tlItemsHtml = timelineEntries.map((entry) => {
      const leftPct = (entry.start / 1440) * 100;
      const widthPct = Math.max(0.8, ((entry.end - entry.start) / 1440) * 100);
      const timeStr = `${root.GrowthEngine.formatMinsHHMM(entry.start)}–${entry.end === 1440 ? '24:00' : root.GrowthEngine.formatMinsHHMM(entry.end)} · ${dur(entry.end - entry.start)}`;
      if (entry.isGap) {
        return `<div class="gr-tl-gap"
          style="left:${leftPct.toFixed(3)}%;width:${widthPct.toFixed(3)}%;"
          data-start="${entry.start}" data-end="${entry.end}"
          data-gr-tip="Free: ${timeStr} · Click to fill or drag"></div>`;
      }
      const lbl = entry.label || labels[entry.kind] || entry.kind;
      return `<button type="button" class="gr-tl-block kind-${esc(entry.kind)}"
        style="left:${leftPct.toFixed(3)}%;width:${widthPct.toFixed(3)}%;"
        data-gr-action="open-block-popover" data-block-id="${esc(entry.id)}"
        data-gr-tip="${esc(lbl)} (${timeStr})" aria-label="${esc(lbl)} ${timeStr}">
        <span class="gr-tl-block-lbl">${esc(lbl)}</span>
      </button>`;
    }).join('');

    const nowDt = new Date();
    const isViewingToday = dateStr === root.GrowthEngine.getGrowthDate(nowDt);
    const nowMins = nowDt.getHours() * 60 + nowDt.getMinutes();
    const nowLineHtml = isViewingToday ? `<span class="gr-tl-now" style="left:${((nowMins / 1440) * 100).toFixed(3)}%;" title="Now"></span>` : '';

    return `
      <section class="gr-card" id="gr-24h-sec" style="--day-pri:${dayTheme24.pri};--day-tint:${dayTheme24.tint};--day-imp:${dayImp24};" aria-label="My 24 Hours">
        <div class="gr-sec-head">
          <div class="gr-sec-left">
            <h2 class="gr-sec-title">My 24 Hours · ${esc(formatReadableDay(dateStr))}</h2>
          </div>
          <div class="gr-controls">
            <button type="button" class="gr-btn" data-gr-action="24h-prev" aria-label="Previous day">&lt;</button>
            <button type="button" class="gr-btn" data-gr-action="24h-today">Today</button>
            <button type="button" class="gr-btn" data-gr-action="24h-next" aria-label="Next day">&gt;</button>
            <button type="button" class="gr-btn gr-btn-pri" data-gr-action="open-block-modal">+ Add block</button>
            <div class="gr-menu-wrap">
              <button type="button" class="gr-btn" data-gr-action="toggle-24h-menu" aria-label="24h options">⋯</button>
              ${_open24hMenu ? `<div class="gr-menu-pop"><button type="button" class="gr-menu-item" data-gr-action="rename-kinds">Rename labels</button><button type="button" class="gr-menu-item is-danger" data-gr-action="clear-month-data">Clear ${esc(_monthKey || 'month')} data</button></div>` : ''}
            </div>
          </div>
        </div>

        <div class="gr-tl-wrap">
          <div class="gr-tl-axis">${hrTicks}</div>
          <div class="gr-tl-track" id="gr-tl-track" role="application" aria-label="24 hour timeline graph from 00:00 to 24:00">
            ${hrLines}
            ${tlItemsHtml}
            ${nowLineHtml}
            <div class="gr-tl-sel" id="gr-tl-sel" hidden><span class="gr-tl-sel-lbl" id="gr-tl-sel-lbl"></span></div>
          </div>
        </div>
      </section>`;
  }

  function drawFlowArrows() {}

  function renderAnalyticsRow(data, monthKey, daysInMonth, todayStr, active24hDate) {
    const [yStr, mStr] = monthKey.split('-');
    const tab = (data.settings && data.settings.chartTab) || 'hours';
    const mode = (data.settings && data.settings.chartHoursMode) === 'subject' ? 'subject' : 'kind';
    const labels = (data.settings && data.settings.kindLabels) || { productive: 'Productive', wasted: 'Wasted', important_lost: 'Important, but time lost' };

    // Takeaways computed from data
    const activeDayObj = getDayObj(data, active24hDate);
    const dayBlocks = root.GrowthEngine.getActiveBlocks(activeDayObj);
    const dayStats24 = root.GrowthEngine.computeDay24hStats(activeDayObj);
    let bestHr = -1, bestMins = 0;
    for (let hr = 0; hr < 24; hr++) {
      let pm = 0;
      dayBlocks.forEach((b) => { if (b.kind === 'productive') pm += Math.max(0, Math.min(b.end, (hr + 1) * 60) - Math.max(b.start, hr * 60)); });
      if (pm > bestMins) { bestMins = pm; bestHr = hr; }
    }
    const fmtHr = (h) => `${h % 12 === 0 ? 12 : h % 12} ${h >= 12 ? 'PM' : 'AM'}`;
    const dayTakeaway = dayBlocks.length === 0
      ? 'Log a block to see today’s rhythm.'
      : bestHr >= 0
        ? `Best stretch: ${fmtHr(bestHr)}–${fmtHr((bestHr + 2) % 24)} · ${root.GrowthEngine.formatMinsDuration(dayStats24.productiveMins)} productive`
        : `${root.GrowthEngine.formatMinsDuration(dayStats24.loggedMins)} logged today`;

    let totalMonthProd = 0, totalMonthSleep = 0, totalMonthWasted = 0, totalMonthImp = 0, totalMonthDays = 0, goalMetDays = 0;
    const isDemo = Boolean(root.GrowthStore.isDemoMode && root.GrowthStore.isDemoMode());
    const goalH = (data.settings && Number(data.settings.dailyGoalHours)) || 6;
    const subjTags = new Set();
    for (let d = 1; d <= daysInMonth; d++) {
      const dStr = `${yStr}-${mStr}-${d < 10 ? '0' + d : d}`;
      if (!isDemo && dStr > todayStr) continue;
      const s = root.GrowthEngine.computeDay24hStats(getDayObj(data, dStr));
      if (s.blocks.length > 0) {
        totalMonthDays++;
        totalMonthProd += s.productiveMins;
        totalMonthSleep += s.sleepMins;
        totalMonthWasted += s.wastedMins;
        totalMonthImp += s.importantLostMins || 0;
        if ((s.productiveMins / 60) >= goalH) goalMetDays++;
        Object.keys(s.byTag).forEach((t) => subjTags.add(t));
      }
    }
    const avgProdStr = totalMonthDays > 0 ? root.GrowthEngine.formatMinsDuration(Math.round(totalMonthProd / totalMonthDays)) : '0m';
    const avgSleepStr = totalMonthDays > 0 ? root.GrowthEngine.formatMinsDuration(Math.round(totalMonthSleep / totalMonthDays)) : '0m';
    const totalProdHours = Math.round(totalMonthProd / 60);
    const goalMetPct = totalMonthDays > 0 ? Math.round((goalMetDays / totalMonthDays) * 100) : 0;
    const monthTakeaway = totalMonthDays === 0 ? 'Log blocks to see monthly trends.' : `Avg ${avgProdStr} productive/day across ${totalMonthDays} logged day(s)`;
    const monthVerdict = totalMonthDays === 0
      ? 'Log blocks across the month to see your summary.'
      : `${goalMetDays}/${totalMonthDays} days met your ${goalH}h goal (${goalMetPct}%) · ${root.GrowthEngine.formatMinsDuration(totalMonthWasted)} wasted total.`;

    let monthLegend = '';
    if (tab === 'hours') {
      if (mode === 'kind') {
        monthLegend = `
          <span class="gr-leg-item"><span class="gr-leg-dot" style="background:var(--home-pri);"></span>${esc(labels.productive)}</span>
          <span class="gr-leg-item"><span class="gr-leg-dot" style="background:var(--home-imp);"></span>${esc(labels.important_lost)}</span>
          <span class="gr-leg-item"><span class="gr-leg-dot" style="background:var(--cal-missed-ink);"></span>${esc(labels.wasted)}</span>
          <span class="gr-leg-item"><span class="gr-leg-line" style="border-top:2px dashed var(--home-pri);"></span>Goal ${goalH}h (★ met)</span>`;
      } else {
        monthLegend = Array.from(subjTags).map((tg, i) => `<span class="gr-leg-item"><span class="gr-leg-dot" style="background:var(--home-pri);opacity:${(0.35 + (i % 4) * 0.2).toFixed(2)};"></span>${esc(tg)}</span>`).join('') || '<span>No subject tags</span>';
      }
    } else if (tab === 'sleep_screen') {
      monthLegend = `
        <span class="gr-leg-item"><span class="gr-leg-line" style="background:var(--home-pri);"></span>Sleep</span>
        <span class="gr-leg-item"><span class="gr-leg-line" style="border-top:2px dashed var(--text-muted);"></span>Screen</span>
        <span class="gr-leg-item"><span class="gr-leg-dot" style="background:var(--home-tint);border:1px solid var(--home-pri);"></span>7–9h target band</span>`;
    } else {
      monthLegend = `
        <span class="gr-leg-item"><span class="gr-leg-line" style="background:var(--home-pri);"></span>Mood (1–10)</span>
        <span class="gr-leg-item"><span class="gr-leg-dot" style="background:var(--home-tint);border:1px solid var(--home-pri);"></span>Sleep hours</span>`;
    }

    const curMood = (data.days && data.days[active24hDate] && data.days[active24hDate].mood && data.days[active24hDate].mood.value) || 0;
    const moodPickerHtml = tab === 'mood' ? `
      <div class="gr-mood-faces">
        <span class="gr-sec-hint">${esc(formatReadableDay(active24hDate))}:</span>
        ${Array.from({ length: 10 }, (_, i) => `<button type="button" class="gr-mood-btn ${curMood === i + 1 ? 'is-active' : ''}" data-gr-action="set-mood" data-val="${i + 1}">${i + 1}</button>`).join('')}
      </div>` : '';

    // My Time Map (7x24 heatmap default, By day tab)
    const tmTab = (data.settings && data.settings.timeMapTab) === 'byday' ? 'byday' : 'heatmap';
    const tmKind = (data.settings && data.settings.timeMapKind) === 'wasted' ? 'wasted' : 'productive';
    let timeMapBody = '';
    let tmTakeaway = '';

    const monGrid = Array.from({ length: 7 }, () => new Array(24).fill(0));
    const monCnt = new Array(7).fill(0);
    for (let d = 1; d <= daysInMonth; d++) {
      const dStr = `${yStr}-${mStr}-${d < 10 ? '0' + d : d}`;
      if (!isDemo && dStr > todayStr) continue;
      const blocks = root.GrowthEngine.getActiveBlocks(getDayObj(data, dStr));
      if (blocks.length === 0) continue;
      const dowMon = (root.GrowthEngine.getDayOfWeek(dStr) + 6) % 7;
      monCnt[dowMon]++;
      blocks.forEach((b) => {
        if (b.kind !== tmKind) return;
        for (let hr = 0; hr < 24; hr++) {
          const ov = Math.min(b.end, (hr + 1) * 60) - Math.max(b.start, hr * 60);
          if (ov > 0) monGrid[dowMon][hr] += ov;
        }
      });
    }

    const wdNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    let bestDow = -1, bestHrSlot = -1, bestAvg = 0;
    for (let r = 0; r < 7; r++) {
      for (let h = 0; h < 24; h++) {
        const avg = monCnt[r] > 0 ? monGrid[r][h] / monCnt[r] : 0;
        if (avg > bestAvg) { bestAvg = avg; bestDow = r; bestHrSlot = h; }
      }
    }
    if (bestDow >= 0 && bestAvg > 0) {
      const part = bestHrSlot < 12 ? 'mornings' : (bestHrSlot < 17 ? 'afternoons' : 'evenings');
      tmTakeaway = tmKind === 'productive'
        ? `You focus best on ${wdNames[bestDow]} ${part} (around ${fmtHr(bestHrSlot)}).`
        : `Time slips most on ${wdNames[bestDow]} around ${fmtHr(bestHrSlot)}.`;
    } else {
      tmTakeaway = 'Log blocks to see your weekly pattern.';
    }

    if (tmTab === 'heatmap') {
      const col = tmKind === 'productive' ? 'var(--home-pri)' : 'var(--cal-missed-ink)';
      const hdr = '<span></span>' + Array.from({ length: 24 }, (_, h) => `<span style="font-size:9px;color:var(--text-muted);text-align:center;">${h % 6 === 0 ? (h === 0 ? '12a' : (h === 12 ? '12p' : (h < 12 ? `${h}a` : `${h - 12}p`))) : ''}</span>`).join('');
      const rows = wdNames.map((nm, r) => {
        const cells = Array.from({ length: 24 }, (_, h) => {
          const avg = monCnt[r] > 0 ? monGrid[r][h] / monCnt[r] : 0;
          const pct = Math.min(1, avg / 60);
          const bg = pct > 0 ? `color-mix(in srgb, ${col} ${Math.round(15 + pct * 75)}%, transparent)` : 'transparent';
          return `<span class="gr-hm-cell" style="background:${bg};" title="${nm} ${h}:00 · avg ${Math.round(avg)}m"></span>`;
        }).join('');
        return `<span class="gr-hm-lbl">${nm}</span>${cells}`;
      }).join('');
      timeMapBody = `
        <div class="gr-heatmap-grid">${hdr}${rows}</div>
        <div class="gr-hm-key">
          <span>less</span>
          ${[0.15, 0.4, 0.65, 0.9].map((p) => `<span class="gr-hm-key-sq" style="background:color-mix(in srgb, ${col} ${Math.round(p * 100)}%, transparent);"></span>`).join('')}
          <span>more</span>
        </div>`;
    } else {
      const ribbonRows = [];
      for (let d = 1; d <= daysInMonth; d++) {
        const dStr = `${yStr}-${mStr}-${d < 10 ? '0' + d : d}`;
        if (!isDemo && dStr > todayStr) continue;
        const blocks = root.GrowthEngine.getActiveBlocks(getDayObj(data, dStr));
        const segs = blocks.map((b) => {
          const l = (b.start / 1440) * 100;
          const w = ((b.end - b.start) / 1440) * 100;
          const bg = b.kind === 'productive' ? 'var(--home-pri)' : (b.kind === 'wasted' ? 'var(--cal-missed-ink)' : (b.kind === 'important_lost' ? 'var(--home-imp)' : 'var(--text-muted)'));
          return `<span style="position:absolute;top:0;bottom:0;left:${l.toFixed(1)}%;width:${w.toFixed(1)}%;background:${bg};opacity:${b.kind === 'sleep' ? 0.22 : 0.78};"></span>`;
        }).join('');
        ribbonRows.push(`<div class="gr-ribbon-row" data-gr-action="jump-24h" data-date="${dStr}"><span class="gr-ribbon-lbl">${(d === 1 || d % 5 === 0) ? d : ''}</span><div class="gr-ribbon-track" title="${dStr}">${segs}</div></div>`);
      }
      timeMapBody = `<div class="gr-ribbon-hdr"><span>12a</span><span>6a</span><span>12p</span><span>6p</span><span></span></div><div class="gr-ribbon-rows">${ribbonRows.join('') || '<span class="gr-sec-hint">No days yet.</span>'}</div>`;
    }

    const prepStart24 = (_storeRef && _storeRef.state && _storeRef.state.prep_start_date) || '2026-11-01';
    const themeMode24 = (_storeRef && _storeRef.theme) || 'dark';
    const dayTheme24 = root.GrowthEngine.getDayTheme(active24hDate, prepStart24, themeMode24);
    const dayImp24 = getAltAccent(active24hDate, prepStart24, themeMode24);
    const durFmt = root.GrowthEngine.formatMinsDuration;
    const awakeLogged = dayStats24.productiveMins + dayStats24.wastedMins + dayStats24.importantLostMins;
    const focusRatio = awakeLogged > 0 ? Math.round((dayStats24.productiveMins / awakeLogged) * 100) : 0;
    const totalLogged = 1440 - dayStats24.unloggedMins;
    let dayVerdict = 'Log blocks on the 24h graph to see your day summary.';
    if (totalLogged > 0) {
      if (dayStats24.wastedMins === 0 && dayStats24.productiveMins >= 360) {
        dayVerdict = `Strong focus day — ${durFmt(dayStats24.productiveMins)} productive with zero wasted time.`;
      } else if (dayStats24.productiveMins >= dayStats24.wastedMins * 3) {
        dayVerdict = `Solid rhythm — ${focusRatio}% of your awake logged time stayed productive.`;
      } else if (dayStats24.wastedMins > dayStats24.productiveMins) {
        dayVerdict = `Heavy drift day (${durFmt(dayStats24.wastedMins)} wasted) — protect tomorrow’s morning.`;
      } else {
        dayVerdict = `Balanced day — ${durFmt(dayStats24.productiveMins)} focused and ${durFmt(dayStats24.sleepMins)} sleep.`;
      }
    }

    return `
      <div class="gr-analytics-row">
        <section class="gr-card" style="--day-pri:${dayTheme24.pri};--day-tint:${dayTheme24.tint};--day-imp:${dayImp24};" aria-label="Day Rhythm">
          <div class="gr-sec-head">
            <div class="gr-sec-left">
              <h2 class="gr-sec-title">Day Rhythm</h2>
              <span class="gr-sec-hint">${esc(formatReadableDay(active24hDate))}</span>
            </div>
            <div class="gr-controls">
              <button type="button" class="gr-btn" data-gr-action="24h-prev" aria-label="Previous day">&lt;</button>
              <button type="button" class="gr-btn" data-gr-action="24h-today">Today</button>
              <button type="button" class="gr-btn" data-gr-action="24h-next" aria-label="Next day">&gt;</button>
            </div>
          </div>
          <div class="gr-chart-takeaway">${esc(dayTakeaway)}</div>
          <div class="gr-chart-host" id="gr-day-rhythm-host"></div>
          <div class="gr-card-bottom">
            <div class="gr-day-summary" aria-label="Final summary for the day">
              <div class="gr-ds-grid">
                <div class="gr-ds-stat">
                  <span class="gr-ds-val tabular" style="color:var(--day-pri, var(--home-pri));">${awakeLogged > 0 ? `${focusRatio}%` : '—'}</span>
                  <span class="gr-ds-lbl">Focus score</span>
                </div>
                <div class="gr-ds-stat">
                  <span class="gr-ds-val tabular">${durFmt(dayStats24.sleepMins)}</span>
                  <span class="gr-ds-lbl">Sleep</span>
                </div>
                <div class="gr-ds-stat">
                  <span class="gr-ds-val tabular">${durFmt(totalLogged)}</span>
                  <span class="gr-ds-lbl">Logged / 24h</span>
                </div>
              </div>
              <div class="gr-dr-split-bar" aria-hidden="true">
                ${dayStats24.productiveMins > 0 ? `<i class="is-prod" style="width:${((dayStats24.productiveMins / 1440) * 100).toFixed(2)}%;"></i>` : ''}
                ${dayStats24.importantLostMins > 0 ? `<i class="is-imp" style="width:${((dayStats24.importantLostMins / 1440) * 100).toFixed(2)}%;"></i>` : ''}
                ${dayStats24.wastedMins > 0 ? `<i class="is-waste" style="width:${((dayStats24.wastedMins / 1440) * 100).toFixed(2)}%;"></i>` : ''}
                ${dayStats24.sleepMins > 0 ? `<i class="is-sleep" style="width:${((dayStats24.sleepMins / 1440) * 100).toFixed(2)}%;"></i>` : ''}
              </div>
              <div class="gr-dr-breakdown" aria-label="Time breakdown">
                <div class="gr-dr-bk-item is-prod">
                  <span class="gr-dr-bk-val tabular">${durFmt(dayStats24.productiveMins)}</span>
                  <span class="gr-dr-bk-lbl">Productive</span>
                </div>
                <div class="gr-dr-bk-item is-waste">
                  <span class="gr-dr-bk-val tabular">${durFmt(dayStats24.wastedMins)}</span>
                  <span class="gr-dr-bk-lbl">Wasted</span>
                </div>
                <div class="gr-dr-bk-item is-imp">
                  <span class="gr-dr-bk-val tabular">${durFmt(dayStats24.importantLostMins)}</span>
                  <span class="gr-dr-bk-lbl">Imp. lost</span>
                </div>
                <div class="gr-dr-bk-item is-sleep">
                  <span class="gr-dr-bk-val tabular">${durFmt(dayStats24.sleepMins)}</span>
                  <span class="gr-dr-bk-lbl">Sleep</span>
                </div>
              </div>
              <p class="gr-ds-verdict">${esc(dayVerdict)}</p>
            </div>
          </div>
        </section>

        <section class="gr-card" aria-label="Month Charts">
          <div class="gr-sec-head">
            <div class="gr-sec-left"><h2 class="gr-sec-title">Month Charts</h2></div>
            <div class="gr-controls">
              <div class="gr-seg-toggle">
                <button type="button" class="gr-seg-btn ${tab === 'hours' ? 'is-active' : ''}" data-gr-action="set-chart-tab" data-tab="hours">Hours</button>
                <button type="button" class="gr-seg-btn ${tab === 'sleep_screen' ? 'is-active' : ''}" data-gr-action="set-chart-tab" data-tab="sleep_screen">Sleep vs Screen</button>
                <button type="button" class="gr-seg-btn ${tab === 'mood' ? 'is-active' : ''}" data-gr-action="set-chart-tab" data-tab="mood">Mood</button>
              </div>
              ${tab === 'hours' ? `<button type="button" class="gr-btn" data-gr-action="set-chart-mode" data-mode="${mode === 'kind' ? 'subject' : 'kind'}">${mode === 'kind' ? 'By subject' : 'By kind'}</button><button type="button" class="gr-btn" data-gr-action="edit-daily-goal">Goal: ${goalH}h</button>` : ''}
            </div>
          </div>
          <div class="gr-chart-takeaway">${esc(monthTakeaway)}</div>
          <div class="gr-mon-mid">
            ${moodPickerHtml}
            <div class="gr-chart-host" id="gr-month-chart-host"></div>
          </div>
          <div class="gr-card-bottom">
            <div class="gr-day-summary" aria-label="Month summary">
              <div class="gr-ds-grid">
                <div class="gr-ds-stat">
                  <span class="gr-ds-val tabular" style="color:var(--home-pri);">${goalMetDays}/${totalMonthDays}</span>
                  <span class="gr-ds-lbl">Goal met</span>
                </div>
                <div class="gr-ds-stat">
                  <span class="gr-ds-val tabular">${avgSleepStr}</span>
                  <span class="gr-ds-lbl">Avg sleep</span>
                </div>
                <div class="gr-ds-stat">
                  <span class="gr-ds-val tabular">${totalProdHours}h</span>
                  <span class="gr-ds-lbl">Total prod</span>
                </div>
              </div>
              ${(() => {
                const segs = [
                  { cls: 'is-prod', label: 'Productive', mins: totalMonthProd, stroke: 'var(--home-pri)' },
                  { cls: 'is-waste', label: 'Wasted', mins: totalMonthWasted, stroke: 'var(--cal-missed-ink)' },
                  { cls: 'is-imp', label: 'Imp. lost', mins: totalMonthImp, stroke: 'var(--home-imp)' },
                  { cls: 'is-sleep', label: 'Sleep', mins: totalMonthSleep, stroke: 'var(--text-muted)' }
                ];
                const mTot = segs.reduce((a, b) => a + b.mins, 0);
                const prodShare = mTot > 0 ? Math.round((totalMonthProd / mTot) * 100) : 0;
                const R = 16, C = 2 * Math.PI * R;
                let off = 0;
                const arcs = mTot > 0 ? segs.filter((s) => s.mins > 0).map((s) => {
                  const len = (s.mins / mTot) * C;
                  const out = `<circle cx="20" cy="20" r="${R}" fill="none" stroke="${s.stroke}" stroke-width="5" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 20 20)"/>`;
                  off += len;
                  return out;
                }).join('') : '';
                const rows = segs.map((s) => {
                  const pct = mTot > 0 ? Math.round((s.mins / mTot) * 100) : 0;
                  return `<div class="gr-md-row ${s.cls}">
                    <div class="gr-md-top">
                      <span class="gr-md-val tabular">${durFmt(s.mins)}</span>
                      <span class="gr-md-pct tabular">${pct}%</span>
                    </div>
                    <span class="gr-md-name">${s.label}</span>
                    <span class="gr-md-bar" aria-hidden="true"><i style="width:${pct}%;"></i></span>
                  </div>`;
                }).join('');
                return `<div class="gr-mon-donut-strip" aria-label="Monthly time share">
                  <div class="gr-md-ring">
                    <svg viewBox="0 0 40 40" width="48" height="48" aria-hidden="true">
                      <circle cx="20" cy="20" r="${R}" fill="none" stroke="color-mix(in srgb, var(--border) 60%, transparent)" stroke-width="5"/>
                      ${arcs}
                    </svg>
                    <span class="gr-md-center tabular">${prodShare}%</span>
                  </div>
                  <div class="gr-md-list">${rows}</div>
                </div>`;
              })()}
              <p class="gr-ds-verdict">${esc(monthVerdict)}</p>
            </div>
          </div>
        </section>

        <section class="gr-card" aria-label="My Time Map">
          <div class="gr-sec-head">
            <div class="gr-sec-left"><h2 class="gr-sec-title">My Time Map</h2></div>
            <div class="gr-controls">
              <div class="gr-seg-toggle">
                <button type="button" class="gr-seg-btn ${tmTab === 'heatmap' ? 'is-active' : ''}" data-gr-action="set-tm-tab" data-tab="heatmap">Heatmap</button>
                <button type="button" class="gr-seg-btn ${tmTab === 'byday' ? 'is-active' : ''}" data-gr-action="set-tm-tab" data-tab="byday">By day</button>
              </div>
              ${tmTab === 'heatmap' ? `<button type="button" class="gr-btn" data-gr-action="set-tm-kind" data-kind="${tmKind === 'productive' ? 'wasted' : 'productive'}">${tmKind === 'productive' ? 'Productive' : 'Wasted'}</button>` : ''}
            </div>
          </div>
          <div class="gr-chart-takeaway">${esc(tmTakeaway)}</div>
          <div class="gr-tm-mid">${timeMapBody}</div>
          <div class="gr-card-bottom">
          ${tmTab === 'heatmap' ? `<div class="gr-timemap-doodle" aria-hidden="true">
            <svg class="gr-timemap-doodle-svg" viewBox="0 0 420 84" preserveAspectRatio="xMidYMid meet" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <!-- Axes & subtle dashed gridlines -->
              <path d="M56 8 V70 H364" opacity="0.45"/>
              <line x1="56" y1="54" x2="364" y2="54" stroke-dasharray="3 4" opacity="0.22"/>
              <line x1="56" y1="38" x2="364" y2="38" stroke-dasharray="3 4" opacity="0.22"/>
              <line x1="56" y1="22" x2="364" y2="22" stroke-dasharray="3 4" opacity="0.22"/>
              <!-- Left surrounding mini donut gauge -->
              <g transform="translate(24, 42)">
                <circle cx="0" cy="0" r="14" opacity="0.25"/>
                <circle cx="0" cy="0" r="14" stroke-dasharray="58 88" stroke-width="2.4" stroke-linecap="round" transform="rotate(-90)"/>
                <circle cx="0" cy="0" r="5.5" fill="var(--home-tint)"/>
                <circle class="gr-doodle-dot" cx="0" cy="-21" r="1.8" fill="currentColor" stroke="none"/>
                <circle class="gr-doodle-dot" cx="0" cy="21" r="1.8" fill="currentColor" stroke="none" style="animation-delay:0.6s"/>
              </g>
              <!-- Rising bar chart spanning full center width -->
              <rect class="gr-doodle-bar" x="72"  y="48" width="28" height="22" rx="4" fill="var(--home-tint)" style="animation-delay:0s"/>
              <rect class="gr-doodle-bar" x="114" y="39" width="28" height="31" rx="4" fill="var(--home-tint)" style="animation-delay:0.12s"/>
              <rect class="gr-doodle-bar" x="156" y="44" width="28" height="26" rx="4" fill="var(--home-tint)" style="animation-delay:0.24s"/>
              <rect class="gr-doodle-bar" x="198" y="30" width="28" height="40" rx="4" fill="var(--home-tint)" style="animation-delay:0.36s"/>
              <rect class="gr-doodle-bar" x="240" y="35" width="28" height="35" rx="4" fill="var(--home-tint)" style="animation-delay:0.48s"/>
              <rect class="gr-doodle-bar" x="282" y="23" width="28" height="47" rx="4" fill="var(--home-tint)" style="animation-delay:0.6s"/>
              <rect class="gr-doodle-bar" x="324" y="15" width="28" height="55" rx="4" fill="var(--home-tint)" style="animation-delay:0.72s"/>
              <!-- Trend line with arrow tip -->
              <path class="gr-doodle-trend" pathLength="1" d="M86 42 L128 33 L170 38 L212 24 L254 29 L296 17 L338 9" stroke-width="1.85"/>
              <path class="gr-doodle-dot" d="M332 7 L339 8 L336 15" stroke-width="1.6"/>
              <g class="gr-doodle-dot">
                <circle cx="86"  cy="42" r="2.6" fill="var(--bg)"/>
                <circle cx="128" cy="33" r="2.6" fill="var(--bg)"/>
                <circle cx="170" cy="38" r="2.6" fill="var(--bg)"/>
                <circle cx="212" cy="24" r="2.6" fill="var(--bg)"/>
                <circle cx="254" cy="29" r="2.6" fill="var(--bg)"/>
                <circle cx="296" cy="17" r="2.6" fill="var(--bg)"/>
                <circle cx="338" cy="9"  r="2.6" fill="var(--bg)"/>
              </g>
              <!-- Right surrounding focus clock & floating accents -->
              <g transform="translate(396, 42)">
                <circle cx="0" cy="0" r="14" fill="var(--home-tint)"/>
                <path d="M0 -7.5 V0 L5 3" stroke-width="1.6"/>
                <circle cx="0" cy="-21" r="1.8" fill="currentColor" stroke="none" opacity="0.6"/>
                <circle cx="0" cy="21" r="1.8" fill="currentColor" stroke="none" opacity="0.6"/>
              </g>
              <!-- Subtle bottom axis tick marks -->
              <path d="M86 70 v4 M128 70 v4 M170 70 v4 M212 70 v4 M254 70 v4 M296 70 v4 M338 70 v4" opacity="0.45"/>
            </svg>
          </div>
          <div class="gr-dr-breakdown" aria-label="Time map summary">
            <div class="gr-dr-bk-item is-prod">
              <span class="gr-dr-bk-val tabular">${totalMonthDays}</span>
              <span class="gr-dr-bk-lbl">Days logged</span>
            </div>
            <div class="gr-dr-bk-item is-imp">
              <span class="gr-dr-bk-val tabular">${bestHrSlot >= 0 ? fmtHr(bestHrSlot) : '—'}</span>
              <span class="gr-dr-bk-lbl">Peak hour</span>
            </div>
            <div class="gr-dr-bk-item is-prod">
              <span class="gr-dr-bk-val tabular">${bestDow >= 0 ? wdNames[bestDow] : '—'}</span>
              <span class="gr-dr-bk-lbl">Best day</span>
            </div>
            <div class="gr-dr-bk-item is-sleep">
              <span class="gr-dr-bk-val">${tmKind === 'productive' ? 'Focus' : 'Waste'}</span>
              <span class="gr-dr-bk-lbl">View</span>
            </div>
          </div>
          <p class="gr-ds-verdict">${esc(bestDow >= 0 && bestHrSlot >= 0 ? `Peak ${tmKind === 'productive' ? 'focus' : 'drift'} on ${wdNames[bestDow]} around ${fmtHr(bestHrSlot)}.` : 'Log blocks across days to reveal your peak window.')}</p>` : (() => {
            const peakWastedMsg = root.GrowthEngine.findPeakWastedWindow
              ? root.GrowthEngine.findPeakWastedWindow(data.days, monthKey)
              : '';
            const peakHrLbl = bestHrSlot >= 0 ? fmtHr(bestHrSlot) : '—';
            const verdict = peakWastedMsg || 'Click any day strip above to open or edit its 24h timeline.';
            return `<div class="gr-day-summary" aria-label="By day summary">
              <div class="gr-ds-grid">
                <div class="gr-ds-stat">
                  <span class="gr-ds-val tabular" style="color:var(--home-pri);">${totalMonthDays}</span>
                  <span class="gr-ds-lbl">Days logged</span>
                </div>
                <div class="gr-ds-stat">
                  <span class="gr-ds-val tabular">${peakHrLbl}</span>
                  <span class="gr-ds-lbl">Peak hour</span>
                </div>
                <div class="gr-ds-stat">
                  <span class="gr-ds-val tabular">${bestDow >= 0 ? wdNames[bestDow] : '—'}</span>
                  <span class="gr-ds-lbl">Best day</span>
                </div>
              </div>
              <p class="gr-ds-verdict">${esc(verdict)}</p>
            </div>`;
          })()}
          </div>
        </section>
      </div>`;
  }

  function renderMilestones(data, todayStr, lectureDatesMap, aptLogsMap) {
    const list = root.GrowthEngine.MILESTONES || [];
    const habits = (data.habits || [])
      .filter((h) => !h.deletedAt && !h.archivedFrom && !(Array.isArray(h.removedMonths) && h.removedMonths.includes(_monthKey)))
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    const headerCols = list.map((m) => `<th class="gr-ms-th" title="${esc(m.label)} (${m.days}d)">${esc(m.label)}<span class="gr-ms-th-sub">${m.days}d</span></th>`).join('');

    const rowsHtml = habits.map((h) => {
      const curStreak = root.GrowthEngine.computeHabitStreak(h, data, todayStr, lectureDatesMap, aptLogsMap);
      const bestStreak = root.GrowthEngine.computeHabitBestStreak
        ? root.GrowthEngine.computeHabitBestStreak(h, data, todayStr, lectureDatesMap, aptLogsMap)
        : curStreak;
      const best = Math.max(bestStreak, curStreak);
      const unlocked = list.filter((m) => best >= m.days).length;
      const nextMs = list.find((m) => best < m.days);

      const cellsHtml = list.map((m) => {
        const done = best >= m.days;
        const isNext = nextMs && nextMs.id === m.id;
        const cur = Math.min(m.days, best);
        const pct = Math.round((cur / Math.max(1, m.days)) * 100);
        return `
          <td class="gr-ms-td">
            <div class="gr-ms-cell ${done ? 'is-done' : (isNext ? 'is-next' : 'is-empty')}" title="${esc(h.title)} · ${esc(m.label)}: ${cur}/${m.days}d (${pct}%)">
              ${isNext ? `<span class="gr-ms-cell-fill" style="width:${pct}%"></span>` : ''}
              <span class="gr-ms-cell-lbl tabular">${done ? '✓' : (isNext ? `${cur}/${m.days}` : '')}</span>
            </div>
          </td>`;
      }).join('');

      return `
        <tr>
          <td class="gr-ms-name-td">
            <div class="gr-ms-name-cell" title="${esc(h.title)}">
              ${svgIcon(h.icon, 15)}
              <span class="gr-ms-habit-lbl">${esc(h.title)}</span>
            </div>
          </td>
          ${cellsHtml}
          <td class="gr-ms-stat-td tabular">${unlocked}/${list.length} · ${best}d</td>
        </tr>`;
    }).join('');

    return `
      <section class="gr-card" aria-label="Habit Milestones">
        <div class="gr-sec-head">
          <div class="gr-sec-left">
            <h2 class="gr-sec-title">Milestones</h2>
            <span class="gr-sec-hint">Small habits → Big changes · ½ Week to 3 Months</span>
          </div>
        </div>
        <div class="gr-ms-table-scroll">
          <table class="gr-ms-table">
            <thead>
              <tr>
                <th class="gr-ms-th-name">Habit</th>
                ${headerCols}
                <th class="gr-ms-stat-td">Best</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml || `<tr><td colspan="${list.length + 2}" style="padding:12px;color:var(--text-muted);font-size:13px;">Add a habit to track milestones.</td></tr>`}
            </tbody>
          </table>
        </div>
        <div class="gr-ms-crab-stage" style="--crab-h:${habits.length <= 1 ? 156 : (habits.length === 2 ? 140 : (habits.length === 3 ? 118 : (habits.length === 4 ? 96 : (habits.length === 5 ? 80 : 64))))}px;" aria-hidden="true">
          <svg class="gr-ms-crab-svg" viewBox="0 0 540 76" preserveAspectRatio="xMidYMax meet" fill="none" stroke="var(--home-pri, #5eead4)" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
            <line x1="16" y1="64" x2="524" y2="64" stroke-dasharray="4 6" opacity="0.35"/>
            <g class="gr-ms-crab-walker">
              <g transform="translate(-40, 0)">
                <g class="prep-crab-body">
                  <g class="prep-crab-legs-l">
                    <path d="M103 48 L91 52 L87 60"/>
                    <path d="M106 51 L95 57 L93 63"/>
                    <path d="M111 53 L103 59 L102 64"/>
                  </g>
                  <g class="prep-crab-legs-r">
                    <path d="M137 48 L149 52 L153 60"/>
                    <path d="M134 51 L145 57 L147 63"/>
                    <path d="M129 53 L137 59 L138 64"/>
                  </g>
                  <g class="prep-crab-claw-l">
                    <path d="M101 42 L91 34 L88 26"/>
                    <path class="prep-claw-pinch-l" d="M88 26 C81 24, 80 15, 86 14 L88 20 L92 14 C97 16, 95 24, 88 26 Z" fill="var(--home-tint, rgba(94,234,212,0.14))"/>
                  </g>
                  <g class="prep-crab-claw-r">
                    <path d="M139 42 L149 34 L152 26"/>
                    <path class="prep-claw-pinch-r" d="M152 26 C145 24, 143 16, 148 14 L152 20 L154 14 C160 15, 159 24, 152 26 Z" fill="var(--home-tint, rgba(94,234,212,0.14))"/>
                  </g>
                  <line x1="112" y1="36" x2="110" y2="28"/>
                  <line x1="128" y1="36" x2="130" y2="28"/>
                  <circle cx="110" cy="25" r="3" fill="var(--surface, #0f172a)"/>
                  <circle cx="130" cy="25" r="3" fill="var(--surface, #0f172a)"/>
                  <circle class="prep-crab-eye" cx="110" cy="25" r="1.2" fill="var(--home-pri, #5eead4)" stroke="none"/>
                  <circle class="prep-crab-eye" cx="130" cy="25" r="1.2" fill="var(--home-pri, #5eead4)" stroke="none"/>
                  <path d="M99 47 C97 34, 143 34, 141 47 C140 56, 100 56, 99 47 Z" fill="var(--home-tint, rgba(94,234,212,0.16))"/>
                  <path d="M111 40 Q120 38 129 40" stroke-width="1.2" opacity="0.55"/>
                  <path d="M115 47 Q120 51 125 47" stroke-width="1.45"/>
                </g>
                <path class="prep-crab-note n1" d="M68 29 V19 L74 17 V26 M68 29 A2.2 2.2 0 1 1 64 29 A2.2 2.2 0 1 1 68 29"/>
                <path class="prep-subj-star" d="M174 20 L175.6 23.2 L179 24.8 L175.6 26.4 L174 29.6 L172.4 26.4 L169 24.8 L172.4 23.2 Z" fill="var(--home-pri, #5eead4)" stroke="none"/>
              </g>
            </g>
          </svg>
        </div>
      </section>`;
  }

  function renderGoalPlantSvg(pct) {
    let stage = '';
    if (pct <= 0) {
      stage = `
        <path d="M10 38 Q22 33 34 38" opacity="0.45"/>
        <path d="M22 35 C19 35 18 30 22 27 C26 30 25 35 22 35 Z" fill="var(--home-tint)"/>`;
    } else if (pct <= 33) {
      stage = `
        <path d="M10 38 Q22 33 34 38" opacity="0.45"/>
        <path d="M22 35 V24"/>
        <path d="M22 27 Q14 21 12 26 Q16 30 22 28 Z" fill="var(--home-tint)"/>
        <path d="M22 25 Q30 19 32 24 Q28 28 22 26 Z" fill="var(--home-tint)"/>`;
    } else if (pct <= 66) {
      stage = `
        <path d="M10 38 Q22 33 34 38" opacity="0.45"/>
        <path d="M22 35 V17"/>
        <path d="M22 29 Q14 24 12 28 Q16 32 22 30 Z" fill="var(--home-tint)"/>
        <path d="M22 24 Q30 19 32 23 Q28 27 22 25 Z" fill="var(--home-tint)"/>
        <path d="M22 18 Q16 11 19 8 Q24 12 22 18 Z" fill="var(--home-tint)"/>
        <path d="M22 18 Q28 11 25 8 Q20 12 22 18 Z" fill="var(--home-tint)"/>`;
    } else if (pct < 100) {
      stage = `
        <path d="M10 38 Q22 33 34 38" opacity="0.45"/>
        <path d="M22 35 V19 M22 26 L16 21 M22 23 L28 19"/>
        <circle cx="22" cy="14" r="7.5" fill="var(--home-tint)"/>
        <circle cx="15" cy="19" r="5" fill="var(--home-tint)"/>
        <circle cx="29" cy="18" r="5" fill="var(--home-tint)"/>`;
    } else {
      stage = `
        <path d="M10 38 Q22 33 34 38" opacity="0.45"/>
        <path d="M22 35 V18 M22 25 L15 20 M22 22 L29 18"/>
        <circle cx="22" cy="13" r="8" fill="var(--home-tint)"/>
        <circle cx="14" cy="18" r="5.5" fill="var(--home-tint)"/>
        <circle cx="30" cy="17" r="5.5" fill="var(--home-tint)"/>
        <path class="gr-goal-leaf l1" d="M8 10 Q11 8 12 12 Q9 13 8 10 Z" fill="var(--home-pri)" stroke="none"/>
        <path class="gr-goal-leaf l2" d="M35 8 Q38 6 39 10 Q36 11 35 8 Z" fill="var(--home-pri)" stroke="none"/>`;
    }
    return `<svg class="gr-goal-plant" viewBox="0 0 44 42" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${stage}</svg>`;
  }

  function renderGoalIllustration(g, p, data, monthKey, todayStr, lectureDatesMap, aptLogsMap) {
    if (g.type === 'habit') {
      const [yStr, mStr] = monthKey.split('-');
      const year = Number(yStr), mIdx = Number(mStr) - 1;
      const daysInMonth = new Date(year, mIdx + 1, 0).getDate();
      const habit = (data.habits || []).find((h) => h.id === g.habitId);
      const streak = habit ? root.GrowthEngine.computeHabitStreak(habit, data, todayStr, lectureDatesMap, aptLogsMap) : 0;
      const isDemo = Boolean(root.GrowthStore && root.GrowthStore.isDemoMode && root.GrowthStore.isDemoMode());
      const dots = Array.from({ length: daysInMonth }, (_, i) => {
        const d = i + 1;
        const dStr = `${yStr}-${mStr}-${d < 10 ? '0' + d : d}`;
        const isToday = dStr === todayStr;
        const isFuture = !isDemo && dStr > todayStr;
        const e = habit ? root.GrowthEngine.getEffectiveHabitLog(habit, dStr, data.logs, lectureDatesMap, aptLogsMap) : { status: 'none' };
        const isDone = e.status === 'done' || e.status === 'tiny';
        const col = i % 11;
        const row = Math.floor(i / 11);
        const cx = 10 + col * 14.5;
        const cy = 14 + row * 16;
        const fill = isDone ? 'var(--home-pri)' : 'none';
        const stroke = isToday ? 'var(--home-pri)' : (isDone ? 'var(--home-pri)' : 'var(--home-line)');
        const sw = isToday ? '2' : '1.25';
        const op = isFuture && !isDone ? '0.35' : '1';
        return `<circle cx="${cx.toFixed(1)}" cy="${cy}" r="4.5" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" opacity="${op}"/>${isToday ? `<circle cx="${cx.toFixed(1)}" cy="${cy}" r="6.8" fill="none" stroke="var(--home-pri)" stroke-width="1" opacity="0.65"/>` : ''}`;
      }).join('');
      return `
        <div class="gr-goal-illus-inner">
          <svg class="gr-goal-scene" viewBox="0 0 170 68" fill="none" aria-hidden="true">${dots}</svg>
          <span class="gr-goal-streak-pill tabular">
            <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 1.5C10 4 12 5.8 12 8.8a4 4 0 1 1-8 0c0-1.4.6-2.7 1.6-3.7 0 1.2.7 1.9 1.5 1.9 0-1.8.4-3.7 1.4-5.5z"/></svg>
            ${streak}d streak
          </span>
        </div>`;
    }

    if (g.type === 'yesno') {
      const done = Boolean(p.done);
      return `
        <div class="gr-goal-illus-inner">
          <svg class="gr-goal-scene" viewBox="0 0 170 68" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <!-- Stacked note cards -->
            <rect x="26" y="10" width="84" height="46" rx="7" fill="var(--surface)" stroke="var(--home-line)" opacity="0.6" transform="rotate(-3 68 33)"/>
            <rect x="34" y="12" width="88" height="46" rx="7" fill="${done ? 'var(--home-tint)' : 'var(--surface-soft)'}" stroke="${done ? 'var(--home-pri)' : 'var(--home-line)'}"/>
            <!-- Lines and check boxes -->
            <rect x="44" y="21" width="9" height="9" rx="2.5" stroke="var(--home-pri)" fill="${done ? 'var(--home-pri)' : 'none'}"/>
            ${done ? '<path d="M46 25.5 L48 27.5 L51.5 23.5" stroke="var(--home-on)" stroke-width="1.6"/>' : ''}
            <line x1="59" y1="25.5" x2="108" y2="25.5" stroke="var(--text-muted)" opacity="0.55"/>
            <rect x="44" y="36" width="9" height="9" rx="2.5" stroke="var(--home-pri)" fill="${done ? 'var(--home-pri)' : 'none'}"/>
            ${done ? '<path d="M46 40.5 L48 42.5 L51.5 38.5" stroke="var(--home-on)" stroke-width="1.6"/>' : ''}
            <line x1="59" y1="40.5" x2="96" y2="40.5" stroke="var(--text-muted)" opacity="0.55"/>
            ${done ? `
              <g transform="translate(132, 34) rotate(-10)">
                <circle cx="0" cy="0" r="15" fill="var(--home-tint)" stroke="var(--home-pri)" stroke-width="1.6"/>
                <circle cx="0" cy="0" r="11.5" stroke="var(--home-pri)" stroke-dasharray="2 2" stroke-width="1"/>
                <path d="M-4.5 0.5 L-1.5 3.5 L5 -3.5" stroke="var(--home-pri)" stroke-width="2"/>
              </g>` : ''}
          </svg>
        </div>`;
    }

    // Target ('number') goal: mountain + winding trail + moving climber + summit flag
    const t = Math.max(0, Math.min(1, p.pct / 100));
    const pts = [
      { x: 18, y: 58 },
      { x: 52, y: 50 },
      { x: 76, y: 40 },
      { x: 102, y: 28 },
      { x: 126, y: 18 }
    ];
    const seg = Math.min(pts.length - 2, Math.floor(t * (pts.length - 1)));
    const localT = (t * (pts.length - 1)) - seg;
    const cx = pts[seg].x + (pts[seg + 1].x - pts[seg].x) * localT;
    const cy = pts[seg].y + (pts[seg + 1].y - pts[seg].y) * localT;

    return `
      <div class="gr-goal-illus-inner">
        <svg class="gr-goal-scene" viewBox="0 0 170 68" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <!-- Back hill & main mountain -->
          <path d="M6 62 L52 30 L92 62 Z" fill="var(--home-tint)" stroke="var(--home-line)" opacity="0.5"/>
          <path d="M58 62 L126 16 L166 62 Z" fill="var(--home-tint)" stroke="var(--home-pri)"/>
          <!-- Winding trail up to summit -->
          <path d="M18 58 Q56 52 76 40 T126 18" stroke="var(--home-line)" stroke-dasharray="3 3"/>
          <!-- Summit flag -->
          <path d="M126 16 V4" stroke="var(--home-pri)" stroke-width="1.6"/>
          <path d="M126 4 L140 8 L126 12 Z" fill="${p.done ? 'var(--home-pri)' : 'var(--home-tint)'}" stroke="var(--home-pri)"/>
          <!-- Moving climber marker -->
          <g class="gr-goal-climber" style="transform:translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px)">
            <circle cx="0" cy="0" r="5" fill="var(--home-pri)" stroke="var(--surface)" stroke-width="1.5"/>
            <circle cx="0" cy="0" r="8.5" fill="none" stroke="var(--home-pri)" opacity="0.35"/>
          </g>
        </svg>
      </div>`;
  }

  function renderMonthlyGoals(data, monthKey, todayStr, lectureDatesMap, aptLogsMap) {
    const slots = Array.isArray(data.monthly[monthKey]) ? data.monthly[monthKey] : [null, null, null];
    const [yStr, mStr] = monthKey.split('-');
    const year = Number(yStr), mIdx = Number(mStr) - 1;
    const daysInMonth = new Date(year, mIdx + 1, 0).getDate();
    const monthTitle = new Date(year, mIdx, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const todayMonth = todayStr.slice(0, 7);
    const daysLeft = monthKey === todayMonth ? Math.max(0, daysInMonth - Number(todayStr.slice(8, 10))) : (monthKey > todayMonth ? daysInMonth : 0);

    const hasSlot3 = Boolean(slots[2] && slots[2].title);
    const visibleIndices = hasSlot3 ? [0, 1, 2] : [0, 1];
    let doneGoals = 0;
    let totalGoals = 0;
    let remUnits = 0;
    const slotStates = visibleIndices.map((idx) => {
      const g = slots[idx];
      if (!g || !g.title) return { idx, g: null, p: null };
      totalGoals++;
      const p = root.GrowthEngine.getMonthlyGoalProgress(g, data, monthKey, lectureDatesMap, aptLogsMap);
      if (p.done) doneGoals++;
      else remUnits += Math.max(0, p.target - p.current);
      return { idx, g, p };
    });

    let paceHint = 'Set a goal to start';
    if (totalGoals > 0) {
      if (doneGoals === totalGoals) paceHint = 'All achieved';
      else if (daysLeft === 0) paceHint = 'Final day';
      else if (remUnits <= 0) paceHint = 'On track';
      else if (remUnits <= daysLeft) {
        const everyN = Math.floor(daysLeft / remUnits);
        paceHint = everyN >= 2 ? `Needs 1 per ${everyN} days` : 'On track';
      } else {
        paceHint = `Needs ${Math.ceil(remUnits / daysLeft)} per day`;
      }
    }

    const wpCount = slotStates.length;
    const svgW = wpCount === 2 ? 70 : 112;
    const waypointsSvg = `
      <svg class="gr-month-trail-svg" style="width:${svgW}px;" viewBox="0 0 ${svgW} 20" fill="none" aria-hidden="true">
        <line x1="14" y1="10" x2="${svgW - 14}" y2="10" stroke="var(--home-line)" stroke-width="1.5" stroke-dasharray="3 3"/>
        ${slotStates.map((st, i) => {
      const cx = 14 + i * 42;
      const achieved = Boolean(st.p && st.p.done);
      const hasGoal = Boolean(st.g);
      return `<circle cx="${cx}" cy="10" r="6" fill="${achieved ? 'var(--home-pri)' : 'var(--surface)'}" stroke="${achieved || hasGoal ? 'var(--home-pri)' : 'var(--home-line)'}" stroke-width="1.6"/>
            ${achieved ? `<path d="M${cx - 2.5} 10 L${cx - 0.5} 12 L${cx + 3} 8" stroke="var(--home-on)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>` : ''}`;
    }).join('')}
      </svg>`;

    const bodyHtml = totalGoals === 0
      ? `<div class="gr-goals-empty-card">
          <svg class="gr-goals-empty-svg" viewBox="0 0 200 84" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M18 74 L68 34 L106 74 Z" fill="var(--home-tint)" stroke="var(--home-line)" opacity="0.55"/>
            <path d="M74 74 L136 18 L184 74 Z" fill="var(--home-tint)" stroke="var(--home-pri)"/>
            <path d="M30 70 Q76 58 102 44 T136 22" stroke="var(--home-line)" stroke-dasharray="3 4"/>
            <path d="M136 18 V6 M136 6 L149 10 L136 14 Z" fill="var(--home-tint)" stroke="var(--home-pri)"/>
          </svg>
          <div class="gr-goals-empty-copy">
            <h3 class="gr-goals-empty-title">No monthly goals yet</h3>
            <p class="gr-goals-empty-sub">Pick up to three meaningful goals for ${esc(monthTitle)} and watch them grow.</p>
            <button type="button" class="gr-hero-btn gr-hero-btn-primary" data-gr-action="edit-monthly" data-slot="0">Set your first goal</button>
          </div>
        </div>`
      : `<div class="gr-goals-grid">${slotStates.map(({ idx, g, p }) => {
        if (!g || !p) {
          return `<div class="gr-goal-box is-empty">
              <div class="gr-goal-empty-inner">
                <span class="gr-goal-slot-num">#${idx + 1}</span>
                <span class="gr-sec-hint">Open goal slot</span>
              </div>
              <button type="button" class="gr-btn gr-btn-pri" data-gr-action="edit-monthly" data-slot="${idx}">Add goal</button>
            </div>`;
        }
        const typeLabel = g.type === 'habit' ? 'Habit-linked' : (g.type === 'number' ? 'Target' : 'Checklist');
        const rem = Math.max(0, p.target - p.current);
        const extra = Math.max(0, p.current - p.target);
        const statusText = p.done ? 'Completed' : `${rem} left`;
        const baseWidth = Math.min(100, Math.max(0, p.pct));
        const extraWidth = extra > 0 && p.target > 0 ? Math.min(100, Math.round((extra / p.target) * 100)) : 0;
        const isJustDone = _justCompletedGoalSlot === idx;
        const menuOpen = _openGoalMenuSlot === idx;

        return `<article class="gr-goal-box ${p.done ? 'is-done' : ''} ${isJustDone ? 'is-just-completed' : ''}">
            ${p.done ? '<span class="gr-goal-ribbon">Completed</span>' : ''}
            ${isJustDone ? '<span class="gr-goal-burst" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>' : ''}
            <div class="gr-goal-illus-box">
              ${renderGoalIllustration(g, p, data, monthKey, todayStr, lectureDatesMap, aptLogsMap)}
              <div class="gr-goal-plant-corner" title="${p.pct}% growth stage">${renderGoalPlantSvg(p.pct)}</div>
            </div>

            <div class="gr-goal-content">
              <div class="gr-goal-meta-row">
                <span class="gr-goal-chip">${typeLabel}</span>
                <span class="gr-goal-status ${p.done ? 'is-done' : ''}">${statusText}</span>
                ${extra > 0 ? `<span class="gr-goal-extra tabular">+${extra} extra</span>` : ''}
              </div>

              <div class="gr-goal-title-row">
                <h3 class="gr-goal-title">${esc(g.title)}</h3>
                <div class="gr-goal-count tabular">
                  <span class="gr-goal-count-big">${p.current}</span><span class="gr-goal-count-sep">/${p.target}</span>
                </div>
              </div>

              <div class="gr-goal-bar-track" role="progressbar" aria-valuenow="${Math.min(100, p.pct)}" aria-valuemin="0" aria-valuemax="100">
                <div class="gr-goal-bar-fill" style="width:${baseWidth}%"></div>
                ${extraWidth > 0 ? `<div class="gr-goal-bar-extra" style="width:${extraWidth}%"></div>` : ''}
              </div>

              <div class="gr-goal-actions">
                <div class="gr-controls">
                  ${g.type === 'number' ? `<button type="button" class="gr-btn gr-btn-pri" data-gr-action="step-monthly" data-slot="${idx}" data-delta="1">+1</button><button type="button" class="gr-btn" data-gr-action="step-monthly" data-slot="${idx}" data-delta="-1">-1</button>` : ''}
                  ${g.type === 'yesno' ? `<button type="button" class="gr-btn ${p.done ? '' : 'gr-btn-pri'}" data-gr-action="toggle-monthly-yesno" data-slot="${idx}">${p.done ? 'Undo' : 'Done'}</button>` : ''}
                </div>
                <div class="gr-menu-wrap">
                  <button type="button" class="gr-btn gr-goal-more-btn" data-gr-action="toggle-goal-menu" data-slot="${idx}" aria-label="Goal options">⋯</button>
                  ${menuOpen ? `<div class="gr-menu-pop" role="menu">
                    <button type="button" class="gr-menu-item" data-gr-action="edit-monthly" data-slot="${idx}">Edit</button>
                    <button type="button" class="gr-menu-item is-danger" data-gr-action="remove-monthly" data-slot="${idx}">Remove</button>
                  </div>` : ''}
                </div>
              </div>
            </div>
          </article>`;
      }).join('')}</div>`;

    return `
      <section class="gr-card gr-goals-section" aria-label="Monthly goals">
        <div class="gr-month-overview">
          <div class="gr-month-ov-left">
            <h2 class="gr-sec-title">Monthly goals · ${esc(monthTitle)}</h2>
            ${waypointsSvg}
          </div>
          <div class="gr-month-ov-meta tabular">
            <span class="gr-ov-pill">${doneGoals} of ${totalGoals || visibleIndices.length} achieved</span>
            <span class="gr-ov-sep">·</span>
            <span>${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left</span>
            <span class="gr-ov-sep">·</span>
            <span class="gr-ov-pace">${esc(paceHint)}</span>
            ${!hasSlot3 && totalGoals > 0 ? '<button type="button" class="gr-btn" style="height:24px;padding:0 8px;font-size:11px;" data-gr-action="edit-monthly" data-slot="2">+ Add goal</button>' : ''}
          </div>
        </div>
        ${bodyHtml}
      </section>`;
  }

  function render(store, pane) {
    if (!pane || !root.GrowthStore || !root.GrowthEngine || !root.GrowthMessages) return;
    _storeRef = store;
    _paneRef = pane;

    const nowDate = new Date();
    const todayStr = root.GrowthEngine.getGrowthDate(nowDate);
    const pageThemeDate = getPageThemeDate(todayStr);
    _lastRenderedDate = todayStr;
    if (!_monthKey) _monthKey = root.GrowthEngine.getMonthKey(todayStr);
    if (!_active24hDate) _active24hDate = todayStr;

    const prepStart = (store && store.state && store.state.prep_start_date) || '2026-11-01';
    const themeMode = (store && store.theme) || 'dark';
    const dayTheme = root.GrowthEngine.getDayTheme(pageThemeDate, prepStart, themeMode);
    applyThemeVars(pane, dayTheme, getAltAccent(pageThemeDate, prepStart, themeMode));

    const data = root.GrowthStore.loadData();
    const { lectureDatesMap, aptLogsMap } = getMaps(store);
    const stats = root.GrowthEngine.computeStats(data, todayStr, lectureDatesMap, aptLogsMap);
    const [yStr, mStr] = _monthKey.split('-');
    const year = Number(yStr);
    const monthIdx = Number(mStr) - 1;
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
    const monthName = new Date(year, monthIdx, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const habitsToday = (data.habits || [])
      .filter((h) => root.GrowthEngine.isHabitScheduledOnDate(h, todayStr))
      .sort((a, b) => (a.order || 0) - (b.order || 0));
    const quote = root.GrowthMessages.pickDailyQuote(todayStr, 0);

    pane.innerHTML = `
      <div class="gr-shell">
        ${renderHeader(monthName, monthIdx, stats, nowDate, quote)}
        ${renderHabitTracker(data, todayStr, _monthKey, lectureDatesMap, aptLogsMap)}
        ${renderMy24Hours(data, _active24hDate)}
        ${renderAnalyticsRow(data, _monthKey, daysInMonth, todayStr, _active24hDate)}
        <div class="gr-bottom-row">
          ${renderMilestones(data, todayStr, lectureDatesMap, aptLogsMap)}
          ${renderMonthlyGoals(data, _monthKey, todayStr, lectureDatesMap, aptLogsMap)}
        </div>
      </div>`;

    _justStampedId = null;
    _justCompletedGoalSlot = null;
    bindEvents(pane);
    // Update charts on resize without stretching text
    drawAnalyticsCharts();
  }

  function showChartTooltip(x, y, text) {
    if (typeof document === 'undefined' || !text) return;
    let tip = document.getElementById('gr-chart-tooltip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'gr-chart-tooltip';
      tip.className = 'gr-chart-tooltip';
      document.body.appendChild(tip);
    }
    tip.textContent = text;
    const tw = tip.offsetWidth || 160;
    const left = Math.max(8, Math.min(window.innerWidth - tw - 8, x + 10));
    const top = Math.max(8, y - 34);
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  }

  function hideChartTooltip() {
    const tip = document.getElementById('gr-chart-tooltip');
    if (tip) tip.remove();
  }

  function chartDefs() {
    return `<defs>
      <pattern id="gr-pat-wasted" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="6" height="6" fill="var(--cal-missed-ink)" fill-opacity="0.22"/>
        <line x1="0" y1="0" x2="0" y2="6" stroke="var(--cal-missed-ink)" stroke-width="1.6" stroke-opacity="0.75"/>
      </pattern>
      <pattern id="gr-pat-imp" width="6" height="6" patternUnits="userSpaceOnUse">
        <rect width="6" height="6" fill="var(--day-imp, var(--home-imp))" fill-opacity="0.18"/>
        <circle cx="3" cy="3" r="1.1" fill="var(--day-imp, var(--home-imp))" fill-opacity="0.85"/>
      </pattern>
    </defs>`;
  }

  function renderEmptyChartDoodle(W, H) {
    return `<svg class="gr-chart-svg" viewBox="0 0 ${W} ${H}" fill="none">
      <path d="M${W / 2 - 28} 74 Q${W / 2} 54 ${W / 2 + 28} 74" stroke="var(--home-pri)" stroke-width="1.6" stroke-dasharray="3 3"/>
      <circle cx="${W / 2}" cy="58" r="10" stroke="var(--home-pri)" stroke-width="1.6" fill="var(--home-tint)"/>
      <text x="${W / 2}" y="102" text-anchor="middle" font-size="12" fill="var(--text-muted)">Log a block to see this</text>
    </svg>`;
  }

  function drawAnalyticsCharts() {
    if (!_paneRef || !_storeRef || !root.GrowthStore || !root.GrowthEngine) return;
    const data = root.GrowthStore.loadData();
    const todayStr = root.GrowthEngine.getGrowthDate();
    const active24hDate = _active24hDate || todayStr;
    const monthKey = _monthKey || root.GrowthEngine.getMonthKey(todayStr);
    const [yStr, mStr] = monthKey.split('-');
    const daysInMonth = new Date(Number(yStr), Number(mStr), 0).getDate();
    const H = 160;

    // 1. Day Rhythm (24 hourly columns, stacked, no line)
    const dayHost = _paneRef.querySelector('#gr-day-rhythm-host');
    if (dayHost) {
      const W = Math.max(260, Math.round(dayHost.clientWidth || 320));
      const dH = Math.max(165, Math.round(dayHost.clientHeight || 170));
      const dayBlocks = root.GrowthEngine.getActiveBlocks(getDayObj(data, active24hDate));
      if (dayBlocks.length === 0) {
        dayHost.innerHTML = renderEmptyChartDoodle(W, dH);
      } else {
        const padL = 32, padR = 8, padT = 10, padB = 22;
        const pW = W - padL - padR, pH = dH - padT - padB;
        const step = pW / 24;
        const grid = [0, 30, 60].map((v) => {
          const y = padT + pH - (v / 60) * pH;
          return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="var(--border)" stroke-dasharray="3 3" stroke-width="1"/>
                  <text x="${padL - 5}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="var(--text-muted)">${v}m</text>`;
        }).join('');
        const xLbls = [[0, '12a'], [4, '4a'], [8, '8a'], [12, '12p'], [16, '4p'], [20, '8p']].map(([hr, lbl]) =>
          `<text x="${(padL + (hr + 0.5) * step).toFixed(1)}" y="${dH - 5}" text-anchor="middle" font-size="11" fill="var(--text-muted)">${lbl}</text>`
        ).join('');
        const cols = Array.from({ length: 24 }, (_, hr) => {
          const hs = hr * 60, he = hs + 60;
          let pM = 0, iM = 0, wM = 0, sM = 0;
          dayBlocks.forEach((b) => {
            const ov = Math.min(b.end, he) - Math.max(b.start, hs);
            if (ov <= 0) return;
            if (b.kind === 'productive') pM += ov;
            else if (b.kind === 'important_lost') iM += ov;
            else if (b.kind === 'wasted') wM += ov;
            else if (b.kind === 'sleep') sM += ov;
          });
          const x = padL + hr * step + 1.5;
          const bw = Math.max(3, step - 3);
          let y = padT + pH;
          let r = '';
          const add = (mins, fill, op) => {
            if (mins <= 0) return;
            const bh = (Math.min(60, mins) / 60) * pH;
            y -= bh;
            r += `<rect class="gr-chart-draw" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="${fill}" fill-opacity="${op}"/>`;
          };
          add(pM, 'var(--day-pri, var(--home-pri))', '0.85');
          add(iM, 'url(#gr-pat-imp)', '1');
          add(wM, 'url(#gr-pat-wasted)', '1');
          add(sM, 'var(--text-muted)', '0.22');
          const tot = pM + iM + wM + sM;
          const tip = `${hr}:00 · Prod ${pM}m · Imp ${iM}m · Wasted ${wM}m · Sleep ${sM}m (Total ${tot}m)`;
          return `<g data-gr-tip="${esc(tip)}"><rect x="${x.toFixed(1)}" y="${padT}" width="${bw.toFixed(1)}" height="${pH}" fill="transparent"/>${r}</g>`;
        }).join('');
        dayHost.innerHTML = `<svg class="gr-chart-svg" viewBox="0 0 ${W} ${dH}">${chartDefs()}${grid}${xLbls}${cols}</svg>`;
      }
    }

    // 2. Month Charts
    const monHost = _paneRef.querySelector('#gr-month-chart-host');
    if (monHost) {
      const W = Math.max(260, Math.round(monHost.clientWidth || 360));
      const mH = Math.max(165, Math.round(monHost.clientHeight || 170));
      const tab = (data.settings && data.settings.chartTab) || 'hours';
      const mode = (data.settings && data.settings.chartHoursMode) === 'subject' ? 'subject' : 'kind';
      const goalH = (data.settings && Number(data.settings.dailyGoalHours)) || 6;
      const isDemo = Boolean(root.GrowthStore.isDemoMode && root.GrowthStore.isDemoMode());
      const dayStats = [];
      let maxH = Math.max(8, goalH + 1);
      const allTags = new Set();
      let hasAnyBlock = false;
      let hasAnyMood = false;

      for (let d = 1; d <= daysInMonth; d++) {
        const dStr = `${yStr}-${mStr}-${d < 10 ? '0' + d : d}`;
        if (!isDemo && dStr > todayStr) continue;
        const s = root.GrowthEngine.computeDay24hStats(getDayObj(data, dStr));
        if (s.blocks.length > 0) hasAnyBlock = true;
        const mv = (data.days && data.days[dStr] && data.days[dStr].mood && data.days[dStr].mood.value) || null;
        if (mv !== null) hasAnyMood = true;
        dayStats.push({ d, dStr, s, mood: mv });
        const totH = (s.productiveMins + s.wastedMins + s.importantLostMins) / 60;
        if (totH > maxH) maxH = Math.ceil(totH);
        Object.keys(s.byTag).forEach((t) => allTags.add(t));
      }

      if ((tab !== 'mood' && !hasAnyBlock) || (tab === 'mood' && !hasAnyMood && !hasAnyBlock)) {
        monHost.innerHTML = renderEmptyChartDoodle(W, mH);
      } else {
        const padL = 32, padR = tab === 'mood' ? 32 : 10, padT = 14, padB = 22;
        const pW = W - padL - padR, pH = mH - padT - padB;
        const count = Math.max(1, dayStats.length);
        const step = pW / count;
        const yGrid = (maxV, unit) => [0, Math.round(maxV / 2), maxV].map((v) => {
          const y = padT + pH - (v / maxV) * pH;
          return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="var(--border)" stroke-dasharray="3 3" stroke-width="1"/>
                  <text x="${padL - 5}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="var(--text-muted)">${v}${unit}</text>`;
        }).join('');
        const lastDayNum = dayStats.length ? dayStats[dayStats.length - 1].d : 31;
    const xTicks = dayStats.filter((ds) => ds.d === 1 || (ds.d % 5 === 0 && ds.d < lastDayNum - 1) || ds.d === lastDayNum)
          .map((ds, _, arr) => {
            const idx = dayStats.indexOf(ds);
            return `<text x="${(padL + (idx + 0.5) * step).toFixed(1)}" y="${mH - 5}" text-anchor="middle" font-size="11" fill="var(--text-muted)">${ds.d}</text>`;
          }).join('');

        let inner = '';
        if (tab === 'hours') {
          const goalY = padT + pH - (goalH / maxH) * pH;
          const goalLine = `<line x1="${padL}" y1="${goalY.toFixed(1)}" x2="${W - padR}" y2="${goalY.toFixed(1)}" stroke="var(--home-pri)" stroke-dasharray="4 3" stroke-width="1.3"/>`;
          const tagsArr = Array.from(allTags);
          const bars = dayStats.map((ds, i) => {
            const x = padL + i * step + 1.5;
            const bw = Math.max(3, step - 3);
            const isToday = ds.dStr === todayStr;
            let y = padT + pH;
            let r = '';
            if (mode === 'kind') {
              const add = (mins, fill, op) => {
                if (mins <= 0) return;
                const bh = ((mins / 60) / maxH) * pH;
                y -= bh;
                r += `<rect class="gr-chart-draw" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="${fill}" fill-opacity="${op}"/>`;
              };
              add(ds.s.productiveMins, 'var(--home-pri)', '0.85');
              add(ds.s.importantLostMins, 'url(#gr-pat-imp)', '1');
              add(ds.s.wastedMins, 'url(#gr-pat-wasted)', '1');
            } else {
              tagsArr.forEach((tg, ti) => {
                const mins = ds.s.byTag[tg] || 0;
                if (mins > 0) {
                  const bh = ((mins / 60) / maxH) * pH;
                  y -= bh;
                  r += `<rect class="gr-chart-draw" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="var(--home-pri)" fill-opacity="${(0.35 + (ti % 4) * 0.2).toFixed(2)}"/>`;
                }
              });
            }
            const star = (ds.s.productiveMins / 60) >= goalH ? `<text x="${(x + bw / 2).toFixed(1)}" y="${Math.max(10, y - 3).toFixed(1)}" text-anchor="middle" font-size="10" fill="var(--home-pri)">★</text>` : '';
            const todayBox = isToday ? `<rect x="${(x - 1).toFixed(1)}" y="${padT}" width="${(bw + 2).toFixed(1)}" height="${pH}" fill="none" stroke="var(--home-pri)" stroke-dasharray="3 2" stroke-width="1"/>` : '';
            const tot = root.GrowthEngine.formatMinsDuration(ds.s.productiveMins + ds.s.wastedMins + ds.s.importantLostMins);
            const tip = `${formatReadableDay(ds.dStr)} · Prod ${root.GrowthEngine.formatMinsDuration(ds.s.productiveMins)} · Wasted ${root.GrowthEngine.formatMinsDuration(ds.s.wastedMins)} · Total ${tot}`;
            return `<g data-gr-action="jump-24h" data-date="${ds.dStr}" data-gr-tip="${esc(tip)}" style="cursor:pointer;">${todayBox}${r}${star}</g>`;
          }).join('');
          inner = `${yGrid(maxH, 'h')}${xTicks}${bars}${goalLine}`;
        } else if (tab === 'sleep_screen') {
          const y7 = padT + pH - (9 / 12) * pH;
          const h79 = (2 / 12) * pH;
          const band = `<rect x="${padL}" y="${y7.toFixed(1)}" width="${pW}" height="${h79.toFixed(1)}" fill="var(--home-tint)" opacity="0.55"/>`;
          const segsOf = (vals) => {
            const out = []; let cur = [];
            vals.forEach((v, i) => {
              if (v === null) { if (cur.length) { out.push(cur); cur = []; } }
              else cur.push({ x: padL + (i + 0.5) * step, y: padT + pH - (Math.min(12, v) / 12) * pH, v, dStr: dayStats[i].dStr });
            });
            if (cur.length) out.push(cur);
            return out;
          };
          const slp = segsOf(dayStats.map((ds) => ds.s.blocks.length ? ds.s.sleepMins / 60 : null));
          const scr = segsOf(dayStats.map((ds) => ds.s.blocks.length ? ds.s.screenMins / 60 : null));
          const slpLines = slp.map((s) => s.length > 1 ? `<polyline class="gr-chart-draw" pathLength="1" points="${s.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}" fill="none" stroke="var(--home-pri)" stroke-width="2" stroke-linecap="round"/>` : '').join('');
          const scrLines = scr.map((s) => s.length > 1 ? `<polyline class="gr-chart-draw" pathLength="1" points="${s.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}" fill="none" stroke="var(--text-muted)" stroke-width="1.6" stroke-dasharray="4 3"/>` : '').join('');
          const dots = slp.flat().map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3" fill="var(--surface)" stroke="var(--home-pri)" stroke-width="1.6" data-gr-action="jump-24h" data-date="${p.dStr}" data-gr-tip="${esc(`${formatReadableDay(p.dStr)} · Sleep ${p.v.toFixed(1)}h`)}" style="cursor:pointer;"/>`).join('')
            + scr.flat().map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="2.6" fill="var(--surface)" stroke="var(--text-muted)" stroke-width="1.4" data-gr-action="jump-24h" data-date="${p.dStr}" data-gr-tip="${esc(`${formatReadableDay(p.dStr)} · Screen ${p.v.toFixed(1)}h`)}" style="cursor:pointer;"/>`).join('');
          inner = `${band}${yGrid(12, 'h')}${xTicks}${slpLines}${scrLines}${dots}`;
        } else {
          // Mood (left 1..10 with 3 outlined faces) + Sleep bars (right 0..12h)
          const rightAxis = [0, 6, 12].map((hv) => {
            const y = padT + pH - (hv / 12) * pH;
            return `<text x="${W - padR + 5}" y="${(y + 4).toFixed(1)}" text-anchor="start" font-size="11" fill="var(--text-muted)">${hv}h</text>`;
          }).join('');
          const leftFaces = `
            <g stroke="var(--text-muted)" stroke-width="1.2" fill="none">
              <circle cx="14" cy="${padT + 4}" r="6"/><path d="M11.5 ${padT + 5.5} Q14 ${padT + 8} 16.5 ${padT + 5.5}"/>
              <circle cx="14" cy="${padT + pH / 2}" r="6"/><line x1="11.5" y1="${padT + pH / 2 + 1.5}" x2="16.5" y2="${padT + pH / 2 + 1.5}"/>
              <circle cx="14" cy="${padT + pH - 4}" r="6"/><path d="M11.5 ${padT + pH - 1} Q14 ${padT + pH - 3.5} 16.5 ${padT + pH - 1}"/>
            </g>`;
          const gridLines = [0, 0.5, 1].map((t) => `<line x1="${padL}" y1="${(padT + pH - t * pH).toFixed(1)}" x2="${W - padR}" y2="${(padT + pH - t * pH).toFixed(1)}" stroke="var(--border)" stroke-dasharray="3 3" stroke-width="1"/>`).join('');
          const sleepBars = dayStats.map((ds, i) => {
            const bh = (Math.min(12, ds.s.sleepMins / 60) / 12) * pH;
            const x = padL + i * step + 2;
            const bw = Math.max(3, step - 4);
            return bh > 0 ? `<rect x="${x.toFixed(1)}" y="${(padT + pH - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="var(--home-tint)"/>` : '';
          }).join('');
          const mSegs = []; let cur = [];
          dayStats.forEach((ds, i) => {
            if (ds.mood === null) { if (cur.length) { mSegs.push(cur); cur = []; } }
            else cur.push({ x: padL + (i + 0.5) * step, y: padT + pH - (ds.mood / 10) * pH, v: ds.mood, dStr: ds.dStr, slp: (ds.s.sleepMins / 60).toFixed(1) });
          });
          if (cur.length) mSegs.push(cur);
          const mLines = mSegs.map((s) => s.length > 1 ? `<polyline class="gr-chart-draw" pathLength="1" points="${s.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}" fill="none" stroke="var(--home-pri)" stroke-width="2" stroke-linecap="round"/>` : '').join('');
          const mDots = mSegs.flat().map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3" fill="var(--surface)" stroke="var(--home-pri)" stroke-width="1.6" data-gr-action="jump-24h" data-date="${p.dStr}" data-gr-tip="${esc(`${formatReadableDay(p.dStr)} · Mood ${p.v}/10 · Sleep ${p.slp}h`)}" style="cursor:pointer;"/>`).join('');
          inner = `${gridLines}${leftFaces}${rightAxis}${xTicks}${sleepBars}${mLines}${mDots}`;
        }
        monHost.innerHTML = `<svg class="gr-chart-svg" viewBox="0 0 ${W} ${mH}">${chartDefs()}${inner}</svg>`;
      }
    }
  }

  function openBlockPopover(btnEl, dateStr, blockId) {
    closePopover();
    const data = root.GrowthStore.loadData();
    const dayObj = getDayObj(data, dateStr);
    const b = dayObj.blocks && dayObj.blocks[blockId];
    if (!b) return;
    const labels = (data.settings && data.settings.kindLabels) || { productive: 'Productive', wasted: 'Wasted', important_lost: 'Important, but time lost' };
    const habitObj = b.habitId ? (data.habits || []).find((h) => h.id === b.habitId) : null;
    const isAutoTimer = Boolean(b.autoFromTimer);

    const pop = document.createElement('div');
    pop.className = 'gr-popover';
    pop.id = 'gr-block-popover';
    pop.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong style="font-size:12px;">${root.GrowthEngine.formatMinsHHMM(b.start)}–${root.GrowthEngine.formatMinsHHMM(b.end)} (${root.GrowthEngine.formatMinsDuration(b.end - b.start)})</strong>
        <button type="button" class="gr-btn" style="height:22px;padding:0 6px;" id="gr-pop-close">×</button>
      </div>
      <div>${esc(b.label || labels[b.kind] || b.kind)}</div>
      <div class="gr-sec-hint">${isAutoTimer ? 'Synced from Study Timer · Productive' : `${esc(labels[b.kind] || b.kind)}${b.tag ? ` · ${esc(b.tag)}` : ''}${habitObj ? ` · ${esc(habitObj.title)}` : ''}${b.screen ? ' · Screen' : ''}`}</div>
      ${isAutoTimer ? '' : `<div class="gr-controls">
        <button type="button" class="gr-btn gr-btn-pri" id="gr-pop-edit">Edit</button>
        <button type="button" class="gr-btn gr-btn-danger" id="gr-pop-del">Delete</button>
      </div>`}`;

    document.body.appendChild(pop);
    const r = btnEl.getBoundingClientRect();
    const pw = pop.offsetWidth || 240;
    const ph = pop.offsetHeight || 140;
    const left = Math.max(12, Math.min(window.innerWidth - pw - 12, r.left));
    const top = Math.max(12, Math.min(window.innerHeight - ph - 12, r.bottom + 6));
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;

    pop.querySelector('#gr-pop-close').onclick = closePopover;
    const editBtn = pop.querySelector('#gr-pop-edit');
    if (editBtn) editBtn.onclick = () => { closePopover(); openBlockModal(dateStr, blockId); };
    const delBtn = pop.querySelector('#gr-pop-del');
    if (delBtn) delBtn.onclick = () => {
      closePopover();
      const theme = root.GrowthEngine.getDayTheme(getPageThemeDate(root.GrowthEngine.getGrowthDate()));
      commit(() => root.GrowthStore.deleteBlock(dateStr, blockId));
      showGrowthToast('Block deleted.', theme, { duration: 6000, undoLabel: 'Undo', onUndo: () => commit(() => root.GrowthStore.restoreBlock(dateStr, blockId)) });
    };
  }

  function openModal(html, dateStrForTheme) {
    closeModal();
    closePopover();
    const prepStart = (_storeRef && _storeRef.state && _storeRef.state.prep_start_date) || '2026-11-01';
    const themeMode = (_storeRef && _storeRef.theme) || 'dark';
    const dStr = dateStrForTheme || getPageThemeDate(root.GrowthEngine.getGrowthDate());
    const theme = root.GrowthEngine.getDayTheme(dStr, prepStart, themeMode);
    const backdrop = document.createElement('div');
    backdrop.className = 'gr-modal-backdrop';
    backdrop.id = 'gr-modal-backdrop';
    applyThemeVars(backdrop, theme);
    backdrop.innerHTML = `<div class="gr-modal" role="dialog" aria-modal="true">${html}</div>`;
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); });
    document.body.appendChild(backdrop);
    return backdrop;
  }

  function closeModal() {
    const el = document.getElementById('gr-modal-backdrop');
    if (el) el.remove();
  }

  function openHabitModal(habitId) {
    const data = root.GrowthStore.loadData();
    const mk = _monthKey || root.GrowthEngine.getMonthKey(root.GrowthEngine.getGrowthDate());
    const existing = habitId ? (data.habits || []).find((h) => h.id === habitId) : null;
    const h = existing || { title: '', icon: 'spark', type: 'tick', target: '', days: [0, 1, 2, 3, 4, 5, 6], tiny: '' };
    const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const selectedDays = new Set(Array.isArray(h.days) ? h.days : [0, 1, 2, 3, 4, 5, 6]);

    const prevRemoved = !existing
      ? (data.habits || []).filter((x) => Array.isArray(x.removedMonths) && x.removedMonths.includes(mk))
      : [];
    const allPrev = !existing ? (data.habits || []).filter((x) => !(Array.isArray(x.removedMonths) && x.removedMonths.includes(mk))) : [];
    const seenTitles = new Set((data.habits || []).map((x) => String(x.title || '').toLowerCase()));
    const libTemplates = !existing && root.GrowthStore && Array.isArray(root.GrowthStore.QUEST_LIBRARY)
      ? root.GrowthStore.QUEST_LIBRARY.filter((t) => !seenTitles.has(String(t.title || '').toLowerCase()))
      : [];

    const prevDropdownHtml = !existing ? `
      <label class="gr-field">Choose a previously added habit (or create new below)
        <select class="gr-select" id="gr-prev-habit-sel">
          <option value="">+ Create a new habit</option>
          ${prevRemoved.length ? `<optgroup label="Removed from ${esc(mk)} (click Add to restore)">
            ${prevRemoved.map((x) => `<option value="restore:${esc(x.id)}">${esc(x.title)} (restore for ${esc(mk)})</option>`).join('')}
          </optgroup>` : ''}
          ${allPrev.length ? `<optgroup label="Previously added habits">
            ${allPrev.map((x) => `<option value="copy:${esc(x.id)}">${esc(x.title)}</option>`).join('')}
          </optgroup>` : ''}
          ${libTemplates.length ? `<optgroup label="Quick templates">
            ${libTemplates.map((t) => `<option value="lib:${esc(t.id)}">${esc(t.title)}</option>`).join('')}
          </optgroup>` : ''}
        </select>
      </label>` : '';

    const modal = openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;"><h3 style="margin:0;font-size:15px;">${existing ? 'Edit habit' : 'Add habit'}</h3><button type="button" class="gr-btn" id="gr-m-close">Close</button></div>
      <form id="gr-habit-form" style="display:flex;flex-direction:column;gap:8px;">
        ${prevDropdownHtml}
        <label class="gr-field">Name<input class="gr-input" name="title" required value="${esc(h.title)}" placeholder="e.g. Morning walk"></label>
        <div class="gr-field">Icon<div class="gr-icon-picker">${PICKER_ICONS.map((ic) => `<button type="button" class="gr-icon-opt ${h.icon === ic ? 'is-selected' : ''}" data-pick-icon="${ic}">${svgIcon(ic, 14)}</button>`).join('')}</div><input type="hidden" name="icon" value="${esc(h.icon || 'spark')}"></div>
        <label class="gr-field">Weekdays<div style="display:flex;gap:6px;flex-wrap:wrap;">${dayLabels.map((lbl, idx) => `<label style="display:inline-flex;align-items:center;gap:4px;font-size:12px;"><input type="checkbox" name="day_${idx}" ${selectedDays.has(idx) ? 'checked' : ''}>${lbl}</label>`).join('')}</div></label>
        <label class="gr-field">Tiny version<input class="gr-input" name="tiny" required value="${esc(h.tiny)}" placeholder="e.g. 2 minutes only"></label>
        <label class="gr-field">Habit tracking type
          <select class="gr-select" name="habitType" id="gr-habit-type-sel">
            <option value="tick" ${(h.type || 'tick') === 'tick' ? 'selected' : ''}>Tick (done / tiny)</option>
            <option value="count" ${h.type === 'count' ? 'selected' : ''}>Counter (e.g. squats, reps, pages)</option>
            <option value="time" ${h.type === 'time' ? 'selected' : ''}>Time target</option>
          </select>
        </label>
        <div id="gr-count-fields" style="display:${h.type === 'count' ? 'grid' : 'none'};grid-template-columns:1fr 1fr;gap:8px;">
          <label class="gr-field">Daily target count<input class="gr-input" type="number" min="1" max="10000" name="countTarget" value="${esc(h.type === 'count' ? (h.target || 10) : 10)}" placeholder="e.g. 20"></label>
          <label class="gr-field">Unit (optional)<input class="gr-input" name="countUnit" value="${esc(h.type === 'count' ? (h.tinyTarget || '') : '')}" placeholder="e.g. squats"></label>
        </div>
        <label class="gr-field" id="gr-time-field" style="display:${h.type === 'time' ? 'flex' : 'none'};">Target time<input class="gr-input" type="time" name="target" value="${esc(h.type === 'time' ? (h.target || '') : '')}"></label>
        <div style="display:flex;justify-content:flex-end;"><button type="submit" class="gr-btn gr-btn-pri">${existing ? 'Save' : 'Add'}</button></div>
      </form>`);
    modal.querySelector('#gr-m-close').onclick = closeModal;

    const prevSel = modal.querySelector('#gr-prev-habit-sel');
    const titleInp = modal.querySelector('input[name="title"]');
    const tinyInp = modal.querySelector('input[name="tiny"]');
    const targetInp = modal.querySelector('input[name="target"]');
    const typeSel = modal.querySelector('#gr-habit-type-sel');
    const countFields = modal.querySelector('#gr-count-fields');
    const timeField = modal.querySelector('#gr-time-field');
    const countTargetInp = modal.querySelector('input[name="countTarget"]');
    const countUnitInp = modal.querySelector('input[name="countUnit"]');
    const syncTypeVisibility = () => {
      const t = typeSel ? typeSel.value : 'tick';
      if (countFields) countFields.style.display = t === 'count' ? 'grid' : 'none';
      if (timeField) timeField.style.display = t === 'time' ? 'flex' : 'none';
    };
    if (typeSel) typeSel.onchange = syncTypeVisibility;
    const iconInp = modal.querySelector('input[name="icon"]');
    const setIcon = (ic) => {
      iconInp.value = ic || 'spark';
      modal.querySelectorAll('[data-pick-icon]').forEach((b) => b.classList.toggle('is-selected', b.getAttribute('data-pick-icon') === iconInp.value));
    };
    if (prevSel) {
      prevSel.onchange = () => {
        const val = prevSel.value || '';
        if (!val) { titleInp.value = ''; tinyInp.value = ''; targetInp.value = ''; if (typeSel) typeSel.value = 'tick'; syncTypeVisibility(); setIcon('spark'); return; }
        const [mode, refId] = val.split(':');
        const src = mode === 'lib'
          ? (root.GrowthStore.QUEST_LIBRARY || []).find((x) => x.id === refId)
          : (data.habits || []).find((x) => x.id === refId);
        if (!src) return;
        titleInp.value = src.title || '';
        tinyInp.value = src.tiny || '';
        if (typeSel) typeSel.value = src.type || 'tick';
        targetInp.value = src.type === 'time' ? (src.target || '') : '';
        if (countTargetInp) countTargetInp.value = src.type === 'count' ? (src.target || 10) : 10;
        if (countUnitInp) countUnitInp.value = src.type === 'count' ? (src.tinyTarget || '') : '';
        syncTypeVisibility();
        setIcon(src.icon || 'spark');
        const srcDays = new Set(Array.isArray(src.days) && src.days.length ? src.days : [0, 1, 2, 3, 4, 5, 6]);
        for (let i = 0; i < 7; i++) {
          const cb = modal.querySelector(`input[name="day_${i}"]`);
          if (cb) cb.checked = srcDays.has(i);
        }
      };
    }

    modal.querySelectorAll('[data-pick-icon]').forEach((btn) => {
      btn.onclick = () => setIcon(btn.getAttribute('data-pick-icon'));
    });
    modal.querySelector('#gr-habit-form').onsubmit = (e) => {
      e.preventDefault();
      if (!existing && prevSel && prevSel.value.startsWith('restore:')) {
        const restoreId = prevSel.value.slice(8);
        closeModal();
        commit(() => root.GrowthStore.restoreHabitForMonth(restoreId, mk));
        return;
      }
      const fd = new FormData(e.target);
      const days = [];
      for (let i = 0; i < 7; i++) if (fd.get(`day_${i}`)) days.push(i);
      const hType = String(fd.get('habitType') || 'tick');
      let payload;
      if (hType === 'count') {
        const cntTarget = Math.max(1, Math.floor(Number(fd.get('countTarget')) || 10));
        const cntUnit = String(fd.get('countUnit') || '').trim();
        payload = { title: fd.get('title'), icon: fd.get('icon'), type: 'count', target: cntTarget, tinyTarget: cntUnit || null, days: days.length ? days : [0, 1, 2, 3, 4, 5, 6], tiny: fd.get('tiny') };
      } else if (hType === 'time') {
        const targetTime = String(fd.get('target') || '').trim();
        payload = { title: fd.get('title'), icon: fd.get('icon'), type: targetTime ? 'time' : 'tick', target: targetTime || null, tinyTarget: targetTime ? root.GrowthEngine.computeDefaultGraceTime(targetTime) : null, days: days.length ? days : [0, 1, 2, 3, 4, 5, 6], tiny: fd.get('tiny') };
      } else {
        payload = { title: fd.get('title'), icon: fd.get('icon'), type: 'tick', target: null, tinyTarget: null, days: days.length ? days : [0, 1, 2, 3, 4, 5, 6], tiny: fd.get('tiny') };
      }
      closeModal();
      commit(() => { if (existing) root.GrowthStore.updateHabit(existing.id, payload); else root.GrowthStore.addHabit(payload); });
    };
  }

  function openCounterLogModal(habit, dateStr, todayStr, theme) {
    const data = root.GrowthStore.loadData();
    const cur = (data.logs[dateStr] && data.logs[dateStr][habit.id]) || {};
    const curVal = Math.max(0, Number(cur.value) || 0);
    const target = Math.max(1, Number(habit.target) || 10);
    const unit = habit.tinyTarget ? ` ${habit.tinyTarget}` : '';

    const modal = openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <h3 style="margin:0;font-size:15px;">${esc(habit.title)}</h3>
        <button type="button" class="gr-btn" id="gr-cnt-close">Close</button>
      </div>
      <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;">${esc(dateStr)} · Target: ${target}${esc(unit)}</div>
      <div class="gr-cnt-ring-preview" id="gr-cnt-preview" style="--gr-cnt-pct:${Math.min(100, Math.round((curVal / target) * 100))}%;">
        <span id="gr-cnt-preview-num">${curVal}</span>
      </div>
      <div style="display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;margin:10px 0;">
        <button type="button" class="gr-btn" data-cnt-delta="-1">−1</button>
        <button type="button" class="gr-btn" data-cnt-delta="1">+1</button>
        <button type="button" class="gr-btn" data-cnt-delta="5">+5</button>
        <button type="button" class="gr-btn" data-cnt-delta="10">+10</button>
      </div>
      <label class="gr-field">Count for the day${unit ? ` (${esc(habit.tinyTarget)})` : ''}
        <input class="gr-input tabular" type="number" min="0" max="10000" id="gr-cnt-input" value="${curVal}">
      </label>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;">
        <button type="button" class="gr-btn" id="gr-cnt-clear">Clear</button>
        <button type="button" class="gr-btn gr-btn-pri" id="gr-cnt-save">Save</button>
      </div>`);

    const inp = modal.querySelector('#gr-cnt-input');
    const prev = modal.querySelector('#gr-cnt-preview');
    const prevNum = modal.querySelector('#gr-cnt-preview-num');
    const syncPrev = (v) => {
      const n = Math.max(0, Math.floor(Number(v) || 0));
      inp.value = String(n);
      if (prevNum) prevNum.textContent = String(n);
      if (prev) prev.style.setProperty('--gr-cnt-pct', `${Math.min(100, Math.round((n / target) * 100))}%`);
    };
    modal.querySelectorAll('[data-cnt-delta]').forEach((b) => {
      b.onclick = () => syncPrev((Number(inp.value) || 0) + Number(b.getAttribute('data-cnt-delta')));
    });
    inp.oninput = () => syncPrev(inp.value);
    modal.querySelector('#gr-cnt-close').onclick = closeModal;
    modal.querySelector('#gr-cnt-clear').onclick = () => {
      closeModal();
      commit(() => root.GrowthStore.undoHabit(dateStr, habit.id));
    };
    modal.querySelector('#gr-cnt-save').onclick = () => {
      const n = Math.max(0, Math.floor(Number(inp.value) || 0));
      closeModal();
      if (n <= 0) {
        commit(() => root.GrowthStore.undoHabit(dateStr, habit.id));
      } else {
        const nextSt = n >= target ? 'done' : 'tiny';
        commit(() => root.GrowthStore.tickHabit(dateStr, habit.id, nextSt, n), dateStr === todayStr ? { stampedId: habit.id } : {});
        showGrowthToast(`${habit.title}: ${n}/${target}${unit}`, theme);
      }
    };
  }

  function openBlockModal(dateStr, blockId, preStart, preEnd) {
    const data = root.GrowthStore.loadData();
    const dayObj = (data.days && data.days[dateStr]) || { blocks: {} };
    const existing = blockId && dayObj.blocks && dayObj.blocks[blockId] ? Object.assign({ id: blockId }, dayObj.blocks[blockId]) : null;
    const activeBlocks = root.GrowthEngine.getActiveBlocks(dayObj);
    const lastEnd = activeBlocks.length > 0 ? activeBlocks[activeBlocks.length - 1].end : 540;
    const startM = existing ? existing.start : (preStart !== undefined ? preStart : lastEnd);
    const endM = existing ? existing.end : (preEnd !== undefined ? preEnd : Math.min(1440, startM + 60));
    const labels = (data.settings && data.settings.kindLabels) || { productive: 'Productive', wasted: 'Wasted', important_lost: 'Important, but time lost' };
    const habits = (data.habits || []).filter((h) => !h.deletedAt && !h.archivedFrom && !h.autoType);
    const curKind = existing ? existing.kind : 'productive';

    const existingBgBars = activeBlocks
      .filter((b) => !existing || b.id !== existing.id)
      .map((b) => {
        const lbl = b.label || labels[b.kind] || b.kind;
        const tStr = `${root.GrowthEngine.formatMinsHHMM(b.start)}–${b.end === 1440 ? '24:00' : root.GrowthEngine.formatMinsHHMM(b.end)}`;
        return `<span class="gr-m-tl-used" style="left:${((b.start / 1440) * 100).toFixed(2)}%;width:${Math.max(0.8, ((b.end - b.start) / 1440) * 100).toFixed(2)}%;" title="${esc(lbl)} (${tStr})"></span>`;
      })
      .join('');
    const mTicks = [0, 6, 12, 18, 24].map((h) => `<span class="gr-tl-tick ${h === 0 ? 'is-start' : (h === 24 ? 'is-end' : '')}" style="left:${(h / 24) * 100}%;">${h < 10 ? `0${h}:00` : `${h}:00`}</span>`).join('');

    const modal = openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;"><h3 style="margin:0;font-size:15px;">${existing ? 'Edit block' : `Add block (${esc(dateStr)})`}</h3><button type="button" class="gr-btn" id="gr-m-close">Close</button></div>
      <form id="gr-block-form" style="display:flex;flex-direction:column;gap:8px;">
        <div class="gr-field">Drag or click start &amp; end on 24h graph
          <div class="gr-m-tl-wrap">
            <div class="gr-tl-axis">${mTicks}</div>
            <div class="gr-m-tl" id="gr-m-tl">
              ${existingBgBars}
              <div class="gr-m-tl-sel" id="gr-m-tl-sel">
                <span class="gr-m-tl-handle is-l"></span>
                <span class="gr-m-tl-handle is-r"></span>
              </div>
            </div>
            <div class="gr-m-tl-readout tabular" id="gr-m-tl-readout"></div>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <label class="gr-field">From<input class="gr-input" type="time" name="from" id="gr-b-from" required value="${root.GrowthEngine.formatMinsHHMM(startM)}"></label>
          <label class="gr-field">To<input class="gr-input" type="time" name="to" id="gr-b-to" required value="${endM === 1440 ? '00:00' : root.GrowthEngine.formatMinsHHMM(endM)}"></label>
        </div>
        <div class="gr-controls">
          <button type="button" class="gr-btn" id="gr-b-set30">30m</button>
          <button type="button" class="gr-btn" id="gr-b-set1h">1h</button>
          <button type="button" class="gr-btn" id="gr-b-set2h">2h</button>
          <button type="button" class="gr-btn" id="gr-b-plus30">+30m</button>
          <button type="button" class="gr-btn" id="gr-b-last">Start after last</button>
        </div>
        <div class="gr-field">Kind
          <div class="gr-kind-picks">
            <button type="button" class="gr-kind-btn ${curKind === 'productive' ? 'is-selected' : ''}" data-pick-kind="productive">${esc(labels.productive)}</button>
            <button type="button" class="gr-kind-btn ${curKind === 'wasted' ? 'is-selected' : ''}" data-pick-kind="wasted">${esc(labels.wasted)}</button>
            <button type="button" class="gr-kind-btn ${curKind === 'important_lost' ? 'is-selected' : ''}" data-pick-kind="important_lost">${esc(labels.important_lost)}</button>
            <button type="button" class="gr-kind-btn ${curKind === 'sleep' ? 'is-selected' : ''}" data-pick-kind="sleep">Sleep</button>
          </div>
          <input type="hidden" name="kind" value="${esc(curKind)}">
        </div>
        <label class="gr-field">What did you do?<input class="gr-input" name="label" value="${esc(existing ? existing.label : '')}" placeholder="e.g. DSA practice, reels"></label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <label class="gr-field">Link habit<select class="gr-select" name="habitId"><option value="">None</option>${habits.map((h) => `<option value="${esc(h.id)}" ${existing && existing.habitId === h.id ? 'selected' : ''}>${esc(h.title)}</option>`).join('')}</select></label>
          <label class="gr-field">Subject tag<input class="gr-input" name="tag" value="${esc(existing && existing.tag ? existing.tag : '')}" placeholder="e.g. OS, Maths"></label>
        </div>
        <label style="display:inline-flex;align-items:center;gap:6px;font-size:12px;"><input type="checkbox" name="screen" ${existing && existing.screen ? 'checked' : ''}> This was screen time</label>
        <div style="display:flex;justify-content:flex-end;"><button type="submit" class="gr-btn gr-btn-pri">Save block</button></div>
      </form>`, dateStr);

    modal.querySelector('#gr-m-close').onclick = closeModal;
    const fromInp = modal.querySelector('#gr-b-from');
    const toInp = modal.querySelector('#gr-b-to');
    const tlEl = modal.querySelector('#gr-m-tl');
    const selEl = modal.querySelector('#gr-m-tl-sel');
    const readoutEl = modal.querySelector('#gr-m-tl-readout');

    const syncModalTl = () => {
      const s = root.GrowthEngine.parseHHMMToMins(fromInp.value, false);
      const tRaw = root.GrowthEngine.parseHHMMToMins(toInp.value, false);
      if (s === null || tRaw === null) return;
      const t = (tRaw === 0 && s > 0) ? 1440 : tRaw;
      const durM = t > s ? (t - s) : (1440 - s + t);
      const tDisp = t === 1440 ? '24:00' : root.GrowthEngine.formatMinsHHMM(t);
      readoutEl.textContent = `${root.GrowthEngine.formatMinsHHMM(s)} – ${tDisp} · ${root.GrowthEngine.formatMinsDuration(durM)}`;
      if (t >= s) {
        selEl.style.left = `${(s / 1440) * 100}%`;
        selEl.style.width = `${Math.max(1, ((t - s) / 1440) * 100)}%`;
      } else {
        selEl.style.left = `${(s / 1440) * 100}%`;
        selEl.style.width = `${Math.max(1, ((1440 - s) / 1440) * 100)}%`;
      }
    };
    syncModalTl();
    fromInp.addEventListener('input', syncModalTl);
    toInp.addEventListener('input', syncModalTl);

    let dragStartM = null;
    let didDrag = false;
    let clickAnchorM = null;
    const xToMins = (clientX) => {
      const rect = tlEl.getBoundingClientRect();
      const frac = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
      return Math.min(1440, Math.max(0, Math.round((frac * 1440) / 15) * 15));
    };
    const setRange = (s, e) => {
      fromInp.value = root.GrowthEngine.formatMinsHHMM(s === 1440 ? 1425 : s);
      toInp.value = e === 1440 ? '00:00' : root.GrowthEngine.formatMinsHHMM(e);
      syncModalTl();
    };
    tlEl.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      dragStartM = xToMins(ev.clientX);
      didDrag = false;
      tlEl.setPointerCapture && tlEl.setPointerCapture(ev.pointerId);
    });
    tlEl.addEventListener('pointermove', (ev) => {
      if (dragStartM === null) return;
      const curM = xToMins(ev.clientX);
      if (Math.abs(curM - dragStartM) >= 15) {
        didDrag = true;
        clickAnchorM = null;
        setRange(Math.min(dragStartM, curM), Math.max(dragStartM, curM));
      }
    });
    tlEl.addEventListener('pointerup', (ev) => {
      if (dragStartM === null) return;
      const curM = xToMins(ev.clientX);
      if (!didDrag) {
        if (clickAnchorM === null || curM === clickAnchorM) {
          clickAnchorM = curM;
          setRange(curM, Math.min(1440, curM + 60));
          readoutEl.textContent += ' (click end point)';
        } else {
          setRange(Math.min(clickAnchorM, curM), Math.max(clickAnchorM, curM));
          clickAnchorM = null;
        }
      }
      dragStartM = null;
    });

    const setDurFromStart = (mins) => {
      const s = root.GrowthEngine.parseHHMMToMins(fromInp.value, false) || 0;
      const e = s + mins;
      toInp.value = e === 1440 ? '00:00' : root.GrowthEngine.formatMinsHHMM(e % 1440);
      syncModalTl();
    };
    const extendDur = (mins) => {
      const s = root.GrowthEngine.parseHHMMToMins(fromInp.value, false) || 0;
      const tRaw = root.GrowthEngine.parseHHMMToMins(toInp.value, false);
      const curT = (tRaw === null) ? s : ((tRaw === 0 && s > 0) ? 1440 : tRaw);
      const nextT = Math.min(1440, curT + mins);
      toInp.value = nextT === 1440 ? '00:00' : root.GrowthEngine.formatMinsHHMM(nextT % 1440);
      syncModalTl();
    };
    modal.querySelector('#gr-b-set30').onclick = () => setDurFromStart(30);
    modal.querySelector('#gr-b-set1h').onclick = () => setDurFromStart(60);
    modal.querySelector('#gr-b-set2h').onclick = () => setDurFromStart(120);
    modal.querySelector('#gr-b-plus30').onclick = () => extendDur(30);
    modal.querySelector('#gr-b-last').onclick = () => { fromInp.value = root.GrowthEngine.formatMinsHHMM(lastEnd); setDurFromStart(60); };
    modal.querySelectorAll('[data-pick-kind]').forEach((b) => {
      b.onclick = () => {
        modal.querySelectorAll('[data-pick-kind]').forEach((x) => x.classList.remove('is-selected'));
        b.classList.add('is-selected');
        modal.querySelector('input[name="kind"]').value = b.getAttribute('data-pick-kind');
      };
    });
    modal.querySelector('#gr-block-form').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const s = root.GrowthEngine.parseHHMMToMins(fd.get('from'), false);
      const t = root.GrowthEngine.parseHHMMToMins(fd.get('to'), false);
      if (s === null || t === null || s === t) return;
      const segs = root.GrowthEngine.splitBlockAcrossMidnight(dateStr, s, t);
      const hasOverlap = segs.some((sg) => root.GrowthEngine.findOverlaps((data.days && data.days[sg.date]) || {}, sg.start, sg.end, existing ? existing.id : null).length > 0);
      if (hasOverlap) {
        const ok = (root.GateDialog && typeof root.GateDialog.confirm === 'function')
          ? await root.GateDialog.confirm('This overlaps an existing block. Replace the overlapped part?', { title: 'Block overlap' })
          : true;
        if (!ok) return;
      }
      const kind = fd.get('kind');
      const habitId = fd.get('habitId') || null;
      closeModal();
      commit(() => root.GrowthStore.addOrUpdateBlock(dateStr, { id: existing ? existing.id : null, start: s, end: t, kind, label: fd.get('label'), habitId, tag: fd.get('tag'), screen: Boolean(fd.get('screen')) }, { replaceOverlaps: true }));
      if (kind === 'productive' && habitId) {
        const hObj = habits.find((h) => h.id === habitId);
        if (hObj) {
          showGrowthToast(`Stamp "${hObj.title}"?`, root.GrowthEngine.getDayTheme(dateStr), { duration: 6000, undoLabel: 'Stamp', onUndo: () => commit(() => root.GrowthStore.tickHabit(dateStr, habitId, 'done', null), { stampedId: habitId }) });
        }
      }
    };
  }

  function openRenameKindsModal() {
    const data = root.GrowthStore.loadData();
    const labels = (data.settings && data.settings.kindLabels) || { productive: 'Productive', wasted: 'Wasted', important_lost: 'Important, but time lost' };
    const modal = openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;"><h3 style="margin:0;font-size:15px;">Rename Time Labels</h3><button type="button" class="gr-btn" id="gr-m-close">Close</button></div>
      <form id="gr-kinds-form" style="display:flex;flex-direction:column;gap:8px;">
        <label class="gr-field">Green<input class="gr-input" name="productive" required value="${esc(labels.productive)}"></label>
        <label class="gr-field">Red<input class="gr-input" name="wasted" required value="${esc(labels.wasted)}"></label>
        <label class="gr-field">Amber<input class="gr-input" name="important_lost" required value="${esc(labels.important_lost)}"></label>
        <button type="submit" class="gr-btn gr-btn-pri">Save</button>
      </form>`);
    modal.querySelector('#gr-m-close').onclick = closeModal;
    modal.querySelector('#gr-kinds-form').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      closeModal();
      commit(() => root.GrowthStore.updateSettings({ kindLabels: { productive: String(fd.get('productive')).trim(), wasted: String(fd.get('wasted')).trim(), important_lost: String(fd.get('important_lost')).trim() } }));
    };
  }

  let _reportKind = 'month';
  let _reportWeekAnchor = '';

  function openHabitReportCard(kindArg, slideDirArg) {
    const rc = root.AppReportCard;
    if (!rc || typeof rc.openReportCard !== 'function') return;

    const data = root.GrowthStore.loadData();
    const todayStr = root.GrowthEngine.getGrowthDate();
    if (kindArg === 'week' || kindArg === 'month') _reportKind = kindArg;
    const isWeek = _reportKind === 'week';
    const slideDir = typeof slideDirArg === 'number' ? slideDirArg : 0;

    let mk = _monthKey || root.GrowthEngine.getMonthKey(todayStr);
    const addDays = (dStr, delta) => {
      const p = String(dStr || todayStr).split('-').map(Number);
      const dt = new Date(p[0], p[1] - 1, p[2] + delta);
      const yy = dt.getFullYear();
      const mm = dt.getMonth() + 1;
      const dd = dt.getDate();
      return `${yy}-${mm < 10 ? '0' + mm : mm}-${dd < 10 ? '0' + dd : dd}`;
    };
    const mondayOf = (dStr) => {
      const p = String(dStr || todayStr).split('-').map(Number);
      const dt = new Date(p[0], p[1] - 1, p[2]);
      const diff = (dt.getDay() + 6) % 7;
      dt.setDate(dt.getDate() - diff);
      const yy = dt.getFullYear();
      const mm = dt.getMonth() + 1;
      const dd = dt.getDate();
      return `${yy}-${mm < 10 ? '0' + mm : mm}-${dd < 10 ? '0' + dd : dd}`;
    };

    const dates = [];
    let periodName = '';
    let startStr = '';
    let endStr = '';
    let totalDaysCount = 0;

    if (isWeek) {
      if (!_reportWeekAnchor) _reportWeekAnchor = todayStr;
      const monStr = mondayOf(_reportWeekAnchor);
      const sunStr = addDays(monStr, 6);
      startStr = monStr;
      endStr = sunStr;
      for (let i = 0; i < 7; i++) dates.push(addDays(monStr, i));
      totalDaysCount = 7;
      const fmtShort = (s) => {
        const p = s.split('-').map(Number);
        return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      };
      periodName = `${fmtShort(monStr)} – ${fmtShort(sunStr)}`;
      mk = root.GrowthEngine.getMonthKey(monStr);
    } else {
      const [yStr, mStr] = mk.split('-');
      const year = Number(yStr), mIdx = Number(mStr) - 1;
      const daysInMonth = new Date(year, mIdx + 1, 0).getDate();
      periodName = new Date(year, mIdx, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      startStr = `${yStr}-${mStr}-01`;
      endStr = `${yStr}-${mStr}-${daysInMonth < 10 ? '0' + daysInMonth : daysInMonth}`;
      for (let d = 1; d <= daysInMonth; d++) dates.push(`${yStr}-${mStr}-${d < 10 ? '0' + d : d}`);
      totalDaysCount = daysInMonth;
    }

    const { lectureDatesMap, aptLogsMap } = getMaps(_storeRef);

    const habits = (data.habits || [])
      .filter((h) => !h.deletedAt && !h.archivedFrom && !(Array.isArray(h.removedMonths) && h.removedMonths.includes(mk)))
      .sort((a, b) => (a.order || 0) - (b.order || 0));
    const habitNameMap = new Map(habits.map((h) => [String(h.id), h.title]));

    const dayTotals = new Map();
    const subjectTotals = new Map();
    const wkSum = new Array(7).fill(0);
    const wkCnt = new Array(7).fill(0);
    const perHabit = habits.map((h) => ({ h, sched: 0, done: 0 }));

    let totalSecs = 0;
    let totalDone = 0;
    let totalSched = 0;
    let activeDays = 0;
    let goalHitDays = 0;
    let longestStreak = 0;
    let runStreak = 0;
    let bestDay = '';
    let bestDaySecs = 0;
    let wastedMinsTotal = 0;
    let impMinsTotal = 0;
    let sleepMinsTotal = 0;
    let sleepDaysCount = 0;
    let logged24hDays = 0;
    let wastedDaysCount = 0;
    let peakWasteMins = 0;
    let peakWasteDate = '';
    let bestSleepMins = 0;
    let bestSleepDate = '';
    const wastedValsMins = [];
    const sleepValsMins = [];

    dates.forEach((dStr) => {
      if (dStr > todayStr) {
        wastedValsMins.push(0);
        sleepValsMins.push(0);
        return;
      }
      const dow = root.GrowthEngine.getDayOfWeek(dStr);

      let daySched = 0, dayPos = 0;
      perHabit.forEach((ph) => {
        if (!root.GrowthEngine.isHabitScheduledOnDate(ph.h, dStr)) return;
        ph.sched++; daySched++; totalSched++;
        const e = root.GrowthEngine.getEffectiveHabitLog(ph.h, dStr, data.logs, lectureDatesMap, aptLogsMap);
        if (e.status === 'done' || e.status === 'tiny') {
          ph.done++; dayPos++; totalDone++;
          subjectTotals.set(String(ph.h.id), (subjectTotals.get(String(ph.h.id)) || 0) + 3600);
        }
      });

      const dayObj = getDayObj(data, dStr);
      const s24 = dayObj ? root.GrowthEngine.computeDay24hStats(dayObj) : null;
      const dayWasted = (s24 && s24.wastedMins) ? s24.wastedMins : 0;
      const daySleep = (s24 && s24.sleepMins) ? s24.sleepMins : 0;
      wastedValsMins.push(dayWasted);
      sleepValsMins.push(daySleep);
      if (s24 && (s24.productiveMins > 0 || dayWasted > 0 || s24.impMins > 0 || daySleep > 0)) {
        logged24hDays++;
        wastedMinsTotal += dayWasted;
        impMinsTotal += s24.impMins || 0;
        if (dayWasted > 0) wastedDaysCount++;
        if (dayWasted > peakWasteMins) { peakWasteMins = dayWasted; peakWasteDate = dStr; }
        if (daySleep > 0) {
          sleepMinsTotal += daySleep;
          sleepDaysCount++;
          if (daySleep > bestSleepMins) { bestSleepMins = daySleep; bestSleepDate = dStr; }
        }
      }
      const daySecs = (s24 && s24.productiveMins > 0) ? s24.productiveMins * 60 : 0;
      dayTotals.set(dStr, daySecs);
      totalSecs += daySecs;
      if (daySecs > bestDaySecs) { bestDaySecs = daySecs; bestDay = dStr; }
      wkSum[dow] += daySecs;
      wkCnt[dow]++;

      if (dayPos > 0 || daySecs > 0 || (s24 && (s24.sleepMins > 0 || s24.wastedMins > 0 || s24.impMins > 0))) activeDays++;
      if (daySched > 0 && dayPos === daySched) {
        goalHitDays++;
        runStreak++;
        if (runStreak > longestStreak) longestStreak = runStreak;
      } else if (daySched > 0) {
        runStreak = 0;
      }
    });

    const WK_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const WK_SHORT_MON = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const MON_TO_SUN_DOW = [1, 2, 3, 4, 5, 6, 0];
    let bestDow = -1, bestDowAvg = 0;
    for (let i = 0; i < 7; i++) {
      const avg = wkCnt[i] > 0 ? wkSum[i] / wkCnt[i] : 0;
      if (avg > bestDowAvg) { bestDowAvg = avg; bestDow = i; }
    }
    const wkAvgsMonSun = MON_TO_SUN_DOW.map((dow, idx) => ({
      day: WK_SHORT_MON[idx],
      full: WK_FULL[dow],
      avgSecs: wkCnt[dow] > 0 ? Math.round(wkSum[dow] / wkCnt[dow]) : 0,
      isBest: dow === bestDow && bestDowAvg > 0
    }));

    const elapsedDays = Math.max(1, dates.filter((d) => d <= todayStr).length || dates.length);
    const rankedHabits = perHabit.slice().sort((a, b) => b.done - a.done);
    const mostStudied = rankedHabits.length && rankedHabits[0].done > 0
      ? { name: rankedHabits[0].h.title, secs: rankedHabits[0].done * 3600, note: `${rankedHabits[0].done}/${rankedHabits[0].sched} days` }
      : null;
    const neglected = rankedHabits
      .filter((ph) => ph.sched > 0 && ph.done === 0)
      .map((ph) => ph.h.title);

    const goalsArr = (Array.isArray(data.monthly[mk]) ? data.monthly[mk] : []).filter((g) => g && g.title);
    const chaptersCompleted = [];
    goalsArr.forEach((g) => {
      const gp = root.GrowthEngine.getMonthlyGoalProgress(g, data, mk, lectureDatesMap, aptLogsMap);
      if (gp.done) chaptersCompleted.push({ courseId: g.id, abbr: 'GOAL', title: g.title, date: g.doneAt ? String(g.doneAt).slice(0, 10) : todayStr });
    });
    const MILESTONE_LIST = (root.GrowthEngine.MILESTONES || []).map((m) => m.days);
    habits.forEach((h) => {
      const hs = root.GrowthEngine.computeHabitStreak(h, data.logs, todayStr, lectureDatesMap, aptLogsMap);
      const best = Math.max(hs.best || 0, hs.current || 0);
      MILESTONE_LIST.forEach((md) => {
        if (best >= md) {
          chaptersCompleted.push({ courseId: h.id, abbr: `${md}D`, title: `${h.title} (${md}d streak)`, date: todayStr });
        }
      });
    });

    const formatDurationLabel = (secs) => {
      const mins = Math.round((Number(secs) || 0) / 60);
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      if (h > 0 && m > 0) return `${h}h ${m}m`;
      if (h > 0) return `${h}h`;
      return `${m}m`;
    };
    const fmtMins = (mins) => formatDurationLabel((Number(mins) || 0) * 60);
    const formatPrettyDate = (dStr) => {
      const p = String(dStr || '').split('-').map(Number);
      if (p.length !== 3) return dStr;
      return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };
    const habitEngine = {
      formatDurationLabel,
      formatPrettyDate,
      formatHoursCompact: (secs) => `${((Number(secs) || 0) / 3600).toFixed(1)}h`,
      getLedger: () => ({ settings: { minActiveMins: 30, dailyGoalMins: ((data.settings && Number(data.settings.dailyGoalHours)) || 6) * 60 } }),
      computePeriodStats: () => ({ totalSecs: 0, activeDays: 0, goalHitDays: 0, avgSecsPerDay: 0, dayTotals: new Map(), subjectTotals: new Map(), sessions: [] })
    };

    const dailyGoalHours = (data.settings && Number(data.settings.dailyGoalHours)) || 6;
    const gSecs = Math.max(3600, dailyGoalHours * 3600);
    const avgSecsPerDay = elapsedDays > 0 ? Math.round(totalSecs / elapsedDays) : 0;
    const avgPerActiveDay = activeDays > 0 ? Math.round(totalSecs / activeDays) : 0;
    const avgSleepMins = sleepDaysCount > 0 ? Math.round(sleepMinsTotal / sleepDaysCount) : 0;
    const habitPct = totalSched > 0 ? Math.round((totalDone / totalSched) * 100) : 0;
    const goalPct = totalDaysCount > 0 ? Math.round((goalHitDays / totalDaysCount) * 100) : 0;
    const activePct = totalDaysCount > 0 ? Math.round((activeDays / totalDaysCount) * 100) : 0;
    const periodWord = isWeek ? 'week' : 'month';

    const r = {
      kind: isWeek ? 'week' : 'month',
      title: `${isWeek ? 'Weekly' : 'Monthly'} habits report · ${periodName}`,
      todayKey: todayStr,
      stats: {
        period: { start: startStr, end: endStr, dates },
        totalDaysCount,
        totalSecs,
        activeDays,
        goalHitDays,
        avgSecsPerDay,
        avgPerActiveDay,
        bestDay,
        bestDaySecs,
        sessionCount: totalDone,
        priorSecs: 0,
        dayTotals,
        subjectTotals,
        sessions: []
      },
      longestStreak,
      bestWeekday: bestDow >= 0 ? `${WK_FULL[bestDow]} (${formatDurationLabel(bestDowAvg)} avg)` : 'No productive hours yet',
      wkAvgsMonSun,
      elapsedDays,
      lecturesWatched: totalDone,
      lecturesByCourse: {},
      paceTarget: Math.max(1, totalSched),
      dailyLecTarget: habits.length || 1,
      mostStudied,
      neglected,
      chaptersCompleted,
      goalHitDays
    };

    const habitFunLine = habitPct >= 80
      ? `Strong consistency this ${periodWord} — habits and productive rhythm are locked in.`
      : habitPct >= 40
        ? `Steady progress this ${periodWord}. Protect your productive hours and trim wasted time.`
        : `Fresh start — pick one anchor habit and log your 24h blocks daily.`;

    const habitStickers = [
      {
        id: 'streak',
        title: 'Streak Igniter',
        desc: '3+ perfect streak days',
        earned: longestStreak >= 3,
        icon: '<path d="M12 3c2 4 6 5.5 6 10a6 6 0 1 1-12 0c0-2.5 1.3-4.6 3-6 .2 2 1.3 3 2.5 3.3C10.8 7.8 11.2 5 12 3Z"/>',
        tilt: -2.2
      },
      {
        id: 'perfect',
        title: 'Perfect Days',
        desc: '3+ days all habits done',
        earned: goalHitDays >= 3 || goalPct >= 50,
        icon: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><path d="M17.5 6.5L13 11"/>',
        tilt: 1.8
      },
      {
        id: 'allhabits',
        title: 'All Habits Active',
        desc: 'Every habit ticked once',
        earned: habits.length > 0 && neglected.length === 0,
        icon: '<polygon points="12 3 14.9 8.7 21 9.6 16.5 13.9 17.6 20 12 17 6.4 20 7.5 13.9 3 9.6 9.1 8.7 12 3"/>',
        tilt: -1.4
      },
      {
        id: 'lowwaste',
        title: 'Time Guardian',
        desc: 'Less wasted than productive',
        earned: totalSecs > 0 && (wastedMinsTotal * 60) < totalSecs,
        icon: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3Z"/><polyline points="9 12 11 14 15 10"/>',
        tilt: 2.1
      },
      {
        id: 'sleep',
        title: 'Sleep Steady',
        desc: '7h+ avg sleep logged',
        earned: sleepDaysCount > 0 && avgSleepMins >= 420,
        icon: '<path d="M17.5 14.5A6.5 6.5 0 0 1 9.5 6.5a6.5 6.5 0 1 0 8 8Z"/>',
        tilt: -1.9
      },
      {
        id: 'milestone',
        title: 'Milestone Finisher',
        desc: '1+ goal or 7d milestone',
        earned: chaptersCompleted.length >= 1,
        icon: '<path d="M6 4h11a2 2 0 0 1 2 2v14l-7-3.5L5 20V6a2 2 0 0 1 1-2Z"/><polyline points="9 10.5 11.2 12.7 15.5 8.5"/>',
        tilt: 1.5
      }
    ];

    const copy = {
      modalTitle: isWeek ? 'Weekly habits report card' : 'Monthly habits report card',
      eyebrowMonthly: 'Habit Rhythm · Monthly',
      eyebrowWeekly: 'Habit Rhythm · Weekly',
      heroSub: `${habits.length} active ${habits.length === 1 ? 'habit' : 'habits'} · ${dailyGoalHours}h/day productive target`,
      gradeFunLine: habitFunLine,
      scoreLabel: 'Consistency Score',
      mockLoaderLabel: `${totalDone} habit ticks completed`,
      mockLoaderPill: `${totalDone} / ${totalSched}`,
      weeklyStickyNotes: [
        {
          tilt: '-1.6deg',
          title: 'Best Productive Day',
          value: bestDaySecs > 0 ? `${formatPrettyDate(bestDay)} · ${formatDurationLabel(bestDaySecs)}` : 'No productive day yet'
        },
        {
          tilt: '1.2deg',
          title: 'Habits Completed',
          value: `${totalDone} of ${totalSched} ticks (${habitPct}%)`
        },
        {
          tilt: '-0.9deg',
          title: 'Sleep & Wasted',
          value: `${sleepDaysCount > 0 ? fmtMins(avgSleepMins) + ' avg sleep' : 'No sleep'} · ${fmtMins(wastedMinsTotal)} wasted`
        }
      ],
      tile1Label: 'Productive time',
      tile1Sub: `${activeDays} / ${totalDaysCount} logged days (${activePct}%)`,
      tile2Label: 'Habits completed',
      tile2Sub: totalDone >= totalSched && totalSched > 0 ? 'All scheduled habits ticked!' : `${Math.max(0, totalSched - totalDone)} ticks remaining`,
      tile3Label: 'Longest streak',
      tile3Sub: `${goalHitDays} perfect ${goalHitDays === 1 ? 'day' : 'days'} (${goalPct}%)`,
      tile4Label: 'Most productive day',
      rhythmTitle: 'Daily productive rhythm',
      hmTitle: 'Month productive grid',
      donutTitle: 'Habit breakdown',
      donutBadge: 'By ticks',
      donutTotalLabel: `${totalDone}`,
      donutSubLabel: totalDone === 1 ? 'habit tick' : 'habit ticks',
      donutEmptyText: `Tick habits during the ${periodWord} to light up your breakdown wheel.`,
      untouchedTitle: 'Untouched habits',
      allTouchedText: `All habits ticked! Every active habit got logged this ${periodWord}.`,
      highlightTitle: isWeek ? 'Week highlights' : 'Month highlights',
      highlightBadge: `${logged24hDays} ${logged24hDays === 1 ? 'day' : 'days'} 24h logged`,
      highlightRows: [
        {
          label: 'Best productive day',
          val: bestDaySecs > 0 ? `${formatPrettyDate(bestDay)} · ${formatDurationLabel(bestDaySecs)}` : '—',
          ico: '<path d="M6 4h12v5a6 6 0 0 1-12 0V4Z"/><path d="M12 15v4M8 19h8"/>'
        },
        {
          label: 'Avg productive / day',
          val: formatDurationLabel(avgPerActiveDay),
          ico: '<circle cx="12" cy="12" r="8"/><polyline points="12 7 12 12 15.5 14"/>'
        },
        {
          label: 'Perfect habit days',
          val: `${goalHitDays} / ${totalDaysCount} (${habitPct}% ticks)`,
          ico: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>'
        },
        {
          label: 'Wasted & important time',
          val: `${fmtMins(wastedMinsTotal)} wasted · ${fmtMins(impMinsTotal)} imp`,
          ico: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3Z"/>'
        },
        {
          label: 'Sleep total & avg',
          val: sleepDaysCount > 0 ? `${fmtMins(sleepMinsTotal)} · ${fmtMins(avgSleepMins)}/night` : '—',
          ico: '<path d="M17.5 14.5A6.5 6.5 0 0 1 9.5 6.5a6.5 6.5 0 1 0 8 8Z"/>'
        }
      ],
      trophyTitle: 'Goals & milestones',
      trophyEmptyText: 'Complete a monthly goal or reach a habit streak milestone to earn your first trophy.',
      extraCharts: [
        {
          id: 'wasted',
          title: 'Wasted time',
          badge: wastedMinsTotal > 0 ? `${fmtMins(wastedMinsTotal)} total` : `Clean ${periodWord}`,
          kind: 'wasted',
          icon: '<circle cx="12" cy="12" r="9"/><line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/>',
          dates,
          valuesMins: wastedValsMins,
          todayKey: todayStr,
          emptyText: `No wasted time blocks logged this ${periodWord}.`,
          stats: [
            { label: 'Total wasted', value: fmtMins(wastedMinsTotal) },
            { label: 'Avg / logged day', value: logged24hDays > 0 ? fmtMins(Math.round(wastedMinsTotal / logged24hDays)) : '0m' },
            { label: 'Peak day', value: peakWasteMins > 0 ? `${formatPrettyDate(peakWasteDate)} · ${fmtMins(peakWasteMins)}` : '—' }
          ]
        },
        {
          id: 'sleep',
          title: 'Sleep duration',
          badge: sleepDaysCount > 0 ? `${fmtMins(avgSleepMins)} avg` : 'Not logged',
          kind: 'sleep',
          icon: '<path d="M17.5 14.5A6.5 6.5 0 0 1 9.5 6.5a6.5 6.5 0 1 0 8 8Z"/>',
          dates,
          valuesMins: sleepValsMins,
          todayKey: todayStr,
          bandMinMins: 420,
          bandMaxMins: 540,
          emptyText: `Log Sleep blocks in My 24 Hours to see your ${isWeek ? 'weekly' : 'monthly'} sleep rhythm.`,
          stats: [
            { label: 'Total sleep', value: fmtMins(sleepMinsTotal) },
            { label: 'Avg / night', value: sleepDaysCount > 0 ? fmtMins(avgSleepMins) : '—' },
            { label: 'Longest night', value: bestSleepMins > 0 ? `${formatPrettyDate(bestSleepDate)} · ${fmtMins(bestSleepMins)}` : '—' }
          ]
        }
      ],
      stickers: {
        earnedCount: habitStickers.filter((b) => b.earned).length,
        total: habitStickers.length,
        badges: habitStickers
      }
    };

    const prepStart = (_storeRef && _storeRef.state && _storeRef.state.prep_start_date) || '2026-11-01';
    const pageThemeDate = getPageThemeDate(todayStr);
    const dayTheme = root.GrowthEngine.getDayTheme(pageThemeDate, prepStart, (_storeRef && _storeRef.theme) || 'dark');
    const themeVars = `--home-pri:${dayTheme.pri};--home-on:${dayTheme.on};--home-ink:${dayTheme.ink};--home-tint:${dayTheme.tint};--home-line:${dayTheme.line};`;
    const userName = 'Nandini';

    const openAppModal = (title, body, footer, cardClass) => {
      const mc = document.getElementById('modal-container');
      if (!mc) return;
      const cls = cardClass ? `modal-card ${cardClass}` : 'modal-card';
      mc.innerHTML = `<div class="modal-backdrop"><div class="${cls}"><div class="modal-header"><span class="modal-title">${esc(title)}</span>
        <button type="button" class="modal-close-btn" data-action="close-modal" aria-label="Close dialog">&times;</button></div>
        <div class="modal-body">${body}</div>${footer ? `<div class="modal-footer focus-modal-footer">${footer}</div>` : ''}</div></div>`;
    };

    rc.openReportCard({
      r,
      engine: habitEngine,
      gSecs,
      periodName,
      userName,
      themeVars,
      icons: { chevLeft: '‹', chevRight: '›' },
      subjName: (id) => habitNameMap.get(String(id)) || String(id),
      openModal: openAppModal,
      isCurrentPeriod: () => isWeek
        ? mondayOf(_reportWeekAnchor || todayStr) === mondayOf(todayStr)
        : mk === root.GrowthEngine.getMonthKey(todayStr),
      slideDir,
      copy,
      onModeChange: (nextKind) => {
        openHabitReportCard(nextKind === 'week' ? 'week' : 'month', 0);
      },
      onNav: (navKind, dir) => {
        const d = parseInt(dir, 10) || 0;
        if (navKind === 'week') {
          _reportWeekAnchor = addDays(_reportWeekAnchor || todayStr, d * 7);
          openHabitReportCard('week', d);
        } else {
          const cur = (_monthKey || root.GrowthEngine.getMonthKey(todayStr)).split('-').map(Number);
          const dt = new Date(cur[0], cur[1] - 1 + d, 1);
          const yy = dt.getFullYear();
          const mm = dt.getMonth() + 1;
          _monthKey = `${yy}-${mm < 10 ? '0' + mm : mm}`;
          openHabitReportCard('month', d);
        }
      }
    });
  }

  function openMonthlyGoalModal(slotIdx) {
    const data = root.GrowthStore.loadData();
    const monthKey = _monthKey || root.GrowthEngine.getMonthKey(root.GrowthEngine.getGrowthDate());
    const existing = (data.monthly[monthKey] && data.monthly[monthKey][slotIdx]) || { title: '', type: 'yesno', target: 10, habitId: '' };
    const habits = (data.habits || []).filter((h) => !h.deletedAt && !h.archivedFrom);
    const modal = openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;"><h3 style="margin:0;font-size:15px;">Goal #${slotIdx + 1}</h3><button type="button" class="gr-btn" id="gr-m-close">Close</button></div>
      <form id="gr-monthly-form" style="display:flex;flex-direction:column;gap:8px;">
        <label class="gr-field">Title<input class="gr-input" name="title" required value="${esc(existing.title || '')}" placeholder="e.g. Solve 12 full mocks"></label>
        <label class="gr-field">Type<select class="gr-select" name="type"><option value="yesno" ${existing.type === 'yesno' ? 'selected' : ''}>Yes / No</option><option value="number" ${existing.type === 'number' ? 'selected' : ''}>Number</option><option value="habit" ${existing.type === 'habit' ? 'selected' : ''}>Habit</option></select></label>
        <label class="gr-field">Target<input class="gr-input" type="number" min="1" name="target" value="${esc(existing.target || 12)}"></label>
        <label class="gr-field">Habit<select class="gr-select" name="habitId">${habits.map((h) => `<option value="${esc(h.id)}" ${existing.habitId === h.id ? 'selected' : ''}>${esc(h.title)}</option>`).join('')}</select></label>
        <button type="submit" class="gr-btn gr-btn-pri">Save</button>
      </form>`);
    modal.querySelector('#gr-m-close').onclick = closeModal;
    modal.querySelector('#gr-monthly-form').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      closeModal();
      commit(() => root.GrowthStore.saveMonthlyGoal(monthKey, slotIdx, { title: String(fd.get('title') || '').trim(), type: fd.get('type'), target: Math.max(1, Number(fd.get('target')) || 1), habitId: fd.get('type') === 'habit' ? fd.get('habitId') : null }));
    };
  }

  function bindEvents(pane) {
    if (_boundPane !== pane) {
      _boundPane = pane;
      pane.addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-gr-action]');
        if (!btn) {
          if (_openMenuId || _open24hMenu) { _openMenuId = null; _open24hMenu = false; render(_storeRef, _paneRef); }
          return;
        }
        const action = btn.getAttribute('data-gr-action');
        if (!action || action === 'noop') return;
        const data = root.GrowthStore.loadData();
        const todayStr = root.GrowthEngine.getGrowthDate();
        const prepStart = (_storeRef && _storeRef.state && _storeRef.state.prep_start_date) || '2026-11-01';
        const theme = root.GrowthEngine.getDayTheme(getPageThemeDate(todayStr), prepStart, (_storeRef && _storeRef.theme) || 'dark');

        if (action === 'toggle-menu') { const hid = btn.getAttribute('data-habit-id'); _openMenuId = _openMenuId === hid ? null : hid; _open24hMenu = false; _openGoalMenuSlot = null; render(_storeRef, _paneRef); return; }
        if (action === 'toggle-24h-menu') { _open24hMenu = !_open24hMenu; _openMenuId = null; _openGoalMenuSlot = null; render(_storeRef, _paneRef); return; }
        if (action === 'toggle-goal-menu') { const sl = Number(btn.getAttribute('data-slot')); _openGoalMenuSlot = _openGoalMenuSlot === sl ? null : sl; _openMenuId = null; _open24hMenu = false; render(_storeRef, _paneRef); return; }
        _openMenuId = null; _open24hMenu = false; _openGoalMenuSlot = null;

        if (action === 'exit-demo') { if (root.GrowthStore && root.GrowthStore.setDemoMode) root.GrowthStore.setDemoMode(false); render(_storeRef, _paneRef); return; }
        if (action === 'open-report-card') { openHabitReportCard(); return; }
        if (action === 'cal-prev' || action === 'cal-next' || action === 'cal-today') {
          if (action === 'cal-today') _monthKey = root.GrowthEngine.getMonthKey(todayStr);
          else { const [y, m] = _monthKey.split('-').map(Number); const d = new Date(y, m - 1 + (action === 'cal-next' ? 1 : -1), 1); _monthKey = `${d.getFullYear()}-${d.getMonth() + 1 < 10 ? '0' + (d.getMonth() + 1) : d.getMonth() + 1}`; }
          render(_storeRef, _paneRef); return;
        }
        if (action === 'set-tracker-view') { commit(() => root.GrowthStore.updateSettings({ trackerView: btn.getAttribute('data-view') })); return; }
        if (action === 'set-chart-tab') { commit(() => root.GrowthStore.updateSettings({ chartTab: btn.getAttribute('data-tab') })); return; }
        if (action === 'set-chart-mode') { commit(() => root.GrowthStore.updateSettings({ chartHoursMode: btn.getAttribute('data-mode') })); return; }
        if (action === 'set-tm-tab') { commit(() => root.GrowthStore.updateSettings({ timeMapTab: btn.getAttribute('data-tab') })); return; }
        if (action === 'set-tm-kind') { commit(() => root.GrowthStore.updateSettings({ timeMapKind: btn.getAttribute('data-kind') })); return; }
        if (action === 'edit-daily-goal') {
          const cur = (data.settings && Number(data.settings.dailyGoalHours)) || 6;
          const modal = openModal(`
            <div style="display:flex;justify-content:space-between;align-items:center;"><h3 style="margin:0;font-size:15px;">Daily Productive Goal (hours)</h3><button type="button" class="gr-btn" id="gr-m-close">Close</button></div>
            <form id="gr-goal-h-form" style="display:flex;flex-direction:column;gap:8px;">
              <label class="gr-field">Hours per day<input class="gr-input" type="number" min="1" max="16" step="0.5" name="gh" value="${cur}"></label>
              <button type="submit" class="gr-btn gr-btn-pri">Save</button>
            </form>`);
          modal.querySelector('#gr-m-close').onclick = closeModal;
          modal.querySelector('#gr-goal-h-form').onsubmit = (ev) => {
            ev.preventDefault();
            const val = Math.max(1, Math.min(16, Number(new FormData(ev.target).get('gh')) || 6));
            closeModal();
            commit(() => root.GrowthStore.updateSettings({ dailyGoalHours: val }));
          };
          return;
        }
        if (action === 'add-habit') { openHabitModal(null); return; }
        if (action === 'edit-habit') { openHabitModal(btn.getAttribute('data-habit-id')); return; }
        if (action === 'move-habit') { commit(() => root.GrowthStore.moveHabit(btn.getAttribute('data-habit-id'), Number(btn.getAttribute('data-delta')))); return; }
        if (action === 'pause-habit') { commit(() => root.GrowthStore.pauseHabit(btn.getAttribute('data-habit-id'), todayStr, root.GrowthEngine.addDays(todayStr, 6))); return; }
        if (action === 'remove-habit') {
          const hid = btn.getAttribute('data-habit-id');
          const h = (data.habits || []).find((x) => x.id === hid);
          if (!h) return;
          const mk = _monthKey || root.GrowthEngine.getMonthKey(todayStr);
          const ok = (root.GateDialog && typeof root.GateDialog.confirm === 'function')
            ? await root.GateDialog.confirm(`Remove "${h.title}" from ${mk} only? It will stay in other months.`, { title: 'Remove habit for this month', danger: true })
            : true;
          if (!ok) return;
          commit(() => root.GrowthStore.removeHabitForMonth(hid, mk));
          showGrowthToast(`Removed "${h.title}" from ${mk}.`, theme, { duration: 6000, undoLabel: 'Undo', onUndo: () => commit(() => root.GrowthStore.restoreHabitForMonth(hid, mk)) });
          return;
        }
        if (action === 'stamp-today') {
          const hid = btn.getAttribute('data-habit-id');
          const h = (data.habits || []).find((x) => x.id === hid);
          if (!h || root.GrowthEngine.isTimeHabitLocked(h, new Date())) return;
          const cur = (data.logs[todayStr] && data.logs[todayStr][hid]) || {};
          if (cur.status === 'done' || cur.status === 'tiny') commit(() => root.GrowthStore.undoHabit(todayStr, hid));
          else {
            const hhmm = h.type === 'time' ? root.GrowthEngine.formatTimeFromDate(new Date()) : null;
            const st = h.type === 'time' ? root.GrowthEngine.evaluateTimeCutoff(h, hhmm) : 'done';
            commit(() => root.GrowthStore.tickHabit(todayStr, hid, st, hhmm), { stampedId: hid });
          }
          return;
        }
        if (action === 'cycle-cell') {
          const dStr = btn.getAttribute('data-date');
          const hid = btn.getAttribute('data-habit-id');
          const h = (data.habits || []).find((x) => x.id === hid);
          if (h && h.type === 'count') {
            openCounterLogModal(h, dStr, todayStr, theme);
            return;
          }
          if (dStr === todayStr && h && root.GrowthEngine.isTimeHabitLocked(h, new Date())) { showGrowthToast(`${h.title} opens at 7 PM.`, theme); return; }
          const cur = (data.logs[dStr] && data.logs[dStr][hid]) || {};
          const nextSt = (!cur.status || cur.status === 'none') ? 'done' : (cur.status === 'done' ? 'tiny' : 'none');
          commit(() => { if (nextSt === 'none') root.GrowthStore.undoHabit(dStr, hid); else root.GrowthStore.tickHabit(dStr, hid, nextSt, null); }, dStr === todayStr && nextSt !== 'none' ? { stampedId: hid } : {});
          return;
        }
        if (action === '24h-prev' || action === '24h-next' || action === '24h-today') { _active24hDate = action === '24h-today' ? todayStr : root.GrowthEngine.addDays(_active24hDate || todayStr, action === '24h-next' ? 1 : -1); render(_storeRef, _paneRef); return; }
        if (action === 'jump-24h') { _active24hDate = btn.getAttribute('data-date'); render(_storeRef, _paneRef); const sec = pane.querySelector('#gr-24h-sec'); if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
        if (action === 'open-block-modal') { const s = btn.getAttribute('data-start'); const en = btn.getAttribute('data-end'); openBlockModal(_active24hDate || todayStr, null, s !== null ? Number(s) : undefined, en !== null ? Number(en) : undefined); return; }
        if (action === 'open-block-popover') { openBlockPopover(btn, _active24hDate || todayStr, btn.getAttribute('data-block-id')); return; }
        if (action === 'rename-kinds') { openRenameKindsModal(); return; }
    if (action === 'clear-month-data') {
      _open24hMenu = false;
      const mk = _monthKey || root.GrowthEngine.getMonthKey(root.GrowthEngine.getGrowthDate());
      const [yy, mm] = mk.split('-').map(Number);
      const label = new Date(yy, mm - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      const msg = `Delete all habit ticks, 24h blocks, moods, and notes for ${label}? This syncs to the cloud so it won't come back. A local backup copy will be saved first.`;
      const doClear = () => {
        commit(() => root.GrowthStore.clearMonthData(mk));
        showGrowthToast(`Cleared ${label} data (backup saved)`);
      };
      if (root.GateDialog && typeof root.GateDialog.confirm === 'function') {
        root.GateDialog.confirm(msg, { title: `Clear ${label} data`, confirmLabel: 'Clear data', danger: true }).then((ok) => { if (ok) doClear(); });
      } else if (root.confirm(msg)) {
        doClear();
      }
      return;
    }
        if (action === 'set-mood') { commit(() => root.GrowthStore.setMood(_active24hDate || todayStr, Number(btn.getAttribute('data-val')))); return; }
        if (action === 'edit-monthly') { openMonthlyGoalModal(Number(btn.getAttribute('data-slot'))); return; }
        if (action === 'remove-monthly') { commit(() => root.GrowthStore.clearMonthlyGoal(_monthKey, Number(btn.getAttribute('data-slot')))); return; }
        if (action === 'toggle-monthly-yesno') { const s = Number(btn.getAttribute('data-slot')); const g = data.monthly[_monthKey] && data.monthly[_monthKey][s]; if (g) { const nowDone = !g.doneAt; _justCompletedGoalSlot = nowDone ? s : null; commit(() => root.GrowthStore.saveMonthlyGoal(_monthKey, s, { doneAt: g.doneAt ? null : new Date().toISOString() })); } return; }
        if (action === 'step-monthly') { const s = Number(btn.getAttribute('data-slot')); const d = Number(btn.getAttribute('data-delta')) || 1; const g = data.monthly[_monthKey] && data.monthly[_monthKey][s]; if (g) { const tgt = Number(g.target) || 1; const prev = Number(g.progress) || 0; const np = Math.max(0, prev + d); _justCompletedGoalSlot = (prev < tgt && np >= tgt) ? s : null; commit(() => root.GrowthStore.saveMonthlyGoal(_monthKey, s, { progress: np, doneAt: np >= tgt ? (g.doneAt || new Date().toISOString()) : null })); } }
      });

      pane.addEventListener('pointermove', (e) => {
        const el = e.target.closest('[data-gr-tip]');
        if (el) showChartTooltip(e.clientX, e.clientY, el.getAttribute('data-gr-tip'));
        else hideChartTooltip();
      });
      pane.addEventListener('pointerleave', () => hideChartTooltip());

      // Interactive 24h timeline graph drag-to-select or click-gap (00:00 to 24:00)
      let _tlDragStartM = null;
      let _tlTrackEl = null;
      let _tlGapHit = null;
      const getTlMin = (track, clientX) => {
        const r = track.getBoundingClientRect();
        const f = Math.max(0, Math.min(1, (clientX - r.left) / Math.max(1, r.width)));
        return Math.min(1440, Math.max(0, Math.round((f * 1440) / 15) * 15));
      };
      const updateTlSel = (track, s, e) => {
        const sel = track.querySelector('#gr-tl-sel');
        const lbl = track.querySelector('#gr-tl-sel-lbl');
        if (!sel) return;
        sel.hidden = false;
        sel.style.left = `${(s / 1440) * 100}%`;
        sel.style.width = `${Math.max(1, ((e - s) / 1440) * 100)}%`;
        if (lbl) lbl.textContent = `${root.GrowthEngine.formatMinsHHMM(s)}–${e === 1440 ? '24:00' : root.GrowthEngine.formatMinsHHMM(e)}`;
      };
      pane.addEventListener('pointerdown', (e) => {
        const track = e.target.closest('#gr-tl-track');
        if (!track || e.target.closest('.gr-tl-block')) return;
        e.preventDefault();
        _tlTrackEl = track;
        _tlGapHit = e.target.closest('.gr-tl-gap');
        _tlDragStartM = getTlMin(track, e.clientX);
        track.setPointerCapture && track.setPointerCapture(e.pointerId);
      });
      pane.addEventListener('pointermove', (e) => {
        if (_tlDragStartM === null || !_tlTrackEl) return;
        const cur = getTlMin(_tlTrackEl, e.clientX);
        if (Math.abs(cur - _tlDragStartM) >= 15) {
          _tlGapHit = null;
          updateTlSel(_tlTrackEl, Math.min(_tlDragStartM, cur), Math.max(_tlDragStartM, cur));
        }
      });
      pane.addEventListener('pointerup', (e) => {
        if (_tlDragStartM === null || !_tlTrackEl) return;
        const cur = getTlMin(_tlTrackEl, e.clientX);
        const sel = _tlTrackEl.querySelector('#gr-tl-sel');
        if (sel) sel.hidden = true;
        let s = Math.min(_tlDragStartM, cur);
        let en = Math.max(_tlDragStartM, cur);
        if (_tlGapHit && Math.abs(cur - _tlDragStartM) < 15) {
          s = Number(_tlGapHit.getAttribute('data-start'));
          en = Number(_tlGapHit.getAttribute('data-end'));
        } else if (en - s < 15) {
          en = Math.min(1440, s + 60);
        }
        _tlDragStartM = null;
        _tlTrackEl = null;
        _tlGapHit = null;
        const todayStr = root.GrowthEngine.getGrowthDate();
        openBlockModal(_active24hDate || todayStr, null, s === 1440 ? 1380 : s, en);
      });

      if (typeof ResizeObserver === 'function') {
        _resizeObserver = new ResizeObserver(() => { drawFlowArrows(); drawAnalyticsCharts(); });
        _resizeObserver.observe(pane);
      } else if (typeof window !== 'undefined') {
        window.addEventListener('resize', () => { drawFlowArrows(); drawAnalyticsCharts(); });
      }
    }

    if (!_timersBound && typeof document !== 'undefined') {
      _timersBound = true;
      const checkRollover = () => {
        if (_paneRef) _paneRef.classList.toggle('gr-tab-hidden', Boolean(document.hidden));
        const curDate = root.GrowthEngine.getGrowthDate();
        if (_paneRef && _paneRef.classList.contains('active') && _lastRenderedDate && curDate !== _lastRenderedDate) render(_storeRef, _paneRef);
      };
      setInterval(checkRollover, 60000);
      document.addEventListener('visibilitychange', checkRollover);
      root.addEventListener('growth:changed', () => {
        if (_suppressAutoRender) return;
        if (_paneRef && _paneRef.classList.contains('active')) render(_storeRef, _paneRef);
      });
    }
  }

  function getTodayBadgeText(store) {
    if (!root.GrowthStore || !root.GrowthEngine) return '';
    const todayStr = root.GrowthEngine.getGrowthDate();
    const data = root.GrowthStore.loadData();
    const { lectureDatesMap, aptLogsMap } = getMaps(store);
    const scheduled = (data.habits || []).filter((h) => root.GrowthEngine.isHabitScheduledOnDate(h, todayStr));
    if (scheduled.length === 0) return '';
    let done = 0;
    for (let i = 0; i < scheduled.length; i++) {
      const e = root.GrowthEngine.getEffectiveHabitLog(scheduled[i], todayStr, data.logs, lectureDatesMap, aptLogsMap);
      if (e.status === 'done' || e.status === 'tiny') done++;
    }
    return `${done}/${scheduled.length}`;
  }

  return {
    render,
    getTodayBadgeText
  };
}));
