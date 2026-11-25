// Single source of truth — all derived values are computed in JS below.
const clockMode = "rollover"; // "rollover" (until 6 AM) | "exam" (to GATE exam)

const data = {
  nowISO: new Date().toISOString(),
  user: { name: "Nandini", level: { n: 1, title: "Novice Aspirant", xp: 0, xpToNext: 100 } },
  goal: {
    exam: "GATE CSE 2028",
    destination: "IIT Bombay",
    startISO: "2026-08-31",
    examISO: "2028-02-02T09:30:00+05:30",
    totalDays: 519,
    currentDay: 86,
    syllabusDeadlineISO: "2027-09-30",
    dayRolloverHour: 6
  },
  phases: [
    { name: "Foundation",      startISO: "2026-11-26" },
    { name: "Core coverage",   startISO: "2027-02-01" },
    { name: "Revision cycles", startISO: "2027-06-01" },
    { name: "PYQs & mocks",    startISO: "2027-09-01" },
    { name: "Final sprint",    startISO: "2027-12-01" }
  ],
  syllabus: { watched: 81, total: 641, chaptersToGo: 54 },
  nextLecture: { number: 33, title: "Time and Work, part 2", subject: "Aptitude" },
  focusLine: "Close the loops on today's chapters.",
  quotes: [
    {
      text: "Arise, awake, and stop not until the goal is reached. Take up one idea. Make that one idea your life—think of it, dream of it, live on that idea. Let the brain, muscles, nerves, every part of your body be full of that idea, and this is the way to success.",
      highlight: "Make that one idea your life",
      author: ""
    }
  ]
};

/* ---------- Preserved Integration Stubs ---------- */
function onEditProfileClick() { console.log("[MissionHero] Edit profile clicked"); }
function onResumeClick() { console.log("[MissionHero] Resume clicked"); }
function onExportExcel() { console.log("[MissionHero] Export Excel clicked"); }
function onDownloadSyllabus() { console.log("[MissionHero] Download syllabus clicked"); }
function onQuoteChange(i) { console.log("[MissionHero] Quote changed to index:", i); }

/* ---------- Inline SVG Icons ---------- */
const SVG = {
  sunrise: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v8"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m8 6 4-4 4 4"/><path d="M16 18a4 4 0 0 0-8 0"/></svg>`,
  sun: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`,
  sunset: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 10V2"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m16 6-4 4-4-4"/><path d="M16 18a4 4 0 0 0-8 0"/></svg>`,
  moon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
  pencil: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>`,
  pin: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
  building: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/></svg>`,
  play: `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
  arrowRight: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
  chevDown: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>`,
  alert: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  check: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
  book: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
  layers: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/></svg>`,
  copy: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  chevLeft: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>`,
  chevRight: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>`
};

const DAY_MS = 864e5;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function esc(str) {
  return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/* ---------- Shared Derived Computations ---------- */
function daysToGate(d) {
  const now = new Date(d.nowISO || Date.now());
  const exam = new Date(d.goal.examISO);
  return Math.max(0, Math.ceil((exam - now) / DAY_MS));
}

function computeHeroState(d) {
  const now = new Date(d.nowISO || Date.now());
  const start = new Date(`${d.goal.startISO}T00:00:00`);
  const exam = new Date(d.goal.examISO);
  const deadline = new Date(`${d.goal.syllabusDeadlineISO}T00:00:00`);

  const currentDay = Number(d.goal.currentDay ?? 86);
  const totalDays = Math.max(1, Number(d.goal.totalDays ?? 519));
  const elapsedPct = ((currentDay / totalDays) * 100).toFixed(1);
  const daysLeft = daysToGate(d);

  const watched = Number(d.syllabus?.watched ?? 0);
  const total = Math.max(1, Number(d.syllabus?.total ?? 641));
  const syllabusPct = ((watched / total) * 100).toFixed(1);
  const expectedWatched = Math.round(total * clamp((now - start) / Math.max(1, deadline - start)));
  const gap = expectedWatched - watched;

  const nextPhase = (d.phases || []).find((ph) => new Date(`${ph.startISO}T00:00:00`) > now) || null;
  const daysToNextPhase = nextPhase ? Math.max(0, Math.ceil((new Date(`${nextPhase.startISO}T00:00:00`) - now) / DAY_MS)) : 0;

  return {
    now, start, exam, deadline,
    currentDay, totalDays, elapsedPct, daysLeft,
    watched, total, syllabusPct, expectedWatched, gap,
    nextPhase, daysToNextPhase
  };
}

/* ---------- Section Renderers ---------- */
function renderGreeting(d, c) {
  const hr = c.now.getHours();
  let greet = 'Good night', ico = SVG.moon;
  if (hr >= 5 && hr < 11) { greet = 'Good morning'; ico = SVG.sunrise; }
  else if (hr >= 11 && hr < 16) { greet = 'Good afternoon'; ico = SVG.sun; }
  else if (hr >= 16 && hr < 19) { greet = 'Good evening'; ico = SVG.sunset; }

  const lvl = d.user?.level || { n: 1, title: 'Novice Aspirant', xp: 0, xpToNext: 100 };
  const xpPct = Math.min(100, Math.round((lvl.xp / Math.max(1, lvl.xpToNext)) * 100));
  const circ = 50.27;
  const off = (circ * (1 - xpPct / 100)).toFixed(2);

  return `<div class="mh-greet-block">
    <div class="mh-greet-row">
      <span class="mh-greet-ico">${ico}</span>
      <h2 class="mh-greet-text">${greet}, <span class="mh-name-grad">${esc(d.user?.name || 'Aspirant')}</span></h2>
      <span class="mh-lvl-chip" tabindex="0" data-tip="${lvl.xp} / ${lvl.xpToNext} XP">
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="10" cy="10" r="8" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="2.2" />
          <circle cx="10" cy="10" r="8" fill="none" stroke="#a78bfa" stroke-width="2.2" stroke-linecap="round"
            stroke-dasharray="${circ}" stroke-dashoffset="${off}" transform="rotate(-90 10 10)" />
        </svg>
        <span>${esc(lvl.title)}</span>
      </span>
      <button type="button" class="mh-edit-btn" id="mh-edit-profile" aria-label="Edit profile">${SVG.pencil}</button>
    </div>
    <p class="mh-focus-line">${esc(d.focusLine || '')}</p>
  </div>`;
}

function renderRoad(d, c) {
  const xOf = (n) => clamp(n / c.total);
  const xYou = xOf(c.watched);
  const xTarget = xOf(c.expectedWatched);
  const isBehind = c.gap > 0;
  const filledBlocks = Math.round(xYou * 64);

  const blocks = Array.from({ length: 64 }, (_, i) =>
    `<span class="mh-road-block ${i < filledBlocks ? 'is-done' : ''}"></span>`
  ).join('');

  const youLabel = c.watched === 0 ? 'Your first lecture starts the road.' : `${c.watched} lectures`;
  const gapHtml = isBehind
    ? `<div class="mh-road-gap" style="--a:${xYou}; --b:${xTarget};"></div>`
    : '';

  return `<div class="mh-road-wrap" role="img" aria-label="Syllabus ${c.syllabusPct}% complete, ${Math.abs(c.gap)} lectures ${isBehind ? 'behind' : 'ahead of'} target pace">
    <div class="mh-road-markers">
      <span class="mh-road-tag is-you tabular" style="--x:${xYou};">${youLabel}</span>
      <span class="mh-road-tag is-target ${isBehind ? '' : 'is-ahead'} tabular" style="--x:${xTarget};">Target ≈ ${c.expectedWatched}</span>
    </div>
    <div class="mh-road-track">
      ${blocks}
      ${gapHtml}
      <span class="mh-road-dot is-you" style="--x:${xYou};"></span>
      <span class="mh-road-dot is-target ${isBehind ? '' : 'is-ahead'}" style="--x:${xTarget};"></span>
    </div>
    <div class="mh-road-ticks tabular">
      <span class="mh-road-tick" style="--x:0.25;">⚑ 25%</span>
      <span class="mh-road-tick" style="--x:0.50;">⚑ 50%</span>
      <span class="mh-road-tick" style="--x:0.75;">⚑ 75%</span>
      <span class="mh-road-dest">${SVG.building} ${esc(d.goal?.destination || 'IIT Bombay')}</span>
    </div>
  </div>`;
}

function renderStats(d, c) {
  const isBehind = c.gap > 0;
  return `<div class="mh-stats-row tabular">
    <div class="mh-stat-tile">
      <div class="mh-stat-top">${SVG.book}<span class="mh-eyebrow">Watched</span></div>
      <div class="mh-stat-val"><span data-count-to="${c.watched}">${c.watched}</span> / ${c.total}</div>
      <div class="mh-stat-sub">${c.syllabusPct}% complete</div>
    </div>
    <div class="mh-stat-tile">
      <div class="mh-stat-top">${SVG.layers}<span class="mh-eyebrow">Chapters to go</span></div>
      <div class="mh-stat-val" data-count-to="${d.syllabus?.chaptersToGo ?? 0}">${d.syllabus?.chaptersToGo ?? 0}</div>
      <div class="mh-stat-sub">Remaining in syllabus</div>
    </div>
    <div class="mh-stat-tile ${isBehind ? 'is-behind' : 'is-ahead'}">
      <div class="mh-stat-top">${isBehind ? SVG.alert : SVG.check}<span class="mh-eyebrow">Pace</span></div>
      <div class="mh-stat-val">${Math.abs(c.gap)} ${isBehind ? 'behind' : 'ahead'}</div>
      <div class="mh-stat-sub">${isBehind ? 'behind linear target' : 'ahead of linear target'}</div>
    </div>
  </div>`;
}

function renderRing(d, c) {
  const cx = 110, cy = 110, r = 90;
  const startMs = c.start.getTime(), examMs = c.exam.getTime(), nowMs = c.now.getTime();
  const angleAt = (dt) => 2 * Math.PI * clamp((dt.getTime() - startMs) / Math.max(1, examMs - startMs)) - Math.PI / 2;
  const pt = (ang, rad = r) => [cx + rad * Math.cos(ang), cy + rad * Math.sin(ang)];

  const gapRad = (4 * Math.PI) / 180;
  const phases = d.phases || [];
  const arcsHtml = phases.map((ph, i) => {
    const aStartDt = new Date(`${ph.startISO}T00:00:00`);
    const aEndDt = i < phases.length - 1 ? new Date(`${phases[i + 1].startISO}T00:00:00`) : c.exam;
    const a1 = angleAt(aStartDt) + gapRad / 2;
    const a2 = angleAt(aEndDt) - gapRad / 2;
    if (a2 <= a1) return '';
    const [x1, y1] = pt(a1), [x2, y2] = pt(a2);
    const largeArc = (a2 - a1) > Math.PI ? 1 : 0;
    const isDone = nowMs >= aEndDt.getTime();
    const isActive = nowMs >= aStartDt.getTime() && nowMs < aEndDt.getTime();
    const stroke = isDone ? '#5eead4' : isActive ? '#99f6e4' : 'rgba(255,255,255,0.16)';
    const startsIn = Math.max(0, Math.ceil((aStartDt - c.now) / DAY_MS));
    const tip = isDone ? `${ph.name} · completed` : isActive ? `${ph.name} · active` : `${ph.name} · starts in ${startsIn} days`;
    return `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}"
      fill="none" stroke="${stroke}" stroke-width="7" stroke-linecap="round" tabindex="0" data-tip="${esc(tip)}" />`;
  }).join('');

  const ticksHtml = Array.from({ length: 24 }, (_, i) => {
    const ang = (i * 15 * Math.PI) / 180 - Math.PI / 2;
    const isMajor = i % 2 === 0;
    const [x1, y1] = pt(ang, r - (isMajor ? 14 : 11));
    const [x2, y2] = pt(ang, r - 8);
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="rgba(255,255,255,${isMajor ? 0.25 : 0.12})" stroke-width="1" />`;
  }).join('');

  const headAng = angleAt(c.now);
  const [hx, hy] = pt(headAng);

  return `<div class="mh-ring-wrap">
    <svg class="mh-ring-svg" viewBox="0 0 220 220" role="img" aria-label="${c.daysLeft} days to GATE, ${c.elapsedPct}% of journey done">
      ${ticksHtml}
      ${arcsHtml}
      <circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="5" fill="#5eead4" />
    </svg>
    <div class="mh-ring-center tabular">
      <span class="mh-ring-days" data-count-to="${c.daysLeft}">${c.daysLeft}</span>
      <span class="mh-ring-lbl">days to GATE</span>
      <span class="mh-ring-pct">${c.elapsedPct}% of the journey done</span>
    </div>
  </div>`;
}

function getCountdownParts(d) {
  const now = new Date();
  let diffMs = 0;
  if (clockMode === 'exam') {
    diffMs = Math.max(0, new Date(d.goal.examISO) - now);
  } else {
    const rollover = new Date(now);
    rollover.setHours(d.goal.dayRolloverHour ?? 6, 0, 0, 0);
    if (now >= rollover) rollover.setDate(rollover.getDate() + 1);
    diffMs = Math.max(0, rollover - now);
  }
  const totalSec = Math.floor(diffMs / 1000);
  const h = String(Math.floor(totalSec / 3600) % 24).padStart(2, '0');
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return { h, m, s };
}

function renderFlipClock(d) {
  const { h, m, s } = getCountdownParts(d);
  const label = clockMode === 'exam' ? 'Exam countdown' : 'Today ends in';
  return `<div class="mh-flip-wrap">
    <div class="mh-eyebrow">${label}</div>
    <div class="mh-flip-row tabular" id="mh-flip-row" aria-label="${label}: ${h} hours ${m} minutes ${s} seconds">
      <div class="mh-flip-card" data-unit="h"><span class="mh-flip-num">${h}</span><span class="mh-flip-unit">HRS</span></div>
      <span class="mh-flip-sep">:</span>
      <div class="mh-flip-card" data-unit="m"><span class="mh-flip-num">${m}</span><span class="mh-flip-unit">MIN</span></div>
      <span class="mh-flip-sep">:</span>
      <div class="mh-flip-card" data-unit="s"><span class="mh-flip-num">${s}</span><span class="mh-flip-unit">SEC</span></div>
    </div>
  </div>`;
}

let quoteIdx = 0;
function renderQuote(d) {
  const list = Array.isArray(d.quotes) && d.quotes.length ? d.quotes : [{ text: '', highlight: '', author: '' }];
  const q = list[quoteIdx % list.length];
  let htmlText = esc(q.text);
  if (q.highlight) {
    const hlEsc = esc(q.highlight);
    htmlText = htmlText.replace(hlEsc, `<mark>${hlEsc}</mark>`);
  }

  return `<footer class="mh-quote-strip" id="mh-quote-strip">
    <div class="mh-quote-left">
      <svg class="mh-quote-glyph" width="40" height="40" viewBox="0 0 24 24" aria-hidden="true">
        <defs><linearGradient id="mh-qg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#5eead4"/><stop offset="100%" stop-color="#a78bfa"/></linearGradient></defs>
        <path fill="url(#mh-qg)" opacity="0.85" d="M3 21c3 0 7-1 7-8V5c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v6c0 1.1.9 2 2 2h4c0 3-2 5-5 5zm12 0c3 0 7-1 7-8V5c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v6c0 1.1.9 2 2 2h4c0 3-2 5-5 5z"/>
      </svg>
      <div>
        <blockquote class="mh-quote-body">“${htmlText}”</blockquote>
        ${q.author ? `<p class="mh-quote-author">— ${esc(q.author)}</p>` : ''}
      </div>
    </div>
    <div class="mh-quote-actions">
      ${list.length > 1 ? `<button type="button" class="mh-edit-btn" id="mh-q-prev" aria-label="Previous quote">${SVG.chevLeft}</button>` : ''}
      ${list.length > 1 ? `<button type="button" class="mh-edit-btn" id="mh-q-next" aria-label="Next quote">${SVG.chevRight}</button>` : ''}
      <button type="button" class="mh-edit-btn" id="mh-q-copy" aria-label="Copy quote">${SVG.copy}</button>
    </div>
    ${list.length > 1 ? `<div class="mh-quote-hairline" id="mh-quote-hairline"></div>` : ''}
  </footer>`;
}

/* ---------- Main render(data) & Live Ticker ---------- */
let currentData = data;
let clockInterval = null;
let globalsBound = false;

function bindGlobals() {
  if (globalsBound) return;
  globalsBound = true;
  const hero = document.getElementById('mission-hero');
  const tip = document.getElementById('mh-tooltip');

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

  if (hero) {
    hero.addEventListener('mouseover', (e) => { const t = e.target.closest('[data-tip]'); if (t) showTip(t); });
    hero.addEventListener('mouseout', (e) => { if (e.target.closest('[data-tip]')) hideTip(); });
    hero.addEventListener('focusin', (e) => { const t = e.target.closest('[data-tip]'); if (t) showTip(t); });
    hero.addEventListener('focusout', (e) => { if (e.target.closest('[data-tip]')) hideTip(); });
  }

  document.addEventListener('click', (e) => {
    const pop = document.getElementById('mh-export-pop');
    const btn = document.getElementById('mh-export-btn');
    if (pop && !pop.hidden && !pop.contains(e.target) && e.target !== btn) {
      pop.hidden = true;
      if (btn) btn.setAttribute('aria-expanded', 'false');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const pop = document.getElementById('mh-export-pop');
      const btn = document.getElementById('mh-export-btn');
      if (pop && !pop.hidden) { pop.hidden = true; if (btn) btn.setAttribute('aria-expanded', 'false'); }
      hideTip();
    }
  });
}

function render(inputData = data) {
  currentData = inputData || {};
  const hero = document.getElementById('mission-hero');
  if (!hero) return;

  const c = computeHeroState(currentData);
  const lec = currentData.nextLecture || {};
  const dateStr = c.now.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const timeStr = c.now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });

  hero.innerHTML = `
    <div class="mh-photo" id="mh-photo" aria-hidden="true"></div>
    <div class="mh-scrim" aria-hidden="true"></div>
    <div class="mh-grain" aria-hidden="true"></div>

    <div class="mh-top-grid">
      <div class="mh-left">
        <span class="mh-pill tabular"><span class="mh-live-dot"></span><span>${esc(currentData.goal?.exam)} · Day ${c.currentDay} / ${c.totalDays}</span></span>
        ${renderGreeting(currentData, c)}
        <div>
          <div class="mh-dest-label">Your road to</div>
          <div class="mh-dest-row">
            <h1 class="mh-dest-title">${esc(currentData.goal?.destination || 'IIT Bombay')}</h1>
            <span class="mh-pin-ico">${SVG.pin}</span>
          </div>
        </div>
        ${renderRoad(currentData, c)}
        ${renderStats(currentData, c)}
        <div class="mh-actions">
          <button type="button" class="mh-cta-primary" id="mh-resume-btn">
            ${SVG.play}
            <span class="mh-cta-txt">Resume · Lecture ${lec.number} · ${esc(lec.title)}</span>
            <span class="mh-cta-arrow">${SVG.arrowRight}</span>
          </button>
          <div class="mh-export-wrap">
            <button type="button" class="mh-export-btn" id="mh-export-btn" aria-haspopup="menu" aria-expanded="false">
              <span>Export</span>${SVG.chevDown}
            </button>
            <div class="mh-popover" id="mh-export-pop" role="menu" hidden>
              <button type="button" class="mh-pop-item" role="menuitem" id="mh-exp-xlsx">Excel (.xlsx)</button>
              <button type="button" class="mh-pop-item" role="menuitem" id="mh-exp-txt">Syllabus (.txt)</button>
            </div>
          </div>
        </div>
      </div>

      <div class="mh-right">
        <aside class="mh-clock-card" aria-label="Mission Clock">
          <div class="mh-eyebrow">Mission clock</div>
          ${renderRing(currentData, c)}
          ${renderFlipClock(currentData)}
          <div class="mh-next-milestone tabular">
            ${c.nextPhase ? `Next: ${esc(c.nextPhase.name)} starts in ${c.daysToNextPhase} days` : 'Final sprint active'}
          </div>
          <div class="mh-date-pill tabular">
            <span class="mh-today-chip">TODAY</span>
            <span>${dateStr} · ${timeStr} IST</span>
          </div>
        </aside>
      </div>
    </div>

    ${renderQuote(currentData)}
  `;

  bindGlobals();

  // Mouse parallax on photo & spotlight on tiles
  const photo = document.getElementById('mh-photo');
  if (photo && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    hero.addEventListener('mousemove', (e) => {
      const r = hero.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 6;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 6;
      photo.style.setProperty('--px', `${nx.toFixed(1)}px`);
      photo.style.setProperty('--py', `${ny.toFixed(1)}px`);
    });
  }
  hero.querySelectorAll('.mh-stat-tile').forEach((tile) => {
    tile.addEventListener('mousemove', (e) => {
      const r = tile.getBoundingClientRect();
      tile.style.setProperty('--mx', `${e.clientX - r.left}px`);
      tile.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  // Buttons & Export Popover
  const editBtn = document.getElementById('mh-edit-profile');
  const resumeBtn = document.getElementById('mh-resume-btn');
  const expBtn = document.getElementById('mh-export-btn');
  const expPop = document.getElementById('mh-export-pop');
  const expXlsx = document.getElementById('mh-exp-xlsx');
  const expTxt = document.getElementById('mh-exp-txt');

  if (editBtn) editBtn.addEventListener('click', onEditProfileClick);
  if (resumeBtn) resumeBtn.addEventListener('click', onResumeClick);
  if (expXlsx) expXlsx.addEventListener('click', () => { expPop.hidden = true; onExportExcel(); });
  if (expTxt) expTxt.addEventListener('click', () => { expPop.hidden = true; onDownloadSyllabus(); });
  if (expBtn && expPop) {
    expBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const next = !expPop.hidden;
      expPop.hidden = next;
      expBtn.setAttribute('aria-expanded', String(!next));
      if (!next && expXlsx) expXlsx.focus();
    });
  }

  // Quote actions
  const copyBtn = document.getElementById('mh-q-copy');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const q = currentData.quotes?.[quoteIdx] || {};
      try { await navigator.clipboard.writeText(q.text || ''); } catch (_) {}
      const toast = document.getElementById('mh-toast');
      if (toast) { toast.hidden = false; setTimeout(() => { toast.hidden = true; }, 1600); }
    });
  }
  const prevQ = document.getElementById('mh-q-prev');
  const nextQ = document.getElementById('mh-q-next');
  if (prevQ) prevQ.addEventListener('click', () => { quoteIdx = (quoteIdx - 1 + currentData.quotes.length) % currentData.quotes.length; onQuoteChange(quoteIdx); render(currentData); });
  if (nextQ) nextQ.addEventListener('click', () => { quoteIdx = (quoteIdx + 1) % currentData.quotes.length; onQuoteChange(quoteIdx); render(currentData); });

  // Live 1s flip clock
  if (clockInterval) clearInterval(clockInterval);
  clockInterval = setInterval(() => {
    const parts = getCountdownParts(currentData);
    ['h', 'm', 's'].forEach((u) => {
      const card = document.querySelector(`.mh-flip-card[data-unit="${u}"]`);
      const num = card?.querySelector('.mh-flip-num');
      if (num && num.textContent !== parts[u]) {
        num.textContent = parts[u];
        card.classList.remove('is-flipping');
        void card.offsetWidth;
        card.classList.add('is-flipping');
      }
    });
  }, 1000);
}

document.addEventListener('DOMContentLoaded', () => render(data));
