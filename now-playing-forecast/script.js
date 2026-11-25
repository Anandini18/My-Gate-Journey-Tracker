// Single source of truth — all derived values are computed in JS below.
const data = {
  today: "2026-11-25",
  nowPlaying: {
    subject: "Aptitude",
    topic: "Time, Work & Distance",
    topicDone: 2,
    topicTotal: 7,
    lecture: { number: 34, title: "pipe and cistern", durationSec: 2804 },
    watchedSec: 0,
    upNext: {
      number: 39,
      title: "Clocks",
      subject: "Aptitude",
      topic: "Logical Reasoning",
      done: 1,
      total: 5
    }
  },
  pace: {
    startISO: "2026-08-31",
    perActiveDay: 1.30,
    lecturesDone: 82,
    activeDays: 63,
    lecturesRemaining: 559,
    deadlineISO: "2027-09-30",
    examISO: "2028-02-02"
  }
};

function onResumeClick() { console.log("[NowPlaying] Resume clicked"); }
function onUpNextClick() { console.log("[NowPlaying] Up next clicked"); }
function onViewForecast() { console.log("[PaceForecast] Forecast viewed"); }

const SVG = {
  play: `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
  playSm: `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
  clock: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  arrowRight: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
  chevRight: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>`,
  check: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
  lock: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
  gauge: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>`,
  alert: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  trendUp: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>`,
  info: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_MS = 864e5;
let whatIfPace = null;

function esc(str) {
  return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function fmt(d) {
  const dt = d instanceof Date ? d : new Date(`${d}T00:00:00`);
  return `${dt.getDate()} ${MONTHS[dt.getMonth()]} ${dt.getFullYear()}`;
}

function fmtMonYr(d) {
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

function sentenceCase(str) {
  const s = String(str ?? '').trim();
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
}

function fmtDuration(sec) {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`;
}

function computePace(d, overridePace = null) {
  const p = d.pace || {};
  const today = new Date(`${d.today}T00:00:00`);
  const start = new Date(`${p.startISO}T00:00:00`);
  const deadline = new Date(`${p.deadlineISO}T00:00:00`);
  const exam = new Date(`${p.examISO}T00:00:00`);

  const daysSinceStart = Math.max(1, Math.round((today - start) / DAY_MS));
  const activeDays = Math.max(1, Number(p.activeDays ?? 1));
  const activeRatio = Math.min(1, activeDays / daysSinceStart);

  const done = Number(p.lecturesDone ?? 0);
  const remaining = Math.max(0, Number(p.lecturesRemaining ?? 0));
  const totalLectures = done + remaining;

  const calendarDaysLeft = Math.max(1, Math.round((deadline - today) / DAY_MS));
  const activeDaysLeft = Math.max(1, calendarDaysLeft * activeRatio);
  const requiredPerDay = remaining / activeDaysLeft;

  const actualPace = Number(p.perActiveDay ?? 0);
  const scenarioPace = overridePace !== null ? overridePace : actualPace;

  const realProjDays = actualPace > 0 ? remaining / (actualPace * activeRatio) : 9999;
  const realFinish = new Date(today.getTime() + realProjDays * DAY_MS);
  const scenProjDays = scenarioPace > 0 ? remaining / (scenarioPace * activeRatio) : 9999;
  const scenFinish = new Date(today.getTime() + scenProjDays * DAY_MS);

  const realGapDays = Math.round((realFinish - deadline) / DAY_MS);
  const scenGapDays = Math.round((scenFinish - deadline) / DAY_MS);
  const paceGap = actualPace - requiredPerDay;

  let status = 'critical';
  if (actualPace >= requiredPerDay * 1.05) status = 'ahead';
  else if (actualPace >= requiredPerDay * 0.95) status = 'onTrack';
  else if (actualPace >= requiredPerDay * 0.60) status = 'behind';

  return {
    today, start, deadline, exam,
    daysSinceStart, activeDays, activeRatio,
    done, remaining, totalLectures,
    requiredPerDay, actualPace, scenarioPace, paceGap,
    realFinish, scenFinish, realGapDays, scenGapDays, status
  };
}

/* ---------- Card A: Now Playing ---------- */
function renderChapterPath(done, total, currentNum, topic) {
  const n = Math.max(1, total);
  const curIdx = Math.min(n - 1, done);
  const p = n > 1 ? done / (n - 1) : 1;

  const nodes = Array.from({ length: n }, (_, i) => {
    if (i < done) return `<span class="path__node is-done" title="Completed">${SVG.check}</span>`;
    if (i === curIdx) return `<span class="path__node is-current tabular" title="Current: Lecture ${currentNum}">${currentNum}</span>`;
    return `<span class="path__node" title="Locked">${SVG.lock}</span>`;
  }).join('');

  return `<div class="path-wrap">
    <div class="path" style="--nodes:${n}; --p:${p};" role="img" aria-label="${done} of ${total} chapter lectures complete">
      <div class="path__fill"></div>
      ${nodes}
    </div>
    <div class="path__caption tabular">${done} of ${total} lectures done in ${esc(topic)}</div>
  </div>`;
}

function renderUpNext(upNext) {
  const list = Array.isArray(upNext) ? upNext.slice(0, 3) : (upNext ? [upNext] : []);
  if (!list.length) return '';

  const rows = list.map((up) => {
    const segs = Array.from({ length: Math.max(1, up.total) }, (_, i) =>
      `<span class="npf-mini-seg ${i < up.done ? 'is-on' : ''}"></span>`
    ).join('');
    return `<button type="button" class="npf-upnext-btn" data-upnext-id="${up.number}" aria-label="Up next: Lecture ${up.number} ${esc(up.title)}">
      <div class="npf-upnext-left">
        <span class="npf-num-badge tabular">${up.number}</span>
        <div style="min-width:0;">
          <div class="npf-upnext-title">${esc(up.title)}</div>
          <div class="npf-upnext-sub">${esc(up.subject)} · ${esc(up.topic)}</div>
        </div>
      </div>
      <div class="npf-upnext-right">
        <div class="npf-mini-segs" aria-hidden="true">${segs}</div>
        <span class="npf-pill tabular"><span>${up.done}/${up.total}</span></span>
        <span class="npf-upnext-chev">${SVG.chevRight}</span>
      </div>
    </button>`;
  }).join('');

  return `<div class="npf-upnext-wrap">
    <div class="npf-eyebrow">Up next</div>
    ${rows}
  </div>`;
}

function renderNowPlaying(d) {
  const np = d.nowPlaying || {};
  const lec = np.lecture || {};
  const dur = Math.max(1, Number(lec.durationSec ?? 1));
  const watched = Math.max(0, Number(np.watchedSec ?? 0));
  const r = 32;
  const circ = +(2 * Math.PI * r).toFixed(2);
  const off = +(circ * (1 - Math.min(1, watched / dur))).toFixed(2);
  const watchedLbl = watched === 0 ? 'Not started' : `${fmtDuration(watched)} watched`;

  return `<article class="card">
    <header class="card__header">
      <span class="npf-pill npf-pill-amber">
        <span class="npf-eq" aria-hidden="true"><span></span><span></span><span></span></span>
        <span>In progress · ${esc(np.subject)}</span>
      </span>
      <span class="npf-eyebrow">${esc(np.topic)}</span>
    </header>

    <div class="card__body">
      <div class="npf-player-row">
        <button type="button" class="npf-play-btn" id="npf-play-btn" aria-label="Resume lecture ${lec.number}: ${esc(sentenceCase(lec.title))}">
          <svg class="npf-play-ring" viewBox="0 0 72 72" aria-hidden="true">
            <circle cx="36" cy="36" r="${r}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" ${watched === 0 ? 'stroke-dasharray="4 4"' : ''} />
            ${watched > 0 ? `<circle cx="36" cy="36" r="${r}" fill="none" stroke="#5eead4" stroke-width="4" stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${off}" />` : ''}
          </svg>
          ${SVG.play}
        </button>
        <div class="npf-player-info">
          <div class="npf-eyebrow tabular">Lecture ${lec.number}</div>
          <h2 class="npf-lec-title" title="${esc(sentenceCase(lec.title))}">${esc(sentenceCase(lec.title))}</h2>
          <div class="npf-lec-meta tabular">${SVG.clock} <span>${fmtDuration(dur)}</span> · <span>${watchedLbl}</span></div>
        </div>
      </div>

      ${renderChapterPath(np.topicDone, np.topicTotal, lec.number, np.topic)}

      <button type="button" class="npf-cta-btn" id="npf-resume-btn">
        ${SVG.playSm}
        <span>Resume study</span>
        <span class="npf-cta-arrow">${SVG.arrowRight}</span>
      </button>
    </div>

    <div class="card__footer">
      ${renderUpNext(np.upNext)}
    </div>
  </article>`;
}

/* ---------- Card B: Status, Gauge, Chart, What-If ---------- */
function renderStatus(status) {
  const map = {
    ahead:    { cls: 'npf-pill-green', txt: 'Ahead',    ico: SVG.trendUp },
    onTrack:  { cls: 'npf-pill-green', txt: 'On track', ico: SVG.check },
    behind:   { cls: 'npf-pill-amber', txt: 'Behind',   ico: SVG.alert },
    critical: { cls: 'npf-pill-red',   txt: 'Critical', ico: SVG.alert }
  };
  const cfg = map[status] || map.behind;
  return `<span class="npf-pill ${cfg.cls}">${cfg.ico}<span>${cfg.txt}</span></span>`;
}

function renderGauge(c) {
  const cx = 110, cy = 112, r = 88;
  const max = Math.max(2 * c.requiredPerDay, 3);
  const ang = (v) => Math.PI * (1 - Math.min(v, max) / max);
  const pt = (v, rad = r) => [cx + rad * Math.cos(ang(v)), cy - rad * Math.sin(ang(v))];

  const [sx, sy] = pt(0), [ex, ey] = pt(max), [px, py] = pt(c.actualPace);
  const trackD = `M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${r} ${r} 0 0 1 ${ex.toFixed(1)} ${ey.toFixed(1)}`;
  const fillD  = `M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${r} ${r} 0 0 1 ${px.toFixed(1)} ${py.toFixed(1)}`;

  const [nx, ny] = pt(c.actualPace, r - 16);
  const [rx1, ry1] = pt(c.requiredPerDay, r - 5);
  const [rx2, ry2] = pt(c.requiredPerDay, r + 5);
  const [rlx, rly] = pt(c.requiredPerDay, r + 14);
  const reqAnchor = rlx < cx - 12 ? 'end' : rlx > cx + 12 ? 'start' : 'middle';
  const strokeCol = (c.status === 'ahead' || c.status === 'onTrack') ? '#4ade80' : c.status === 'behind' ? '#fbbf24' : '#f87171';

  return `<div class="npf-gauge-row">
    <div class="npf-gauge-col">
      <svg class="npf-gauge-svg" viewBox="0 0 220 140" role="img" aria-label="Pace ${c.actualPace.toFixed(2)} lectures per active day, required ${c.requiredPerDay.toFixed(2)}, ${c.status}">
        <path d="${trackD}" fill="none" stroke="rgba(255,255,255,0.10)" stroke-width="10" stroke-linecap="round" />
        <path d="${fillD}" fill="none" stroke="${strokeCol}" stroke-width="10" stroke-linecap="round" />
        <line x1="${rx1.toFixed(1)}" y1="${ry1.toFixed(1)}" x2="${rx2.toFixed(1)}" y2="${ry2.toFixed(1)}" stroke="#f4f4f5" stroke-width="2" />
        <text class="npf-need-lbl" x="${rlx.toFixed(1)}" y="${rly.toFixed(1)}" text-anchor="${reqAnchor}" fill="#9ca3af" font-size="11" font-weight="600">need ${c.requiredPerDay.toFixed(2)}</text>
        <line x1="${cx}" y1="${cy}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="#f4f4f5" stroke-width="3" stroke-linecap="round" />
        <circle cx="${cx}" cy="${cy}" r="6" fill="#f4f4f5" />
      </svg>
      <div class="npf-gauge-readout tabular">
        <div class="npf-gauge-val">${c.actualPace.toFixed(2)}</div>
        <div class="npf-gauge-lbl">lectures / active day</div>
      </div>
    </div>

    <div class="npf-tiles-col tabular">
      <div class="npf-stat-tile">
        <small>Required / day</small>
        <b>${c.requiredPerDay.toFixed(2)}</b>
        <span>by ${fmt(c.deadline)}</span>
      </div>
      <div class="npf-stat-tile ${c.paceGap >= 0 ? 'is-pos' : 'is-neg'}">
        <small>Gap</small>
        <b>${c.paceGap >= 0 ? '+' : '−'}${Math.abs(c.paceGap).toFixed(2)}</b>
        <span>per day</span>
      </div>
    </div>
  </div>`;
}

function renderForecast(c) {
  const W = 600, H = 190, pad = { l: 40, r: 16, t: 20, b: 34 };
  const X = (ms) => pad.l + ((ms - c.start.getTime()) / Math.max(1, c.exam.getTime() - c.start.getTime())) * (W - pad.l - pad.r);
  const Y = (n) => H - pad.b - (n / Math.max(1, c.totalLectures)) * (H - pad.t - pad.b);

  const x0 = X(c.start.getTime()), y0 = Y(0);
  const xT = X(c.today.getTime()), yT = Y(c.done);
  const xD = X(c.deadline.getTime()), yFull = Y(c.totalLectures);
  const xE = X(c.exam.getTime());
  const xRealEnd = X(c.realFinish.getTime());
  const realAfterExam = c.realFinish > c.exam;
  const yRealClip = realAfterExam
    ? yT + (yFull - yT) * ((xE - xT) / Math.max(1, xRealEnd - xT))
    : yFull;
  const xRealDraw = Math.min(xE, xRealEnd);

  const showWhatIf = Math.abs(c.scenarioPace - c.actualPace) > 0.01;
  const xScenEnd = X(c.scenFinish.getTime());
  const yScenClip = c.scenFinish > c.exam
    ? yT + (yFull - yT) * ((xE - xT) / Math.max(1, xScenEnd - xT))
    : yFull;
  const xScenDraw = Math.min(xE, xScenEnd);

  // Stack labels if closer than 64px horizontally
  const deadLblY = Math.abs(xE - xD) < 64 ? yFull - 24 : yFull - 10;

  return `<div class="npf-chart-wrap">
    <svg class="npf-chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Forecast chart comparing actual progress, real pace, required pace, and what-if scenario">
      <defs>
        <clipPath id="npf-plot-clip">
          <rect x="${pad.l}" y="${pad.t - 6}" width="${W - pad.l - pad.r}" height="${H - pad.t - pad.b + 12}" />
        </clipPath>
      </defs>

      <!-- Y Gridlines & Ticks -->
      ${[0, 0.5, 1].map((frac) => {
        const val = Math.round(c.totalLectures * frac);
        const yy = Y(val);
        return `<line x1="${pad.l}" y1="${yy.toFixed(1)}" x2="${W - pad.r}" y2="${yy.toFixed(1)}" stroke="rgba(255,255,255,0.06)" />
                <text x="${pad.l - 6}" y="${(yy + 3).toFixed(1)}" text-anchor="end" fill="#9ca3af" font-size="11">${val}</text>`;
      }).join('')}

      <!-- X Axis Ticks -->
      <text x="${x0.toFixed(1)}" y="${H - 8}" text-anchor="start" fill="#9ca3af" font-size="10">${fmt(c.start)}</text>
      <text x="${xT.toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="#9ca3af" font-size="10">${fmt(c.today)}</text>
      <text x="${xD.toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="#9ca3af" font-size="10">${fmt(c.deadline)}</text>
      <text x="${xE.toFixed(1)}" y="${H - 8}" text-anchor="end" fill="#9ca3af" font-size="10">${fmt(c.exam)}</text>

      <g clip-path="url(#npf-plot-clip)">
        <polygon points="${xT.toFixed(1)},${yT.toFixed(1)} ${xD.toFixed(1)},${yFull.toFixed(1)} ${xRealDraw.toFixed(1)},${yRealClip.toFixed(1)}" fill="rgba(251,191,36,0.12)" />
        <line x1="${xT.toFixed(1)}" y1="${pad.t}" x2="${xT.toFixed(1)}" y2="${H - pad.b}" stroke="rgba(255,255,255,0.22)" stroke-dasharray="3 3" />

        <!-- 1. Actual (solid mint) -->
        <path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} L ${xT.toFixed(1)} ${yT.toFixed(1)}" fill="none" stroke="#5eead4" stroke-width="2.5" stroke-linecap="round" />
        <!-- 2. Real pace (dashed amber) -->
        <path d="M ${xT.toFixed(1)} ${yT.toFixed(1)} L ${xRealDraw.toFixed(1)} ${yRealClip.toFixed(1)}" fill="none" stroke="#fbbf24" stroke-width="2" stroke-dasharray="6 4" />
        <!-- 3. Required (dashed green) -->
        <path d="M ${xT.toFixed(1)} ${yT.toFixed(1)} L ${xD.toFixed(1)} ${yFull.toFixed(1)}" fill="none" stroke="#4ade80" stroke-width="2" stroke-dasharray="5 4" />
        <!-- 4. What-if (dotted violet, only when changed) -->
        ${showWhatIf ? `<path d="M ${xT.toFixed(1)} ${yT.toFixed(1)} L ${xScenDraw.toFixed(1)} ${yScenClip.toFixed(1)}" fill="none" stroke="#a78bfa" stroke-width="2.2" stroke-dasharray="2 4" stroke-linecap="round" />` : ''}
      </g>

      ${realAfterExam ? `
        <polygon points="${xE},${yRealClip} ${xE - 7},${yRealClip - 4} ${xE - 7},${yRealClip + 4}" fill="#fbbf24" />
        <text x="${xE - 10}" y="${(yRealClip - 7).toFixed(1)}" text-anchor="end" fill="#fbbf24" font-size="10" font-weight="600">At this pace: ~${fmtMonYr(c.realFinish)}</text>
      ` : ''}

      <!-- Markers + Anchored Labels -->
      <circle cx="${xT.toFixed(1)}" cy="${yT.toFixed(1)}" r="4" fill="#5eead4" tabindex="0" data-tip="Today (${fmt(c.today)}) · Actual: ${c.done} | Real pace: ${c.actualPace.toFixed(2)}/d | Req: ${c.requiredPerDay.toFixed(2)}/d" />
      <text x="${xT.toFixed(1)}" y="${(yT - 10).toFixed(1)}" text-anchor="middle" fill="#ccfbf1" font-size="10" font-weight="600">Today</text>

      <circle cx="${xD.toFixed(1)}" cy="${yFull.toFixed(1)}" r="4" fill="#4ade80" tabindex="0" data-tip="Deadline (${fmt(c.deadline)}) · Target: ${c.totalLectures} lectures" />
      <text x="${xD.toFixed(1)}" y="${deadLblY.toFixed(1)}" text-anchor="middle" fill="#4ade80" font-size="10" font-weight="600">⚑ ${fmt(c.deadline)}</text>

      <circle cx="${xE.toFixed(1)}" cy="${yFull.toFixed(1)}" r="4" fill="#fbbf24" tabindex="0" data-tip="Exam (${fmt(c.exam)})" />
      <text x="${xE.toFixed(1)}" y="${(yFull - 10).toFixed(1)}" text-anchor="end" fill="#fbbf24" font-size="10" font-weight="600">🏆 Exam</text>
    </svg>

    <div class="npf-legend">
      <span class="npf-legend-item"><span style="color:#5eead4;">━</span> Actual</span>
      <span class="npf-legend-item"><span style="color:#fbbf24;">╌</span> Real pace</span>
      <span class="npf-legend-item"><span style="color:#4ade80;">╌</span> Required</span>
      <span class="npf-legend-item"><span style="color:#a78bfa;">┅</span> What-if</span>
    </div>
  </div>`;
}

function renderWhatIf(c) {
  const isEarly = c.scenGapDays <= 0;
  const scenStr = fmt(c.scenFinish);
  const scenSentence = isEarly
    ? `Scenario: finish by ${scenStr} · ${Math.abs(c.scenGapDays)} days early`
    : `Scenario: finish by ${scenStr} · ${c.scenGapDays} days after deadline`;
  const minS = 0.5, maxS = 4.0;
  const nowPct = Math.min(100, Math.max(0, ((c.actualPace - minS) / (maxS - minS)) * 100));
  const reqPct = Math.min(100, Math.max(0, ((c.requiredPerDay - minS) / (maxS - minS)) * 100));

  return `<div class="npf-scenario">
    <div class="npf-scenario-hdr">
      <span class="npf-scenario-tag">Scenario</span>
      <button type="button" class="npf-reset-btn" id="npf-reset-btn">Reset</button>
    </div>
    <label for="npf-whatif-slider" style="font-size:12px;">What if I do <strong class="tabular">${c.scenarioPace.toFixed(1)}</strong> lectures / active day?</label>
    <div class="npf-slider-wrap">
      <input type="range" class="npf-slider" id="npf-whatif-slider" min="${minS}" max="${maxS}" step="0.1" value="${c.scenarioPace.toFixed(1)}"
        aria-valuetext="${c.scenarioPace.toFixed(1)} lectures per active day" />
      <span class="npf-notch tabular" style="left:${nowPct.toFixed(1)}%;">now ${c.actualPace.toFixed(2)}</span>
      <span class="npf-notch tabular" style="left:${reqPct.toFixed(1)}%;">need ${c.requiredPerDay.toFixed(2)}</span>
    </div>
    <div class="npf-scenario-out tabular">${scenSentence}</div>
    <div class="npf-real-note tabular">Real pace: finish ~${fmtMonYr(c.realFinish)}</div>
  </div>`;
}

function renderPaceCard(d, c) {
  return `<article class="card">
    <header class="card__header">
      <div class="npf-hdr-left">
        <span class="npf-icon-chip">${SVG.gauge}</span>
        <h2 class="npf-card-title">Study pace &amp; forecast</h2>
      </div>
      ${renderStatus(c.status)}
    </header>

    <div class="card__body">
      ${renderGauge(c)}
      ${renderForecast(c)}
      ${renderWhatIf(c)}
    </div>

    <div class="card__footer">
      <div class="npf-footer-line tabular">
        <span>Based on ${c.done} lectures across ${c.activeDays} active days · ${c.remaining} left</span>
        <button type="button" class="npf-icon-btn" id="npf-info-btn" aria-label="Deadline details" aria-expanded="false">${SVG.info}</button>
        <div class="npf-popover" id="npf-info-pop" hidden>
          One-time completion by <strong>${fmt(c.deadline)}</strong> (${(c.activeRatio * 100).toFixed(0)}% active-day ratio).
        </div>
      </div>
    </div>
  </article>`;
}

let currentData = data;
let globalsBound = false;

function bindGlobals() {
  if (globalsBound) return;
  globalsBound = true;
  const root = document.getElementById('npf-root');
  const tip = document.getElementById('npf-tooltip');
  const showTip = (el) => {
    if (!el || !tip) return;
    tip.textContent = el.getAttribute('data-tip');
    const r = el.getBoundingClientRect();
    tip.style.left = `${r.left + r.width / 2}px`;
    tip.style.top = `${r.top - 8}px`;
    tip.setAttribute('aria-hidden', 'false');
    tip.classList.add('is-open');
  };
  const hideTip = () => { if (tip) { tip.setAttribute('aria-hidden', 'true'); tip.classList.remove('is-open'); } };

  if (root) {
    root.addEventListener('mouseover', (e) => { const t = e.target.closest('[data-tip]'); if (t) showTip(t); });
    root.addEventListener('mouseout', (e) => { if (e.target.closest('[data-tip]')) hideTip(); });
    root.addEventListener('focusin', (e) => { const t = e.target.closest('[data-tip]'); if (t) showTip(t); });
    root.addEventListener('focusout', (e) => { if (e.target.closest('[data-tip]')) hideTip(); });
  }

  document.addEventListener('click', (e) => {
    const pop = document.getElementById('npf-info-pop');
    const btn = document.getElementById('npf-info-btn');
    if (pop && !pop.hidden && !pop.contains(e.target) && e.target !== btn) {
      pop.hidden = true;
      if (btn) btn.setAttribute('aria-expanded', 'false');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const pop = document.getElementById('npf-info-pop');
      const btn = document.getElementById('npf-info-btn');
      if (pop && !pop.hidden) { pop.hidden = true; if (btn) btn.setAttribute('aria-expanded', 'false'); }
      hideTip();
    }
  });
}

function render(inputData = data) {
  currentData = inputData || {};
  const root = document.getElementById('npf-root');
  if (!root) return;

  const computed = computePace(currentData, whatIfPace);
  root.innerHTML = renderNowPlaying(currentData) + renderPaceCard(currentData, computed);
  bindGlobals();

  root.querySelectorAll('.card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  const playBtn = document.getElementById('npf-play-btn');
  const resumeBtn = document.getElementById('npf-resume-btn');
  if (playBtn) playBtn.addEventListener('click', onResumeClick);
  if (resumeBtn) resumeBtn.addEventListener('click', onResumeClick);
  root.querySelectorAll('.npf-upnext-btn').forEach((b) => b.addEventListener('click', onUpNextClick));

  const infoBtn = document.getElementById('npf-info-btn');
  const infoPop = document.getElementById('npf-info-pop');
  if (infoBtn && infoPop) {
    infoBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const next = !infoPop.hidden;
      infoPop.hidden = next;
      infoBtn.setAttribute('aria-expanded', String(!next));
    });
  }

  const slider = document.getElementById('npf-whatif-slider');
  const resetBtn = document.getElementById('npf-reset-btn');
  if (slider) {
    slider.addEventListener('input', () => {
      whatIfPace = Number(slider.value);
      render(currentData);
      const nextSlider = document.getElementById('npf-whatif-slider');
      if (nextSlider) nextSlider.focus();
    });
  }
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      whatIfPace = null;
      render(currentData);
    });
  }

  onViewForecast();
}

document.addEventListener('DOMContentLoaded', () => render(data));
