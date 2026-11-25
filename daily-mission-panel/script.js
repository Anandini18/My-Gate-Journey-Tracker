// Single source of truth — all derived values are computed in JS below.
const data = {
  today: "2026-11-25",
  daily: {
    studiedMin: 21,
    goalMin: 120,
    lectureHrs: 0,
    lectures: 0,
    pyqDone: 0,
    pyqTotal: 0,
    nextSubject: "Aptitude"
  },
  // Goal-met days: Nov 2-7, 9-14, 16-19, 24; missed: 1, 8, 15, 20-23
  calendar: {
    goalMin: 120,
    log: {
      "2026-11-01": 0,
      "2026-11-02": 140,
      "2026-11-03": 150,
      "2026-11-04": 125,
      "2026-11-05": 190,
      "2026-11-06": 135,
      "2026-11-07": 210,
      "2026-11-08": 45,
      "2026-11-09": 130,
      "2026-11-10": 165,
      "2026-11-11": 120,
      "2026-11-12": 180,
      "2026-11-13": 145,
      "2026-11-14": 220,
      "2026-11-15": 0,
      "2026-11-16": 130,
      "2026-11-17": 155,
      "2026-11-18": 125,
      "2026-11-19": 175,
      "2026-11-20": 35,
      "2026-11-21": 0,
      "2026-11-22": 0,
      "2026-11-23": 60,
      "2026-11-24": 145,
      "2026-11-25": 21
    },
    exams: [
      { date: "2027-02-06", name: "GATE 2027 Mock 1" }
    ],
    years: [2026, 2027, 2028]
  },
  quotes: {
    daily: "M.Tech or PhD at a top IIT",
    always: "Speed without accuracy is an illusion that costs you two marks. Turn confusion into curiosity and master the proof from first principles. Greatness is built on the days you did the work anyway."
  }
};

/* ---------- Preserved Integration Hooks (Stubs) ---------- */
function onStartSessionClick(subject) {
  console.log("[DailyMission] Start session clicked:", subject);
}

function onShowFullYear() {
  console.log("[DailyMission] Toggle full year calendar");
}

function onEditQuote(type) {
  console.log("[DailyMission] Edit/shuffle quote:", type);
}

/* ---------- Inline SVG Icons ---------- */
const SVG = {
  target: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`,
  flame: `<svg class="dm-flame" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`,
  clock: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  play: `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
  book: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
  layers: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/></svg>`,
  info: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
  arrowRight: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
  chevLeft: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>`,
  chevRight: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>`,
  bookmark: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>`,
  star: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  copy: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  edit: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>`
};

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtMinutes(min) {
  const m = Math.max(0, Math.round(min));
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem ? `${h}h ${rem}m` : `${h}h`;
}

function isoDate(y, mZero, d) {
  return `${y}-${String(mZero + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/* ---------- Derived Computations ---------- */
let viewState = {
  year: 2026,
  month: 10, // 0-indexed (10 = Nov)
  fullYearOpen: false,
  slideDir: '',
  typedOnce: false
};

function computeDerived(d) {
  const todayIso = d.today || '2026-11-25';
  const todayDate = new Date(`${todayIso}T00:00:00`);
  const studied = Number(d.daily?.studiedMin ?? 0);
  const goal = Math.max(1, Number(d.daily?.goalMin ?? 120));
  const pct = Math.min(100, (studied / goal) * 100);
  const remainingMin = Math.max(0, goal - studied);
  const hrsDecimal = (studied / 60).toFixed(1);

  const log = d.calendar?.log || {};
  const calGoal = Math.max(1, Number(d.calendar?.goalMin ?? goal));

  // Streak ending today or yesterday
  const calcStreak = () => {
    let streak = 0;
    const cursor = new Date(todayDate);
    if ((log[todayIso] ?? 0) < calGoal) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (true) {
      const k = isoDate(cursor.getFullYear(), cursor.getMonth(), cursor.getDate());
      if ((log[k] ?? 0) >= calGoal) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  };

  // Next upcoming exam
  const exams = Array.isArray(d.calendar?.exams) ? d.calendar.exams : [];
  const nextExam = exams
    .map((e) => ({ ...e, dt: new Date(`${e.date}T00:00:00`) }))
    .filter((e) => !Number.isNaN(e.dt.getTime()) && e.dt >= todayDate)
    .sort((a, b) => a.dt - b.dt)[0] || null;

  const daysToExam = nextExam ? Math.ceil((nextExam.dt - todayDate) / 86400000) : null;

  return {
    todayIso,
    todayDate,
    todayShort: todayDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
    studied,
    goal,
    pct,
    remainingMin,
    hrsDecimal,
    streak: calcStreak(),
    calGoal,
    nextExam,
    daysToExam
  };
}

function getDayStatus(dateIso, mins, c, examSet) {
  if (examSet.has(dateIso)) return 'exam';
  if (dateIso === c.todayIso) return 'today';
  if (dateIso > c.todayIso) return 'future';
  if (mins >= c.calGoal) return 'metGoal';
  if (mins > 0) return 'partial';
  return 'missed';
}

/* ---------- Section Helpers ---------- */
function renderRing(c) {
  const r = 50;
  const circ = +(2 * Math.PI * r).toFixed(2);
  const off = +(circ * (1 - c.pct / 100)).toFixed(2);
  const stroke = c.pct >= 100 ? '#4ade80' : c.pct >= 50 ? '#5eead4' : '#fbbf24';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return `<div class="dm-ring-wrap">
    <svg class="dm-ring-svg" viewBox="0 0 120 120" role="img" aria-label="${c.studied} of ${c.goal} minutes studied (${c.pct.toFixed(1)}%)">
      <circle cx="60" cy="60" r="${r}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="9" />
      <circle class="dm-ring-prog" id="dm-ring-prog" cx="60" cy="60" r="${r}" fill="none" stroke="${stroke}" stroke-width="9" stroke-linecap="round"
        stroke-dasharray="${circ}" stroke-dashoffset="${reduced ? off : circ}" data-target-offset="${off}" />
    </svg>
    <div class="dm-ring-center tabular">
      <span class="dm-ring-val" data-count-to="${c.studied}" data-count-suffix="m">0m</span>
      <span class="dm-ring-sub">of ${fmtMinutes(c.goal)} goal</span>
    </div>
  </div>`;
}

function renderWalker(c) {
  const progress = c.studied === 0 ? 0 : Math.max(0.04, Math.min(1, c.pct / 100));
  const walkX = Math.round(28 + progress * 250);
  const bubbleTxt = c.studied === 0
    ? 'Your first step starts the streak.'
    : c.pct >= 100
    ? 'Goal met! Great job!'
    : 'Keep going!';
  const bubbleW = Math.max(72, bubbleTxt.length * 5.2);

  return `<div class="dm-walker-scene">
    <svg class="dm-walker-svg" viewBox="0 0 320 76" fill="none" role="img" aria-label="Study progress walker at ${c.pct.toFixed(0)}% of daily goal">
      <line x1="20" y1="62" x2="298" y2="62" stroke="rgba(255,255,255,0.18)" stroke-width="1.5" stroke-dasharray="5 6" />
      <path class="dm-twinkle" d="M84 18 L85.5 21.5 L89 23 L85.5 24.5 L84 28 L82.5 24.5 L79 23 L82.5 21.5 Z" stroke="#5eead4" stroke-width="1.2" />
      <path class="dm-twinkle" d="M214 14 L215 17 L218 18 L215 19 L214 22 L213 19 L210 18 L213 17 Z" stroke="#a78bfa" stroke-width="1.2" />

      <!-- Goal Flag -->
      <g transform="translate(286, 26)">
        <line x1="0" y1="36" x2="0" y2="0" stroke="#fbbf24" stroke-width="1.8" stroke-linecap="round" />
        <path d="M0 1 L16 6 L0 12 Z" fill="rgba(251,191,36,0.28)" stroke="#fbbf24" stroke-width="1.4" stroke-linejoin="round" />
      </g>

      <!-- Walker -->
      <g class="dm-walker-group" id="dm-walker-group" style="transform: translate(${walkX}px, 50px);" data-target-x="${walkX}">
        <g transform="translate(${-bubbleW / 2}, -46)">
          <rect class="dm-bubble-bg" width="${bubbleW}" height="18" rx="9" />
          <text class="dm-bubble-txt" x="${bubbleW / 2}" y="12" text-anchor="middle">${esc(bubbleTxt)}</text>
        </g>
        <circle cx="0" cy="-22" r="4" stroke="#5eead4" stroke-width="1.6" />
        <line x1="0" y1="-18" x2="0" y2="-6" stroke="#5eead4" stroke-width="1.6" stroke-linecap="round" />
        <path d="M0 -15 L-5 -10 M0 -15 L5 -11" stroke="#5eead4" stroke-width="1.5" stroke-linecap="round" />
        <line class="dm-leg-l" x1="0" y1="-6" x2="-4" y2="11" stroke="#5eead4" stroke-width="1.6" stroke-linecap="round" />
        <line class="dm-leg-r" x1="0" y1="-6" x2="4" y2="11" stroke="#5eead4" stroke-width="1.6" stroke-linecap="round" />
      </g>
    </svg>
  </div>`;
}

function renderSummary(d, c) {
  const daily = d.daily || {};
  const tiles = [
    { label: 'Studied', val: c.studied, suffix: 'm', icon: SVG.clock, pct: c.pct, highlight: true },
    { label: 'Lecture hrs', val: Number(daily.lectureHrs ?? 0), suffix: 'h', icon: SVG.play, pct: Math.min(100, (Number(daily.lectureHrs ?? 0) / 4) * 100) },
    { label: 'Lectures', val: Number(daily.lectures ?? 0), suffix: '', icon: SVG.book, pct: Math.min(100, (Number(daily.lectures ?? 0) / 4) * 100) },
    { label: 'PYQ / Rev', val: Number(daily.pyqDone ?? 0), suffix: `/${Number(daily.pyqTotal ?? 0)}`, icon: SVG.layers, pct: daily.pyqTotal ? (daily.pyqDone / daily.pyqTotal) * 100 : 0 }
  ];

  const tilesHtml = tiles.map((t) => {
    const isZero = t.val === 0;
    return `<div class="dm-tile ${t.highlight ? 'is-highlight' : ''} ${isZero ? 'is-zero' : ''}">
      <div class="dm-tile-top">
        <span class="dm-tile-lbl-wrap">${t.icon}<span class="dm-eyebrow">${t.label}</span></span>
        ${isZero ? '<span class="dm-tile-zero-hint">+ log</span>' : ''}
      </div>
      <div class="dm-tile-val tabular" data-count-to="${t.val}" data-count-suffix="${esc(t.suffix)}">${t.val}${esc(t.suffix)}</div>
      <div class="dm-tile-bar"><div class="dm-tile-fill" style="width:${t.pct}%"></div></div>
    </div>`;
  }).join('');

  const insightTxt = c.remainingMin > 0
    ? `${fmtMinutes(c.studied)} (${c.hrsDecimal} hrs) studied today · ${fmtMinutes(c.remainingMin)} to hit your goal`
    : `${fmtMinutes(c.studied)} (${c.hrsDecimal} hrs) studied today · Daily goal complete!`;

  return `<article class="dm-card">
    <header class="dm-summary-hdr">
      <div class="dm-hdr-left">
        <span class="dm-icon-chip">${SVG.target}</span>
        <h1 class="dm-title">Today's Summary</h1>
        <time class="dm-pill tabular" datetime="${esc(c.todayIso)}">${esc(c.todayShort)}</time>
      </div>
      <div class="dm-hdr-right">
        <span class="dm-pill dm-pill-mint tabular">${fmtMinutes(c.studied)} studied</span>
        <span class="dm-pill dm-pill-streak tabular">${SVG.flame} ${c.streak}-day streak</span>
      </div>
    </header>

    <div class="dm-hero-row">
      ${renderRing(c)}
      <div class="dm-tiles-grid">${tilesHtml}</div>
    </div>

    <div class="dm-insight-row">
      <span class="dm-insight-text tabular">${SVG.clock} ${esc(insightTxt)}</span>
      <button type="button" class="dm-icon-btn" id="dm-info-btn" aria-label="How to log progress" aria-expanded="false">${SVG.info}</button>
      <div class="dm-popover" id="dm-info-pop" hidden>
        Mark lectures or revisions in your subjects to log syllabus progress automatically.
      </div>
    </div>

    <div class="dm-cta-row">
      <button type="button" class="dm-cta-btn" id="dm-start-btn">
        ${SVG.play}
        <span>Start session: ${esc(daily.nextSubject || 'Study')}</span>
        <span class="dm-cta-arrow">${SVG.arrowRight}</span>
      </button>
    </div>

    ${renderWalker(c)}
  </article>`;
}

function renderLegend() {
  return `<div class="dm-legend-row" aria-label="Calendar legend">
    <span class="dm-legend-item"><span class="dm-swatch sw-met"></span>Goal met</span>
    <span class="dm-legend-item"><span class="dm-swatch sw-partial"></span>Partial</span>
    <span class="dm-legend-item"><span class="dm-swatch sw-missed"></span>Missed</span>
    <span class="dm-legend-item"><span class="dm-swatch sw-exam"></span>Exam</span>
    <span class="dm-legend-item"><span class="dm-swatch sw-future"></span>Upcoming</span>
  </div>`;
}

function renderMonthStats(onGoal, missed, bestStreak) {
  return `<div class="dm-month-stats tabular">
    <div class="dm-mstat"><strong data-count-to="${onGoal}" data-count-suffix="">${onGoal}</strong><span>days on goal</span></div>
    <div class="dm-mstat"><strong data-count-to="${missed}" data-count-suffix="">${missed}</strong><span>missed</span></div>
    <div class="dm-mstat"><strong data-count-to="${bestStreak}" data-count-suffix="d">${bestStreak}d</strong><span>best streak</span></div>
  </div>`;
}

function renderCalendar(d, c) {
  const years = d.calendar?.years || [2026, 2027, 2028];
  const activeIdx = Math.max(0, years.indexOf(viewState.year));
  const y = viewState.year;
  const m = viewState.month;
  const monthName = new Date(y, m, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const firstDow = (new Date(y, m, 1).getDay() + 6) % 7; // Mon=0..Sun=6
  const log = d.calendar?.log || {};
  const examSet = new Set((d.calendar?.exams || []).map((e) => e.date));

  let onGoal = 0;
  let missed = 0;
  let curRun = 0;
  let bestStreak = 0;

  const cells = [];
  for (let i = 0; i < firstDow; i++) {
    cells.push(`<span class="dm-day-cell is-empty" aria-hidden="true"></span>`);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dIso = isoDate(y, m, day);
    const mins = Number(log[dIso] ?? 0);
    const status = getDayStatus(dIso, mins, c, examSet);
    const isExam = examSet.has(dIso);

    if (dIso <= c.todayIso) {
      if (mins >= c.calGoal) {
        onGoal++;
        curRun++;
        bestStreak = Math.max(bestStreak, curRun);
      } else {
        curRun = 0;
        if (dIso < c.todayIso) missed++;
      }
    }

    let cls = '';
    if (status === 'metGoal') {
      const ratio = mins / c.calGoal;
      cls = ratio >= 1.6 ? 'is-met-4' : ratio >= 1.35 ? 'is-met-3' : ratio >= 1.15 ? 'is-met-2' : 'is-met-1';
    } else if (status === 'partial') cls = 'is-partial';
    else if (status === 'missed') cls = 'is-missed';
    else if (status === 'today') cls = 'is-today';
    else if (status === 'future') cls = 'is-future';

    const labelDate = new Date(`${dIso}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    const statusLabel = status === 'metGoal' ? 'Goal met' : status === 'partial' ? 'Partial' : status === 'missed' ? 'Missed' : status === 'today' ? 'Today' : isExam ? 'Exam day' : 'Upcoming';
    const tip = `${labelDate} · ${fmtMinutes(mins)} · ${statusLabel}`;

    cells.push(`<button type="button" role="gridcell" class="dm-day-cell ${cls}" data-day="${day}" data-tip="${esc(tip)}" aria-label="${esc(tip)}">
      ${day}
      ${status === 'missed' ? '<span class="dm-missed-dot" aria-hidden="true"></span>' : ''}
      ${status === 'today' ? '<span class="dm-today-dot" aria-hidden="true"></span>' : ''}
      ${isExam ? '<span class="dm-exam-tri" aria-hidden="true"></span>' : ''}
    </button>`);
  }

  const miniMonths = Array.from({ length: 12 }, (_, mi) => {
    const mShort = new Date(y, mi, 1).toLocaleDateString('en-US', { month: 'short' });
    const cnt = new Date(y, mi + 1, 0).getDate();
    const dots = Array.from({ length: cnt }, (__, di) => {
      const dIso = isoDate(y, mi, di + 1);
      const mins = Number(log[dIso] ?? 0);
      const st = getDayStatus(dIso, mins, c, examSet);
      const dCls = st === 'metGoal' ? 'is-met' : st === 'partial' ? 'is-partial' : st === 'missed' ? 'is-missed' : '';
      return `<span class="dm-mini-dot ${dCls}"></span>`;
    }).join('');
    return `<div class="dm-mini-month"><div class="dm-mini-month-name">${mShort}</div><div class="dm-mini-dots">${dots}</div></div>`;
  }).join('');

  const examChip = c.nextExam
    ? `<span class="dm-exam-chip tabular">Exam · ${c.nextExam.dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} · ${c.daysToExam} days to go</span>`
    : `<span class="dm-pill">No upcoming exams</span>`;

  return `<article class="dm-card">
    <header class="dm-cal-top">
      <div class="dm-year-seg" role="tablist" aria-label="Select year">
        <span class="dm-year-slider" style="transform: translateX(${activeIdx * 100}%);"></span>
        ${years.map((yr) => `<button type="button" role="tab" aria-selected="${yr === y}" class="dm-year-btn ${yr === y ? 'is-active' : ''}" data-year="${yr}">${yr}</button>`).join('')}
      </div>
      <div class="dm-month-nav">
        <button type="button" class="dm-icon-btn" id="dm-prev-month" aria-label="Previous month">${SVG.chevLeft}</button>
        <h2 class="dm-month-title" style="margin:0 8px;">${esc(monthName)}</h2>
        <button type="button" class="dm-icon-btn" id="dm-next-month" aria-label="Next month">${SVG.chevRight}</button>
      </div>
    </header>

    <div class="dm-cal-grid-wrap">
      <div class="dm-cal-weekdays" aria-hidden="true">
        <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span class="is-wknd">Sat</span><span class="is-wknd">Sun</span>
      </div>
      <div class="dm-cal-grid ${viewState.slideDir}" id="dm-cal-grid" role="grid" aria-label="${esc(monthName)} study calendar">
        ${cells.join('')}
      </div>
    </div>

    ${renderLegend()}
    ${renderMonthStats(onGoal, missed, bestStreak)}

    <div class="dm-cal-footer">
      ${examChip}
      <button type="button" class="dm-ghost-btn" id="dm-full-year-btn" aria-expanded="${viewState.fullYearOpen}">
        ${viewState.fullYearOpen ? 'Hide full year' : 'Show full year'}
      </button>
    </div>

    <div class="dm-full-year-panel ${viewState.fullYearOpen ? 'is-open' : ''}" id="dm-full-year-panel">
      <div class="dm-mini-months">${miniMonths}</div>
    </div>
  </article>`;
}

function renderQuotes(d) {
  const q = d.quotes || {};
  return `<section class="dm-reminders" aria-label="Daily reminders">
    <article class="dm-quote-card is-daily">
      <header class="dm-quote-hdr">
        <span class="dm-quote-label dm-eyebrow">${SVG.bookmark} Daily reminder</span>
        <div class="dm-quote-actions">
          <button type="button" class="dm-icon-btn" data-copy-quote="daily" aria-label="Copy daily reminder">${SVG.copy}</button>
          <button type="button" class="dm-icon-btn" data-edit-quote="daily" aria-label="Edit daily reminder">${SVG.edit}</button>
        </div>
      </header>
      <blockquote class="dm-quote-body" id="dm-daily-quote" data-full-quote="${esc(q.daily || '')}">${esc(q.daily || '')}</blockquote>
    </article>

    <article class="dm-quote-card is-always">
      <header class="dm-quote-hdr">
        <span class="dm-quote-label dm-eyebrow">${SVG.star} Always remember</span>
        <div class="dm-quote-actions">
          <button type="button" class="dm-icon-btn" data-copy-quote="always" aria-label="Copy quote">${SVG.copy}</button>
          <button type="button" class="dm-icon-btn" data-edit-quote="always" aria-label="Edit quote">${SVG.edit}</button>
        </div>
      </header>
      <blockquote class="dm-quote-body">
        <span class="dm-quote-deco" aria-hidden="true">“</span>
        ${esc(q.always || '')}
      </blockquote>
    </article>
  </section>`;
}

/* ---------- Animations & Interactions ---------- */
function runEntryAnimations() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ring = document.getElementById('dm-ring-prog');
  const counters = document.querySelectorAll('[data-count-to]');

  if (reduced) {
    if (ring) ring.style.strokeDashoffset = ring.getAttribute('data-target-offset');
    counters.forEach((el) => {
      el.textContent = `${el.getAttribute('data-count-to')}${el.getAttribute('data-count-suffix') || ''}`;
    });
    return;
  }

  requestAnimationFrame(() => {
    if (ring) ring.style.strokeDashoffset = ring.getAttribute('data-target-offset');
  });

  const start = performance.now();
  const tick = (now) => {
    const t = Math.min(1, (now - start) / 800);
    const eased = 1 - Math.pow(1 - t, 3);
    counters.forEach((el) => {
      const target = Number(el.getAttribute('data-count-to') || 0);
      const suffix = el.getAttribute('data-count-suffix') || '';
      el.textContent = `${Math.round(target * eased)}${suffix}`;
    });
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  if (!viewState.typedOnce) {
    viewState.typedOnce = true;
    const qEl = document.getElementById('dm-daily-quote');
    const full = qEl ? qEl.getAttribute('data-full-quote') || '' : '';
    if (qEl && full) {
      let i = 0;
      qEl.textContent = '';
      const step = () => {
        i += 2;
        qEl.textContent = full.slice(0, i);
        if (i < full.length) setTimeout(step, 26);
      };
      step();
    }
  }
}

let activeData = data;
let globalBound = false;

function bindGlobals() {
  if (globalBound) return;
  globalBound = true;
  const root = document.getElementById('dm-root');
  const tip = document.getElementById('dm-tooltip');

  const showTip = (el) => {
    if (!el || !tip) return;
    tip.textContent = el.getAttribute('data-tip');
    const r = el.getBoundingClientRect();
    tip.style.left = `${r.left + r.width / 2}px`;
    tip.style.top = `${r.top - 8}px`;
    tip.setAttribute('aria-hidden', 'false');
    tip.classList.add('is-open');
  };
  const hideTip = () => {
    if (!tip) return;
    tip.setAttribute('aria-hidden', 'true');
    tip.classList.remove('is-open');
  };

  if (root) {
    root.addEventListener('mouseover', (e) => { const t = e.target.closest('[data-tip]'); if (t) showTip(t); });
    root.addEventListener('mouseout', (e) => { if (e.target.closest('[data-tip]')) hideTip(); });
    root.addEventListener('focusin', (e) => { const t = e.target.closest('[data-tip]'); if (t) showTip(t); });
    root.addEventListener('focusout', (e) => { if (e.target.closest('[data-tip]')) hideTip(); });
  }

  document.addEventListener('click', (e) => {
    const pop = document.getElementById('dm-info-pop');
    const btn = document.getElementById('dm-info-btn');
    if (pop && !pop.hidden && !pop.contains(e.target) && e.target !== btn) {
      pop.hidden = true;
      if (btn) btn.setAttribute('aria-expanded', 'false');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const pop = document.getElementById('dm-info-pop');
      const btn = document.getElementById('dm-info-btn');
      if (pop && !pop.hidden) { pop.hidden = true; if (btn) btn.setAttribute('aria-expanded', 'false'); }
      hideTip();
    }
  });
}

function shiftMonth(delta) {
  viewState.slideDir = delta > 0 ? 'slide-next' : 'slide-prev';
  viewState.month += delta;
  if (viewState.month < 0) { viewState.month = 11; viewState.year--; }
  if (viewState.month > 11) { viewState.month = 0; viewState.year++; }
  render(activeData);
}

/* ---------- Public render(data) ---------- */
function render(inputData = data) {
  activeData = inputData || {};
  const root = document.getElementById('dm-root');
  if (!root) return;

  const derived = computeDerived(activeData);
  root.innerHTML = [
    renderSummary(activeData, derived),
    renderCalendar(activeData, derived),
    renderQuotes(activeData)
  ].join('');

  bindGlobals();

  // Spotlight cursor tracking
  root.querySelectorAll('.dm-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  // Summary actions
  const infoBtn = document.getElementById('dm-info-btn');
  const infoPop = document.getElementById('dm-info-pop');
  if (infoBtn && infoPop) {
    infoBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const next = !infoPop.hidden;
      infoPop.hidden = next;
      infoBtn.setAttribute('aria-expanded', String(!next));
    });
  }
  const startBtn = document.getElementById('dm-start-btn');
  if (startBtn) startBtn.addEventListener('click', () => onStartSessionClick(activeData.daily?.nextSubject));

  // Calendar actions + keyboard grid navigation
  root.querySelectorAll('.dm-year-btn').forEach((b) => {
    b.addEventListener('click', () => {
      viewState.year = Number(b.getAttribute('data-year'));
      viewState.slideDir = '';
      render(activeData);
    });
  });
  const prevBtn = document.getElementById('dm-prev-month');
  const nextBtn = document.getElementById('dm-next-month');
  if (prevBtn) prevBtn.addEventListener('click', () => shiftMonth(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => shiftMonth(1));

  const fyBtn = document.getElementById('dm-full-year-btn');
  if (fyBtn) {
    fyBtn.addEventListener('click', () => {
      viewState.fullYearOpen = !viewState.fullYearOpen;
      onShowFullYear();
      const panel = document.getElementById('dm-full-year-panel');
      if (panel) panel.classList.toggle('is-open', viewState.fullYearOpen);
      fyBtn.setAttribute('aria-expanded', String(viewState.fullYearOpen));
      fyBtn.textContent = viewState.fullYearOpen ? 'Hide full year' : 'Show full year';
    });
  }

  const calGrid = document.getElementById('dm-cal-grid');
  if (calGrid) {
    calGrid.addEventListener('keydown', (e) => {
      const cells = Array.from(calGrid.querySelectorAll('.dm-day-cell:not(.is-empty)'));
      const idx = cells.indexOf(document.activeElement);
      if (idx === -1) return;
      let nextIdx = -1;
      if (e.key === 'ArrowRight') nextIdx = idx + 1;
      else if (e.key === 'ArrowLeft') nextIdx = idx - 1;
      else if (e.key === 'ArrowDown') nextIdx = idx + 7;
      else if (e.key === 'ArrowUp') nextIdx = idx - 7;
      if (nextIdx >= 0 && nextIdx < cells.length) {
        e.preventDefault();
        cells[nextIdx].focus();
      } else if (e.key === 'ArrowLeft' && idx === 0) {
        e.preventDefault();
        shiftMonth(-1);
      } else if (e.key === 'ArrowRight' && idx === cells.length - 1) {
        e.preventDefault();
        shiftMonth(1);
      }
    });
  }

  // Quote actions
  root.querySelectorAll('[data-copy-quote]').forEach((b) => {
    b.addEventListener('click', async () => {
      const type = b.getAttribute('data-copy-quote');
      const txt = activeData.quotes?.[type] || '';
      try { await navigator.clipboard.writeText(txt); } catch (_) {}
      const toast = document.getElementById('dm-toast');
      if (toast) {
        toast.hidden = false;
        setTimeout(() => { toast.hidden = true; }, 1600);
      }
    });
  });
  root.querySelectorAll('[data-edit-quote]').forEach((b) => {
    b.addEventListener('click', () => onEditQuote(b.getAttribute('data-edit-quote')));
  });

  // IntersectionObserver for animations
  const shell = document.getElementById('daily-mission-panel');
  if (shell && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((en) => en.isIntersecting)) {
        runEntryAnimations();
        io.disconnect();
      }
    }, { threshold: 0.15 });
    io.observe(shell);
  } else {
    runEntryAnimations();
  }
}

document.addEventListener('DOMContentLoaded', () => render(data));
