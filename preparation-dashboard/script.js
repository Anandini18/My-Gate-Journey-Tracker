// Single source of truth — all derived values are computed in JS below.
const data = {
  today: "2026-11-25",
  journey: {
    startISO: "2026-08-31",
    currentDay: 86,
    totalDays: 519,
    targetDate: "2028-02-02",
    phases: [
      { id: "foundation", name: "Foundation",      startISO: "2026-11-26", endISO: "2027-01-31", startMon: "Nov", startYr: "’26", endMon: "Jan", endYr: "’27" },
      { id: "core",       name: "Core coverage",   startISO: "2027-02-01", endISO: "2027-05-31", startMon: "Feb", startYr: "’27", endMon: "May", endYr: "’27" },
      { id: "revision",   name: "Revision cycles", startISO: "2027-06-01", endISO: "2027-08-31", startMon: "Jun", startYr: "’27", endMon: "Aug", endYr: "’27" },
      { id: "pyqs",       name: "PYQs & mocks",    startISO: "2027-09-01", endISO: "2027-11-30", startMon: "Sep", startYr: "’27", endMon: "Nov", endYr: "’27" },
      { id: "final",      name: "Final sprint",    startISO: "2027-12-01", endISO: "2028-02-02", startMon: "Dec", startYr: "’27", endMon: "Feb", endYr: "’28" }
    ]
  },
  weeklyFocus: {
    done: 2,
    goal: 13,
    daysLeft: 4,
    rollover: "6 AM",
    deadline: "30 Sep 2027",
    dailyLog: [0, 0, 1, 1, 0, 0, 0] // Mon..Sun
  },
  subject: {
    name: "Complete Aptitude for GATE 2028",
    percent: 76,
    totalLectures: 42,
    lecturesToGo: 10,
    projectedDate: "3 Dec",
    pace: 1.3,
    nextUp: "Lecture 34 · Pipe and cistern"
  },
  gamification: {
    level: 1,
    title: "Novice Aspirant",
    xp: 0,
    xpToNext: 100,
    totalXp: 0,
    winsUnlocked: 0,
    winsTotal: 100
  }
};

function onEditClick() {
  console.log("[PreparationDashboard] Edit weekly target clicked");
}

function onViewWinsClick() {
  console.log("[PreparationDashboard] View wins clicked");
}

const SVG = {
  compass: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
  startFlag: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>`,
  layers: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
  book: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
  refresh: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`,
  doc: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
  flame: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`,
  lock: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
  trophy: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>`,
  alert: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  info: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
  pencil: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>`,
  check: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
  flag: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>`,
  bolt: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`
};

const PHASE_ICON_LIST = [SVG.layers, SVG.book, SVG.refresh, SVG.doc, SVG.flame];

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function computeDerived(d) {
  const DAY = 864e5;
  const j = d.journey || {};
  const currentDay = Number(j.currentDay ?? 86);
  const totalDays = Math.max(1, Number(j.totalDays ?? 519));
  const daysRemaining = Math.max(0, totalDays - currentDay);
  const journeyPct = ((currentDay / totalDays) * 100).toFixed(1);

  const today = new Date(`${d.today || '2026-11-25'}T00:00:00`);
  const target = new Date(`${j.targetDate || '2028-02-02'}T00:00:00`);
  const journeyStart = new Date(`${j.startISO || '2026-08-31'}T00:00:00`);

  const phases = (j.phases || []).map((ph, idx) => ({
    ...ph,
    idx,
    startDt: new Date(`${ph.startISO}T00:00:00`),
    endDt: new Date(`${ph.endISO}T00:00:00`)
  }));

  const stops = [
    { id: 'start', date: journeyStart },
    ...phases.map((ph) => ({ id: ph.id, date: ph.startDt })),
    { id: 'gate', date: target }
  ];
  const xs = stops.map((_, i) => i / (stops.length - 1));

  function xAt(date) {
    const t = +date;
    for (let i = 0; i < stops.length - 1; i++) {
      const a = +stops[i].date;
      const b = +stops[i + 1].date;
      if (t >= a && t <= b) return xs[i] + (xs[i + 1] - xs[i]) * ((t - a) / Math.max(1, b - a));
    }
    return t < +stops[0].date ? 0 : 1;
  }

  const p = xAt(today);
  const activeIdx = stops.reduce((k, s, i) => (i > 0 && i < stops.length - 1 && s.date <= today) ? i : k, 1);

  const computedPhases = phases.map((ph, i) => {
    const stopIdx = i + 1;
    const state = stopIdx < activeIdx ? 'completed' : stopIdx === activeIdx ? 'active' : 'future';
    const days = Math.max(1, Math.round((ph.endDt - ph.startDt) / DAY) + 1);
    const startsIn = Math.max(0, Math.ceil((ph.startDt - today) / DAY));
    const leftInPhase = Math.max(0, Math.ceil((ph.endDt - today) / DAY));
    const tooltip = state === 'completed'
      ? `${ph.name} · ${days} days · completed`
      : state === 'active'
      ? `${ph.name} · ${days} days · ${leftInPhase} days left`
      : `${ph.name} · ${days} days · starts in ${startsIn} days`;
    return { ...ph, x: xs[stopIdx], state, tooltip };
  });

  const activeX = xs[activeIdx] ?? xs[1];
  const mergeBubbleWithActive = Math.abs(p - activeX) * 1000 < 28;

  const wf = d.weeklyFocus || {};
  const done = Number(wf.done ?? 0);
  const goal = Math.max(1, Number(wf.goal ?? 1));
  const wfDaysLeft = Math.max(0, Number(wf.daysLeft ?? 0));
  const left = Math.max(0, goal - done);
  const perDayNeeded = wfDaysLeft > 0 ? +(left / wfDaysLeft).toFixed(1) : left;
  const elapsedWeekDays = Math.max(1, 7 - wfDaysLeft);
  const expectedByToday = (goal / 7) * elapsedWeekDays;
  const weeklyPace = Number(wf.pace ?? (goal / 7));
  const status = wfDaysLeft > 0 && perDayNeeded > 2 * weeklyPace
    ? 'critical'
    : done < Math.floor(expectedByToday)
    ? 'behind'
    : 'onTrack';

  const projDt = new Date(`${d.subject?.projectedDate || '3 Dec'} ${today.getFullYear()}`);
  const projDays = Number.isNaN(projDt.getTime()) ? 8 : Math.max(1, Math.round((projDt - today) / DAY));
  const projectedAfterTarget = !Number.isNaN(projDt.getTime()) && projDt > target;

  return {
    currentDay,
    totalDays,
    daysRemaining,
    journeyPct,
    p,
    activePhaseNum: activeIdx,
    phaseCount: phases.length,
    mergeBubbleWithActive,
    computedPhases,
    formattedTarget: target.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    projDays,
    projectedAfterTarget,
    weekly: { done, goal, daysLeft: wfDaysLeft, left, perDayNeeded, status, elapsedWeekDays, pct: Math.min(100, Math.round((done / goal) * 100)) }
  };
}

function renderRoadmap(d, c) {
  const startCap = `<div class="station is-start" style="--x:0;" tabindex="0" data-tip="Journey start · Day 1">
    <span class="station__node">${SVG.startFlag}</span>
    <span class="station__label">
      <span class="station__name">Day 1</span>
      <span class="station__dates">Start</span>
    </span>
  </div>`;

  const phaseNodes = c.computedPhases.map((ph) => {
    const cls = ph.state === 'completed' ? 'is-done' : ph.state === 'active' ? 'is-active' : 'is-future';
    const ico = ph.state === 'future' ? SVG.lock : PHASE_ICON_LIST[ph.idx % PHASE_ICON_LIST.length];
    const bubble = (ph.state === 'active' && c.mergeBubbleWithActive)
      ? `<span class="roadmap__bubble">You are here · Day ${c.currentDay}</span>`
      : '';
    return `<button type="button" class="station ${cls}" style="--x:${ph.x};" data-tip="${esc(ph.tooltip)}" aria-label="${esc(ph.tooltip)}">
      ${bubble}
      <span class="station__node">${ico}${ph.state === 'active' ? '<span class="active-tag">ACTIVE</span>' : ''}</span>
      <span class="station__label">
        <span class="station__name">${esc(ph.name)}</span>
        <span class="station__dates">${esc(ph.startMon)}<span class="station__year"> ${esc(ph.startYr)}</span> – ${esc(ph.endMon)}<span class="station__year"> ${esc(ph.endYr)}</span></span>
      </span>
    </button>`;
  }).join('');

  const gateNode = `<div class="station is-gate" style="--x:1;" tabindex="0" data-tip="GATE · ${esc(c.formattedTarget)}">
    <span class="station__node">${SVG.trophy}</span>
    <span class="station__label">
      <span class="station__name">GATE</span>
      <span class="station__dates">${esc(c.formattedTarget)}</span>
    </span>
  </div>`;

  const separateMarker = c.mergeBubbleWithActive
    ? ''
    : `<div class="roadmap__marker" style="--x:${c.p};">
        <span class="roadmap__bubble">You are here · Day ${c.currentDay}</span>
        <span class="you-dot"></span>
      </div>`;

  return `<div class="roadmap" style="--p:${c.p};">
    <div class="roadmap__line" aria-hidden="true">
      <div class="roadmap__rail"></div>
      <div class="roadmap__fill"></div>
    </div>
    ${separateMarker}
    ${startCap}
    ${phaseNodes}
    ${gateNode}
  </div>`;
}

function renderJourneyCard(d, c) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return `<article class="card">
    <header class="journey-hdr">
      <div class="journey-title-group">
        <span class="icon-chip">${SVG.compass}</span>
        <div>
          <div class="card__label">Roadmap</div>
          <h1 class="card__title">Preparation Journey</h1>
        </div>
        <span class="pill tabular"><span>Day <span id="day-counter">${reduced ? c.currentDay : 0}</span> / ${c.totalDays}</span></span>
      </div>
      <div class="journey-center-stat tabular">${c.journeyPct}% of journey complete · ${c.daysRemaining + 1} days left · Phase ${c.activePhaseNum} of ${c.phaseCount}</div>
      <span class="pill pill-mint tabular"><span class="pulse-dot"></span><span>${c.daysRemaining + 1} days to go</span></span>
    </header>
    ${renderRoadmap(d, c)}
  </article>`;
}

function renderRing(wf, c) {
  const r = 68;
  const circ = +(2 * Math.PI * r).toFixed(2);
  const off = +(circ * (1 - c.weekly.pct / 100)).toFixed(2);
  const ringStroke = c.weekly.status === 'onTrack' ? '#5eead4' : c.weekly.status === 'behind' ? '#fbbf24' : '#f87171';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return `<div class="ring-wrap">
    <svg class="ring-svg" viewBox="0 0 160 160" role="img" aria-label="${c.weekly.done} of ${c.weekly.goal} lectures completed">
      <circle cx="80" cy="80" r="${r}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="12" />
      <circle class="ring-progress" id="wf-ring-prog" cx="80" cy="80" r="${r}" fill="none" stroke="${ringStroke}" stroke-width="12" stroke-linecap="round"
        stroke-dasharray="${circ}" stroke-dashoffset="${reduced ? off : circ}" data-target-offset="${off}" />
    </svg>
    <div class="ring-center tabular">
      <span class="ring-val">${c.weekly.done}<small>/${c.weekly.goal}</small></span>
      <span class="ring-lbl">lectures</span>
    </div>
  </div>`;
}

function renderWeekStrip(wf, c) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const log = Array.isArray(wf?.dailyLog) ? wf.dailyLog : [];
  const cells = days.map((name, i) => {
    const cnt = Number(log[i] ?? 0);
    const isToday = i === c.weekly.elapsedWeekDays - 1;
    const isFuture = i >= c.weekly.elapsedWeekDays;
    const cls = cnt >= 3 ? 'lvl-2' : cnt >= 1 ? 'lvl-1' : isFuture ? 'is-future' : '';
    const tip = `${name} · ${cnt} ${cnt === 1 ? 'lecture' : 'lectures'}`;
    return `<button type="button" class="week-cell ${cls} ${isToday ? 'is-today' : ''}" data-tip="${tip}" aria-label="${tip}">
      <span class="week-cell-day">${name[0]}</span>
      <span class="week-cell-cnt tabular">${cnt}</span>
    </button>`;
  }).join('');
  return `<div class="week-strip">${cells}</div>`;
}

function renderWeeklyCard(d, c) {
  const wf = d.weeklyFocus || {};
  const badgeCls = c.weekly.status === 'onTrack' ? 'pill-mint' : c.weekly.status === 'behind' ? 'pill-amber' : 'pill-red';
  const badgeTxt = c.weekly.status === 'onTrack' ? 'On track' : c.weekly.status === 'behind' ? 'Behind' : 'Critical';
  const badgeIcon = c.weekly.status === 'onTrack' ? SVG.check : `<span class="pill-alert-icon">${SVG.alert}</span>`;

  return `<article class="card">
    <header class="card__header">
      <div>
        <div class="card__label">Weekly pace</div>
        <h2 class="card__title card__title--nowrap">This Week's Focus</h2>
      </div>
      <div class="card-actions">
        <button type="button" class="pd-icon-btn" id="wf-info-btn" aria-label="Weekly focus rules" aria-expanded="false">${SVG.info}</button>
        <button type="button" class="pd-icon-btn" id="wf-edit-btn" aria-label="Edit weekly target">${SVG.pencil}</button>
        <div class="pd-popover" id="wf-popover" hidden>
          Mon–Sun · ${esc(wf.rollover || '6 AM')} rollover · complete by <strong>${esc(wf.deadline || '—')}</strong>.
        </div>
      </div>
    </header>

    <div class="card__body">
      ${renderRing(wf, c)}
      <div class="wf-status-center">
        <span class="pill ${badgeCls}">${badgeIcon}<span>${badgeTxt}</span></span>
      </div>
      ${renderWeekStrip(wf, c)}
    </div>

    <div class="card__footer">
      <div class="insight-chip tabular">
        ${SVG.bolt}
        <span>Need <strong>${c.weekly.perDayNeeded}</strong> lectures/day for the next ${c.weekly.daysLeft} days</span>
      </div>
    </div>
  </article>`;
}

function renderSegments(s) {
  const total = Math.max(1, Number(s?.totalLectures ?? 42));
  const pct = Math.max(0, Math.min(100, Number(s?.percent ?? 0)));
  const filled = Math.round((pct / 100) * total);
  const segs = Array.from({ length: total }, (_, i) =>
    `<span class="seg-block ${i < filled ? 'is-filled' : ''}"></span>`
  ).join('');
  return `<div class="seg-bar" style="--n:${total};" role="img" aria-label="${pct}% of ${total} lectures complete">${segs}</div>`;
}

function renderSubjectCard(d, c) {
  const s = d.subject || {};
  const pct = Number(s.percent ?? 0);
  const total = Number(s.totalLectures ?? 42);
  const toGo = Number(s.lecturesToGo ?? 0);
  const done = Math.max(0, total - toGo);

  return `<article class="card">
    <header class="card__header">
      <div>
        <div class="card__label">Subject progress</div>
        <h2 class="card__title">${esc(s.name || 'Subject')}</h2>
      </div>
    </header>

    <div class="card__body">
      <div class="subj-pct-row">
        <div class="subj-pct tabular">${pct}%</div>
        <span class="pill tabular"><span>${toGo} lectures to go</span></span>
      </div>
      ${renderSegments(s)}
      <div class="subj-stats-row tabular">${done} done · ${toGo} to go · ${s.pace ?? 0}/day</div>
      ${s.nextUp ? `<div class="subj-next-row"><span>Next up: ${esc(s.nextUp)}</span></div>` : ''}
    </div>

    <div class="card__footer">
      <div class="tl ${c.projectedAfterTarget ? 'is-amber' : ''}">
        <div class="tl__pt"><i class="dot"></i><small>Today</small><b>25 Nov</b></div>
        <div class="tl__line"><span class="tabular">${c.projDays} days</span></div>
        <div class="tl__pt tl__pt--end">${c.projectedAfterTarget ? SVG.alert : SVG.flag}<small>Projected</small><b>${esc(s.projectedDate || 'TBD')}</b></div>
      </div>
      <p class="tl__caption tabular">Based on ${s.pace ?? 0} lectures / active day</p>
    </div>
  </article>`;
}

function renderWinsGrid(g, isFull = false) {
  const total = isFull ? Number(g?.winsTotal ?? 100) : 50;
  const unlocked = Math.max(0, Number(g?.winsUnlocked ?? 0));
  const cells = Array.from({ length: total }, (_, i) => {
    const on = i < unlocked;
    const tip = on ? `Win #${i + 1}` : 'Hidden win. Keep going.';
    return `<button type="button" class="win-dot ${on ? 'is-on' : ''}" data-tip="${tip}" aria-label="${tip}">${on ? '★' : '?'}</button>`;
  }).join('');

  if (isFull) return `<div class="wins-10x10">${cells}</div>`;
  return `<div>
    <div class="wins-grid-wrap">
      <div class="wins-10x5">${cells}</div>
      <div class="wins-fog"></div>
    </div>
    <p class="wins-caption tabular">Showing 50 of ${g?.winsTotal ?? 100} · open to see all</p>
  </div>`;
}

function renderGamificationCard(d) {
  const g = d.gamification || {};
  const level = Number(g.level ?? 1);
  const xp = Number(g.xp ?? 0);
  const xpToNext = Math.max(1, Number(g.xpToNext ?? 100));
  const xpPct = Math.min(100, Math.round((xp / xpToNext) * 100));
  const isEmpty = Number(g.totalXp ?? 0) === 0 && Number(g.winsUnlocked ?? 0) === 0;

  return `<article class="card">
    <header class="card__header">
      <div class="level-row">
        <div class="hex-shield" aria-label="Level ${level}"><div class="hex-inner tabular">${level}</div></div>
        <div>
          <div class="card__label">Level ${level}</div>
          <h2 class="card__title">${esc(g.title || 'Aspirant')}</h2>
        </div>
      </div>
    </header>

    <div class="card__body">
      <div class="xp-block">
        <div class="xp-meta tabular"><span>${xp} / ${xpToNext} XP</span><span class="xp-next">Next: Level ${level + 1}</span></div>
        <div class="xp" style="--xp:${xpPct};" role="progressbar" aria-valuenow="${xpPct}" aria-valuemin="0" aria-valuemax="100"><div class="xp__fill"></div></div>
      </div>

      ${isEmpty ? `<div class="wins-empty"><span class="float-trophy">${SVG.trophy}</span><span>${g.winsTotal ?? 100} hidden wins are waiting ✨</span></div>` : ''}
      ${renderWinsGrid(g, false)}
    </div>

    <div class="card__footer">
      <div class="btn-wins">
        <button type="button" id="open-wins-btn" aria-label="View all wins">${SVG.trophy}<span>View all wins (${g.winsUnlocked ?? 0}/${g.winsTotal ?? 100})</span></button>
      </div>
    </div>
  </article>`;
}

function playRevealAnimations(targetDay) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const counterEl = document.getElementById('day-counter');
  const ring = document.getElementById('wf-ring-prog');

  if (reduced) {
    if (counterEl) counterEl.textContent = String(targetDay);
    if (ring) ring.style.strokeDashoffset = ring.getAttribute('data-target-offset');
    return;
  }

  if (counterEl) {
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 800);
      counterEl.textContent = String(Math.round(targetDay * (1 - Math.pow(1 - t, 3))));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(() => {
    if (ring) ring.style.strokeDashoffset = ring.getAttribute('data-target-offset');
  });
}

let globalsBound = false;
function bindGlobalHandlers(getActiveData) {
  if (globalsBound) return;
  globalsBound = true;
  const grid = document.getElementById('bento-grid');
  const tip = document.getElementById('pd-tooltip');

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

  if (grid) {
    grid.addEventListener('mouseover', (e) => { const t = e.target.closest('[data-tip]'); if (t) showTip(t); });
    grid.addEventListener('mouseout', (e) => { if (e.target.closest('[data-tip]')) hideTip(); });
    grid.addEventListener('focusin', (e) => { const t = e.target.closest('[data-tip]'); if (t) showTip(t); });
    grid.addEventListener('focusout', (e) => { if (e.target.closest('[data-tip]')) hideTip(); });
  }

  const dialog = document.getElementById('pd-wins-dialog');
  const closeBtn = document.getElementById('pd-wins-close');
  if (closeBtn && dialog) closeBtn.addEventListener('click', () => dialog.close());
  if (dialog) dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });

  document.addEventListener('click', (e) => {
    const pop = document.getElementById('wf-popover');
    const infoBtn = document.getElementById('wf-info-btn');
    if (pop && !pop.hidden && !pop.contains(e.target) && e.target !== infoBtn) {
      pop.hidden = true;
      if (infoBtn) infoBtn.setAttribute('aria-expanded', 'false');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const pop = document.getElementById('wf-popover');
      const infoBtn = document.getElementById('wf-info-btn');
      if (pop && !pop.hidden) { pop.hidden = true; if (infoBtn) infoBtn.setAttribute('aria-expanded', 'false'); }
      hideTip();
    }
  });

  window.__pdGetData = getActiveData;
}

let currentData = data;
function render(inputData = data) {
  currentData = inputData || {};
  const grid = document.getElementById('bento-grid');
  if (!grid) return;

  const derived = computeDerived(currentData);
  grid.innerHTML = [
    renderJourneyCard(currentData, derived),
    `<div class="bottom-row">
      ${renderWeeklyCard(currentData, derived)}
      ${renderSubjectCard(currentData, derived)}
      ${renderGamificationCard(currentData)}
    </div>`
  ].join('');

  bindGlobalHandlers(() => currentData);

  grid.querySelectorAll('.card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  const infoBtn = document.getElementById('wf-info-btn');
  const pop = document.getElementById('wf-popover');
  const editBtn = document.getElementById('wf-edit-btn');
  if (editBtn) editBtn.addEventListener('click', onEditClick);
  if (infoBtn && pop) {
    infoBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const next = !pop.hidden;
      pop.hidden = next;
      infoBtn.setAttribute('aria-expanded', String(!next));
    });
  }

  const winsBtn = document.getElementById('open-wins-btn');
  const dialog = document.getElementById('pd-wins-dialog');
  const modalSub = document.getElementById('pd-wins-modal-sub');
  const modalGrid = document.getElementById('pd-wins-modal-grid');
  if (winsBtn && dialog) {
    winsBtn.addEventListener('click', () => {
      onViewWinsClick();
      const g = (window.__pdGetData ? window.__pdGetData() : currentData).gamification || {};
      if (modalSub) modalSub.textContent = `${g.winsUnlocked ?? 0} of ${g.winsTotal ?? 100} achievements unlocked`;
      if (modalGrid) modalGrid.innerHTML = renderWinsGrid(g, true);
      dialog.showModal();
    });
  }

  const shell = document.getElementById('prep-dashboard');
  if (shell && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        playRevealAnimations(derived.currentDay);
        io.disconnect();
      }
    }, { threshold: 0.15 });
    io.observe(shell);
  } else {
    playRevealAnimations(derived.currentDay);
  }
}

document.addEventListener('DOMContentLoaded', () => render(data));
