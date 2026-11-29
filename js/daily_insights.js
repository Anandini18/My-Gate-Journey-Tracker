/**
 * daily_insights.js - Smart Catch-Up Assistant & Collapsible Insights Panel
 * Pure inline SVG charts + GitHub-style heatmap + Weekly Review + Subject Pace.
 */
(function (root) {
  'use strict';

  const DailyGoals = root.DailyGoals = root.DailyGoals || {};

  const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const WEEKDAY_FULL = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];

  let heatmapObserver = null;
  let lastCatchUpUndo = null;
  let insightTooltipEl = null;
  let tooltipListenersBound = false;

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

  function formatShortDate(dateStr) {
    const dt = parseLocalDate(dateStr);
    if (!dt) return dateStr;
    return `${dt.getDate()} ${MONTH_SHORT[dt.getMonth()]}`;
  }

  function showToast(text, undoData) {
    if (typeof document === 'undefined') return;
    const box = document.getElementById('toast-container');
    if (!box) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    const span = document.createElement('span');
    span.textContent = text;
    toast.appendChild(span);

    if (undoData) {
      lastCatchUpUndo = undoData;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dg-toast-undo';
      btn.setAttribute('data-dg-action', 'catchup-undo');
      btn.textContent = 'Undo';
      toast.appendChild(btn);
    }

    box.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 160);
    }, undoData ? 4500 : 2400);
  }

  function computeSubjectPace(plan, planItems, todayStr) {
    const total = planItems.length;
    const done = planItems.filter(it => it.done).length;
    const expected = planItems.filter(it => it.date && it.date <= todayStr).length;
    const delta = done - expected;

    // Estimate finish date from actual pace since plan.startDate
    let estFinishStr = plan.endDate || '';
    const startDt = parseLocalDate(plan.startDate);
    const todayDt = parseLocalDate(todayStr);
    if (startDt && todayDt && done > 0 && done < total) {
      const elapsedDays = Math.max(1, Math.round((todayDt - startDt) / 86400000) + 1);
      const ratePerDay = done / elapsedDays;
      if (ratePerDay > 0) {
        const remDays = Math.ceil((total - done) / ratePerDay);
        estFinishStr = addDays(todayStr, remDays);
      }
    }

    let status = 'on track';
    let arrow = 'trending-up';
    if (delta > 0) {
      status = `ahead by ${delta}`;
      arrow = 'trending-up';
    } else if (delta < 0) {
      status = `behind by ${Math.abs(delta)}`;
      arrow = 'trending-down';
    }

    return { total, done, delta, status, arrow, estFinishStr };
  }

  function getOverdueLectures(state, todayStr) {
    const items = Array.isArray(state.items) ? state.items : [];
    return items
      .filter(it => it && it.date && it.date < todayStr && !it.done)
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  }

  function buildSpreadPreview(overdue, todayStr) {
    const days = [];
    for (let i = 0; i < 5; i++) days.push(addDays(todayStr, i));
    const counts = new Array(5).fill(0);
    const assignments = overdue.map((it, idx) => {
      const slot = idx % 5;
      counts[slot]++;
      return { id: it.id, prevDate: it.date, nextDate: days[slot] };
    });
    const summary = days.map((d, i) => {
      const dt = parseLocalDate(d);
      return `${dt ? WEEKDAY_SHORT[dt.getDay()] : d} ${counts[i]}`;
    }).filter((_, i) => counts[i] > 0).join(', ');
    return { assignments, summary };
  }

  function renderCatchUpBanner(container, state, todayStr) {
    if (!container) return;
    const overdue = getOverdueLectures(state, todayStr);
    if (overdue.length === 0) {
      container.innerHTML = '';
      return;
    }

    const tooMany = overdue.length > 14;
    const topPlanId = overdue[0].planId;
    const topPlan = (state.plans || []).find(p => p && p.id === topPlanId);
    const topSubjId = topPlan ? topPlan.subjectId : overdue[0].subjectId;

    container.innerHTML = `
      <div class="dg-catchup-banner" role="region" aria-label="Catch-up assistant">
        <div class="dg-catchup-left">
          <span class="dg-catchup-icon">${icon('sparkles', 16)}</span>
          <div>
            <div class="dg-catchup-title">You have ${overdue.length} lecture${overdue.length === 1 ? '' : 's'} to catch up on</div>
            ${tooMany ? '<div class="dg-catchup-sub">Consider extending your plan end date for a calmer daily pace.</div>' : ''}
          </div>
        </div>
        <div class="dg-catchup-actions">
          <button type="button" class="dg-btn" data-dg-action="catchup-preview-spread">${icon('calendar', 14)}<span>Spread over next 5 days</span></button>
          <button type="button" class="dg-btn" data-dg-action="catchup-add-today">${icon('plus', 14)}<span>Add to today</span></button>
          ${tooMany && topSubjId
            ? `<button type="button" class="dg-btn dg-btn-primary" data-dg-action="open-subject-plan" data-dg-subject-id="${esc(topSubjId)}">${icon('sliders', 14)}<span>Extend plan</span></button>`
            : `<button type="button" class="dg-btn" data-dg-action="catchup-preview-rebalance" data-dg-plan-id="${esc(topPlanId || '')}">${icon('repeat', 14)}<span>Rebalance plan</span></button>`
          }
        </div>
        <div class="dg-catchup-popover" id="dg-catchup-popover" hidden></div>
      </div>
    `;
  }

  function handleCatchUpAction(actionEl, state, todayStr) {
    const action = actionEl.getAttribute('data-dg-action');
    const overdue = getOverdueLectures(state, todayStr);
    const pop = document.getElementById('dg-catchup-popover');

    if (action === 'catchup-add-today') {
      if (overdue.length === 0) return;
      const undoList = overdue.map(it => ({ id: it.id, prevDate: it.date }));
      overdue.forEach(it => {
        if (typeof DailyGoals.moveItem === 'function') DailyGoals.moveItem(it.id, todayStr);
      });
      showToast(`Added ${overdue.length} lecture${overdue.length === 1 ? '' : 's'} to today`, { type: 'items', list: undoList });
      return true;
    }

    if (action === 'catchup-preview-spread' && pop) {
      const prev = buildSpreadPreview(overdue, todayStr);
      pop.hidden = false;
      pop.innerHTML = `
        <div class="dg-catchup-pop-text">Preview: ${esc(prev.summary)}</div>
        <div class="dg-catchup-pop-btns">
          <button type="button" class="dg-btn" data-dg-action="catchup-cancel">Cancel</button>
          <button type="button" class="dg-btn dg-btn-primary" data-dg-action="catchup-confirm-spread">Apply spread</button>
        </div>
      `;
      return true;
    }

    if (action === 'catchup-confirm-spread') {
      const prev = buildSpreadPreview(overdue, todayStr);
      const undoList = prev.assignments.map(a => ({ id: a.id, prevDate: a.prevDate }));
      prev.assignments.forEach(a => {
        if (typeof DailyGoals.moveItem === 'function') DailyGoals.moveItem(a.id, a.nextDate);
      });
      if (pop) pop.hidden = true;
      showToast(`Spread ${undoList.length} lectures over 5 days`, { type: 'items', list: undoList });
      return true;
    }

    if (action === 'catchup-preview-rebalance' && pop) {
      const planId = actionEl.getAttribute('data-dg-plan-id');
      if (!planId || typeof DailyGoals.rebalance !== 'function') return true;
      const previewItems = DailyGoals.rebalance(planId, todayStr, state) || [];
      const countByDate = {};
      previewItems.forEach(it => {
        if (it && !it.done && it.date >= todayStr) {
          countByDate[it.date] = (countByDate[it.date] || 0) + 1;
        }
      });
      const sample = Object.keys(countByDate).sort().slice(0, 5).map(d => {
        const dt = parseLocalDate(d);
        return `${dt ? WEEKDAY_SHORT[dt.getDay()] : d} ${countByDate[d]}`;
      }).join(', ');
      pop.hidden = false;
      pop.innerHTML = `
        <div class="dg-catchup-pop-text">Rebalance preview: ${esc(sample || 'Updated')}…</div>
        <div class="dg-catchup-pop-btns">
          <button type="button" class="dg-btn" data-dg-action="catchup-cancel">Cancel</button>
          <button type="button" class="dg-btn dg-btn-primary" data-dg-action="catchup-confirm-rebalance" data-dg-plan-id="${esc(planId)}">Confirm</button>
        </div>
      `;
      return true;
    }

    if (action === 'catchup-confirm-rebalance') {
      const planId = actionEl.getAttribute('data-dg-plan-id');
      if (!planId || typeof DailyGoals.rebalancePlan !== 'function') return true;
      const prevItems = (state.items || []).filter(it => it && it.planId === planId).map(it => ({ id: it.id, prevDate: it.date }));
      DailyGoals.rebalancePlan(planId, todayStr);
      if (pop) pop.hidden = true;
      showToast('Plan rebalanced cleanly', { type: 'items', list: prevItems });
      return true;
    }

    if (action === 'catchup-cancel' && pop) {
      pop.hidden = true;
      return true;
    }

    if (action === 'catchup-undo') {
      const toast = actionEl.closest('.toast');
      if (toast) toast.remove();
      if (lastCatchUpUndo && lastCatchUpUndo.type === 'items') {
        const list = lastCatchUpUndo.list;
        lastCatchUpUndo = null;
        list.forEach(u => {
          if (typeof DailyGoals.moveItem === 'function') DailyGoals.moveItem(u.id, u.prevDate);
        });
        showToast('Catch-up undone.');
      }
      return true;
    }

    return false;
  }

  function isInsightsOpen() {
    if (typeof DailyGoals.getSettings === 'function') {
      const s = DailyGoals.getSettings();
      if (typeof s.insightsOpen === 'boolean') return s.insightsOpen;
    }
    return typeof root !== 'undefined' && root.innerWidth ? root.innerWidth >= 700 : true;
  }

  function hideInsightTooltip() {
    if (insightTooltipEl && insightTooltipEl.parentNode) {
      insightTooltipEl.parentNode.removeChild(insightTooltipEl);
    }
    insightTooltipEl = null;
  }

  function showInsightTooltip(targetEl, text) {
    hideInsightTooltip();
    if (!targetEl || !text || typeof document === 'undefined') return;
    const tip = document.createElement('div');
    tip.className = 'dg-ins-tooltip';
    tip.setAttribute('role', 'tooltip');
    tip.textContent = text;
    document.body.appendChild(tip);

    const rect = targetEl.getBoundingClientRect();
    const tw = tip.offsetWidth || 160;
    const th = tip.offsetHeight || 28;
    const left = Math.min((root.innerWidth || 1280) - tw - 8, Math.max(8, rect.left + rect.width / 2 - tw / 2));
    const top = Math.max(8, rect.top - th - 8);
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
    insightTooltipEl = tip;
  }

  function bindInsightTooltipListenersOnce() {
    if (tooltipListenersBound || typeof document === 'undefined') return;
    tooltipListenersBound = true;
    function handleShow(e) {
      const el = e.target && e.target.closest ? e.target.closest('#dg-insights-mount [data-dg-tip]') : null;
      if (el) showInsightTooltip(el, el.getAttribute('data-dg-tip'));
    }
    function handleHide(e) {
      const el = e.target && e.target.closest ? e.target.closest('#dg-insights-mount [data-dg-tip]') : null;
      if (el) hideInsightTooltip();
    }
    document.addEventListener('mouseover', handleShow);
    document.addEventListener('focusin', handleShow);
    document.addEventListener('mouseout', handleHide);
    document.addEventListener('focusout', handleHide);
  }

  function buildHeatmapSectionData(state, todayStr) {
    const settings = typeof DailyGoals.getSettings === 'function' ? DailyGoals.getSettings() : { weekStart: 1 };
    const weekStart = settings.weekStart === 0 ? 0 : 1; // 1=Mon, 0=Sun
    const todayDt = parseLocalDate(todayStr) || new Date();
    const todayDow = todayDt.getDay();
    const endDowOffset = (todayDow - weekStart + 7) % 7;
    const gridEnd = addDays(todayStr, 6 - endDowOffset); // end of current week
    const gridStart = addDays(gridEnd, -(16 * 7 - 1)); // 16 weeks * 7 days

    const monthLabels = [];
    let lastMonth = -1;
    const cells = [];
    let activeDays = 0;
    let perfectDays = 0;
    let longestGap = 0;
    let curGap = 0;

    for (let col = 0; col < 16; col++) {
      const colDate = addDays(gridStart, col * 7);
      const colDt = parseLocalDate(colDate);
      const m = colDt ? colDt.getMonth() : -1;
      monthLabels.push(m !== lastMonth && colDt ? MONTH_SHORT[m] : '');
      if (m !== -1) lastMonth = m;

      for (let row = 0; row < 7; row++) {
        const d = addDays(gridStart, col * 7 + row);
        const isFuture = d > todayStr;
        const isToday = d === todayStr;
        const dv = isFuture ? { assigned: 0, done: 0, remaining: 0 } : DailyGoals.getDayView(d, state);
        const pct = dv.assigned > 0 ? Math.round((dv.done / dv.assigned) * 100) : 0;

        if (!isFuture) {
          if (dv.done > 0) {
            activeDays++;
            curGap = 0;
          } else {
            curGap++;
            if (curGap > longestGap) longestGap = curGap;
          }
          if (dv.assigned > 0 && dv.remaining === 0) perfectDays++;
        }

        let level = 0;
        if (!isFuture && dv.assigned > 0) {
          if (pct === 0) level = 1;
          else if (pct < 50) level = 2;
          else if (pct < 100) level = 3;
          else level = 4;
        }
        const dt = parseLocalDate(d);
        const tip = dt
          ? `${WEEKDAY_SHORT[dt.getDay()]} ${dt.getDate()} ${MONTH_SHORT[dt.getMonth()]} · ${dv.done} of ${dv.assigned} done`
          : `${d} · ${dv.done} of ${dv.assigned} done`;

        cells.push(`<button type="button" class="dg-hm-cell lv-${level}${isFuture ? ' is-future' : ''}${isToday ? ' is-today' : ''}" data-dg-action="open-day" data-dg-date="${esc(d)}" data-dg-tip="${esc(tip)}" aria-label="${esc(tip)}"></button>`);
      }
    }

    const dayLabels = weekStart === 0
      ? ['', 'Mon', '', 'Wed', '', 'Fri', '']
      : ['Mon', '', 'Wed', '', 'Fri', '', ''];

    const gridHtml = `
      <div class="dg-hm-outer">
        <div class="dg-hm-months" aria-hidden="true">${monthLabels.map(m => `<span>${esc(m)}</span>`).join('')}</div>
        <div class="dg-hm-body-row">
          <div class="dg-hm-wdays" aria-hidden="true">${dayLabels.map(l => `<span>${esc(l)}</span>`).join('')}</div>
          <div class="dg-hm-compact-grid" role="grid" aria-label="16-week consistency heatmap">${cells.join('')}</div>
        </div>
      </div>
    `;

    return {
      gridHtml,
      activeDays,
      perfectDays,
      longestGap
    };
  }

  function buildWeekdayRhythmSvg(state, todayStr) {
    const sums = [0, 0, 0, 0, 0, 0, 0];
    const weeksCount = [0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < 56; i++) {
      const d = addDays(todayStr, -i);
      const dv = DailyGoals.getDayView(d, state);
      const dt = parseLocalDate(d);
      if (dt) {
        sums[dt.getDay()] += dv.done;
        weeksCount[dt.getDay()] += 1;
      }
    }
    const avgs = sums.map((s, dow) => (weeksCount[dow] > 0 ? s / weeksCount[dow] : 0));
    const order = [1, 2, 3, 4, 5, 6, 0]; // Mon..Sun
    const maxAvg = Math.max(1, ...avgs);
    let bestDow = 1;
    order.forEach(dow => {
      if (avgs[dow] > avgs[bestDow]) bestDow = dow;
    });
    const totalDone = sums.reduce((a, b) => a + b, 0);
    const todayDow = (parseLocalDate(todayStr) || new Date()).getDay();

    const chartW = 420;
    const topPad = 18;
    const baseY = 116;
    const maxBarH = baseY - topPad;
    const slotW = chartW / 7;
    const barW = 28;

    const gridYs = [topPad, topPad + maxBarH * 0.5, baseY];
    const gridLines = gridYs.map(gy =>
      `<line class="dg-rhy-gridline" x1="8" y1="${gy.toFixed(1)}" x2="${chartW - 8}" y2="${gy.toFixed(1)}" stroke="currentColor" stroke-opacity="0.06" stroke-dasharray="3 4" stroke-width="1"/>`
    ).join('');

    const bars = order.map((dow, idx) => {
      const avg = avgs[dow];
      const avgTxt = avg >= 10 ? Math.round(avg) : avg.toFixed(1).replace(/\.0$/, '');
      const isZero = avg === 0;
      const h = isZero ? 8 : Math.max(10, Math.round((avg / maxAvg) * maxBarH));
      const x = +(idx * slotW + (slotW - barW) / 2).toFixed(1);
      const cx = +(x + barW / 2).toFixed(1);
      const y = baseY - h;
      const isBest = totalDone > 0 && dow === bestDow;
      const isToday = dow === todayDow;
      const tip = `${WEEKDAY_SHORT[dow]}: ${avgTxt} on average`;

      return `
        <g class="dg-rhy-col" tabindex="0" data-dg-tip="${esc(tip)}" aria-label="${esc(tip)}">
          ${isBest ? `<text class="dg-rhy-best-lbl" x="${cx}" y="${Math.max(11, y - 5)}" text-anchor="middle">best</text>` : ''}
          <rect
            class="dg-rhy-bar${isZero ? ' is-empty' : ''}${isBest ? ' is-best' : ''}"
            x="${x}" y="${y}" width="${barW}" height="${h}" rx="5"
            style="animation-delay:${idx * 35}ms"
          />
          <text class="dg-rhy-day-lbl${isToday ? ' is-today' : ''}" x="${cx}" y="134" text-anchor="middle">${WEEKDAY_SHORT[dow].slice(0, 1)}</text>
        </g>
      `;
    }).join('');

    const takeawayHtml = totalDone > 0
      ? `<p class="dg-rhy-takeaway">${icon('lightbulb', 14)}<span>${esc(WEEKDAY_FULL[bestDow])}s are your strongest day</span></p>`
      : `<p class="dg-rhy-takeaway is-empty">${icon('lightbulb', 14)}<span>Complete a few items to reveal your rhythm.</span></p>`;

    return {
      svg: `<svg class="dg-rhythm-svg-v2" viewBox="0 0 ${chartW} 140" role="img" aria-label="Weekly rhythm average completions">${gridLines}${bars}</svg>`,
      takeawayHtml: takeawayHtml
    };
  }

  function computeAllTimeStreaks(state, todayStr) {
    const items = Array.isArray(state.items) ? state.items : [];
    const tasks = Array.isArray(state.tasks) ? state.tasks : [];
    const finishedLecs = items.filter(it => it && it.done).length;
    const statsToday = DailyGoals.getStats('today', todayStr, state);

    let bestStreak = statsToday.streak;
    let curRun = 0;
    let perfectDays = 0;
    for (let i = 111; i >= 0; i--) {
      const d = addDays(todayStr, -i);
      const dv = DailyGoals.getDayView(d, state);
      if (dv.assigned > 0 && dv.remaining === 0) {
        perfectDays++;
        curRun++;
        if (curRun > bestStreak) bestStreak = curRun;
      } else if (dv.assigned > 0) {
        curRun = 0;
      }
    }
    return {
      currentStreak: statsToday.streak,
      bestStreak: bestStreak,
      perfectDays: perfectDays,
      finishedLecs: finishedLecs,
      hasAnyData: items.length > 0 || tasks.length > 0
    };
  }

  function buildHeaderReviewSentenceHtml(state, todayStr) {
    const dt = parseLocalDate(todayStr) || new Date();
    const isSunday = dt.getDay() === 0;
    const prefix = isSunday ? 'This week' : 'This week so far';

    let done = 0;
    let slipped = 0;
    let bestDay = null;
    let bestCount = -1;
    for (let i = 0; i < 7; i++) {
      const d = addDays(todayStr, -i);
      const dv = DailyGoals.getDayView(d, state);
      done += dv.done;
      if (d < todayStr) slipped += dv.remaining;
      if (dv.done > bestCount) {
        bestCount = dv.done;
        bestDay = d;
      }
    }

    const nextWeekDate = addDays(todayStr, 7 - dt.getDay() + (dt.getDay() === 0 ? 1 : 0));
    const hasActivity = done > 0 || slipped > 0;
    const emptyCritter = !hasActivity
      ? `<span class="dg-ins-lead-ico" aria-hidden="true">${icon('sparkles', 16)}</span>`
      : `<span class="dg-ins-lead-ico" aria-hidden="true">${icon('sparkles', 16)}</span>`;

    const fullNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const bestDayName = bestDay && bestCount > 0 && parseLocalDate(bestDay)
      ? fullNames[parseLocalDate(bestDay).getDay()]
      : '';

    const sentenceHtml = hasActivity
      ? `${prefix}: <span class="dg-ins-accent">${done}</span> done, <span class="dg-ins-accent">${slipped}</span> slipped.${bestDayName ? ` Best day was <span class="dg-ins-accent">${bestDayName}</span>.` : ''}`
      : 'Nothing logged this week yet. Your first tick starts the story.';

    return `
      <div class="dg-ins-header-line1">
        <div class="dg-ins-sentence-wrap">${emptyCritter}<p class="dg-ins-sentence">${sentenceHtml}</p></div>
        <button type="button" class="dg-ins-plan-link" data-dg-action="plan-next-week" data-dg-date="${esc(nextWeekDate)}">
          <span>Plan next week</span>${icon('arrow-right', 15)}
        </button>
      </div>
    `;
  }

  function buildMedalsSectionHtml(badges, todayStr) {
    const list = Array.isArray(badges) ? badges : [];
    const unlockedCount = list.filter(b => Boolean(b.unlockedAt)).length;
    return `
      <div class="dg-ins-medals-section">
        <div class="dg-ins-sec-head">
          <span class="dg-ins-sec-title">Medals</span>
          <span class="dg-ins-sec-sub tabular">${unlockedCount} of ${list.length}</span>
        </div>
        <div class="dg-medals-grid">
          ${list.map(b => {
            const unlocked = Boolean(b.unlockedAt);
            const isNew = unlocked && b.unlockedAt === todayStr;
            const tip = unlocked
              ? `${b.desc} · Unlocked ${formatShortDate(b.unlockedAt)}`
              : `Locked: ${b.desc}`;
            return `
              <button type="button" class="dg-medal-item${unlocked ? ' is-unlocked' : ' is-locked'}${isNew ? ' is-newly-unlocked' : ''}" data-dg-tip="${esc(tip)}" aria-label="${esc(b.title)} — ${esc(tip)}">
                <span class="dg-medal-circle">
                  <span class="dg-medal-icon">${icon(b.icon, 24)}</span>
                  ${unlocked
                    ? `<span class="dg-medal-dot" aria-hidden="true">${icon('check', 10)}</span>`
                    : `<span class="dg-medal-lock" aria-hidden="true">${icon('lock', 10)}</span>`
                  }
                </span>
                <span class="dg-medal-name">${esc(b.title)}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function destroyInsightsObserver() {
    if (heatmapObserver) {
      heatmapObserver.disconnect();
      heatmapObserver = null;
    }
    hideInsightTooltip();
  }

  function renderInsightsPanel(container, state, todayStr) {
    if (!container) return;
    bindInsightTooltipListenersOnce();
    destroyInsightsObserver();

    const settings = typeof DailyGoals.getSettings === 'function' ? DailyGoals.getSettings() : { showInsights: true };
    if (settings.showInsights === false) {
      container.innerHTML = '';
      return;
    }

    const open = isInsightsOpen();
    const streaks = computeAllTimeStreaks(state, todayStr);
    const rhythm = buildWeekdayRhythmSvg(state, todayStr);
    const hm = buildHeatmapSectionData(state, todayStr);
    const badges = DailyGoals.garden && typeof DailyGoals.garden.getBadgesSnapshot === 'function'
      ? DailyGoals.garden.getBadgesSnapshot()
      : [];

    const existingCard = container.querySelector('.dg-insights-card');
    if (existingCard) {
      const toggleBtn = existingCard.querySelector('.dg-insights-toggle');
      const bodyEl = existingCard.querySelector('.dg-insights-body');
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      existingCard.classList.toggle('is-open', open);
      if (bodyEl) bodyEl.hidden = !open;

      const revSlot = container.querySelector('[data-dg-ins-review]');
      if (revSlot) revSlot.innerHTML = buildHeaderReviewSentenceHtml(state, todayStr);

      const sCur = existingCard.querySelector('[data-dg-ins-stat="cur"]');
      const sBest = existingCard.querySelector('[data-dg-ins-stat="best"]');
      const sPerf = existingCard.querySelector('[data-dg-ins-stat="perf"]');
      const sLecs = existingCard.querySelector('[data-dg-ins-stat="lecs"]');
      if (sCur) sCur.innerHTML = `${streaks.currentStreak > 0 ? `<span class="dg-ins-stat-flame" aria-hidden="true">${icon('flame', 16)}</span>` : ''}<span>${streaks.currentStreak}</span>`;
      if (sBest) sBest.textContent = String(streaks.bestStreak);
      if (sPerf) sPerf.textContent = String(streaks.perfectDays);
      if (sLecs) sLecs.textContent = String(streaks.finishedLecs);

      const hmSlot = existingCard.querySelector('[data-dg-ins-hm]');
      if (hmSlot) hmSlot.innerHTML = hm.gridHtml;
      const hmFacts = existingCard.querySelector('[data-dg-ins-hm-facts]');
      if (hmFacts) {
        hmFacts.innerHTML = `
          <span>Active <strong class="dg-ins-accent tabular">${hm.activeDays}</strong> of 112</span>
          <span>Perfect <strong class="dg-ins-accent tabular">${hm.perfectDays}</strong></span>
          <span>Longest gap <strong class="dg-ins-accent tabular">${hm.longestGap}</strong> days</span>
        `;
      }

      const rhySlot = existingCard.querySelector('[data-dg-ins-rhythm]');
      if (rhySlot) rhySlot.innerHTML = `${rhythm.svg}${rhythm.takeawayHtml}`;

      const medSlot = existingCard.querySelector('[data-dg-ins-medals]');
      if (medSlot) medSlot.innerHTML = buildMedalsSectionHtml(badges, todayStr);
      return;
    }

    container.innerHTML = `
      <div class="dg-ins-top-banner" data-dg-ins-review>${buildHeaderReviewSentenceHtml(state, todayStr)}</div>
      <section class="dg-insights-card dg-insights${open ? ' is-open' : ''}" aria-label="Study insights">
        <div class="dg-ins-inner">
          <button
            type="button"
            class="dg-insights-toggle"
            data-dg-action="toggle-insights"
            aria-expanded="${open ? 'true' : 'false'}"
          >
            <span class="dg-insights-toggle-left">
              <span class="dg-insights-toggle-icon" aria-hidden="true">${icon('bar-chart', 16)}</span>
              <span>Insights</span>
            </span>
            <span class="dg-insights-chevron">${icon('chevron-down', 16)}</span>
          </button>

          <div class="dg-insights-body dg-ins-bento-wrap"${open ? '' : ' hidden'}>
            <div class="dg-ins-bento-grid">
              <div class="dg-ins-bento-tile dg-ins-tile-kpi">
                <div class="dg-ins-stat-num tabular" data-dg-ins-stat="cur">${streaks.currentStreak > 0 ? `<span class="dg-ins-stat-flame" aria-hidden="true">${icon('flame', 16)}</span>` : ''}<span>${streaks.currentStreak}</span></div>
                <div class="dg-ins-stat-lbl">Current streak (days)</div>
              </div>
              <div class="dg-ins-bento-tile dg-ins-tile-kpi">
                <div class="dg-ins-stat-num tabular" data-dg-ins-stat="best">${streaks.bestStreak}</div>
                <div class="dg-ins-stat-lbl">Best streak (days)</div>
              </div>
              <div class="dg-ins-bento-tile dg-ins-tile-kpi">
                <div class="dg-ins-stat-num tabular" data-dg-ins-stat="perf">${streaks.perfectDays}</div>
                <div class="dg-ins-stat-lbl">Perfect days</div>
              </div>
              <div class="dg-ins-bento-tile dg-ins-tile-kpi">
                <div class="dg-ins-stat-num tabular" data-dg-ins-stat="lecs">${streaks.finishedLecs}</div>
                <div class="dg-ins-stat-lbl">Lectures finished</div>
              </div>

              <div class="dg-ins-bento-tile dg-ins-tile-hm">
                <div class="dg-ins-sec-head">
                  <span class="dg-ins-sec-title">Consistency</span>
                  <span class="dg-ins-sec-sub">last 16 weeks</span>
                </div>
                <div class="dg-ins-hm-layout">
                  <div class="dg-ins-hm-wrap">
                    <div data-dg-ins-hm>${hm.gridHtml}</div>
                    <div class="dg-ins-hm-legend">
                      <span>less</span>
                      <span class="dg-hm-cell lv-0"></span>
                      <span class="dg-hm-cell lv-1"></span>
                      <span class="dg-hm-cell lv-2"></span>
                      <span class="dg-hm-cell lv-3"></span>
                      <span class="dg-hm-cell lv-4"></span>
                      <span>more</span>
                    </div>
                  </div>
                  <div class="dg-ins-hm-facts" data-dg-ins-hm-facts>
                    <span>Active <strong class="dg-ins-accent tabular">${hm.activeDays}</strong> of 112</span>
                    <span>Perfect <strong class="dg-ins-accent tabular">${hm.perfectDays}</strong></span>
                    <span>Longest gap <strong class="dg-ins-accent tabular">${hm.longestGap}</strong> days</span>
                  </div>
                </div>
              </div>

              <div class="dg-ins-bento-tile dg-ins-tile-rhythm">
                <div class="dg-ins-sec-head">
                  <span class="dg-ins-sec-title">Weekly rhythm</span>
                </div>
                <div class="dg-rhythm-wrap" data-dg-ins-rhythm>${rhythm.svg}${rhyHtmlFix(rhythm)}</div>
              </div>

              <div class="dg-ins-bento-tile dg-ins-tile-medals" data-dg-ins-medals>${buildMedalsSectionHtml(badges, todayStr)}</div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function rhyHtmlFix(rhythm) {
    return rhythm.takeawayHtml || '';
  }

  function toggleInsightsCollapsed() {
    const next = !isInsightsOpen();
    if (typeof DailyGoals.saveSettings === 'function') {
      DailyGoals.saveSettings({ insightsOpen: next });
    }
  }

  Object.assign(DailyGoals, {
    insights: {
      renderCatchUpBanner,
      handleCatchUpAction,
      renderInsightsPanel,
      destroyInsightsObserver,
      toggleInsightsCollapsed,
      computeSubjectPace
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
