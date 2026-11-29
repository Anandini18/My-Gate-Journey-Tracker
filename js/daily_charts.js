/**
 * daily_charts.js - Pure Inline SVG Charts & Consistency Heatmap for Daily Log Bento Summary
 * Exposes DailyGoals.charts.* with caching invalidated on "dailygoals:changed".
 */
(function (root) {
  'use strict';

  const DailyGoals = root.DailyGoals = root.DailyGoals || {};

  const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const chartCache = new Map();

  function invalidateChartsCache() {
    chartCache.clear();
  }

  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('dailygoals:changed', invalidateChartsCache);
  }

  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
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

  function formatFriendlyDate(dateStr) {
    const dt = parseLocalDate(dateStr);
    if (!dt) return dateStr;
    return `${WEEKDAY_SHORT[dt.getDay()]} ${dt.getDate()} ${MONTH_SHORT[dt.getMonth()]}`;
  }

  function build7DayBarChartSvg(byDay, todayStr) {
    const past7 = (Array.isArray(byDay) ? byDay : [])
      .filter(d => d && d.date <= todayStr)
      .slice(-7);

    const cacheKey = `7day:${todayStr}:${past7.map(d => `${d.done}/${d.assigned}`).join(',')}`;
    if (chartCache.has(cacheKey)) return chartCache.get(cacheKey);

    const totalAssigned = past7.reduce((s, d) => s + (d.assigned || 0), 0);
    const totalDone = past7.reduce((s, d) => s + (d.done || 0), 0);

    if (totalAssigned === 0) {
      const phCols = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((lbl, i) => {
        const x = i * 30 + 10;
        const h = 18 + ((i * 11) % 28);
        return `
          <rect x="${x}" y="${72 - h}" width="16" height="${h}" rx="4" fill="var(--dg-accent)" opacity="0.1"/>
          <text x="${x + 8}" y="88" text-anchor="middle" font-size="10" fill="var(--text-muted)">${lbl}</text>
        `;
      }).join('');
      const emptyHtml = `
        <div class="dg-7day-empty">
          <svg class="dg-7day-svg" viewBox="0 0 220 94" role="img" aria-label="Last 7 days chart, no items scheduled yet">${phCols}</svg>
          <div class="dg-7day-empty-msg">Your week will fill in here</div>
        </div>
      `;
      chartCache.set(cacheKey, emptyHtml);
      return emptyHtml;
    }

    const maxVal = Math.max(1, ...past7.map(d => d.assigned || 0));
    const avgDone = totalDone / Math.max(1, past7.length);
    const avgY = 72 - Math.round((avgDone / maxVal) * 58);

    const colsHtml = past7.map((d, i) => {
      const x = i * 30 + 10;
      const dt = parseLocalDate(d.date);
      const lbl = dt ? WEEKDAY_SHORT[dt.getDay()].slice(0, 1) : '';
      const isToday = d.date === todayStr;
      const totH = d.assigned > 0 ? Math.max(6, Math.round((d.assigned / maxVal) * 58)) : 4;
      const doneH = d.done > 0 ? Math.max(4, Math.round((d.done / maxVal) * 58)) : 0;
      const tip = `${formatFriendlyDate(d.date)} · ${d.done} of ${d.assigned} done`;

      return `
        <g
          class="dg-7day-col${isToday ? ' is-today' : ''}"
          tabindex="0"
          role="button"
          data-dg-action="open-day"
          data-dg-date="${esc(d.date)}"
          aria-label="${esc(tip)}"
        >
          <title>${esc(tip)}</title>
          <rect class="dg-7day-bar-rem" x="${x}" y="${72 - totH}" width="16" height="${totH}" rx="4" fill="var(--dg-accent-soft)"/>
          ${doneH > 0 ? `<rect class="dg-7day-bar-done" x="${x}" y="${72 - doneH}" width="16" height="${doneH}" rx="4" fill="var(--dg-accent)"/>` : ''}
          ${isToday ? `<rect x="${x - 1}" y="${72 - totH - 1}" width="18" height="${totH + 2}" rx="5" fill="none" stroke="var(--dg-accent)" stroke-width="1.2" opacity="0.75"/>` : ''}
          ${isToday ? `<circle cx="${x + 8}" cy="76" r="1.8" fill="var(--dg-accent)"/>` : ''}
          <text x="${x + 8}" y="89" text-anchor="middle" font-size="10" fill="${isToday ? 'var(--dg-accent)' : 'var(--text-muted)'}" font-weight="${isToday ? '600' : '400'}">${lbl}</text>
        </g>
      `;
    }).join('');

    const html = `
      <svg class="dg-7day-svg" viewBox="0 0 220 94" role="img" aria-label="Last 7 days: ${totalDone} of ${totalAssigned} completed">
        <line x1="6" y1="${avgY}" x2="214" y2="${avgY}" stroke="var(--dg-accent)" stroke-width="1" stroke-dasharray="3 3" opacity="0.45"/>
        ${colsHtml}
      </svg>
    `;
    chartCache.set(cacheKey, html);
    return html;
  }

  function buildSparklineSvg(values, label) {
    const vals = Array.isArray(values) && values.length > 1 ? values : [0, 0];
    const cacheKey = `spark:${label}:${vals.join(',')}`;
    if (chartCache.has(cacheKey)) return chartCache.get(cacheKey);

    const w = 56;
    const h = 20;
    const maxV = Math.max(1, ...vals);
    const minV = Math.min(0, ...vals);
    const span = Math.max(1, maxV - minV);
    const pts = vals.map((v, i) => {
      const x = (i / Math.max(1, vals.length - 1)) * (w - 4) + 2;
      const y = h - 3 - ((v - minV) / span) * (h - 6);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');

    const html = `
      <svg class="dg-stat-spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label || '14-day trend')}">
        <polyline fill="none" stroke="var(--dg-accent)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" points="${pts}"/>
      </svg>
    `;
    chartCache.set(cacheKey, html);
    return html;
  }

  function buildBurnUpChartSvg(curve, isBehind) {
    const pts = (curve && Array.isArray(curve.points)) ? curve.points : [];
    const total = curve && curve.total ? curve.total : 1;
    if (pts.length === 0) {
      return '<div class="dg-burn-empty">Nothing completed yet</div>';
    }

    const cacheKey = `burn:${total}:${isBehind ? 1 : 0}:${pts.map(p => `${p.plannedCum}:${p.actualCum}`).join(',')}`;
    if (chartCache.has(cacheKey)) return chartCache.get(cacheKey);

    const w = 260;
    const h = 72;
    const padX = 6;
    const padY = 8;
    const innerW = w - padX * 2;
    const innerH = h - padY * 2;
    const maxY = Math.max(1, total);

    function xy(idx, val) {
      const x = padX + (idx / Math.max(1, pts.length - 1)) * innerW;
      const y = padY + innerH - (Math.min(maxY, Math.max(0, val)) / maxY) * innerH;
      return { x, y };
    }

    const plannedCoords = pts.map((p, i) => xy(i, p.plannedCum));
    const plannedLine = plannedCoords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');

    const actualPts = pts.filter(p => p.actualCum !== null);
    const hasAnyActualDone = actualPts.some(p => p.actualCum > 0);
    const actualCoords = actualPts.map((p, i) => xy(i, p.actualCum));
    const actualLine = actualCoords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');

    const areaPath = actualCoords.length > 1
      ? `M ${actualCoords[0].x.toFixed(1)} ${(padY + innerH).toFixed(1)} ` +
        actualCoords.map(c => `L ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ') +
        ` L ${actualCoords[actualCoords.length - 1].x.toFixed(1)} ${(padY + innerH).toFixed(1)} Z`
      : '';

    let gapPoly = '';
    if (isBehind && actualCoords.length > 1) {
      const topPts = plannedCoords.slice(0, actualCoords.length).map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`);
      const botPts = actualCoords.slice().reverse().map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`);
      gapPoly = `<polygon points="${topPts.concat(botPts).join(' ')}" fill="#f59e0b" opacity="0.14"/>`;
    }

    const tIdx = curve.todayIdx >= 0 && curve.todayIdx < pts.length ? curve.todayIdx : actualCoords.length - 1;
    const todayPlanPt = tIdx >= 0 ? plannedCoords[tIdx] : null;
    const todayActPt = tIdx >= 0 && tIdx < actualCoords.length ? actualCoords[tIdx] : null;

    const hoverTargets = pts.map((p, i) => {
      const c = xy(i, p.actualCum != null ? p.actualCum : p.plannedCum);
      const tip = `Day ${p.dayNum}: planned ${p.plannedCum}, done ${p.actualCum != null ? p.actualCum : 0}`;
      return `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="6" fill="transparent" tabindex="0" aria-label="${esc(tip)}"><title>${esc(tip)}</title></circle>`;
    }).join('');

    const html = `
      <div class="dg-burn-wrap">
        <svg class="dg-burn-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Plan burn-up chart of ${total} lectures">
          <line x1="${padX}" y1="${padY + innerH * 0.25}" x2="${w - padX}" y2="${padY + innerH * 0.25}" stroke="var(--border)" stroke-width="0.7" opacity="0.5"/>
          <line x1="${padX}" y1="${padY + innerH * 0.5}" x2="${w - padX}" y2="${padY + innerH * 0.5}" stroke="var(--border)" stroke-width="0.7" opacity="0.5"/>
          <line x1="${padX}" y1="${padY + innerH * 0.75}" x2="${w - padX}" y2="${padY + innerH * 0.75}" stroke="var(--border)" stroke-width="0.7" opacity="0.5"/>
          ${gapPoly}
          ${hasAnyActualDone && areaPath ? `<path d="${areaPath}" fill="var(--dg-accent-soft)" opacity="0.55"/>` : ''}
          <polyline fill="none" stroke="var(--text-muted)" stroke-width="1.35" stroke-dasharray="4 3" opacity="0.6" points="${plannedLine}"/>
          ${hasAnyActualDone && actualLine ? `<polyline fill="none" stroke="var(--dg-accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="${actualLine}"/>` : ''}
          ${todayPlanPt ? `<circle cx="${todayPlanPt.x.toFixed(1)}" cy="${todayPlanPt.y.toFixed(1)}" r="2.8" fill="var(--text-muted)"/>` : ''}
          ${hasAnyActualDone && todayActPt ? `<circle cx="${todayActPt.x.toFixed(1)}" cy="${todayActPt.y.toFixed(1)}" r="3.2" fill="var(--dg-accent)"/>` : ''}
          ${hoverTargets}
        </svg>
        ${!hasAnyActualDone ? '<div class="dg-burn-empty-cap">Nothing completed yet</div>' : ''}
      </div>
    `;
    chartCache.set(cacheKey, html);
    return html;
  }

  function buildConsistencyHeatmapHtml(heat, todayStr) {
    const days = Array.isArray(heat) ? heat : [];
    const cacheKey = `heat:${todayStr}:${days.map(d => `${d.done}/${d.assigned}`).join(',')}`;
    if (chartCache.has(cacheKey)) return chartCache.get(cacheKey);

    const cellsHtml = days.map(d => {
      let lv = 0;
      if (d.assigned > 0) {
        if (d.pct === 0) lv = 1;
        else if (d.pct < 50) lv = 2;
        else if (d.pct < 100) lv = 3;
        else lv = 4;
      }
      const isToday = d.date === todayStr;
      const tip = `${formatFriendlyDate(d.date)} · ${d.done} of ${d.assigned}`;
      return `<button type="button" class="dg-hm-sq lv-${lv}${isToday ? ' is-today' : ''}" data-dg-action="open-day" data-dg-date="${esc(d.date)}" title="${esc(tip)}" aria-label="${esc(tip)}"></button>`;
    }).join('');

    const html = `
      <div class="dg-hm-scroll">
        <div class="dg-hm-grid" role="grid" aria-label="16-week consistency heatmap">${cellsHtml}</div>
      </div>
    `;
    chartCache.set(cacheKey, html);
    return html;
  }

  Object.assign(DailyGoals, {
    charts: {
      invalidateChartsCache,
      build7DayBarChartSvg,
      buildSparklineSvg,
      buildBurnUpChartSvg,
      buildConsistencyHeatmapHtml
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
