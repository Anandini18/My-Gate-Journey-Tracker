/**
 * focus_charts.js - Pure Responsive Hand-Written SVG Chart Builders
 * Zero external libraries, zero emojis, minimum 12px SVG labels, WCAG AA contrast.
 * Uses fixed chart palette CSS variables (--f-r0..r5, --f-accent2, --f-good, --f-bad).
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(root);
  } else {
    root.AppFocusCharts = factory(root);
  }
}(typeof self !== 'undefined' ? self : this, function (root) {

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sharedDefsSvg() {
    return `
      <svg class="focus-shared-defs" width="0" height="0" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden;">
        <defs>
          <linearGradient id="focusBarGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--f-r4)" />
            <stop offset="100%" stop-color="var(--f-r3)" />
          </linearGradient>
          <linearGradient id="focusBarBestGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--f-r5)" />
            <stop offset="100%" stop-color="var(--f-r4)" />
          </linearGradient>
          <linearGradient id="focusAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--f-r3)" stop-opacity="0.22" />
            <stop offset="100%" stop-color="var(--f-r2)" stop-opacity="0.02" />
          </linearGradient>
        </defs>
      </svg>
    `;
  }

  // Clean Hero Ring (10px stroke, round caps, optional countdown/goal offset)
  function renderHeroRingSvg(goalPct, _unused, goalReached) {
    const r = 160;
    const circ = (2 * Math.PI * r).toFixed(2);
    const pct = Math.max(0, Math.min(100, goalPct || 0));
    const offset = (circ * (1 - pct / 100)).toFixed(2);

    return `
      <svg class="focus-hero-ring-svg ${goalReached ? 'is-goal-reached' : ''}" id="focus-hero-ring-svg" viewBox="0 0 340 340" aria-hidden="true">
        <circle class="focus-hero-ring-track" cx="170" cy="170" r="${r}"></circle>
        <circle class="focus-hero-ring-arc" id="focus-hero-ring-arc" cx="170" cy="170" r="${r}" data-circ="${circ}" style="stroke-dasharray: ${circ}; stroke-dashoffset: ${offset};"></circle>
      </svg>
    `;
  }

  function renderEmptySkeleton(kind, message, iconSvg) {
    let skel = '';
    if (kind === 'line') {
      skel = `<svg viewBox="0 0 600 180" class="focus-skel-svg" aria-hidden="true">
        <line x1="20" y1="150" x2="580" y2="150" stroke="var(--f-grid)" stroke-width="1"/>
        <line x1="20" y1="90" x2="580" y2="90" stroke="var(--f-grid)" stroke-dasharray="4 4" stroke-width="1"/>
        <path d="M24 140 Q140 110 260 118 T440 72 T576 54" fill="none" stroke="var(--f-r2)" stroke-width="3" stroke-linecap="round"/>
      </svg>`;
    } else if (kind === 'grid') {
      let cells = '';
      for (let c = 0; c < 26; c++) {
        for (let r = 0; r < 7; r++) {
          cells += `<rect x="${c * 22 + 10}" y="${r * 18 + 10}" width="16" height="13" rx="3" fill="${(c + r) % 5 === 0 ? 'var(--f-r2)' : 'var(--f-r0)'}"/>`;
        }
      }
      skel = `<svg viewBox="0 0 590 146" class="focus-skel-svg" aria-hidden="true">${cells}</svg>`;
    } else {
      let bars = '';
      const heights = [38, 62, 48, 86, 108, 72, 58, 98, 78, 44, 66, 84];
      heights.forEach((h, i) => {
        const y = 148 - h;
        bars += `<rect class="fx-empty-bar" style="--eb-idx:${i}" x="${24 + i * 44}" y="${y}" width="26" height="${h}" rx="6" fill="none" stroke="var(--home-pri)" stroke-width="1.6" stroke-opacity="0.55"/>`;
      });
      skel = `<svg viewBox="0 0 580 175" class="focus-skel-svg fx-empty-bars-svg" aria-hidden="true">
        <line x1="16" y1="148" x2="564" y2="148" stroke="var(--home-pri)" stroke-opacity="0.35" stroke-width="1.5"/>
        <line x1="16" y1="98" x2="564" y2="98" stroke="var(--home-pri)" stroke-opacity="0.18" stroke-dasharray="4 5" stroke-width="1"/>
        <line x1="16" y1="48" x2="564" y2="48" stroke="var(--home-pri)" stroke-opacity="0.12" stroke-dasharray="4 5" stroke-width="1"/>
        ${bars}
        <circle class="fx-cartoon-twinkle" cx="204" cy="24" r="3" fill="var(--home-pri)"/>
        <path class="fx-cartoon-twinkle t2" d="M412 18 L414 23 L419 25 L414 27 L412 32 L410 27 L405 25 L410 23 Z" fill="none" stroke="var(--home-pri)" stroke-width="1.4"/>
      </svg>`;
    }

    return `
      <div class="focus-chart-empty-wrap">
        <div class="focus-chart-skeleton">${skel}</div>
        <div class="focus-chart-empty-msg">
          ${iconSvg || ''}
          <span>${escapeHtml(message)}</span>
        </div>
      </div>
    `;
  }

  function renderTimelineLaneHtml(slices, dayStartMs, opts = {}) {
    const engine = root.AppFocusEngine;
    const isToday = Boolean(opts.isToday);
    const tall = Boolean(opts.tall);
    const compact = Boolean(opts.compact);
    const dayEnd = dayStartMs + 24 * 3600 * 1000;
    const nowMs = engine ? engine.getNowMs() : Date.now();
    const ticks = [6, 9, 12, 15, 18, 21, 0, 3, 6].map(h => `<span>${engine ? engine.formatHourLabel(h) : h}</span>`).join('');

    const segsHtml = (slices || []).map(sl => {
      const leftPct = Math.max(0, Math.min(100, ((sl.start - dayStartMs) / 86400000) * 100));
      const widthPct = Math.max(0.8, Math.min(100 - leftPct, ((sl.end - sl.start) / 86400000) * 100));
      const subjAttr = sl.session.subjectId ? `data-subject="${escapeHtml(sl.session.subjectId)}"` : '';
      const sName = opts.getSubjectName ? opts.getSubjectName(sl.session.subjectId) : (sl.session.subjectId || 'Untagged');
      const tip = `${sName} · ${engine.formatTimeOfDay(sl.start)}–${engine.formatTimeOfDay(sl.end)} (${engine.formatDurationLabel(sl.secs)}, ${engine.formatDecimalHours(sl.secs)})`;
      const idAttr = sl.session.isLive ? 'id="focus-live-timeline-seg"' : '';
      return `
        <button type="button" ${idAttr} class="focus-tl-seg ${sl.session.isLive ? 'is-live' : ''}" ${subjAttr}
          style="left: ${leftPct.toFixed(2)}%; width: ${widthPct.toFixed(2)}%;"
          data-tooltip="${escapeHtml(tip)}"
          data-action="${sl.session.isLive ? 'focus-noop' : 'focus-open-edit-session'}"
          data-session-id="${escapeHtml(sl.session.id)}"
          aria-label="${escapeHtml(tip)}"></button>
      `;
    }).join('');

    let nowMarkerHtml = '';
    if (isToday && nowMs >= dayStartMs && nowMs <= dayEnd) {
      const nowPct = Math.max(0, Math.min(100, ((nowMs - dayStartMs) / 86400000) * 100));
      nowMarkerHtml = `<span class="focus-tl-now" id="focus-tl-now-marker" style="left: ${nowPct.toFixed(2)}%;" data-tooltip="Now (${engine.formatTimeOfDay(nowMs)})"></span>`;
    }

    const emptyHtml = (!compact && (!slices || slices.length === 0))
      ? `<div class="focus-tl-empty-baseline"><span>No sessions yet ${isToday ? 'today' : 'on this study day'}</span></div>`
      : '';

    return `
      <div class="focus-tl-container ${tall ? 'is-tall' : ''} ${compact ? 'is-compact' : ''}">
        <div class="focus-tl-lane" role="group" aria-label="24 hour timeline from 6 AM to 6 AM">
          ${emptyHtml}
          ${segsHtml}
          ${nowMarkerHtml}
        </div>
        ${compact ? '' : `<div class="focus-tl-axis">${ticks}</div>`}
      </div>
    `;
  }

  /**
   * Generic Responsive SVG Bar Chart (Min height 190px, 12px labels, rounded top caps, goal line)
   * items: [{ label, valSecs, tooltip, isBest, isToday, stacks?: [{subjectId, secs, name}], clickAction?, clickAttr? }]
   */
  function renderBarChartSvg(items, opts = {}) {
    const engine = root.AppFocusEngine;
    const list = items || [];
    const totalSecs = list.reduce((a, b) => a + (b.valSecs || 0), 0);
    if (totalSecs === 0 && !opts.forceShow) {
      return renderEmptySkeleton('bars', opts.emptyText || 'Your study hours will appear here after your first session.');
    }

    const W = opts.width || 680;
    const H = opts.height || 210;
    const padL = 42, padR = 14, padT = 20, padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const maxItemSecs = Math.max(0, ...list.map(x => x.valSecs || 0), ...(opts.compareVals || [0]));
    const goalSecs = opts.goalSecs || 0;
    const maxY = Math.max(3600, maxItemSecs * 1.15, goalSecs * 1.15);

    // 3 clean horizontal gridlines
    let grid = '';
    [0, 0.5, 1].forEach(frac => {
      const y = (padT + plotH * (1 - frac)).toFixed(1);
      const hrs = ((maxY * frac) / 3600);
      const lbl = hrs >= 10 ? `${Math.round(hrs)}h` : `${hrs.toFixed(1).replace(/\.0$/, '')}h`;
      grid += `
        <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--f-grid)" stroke-width="1" />
        <text x="${padL - 8}" y="${parseFloat(y) + 4}" text-anchor="end" class="focus-svg-label">${lbl}</text>
      `;
    });

    const step = plotW / Math.max(1, list.length);
    const maxBarW = opts.maxBarWidth || 36;
    const barW = Math.max(6, Math.min(maxBarW, step * 0.64));

    let weekendShades = '';
    let bars = '';
    list.forEach((it, idx) => {
      const cx = padL + idx * step + step / 2;
      const x = (cx - barW / 2).toFixed(1);
      if (it.isWeekend) {
        weekendShades += `<rect x="${(padL + idx * step).toFixed(1)}" y="${padT}" width="${step.toFixed(1)}" height="${plotH}" fill="var(--f-grid)" opacity="0.45" />`;
      }

      if (opts.compareVals && opts.compareVals[idx] > 0) {
        const ch = (opts.compareVals[idx] / maxY) * plotH;
        const cy = (padT + plotH - ch).toFixed(1);
        bars += `<rect x="${x}" y="${cy}" width="${barW.toFixed(1)}" height="${ch.toFixed(1)}" rx="5" fill="none" stroke="var(--f-r3)" stroke-width="1.5" stroke-dasharray="3 2" />`;
      }

      const h = Math.max(0, (it.valSecs / maxY) * plotH);
      const y = (padT + plotH - h).toFixed(1);

      const actionAttrs = it.clickAction ? `data-action="${it.clickAction}" data-date="${escapeHtml(it.clickVal || '')}"` : '';

      if (it.valSecs === 0 && opts.showMissedDots) {
        bars += `<circle cx="${cx.toFixed(1)}" cy="${padT + plotH - 3}" r="2.5" fill="var(--f-r2)" />`;
      } else if (opts.stacked && Array.isArray(it.stacks) && it.stacks.length > 0) {
        let curBottom = padT + plotH;
        const stackRects = it.stacks.map(st => {
          const sh = (st.secs / maxY) * plotH;
          curBottom -= sh;
          const attr = st.subjectId ? `data-subject="${escapeHtml(st.subjectId)}"` : '';
          return `<rect class="focus-svg-stack-seg" ${attr} x="${x}" y="${curBottom.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(1, sh).toFixed(1)}" rx="3"><title>${escapeHtml(st.name)}: ${engine.formatDurationLabel(st.secs)}</title></rect>`;
        }).join('');
        bars += `<g class="focus-svg-bar-group" tabindex="0" ${actionAttrs} data-tooltip="${escapeHtml(it.tooltip)}">${stackRects}</g>`;
      } else {
        const fill = it.isBest ? 'url(#focusBarBestGrad)' : 'url(#focusBarGrad)';
        const outline = it.isToday ? 'stroke="var(--text)" stroke-width="1.5"' : '';
        const cap = it.isBest ? `<rect x="${x}" y="${y}" width="${barW.toFixed(1)}" height="3" rx="1.5" fill="var(--f-accent2)" />` : '';
        bars += `
          <g class="focus-svg-bar-group" tabindex="0" ${actionAttrs} data-tooltip="${escapeHtml(it.tooltip)}" aria-label="${escapeHtml(it.tooltip)}">
            <rect class="focus-svg-bar" x="${x}" y="${y}" width="${barW.toFixed(1)}" height="${Math.max(2, h).toFixed(1)}" rx="5" fill="${fill}" ${outline}></rect>
            ${cap}
          </g>
        `;
      }

      if (it.showLabel !== false) {
        bars += `<text x="${cx.toFixed(1)}" y="${H - 8}" text-anchor="middle" class="focus-svg-label">${escapeHtml(it.label)}</text>`;
      }
      if (opts.showTopLabels && it.valSecs > 0) {
        bars += `<text x="${cx.toFixed(1)}" y="${Math.max(12, parseFloat(y) - 5)}" text-anchor="middle" class="focus-svg-label">${escapeHtml(engine.formatDurationLabel(it.valSecs))}</text>`;
      }
    });

    // Optional Moving Average smooth overlay line
    let maPath = '';
    if (Array.isArray(opts.maValues) && opts.maValues.length === list.length) {
      const pts = opts.maValues.map((v, i) => {
        const cx = (padL + i * step + step / 2).toFixed(1);
        const cy = (padT + plotH - Math.min(plotH, (v / maxY) * plotH)).toFixed(1);
        return `${i === 0 ? 'M' : 'L'}${cx} ${cy}`;
      }).join(' ');
      maPath = `<path d="${pts}" fill="none" stroke="var(--f-r5)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />`;
    }

    let goalLine = '';
    if (goalSecs > 0 && goalSecs <= maxY) {
      const gy = (padT + plotH - (goalSecs / maxY) * plotH).toFixed(1);
      goalLine = `<line x1="${padL}" y1="${gy}" x2="${W - padR}" y2="${gy}" stroke="var(--f-accent2)" stroke-width="1.5" stroke-dasharray="5 4" />`;
    }

    return `
      <div class="focus-chart-svg-wrap">
        <svg viewBox="0 0 ${W} ${H}" class="focus-chart-svg" role="img" aria-label="${escapeHtml(opts.ariaLabel || 'Study hours bar chart')}">
          ${weekendShades}
          ${grid}
          ${goalLine}
          ${bars}
          ${maPath}
        </svg>
        <p class="sr-only">${escapeHtml(opts.srSummary || '')}</p>
      </div>
    `;
  }

  /**
   * Dual Line + Area Chart (Month pace, Year cumulative, Rolling 7d avg, Multi-year overlay)
   * series: [{ label, values: number[], colorVar, dashed?, area? }]
   */
  function renderLineChartSvg(series, xLabels, opts = {}) {
    const engine = root.AppFocusEngine;
    const allVals = series.flatMap(s => s.values || []);
    const maxActual = Math.max(0, ...allVals);
    if (maxActual === 0 && !opts.forceShow) {
      return renderEmptySkeleton('line', opts.emptyText || 'Trend data will appear as sessions accumulate.');
    }

    const W = opts.width || 680;
    const H = opts.height || 185;
    const padL = 46, padR = 16, padT = 16, padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxY = Math.max(3600, maxActual * 1.12);

    let grid = '';
    [0, 0.5, 1].forEach(frac => {
      const y = (padT + plotH * (1 - frac)).toFixed(1);
      const hrs = (maxY * frac) / 3600;
      grid += `
        <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--f-grid)" stroke-width="1" />
        <text x="${padL - 8}" y="${parseFloat(y) + 4}" text-anchor="end" class="focus-svg-label">${Math.round(hrs)}h</text>
      `;
    });

    let paths = '';
    series.forEach(s => {
      const vals = s.values || [];
      if (vals.length === 0) return;
      const denom = Math.max(1, (opts.xCount || vals.length) - 1);
      const pts = vals.map((v, idx) => {
        const x = (padL + (idx / denom) * plotW).toFixed(1);
        const y = (padT + plotH - (v / maxY) * plotH).toFixed(1);
        return { x, y, v, idx };
      });
      const dStr = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ');
      if (s.area && pts.length > 1) {
        const areaD = `${dStr} L${pts[pts.length - 1].x} ${padT + plotH} L${pts[0].x} ${padT + plotH} Z`;
        paths += `<path d="${areaD}" fill="url(#focusAreaGrad)" />`;
      }
      const dash = s.dashed ? 'stroke-dasharray="5 4"' : '';
      paths += `<path d="${dStr}" fill="none" stroke="${s.color || 'var(--f-r5)'}" stroke-width="${s.width || 2.5}" stroke-linejoin="round" stroke-linecap="round" ${dash} />`;
      if (s.dots && pts.length <= 60) {
        pts.forEach(p => {
          const lbl = (xLabels && xLabels[p.idx]) ? `${xLabels[p.idx]}: ` : '';
          paths += `<circle cx="${p.x}" cy="${p.y}" r="3.5" fill="${s.color || 'var(--f-r5)'}" tabindex="0" data-tooltip="${escapeHtml(lbl + engine.formatDurationLabel(p.v))}"></circle>`;
        });
      }
    });

    let xAxis = '';
    if (Array.isArray(xLabels) && xLabels.length > 0) {
      const count = xLabels.length;
      const step = Math.max(1, Math.floor(count / 6));
      for (let i = 0; i < count; i += step) {
        const x = (padL + (i / Math.max(1, count - 1)) * plotW).toFixed(1);
        xAxis += `<text x="${x}" y="${H - 6}" text-anchor="middle" class="focus-svg-label">${escapeHtml(xLabels[i])}</text>`;
      }
    }

    return `
      <div class="focus-chart-svg-wrap">
        <svg viewBox="0 0 ${W} ${H}" class="focus-chart-svg" role="img" aria-label="${escapeHtml(opts.ariaLabel || 'Focus trend line chart')}">
          ${grid}
          ${paths}
          ${xAxis}
        </svg>
        <p class="sr-only">${escapeHtml(opts.srSummary || '')}</p>
      </div>
    `;
  }

  /**
   * Week Punch-Card Timeline: 7 rows (Mon..Sun) x 24h (6 AM..6 AM), subject colored bars
   */
  function renderWeekPunchCardHtml(dates, slices, getSubjectName) {
    const engine = root.AppFocusEngine;
    if (!slices || slices.length === 0) {
      return renderEmptySkeleton('grid', 'Your weekly study schedule timeline will appear here after logging sessions.');
    }

    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const rows = dates.map((dStr, idx) => {
      const dayStart = engine.studyDayStartMs(dStr);
      const daySlices = slices.filter(sl => sl.dateKey === dStr);
      const segs = daySlices.map(sl => {
        const leftPct = Math.max(0, Math.min(100, ((sl.start - dayStart) / 86400000) * 100));
        const widthPct = Math.max(0.9, Math.min(100 - leftPct, ((sl.end - sl.start) / 86400000) * 100));
        const subjAttr = sl.session.subjectId ? `data-subject="${escapeHtml(sl.session.subjectId)}"` : '';
        const tip = `${dayNames[idx]} · ${getSubjectName(sl.session.subjectId)} · ${engine.formatTimeOfDay(sl.start)}–${engine.formatTimeOfDay(sl.end)} (${engine.formatDurationLabel(sl.secs)})`;
        return `<span class="focus-punch-seg" ${subjAttr} style="left:${leftPct.toFixed(2)}%; width:${widthPct.toFixed(2)}%;" data-tooltip="${escapeHtml(tip)}"></span>`;
      }).join('');
      return `
        <div class="focus-punch-row">
          <button type="button" class="focus-punch-day-lbl" data-action="focus-jump-day" data-date="${dStr}">${dayNames[idx]}</button>
          <div class="focus-punch-lane">${segs}</div>
        </div>
      `;
    }).join('');

    const axis = [6, 10, 14, 18, 22, 2, 6].map(h => `<span>${engine.formatHourLabel(h)}</span>`).join('');
    return `
      <div class="focus-punch-wrap">
        ${rows}
        <div class="focus-punch-axis-row">
          <span class="focus-punch-spacer"></span>
          <div class="focus-tl-axis">${axis}</div>
        </div>
      </div>
    `;
  }

  /**
   * 53 x 7 Year Contribution Grid with month labels, Mon/Wed/Fri labels & 6-step legend
   */
  function renderYearGridHtml(year, dayTotals, goalSecs, todayKey) {
    const engine = root.AppFocusEngine;
    const jan1 = new Date(year, 0, 1);
    const offset = (jan1.getDay() + 6) % 7;
    const weeks = Array.from({ length: 53 }, () => new Array(7).fill(null));
    const cur = new Date(year, 0, 1);
    while (cur.getFullYear() === year) {
      const doy = Math.floor((cur - jan1) / 86400000);
      const col = Math.floor((doy + offset) / 7);
      const row = (cur.getDay() + 6) % 7;
      if (col < 53) weeks[col][row] = engine.formatLocalYYYYMMDD(cur);
      cur.setDate(cur.getDate() + 1);
    }

    const moNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    let lastMo = -1;
    const monthHeaders = weeks.map(wk => {
      const firstValid = wk.find(Boolean);
      if (!firstValid) return '<span class="focus-yh-mo-lbl"></span>';
      const mo = parseInt(firstValid.slice(5, 7), 10) - 1;
      if (mo !== lastMo) {
        lastMo = mo;
        return `<span class="focus-yh-mo-lbl">${moNames[mo]}</span>`;
      }
      return '<span class="focus-yh-mo-lbl"></span>';
    }).join('');

    const colsHtml = weeks.map(wk => {
      const cells = wk.map(dStr => {
        if (!dStr) return '<span class="focus-yh-cell is-pad"></span>';
        const secs = dayTotals.get(dStr) || 0;
        const lvl = secs === 0 ? 0 : Math.min(5, Math.ceil((secs / Math.max(1, goalSecs)) * 5));
        const isToday = dStr === todayKey;
        const tip = `${engine.formatPrettyDate(dStr)}: ${engine.formatDurationLabel(secs)} (${engine.formatDecimalHours(secs)})`;
        return `<button type="button" class="focus-yh-cell f-r${lvl} ${isToday ? 'is-today' : ''}" data-action="focus-jump-day" data-date="${dStr}" data-tooltip="${escapeHtml(tip)}" aria-label="${escapeHtml(tip)}"></button>`;
      }).join('');
      return `<div class="focus-yh-col">${cells}</div>`;
    }).join('');

    const legend = [0, 1, 2, 3, 4, 5].map(l => `<span class="focus-legend-swatch f-r${l}"></span>`).join('');
    return `
      <div class="focus-yh-scroll">
        <div class="focus-yh-outer">
          <div class="focus-yh-mo-row"><span class="focus-yh-wk-spacer"></span><div class="focus-yh-mo-track">${monthHeaders}</div></div>
          <div class="focus-yh-body">
            <div class="focus-yh-wk-labels">
              <span>Mon</span><span></span><span>Wed</span><span></span><span>Fri</span><span></span><span></span>
            </div>
            <div class="focus-yh-grid">${colsHtml}</div>
          </div>
        </div>
      </div>
      <div class="focus-legend-row">
        <span>Less</span>${legend}<span>More</span>
      </div>
    `;
  }

  function renderConsistencyRingSvg(score, label) {
    const r = 46;
    const circ = (2 * Math.PI * r).toFixed(2);
    const pct = Math.max(0, Math.min(100, score || 0));
    const offset = (circ * (1 - pct / 100)).toFixed(2);
    return `
      <div class="focus-cons-ring-wrap" title="Consistency score = percentage of elapsed days with at least your minimum active study target">
        <svg viewBox="0 0 112 112" width="112" height="112" aria-hidden="true">
          <circle cx="56" cy="56" r="${r}" fill="none" stroke="var(--f-r0)" stroke-width="9"></circle>
          <circle cx="56" cy="56" r="${r}" fill="none" stroke="var(--f-r5)" stroke-width="9" stroke-linecap="round"
            transform="rotate(-90 56 56)" style="stroke-dasharray: ${circ}; stroke-dashoffset: ${offset};"></circle>
        </svg>
        <div class="focus-cons-ring-center">
          <span class="focus-cons-score">${pct}</span>
          <span class="focus-cons-lbl">${escapeHtml(label)}</span>
        </div>
      </div>
    `;
  }

  function renderSparklineSvg(values) {
    const vals = values || [];
    const maxV = Math.max(3600, ...vals);
    const W = 180, H = 44, pad = 4;
    const pts = vals.map((v, i) => {
      const x = (pad + (i / Math.max(1, vals.length - 1)) * (W - pad * 2)).toFixed(1);
      const y = (H - pad - (v / maxV) * (H - pad * 2)).toFixed(1);
      return `${i === 0 ? 'M' : 'L'}${x} ${y}`;
    }).join(' ');
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="focus-spark-svg" aria-hidden="true"><path d="${pts}" fill="none" stroke="var(--f-r5)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  return {
    sharedDefsSvg,
    renderHeroRingSvg,
    renderEmptySkeleton,
    renderTimelineLaneHtml,
    renderBarChartSvg,
    renderLineChartSvg,
    renderWeekPunchCardHtml,
    renderYearGridHtml,
    renderConsistencyRingSvg,
    renderSparklineSvg
  };
}));
