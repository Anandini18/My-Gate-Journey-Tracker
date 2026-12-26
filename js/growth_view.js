/**
 * growth_view.js - UI rendering and event delegation for Nandini's Growth Quest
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
    trophy:     '<path d="M6 4h12v5a6 6 0 0 1-12 0zM6 6H3v2a3 3 0 0 0 3 3M18 6h3v2a3 3 0 0 1-3 3M12 15v5M8 20h8"/>',
    trash:      '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>'
  };

  const PICKER_ICONS = Object.keys(ICONS).filter((k) => k !== 'trash');

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function svgIcon(name, size, extraClass) {
    const body = ICONS[name] || ICONS.spark;
    const s = size || 18;
    return `<svg class="gr-ico ${extraClass || ''}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  let _calMonthKey = null;
  let _calFilterHabitId = 'all';
  let _lastRenderedDate = null;
  let _boundPane = null;
  let _timersBound = false;
  let _storeRef = null;
  let _paneRef = null;
  let _justTickedId = null;
  let _justTickedXp = 0;
  let _justPushup = false;
  let _justLeveledUp = false;
  let _justCompletedMonthlyId = null;

  function applyThemeVars(el, theme) {
    if (!el || !theme) return;
    el.style.setProperty('--home-pri', theme.pri);
    el.style.setProperty('--home-on', theme.on);
    el.style.setProperty('--home-ink', theme.ink);
    el.style.setProperty('--home-tint', theme.tint);
    el.style.setProperty('--home-line', theme.line);
    el.style.setProperty('--home-grad', theme.grad);
  }

  function showGrowthToast(msg, theme) {
    if (typeof document === 'undefined') return;
    const existing = document.querySelectorAll('.gr-toast');
    existing.forEach((n) => n.remove());
    const toast = document.createElement('div');
    toast.className = 'gr-toast';
    toast.setAttribute('role', 'status');
    applyThemeVars(toast, theme);
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 4000);
  }

  function getGreeting(nowDate) {
    const h = nowDate.getHours();
    if (h < 12) return 'Good morning, Nandini';
    if (h < 17) return 'Good afternoon, Nandini';
    return 'Good evening, Nandini';
  }

  function getWeekKey(dateStr) {
    const d = root.GrowthEngine.parseDateLocal(dateStr);
    if (!d) return dateStr;
    const day = d.getDay();
    const diffToMon = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diffToMon);
    return root.GrowthEngine.formatDateLocal(d);
  }

  function renderBuddySvg(isIdle, isPushup) {
    if (isPushup) {
      return `
        <svg class="gr-buddy-svg" viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line x1="8" y1="64" x2="72" y2="64" opacity="0.4"/>
          <g class="gr-pushup-char">
            <circle cx="58" cy="40" r="7" fill="var(--home-tint)"/>
            <path d="M54 36 Q58 30 62 36"/>
            <circle cx="60" cy="40" r="1" fill="currentColor" stroke="none"/>
            <path d="M51 45 L24 52 L14 63"/>
            <path d="M46 47 L46 63"/>
          </g>
        </svg>`;
    }
    if (isIdle) {
      return `
        <svg class="gr-buddy-svg" viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line x1="12" y1="66" x2="68" y2="66" opacity="0.35"/>
          <g class="gr-buddy-bob">
            <circle cx="40" cy="30" r="10" fill="var(--home-tint)"/>
            <path d="M34 24 Q40 18 46 24"/>
            <path d="M35 30 Q37 32 39 30 M41 30 Q43 32 45 30"/>
            <path d="M38 35 Q40 37 42 35"/>
            <path d="M33 42 Q40 40 47 42 L48 56 Q40 59 32 56 Z" fill="var(--home-tint)"/>
            <path d="M33 45 Q28 53 31 58 M47 45 Q52 53 49 58"/>
            <path d="M36 57 L35 66 M44 57 L45 66"/>
            <path d="M55 18 h6 l-5 6 h6" opacity="0.7"/>
          </g>
        </svg>`;
    }
    return `
      <svg class="gr-buddy-svg" viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="12" y1="66" x2="68" y2="66" opacity="0.35"/>
        <g class="gr-buddy-bob">
          <circle cx="40" cy="26" r="10" fill="var(--home-tint)"/>
          <path d="M34 20 Q40 14 46 20"/>
          <circle cx="37" cy="25" r="1.1" fill="currentColor" stroke="none"/>
          <circle cx="43" cy="25" r="1.1" fill="currentColor" stroke="none"/>
          <path d="M37 29 Q40 32 43 29"/>
          <path d="M33 38 Q40 36 47 38 L48 53 Q40 56 32 53 Z" fill="var(--home-tint)"/>
          <path d="M33 41 L25 32 M47 41 L55 32"/>
          <path d="M36 54 L34 66 M44 54 L46 66"/>
        </g>
      </svg>`;
  }

  function renderHeroArc(nowDate, scheduledHabits, logs, todayStr, lectureDatesMap) {
    const startMins = 5 * 60 + 30;
    const endMins = 22 * 60;
    const curMins = nowDate.getHours() * 60 + nowDate.getMinutes();
    const clamped = Math.max(startMins, Math.min(endMins, curMins < 4 * 60 ? endMins : curMins));
    const t = (clamped - startMins) / (endMins - startMins);
    const isEvening = nowDate.getHours() >= 18 || nowDate.getHours() < 5;

    const ptAt = (u) => {
      const mu = 1 - u;
      return {
        x: mu * mu * 30 + 2 * mu * u * 170 + u * u * 310,
        y: mu * mu * 115 + 2 * mu * u * 10 + u * u * 115
      };
    };
    const bodyPt = ptAt(t);

    const nodesHtml = scheduledHabits.map((h, idx) => {
      let u = scheduledHabits.length <= 1 ? 0.5 : idx / (scheduledHabits.length - 1);
      if (h.id === 'wake') u = 0.04;
      else if (h.id === 'sleep') u = 0.96;
      else u = Math.min(0.88, Math.max(0.16, 0.22 + (idx * 0.16)));
      const p = ptAt(u);
      const entry = root.GrowthEngine.getEffectiveHabitLog(h, todayStr, logs, lectureDatesMap);
      const filled = entry.status === 'done' || entry.status === 'tiny';
      return `
        <g>
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="7"
            fill="${filled ? 'var(--home-pri)' : 'var(--surface)'}"
            stroke="var(--home-pri)" stroke-width="1.8"
            ${entry.status === 'tiny' ? 'stroke-dasharray="3 2"' : ''}/>
          <title>${esc(h.title)}: ${esc(entry.status)}</title>
        </g>`;
    }).join('');

    const wakeDone = logs && logs[todayStr] && logs[todayStr].wake && (logs[todayStr].wake.status === 'done' || logs[todayStr].wake.status === 'tiny');
    const sleepDone = logs && logs[todayStr] && logs[todayStr].sleep && (logs[todayStr].sleep.status === 'done' || logs[todayStr].sleep.status === 'tiny');
    const celestial = (isEvening || sleepDone)
      ? `<g class="${sleepDone ? 'gr-moon-stars' : ''}" transform="translate(${bodyPt.x.toFixed(1)}, ${bodyPt.y.toFixed(1)})">
           <circle class="gr-celestial-halo" r="14" fill="var(--surface)" stroke="var(--home-pri)" stroke-width="1.8"/>
           <path d="M4 -5 A6 6 0 1 0 4 5 A4.5 4.5 0 1 1 4 -5 Z" fill="var(--home-tint)" stroke="var(--home-pri)" stroke-width="1.5"/>
           ${sleepDone ? '<circle cx="-18" cy="-12" r="1.5" fill="currentColor" stroke="none"/><circle cx="17" cy="-14" r="1.8" fill="currentColor" stroke="none"/><circle cx="19" cy="6" r="1.2" fill="currentColor" stroke="none"/>' : ''}
         </g>`
      : `<g class="${wakeDone ? 'gr-sun-rise' : ''}" transform="translate(${bodyPt.x.toFixed(1)}, ${bodyPt.y.toFixed(1)})">
           <circle class="gr-celestial-halo" r="13" fill="var(--home-tint)" stroke="var(--home-pri)" stroke-width="1.8"/>
           <circle r="5" fill="var(--home-pri)" stroke="none"/>
         </g>`;

    return `
      <div class="gr-arc-wrap">
        <svg class="gr-arc-svg" viewBox="0 0 340 132" fill="none" stroke="var(--home-pri)" stroke-linecap="round" aria-label="Sunrise to Moonlight timeline">
          <path d="M30 115 Q170 10 310 115" stroke="var(--home-line)" stroke-width="2" stroke-dasharray="5 4"/>
          <path class="gr-arc-draw" d="M30 115 Q170 10 310 115" stroke="var(--home-pri)" stroke-width="2" opacity="0.65"/>
          ${nodesHtml}
          ${celestial}
        </svg>
        <div class="gr-arc-labels">
          <span>5:30 AM Sunrise</span>
          <span>Now: ${esc(root.GrowthEngine.formatTime12h(root.GrowthEngine.formatTimeFromDate(nowDate)))}</span>
          <span>10:00 PM Moonlight</span>
        </div>
      </div>`;
  }

  function renderQuestCardInner(habit, entry, streak, isReadOnlyAuto) {
    const isDone = entry.status === 'done';
    const isTiny = entry.status === 'tiny';
    const isLate = entry.status === 'late';
    const isChecked = isDone || isTiny;
    const isJust = _justTickedId === habit.id;
    const isCount = habit.type === 'count' && !isReadOnlyAuto;
    const curVal = Number(entry.value || 0);
    const targetVal = Math.max(1, Number(habit.target) || 1);

    let primaryLabel = 'Done';
    if (habit.id === 'wake') primaryLabel = "I'm up";
    else if (habit.id === 'sleep') primaryLabel = 'Going to bed';
    else if (habit.type === 'time') primaryLabel = 'Log time';

    let statusBadge = '';
    if (isDone) statusBadge = `<span class="gr-pill">+10 XP${entry.value && habit.type === 'time' ? ` · ${esc(root.GrowthEngine.formatTime12h(entry.value))}` : ''}</span>`;
    else if (isTiny) statusBadge = `<span class="gr-pill">+6 XP · Tiny${entry.value && habit.type === 'time' ? ` (${esc(root.GrowthEngine.formatTime12h(entry.value))})` : ''}</span>`;
    else if (isLate) statusBadge = `<span class="gr-pill">0 XP · Logged honestly${entry.value ? ` (${esc(root.GrowthEngine.formatTime12h(entry.value))})` : ''}</span>`;

    const tinyBtnHtml = (!isReadOnlyAuto && habit.type !== 'time' && !isChecked)
      ? `<button type="button" class="gr-btn gr-btn-sm" data-gr-action="tick-tiny" data-habit-id="${esc(habit.id)}">Tiny (${esc(habit.tiny)})</button>`
      : '';

    const timeActionBtn = (!isReadOnlyAuto && habit.type === 'time' && !isChecked && !isLate)
      ? `<button type="button" class="gr-btn gr-btn-pri gr-btn-sm" data-gr-action="tick-time" data-habit-id="${esc(habit.id)}">${esc(primaryLabel)}</button>`
      : '';

    const countBtns = isCount
      ? `<button type="button" class="gr-btn gr-btn-sm gr-btn-pri" data-gr-action="step-count" data-habit-id="${esc(habit.id)}" data-delta="1">+1 (${curVal}/${targetVal})</button>
         <button type="button" class="gr-btn gr-btn-sm" data-gr-action="step-count" data-habit-id="${esc(habit.id)}" data-delta="-1">-1</button>`
      : '';

    const undoBtn = (!isReadOnlyAuto && (isChecked || isLate))
      ? `<button type="button" class="gr-btn gr-btn-sm" data-gr-action="undo-habit" data-habit-id="${esc(habit.id)}">Undo</button>`
      : '';

    const autoMeta = isReadOnlyAuto
      ? `<span class="gr-pill">Auto · ${Number(entry.value || 0)} / ${Number(habit.target || 2.5)} lectures today</span>`
      : '';

    return `
      ${isJust && _justTickedXp > 0 ? `<span class="gr-xp-pop">+${_justTickedXp} XP</span>` : ''}
      <div class="gr-quest-main">
        <button type="button"
          class="gr-tick ${isChecked ? 'is-checked' : ''} ${isJust ? 'is-just-ticked' : ''}"
          data-gr-action="${isReadOnlyAuto ? 'noop' : (habit.type === 'time' ? 'tick-time' : 'tick-done')}"
          data-habit-id="${esc(habit.id)}"
          aria-label="Mark ${esc(habit.title)}"
          ${isReadOnlyAuto ? 'disabled' : ''}>
          ${isChecked
            ? `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path class="gr-tick-check" d="M5 13l4 4L19 7"/></svg>`
            : svgIcon(habit.icon, 22)}
          <svg class="gr-spark-burst" viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <line x1="30" y1="2" x2="30" y2="10"/><line x1="30" y1="50" x2="30" y2="58"/>
            <line x1="2" y1="30" x2="10" y2="30"/><line x1="50" y1="30" x2="58" y2="30"/>
            <line x1="10" y1="10" x2="16" y2="16"/><line x1="44" y1="44" x2="50" y2="50"/>
          </svg>
        </button>
        <div class="gr-quest-info">
          <div class="gr-quest-title-row">
            <span class="gr-quest-title">${esc(habit.title)}</span>
            <div style="display:flex;gap:4px;">
              ${!isReadOnlyAuto ? `<button type="button" class="gr-btn gr-btn-sm" data-gr-action="edit-habit" data-habit-id="${esc(habit.id)}" aria-label="Edit ${esc(habit.title)}">Edit</button>` : ''}
              <button type="button" class="gr-btn gr-btn-sm gr-btn-danger" data-gr-action="remove-habit" data-habit-id="${esc(habit.id)}" title="Remove habit" aria-label="Remove ${esc(habit.title)}">${svgIcon('trash', 13)}</button>
            </div>
          </div>
          <div class="gr-quest-meta">
            <span>${streak}d streak</span>
            <span>·</span>
            <span>+10 XP / tiny +6</span>
            ${statusBadge}
            ${autoMeta}
          </div>
          ${habit.cue ? `<div class="gr-quest-cue">Cue: ${esc(habit.cue)}</div>` : ''}
        </div>
      </div>
      <div class="gr-quest-actions">
        ${timeActionBtn}
        ${countBtns}
        ${tinyBtnHtml}
        ${undoBtn}
      </div>`;
  }

  function renderMonthlyCard(goal, slotIdx, monthKey, data, lectureDatesMap, daysLeftInMonth) {
    const hasTitle = Boolean(goal && goal.title);
    if (!hasTitle) {
      return `
        <div class="gr-month-card is-empty-slot">
          <div style="font-size:13px;color:var(--text-muted);">Monthly Goal Slot #${slotIdx + 1}</div>
          <button type="button" class="gr-btn gr-btn-pri gr-btn-sm" data-gr-action="edit-monthly" data-slot="${slotIdx}">+ Add Goal</button>
        </div>`;
    }
    const prog = root.GrowthEngine.getMonthlyGoalProgress(goal, data, monthKey, lectureDatesMap);
    const r = 21;
    const circ = 2 * Math.PI * r;
    const dashOffset = circ * (1 - prog.pct / 100);
    const remaining = Math.max(0, prog.target - prog.current);
    const weeksLeft = Math.max(1, Math.ceil(daysLeftInMonth / 7));
    const perWeek = Math.ceil(remaining / weeksLeft);

    const paceText = prog.done
      ? 'Goal achieved! +100 XP'
      : goal.type === 'yesno'
        ? `${daysLeftInMonth} days left this month`
        : `${perWeek} more this week keeps you on track`;

    const isJustTrophy = prog.done && _justCompletedMonthlyId === (goal.id || String(slotIdx));

    return `
      <div class="gr-month-card ${prog.done ? 'is-complete' : ''}">
        <div class="gr-month-top">
          ${prog.done
            ? `<svg class="gr-ring-svg ${isJustTrophy ? 'gr-trophy-draw' : ''}" viewBox="0 0 54 54" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="Completed trophy">
                 <path d="M16 14h22v10a11 11 0 0 1-22 0z M16 18h-5v4a5 5 0 0 0 5 5 M38 18h5v4a5 5 0 0 1-5 5 M27 35v8 M20 43h14"/>
               </svg>`
            : `<svg class="gr-ring-svg" viewBox="0 0 54 54" fill="none">
                 <circle cx="27" cy="27" r="${r}" stroke="var(--home-line)" stroke-width="4"/>
                 <circle cx="27" cy="27" r="${r}" stroke="var(--home-pri)" stroke-width="4" stroke-linecap="round"
                   stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}"
                   transform="rotate(-90 27 27)"/>
                 <text x="27" y="31" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor">${prog.pct}%</text>
               </svg>`}
          <div style="min-width:0;flex:1;">
            <div style="font-weight:600;font-size:14px;">${esc(goal.title)}</div>
            <div style="font-size:12px;color:var(--text-muted);margin-top:2px;">
              ${prog.current} / ${prog.target} · ${esc(paceText)}
            </div>
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;justify-content:space-between;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${goal.type === 'yesno'
              ? `<button type="button" class="gr-btn gr-btn-sm ${prog.done ? '' : 'gr-btn-pri'}" data-gr-action="toggle-monthly-yesno" data-slot="${slotIdx}">${prog.done ? 'Undo' : 'Complete'}</button>`
              : ''}
            ${goal.type === 'number'
              ? `<button type="button" class="gr-btn gr-btn-sm gr-btn-pri" data-gr-action="step-monthly" data-slot="${slotIdx}" data-delta="1">+1</button>
                 <button type="button" class="gr-btn gr-btn-sm" data-gr-action="step-monthly" data-slot="${slotIdx}" data-delta="-1">-1</button>`
              : ''}
            <button type="button" class="gr-btn gr-btn-sm" data-gr-action="edit-monthly" data-slot="${slotIdx}">Edit</button>
          </div>
          <button type="button" class="gr-btn gr-btn-sm gr-btn-danger" data-gr-action="remove-monthly" data-slot="${slotIdx}" title="Remove goal" aria-label="Remove ${esc(goal.title)}">${svgIcon('trash', 13)}</button>
        </div>
      </div>`;
  }

  function buildCalendarRingSvg(habitsForDay, dateStr, logs, lectureDatesMap) {
    const n = habitsForDay.length;
    if (n === 0) return '';
    const r = 17;
    const cx = 20;
    const cy = 20;
    const circ = 2 * Math.PI * r;
    const gap = n > 1 ? 3 : 0;
    const segLen = Math.max(2, (circ / n) - gap);
    let paths = '';
    for (let i = 0; i < n; i++) {
      const h = habitsForDay[i];
      const entry = root.GrowthEngine.getEffectiveHabitLog(h, dateStr, logs, lectureDatesMap);
      const offset = -(i * (circ / n));
      const strokeOpacity = (entry.status === 'done' || entry.status === 'tiny') ? '1' : '0.22';
      const dashArray = entry.status === 'tiny'
        ? '3 2'
        : `${segLen.toFixed(2)} ${(circ - segLen).toFixed(2)}`;
      paths += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--home-pri)" stroke-width="2.4"
        stroke-linecap="round" stroke-opacity="${strokeOpacity}"
        stroke-dasharray="${dashArray}" stroke-dashoffset="${offset.toFixed(2)}"
        transform="rotate(-90 ${cx} ${cy})"/>`;
    }
    return `<svg class="gr-cal-ring" viewBox="0 0 40 40" aria-hidden="true">${paths}</svg>`;
  }

  function renderCalendarSection(data, stats, todayStr, monthKey, store, lectureDatesMap) {
    const [yStr, mStr] = monthKey.split('-');
    const year = Number(yStr);
    const monthIdx = Number(mStr) - 1;
    const firstDt = new Date(year, monthIdx, 1);
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
    const startDowMonFirst = (firstDt.getDay() + 6) % 7;
    const monthLabel = firstDt.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const habitsForFilter = (data.habits || []).filter((h) => {
      if (!h.archivedFrom) return true;
      return Object.keys(data.logs || {}).some((d) => data.logs[d] && data.logs[d][h.id] && data.logs[d][h.id].status !== 'none');
    });

    const filterChips = [
      `<button type="button" class="gr-chip ${_calFilterHabitId === 'all' ? 'is-active' : ''}" data-gr-action="cal-filter" data-habit-id="all">All</button>`,
      ...habitsForFilter.map((h) => `<button type="button" class="gr-chip ${_calFilterHabitId === h.id ? 'is-active' : ''}" data-gr-action="cal-filter" data-habit-id="${esc(h.id)}">${esc(h.title)}</button>`)
    ].join('');

    let cellsHtml = '';
    for (let b = 0; b < startDowMonFirst; b++) {
      cellsHtml += '<div class="gr-cal-cell is-empty" aria-hidden="true"></div>';
    }

    const prepStart = (store && store.state && store.state.prep_start_date) || '2026-11-01';
    const themeMode = (store && store.theme) || 'dark';

    for (let day = 1; day <= daysInMonth; day++) {
      const dStr = `${yStr}-${mStr}-${day < 10 ? '0' + day : day}`;
      const isFuture = dStr > todayStr;
      const isToday = dStr === todayStr;
      const cellTheme = root.GrowthEngine.getDayTheme(dStr, prepStart, themeMode);
      const styleVars = `--home-pri:${cellTheme.pri};--home-on:${cellTheme.on};--home-ink:${cellTheme.ink};--home-tint:${cellTheme.tint};--home-line:${cellTheme.line};--home-grad:${cellTheme.grad};`;

      let dayHabits = (data.habits || []).filter((h) => root.GrowthEngine.isHabitScheduledOnDate(h, dStr));
      if (_calFilterHabitId !== 'all') {
        dayHabits = dayHabits.filter((h) => h.id === _calFilterHabitId);
      }

      const daySum = stats.daySummaries[dStr] || {};
      const ringSvg = isFuture ? '' : buildCalendarRingSvg(dayHabits, dStr, data.logs, lectureDatesMap);
      let badgeHtml = '';
      if (!isFuture && _calFilterHabitId === 'all') {
        if (daySum.complete) badgeHtml = `<span class="gr-cal-badge" title="Complete day">${svgIcon('spark', 11)}</span>`;
        else if (daySum.shielded) badgeHtml = `<span class="gr-cal-badge" title="Shielded day">${svgIcon('shield', 11)}</span>`;
      }

      cellsHtml += `
        <button type="button"
          class="gr-cal-cell ${isToday ? 'is-today' : ''} ${isFuture ? 'is-future' : ''}"
          style="${styleVars}"
          data-gr-action="${isFuture ? 'noop' : 'open-day'}"
          data-date="${dStr}"
          ${isFuture ? 'disabled' : ''}
          aria-label="${dStr}">
          ${ringSvg}
          ${badgeHtml}
          <span class="gr-cal-num">${day}</span>
        </button>`;
    }

    return `
      <section class="gr-card" aria-label="Growth calendar">
        <div class="gr-section-head">
          <div>
            <h2 class="gr-section-title">Journey Calendar</h2>
            <p class="gr-section-sub">Each day glows in its own theme · solid = done, dashed = tiny</p>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            <button type="button" class="gr-btn gr-btn-sm" data-gr-action="cal-prev" aria-label="Previous month">&lt;</button>
            <span style="font-size:13px;font-weight:600;min-width:110px;text-align:center;">${esc(monthLabel)}</span>
            <button type="button" class="gr-btn gr-btn-sm" data-gr-action="cal-next" aria-label="Next month">&gt;</button>
            <button type="button" class="gr-btn gr-btn-sm" data-gr-action="cal-today">Today</button>
          </div>
        </div>
        <div class="gr-filter-chips">${filterChips}</div>
        <div class="gr-cal-weekdays">
          <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
        </div>
        <div class="gr-cal-grid">${cellsHtml}</div>
      </section>`;
  }

  function renderConstellationSection(stats, monthKey) {
    const [yStr, mStr] = monthKey.split('-');
    const daysInMonth = new Date(Number(yStr), Number(mStr), 0).getDate();
    const stars = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const dStr = `${yStr}-${mStr}-${d < 10 ? '0' + d : d}`;
      if (stats.daySummaries[dStr] && stats.daySummaries[dStr].complete) {
        const angle = (d / daysInMonth) * Math.PI * 2;
        const rx = 115 + ((d * 29) % 45) - 22;
        const ry = 65 + ((d * 17) % 28) - 14;
        stars.push({
          day: d,
          x: 170 + Math.cos(angle) * rx,
          y: 110 + Math.sin(angle) * ry
        });
      }
    }

    const guideStars = [
      { x: 42, y: 38 }, { x: 96, y: 26 }, { x: 252, y: 32 }, { x: 298, y: 54 },
      { x: 54, y: 184 }, { x: 128, y: 192 }, { x: 244, y: 186 }, { x: 304, y: 168 }
    ].map((g) => `<circle cx="${g.x}" cy="${g.y}" r="1.2" fill="currentColor" opacity="0.22" stroke="none"/>`).join('');

    let lines = '';
    for (let i = 1; i < stars.length; i++) {
      lines += `<line class="gr-constellation-line" x1="${stars[i - 1].x.toFixed(1)}" y1="${stars[i - 1].y.toFixed(1)}" x2="${stars[i].x.toFixed(1)}" y2="${stars[i].y.toFixed(1)}" stroke="currentColor" stroke-width="1.4" opacity="0.6"/>`;
    }
    const pts = stars.map((s) => `<g class="gr-star-twinkle"><circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="4" fill="var(--surface)" stroke="currentColor" stroke-width="1.8"/><text x="${s.x.toFixed(1)}" y="${(s.y - 8).toFixed(1)}" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.75">${s.day}</text></g>`).join('');

    const finishedMonths = {};
    Object.keys(stats.daySummaries).forEach((dStr) => {
      if (stats.daySummaries[dStr].complete) {
        const mk = dStr.slice(0, 7);
        finishedMonths[mk] = (finishedMonths[mk] || 0) + 1;
      }
    });
    const galleryPills = Object.keys(finishedMonths)
      .filter((mk) => {
        const [yy, mm] = mk.split('-').map(Number);
        const dim = new Date(yy, mm, 0).getDate();
        return finishedMonths[mk] >= dim;
      })
      .map((mk) => `<span class="gr-gallery-pill">${svgIcon('spark', 12)} ${esc(mk)} Complete</span>`)
      .join('');

    return `
      <section class="gr-card" aria-label="My constellation">
        <div class="gr-section-head">
          <div>
            <h2 class="gr-section-title">My Constellation</h2>
            <p class="gr-section-sub">${stars.length} star${stars.length === 1 ? '' : 's'} linked in ${esc(monthKey)}</p>
          </div>
        </div>
        <svg class="gr-constellation-svg" viewBox="0 0 340 220" fill="none" aria-label="Monthly constellation of complete days">
          ${guideStars}
          ${stars.length === 0 ? '<text x="170" y="114" text-anchor="middle" font-size="12" fill="var(--text-muted)">Complete all scheduled habits on a day to light your first star</text>' : ''}
          ${lines}
          ${pts}
        </svg>
        <div class="gr-gallery-row">
          ${galleryPills || '<span class="text-xs text-muted">Finish a full month to archive a completed constellation in your gallery.</span>'}
        </div>
      </section>`;
  }

  function renderInsightsAndWeekly(data, stats, insights, tip, todayStr) {
    const pts = insights.trend30.map((pt, i) => {
      const x = 10 + (i / 29) * 300;
      const y = 70 - (pt.pct / 100) * 56;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');

    const habitBars = insights.byHabit.map((hb) => `
      <div class="gr-bar-row">
        <span style="min-width:120px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(hb.title)}</span>
        <div class="gr-bar-track"><div class="gr-bar-fill" style="width:${hb.pct}%"></div></div>
        <span class="tabular" style="min-width:34px;text-align:right;">${hb.pct}%</span>
      </div>`).join('');

    const badgeIcons = {
      first_tick: 'spark',
      complete_7: 'flame',
      complete_30: 'trophy',
      wake_5_row: 'sunrise',
      first_comeback: 'heart',
      monthly_all_3: 'target'
    };
    const badgesHtml = root.GrowthEngine.BADGE_DEFS.map((b) => {
      const earned = Boolean(stats.badges[b.id]);
      return `
        <div class="gr-badge-card ${earned ? 'is-earned' : ''}" title="${esc(b.desc)}">
          <span class="gr-badge-ico">${svgIcon(badgeIcons[b.id] || 'spark', 15)}</span>
          <div>
            <div style="font-weight:600;">${esc(b.title)}</div>
            <div style="font-size:10.5px;opacity:0.8;">${earned ? 'Unlocked' : esc(b.desc)}</div>
          </div>
        </div>`;
    }).join('');

    const wkKey = getWeekKey(todayStr);
    const curReview = (data.reviews && data.reviews[wkKey]) || { worked: '', blocker: '', change: '' };
    const isSunday = root.GrowthEngine.getDayOfWeek(todayStr) === 0;

    return `
      <div class="gr-two-col">
        <section class="gr-card" aria-label="Insights and badges">
          <div class="gr-section-head">
            <div>
              <h2 class="gr-section-title">Insights</h2>
              <p class="gr-section-sub">Tip for you: ${esc(tip.text)}</p>
            </div>
          </div>
          <div class="gr-insights-grid">
            <div class="gr-kpi-box"><div class="gr-kpi-box-lbl">Best weekday</div><div class="gr-kpi-box-val">${insights.bestWeekday ? `${esc(insights.bestWeekday.name)} (${insights.bestWeekday.pct}%)` : '—'}</div></div>
            <div class="gr-kpi-box"><div class="gr-kpi-box-lbl">Avg wake time</div><div class="gr-kpi-box-val">${esc(insights.avgWake)}</div></div>
            <div class="gr-kpi-box"><div class="gr-kpi-box-lbl">Avg sleep time</div><div class="gr-kpi-box-val">${esc(insights.avgSleep)}</div></div>
            <div class="gr-kpi-box"><div class="gr-kpi-box-lbl">Complete days</div><div class="gr-kpi-box-val">${stats.completeDays}</div></div>
          </div>
          <div class="gr-habit-bars">${habitBars}</div>
          <svg viewBox="0 0 320 82" style="width:100%;height:82px;color:var(--home-pri);margin-bottom:12px;" fill="none" aria-label="30-day habit completion trend">
            <line x1="10" y1="70" x2="310" y2="70" stroke="var(--border)" stroke-width="1"/>
            <polyline class="gr-constellation-line" points="${pts}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <div class="gr-badges-grid">${badgesHtml}</div>
        </section>

        <section class="gr-card" aria-label="Weekly check-in">
          <div class="gr-section-head">
            <div>
              <h2 class="gr-section-title">${isSunday ? 'Sunday Weekly Check-in' : 'Weekly Check-in'}</h2>
              <p class="gr-section-sub">Week of ${esc(wkKey)} · pause and adjust</p>
            </div>
          </div>
          <form data-gr-form="weekly-review" style="display:flex;flex-direction:column;gap:10px;">
            <label class="gr-field">What worked this week?
              <input class="gr-input" name="worked" value="${esc(curReview.worked || '')}" placeholder="e.g. Phone outside the bedroom worked 5/7 nights">
            </label>
            <label class="gr-field">What got in the way?
              <input class="gr-input" name="blocker" value="${esc(curReview.blocker || '')}" placeholder="e.g. Late revision pushed sleep past 10:30">
            </label>
            <label class="gr-field">One change for next week
              <input class="gr-input" name="change" value="${esc(curReview.change || '')}" placeholder="e.g. 9:15 PM wind-down alarm">
            </label>
            <div>
              <button type="submit" class="gr-btn gr-btn-pri">Save check-in</button>
            </div>
          </form>
        </section>
      </div>`;
  }

  function render(store, pane) {
    if (!pane || !root.GrowthStore || !root.GrowthEngine || !root.GrowthMessages) return;
    _storeRef = store;
    _paneRef = pane;

    const nowDate = new Date();
    const todayStr = root.GrowthEngine.getGrowthDate(nowDate);
    _lastRenderedDate = todayStr;
    if (!_calMonthKey) _calMonthKey = root.GrowthEngine.getMonthKey(todayStr);

    const prepStart = (store && store.state && store.state.prep_start_date) || '2026-11-01';
    const themeMode = (store && store.theme) || 'dark';
    const dayTheme = root.GrowthEngine.getDayTheme(todayStr, prepStart, themeMode);
    applyThemeVars(pane, dayTheme);

    const data = root.GrowthStore.loadData();
    const lectureDatesMap = (store && store.state && store.state.lecture_dates) || {};
    const stats = root.GrowthEngine.computeStats(data, todayStr, lectureDatesMap);
    const insights = root.GrowthEngine.computeInsights(data, todayStr, lectureDatesMap);
    const msg = root.GrowthMessages.pickDailyMessage(stats, data, todayStr, nowDate);
    const quote = root.GrowthMessages.pickDailyQuote(todayStr);
    const tip = root.GrowthMessages.pickStruggleTip(insights, todayStr);

    const scheduledToday = (data.habits || []).filter((h) => root.GrowthEngine.isHabitScheduledOnDate(h, todayStr));
    const yesterdayStr = root.GrowthEngine.addDays(todayStr, -1);
    const sleepHabit = (data.habits || []).find((h) => h.id === 'sleep');
    const yestSleep = sleepHabit ? root.GrowthEngine.getEffectiveHabitLog(sleepHabit, yesterdayStr, data.logs, lectureDatesMap) : null;
    const showMorningSleepPrompt = Boolean(
      sleepHabit &&
      root.GrowthEngine.isHabitScheduledOnDate(sleepHabit, yesterdayStr) &&
      (!yestSleep || yestSleep.status === 'none') &&
      nowDate.getHours() >= 4 && nowDate.getHours() < 15
    );

    const curMonthKey = root.GrowthEngine.getMonthKey(todayStr);
    const [cy, cm] = curMonthKey.split('-').map(Number);
    const daysInCurMonth = new Date(cy, cm, 0).getDate();
    const daysLeftInMonth = Math.max(1, daysInCurMonth - nowDate.getDate() + 1);
    const monthSlots = Array.isArray(data.monthly[curMonthKey]) ? data.monthly[curMonthKey] : [null, null, null];
    const monthlyDoneCount = [0, 1, 2].filter((idx) => monthSlots[idx] && monthSlots[idx].title && root.GrowthEngine.getMonthlyGoalProgress(monthSlots[idx], data, curMonthKey, lectureDatesMap).done).length;
    const monthlySetCount = [0, 1, 2].filter((idx) => monthSlots[idx] && monthSlots[idx].title).length;
    const isFirstOfMonth = nowDate.getDate() === 1;

    const activeSuggestions = root.GrowthStore.SUGGESTION_TEMPLATES.filter((tpl) => !(data.habits || []).some((h) => h.id === tpl.id && !h.archivedFrom));
    const hasAutoLectures = (data.habits || []).some((h) => h.autoType === 'lectures' && !h.archivedFrom);
    const archivedOrPausedCount = (data.habits || []).filter((h) => h.archivedFrom || (Array.isArray(h.pausedRanges) && h.pausedRanges.length > 0)).length;

    const isIdle = stats.todaySummary.positive === 0;
    const flameScale = Math.min(1.45, 1 + stats.currentStreak * 0.03).toFixed(2);
    const todayPct = stats.todaySummary.scheduled > 0 ? Math.round((stats.todaySummary.positive / stats.todaySummary.scheduled) * 100) : 0;

    pane.innerHTML = `
      <div class="gr-shell">
        <section class="gr-hero" aria-label="Growth Quest Hero">
          <div class="gr-hero-left">
            <div class="gr-eyebrow-row">
              <span class="gr-eyebrow-dot" aria-hidden="true"></span>
              <span>Growth Quest · ${esc(todayStr)} · ${esc(dayTheme.name)} theme</span>
            </div>
            <h1 class="gr-hero-title">${esc(getGreeting(nowDate))}</h1>
            <div class="gr-nudge-box">
              <div id="gr-buddy-slot">${renderBuddySvg(isIdle, _justPushup)}</div>
              <div>
                <p class="gr-nudge-text">${esc(msg.text)}</p>
                <p class="gr-quote-line">“${esc(quote)}”</p>
              </div>
            </div>
            <div class="gr-quick-bar">
              <button type="button" class="gr-btn gr-btn-pri gr-btn-sm" data-gr-action="add-habit">+ Add Habit</button>
              <button type="button" class="gr-btn gr-btn-sm" data-gr-action="add-monthly-auto">+ Add Monthly Goal</button>
              ${archivedOrPausedCount > 0 ? `<button type="button" class="gr-btn gr-btn-sm" data-gr-action="manage-habits">Restore (${archivedOrPausedCount})</button>` : ''}
              <div class="gr-tone-toggle" role="group" aria-label="Message tone">
                <button type="button" class="gr-tone-btn ${data.settings.tone !== 'push' ? 'is-active' : ''}" data-gr-action="set-tone" data-tone="gentle">Gentle</button>
                <button type="button" class="gr-tone-btn ${data.settings.tone === 'push' ? 'is-active' : ''}" data-gr-action="set-tone" data-tone="push">Push me</button>
              </div>
            </div>
            <div class="gr-alarm-note">
              ${svgIcon('clock', 13)}
              <span>Web pages cannot ring reliably when closed — keep a 5:30 AM &amp; 9:15 PM alarm on your phone.</span>
            </div>
          </div>
          ${renderHeroArc(nowDate, scheduledToday, data.logs, todayStr, lectureDatesMap)}
        </section>

        <section class="gr-kpi-grid" aria-label="Growth summary">
          <div class="gr-kpi-card">
            <div class="gr-kpi-top">
              <span class="gr-kpi-lbl">Today’s quests</span>
              <span class="gr-kpi-ico">${svgIcon('target', 15)}</span>
            </div>
            <div class="gr-kpi-val">${stats.todaySummary.positive}<small>/${stats.todaySummary.scheduled}</small></div>
            <div class="gr-kpi-bar"><span style="width:${todayPct}%"></span></div>
            <div class="gr-kpi-sub">${todayPct}% complete today</div>
          </div>
          <div class="gr-kpi-card">
            <div class="gr-kpi-top">
              <span class="gr-kpi-lbl">Level · ${esc(stats.level.name)}</span>
              <span class="gr-kpi-ico ${_justLeveledUp ? 'gr-level-ring-burst' : ''}">${svgIcon('spark', 15)}</span>
            </div>
            <div class="gr-kpi-val">${stats.xp}<small> XP</small></div>
            <div class="gr-kpi-bar"><span style="width:${Math.round(stats.level.progress * 100)}%"></span></div>
            <div class="gr-kpi-sub">${stats.level.nextName ? `${stats.level.xpToNext} XP to ${esc(stats.level.nextName)}` : 'Max level reached'}</div>
          </div>
          <div class="gr-kpi-card">
            <div class="gr-kpi-top">
              <span class="gr-kpi-lbl">Active streak</span>
              <span class="gr-kpi-ico"><span class="gr-flame-svg" style="display:inline-flex;transform:scale(${flameScale});">${svgIcon('flame', 15)}</span></span>
            </div>
            <div class="gr-kpi-val">${stats.currentStreak}<small>d</small></div>
            <div class="gr-shield-slots" title="Streak shields (${stats.completeDays % 7}/7 complete days to next shield)">
              ${[0, 1].map((si) => `<svg width="16" height="16" viewBox="0 0 24 24" fill="${si < stats.shields ? 'var(--home-tint)' : 'none'}" stroke="var(--home-pri)" stroke-width="1.8" stroke-dasharray="${si < stats.shields ? 'none' : '3 2'}"><path d="M12 2l7 3v6c0 5-3.5 9-7 11-3.5-2-7-6-7-11V5z"/></svg>`).join('')}
              <span class="gr-kpi-sub">Best ${stats.bestStreak}d · ${stats.completeDays % 7}/7 next shield</span>
            </div>
          </div>
          <div class="gr-kpi-card">
            <div class="gr-kpi-top">
              <span class="gr-kpi-lbl">Monthly three</span>
              <span class="gr-kpi-ico">${svgIcon('trophy', 15)}</span>
            </div>
            <div class="gr-kpi-val">${monthlyDoneCount}<small>/${monthlySetCount || 3}</small></div>
            <div class="gr-kpi-sub">${daysLeftInMonth} days left · +100 XP each</div>
          </div>
        </section>

        ${showMorningSleepPrompt ? `
        <div class="gr-sleep-prompt" role="region" aria-label="Last night bedtime check">
          <div style="font-size:13.5px;font-weight:500;">Did you sleep by 10 last night (${esc(yesterdayStr)})?</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="gr-btn gr-btn-pri gr-btn-sm" data-gr-action="log-yest-sleep" data-status="done">By 10:00</button>
            <button type="button" class="gr-btn gr-btn-sm" data-gr-action="log-yest-sleep" data-status="tiny">By 10:30 (tiny)</button>
            <button type="button" class="gr-btn gr-btn-sm" data-gr-action="log-yest-sleep" data-status="late">After 10:30 (late)</button>
          </div>
        </div>` : ''}

        <section class="gr-card" aria-label="Today's quests">
          <div class="gr-section-head">
            <div>
              <h2 class="gr-section-title">Today’s Quests</h2>
              <p class="gr-section-sub">Complete all ${scheduledToday.length} for +15 XP &amp; tonight’s constellation star</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${archivedOrPausedCount > 0 ? `<button type="button" class="gr-btn gr-btn-sm" data-gr-action="manage-habits">Manage / Restore (${archivedOrPausedCount})</button>` : ''}
              <button type="button" class="gr-btn gr-btn-pri gr-btn-sm" data-gr-action="add-habit">+ Add habit</button>
            </div>
          </div>
          <div class="gr-boss-bar-wrap">
            <div class="gr-boss-bar-top">
              <span>${stats.todaySummary.complete ? 'Daily Quest Complete! +15 XP & Constellation Star earned' : `Daily Quest Clear · ${stats.todaySummary.positive}/${stats.todaySummary.scheduled} done`}</span>
              <span>${todayPct}%</span>
            </div>
            <div class="gr-kpi-bar"><span style="width:${todayPct}%"></span></div>
          </div>
          <div class="gr-quests-grid">
            ${scheduledToday.length > 0 ? scheduledToday.map((h) => {
              const entry = root.GrowthEngine.getEffectiveHabitLog(h, todayStr, data.logs, lectureDatesMap);
              const hStreak = root.GrowthEngine.computeHabitStreak(h, data, todayStr, lectureDatesMap);
              const cls = entry.status === 'done' ? 'is-done' : (entry.status === 'tiny' ? 'is-tiny' : '');
              return `<article class="gr-quest-card ${cls}" data-quest-id="${esc(h.id)}">${renderQuestCardInner(h, entry, hStreak, h.autoType === 'lectures')}</article>`;
            }).join('') : '<p class="text-sm text-muted">No habits scheduled today. Click + Add habit or Restore to add one.</p>'}
          </div>
          ${(activeSuggestions.length > 0 || !hasAutoLectures) ? `
          <div class="gr-suggestions-bar">
            <span style="font-size:12px;color:var(--text-muted);">Quick add:</span>
            ${activeSuggestions.map((s) => `<button type="button" class="gr-btn gr-btn-sm" data-gr-action="add-suggestion" data-sug-id="${esc(s.id)}">+ ${esc(s.title)}</button>`).join('')}
            ${!hasAutoLectures ? `<button type="button" class="gr-btn gr-btn-sm" data-gr-action="add-auto-lectures">+ 2.5 lectures today (auto)</button>` : ''}
          </div>` : ''}
        </section>

        <section class="gr-card" aria-label="Monthly three goals">
          <div class="gr-section-head">
            <div>
              <h2 class="gr-section-title">Monthly Three · ${esc(curMonthKey)}</h2>
              <p class="gr-section-sub">+100 XP per goal · +150 XP bonus for all three</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="gr-btn gr-btn-sm" data-gr-action="open-month-review">${isFirstOfMonth ? '1st of Month Review' : 'Last month review'}</button>
              <button type="button" class="gr-btn gr-btn-pri gr-btn-sm" data-gr-action="add-monthly-auto">+ Add goal</button>
            </div>
          </div>
          <div class="gr-monthly-grid">
            ${[0, 1, 2].map((idx) => renderMonthlyCard(monthSlots[idx], idx, curMonthKey, data, lectureDatesMap, daysLeftInMonth)).join('')}
          </div>
        </section>

        <div class="gr-two-col">
          ${renderCalendarSection(data, stats, todayStr, _calMonthKey, store, lectureDatesMap)}
          ${renderConstellationSection(stats, _calMonthKey)}
        </div>

        ${renderInsightsAndWeekly(data, stats, insights, tip, todayStr)}
      </div>`;

    _justTickedId = null;
    _justTickedXp = 0;
    _justPushup = false;
    _justLeveledUp = false;
    _justCompletedMonthlyId = null;
    bindEvents(pane);
  }

  function updateQuestInPlace(habitId) {
    if (!_paneRef || !_storeRef) return;
    const card = _paneRef.querySelector(`[data-quest-id="${habitId}"]`);
    if (!card) { render(_storeRef, _paneRef); return; }
    const data = root.GrowthStore.loadData();
    const todayStr = root.GrowthEngine.getGrowthDate();
    const habit = (data.habits || []).find((h) => h.id === habitId);
    if (!habit) { render(_storeRef, _paneRef); return; }
    const lectureDatesMap = (_storeRef.state && _storeRef.state.lecture_dates) || {};
    const entry = root.GrowthEngine.getEffectiveHabitLog(habit, todayStr, data.logs, lectureDatesMap);
    const hStreak = root.GrowthEngine.computeHabitStreak(habit, data, todayStr, lectureDatesMap);
    card.className = `gr-quest-card ${entry.status === 'done' ? 'is-done' : (entry.status === 'tiny' ? 'is-tiny' : '')}`;
    card.innerHTML = renderQuestCardInner(habit, entry, hStreak, habit.autoType === 'lectures');

    const buddySlot = _paneRef.querySelector('#gr-buddy-slot');
    if (buddySlot) {
      const stats = root.GrowthEngine.computeStats(data, todayStr, lectureDatesMap);
      buddySlot.innerHTML = renderBuddySvg(stats.todaySummary.positive === 0, _justPushup);
    }
    _justTickedId = null;
    _justPushup = false;
  }

  function openModal(html, dateStrForTheme) {
    closeModal();
    const prepStart = (_storeRef && _storeRef.state && _storeRef.state.prep_start_date) || '2026-11-01';
    const themeMode = (_storeRef && _storeRef.theme) || 'dark';
    const dStr = dateStrForTheme || root.GrowthEngine.getGrowthDate();
    const theme = root.GrowthEngine.getDayTheme(dStr, prepStart, themeMode);
    const backdrop = document.createElement('div');
    backdrop.className = 'gr-modal-backdrop';
    backdrop.id = 'gr-modal-backdrop';
    applyThemeVars(backdrop, theme);
    backdrop.innerHTML = `<div class="gr-modal" role="dialog" aria-modal="true">${html}</div>`;
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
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
    const h = existing || { title: '', icon: 'spark', type: 'tick', target: '', days: [0, 1, 2, 3, 4, 5, 6], tiny: '', cue: '', why: '' };
    const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const selectedDays = new Set(Array.isArray(h.days) ? h.days : [0, 1, 2, 3, 4, 5, 6]);

    const modal = openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <h3 style="margin:0;font-size:16px;">${existing ? 'Edit habit' : 'New habit'}</h3>
        <button type="button" class="gr-btn gr-btn-sm" id="gr-m-close">Close</button>
      </div>
      <form id="gr-habit-form" style="display:flex;flex-direction:column;gap:10px;">
        <label class="gr-field">Name
          <input class="gr-input" name="title" required value="${esc(h.title)}" placeholder="e.g. Evening walk">
        </label>
        <div class="gr-field">Icon
          <div class="gr-icon-picker">
            ${PICKER_ICONS.map((ic) => `<button type="button" class="gr-icon-opt ${h.icon === ic ? 'is-selected' : ''}" data-pick-icon="${ic}">${svgIcon(ic, 16)}</button>`).join('')}
          </div>
          <input type="hidden" name="icon" value="${esc(h.icon || 'spark')}">
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <label class="gr-field">Type
            <select class="gr-select" name="type">
              <option value="tick" ${h.type === 'tick' ? 'selected' : ''}>Tick</option>
              <option value="time" ${h.type === 'time' ? 'selected' : ''}>Time cut-off</option>
              <option value="count" ${h.type === 'count' ? 'selected' : ''}>Count target</option>
            </select>
          </label>
          <label class="gr-field">Target (HH:MM or number)
            <input class="gr-input" name="target" value="${esc(h.target || '')}" placeholder="05:30 or 10">
          </label>
        </div>
        <div class="gr-field">Weekdays
          <div class="gr-weekday-picker">
            ${dayLabels.map((lbl, idx) => `<label style="display:inline-flex;align-items:center;gap:4px;font-size:12px;"><input type="checkbox" name="day_${idx}" ${selectedDays.has(idx) ? 'checked' : ''}>${lbl}</label>`).join('')}
          </div>
        </div>
        <label class="gr-field">Tiny version
          <input class="gr-input" name="tiny" required value="${esc(h.tiny)}" placeholder="e.g. 2 minutes only">
        </label>
        <label class="gr-field">Cue (“After X, I will…”)
          <input class="gr-input" name="cue" value="${esc(h.cue)}" placeholder="After brushing my teeth, I will...">
        </label>
        <label class="gr-field">My reason
          <input class="gr-input" name="why" value="${esc(h.why)}" placeholder="Why this matters to me">
        </label>
        <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:4px;">
          ${existing ? `<div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="gr-btn gr-btn-sm" id="gr-m-pause">Pause 7d</button>
            <button type="button" class="gr-btn gr-btn-sm" id="gr-m-archive">Archive</button>
            <button type="button" class="gr-btn gr-btn-sm gr-btn-danger" id="gr-m-delete">Remove</button>
          </div>` : '<span></span>'}
          <button type="submit" class="gr-btn gr-btn-pri">${existing ? 'Save changes' : 'Create habit'}</button>
        </div>
      </form>`);

    modal.querySelector('#gr-m-close').onclick = closeModal;
    modal.querySelectorAll('[data-pick-icon]').forEach((btn) => {
      btn.onclick = () => {
        modal.querySelectorAll('[data-pick-icon]').forEach((b) => b.classList.remove('is-selected'));
        btn.classList.add('is-selected');
        modal.querySelector('input[name="icon"]').value = btn.getAttribute('data-pick-icon');
      };
    });
    const pauseBtn = modal.querySelector('#gr-m-pause');
    if (pauseBtn && existing) {
      pauseBtn.onclick = () => {
        const t = root.GrowthEngine.getGrowthDate();
        const to = root.GrowthEngine.addDays(t, 6);
        root.GrowthStore.pauseHabit(existing.id, t, to);
        closeModal();
        render(_storeRef, _paneRef);
      };
    }
    const archBtn = modal.querySelector('#gr-m-archive');
    if (archBtn && existing) {
      archBtn.onclick = () => {
        root.GrowthStore.archiveHabit(existing.id, root.GrowthEngine.getGrowthDate());
        closeModal();
        render(_storeRef, _paneRef);
      };
    }
    const delBtn = modal.querySelector('#gr-m-delete');
    if (delBtn && existing) {
      delBtn.onclick = async () => {
        const ok = (root.GateDialog && typeof root.GateDialog.confirm === 'function')
          ? await root.GateDialog.confirm(`Remove "${existing.title}" from your habits?`, { title: 'Remove habit', danger: true })
          : true;
        if (!ok) return;
        root.GrowthStore.removeHabit(existing.id);
        closeModal();
        render(_storeRef, _paneRef);
      };
    }
    modal.querySelector('#gr-habit-form').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const days = [];
      for (let i = 0; i < 7; i++) if (fd.get(`day_${i}`)) days.push(i);
      const payload = {
        title: fd.get('title'),
        icon: fd.get('icon'),
        type: fd.get('type'),
        target: fd.get('target') || null,
        days: days.length ? days : [0, 1, 2, 3, 4, 5, 6],
        tiny: fd.get('tiny'),
        cue: fd.get('cue'),
        why: fd.get('why')
      };
      if (existing) root.GrowthStore.updateHabit(existing.id, payload);
      else root.GrowthStore.addHabit(payload);
      closeModal();
      render(_storeRef, _paneRef);
    };
  }

  function openManageHabitsModal() {
    const data = root.GrowthStore.loadData();
    const hidden = (data.habits || []).filter((h) => h.archivedFrom || (Array.isArray(h.pausedRanges) && h.pausedRanges.length > 0));
    const rows = hidden.map((h) => `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px;border:1px solid var(--border);border-radius:10px;">
        <div>
          <div style="font-weight:600;font-size:13px;">${esc(h.title)}</div>
          <div style="font-size:11.5px;color:var(--text-muted);">${h.archivedFrom ? `Archived from ${esc(h.archivedFrom)}` : 'Paused'}</div>
        </div>
        <div style="display:flex;gap:6px;">
          <button type="button" class="gr-btn gr-btn-sm gr-btn-pri" data-restore-id="${esc(h.id)}">Restore</button>
          <button type="button" class="gr-btn gr-btn-sm gr-btn-danger" data-delete-id="${esc(h.id)}">Remove</button>
        </div>
      </div>`).join('');

    const modal = openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <h3 style="margin:0;font-size:16px;">Archived &amp; Paused Habits</h3>
        <button type="button" class="gr-btn gr-btn-sm" id="gr-m-close">Close</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${rows || '<p class="text-sm text-muted">All habits are currently active.</p>'}
      </div>`);
    modal.querySelector('#gr-m-close').onclick = closeModal;
    modal.querySelectorAll('[data-restore-id]').forEach((btn) => {
      btn.onclick = () => {
        root.GrowthStore.restoreHabit(btn.getAttribute('data-restore-id'));
        closeModal();
        render(_storeRef, _paneRef);
      };
    });
    modal.querySelectorAll('[data-delete-id]').forEach((btn) => {
      btn.onclick = () => {
        root.GrowthStore.removeHabit(btn.getAttribute('data-delete-id'));
        closeModal();
        render(_storeRef, _paneRef);
      };
    });
  }

  function openMonthlyGoalModal(slotIdx) {
    const data = root.GrowthStore.loadData();
    const todayStr = root.GrowthEngine.getGrowthDate();
    const monthKey = root.GrowthEngine.getMonthKey(todayStr);
    const existing = (data.monthly[monthKey] && data.monthly[monthKey][slotIdx]) || { title: '', type: 'yesno', target: 10, habitId: '' };
    const habits = (data.habits || []).filter((h) => !h.archivedFrom);

    const modal = openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <h3 style="margin:0;font-size:16px;">Monthly Goal #${slotIdx + 1} (${esc(monthKey)})</h3>
        <button type="button" class="gr-btn gr-btn-sm" id="gr-m-close">Close</button>
      </div>
      <form id="gr-monthly-form" style="display:flex;flex-direction:column;gap:10px;">
        <label class="gr-field">Goal title
          <input class="gr-input" name="title" required value="${esc(existing.title || '')}" placeholder="e.g. Solve 12 full mocks">
        </label>
        <label class="gr-field">Tracking type
          <select class="gr-select" name="type">
            <option value="yesno" ${existing.type === 'yesno' ? 'selected' : ''}>Yes / No</option>
            <option value="number" ${existing.type === 'number' ? 'selected' : ''}>Number target (e.g. 12 mocks)</option>
            <option value="habit" ${existing.type === 'habit' ? 'selected' : ''}>Linked to a habit (auto-counted days)</option>
          </select>
        </label>
        <label class="gr-field">Target count (for Number or Habit)
          <input class="gr-input" type="number" min="1" name="target" value="${esc(existing.target || 12)}">
        </label>
        <label class="gr-field">Linked habit (if Habit type)
          <select class="gr-select" name="habitId">
            ${habits.map((h) => `<option value="${esc(h.id)}" ${existing.habitId === h.id ? 'selected' : ''}>${esc(h.title)}</option>`).join('')}
          </select>
        </label>
        <div style="display:flex;justify-content:space-between;gap:8px;">
          <button type="button" class="gr-btn gr-btn-sm gr-btn-danger" id="gr-mg-clear">Remove goal</button>
          <button type="submit" class="gr-btn gr-btn-pri">Save goal</button>
        </div>
      </form>`);
    modal.querySelector('#gr-m-close').onclick = closeModal;
    modal.querySelector('#gr-mg-clear').onclick = () => {
      root.GrowthStore.clearMonthlyGoal(monthKey, slotIdx);
      closeModal();
      render(_storeRef, _paneRef);
    };
    modal.querySelector('#gr-monthly-form').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      root.GrowthStore.saveMonthlyGoal(monthKey, slotIdx, {
        title: String(fd.get('title') || '').trim(),
        type: fd.get('type'),
        target: Math.max(1, Number(fd.get('target')) || 1),
        habitId: fd.get('type') === 'habit' ? fd.get('habitId') : null
      });
      closeModal();
      render(_storeRef, _paneRef);
    };
  }

  function openLastMonthReviewModal() {
    const data = root.GrowthStore.loadData();
    const todayStr = root.GrowthEngine.getGrowthDate();
    const [y, m] = root.GrowthEngine.getMonthKey(todayStr).split('-').map(Number);
    const prevDate = new Date(y, m - 2, 1);
    const prevKey = `${prevDate.getFullYear()}-${prevDate.getMonth() + 1 < 10 ? '0' + (prevDate.getMonth() + 1) : prevDate.getMonth() + 1}`;
    const curKey = root.GrowthEngine.getMonthKey(todayStr);
    const prevGoals = Array.isArray(data.monthly[prevKey]) ? data.monthly[prevKey] : [];
    const lectureDatesMap = (_storeRef && _storeRef.state && _storeRef.state.lecture_dates) || {};

    const rows = prevGoals.filter((g) => g && g.title).map((g, i) => {
      const p = root.GrowthEngine.getMonthlyGoalProgress(g, data, prevKey, lectureDatesMap);
      return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px;border:1px solid var(--border);border-radius:10px;">
        <div><strong>${esc(g.title)}</strong><div style="font-size:12px;color:var(--text-muted);">${p.current}/${p.target} (${p.pct}%)</div></div>
        <button type="button" class="gr-btn gr-btn-sm gr-btn-pri" data-carry-idx="${i}">Carry forward</button>
      </div>`;
    }).join('');

    const modal = openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <h3 style="margin:0;font-size:16px;">${esc(prevKey)} Review</h3>
        <button type="button" class="gr-btn gr-btn-sm" id="gr-m-close">Close</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${rows || '<p class="text-sm text-muted">No goals were set last month.</p>'}
      </div>`);
    modal.querySelector('#gr-m-close').onclick = closeModal;
    modal.querySelectorAll('[data-carry-idx]').forEach((btn) => {
      btn.onclick = () => {
        const g = prevGoals[Number(btn.getAttribute('data-carry-idx'))];
        if (!g) return;
        const curSlots = Array.isArray(data.monthly[curKey]) ? data.monthly[curKey] : [null, null, null];
        let emptySlot = curSlots.findIndex((x) => !x || !x.title);
        if (emptySlot === -1) emptySlot = 0;
        root.GrowthStore.saveMonthlyGoal(curKey, emptySlot, {
          title: g.title, type: g.type, target: g.target, habitId: g.habitId, progress: 0, doneAt: null
        });
        closeModal();
        render(_storeRef, _paneRef);
      };
    });
  }

  function openDayDetailModal(dateStr, allowOlderEdit) {
    const data = root.GrowthStore.loadData();
    const todayStr = root.GrowthEngine.getGrowthDate();
    const yestStr = root.GrowthEngine.addDays(todayStr, -1);
    const isRecent = dateStr === todayStr || dateStr === yestStr;
    const canEdit = isRecent || allowOlderEdit;
    const lectureDatesMap = (_storeRef && _storeRef.state && _storeRef.state.lecture_dates) || {};
    const scheduled = (data.habits || []).filter((h) => root.GrowthEngine.isHabitScheduledOnDate(h, dateStr));
    const noteObj = (data.notes && data.notes[dateStr]) || { text: '' };

    const rows = scheduled.map((h) => {
      const e = root.GrowthEngine.getEffectiveHabitLog(h, dateStr, data.logs, lectureDatesMap);
      const valStr = e.value ? ` · ${esc(root.GrowthEngine.formatTime12h(e.value) || String(e.value))}` : '';
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px;border:1px solid var(--border);border-radius:10px;">
          <div>
            <div style="font-weight:600;font-size:13px;">${esc(h.title)}</div>
            <div style="font-size:11.5px;color:var(--text-muted);">Status: ${esc(e.status)}${valStr}</div>
          </div>
          ${canEdit && h.autoType !== 'lectures' ? `
          <div style="display:flex;gap:4px;">
            <button type="button" class="gr-btn gr-btn-sm ${e.status === 'done' ? 'gr-btn-pri' : ''}" data-day-tick="${esc(h.id)}" data-st="done">Done</button>
            <button type="button" class="gr-btn gr-btn-sm ${e.status === 'tiny' ? 'gr-btn-pri' : ''}" data-day-tick="${esc(h.id)}" data-st="tiny">Tiny</button>
            <button type="button" class="gr-btn gr-btn-sm" data-day-tick="${esc(h.id)}" data-st="none">Clear</button>
          </div>` : ''}
        </div>`;
    }).join('');

    const modal = openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <h3 style="margin:0;font-size:16px;">${esc(dateStr)}</h3>
        <button type="button" class="gr-btn gr-btn-sm" id="gr-m-close">Close</button>
      </div>
      ${!canEdit ? `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;border-radius:10px;background:var(--surface-soft);border:1px solid var(--border);font-size:12px;">
        <span>Older day (read-only)</span>
        <button type="button" class="gr-btn gr-btn-sm" id="gr-unlock-old">Unlock correction</button>
      </div>` : ''}
      <div style="display:flex;flex-direction:column;gap:8px;">${rows || '<p class="text-sm text-muted">No habits scheduled for this day.</p>'}</div>
      <form id="gr-day-note-form" style="display:flex;flex-direction:column;gap:6px;">
        <label class="gr-field">One-line note
          <input class="gr-input" name="note" value="${esc(noteObj.text || '')}" placeholder="How did this day feel?">
        </label>
        <button type="submit" class="gr-btn gr-btn-pri gr-btn-sm" style="align-self:flex-start;">Save note</button>
      </form>`, dateStr);

    modal.querySelector('#gr-m-close').onclick = closeModal;
    const unlockBtn = modal.querySelector('#gr-unlock-old');
    if (unlockBtn) {
      unlockBtn.onclick = async () => {
        const ok = (root.GateDialog && typeof root.GateDialog.confirm === 'function')
          ? await root.GateDialog.confirm(`Edit habit logs for ${dateStr}?`, { title: 'Confirm past correction' })
          : true;
        if (ok) openDayDetailModal(dateStr, true);
      };
    }
    modal.querySelectorAll('[data-day-tick]').forEach((btn) => {
      btn.onclick = () => {
        const hid = btn.getAttribute('data-day-tick');
        const st = btn.getAttribute('data-st');
        if (st === 'none') root.GrowthStore.undoHabit(dateStr, hid);
        else root.GrowthStore.tickHabit(dateStr, hid, st, null);
        openDayDetailModal(dateStr, canEdit);
        render(_storeRef, _paneRef);
      };
    });
    modal.querySelector('#gr-day-note-form').onsubmit = (e) => {
      e.preventDefault();
      root.GrowthStore.saveNote(dateStr, new FormData(e.target).get('note'));
      closeModal();
      render(_storeRef, _paneRef);
    };
  }

  function bindEvents(pane) {
    if (_boundPane !== pane) {
      _boundPane = pane;
      pane.addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-gr-action]');
        if (!btn) return;
        const action = btn.getAttribute('data-gr-action');
        if (!action || action === 'noop') return;
        const data = root.GrowthStore.loadData();
        const todayStr = root.GrowthEngine.getGrowthDate();
        const prepStart = (_storeRef && _storeRef.state && _storeRef.state.prep_start_date) || '2026-11-01';
        const theme = root.GrowthEngine.getDayTheme(todayStr, prepStart, (_storeRef && _storeRef.theme) || 'dark');

        if (action === 'set-tone') {
          root.GrowthStore.updateSettings({ tone: btn.getAttribute('data-tone') });
          render(_storeRef, _paneRef);
          return;
        }
        if (action === 'tick-done' || action === 'tick-tiny') {
          const hid = btn.getAttribute('data-habit-id');
          const cur = (data.logs[todayStr] && data.logs[todayStr][hid]) || {};
          if (action === 'tick-done' && (cur.status === 'done' || cur.status === 'tiny')) {
            root.GrowthStore.undoHabit(todayStr, hid);
            updateQuestInPlace(hid);
            showGrowthToast('Tick undone.', theme);
          } else {
            const st = action === 'tick-tiny' ? 'tiny' : 'done';
            root.GrowthStore.tickHabit(todayStr, hid, st, null);
            _justTickedId = hid;
            _justTickedXp = st === 'tiny' ? 6 : 10;
            if (hid === 'exercise') _justPushup = true;
            updateQuestInPlace(hid);
            showGrowthToast(st === 'tiny' ? '+6 XP · Tiny win!' : '+10 XP · Nice work, Nandini!', theme);
          }
          return;
        }
        if (action === 'step-count') {
          const hid = btn.getAttribute('data-habit-id');
          const delta = Number(btn.getAttribute('data-delta')) || 1;
          const h = (data.habits || []).find((x) => x.id === hid);
          if (!h) return;
          const cur = (data.logs[todayStr] && data.logs[todayStr][hid]) || {};
          const nextVal = Math.max(0, (Number(cur.value) || 0) + delta);
          const target = Math.max(1, Number(h.target) || 1);
          const st = nextVal >= target ? 'done' : (nextVal > 0 ? 'tiny' : 'none');
          if (st === 'none') root.GrowthStore.undoHabit(todayStr, hid);
          else {
            if (st === 'done') _justTickedId = hid;
            root.GrowthStore.tickHabit(todayStr, hid, st, nextVal);
          }
          updateQuestInPlace(hid);
          return;
        }
        if (action === 'tick-time') {
          const hid = btn.getAttribute('data-habit-id');
          const h = (data.habits || []).find((x) => x.id === hid);
          if (!h) return;
          const cur = (data.logs[todayStr] && data.logs[todayStr][hid]) || {};
          if (cur.status === 'done' || cur.status === 'tiny' || cur.status === 'late') {
            root.GrowthStore.undoHabit(todayStr, hid);
            updateQuestInPlace(hid);
            showGrowthToast('Time log undone.', theme);
            return;
          }
          const hhmm = root.GrowthEngine.formatTimeFromDate(new Date());
          const st = root.GrowthEngine.evaluateTimeCutoff(h, hhmm);
          root.GrowthStore.tickHabit(todayStr, hid, st, hhmm);
          _justTickedId = hid;
          _justTickedXp = st === 'late' ? 0 : (st === 'tiny' ? 6 : 10);
          updateQuestInPlace(hid);
          showGrowthToast(st === 'late' ? 'Logged honestly (0 XP).' : (st === 'tiny' ? '+6 XP · Tiny window!' : '+10 XP · Right on time!'), theme);
          return;
        }
        if (action === 'undo-habit') {
          const hid = btn.getAttribute('data-habit-id');
          root.GrowthStore.undoHabit(todayStr, hid);
          updateQuestInPlace(hid);
          showGrowthToast('Undone.', theme);
          return;
        }
        if (action === 'log-yest-sleep') {
          const yestStr = root.GrowthEngine.addDays(todayStr, -1);
          root.GrowthStore.tickHabit(yestStr, 'sleep', btn.getAttribute('data-status'), null);
          render(_storeRef, _paneRef);
          showGrowthToast('Saved to last night.', theme);
          return;
        }
        if (action === 'add-habit') { openHabitModal(null); return; }
        if (action === 'edit-habit') { openHabitModal(btn.getAttribute('data-habit-id')); return; }
        if (action === 'manage-habits') { openManageHabitsModal(); return; }
        if (action === 'remove-habit') {
          const hid = btn.getAttribute('data-habit-id');
          const h = (data.habits || []).find((x) => x.id === hid);
          if (!h) return;
          const ok = (root.GateDialog && typeof root.GateDialog.confirm === 'function')
            ? await root.GateDialog.confirm(`Remove "${h.title}" from your habits?`, { title: 'Remove habit', danger: true })
            : true;
          if (!ok) return;
          root.GrowthStore.removeHabit(hid);
          render(_storeRef, _paneRef);
          showGrowthToast(`Removed "${h.title}".`, theme);
          return;
        }
        if (action === 'add-suggestion') {
          const tpl = root.GrowthStore.SUGGESTION_TEMPLATES.find((s) => s.id === btn.getAttribute('data-sug-id'));
          if (tpl) {
            root.GrowthStore.addHabit(Object.assign({}, tpl, { days: [0, 1, 2, 3, 4, 5, 6] }));
            render(_storeRef, _paneRef);
          }
          return;
        }
        if (action === 'add-auto-lectures') {
          root.GrowthStore.addHabit({
            id: 'auto_lectures',
            title: '2.5 lectures today',
            icon: 'book',
            type: 'count',
            target: 2.5,
            autoType: 'lectures',
            tiny: '1 lecture today',
            cue: 'Synced automatically from course progress',
            why: 'Steady daily GATE lecture momentum'
          });
          render(_storeRef, _paneRef);
          return;
        }
        if (action === 'edit-monthly') { openMonthlyGoalModal(Number(btn.getAttribute('data-slot'))); return; }
        if (action === 'add-monthly-auto') {
          const mk = root.GrowthEngine.getMonthKey(todayStr);
          const slots = Array.isArray(data.monthly[mk]) ? data.monthly[mk] : [null, null, null];
          let emptySlot = slots.findIndex((x) => !x || !x.title);
          if (emptySlot === -1) {
            showGrowthToast('All 3 monthly goal slots are in use. Edit or remove one first.', theme);
            return;
          }
          openMonthlyGoalModal(emptySlot);
          return;
        }
        if (action === 'remove-monthly') {
          const slot = Number(btn.getAttribute('data-slot'));
          const mk = root.GrowthEngine.getMonthKey(todayStr);
          const g = data.monthly[mk] && data.monthly[mk][slot];
          const ok = (root.GateDialog && typeof root.GateDialog.confirm === 'function')
            ? await root.GateDialog.confirm(`Remove monthly goal "${(g && g.title) || `#${slot + 1}`}"?`, { title: 'Remove monthly goal', danger: true })
            : true;
          if (!ok) return;
          root.GrowthStore.clearMonthlyGoal(mk, slot);
          render(_storeRef, _paneRef);
          showGrowthToast('Monthly goal removed.', theme);
          return;
        }
        if (action === 'toggle-monthly-yesno') {
          const slot = Number(btn.getAttribute('data-slot'));
          const mk = root.GrowthEngine.getMonthKey(todayStr);
          const g = data.monthly[mk] && data.monthly[mk][slot];
          if (!g) return;
          const nextDone = g.doneAt ? null : new Date().toISOString();
          if (nextDone) _justCompletedMonthlyId = g.id || String(slot);
          root.GrowthStore.saveMonthlyGoal(mk, slot, { doneAt: nextDone });
          render(_storeRef, _paneRef);
          return;
        }
        if (action === 'step-monthly') {
          const slot = Number(btn.getAttribute('data-slot'));
          const delta = Number(btn.getAttribute('data-delta')) || 1;
          const mk = root.GrowthEngine.getMonthKey(todayStr);
          const g = data.monthly[mk] && data.monthly[mk][slot];
          if (!g) return;
          const nextProg = Math.max(0, (Number(g.progress) || 0) + delta);
          const doneAt = nextProg >= (Number(g.target) || 1) ? (g.doneAt || new Date().toISOString()) : null;
          if (doneAt && !g.doneAt) _justCompletedMonthlyId = g.id || String(slot);
          root.GrowthStore.saveMonthlyGoal(mk, slot, { progress: nextProg, doneAt });
          render(_storeRef, _paneRef);
          return;
        }
        if (action === 'open-month-review') { openLastMonthReviewModal(); return; }
        if (action === 'cal-prev' || action === 'cal-next' || action === 'cal-today') {
          if (action === 'cal-today') {
            _calMonthKey = root.GrowthEngine.getMonthKey(todayStr);
          } else {
            const [y, m] = _calMonthKey.split('-').map(Number);
            const d = new Date(y, m - 1 + (action === 'cal-next' ? 1 : -1), 1);
            _calMonthKey = `${d.getFullYear()}-${d.getMonth() + 1 < 10 ? '0' + (d.getMonth() + 1) : d.getMonth() + 1}`;
          }
          render(_storeRef, _paneRef);
          return;
        }
        if (action === 'cal-filter') {
          _calFilterHabitId = btn.getAttribute('data-habit-id') || 'all';
          render(_storeRef, _paneRef);
          return;
        }
        if (action === 'open-day') {
          openDayDetailModal(btn.getAttribute('data-date'), false);
        }
      });

      pane.addEventListener('submit', (e) => {
        const form = e.target;
        if (!form || form.getAttribute('data-gr-form') !== 'weekly-review') return;
        e.preventDefault();
        const fd = new FormData(form);
        const todayStr = root.GrowthEngine.getGrowthDate();
        root.GrowthStore.saveReview(getWeekKey(todayStr), {
          worked: String(fd.get('worked') || '').trim(),
          blocker: String(fd.get('blocker') || '').trim(),
          change: String(fd.get('change') || '').trim()
        });
        const prepStart = (_storeRef && _storeRef.state && _storeRef.state.prep_start_date) || '2026-11-01';
        const theme = root.GrowthEngine.getDayTheme(todayStr, prepStart, (_storeRef && _storeRef.theme) || 'dark');
        showGrowthToast('Weekly check-in saved!', theme);
      });
    }

    if (!_timersBound && typeof document !== 'undefined') {
      _timersBound = true;
      const checkRollover = () => {
        if (_paneRef) {
          _paneRef.classList.toggle('gr-tab-hidden', Boolean(document.hidden));
        }
        const curDate = root.GrowthEngine.getGrowthDate();
        if (_paneRef && _paneRef.classList.contains('active') && _lastRenderedDate && curDate !== _lastRenderedDate) {
          render(_storeRef, _paneRef);
        }
      };
      setInterval(checkRollover, 60000);
      document.addEventListener('visibilitychange', checkRollover);
      root.addEventListener('growth:changed', () => {
        if (_paneRef && _paneRef.classList.contains('active')) {
          render(_storeRef, _paneRef);
        }
      });
    }
  }

  function getTodayBadgeText(store) {
    if (!root.GrowthStore || !root.GrowthEngine) return '';
    const todayStr = root.GrowthEngine.getGrowthDate();
    const data = root.GrowthStore.loadData();
    const lectureDatesMap = (store && store.state && store.state.lecture_dates) || {};
    const scheduled = (data.habits || []).filter((h) => root.GrowthEngine.isHabitScheduledOnDate(h, todayStr));
    if (scheduled.length === 0) return '';
    let done = 0;
    for (let i = 0; i < scheduled.length; i++) {
      const e = root.GrowthEngine.getEffectiveHabitLog(scheduled[i], todayStr, data.logs, lectureDatesMap);
      if (e.status === 'done' || e.status === 'tiny') done++;
    }
    return `${done}/${scheduled.length}`;
  }

  return {
    render,
    getTodayBadgeText
  };
}));
