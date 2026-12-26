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
    sunrise:    '<path d="M12 2v4M4.93 10.93l2.83 2.83M2 18h20M19.07 10.93l-2.83 2.83M17 18a5 5 0 0 0-10 0"/>',
    moon:       '<path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/>',
    dumbbell:   '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
    droplet:    '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>',
    footprints: '<path d="M7 14c-1.5 0-2.5-1.5-2.5-4s1-5 2.5-5 2.5 2.5 2.5 5-1 4-2.5 4zM17 19c-1.5 0-2.5-1.5-2.5-4s1-5 2.5-5 2.5 2.5 2.5 5-1 4-2.5 4z"/>',
    book:       '<path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/>',
    phoneoff:   '<path d="M10.5 3h5a2 2 0 0 1 2 2v9M17.5 18.5v.5a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2V7M2 2l20 20"/>',
    feather:    '<path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5zM16 8L2 22M17.5 15H9"/>',
    stretch:    '<circle cx="12" cy="5" r="2"/><path d="M7 11l5-2 5 2M12 9v7l-3 5M12 16l3 5"/>',
    spark:      '<path d="M12 3l2.2 5.3L19.5 10l-5.3 2.2L12 17.5l-2.2-5.3L4.5 10l5.3-2.2z"/>',
    heart:      '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/>',
    clock:      '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    target:     '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    flame:      '<path d="M12 2c.5 4-3 6-3 10a4 4 0 0 0 8 0c0-3-2-5-2-8-1 1-2 2-3-2z"/>',
    shield:     '<path d="M12 2l7 3v6c0 5-3.5 9-7 11-3.5-2-7-6-7-11V5z"/>',
    trophy:     '<path d="M6 4h12v5a6 6 0 0 1-12 0zM6 6H3v2a3 3 0 0 0 3 3M18 6h3v2a3 3 0 0 1-3 3M12 15v5M8 20h8"/>'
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
  let _justStampedId = null;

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

  function applyThemeVars(el, theme) {
    if (!el || !theme) return;
    el.style.setProperty('--home-pri', theme.pri);
    el.style.setProperty('--home-on', theme.on);
    el.style.setProperty('--home-ink', theme.ink);
    el.style.setProperty('--home-tint', theme.tint);
    el.style.setProperty('--home-line', theme.line);
    el.style.setProperty('--home-grad', theme.grad);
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
    const habits = (data.habits || []).filter((h) => !h.deletedAt && !h.archivedFrom).sort((a, b) => (a.order || 0) - (b.order || 0));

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
          if (isFuture) cls = 'is-future';
          else if (e.status === 'done') cls = 'is-done';
          else if (e.status === 'tiny') cls = 'is-tiny';
          else if (sched && dStr < todayStr) cls = 'is-missed';

          return `<td class="${weekSep} ${isToday ? 'gr-is-today-col' : ''}">
            <button type="button" class="gr-dot-btn ${cls}"
              data-gr-action="${(isFuture || h.autoType) ? 'noop' : 'cycle-cell'}"
              data-date="${dStr}" data-habit-id="${esc(h.id)}"
              title="${esc(h.title)} · ${dStr}: ${esc(e.status)}"
              aria-label="${esc(h.title)} ${dStr}" ${isFuture ? 'disabled' : ''}></button>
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
    const dayObj = (data.days && data.days[dateStr]) || { blocks: {}, mood: null };
    const s24 = root.GrowthEngine.computeDay24hStats(dayObj);
    const labels = (data.settings && data.settings.kindLabels) || { productive: 'Productive', wasted: 'Wasted', important_lost: 'Important, but time lost' };
    const dur = root.GrowthEngine.formatMinsDuration;
    const kindIcon = { productive: 'spark', wasted: 'clock', important_lost: 'target', sleep: 'moon' };

    const pPct = (s24.productiveMins / 1440) * 100;
    const wPct = (s24.wastedMins / 1440) * 100;
    const iPct = (s24.importantLostMins / 1440) * 100;
    const sPct = (s24.sleepMins / 1440) * 100;

    const nodesHtml = s24.blocks.map((b, idx) => `
      <button type="button" class="gr-flow-node kind-${esc(b.kind)}"
        data-gr-action="open-block-popover" data-block-id="${esc(b.id)}" data-idx="${idx}">
        <span class="gr-flow-time">${svgIcon(kindIcon[b.kind] || 'clock', 11)} ${root.GrowthEngine.formatMinsHHMM(b.start)}–${root.GrowthEngine.formatMinsHHMM(b.end)} · ${dur(b.end - b.start)}</span>
        <span class="gr-flow-label">${esc(b.label || labels[b.kind] || b.kind)}</span>
      </button>`).join('');

    return `
      <section class="gr-card" id="gr-24h-sec" aria-label="My 24 Hours">
        <div class="gr-sec-head">
          <div class="gr-sec-left">
            <h2 class="gr-sec-title">My 24 Hours · ${esc(formatReadableDay(dateStr))}</h2>
            <span class="gr-sec-hint">Click any block for details, or + gap to fill</span>
          </div>
          <div class="gr-controls">
            <button type="button" class="gr-btn" data-gr-action="24h-prev" aria-label="Previous day">&lt;</button>
            <button type="button" class="gr-btn" data-gr-action="24h-today">Today</button>
            <button type="button" class="gr-btn" data-gr-action="24h-next" aria-label="Next day">&gt;</button>
            <button type="button" class="gr-btn gr-btn-pri" data-gr-action="open-block-modal">+ Add block</button>
            <div class="gr-menu-wrap">
              <button type="button" class="gr-btn" data-gr-action="toggle-24h-menu" aria-label="24h options">⋯</button>
              ${_open24hMenu ? `<div class="gr-menu-pop"><button type="button" class="gr-menu-item" data-gr-action="rename-kinds">Rename labels</button></div>` : ''}
            </div>
          </div>
        </div>

        <div class="gr-totals-line">
          <span><span style="color:var(--cal-active-ink);">●</span> ${dur(s24.productiveMins)} ${esc(labels.productive.toLowerCase())}</span>
          <span><span style="color:var(--cal-missed-ink);">●</span> ${dur(s24.wastedMins)} ${esc(labels.wasted.toLowerCase())}</span>
          <span><span style="color:var(--cal-exam-ink);">●</span> ${dur(s24.importantLostMins)} ${esc(labels.important_lost.toLowerCase())}</span>
          <span>◌ ${dur(s24.sleepMins)} sleep</span>
          <span style="color:var(--text-muted);">· ${dur(s24.unloggedMins)} unlogged</span>
        </div>

        <div class="gr-prop-strip" aria-hidden="true">
          ${pPct > 0 ? `<span style="width:${pPct.toFixed(2)}%;background:var(--cal-active-ink);"></span>` : ''}
          ${wPct > 0 ? `<span style="width:${wPct.toFixed(2)}%;background:var(--cal-missed-ink);"></span>` : ''}
          ${iPct > 0 ? `<span style="width:${iPct.toFixed(2)}%;background:var(--cal-exam-ink);"></span>` : ''}
          ${sPct > 0 ? `<span style="width:${sPct.toFixed(2)}%;background:var(--text-muted);opacity:0.4;"></span>` : ''}
        </div>

        <div class="gr-flow-stage" id="gr-flow-stage">
          <div class="gr-flow-inner" id="gr-flow-inner">
            <svg class="gr-flow-svg" id="gr-flow-svg" aria-hidden="true"></svg>
            <div class="gr-flow-grid" id="gr-flow-grid">
              ${nodesHtml || `<button type="button" class="gr-flow-node kind-sleep" data-gr-action="open-block-modal" data-start="0" data-end="360"><span class="gr-flow-time">No blocks yet</span><span class="gr-flow-label">+ Log your first block</span></button>`}
            </div>
            <div id="gr-flow-gaps"></div>
          </div>
        </div>
      </section>`;
  }

  function drawFlowArrows() {
    if (!_paneRef || !_storeRef) return;
    const stage = _paneRef.querySelector('#gr-flow-inner') || _paneRef.querySelector('#gr-flow-stage');
    const grid = _paneRef.querySelector('#gr-flow-grid');
    const svg = _paneRef.querySelector('#gr-flow-svg');
    const gapsHost = _paneRef.querySelector('#gr-flow-gaps');
    if (!stage || !grid || !svg || !gapsHost) return;

    const nodes = Array.from(grid.querySelectorAll('[data-block-id]'));
    svg.innerHTML = '';
    gapsHost.innerHTML = '';
    if (nodes.length < 2) return;

    const data = root.GrowthStore.loadData();
    const dateStr = _active24hDate || root.GrowthEngine.getGrowthDate();
    const blocks = root.GrowthEngine.getActiveBlocks(data.days && data.days[dateStr]);
    const sr = stage.getBoundingClientRect();
    if (!sr.width) return;

    const defs = '<defs><marker id="gr-arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M2 2 L8 5 L2 8" fill="none" stroke="var(--home-pri)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>';
    let paths = '';

    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i].getBoundingClientRect();
      const b = nodes[i + 1].getBoundingClientRect();
      const sameRow = Math.abs(a.top - b.top) < 20;

      let mx = 0, my = 0;
      if (sameRow) {
        const x1 = a.right - sr.left + 3;
        const y1 = a.top + a.height / 2 - sr.top;
        const x2 = b.left - sr.left - 4;
        const y2 = b.top + b.height / 2 - sr.top;
        mx = (x1 + x2) / 2;
        my = y1;
        paths += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="var(--home-pri)" stroke-opacity="0.55" stroke-width="1.5" marker-end="url(#gr-arr)"/>`;
      } else {
        // Clean short wrap indicator at end of row & start of next row (no long cross-screen line)
        const ax = a.right - sr.left + 3;
        const ay = a.top + a.height / 2 - sr.top;
        const bx = b.left - sr.left - 4;
        const by = b.top + b.height / 2 - sr.top;
        mx = (a.left + a.width / 2 - sr.left);
        my = (a.bottom + b.top) / 2 - sr.top;
        paths += `<path d="M${ax.toFixed(1)} ${ay.toFixed(1)} q 8 0 8 10" fill="none" stroke="var(--home-pri)" stroke-opacity="0.45" stroke-width="1.4" stroke-dasharray="3 3"/>`;
        paths += `<path d="M${(bx - 12).toFixed(1)} ${(by - 8).toFixed(1)} q 0 8 10 8" fill="none" stroke="var(--home-pri)" stroke-opacity="0.55" stroke-width="1.4" marker-end="url(#gr-arr)"/>`;
      }

      const b1 = blocks[i];
      const b2 = blocks[i + 1];
      if (b1 && b2 && b2.start > b1.end) {
        const gapMins = b2.start - b1.end;
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'gr-gap-chip';
        chip.setAttribute('data-gr-action', 'open-block-modal');
        chip.setAttribute('data-start', String(b1.end));
        chip.setAttribute('data-end', String(b2.start));
        chip.style.left = `${mx.toFixed(1)}px`;
        chip.style.top = `${my.toFixed(1)}px`;
        chip.textContent = `+${root.GrowthEngine.formatMinsDuration(gapMins)}`;
        gapsHost.appendChild(chip);
      }
    }
    svg.innerHTML = defs + paths;
  }

  function renderAnalyticsRow(data, monthKey, daysInMonth, todayStr, active24hDate) {
    const [yStr, mStr] = monthKey.split('-');
    const tab = (data.settings && data.settings.chartTab) || 'hours';
    const mode = (data.settings && data.settings.chartHoursMode) === 'subject' ? 'subject' : 'kind';
    const labels = (data.settings && data.settings.kindLabels) || { productive: 'Productive', wasted: 'Wasted', important_lost: 'Important, but time lost' };

    // Takeaways computed from data
    const dayBlocks = root.GrowthEngine.getActiveBlocks(data.days && data.days[active24hDate]);
    const dayStats24 = root.GrowthEngine.computeDay24hStats(data.days && data.days[active24hDate]);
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

    let totalMonthProd = 0, totalMonthDays = 0;
    const isDemo = Boolean(root.GrowthStore.isDemoMode && root.GrowthStore.isDemoMode());
    const subjTags = new Set();
    for (let d = 1; d <= daysInMonth; d++) {
      const dStr = `${yStr}-${mStr}-${d < 10 ? '0' + d : d}`;
      if (!isDemo && dStr > todayStr) continue;
      const s = root.GrowthEngine.computeDay24hStats(data.days && data.days[dStr]);
      if (s.blocks.length > 0) {
        totalMonthDays++;
        totalMonthProd += s.productiveMins;
        Object.keys(s.byTag).forEach((t) => subjTags.add(t));
      }
    }
    const avgProdStr = totalMonthDays > 0 ? root.GrowthEngine.formatMinsDuration(Math.round(totalMonthProd / totalMonthDays)) : '0m';
    const goalH = (data.settings && Number(data.settings.dailyGoalHours)) || 6;
    const monthTakeaway = totalMonthDays === 0 ? 'Log blocks to see monthly trends.' : `Avg ${avgProdStr} productive/day across ${totalMonthDays} logged day(s)`;

    let monthLegend = '';
    if (tab === 'hours') {
      if (mode === 'kind') {
        monthLegend = `
          <span class="gr-leg-item"><span class="gr-leg-dot" style="background:var(--cal-active-ink);"></span>${esc(labels.productive)}</span>
          <span class="gr-leg-item"><span class="gr-leg-dot" style="background:var(--cal-exam-ink);"></span>${esc(labels.important_lost)}</span>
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
      const blocks = root.GrowthEngine.getActiveBlocks(data.days && data.days[dStr]);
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
      const col = tmKind === 'productive' ? 'var(--cal-active-ink)' : 'var(--cal-missed-ink)';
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
        const blocks = root.GrowthEngine.getActiveBlocks(data.days && data.days[dStr]);
        const segs = blocks.map((b) => {
          const l = (b.start / 1440) * 100;
          const w = ((b.end - b.start) / 1440) * 100;
          const bg = b.kind === 'productive' ? 'var(--cal-active-ink)' : (b.kind === 'wasted' ? 'var(--cal-missed-ink)' : (b.kind === 'important_lost' ? 'var(--cal-exam-ink)' : 'var(--text-muted)'));
          return `<span style="position:absolute;top:0;bottom:0;left:${l.toFixed(1)}%;width:${w.toFixed(1)}%;background:${bg};opacity:${b.kind === 'sleep' ? 0.22 : 0.78};"></span>`;
        }).join('');
        ribbonRows.push(`<div class="gr-ribbon-row" data-gr-action="jump-24h" data-date="${dStr}"><span class="gr-ribbon-lbl">${(d === 1 || d % 5 === 0) ? d : ''}</span><div class="gr-ribbon-track" title="${dStr}">${segs}</div></div>`);
      }
      timeMapBody = `<div class="gr-ribbon-hdr"><span>12a</span><span>6a</span><span>12p</span><span>6p</span><span></span></div><div class="gr-ribbon-rows">${ribbonRows.join('') || '<span class="gr-sec-hint">No days yet.</span>'}</div>`;
    }

    return `
      <div class="gr-analytics-row">
        <section class="gr-card" aria-label="Day Rhythm">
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
          <div class="gr-chart-legend">
            <span class="gr-leg-item"><span class="gr-leg-dot" style="background:var(--cal-active-ink);"></span>Productive</span>
            <span class="gr-leg-item"><span class="gr-leg-dot" style="background:var(--cal-exam-ink);"></span>Important</span>
            <span class="gr-leg-item"><span class="gr-leg-dot" style="background:var(--cal-missed-ink);"></span>Wasted</span>
            <span class="gr-leg-item"><span class="gr-leg-dot" style="background:var(--text-muted);opacity:0.4;"></span>Sleep</span>
          </div>
          <div class="gr-timemap-doodle" aria-hidden="true">
            <svg class="gr-timemap-doodle-svg" viewBox="0 0 360 80" preserveAspectRatio="xMidYMid meet" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <!-- Baseline & subtle rhythm grid -->
              <line x1="20" y1="64" x2="340" y2="64" opacity="0.4"/>
              <path d="M20 61 v6 M100 61 v6 M180 61 v6 M260 61 v6 M340 61 v6" opacity="0.45"/>
              <line x1="20" y1="36" x2="340" y2="36" stroke-dasharray="3 4" opacity="0.2"/>
              <!-- Soft tinted area under the 24h focus wave -->
              <path d="M24 64 L24 58 C56 58, 72 22, 106 24 C136 26, 150 48, 180 42 C210 36, 224 14, 256 18 C288 22, 304 54, 336 56 L336 64 Z" fill="var(--home-tint)" stroke="none"/>
              <!-- Self-drawing 24h rhythm wave -->
              <path class="gr-doodle-trend" pathLength="1" d="M24 58 C56 58, 72 22, 106 24 C136 26, 150 48, 180 42 C210 36, 224 14, 256 18 C288 22, 304 54, 336 56" stroke-width="2"/>
              <!-- Peak markers -->
              <g class="gr-doodle-dot">
                <circle cx="106" cy="24" r="3" fill="var(--bg)"/>
                <circle cx="180" cy="42" r="2.5" fill="var(--bg)"/>
                <circle cx="256" cy="18" r="3" fill="var(--bg)"/>
              </g>
              <!-- Scanning playhead line -->
              <g transform="translate(24, 0)">
                <g class="gr-doodle-playhead">
                  <line x1="0" y1="12" x2="0" y2="64" stroke-dasharray="2 3" opacity="0.7"/>
                  <circle cx="0" cy="64" r="3" fill="var(--home-pri)"/>
                </g>
              </g>
            </svg>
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
          ${moodPickerHtml}
          <div class="gr-chart-host" id="gr-month-chart-host"></div>
          <div class="gr-chart-legend">${monthLegend}</div>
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
          ${timeMapBody}
          ${tmTab === 'heatmap' ? `<div class="gr-timemap-doodle" aria-hidden="true">
            <svg class="gr-timemap-doodle-svg" viewBox="0 0 360 80" preserveAspectRatio="xMidYMid meet" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <!-- Axes & subtle horizontal gridlines -->
              <path d="M24 10 V68 H344" opacity="0.45"/>
              <line x1="24" y1="48" x2="344" y2="48" stroke-dasharray="3 4" opacity="0.22"/>
              <line x1="24" y1="28" x2="344" y2="28" stroke-dasharray="3 4" opacity="0.22"/>
              <!-- Rising bar chart -->
              <rect class="gr-doodle-bar" x="42"  y="46" width="24" height="22" rx="4" fill="var(--home-tint)" style="animation-delay:0s"/>
              <rect class="gr-doodle-bar" x="86"  y="38" width="24" height="30" rx="4" fill="var(--home-tint)" style="animation-delay:0.12s"/>
              <rect class="gr-doodle-bar" x="130" y="42" width="24" height="26" rx="4" fill="var(--home-tint)" style="animation-delay:0.24s"/>
              <rect class="gr-doodle-bar" x="174" y="28" width="24" height="40" rx="4" fill="var(--home-tint)" style="animation-delay:0.36s"/>
              <rect class="gr-doodle-bar" x="218" y="33" width="24" height="35" rx="4" fill="var(--home-tint)" style="animation-delay:0.48s"/>
              <rect class="gr-doodle-bar" x="262" y="21" width="24" height="47" rx="4" fill="var(--home-tint)" style="animation-delay:0.6s"/>
              <rect class="gr-doodle-bar" x="306" y="14" width="24" height="54" rx="4" fill="var(--home-tint)" style="animation-delay:0.72s"/>
              <!-- Trend line drawing across bar peaks -->
              <path class="gr-doodle-trend" pathLength="1" d="M54 40 L98 32 L142 36 L186 22 L230 27 L274 15 L318 8" stroke-width="1.75"/>
              <g class="gr-doodle-dot">
                <circle cx="54"  cy="40" r="2.8" fill="var(--bg)"/>
                <circle cx="98"  cy="32" r="2.8" fill="var(--bg)"/>
                <circle cx="142" cy="36" r="2.8" fill="var(--bg)"/>
                <circle cx="186" cy="22" r="2.8" fill="var(--bg)"/>
                <circle cx="230" cy="27" r="2.8" fill="var(--bg)"/>
                <circle cx="274" cy="15" r="2.8" fill="var(--bg)"/>
                <circle cx="318" cy="8"  r="2.8" fill="var(--bg)"/>
              </g>
            </svg>
          </div>` : ''}
        </section>
      </div>`;
  }

  function renderMilestones(data, todayStr, lectureDatesMap, aptLogsMap) {
    const list = root.GrowthEngine.MILESTONES || [];
    const habits = (data.habits || [])
      .filter((h) => !h.deletedAt && !h.archivedFrom)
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
            <span class="gr-sec-hint">Small habits → Big changes · 1 Week to 3 Months</span>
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
      </section>`;
  }

  function renderMonthlyGoals(data, monthKey, lectureDatesMap, aptLogsMap) {
    const slots = Array.isArray(data.monthly[monthKey]) ? data.monthly[monthKey] : [null, null, null];
    const [yStr, mStr] = monthKey.split('-');
    const monthTitle = new Date(Number(yStr), Number(mStr) - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    let doneGoals = 0;
    let totalGoals = 0;
    const boxes = [0, 1, 2].map((idx) => {
      const g = slots[idx];
      if (!g || !g.title) {
        return `<div class="gr-goal-box is-empty">
          <div class="gr-goal-empty-inner">
            <span class="gr-goal-slot-num">#${idx + 1}</span>
            <span class="gr-sec-hint">Empty goal slot</span>
          </div>
          <button type="button" class="gr-btn gr-btn-pri" data-gr-action="edit-monthly" data-slot="${idx}">+ Add goal</button>
        </div>`;
      }
      totalGoals++;
      const p = root.GrowthEngine.getMonthlyGoalProgress(g, data, monthKey, lectureDatesMap, aptLogsMap);
      if (p.done) doneGoals++;
      const frac = Math.max(0, Math.min(1, p.pct / 100));
      const typeLabel = g.type === 'habit' ? 'Habit-linked' : (g.type === 'number' ? 'Target' : 'Checklist');
      const rem = Math.max(0, p.target - p.current);
      const statusText = p.done ? 'Completed' : `${rem} left`;
      return `<div class="gr-goal-box ${p.done ? 'is-done' : ''}">
        <div class="gr-goal-head">
          <div class="gr-goal-title-wrap">
            <div class="gr-goal-badges">
              <span class="gr-goal-chip">${typeLabel}</span>
              <span class="gr-goal-status ${p.done ? 'is-done' : ''}">${statusText}</span>
            </div>
            <strong class="gr-goal-title">${esc(g.title)}</strong>
          </div>
          <div class="gr-goal-ring-wrap" aria-hidden="true">
            <svg viewBox="0 0 48 48" class="gr-goal-ring-svg">
              <circle cx="24" cy="24" r="20" class="gr-ms-ring-track"/>
              <circle cx="24" cy="24" r="20" class="gr-ms-ring-fill" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${(1 - frac).toFixed(3)}"/>
            </svg>
            <span class="gr-goal-ring-txt tabular">${p.done ? '✓' : `${p.pct}%`}</span>
          </div>
        </div>
        <div class="gr-goal-bar-row">
          <div class="gr-goal-bar-track"><div class="gr-goal-bar-fill" style="width:${p.pct}%"></div></div>
          <span class="gr-goal-frac tabular">${p.current}/${p.target}</span>
        </div>
        <div class="gr-controls" style="justify-content:space-between;">
          <div class="gr-controls">
            ${g.type === 'yesno' ? `<button type="button" class="gr-btn ${p.done ? '' : 'gr-btn-pri'}" data-gr-action="toggle-monthly-yesno" data-slot="${idx}">${p.done ? 'Undo' : 'Done'}</button>` : ''}
            ${g.type === 'number' ? `<button type="button" class="gr-btn gr-btn-pri" data-gr-action="step-monthly" data-slot="${idx}" data-delta="1">+1</button><button type="button" class="gr-btn" data-gr-action="step-monthly" data-slot="${idx}" data-delta="-1">-1</button>` : ''}
            <button type="button" class="gr-btn" data-gr-action="edit-monthly" data-slot="${idx}">Edit</button>
          </div>
          <button type="button" class="gr-btn gr-btn-danger" data-gr-action="remove-monthly" data-slot="${idx}" aria-label="Remove goal">×</button>
        </div>
      </div>`;
    }).join('');

    return `
      <section class="gr-card" aria-label="3 Goals for the Month">
        <div class="gr-sec-head">
          <div class="gr-sec-left">
            <h2 class="gr-sec-title">Monthly Goals · ${esc(monthTitle)}</h2>
            <span class="gr-sec-hint">${doneGoals}/${totalGoals || 3} achieved</span>
          </div>
        </div>
        <div class="gr-goals-grid">${boxes}</div>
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
    applyThemeVars(pane, dayTheme);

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
        ${renderMonthlyGoals(data, _monthKey, lectureDatesMap, aptLogsMap)}
        ${renderMilestones(data, todayStr, lectureDatesMap, aptLogsMap)}
      </div>`;

    _justStampedId = null;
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
        <rect width="6" height="6" fill="var(--cal-exam-ink)" fill-opacity="0.18"/>
        <circle cx="3" cy="3" r="1.1" fill="var(--cal-exam-ink)" fill-opacity="0.85"/>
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
      const dayBlocks = root.GrowthEngine.getActiveBlocks(data.days && data.days[active24hDate]);
      if (dayBlocks.length === 0) {
        dayHost.innerHTML = renderEmptyChartDoodle(W, H);
      } else {
        const padL = 32, padR = 8, padT = 10, padB = 22;
        const pW = W - padL - padR, pH = H - padT - padB;
        const step = pW / 24;
        const grid = [0, 30, 60].map((v) => {
          const y = padT + pH - (v / 60) * pH;
          return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="var(--border)" stroke-dasharray="3 3" stroke-width="1"/>
                  <text x="${padL - 5}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="var(--text-muted)">${v}m</text>`;
        }).join('');
        const xLbls = [[0, '12a'], [4, '4a'], [8, '8a'], [12, '12p'], [16, '4p'], [20, '8p']].map(([hr, lbl]) =>
          `<text x="${(padL + (hr + 0.5) * step).toFixed(1)}" y="${H - 5}" text-anchor="middle" font-size="11" fill="var(--text-muted)">${lbl}</text>`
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
          add(pM, 'var(--cal-active-ink)', '0.85');
          add(iM, 'url(#gr-pat-imp)', '1');
          add(wM, 'url(#gr-pat-wasted)', '1');
          add(sM, 'var(--text-muted)', '0.22');
          const tot = pM + iM + wM + sM;
          const tip = `${hr}:00 · Prod ${pM}m · Imp ${iM}m · Wasted ${wM}m · Sleep ${sM}m (Total ${tot}m)`;
          return `<g data-tip="${esc(tip)}"><rect x="${x.toFixed(1)}" y="${padT}" width="${bw.toFixed(1)}" height="${pH}" fill="transparent"/>${r}</g>`;
        }).join('');
        dayHost.innerHTML = `<svg class="gr-chart-svg" viewBox="0 0 ${W} ${H}">${chartDefs()}${grid}${xLbls}${cols}</svg>`;
      }
    }

    // 2. Month Charts
    const monHost = _paneRef.querySelector('#gr-month-chart-host');
    if (monHost) {
      const W = Math.max(260, Math.round(monHost.clientWidth || 360));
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
        const s = root.GrowthEngine.computeDay24hStats(data.days && data.days[dStr]);
        if (s.blocks.length > 0) hasAnyBlock = true;
        const mv = (data.days && data.days[dStr] && data.days[dStr].mood && data.days[dStr].mood.value) || null;
        if (mv !== null) hasAnyMood = true;
        dayStats.push({ d, dStr, s, mood: mv });
        const totH = (s.productiveMins + s.wastedMins + s.importantLostMins) / 60;
        if (totH > maxH) maxH = Math.ceil(totH);
        Object.keys(s.byTag).forEach((t) => allTags.add(t));
      }

      if ((tab !== 'mood' && !hasAnyBlock) || (tab === 'mood' && !hasAnyMood && !hasAnyBlock)) {
        monHost.innerHTML = renderEmptyChartDoodle(W, H);
      } else {
        const padL = 32, padR = tab === 'mood' ? 32 : 10, padT = 14, padB = 22;
        const pW = W - padL - padR, pH = H - padT - padB;
        const count = Math.max(1, dayStats.length);
        const step = pW / count;
        const yGrid = (maxV, unit) => [0, Math.round(maxV / 2), maxV].map((v) => {
          const y = padT + pH - (v / maxV) * pH;
          return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="var(--border)" stroke-dasharray="3 3" stroke-width="1"/>
                  <text x="${padL - 5}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="var(--text-muted)">${v}${unit}</text>`;
        }).join('');
        const xTicks = dayStats.filter((ds) => ds.d === 1 || ds.d % 5 === 0 || ds.d === dayStats[dayStats.length - 1].d)
          .map((ds, _, arr) => {
            const idx = dayStats.indexOf(ds);
            return `<text x="${(padL + (idx + 0.5) * step).toFixed(1)}" y="${H - 5}" text-anchor="middle" font-size="11" fill="var(--text-muted)">${ds.d}</text>`;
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
              add(ds.s.productiveMins, 'var(--cal-active-ink)', '0.85');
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
            return `<g data-gr-action="jump-24h" data-date="${ds.dStr}" data-tip="${esc(tip)}" style="cursor:pointer;">${todayBox}${r}${star}</g>`;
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
          const dots = slp.flat().map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3" fill="var(--surface)" stroke="var(--home-pri)" stroke-width="1.6" data-gr-action="jump-24h" data-date="${p.dStr}" data-tip="${esc(`${formatReadableDay(p.dStr)} · Sleep ${p.v.toFixed(1)}h`)}" style="cursor:pointer;"/>`).join('')
            + scr.flat().map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="2.6" fill="var(--surface)" stroke="var(--text-muted)" stroke-width="1.4" data-gr-action="jump-24h" data-date="${p.dStr}" data-tip="${esc(`${formatReadableDay(p.dStr)} · Screen ${p.v.toFixed(1)}h`)}" style="cursor:pointer;"/>`).join('');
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
          const mDots = mSegs.flat().map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3" fill="var(--surface)" stroke="var(--home-pri)" stroke-width="1.6" data-gr-action="jump-24h" data-date="${p.dStr}" data-tip="${esc(`${formatReadableDay(p.dStr)} · Mood ${p.v}/10 · Sleep ${p.slp}h`)}" style="cursor:pointer;"/>`).join('');
          inner = `${gridLines}${leftFaces}${rightAxis}${xTicks}${sleepBars}${mLines}${mDots}`;
        }
        monHost.innerHTML = `<svg class="gr-chart-svg" viewBox="0 0 ${W} ${H}">${chartDefs()}${inner}</svg>`;
      }
    }
  }

  function openBlockPopover(btnEl, dateStr, blockId) {
    closePopover();
    const data = root.GrowthStore.loadData();
    const b = data.days[dateStr] && data.days[dateStr].blocks && data.days[dateStr].blocks[blockId];
    if (!b) return;
    const labels = (data.settings && data.settings.kindLabels) || { productive: 'Productive', wasted: 'Wasted', important_lost: 'Important, but time lost' };
    const habitObj = b.habitId ? (data.habits || []).find((h) => h.id === b.habitId) : null;

    const pop = document.createElement('div');
    pop.className = 'gr-popover';
    pop.id = 'gr-block-popover';
    pop.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong style="font-size:12px;">${root.GrowthEngine.formatMinsHHMM(b.start)}–${root.GrowthEngine.formatMinsHHMM(b.end)} (${root.GrowthEngine.formatMinsDuration(b.end - b.start)})</strong>
        <button type="button" class="gr-btn" style="height:22px;padding:0 6px;" id="gr-pop-close">×</button>
      </div>
      <div>${esc(b.label || labels[b.kind] || b.kind)}</div>
      <div class="gr-sec-hint">${esc(labels[b.kind] || b.kind)}${b.tag ? ` · ${esc(b.tag)}` : ''}${habitObj ? ` · ${esc(habitObj.title)}` : ''}${b.screen ? ' · Screen' : ''}</div>
      <div class="gr-controls">
        <button type="button" class="gr-btn gr-btn-pri" id="gr-pop-edit">Edit</button>
        <button type="button" class="gr-btn gr-btn-danger" id="gr-pop-del">Delete</button>
      </div>`;

    document.body.appendChild(pop);
    const r = btnEl.getBoundingClientRect();
    const pw = pop.offsetWidth || 240;
    const ph = pop.offsetHeight || 140;
    const left = Math.max(12, Math.min(window.innerWidth - pw - 12, r.left));
    const top = Math.max(12, Math.min(window.innerHeight - ph - 12, r.bottom + 6));
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;

    pop.querySelector('#gr-pop-close').onclick = closePopover;
    pop.querySelector('#gr-pop-edit').onclick = () => { closePopover(); openBlockModal(dateStr, blockId); };
    pop.querySelector('#gr-pop-del').onclick = () => {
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
    const existing = habitId ? (data.habits || []).find((h) => h.id === habitId) : null;
    const h = existing || { title: '', icon: 'spark', type: 'tick', target: '', days: [0, 1, 2, 3, 4, 5, 6], tiny: '' };
    const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const selectedDays = new Set(Array.isArray(h.days) ? h.days : [0, 1, 2, 3, 4, 5, 6]);
    const modal = openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;"><h3 style="margin:0;font-size:15px;">${existing ? 'Edit habit' : 'Add habit'}</h3><button type="button" class="gr-btn" id="gr-m-close">Close</button></div>
      <form id="gr-habit-form" style="display:flex;flex-direction:column;gap:8px;">
        <label class="gr-field">Name<input class="gr-input" name="title" required value="${esc(h.title)}" placeholder="e.g. Morning walk"></label>
        <div class="gr-field">Icon<div class="gr-icon-picker">${PICKER_ICONS.map((ic) => `<button type="button" class="gr-icon-opt ${h.icon === ic ? 'is-selected' : ''}" data-pick-icon="${ic}">${svgIcon(ic, 14)}</button>`).join('')}</div><input type="hidden" name="icon" value="${esc(h.icon || 'spark')}"></div>
        <label class="gr-field">Weekdays<div style="display:flex;gap:6px;flex-wrap:wrap;">${dayLabels.map((lbl, idx) => `<label style="display:inline-flex;align-items:center;gap:4px;font-size:12px;"><input type="checkbox" name="day_${idx}" ${selectedDays.has(idx) ? 'checked' : ''}>${lbl}</label>`).join('')}</div></label>
        <label class="gr-field">Tiny version<input class="gr-input" name="tiny" required value="${esc(h.tiny)}" placeholder="e.g. 2 minutes only"></label>
        <label class="gr-field">Optional target time<input class="gr-input" type="time" name="target" value="${esc(h.type === 'time' ? (h.target || '') : '')}"></label>
        <div style="display:flex;justify-content:flex-end;"><button type="submit" class="gr-btn gr-btn-pri">${existing ? 'Save' : 'Add'}</button></div>
      </form>`);
    modal.querySelector('#gr-m-close').onclick = closeModal;
    modal.querySelectorAll('[data-pick-icon]').forEach((btn) => {
      btn.onclick = () => {
        modal.querySelectorAll('[data-pick-icon]').forEach((b) => b.classList.remove('is-selected'));
        btn.classList.add('is-selected');
        modal.querySelector('input[name="icon"]').value = btn.getAttribute('data-pick-icon');
      };
    });
    modal.querySelector('#gr-habit-form').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const days = [];
      for (let i = 0; i < 7; i++) if (fd.get(`day_${i}`)) days.push(i);
      const targetTime = String(fd.get('target') || '').trim();
      const payload = { title: fd.get('title'), icon: fd.get('icon'), type: targetTime ? 'time' : 'tick', target: targetTime || null, tinyTarget: targetTime ? root.GrowthEngine.computeDefaultGraceTime(targetTime) : null, days: days.length ? days : [0, 1, 2, 3, 4, 5, 6], tiny: fd.get('tiny') };
      closeModal();
      commit(() => { if (existing) root.GrowthStore.updateHabit(existing.id, payload); else root.GrowthStore.addHabit(payload); });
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

    const modal = openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;"><h3 style="margin:0;font-size:15px;">${existing ? 'Edit block' : `Add block (${esc(dateStr)})`}</h3><button type="button" class="gr-btn" id="gr-m-close">Close</button></div>
      <form id="gr-block-form" style="display:flex;flex-direction:column;gap:8px;">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <label class="gr-field">From<input class="gr-input" type="time" name="from" id="gr-b-from" required value="${root.GrowthEngine.formatMinsHHMM(startM)}"></label>
          <label class="gr-field">To<input class="gr-input" type="time" name="to" id="gr-b-to" required value="${endM === 1440 ? '23:59' : root.GrowthEngine.formatMinsHHMM(endM)}"></label>
        </div>
        <div class="gr-controls">
          <button type="button" class="gr-btn" id="gr-b-30m">+30m</button>
          <button type="button" class="gr-btn" id="gr-b-1h">+1h</button>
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
    const addDur = (mins) => { const s = root.GrowthEngine.parseHHMMToMins(fromInp.value, false) || 0; toInp.value = root.GrowthEngine.formatMinsHHMM((s + mins) % 1440); };
    modal.querySelector('#gr-b-30m').onclick = () => addDur(30);
    modal.querySelector('#gr-b-1h').onclick = () => addDur(60);
    modal.querySelector('#gr-b-last').onclick = () => { fromInp.value = root.GrowthEngine.formatMinsHHMM(lastEnd); addDur(60); };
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

        if (action === 'toggle-menu') { const hid = btn.getAttribute('data-habit-id'); _openMenuId = _openMenuId === hid ? null : hid; _open24hMenu = false; render(_storeRef, _paneRef); return; }
        if (action === 'toggle-24h-menu') { _open24hMenu = !_open24hMenu; _openMenuId = null; render(_storeRef, _paneRef); return; }
        _openMenuId = null; _open24hMenu = false;

        if (action === 'exit-demo') { if (root.GrowthStore && root.GrowthStore.setDemoMode) root.GrowthStore.setDemoMode(false); render(_storeRef, _paneRef); return; }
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
          const ok = (root.GateDialog && typeof root.GateDialog.confirm === 'function')
            ? await root.GateDialog.confirm(`Delete "${h.title}" from today onward?`, { title: 'Delete habit', danger: true })
            : true;
          if (!ok) return;
          commit(() => root.GrowthStore.removeHabit(hid, todayStr));
          showGrowthToast(`Deleted "${h.title}".`, theme, { duration: 6000, undoLabel: 'Undo', onUndo: () => commit(() => root.GrowthStore.restoreHabit(hid)) });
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
        if (action === 'set-mood') { commit(() => root.GrowthStore.setMood(_active24hDate || todayStr, Number(btn.getAttribute('data-val')))); return; }
        if (action === 'edit-monthly') { openMonthlyGoalModal(Number(btn.getAttribute('data-slot'))); return; }
        if (action === 'remove-monthly') { commit(() => root.GrowthStore.clearMonthlyGoal(_monthKey, Number(btn.getAttribute('data-slot')))); return; }
        if (action === 'toggle-monthly-yesno') { const s = Number(btn.getAttribute('data-slot')); const g = data.monthly[_monthKey] && data.monthly[_monthKey][s]; if (g) commit(() => root.GrowthStore.saveMonthlyGoal(_monthKey, s, { doneAt: g.doneAt ? null : new Date().toISOString() })); return; }
        if (action === 'step-monthly') { const s = Number(btn.getAttribute('data-slot')); const d = Number(btn.getAttribute('data-delta')) || 1; const g = data.monthly[_monthKey] && data.monthly[_monthKey][s]; if (g) { const np = Math.max(0, (Number(g.progress) || 0) + d); commit(() => root.GrowthStore.saveMonthlyGoal(_monthKey, s, { progress: np, doneAt: np >= (Number(g.target) || 1) ? (g.doneAt || new Date().toISOString()) : null })); } }
      });

      pane.addEventListener('pointermove', (e) => {
        const el = e.target.closest('[data-tip]');
        if (el) showChartTooltip(e.clientX, e.clientY, el.getAttribute('data-tip'));
        else hideChartTooltip();
      });
      pane.addEventListener('pointerleave', () => hideChartTooltip());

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
