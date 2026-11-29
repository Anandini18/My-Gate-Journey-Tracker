/**
 * daily_week.js - Week View (7-column + workload bar) & Agenda View (lazy 14-day timeline)
 * Attaches renderWeekView, renderAgendaView, and destroyAgendaObserver onto window.DailyGoals.
 */
(function (root) {
  'use strict';

  const DailyGoals = root.DailyGoals = root.DailyGoals || {};

  const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const WEEKDAY_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  let agendaObserver = null;
  let agendaRenderedEndDate = null;

  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function icon(name, size) {
    return typeof DailyGoals.icon === 'function' ? DailyGoals.icon(name, size) : '';
  }

  function parseLocalDate(dateStr) {
    if (typeof dateStr !== 'string') return null;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
    if (!m) return null;
    const y = Number(m[1]);
    const mo = Number(m[2]) - 1;
    const d = Number(m[3]);
    const dt = new Date(y, mo, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== mo || dt.getDate() !== d) return null;
    return dt;
  }

  function formatLocalDate(dt) {
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function addDays(dateStr, delta) {
    const dt = parseLocalDate(dateStr) || new Date();
    return formatLocalDate(new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + Number(delta || 0)));
  }

  function getTodayISO() {
    return formatLocalDate(new Date());
  }

  function getWeekStartDate(anchorDateStr, weekStartDow) {
    const dt = parseLocalDate(anchorDateStr) || new Date();
    const dow = dt.getDay();
    const startDow = weekStartDow === 0 ? 0 : 1; // 0 = Sun, 1 = Mon
    const diff = (dow - startDow + 7) % 7;
    return formatLocalDate(new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() - diff));
  }

  function computeDayMinutes(dayView) {
    if (!dayView) return 0;
    let mins = 0;
    (dayView.lectureItems || []).forEach(it => {
      const m = Number(it.minutes || 0) || (it.durationSecs ? Math.round(it.durationSecs / 60) : 0);
      mins += m > 0 ? m : 40; // fallback estimate for workload bar if duration absent
    });
    (dayView.taskItems || []).forEach(t => {
      const m = Number(t.minutes || 0);
      mins += m > 0 ? m : 20;
    });
    return mins;
  }

  function formatMinsShort(mins) {
    const m = Math.round(Number(mins) || 0);
    if (m <= 0) return '0m';
    const h = Math.floor(m / 60);
    const r = m % 60;
    if (h > 0 && r > 0) return `${h}h ${r}m`;
    if (h > 0) return `${h}h`;
    return `${r}m`;
  }

  function buildMiniRingSvg(done, assigned) {
    const size = 24;
    const stroke = 2.6;
    const r = (size - stroke) / 2;
    const circ = 2 * Math.PI * r;
    const pct = assigned > 0 ? Math.min(1, Math.max(0, done / assigned)) : 0;
    const offset = circ * (1 - pct);
    return `<svg class="dg-ring-svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
      <circle class="dg-ring-track" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}"></circle>
      <circle class="dg-ring-prog" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"></circle>
    </svg>`;
  }

  function buildCompactCardHtml(kind, item, dateStr) {
    if (kind === 'lecture') {
      const label = item.lectureNumber != null ? `L${item.lectureNumber}: ${item.title}` : item.title;
      return `
        <div
          class="dg-wk-item${item.done ? ' is-done' : ''}"
          data-dg-dnd-kind="lecture"
          data-dg-dnd-id="${esc(item.id)}"
          data-dg-date="${esc(dateStr)}"
          tabindex="0"
          aria-label="${esc(label)} (press M to move)"
        >
          <button
            type="button"
            role="checkbox"
            class="dg-row-check dg-wk-check${item.done ? ' is-checked' : ''}"
            data-dg-action="toggle-item"
            data-dg-item-id="${esc(item.id)}"
            data-dg-date="${esc(dateStr)}"
            aria-checked="${item.done ? 'true' : 'false'}"
            aria-label="Mark ${esc(item.title)} as ${item.done ? 'incomplete' : 'done'}"
          >${icon('check-circle', 13)}</button>
          <span class="dg-wk-item-icon">${icon('play-circle', 13)}</span>
          <span class="dg-wk-item-title">${esc(label)}</span>
        </div>
      `;
    }

    const taskIcon = item.icon || 'check-circle';
    const suffix = item.target != null ? ` (${item.progress}/${item.target})` : '';
    return `
      <div
        class="dg-wk-item${item.done ? ' is-done' : ''}"
        data-dg-dnd-kind="task"
        data-dg-dnd-id="${esc(item.id)}"
        data-dg-date="${esc(dateStr)}"
        tabindex="0"
        aria-label="${esc(item.title)} (press M to move)"
      >
        <button
          type="button"
          role="checkbox"
          class="dg-row-check dg-wk-check${item.done ? ' is-checked' : ''}"
          data-dg-action="toggle-task"
          data-dg-task-id="${esc(item.id)}"
          data-dg-date="${esc(dateStr)}"
          aria-checked="${item.done ? 'true' : 'false'}"
          aria-label="Mark ${esc(item.title)} as ${item.done ? 'incomplete' : 'done'}"
        >${icon('check-circle', 13)}</button>
        <span class="dg-wk-item-icon">${icon(taskIcon, 13)}</span>
        <span class="dg-wk-item-title">${esc(item.title + suffix)}</span>
      </div>
    `;
  }

  function renderWeekView(container, state, anchorDateStr, todayStr) {
    if (!container) return;
    const settings = typeof DailyGoals.getSettings === 'function' ? DailyGoals.getSettings() : { weekStart: 1 };
    const startStr = getWeekStartDate(anchorDateStr || todayStr, settings.weekStart);

    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(startStr, i);
      const dv = DailyGoals.getDayView(d, state);
      const mins = computeDayMinutes(dv);
      days.push({ date: d, dayView: dv, mins: mins });
    }

    const totalMins = days.reduce((s, x) => s + x.mins, 0);
    const avgMins = totalMins / 7;
    const maxMins = Math.max(60, ...days.map(x => x.mins));
    const endStr = days[6].date;
    const startDt = parseLocalDate(startStr);
    const endDt = parseLocalDate(endStr);
    const rangeLabel = startDt && endDt
      ? `${startDt.getDate()} ${MONTH_SHORT[startDt.getMonth()]} – ${endDt.getDate()} ${MONTH_SHORT[endDt.getMonth()]} ${endDt.getFullYear()}`
      : `${startStr} – ${endStr}`;

    const totalItems = days.reduce((s, x) => s + x.dayView.assigned, 0);

    container.innerHTML = `
      <div class="dg-week-shell">
        <div class="dg-week-nav-bar">
          <button type="button" class="dg-btn dg-btn-icon" data-dg-action="prev-week" aria-label="Previous week">${icon('chevron-left', 16)}</button>
          <span class="dg-week-range-title">${esc(rangeLabel)}</span>
          <button type="button" class="dg-btn dg-btn-icon" data-dg-action="next-week" aria-label="Next week">${icon('chevron-right', 16)}</button>
        </div>

        <div class="dg-week-grid" role="region" aria-label="7-day week schedule">
          ${days.map(entry => {
            const dt = parseLocalDate(entry.date);
            const isToday = entry.date === todayStr;
            const isOverload = avgMins > 0 && entry.mins > avgMins * 1.5;
            const barPct = Math.min(100, Math.round((entry.mins / maxMins) * 100));
            const itemsHtml = [
              ...entry.dayView.lectureItems.map(it => buildCompactCardHtml('lecture', it, entry.date)),
              ...entry.dayView.taskItems.map(t => buildCompactCardHtml('task', t, entry.date))
            ].join('');

            return `
              <div class="dg-week-col${isToday ? ' is-today' : ''}" data-dg-date="${esc(entry.date)}">
                <div class="dg-week-col-head">
                  <button type="button" class="dg-week-day-btn" data-dg-action="open-day" data-dg-date="${esc(entry.date)}">
                    <span class="dg-week-dow">${dt ? WEEKDAY_SHORT[dt.getDay()] : ''}</span>
                    <span class="dg-week-num">${dt ? dt.getDate() : ''}</span>
                  </button>
                  <div class="dg-week-head-right">
                    ${entry.dayView.assigned > 0 ? buildMiniRingSvg(entry.dayView.done, entry.dayView.assigned) : ''}
                    <button type="button" class="dg-icon-btn dg-week-add-btn" data-dg-action="open-add-task" data-dg-date="${esc(entry.date)}" aria-label="Add task for ${esc(entry.date)}" title="Add task">${icon('plus', 14)}</button>
                  </div>
                </div>
                <div class="dg-workload-wrap" title="Estimated workload: ${formatMinsShort(entry.mins)}">
                  <div class="dg-workload-bar${isOverload ? ' is-overload' : ''}" style="width:${barPct}%"></div>
                </div>
                <div class="dg-week-col-body">
                  ${itemsHtml || '<div class="dg-week-empty-col">Free day</div>'}
                </div>
              </div>
            `;
          }).join('')}
        </div>
        ${totalItems === 0 ? `<div class="dg-view-empty-note">${icon('sprout', 16)}<span>Quiet week ahead. Tap + on any day to add a task.</span></div>` : ''}
      </div>
    `;

    // On mobile, smoothly center today's column if present
    const todayCol = container.querySelector('.dg-week-col.is-today');
    if (todayCol && typeof root !== 'undefined' && root.innerWidth <= 760 && typeof todayCol.scrollIntoView === 'function') {
      todayCol.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'auto' });
    }
  }

  function destroyAgendaObserver() {
    if (agendaObserver) {
      agendaObserver.disconnect();
      agendaObserver = null;
    }
    agendaRenderedEndDate = null;
  }

  function buildAgendaGroupHtml(label, dateStr, dayView, isOverdue) {
    const itemsHtml = [
      ...dayView.lectureItems.map(it => buildCompactCardHtml('lecture', it, dateStr)),
      ...dayView.taskItems.map(t => buildCompactCardHtml('task', t, dateStr))
    ].join('');

    return `
      <section class="dg-agenda-group${isOverdue ? ' is-overdue' : ''}" data-dg-date="${esc(dateStr)}">
        <header class="dg-agenda-sticky-head">
          <button type="button" class="dg-agenda-date-btn" data-dg-action="open-day" data-dg-date="${esc(dateStr)}">
            <span>${esc(label)}</span>
          </button>
          <span class="dg-agenda-count">${dayView.done}/${dayView.assigned} done</span>
        </header>
        <div class="dg-agenda-items">${itemsHtml}</div>
      </section>
    `;
  }

  function collectOverdueItems(state, todayStr) {
    const overdueLecs = (state.items || []).filter(it => it && it.date && it.date < todayStr && !it.done);
    return overdueLecs;
  }

  function appendAgendaChunk(listEl, state, startDate, numDays) {
    let added = 0;
    const frag = [];
    for (let i = 0; i < numDays; i++) {
      const d = addDays(startDate, i);
      const dv = DailyGoals.getDayView(d, state);
      agendaRenderedEndDate = d;
      if (dv.assigned === 0) continue;
      const dt = parseLocalDate(d);
      const lbl = dt
        ? `${WEEKDAY_FULL[dt.getDay()]}, ${dt.getDate()} ${MONTH_SHORT[dt.getMonth()]}`
        : d;
      frag.push(buildAgendaGroupHtml(lbl, d, dv, false));
      added++;
    }
    if (frag.length > 0) {
      listEl.insertAdjacentHTML('beforeend', frag.join(''));
    }
    return added;
  }

  function renderAgendaView(container, state, todayStr) {
    if (!container) return;
    destroyAgendaObserver();

    const overdueLecs = collectOverdueItems(state, todayStr);
    const overdueHtml = overdueLecs.length > 0
      ? `
        <section class="dg-agenda-group is-overdue">
          <header class="dg-agenda-sticky-head">
            <span class="dg-agenda-overdue-title">${icon('clock', 14)}<span>Overdue (${overdueLecs.length})</span></span>
          </header>
          <div class="dg-agenda-items">
            ${overdueLecs.map(it => buildCompactCardHtml('lecture', it, it.date)).join('')}
          </div>
        </section>
      `
      : '';

    container.innerHTML = `
      <div class="dg-agenda-shell">
        ${overdueHtml}
        <div class="dg-agenda-list" id="dg-agenda-list"></div>
        <div class="dg-agenda-sentinel" id="dg-agenda-sentinel" aria-hidden="true"></div>
      </div>
    `;

    const listEl = container.querySelector('#dg-agenda-list');
    const sentinel = container.querySelector('#dg-agenda-sentinel');
    if (!listEl) return;

    let totalAdded = appendAgendaChunk(listEl, state, todayStr, 14);
    if (totalAdded === 0 && overdueLecs.length === 0) {
      listEl.innerHTML = `
        <div class="dg-view-empty-note">
          ${icon('sparkles', 16)}
          <span>Nothing scheduled in the next 14 days. Tap "+ Add Task" above to plan something.</span>
        </div>
      `;
    }

    if (sentinel && typeof IntersectionObserver === 'function') {
      let chunksLoaded = 1;
      agendaObserver = new IntersectionObserver((entries) => {
        if (!entries.some(en => en.isIntersecting)) return;
        if (chunksLoaded >= 12 || !agendaRenderedEndDate) {
          destroyAgendaObserver();
          return;
        }
        const nextStart = addDays(agendaRenderedEndDate, 1);
        appendAgendaChunk(listEl, DailyGoals.getAll(), nextStart, 14);
        chunksLoaded++;
      }, { rootMargin: '180px' });
      agendaObserver.observe(sentinel);
    }
  }

  Object.assign(DailyGoals, {
    renderWeekView,
    renderAgendaView,
    destroyAgendaObserver,
    getWeekStartDate
  });
})(typeof window !== 'undefined' ? window : globalThis);
