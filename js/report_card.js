/**
 * report_card.js - Retrospective Report Card v2 ("Sprint Desk Diary" & "Expedition Summit")
 * Zero frameworks, zero hard-coded color literals (all colors from CSS variables + color-mix).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(root);
  } else {
    root.AppReportCard = factory(root);
  }
}(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const LS_CHART_MODE = 'rc2:chartMode';

  let activeSession = null;
  let prevMetrics = null;
  let openerElRef = null;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }

  function prefersReducedMotion() {
    return typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function seededTilt(id) {
    let h = 2166136261;
    const s = String(id || 'badge');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const norm = ((h >>> 0) % 801) / 100 - 4; // -4.00 .. +4.00 deg
    return norm.toFixed(2);
  }

  // =========================================================================
  // Pure Derived Data Helpers (zero DOM side effects)
  // =========================================================================
  function getGrade(r, gSecs) {
    const totalSecs = r.stats.totalSecs || 0;
    const elapsed = Math.max(1, r.elapsedDays || r.stats.totalDaysCount || 1);
    const activeRatio = Math.min(1, (r.stats.activeDays || 0) / elapsed);
    const goalRatio = Math.min(1, (r.goalHitDays || 0) / elapsed);
    const hoursRatio = Math.min(1, totalSecs / Math.max(1, gSecs * elapsed));
    const lecRatio = Math.min(1, (r.lecturesWatched || 0) / Math.max(1, r.paceTarget || 1));

    const score = totalSecs === 0 && r.lecturesWatched === 0
      ? 0
      : Math.round(hoursRatio * 36 + activeRatio * 26 + goalRatio * 20 + lecRatio * 18);

    const hoursVal = (totalSecs / 3600).toFixed(1).replace(/\.0$/, '');
    const mockTests = Math.floor(totalSecs / 10800);
    const sprints = Math.floor(totalSecs / 1500);
    const funLine = totalSecs > 0
      ? (mockTests >= 1
        ? `${hoursVal}h locked in — equal to ${mockTests} full GATE mock ${mockTests === 1 ? 'marathon' : 'marathons'} (${sprints} sprints)!`
        : `${sprints} deep-focus 25m sprints logged this ${r.kind}. Keep stacking bricks!`)
      : `A fresh ${r.kind} canvas awaits — start one focus session to earn your rank seal.`;

    if (score >= 88) return { grade: 'S+', letter: 'S+', rank: 'Grandmaster', tier: 'legend', score, funLine, mockTests, sprints };
    if (score >= 74) return { grade: 'A+', letter: 'A+', rank: 'Honor Roll', tier: 'legend', score, funLine, mockTests, sprints };
    if (score >= 58) return { grade: 'A', letter: 'A', rank: 'Locked In', tier: 'high', score, funLine, mockTests, sprints };
    if (score >= 42) return { grade: 'B+', letter: 'B+', rank: 'Rising Star', tier: 'high', score, funLine, mockTests, sprints };
    if (score >= 22) return { grade: 'B', letter: 'B', rank: 'Warming Up', tier: 'mid', score, funLine, mockTests, sprints };
    return { grade: 'C', letter: 'C', rank: totalSecs > 0 ? 'Day One' : 'Ready', tier: 'start', score, funLine, mockTests, sprints };
  }

  function getDeltaVsPrior(r, engine) {
    const curSecs = r.stats.totalSecs || 0;
    const deltaSecs = r.stats.deltaSecs;
    if (typeof deltaSecs !== 'number' || Number.isNaN(deltaSecs)) return null;
    const prevSecs = Math.max(0, curSecs - deltaSecs);
    const mins = Math.round(deltaSecs / 60);
    const prevLabel = r.kind === 'week' ? 'prior week' : 'prior month';
    if (curSecs === 0 && prevSecs === 0) return null;
    const dir = mins > 0 ? 'up' : mins < 0 ? 'down' : 'flat';
    const text = mins === 0
      ? `Same as ${prevLabel}`
      : `${engine.formatDurationLabel(Math.abs(mins) * 60)} ${mins > 0 ? 'more' : 'less'} than ${prevLabel}`;
    return { curSecs, prevSecs, deltaSecs, mins, dir, prevLabel, text };
  }

  function getClimberProgress(r, gSecs, gradeInfo) {
    const totalSecs = r.stats.totalSecs || 0;
    const elapsed = Math.max(1, r.elapsedDays || r.stats.totalDaysCount || 1);
    const goalRate = (r.goalHitDays || 0) / elapsed;
    const scoreRate = (gradeInfo ? gradeInfo.score : 0) / 100;
    if (totalSecs === 0 && (r.lecturesWatched || 0) === 0) return 0.06;
    const blended = scoreRate * 0.65 + Math.min(1, goalRate * 1.15) * 0.35;
    return Math.max(0.10, Math.min(0.96, blended));
  }

  function getWeekdayAverages(r) {
    const list = Array.isArray(r.wkAvgsMonSun) ? r.wkAvgsMonSun : [];
    const maxAvg = Math.max(1, ...list.map(w => w.avgSecs || 0));
    return list.map(w => ({
      day: w.day,
      letter: w.day ? w.day[0] : '',
      full: w.full,
      avgSecs: w.avgSecs || 0,
      avgMins: Math.round((w.avgSecs || 0) / 60),
      ratio: (w.avgSecs || 0) / maxAvg,
      isBest: Boolean(w.isBest)
    }));
  }

  function getHeatmapCells(r, engine, gSecs) {
    const dates = r.stats && r.stats.period ? r.stats.period.dates : [];
    if (!dates.length) return { leadingPads: 0, cells: [], maxSecs: gSecs };
    const first = dates[0].split('-').map(Number);
    const firstDowMon = (new Date(first[0], first[1] - 1, first[2]).getDay() + 6) % 7; // 0=Mon..6=Sun
    const tKey = r.todayKey || '';
    let maxSecs = Math.max(1, gSecs);
    dates.forEach(d => {
      const s = r.stats.dayTotals.get(d) || 0;
      if (s > maxSecs) maxSecs = s;
    });

    const cells = dates.map((d, i) => {
      const secs = r.stats.dayTotals.get(d) || 0;
      const isFuture = tKey ? d > tKey : false;
      let lvl = 0;
      if (!isFuture && secs > 0) {
        if (secs >= gSecs) lvl = 4;
        else if (secs >= gSecs * 0.66) lvl = 3;
        else if (secs >= gSecs * 0.33) lvl = 2;
        else lvl = 1;
      }
      const col = (firstDowMon + i) % 7;
      const row = Math.floor((firstDowMon + i) / 7);
      return {
        date: d,
        dayNum: i + 1,
        secs,
        lvl,
        row,
        col,
        diagIdx: row + col,
        isGoal: secs >= gSecs && secs > 0,
        isBest: d === r.stats.bestDay && secs > 0,
        isToday: d === tKey,
        isFuture,
        label: `${engine.formatPrettyDate(d)}: ${engine.formatDurationLabel(secs)}${secs >= gSecs && secs > 0 ? ', goal met' : ''}`
      };
    });

    return { leadingPads: firstDowMon, cells, maxSecs };
  }

  function getStickerData(r, lecPct, goalPct, gSecs) {
    const badges = [
      {
        id: 'streak',
        title: 'Streak Igniter',
        desc: '3+ streak days',
        earned: r.longestStreak >= 3,
        icon: '<path d="M12 3c2 4 6 5.5 6 10a6 6 0 1 1-12 0c0-2.5 1.3-4.6 3-6 .2 2 1.3 3 2.5 3.3C10.8 7.8 11.2 5 12 3Z"/>'
      },
      {
        id: 'goal',
        title: 'Goal Crusher',
        desc: '50%+ goal days',
        earned: goalPct >= 50 || r.goalHitDays >= 3,
        icon: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><path d="M17.5 6.5L13 11"/>'
      },
      {
        id: 'pace',
        title: 'Pace Rocket',
        desc: '100% lecture pace',
        earned: lecPct >= 100,
        icon: '<path d="M14 4c4 1 6 5 5 10l-5 4-4-4c0-5 2-9 4-10Z"/><circle cx="13.5" cy="9.5" r="1.3" fill="currentColor"/><path d="M10 13l-3 1 1 3M14 18l-2 3-2-2"/>'
      },
      {
        id: 'allrounder',
        title: 'All-Rounder',
        desc: 'All subjects touched',
        earned: (r.neglected || []).length === 0,
        icon: '<polygon points="12 3 14.9 8.7 21 9.6 16.5 13.9 17.6 20 12 17 6.4 20 7.5 13.9 3 9.6 9.1 8.7 12 3"/>'
      },
      {
        id: 'chapter',
        title: 'Chapter Slayer',
        desc: '1+ chapter done',
        earned: (r.chaptersCompleted || []).length >= 1,
        icon: '<path d="M6 4h11a2 2 0 0 1 2 2v14l-7-3.5L5 20V6a2 2 0 0 1 1-2Z"/><polyline points="9 10.5 11.2 12.7 15.5 8.5"/>'
      },
      {
        id: 'deep',
        title: 'Deep Focus',
        desc: 'Hit a big focus day',
        earned: (r.stats.bestDaySecs || 0) >= Math.max(gSecs, 10800),
        icon: '<polygon points="6 4 18 4 21 9 12 20 3 9 6 4"/><path d="M3 9h18M9 4l3 16 3-16"/>'
      }
    ];
    return {
      earnedCount: badges.filter(b => b.earned).length,
      total: badges.length,
      badges: badges.map(b => ({ ...b, tilt: seededTilt(b.id) }))
    };
  }

  function getSubjectShareData(r, engine, subjName) {
    const topSubs = Array.from(r.stats.subjectTotals.entries())
      .filter(([k]) => k !== '__untagged__')
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    if (topSubs.length > 0) {
      const totalTagged = topSubs.reduce((acc, [, s]) => acc + s, 0);
      const denom = Math.max(1, r.stats.totalSecs || totalTagged);
      return {
        mode: 'time',
        totalLabel: engine.formatDurationLabel(r.stats.totalSecs),
        subLabel: `${topSubs.length} ${topSubs.length === 1 ? 'subject' : 'subjects'}`,
        items: topSubs.map(([sk, secs]) => ({
          key: sk,
          name: subjName(sk),
          val: secs,
          valLabel: engine.formatDurationLabel(secs),
          pct: Math.max(1, Math.round((secs / denom) * 100))
        }))
      };
    }

    const lecEntries = Object.entries(r.lecturesByCourse || {}).sort((a, b) => b[1] - a[1]).slice(0, 6);
    if (lecEntries.length > 0) {
      const totalLecs = Math.max(1, lecEntries.reduce((s, [, n]) => s + n, 0));
      return {
        mode: 'lectures',
        totalLabel: `${r.lecturesWatched} lec`,
        subLabel: 'by lecture',
        items: lecEntries.map(([sk, cnt]) => ({
          key: sk,
          name: subjName(sk),
          val: cnt,
          valLabel: `${cnt} lec`,
          pct: Math.max(1, Math.round((cnt / totalLecs) * 100))
        }))
      };
    }

    return { mode: 'empty', totalLabel: '0m', subLabel: 'no tags', items: [] };
  }

  // =========================================================================
  // Small Icon Library (stroke-only currentColor)
  // =========================================================================
  function sectionHeaderHtml(title, badgeText, iconInner, rightHtml) {
    return `<div class="rc2-sec-hdr">
      <div class="rc2-sec-title-wrap">
        <span class="rc2-sec-bar" aria-hidden="true"></span>
        <span class="rc2-sec-ico" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${iconInner}</svg>
        </span>
        <h3 class="rc2-sec-title">${esc(title)}</h3>
      </div>
      ${rightHtml || (badgeText ? `<span class="rc2-pill">${esc(badgeText)}</span>` : '')}
    </div>`;
  }

  // =========================================================================
  // 1. renderReportHero (Weekly "Sprint Desk Diary" vs Monthly "Expedition Summit")
  // =========================================================================
  function renderWeeklyDeskSvg() {
    return `<svg class="rc2-scene-svg is-weekly" viewBox="0 0 320 210" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <!-- Desk Lamp + Flickering Light Cone -->
      <polygon class="rc2-lamp-cone" points="72,64 26,164 128,164" fill="currentColor" stroke="none"/>
      <path d="M36 166 H74 M55 166 V98 L72 60"/>
      <path class="rc2-fill-soft" d="M63 54 L90 66 L80 78 L58 65 Z"/>
      <!-- Desk Baseline -->
      <line x1="12" y1="168" x2="308" y2="168"/>
      <!-- Open Notebook + Scribbling Line -->
      <path class="rc2-fill-soft" d="M88 168 L94 126 Q128 118 156 128 Q184 118 218 126 L224 168 Q186 158 156 168 Q126 158 88 168 Z"/>
      <line x1="156" y1="128" x2="156" y2="168"/>
      <path d="M104 138 H142 M104 147 H138 M170 138 H206" opacity="0.5"/>
      <path class="rc2-scribble" d="M168 150 Q176 143 184 150 T202 150" stroke-width="2.2"/>
      <!-- Tiny Smiling Pencil Character -->
      <g class="rc2-pencil-buddy">
        <path class="rc2-fill-tint" d="M196 104 L210 100 L220 134 L208 144 L202 136 Z"/>
        <polygon points="208,144 202,136 213,134" fill="currentColor" stroke="none"/>
        <circle cx="206" cy="117" r="1.2" fill="currentColor" stroke="none"/>
        <circle cx="212" cy="115.5" r="1.2" fill="currentColor" stroke="none"/>
        <path d="M207.5 121 Q210.5 123 212.5 120" stroke-width="1.4"/>
      </g>
      <!-- Steaming Mug -->
      <path class="rc2-fill-soft" d="M236 138 H266 V159 C266 164 262 168 257 168 H245 C240 168 236 164 236 159 Z"/>
      <path d="M266 143 H273 C277 143 279 146 279 151 C279 156 277 159 273 159 H266"/>
      <path class="rc2-steam s1" d="M244 131 Q240 121 246 112"/>
      <path class="rc2-steam s2" d="M254 131 Q259 120 253 110"/>
      <path class="rc2-steam s3" d="M262 132 Q265 124 261 116"/>
      <!-- Flip Calendar -->
      <rect class="rc2-fill-soft" x="28" y="132" width="42" height="36" rx="6"/>
      <line x1="28" y1="143" x2="70" y2="143"/>
      <path d="M38 128 V135 M60 128 V135"/>
      <path class="rc2-cal-page" d="M56 168 L70 156 L70 168 Z" fill="currentColor" opacity="0.28"/>
      <!-- Sparkles -->
      <path class="rc2-sparkle sp1" d="M144 52 L147 59 L154 62 L147 65 L144 72 L141 65 L134 62 L141 59 Z" fill="currentColor" stroke="none"/>
      <path class="rc2-sparkle sp2" d="M268 62 L270 67 L275 69 L270 71 L268 76 L266 71 L261 69 L266 67 Z" fill="currentColor" stroke="none"/>
    </svg>`;
  }

  function renderMonthlySummitSvg(climberRatio) {
    // Winding trail from bottom-left (26,184) up to summit flag (224,52)
    const trailD = 'M26 184 Q84 166 112 136 T176 98 Q202 82 224 52';
    return `<svg class="rc2-scene-svg is-monthly" viewBox="0 0 320 210" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" data-climber-progress="${climberRatio.toFixed(3)}">
      <!-- Twinkling Stars -->
      <g class="rc2-px-layer" data-depth="2">
        <path class="rc2-sparkle sp1" d="M56 34 L58.5 40 L64 42.5 L58.5 45 L56 51 L53.5 45 L48 42.5 L53.5 40 Z" fill="currentColor" stroke="none"/>
        <path class="rc2-sparkle sp2" d="M150 26 L152 30.5 L156.5 32.5 L152 34.5 L150 39 L148 34.5 L143.5 32.5 L148 30.5 Z" fill="currentColor" stroke="none"/>
        <circle class="rc2-sparkle sp3" cx="104" cy="48" r="2.2" fill="currentColor" stroke="none"/>
      </g>
      <!-- Rising Sun with Rotating Rays -->
      <g class="rc2-px-layer rc2-sun-group" data-depth="3">
        <circle class="rc2-fill-soft" cx="272" cy="54" r="16"/>
        <g class="rc2-sun-rays">
          <path d="M272 28 V33 M272 75 V80 M246 54 H251 M293 54 H298 M254 36 L258 40 M286 68 L290 72 M290 36 L286 40 M258 68 L254 72"/>
        </g>
      </g>
      <!-- Drifting Clouds -->
      <g class="rc2-px-layer rc2-cloud c1" data-depth="4">
        <path d="M36 74 H74 C79 74 82 70 81 66 C80 62 76 60 72 61 C70 54 62 51 55 55 C51 53 45 55 44 60 C38 60 33 65 36 74 Z" opacity="0.55"/>
      </g>
      <g class="rc2-px-layer rc2-cloud c2" data-depth="3">
        <path d="M174 52 H204 C208 52 210 49 209 46 C208 43 205 42 202 43 C200 38 194 36 189 39 C185 38 180 40 179 44 C174 44 171 48 174 52 Z" opacity="0.45"/>
      </g>
      <!-- Ridge 1 (Back) -->
      <g class="rc2-px-layer" data-depth="3">
        <path class="rc2-ridge-back" d="M8 188 L76 112 L134 152 L206 72 L274 136 L312 104 L312 196 L8 196 Z"/>
      </g>
      <!-- Ridge 2 (Mid) -->
      <g class="rc2-px-layer" data-depth="5">
        <path class="rc2-ridge-mid" d="M8 194 L56 140 L118 166 L224 52 L294 154 L312 138 L312 198 L8 198 Z"/>
        <path d="M203 75 L224 85 L245 79" stroke-width="1.6" opacity="0.65"/>
      </g>
      <!-- Ridge 3 (Front) -->
      <g class="rc2-px-layer" data-depth="7">
        <path class="rc2-ridge-front" d="M8 198 Q88 158 154 176 T312 162 L312 202 L8 202 Z"/>
      </g>
      <!-- Winding Summit Trail -->
      <path class="rc2-summit-trail-bg" d="${trailD}" stroke-dasharray="4 6" opacity="0.45"/>
      <path class="rc2-summit-trail-lit" d="${trailD}" stroke-width="2.5"/>
      <!-- Summit Flag -->
      <g transform="translate(224, 24)">
        <line x1="0" y1="28" x2="0" y2="0"/>
        <path class="rc2-flag-wave" d="M0 1 L22 7 L0 14 Z" fill="currentColor" opacity="0.85"/>
      </g>
      <!-- Climber Marker (positioned at runtime via getPointAtLength) -->
      <g class="rc2-climber" transform="translate(26, 184)">
        <circle class="rc2-climber-halo" cx="0" cy="-12" r="14" fill="currentColor" stroke="none"/>
        <circle class="rc2-fill-soft" cx="0" cy="-18" r="5.5"/>
        <line x1="0" y1="-12.5" x2="0" y2="-2"/>
        <rect class="rc2-fill-tint" x="-7" y="-12" width="4.5" height="8" rx="1.5" stroke-width="1.4"/>
        <path d="M0 -9 L6 -14 M0 -9 L-5 -5 M0 -2 L-4.5 6 M0 -2 L4.5 6"/>
      </g>
    </svg>`;
  }

  function renderGradeStampSvg(gradeInfo) {
    const uid = `rc2-stamp-path-${gradeInfo.letter.replace(/[^a-z0-9]/gi, '')}`;
    // 20-point scalloped rubber stamp seal
    const pts = [];
    for (let i = 0; i < 40; i++) {
      const ang = (i / 40) * Math.PI * 2;
      const r = i % 2 === 0 ? 48 : 44.5;
      pts.push(`${(54 + r * Math.cos(ang)).toFixed(1)},${(54 + r * Math.sin(ang)).toFixed(1)}`);
    }
    const ringLabel = `GRADE \u00B7 ${String(gradeInfo.rank || 'FOCUS').toUpperCase()} \u00B7 `;
    return `<div class="rc2-stamp-stage">
      <span class="rc2-stamp-shockwave" aria-hidden="true"></span>
      <span class="rc2-stamp-splatter s1" aria-hidden="true"></span>
      <span class="rc2-stamp-splatter s2" aria-hidden="true"></span>
      <span class="rc2-stamp-splatter s3" aria-hidden="true"></span>
      <span class="rc2-stamp-splatter s4" aria-hidden="true"></span>
      <button type="button" class="rc2-stamp-btn" data-action="focus-report-celebrate" title="Click to re-stamp & celebrate" aria-label="Grade ${esc(gradeInfo.grade)}, ${esc(gradeInfo.rank)}. Click to celebrate">
        <svg class="rc2-stamp-svg" viewBox="0 0 108 108" fill="none" stroke="currentColor" aria-hidden="true">
          <defs>
            <path id="${uid}" d="M54,54 m-35,0 a35,35 0 1,1 70,0 a35,35 0 1,1 -70,0"/>
          </defs>
          <polygon class="rc2-stamp-scallop" points="${pts.join(' ')}" stroke-width="2"/>
          <circle cx="54" cy="54" r="40" stroke-width="1.2" stroke-dasharray="3 3" opacity="0.65"/>
          <circle cx="54" cy="54" r="27" stroke-width="1.4" opacity="0.55"/>
          <text class="rc2-stamp-textpath" fill="currentColor" stroke="none">
            <textPath href="#${uid}" startOffset="0%">${esc(ringLabel + ringLabel)}</textPath>
          </text>
        </svg>
        <span class="rc2-stamp-core">
          <strong>${esc(gradeInfo.grade)}</strong>
          <small>${esc(gradeInfo.score)}/100</small>
        </span>
      </button>
    </div>`;
  }

  function renderWeeklySprintTrack(r, engine) {
    const letters = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const dates = r.stats && r.stats.period ? r.stats.period.dates : [];
    const tKey = r.todayKey || '';
    let activeTargetIdx = -1;
    dates.forEach((d, idx) => {
      if (d === tKey) activeTargetIdx = idx;
    });
    if (activeTargetIdx < 0) {
      for (let i = dates.length - 1; i >= 0; i--) {
        if ((r.stats.dayTotals.get(dates[i]) || 0) > 0) { activeTargetIdx = i; break; }
      }
    }
    if (activeTargetIdx < 0) activeTargetIdx = 0;

    const nodes = dates.map((d, idx) => {
      const secs = r.stats.dayTotals.get(d) || 0;
      const done = secs > 0;
      const isMarker = idx === activeTargetIdx;
      const isEnd = idx === dates.length - 1;
      const tip = `${engine.formatPrettyDate(d)}: ${engine.formatDurationLabel(secs)}`;
      return `<span class="rc2-sprint-node ${done ? 'is-done' : ''} ${isMarker ? 'is-runner' : ''} ${isEnd ? 'is-flag' : ''}"
        style="--n-idx:${idx}" tabindex="0" data-tooltip="${esc(tip)}" aria-label="${esc(tip)}">
        ${isMarker ? `<svg class="rc2-sprint-hopper" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3l3 3-8 8-4 1 1-4 8-8Z"/></svg>` : ''}
        ${isEnd ? `<svg class="rc2-sprint-flag" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><line x1="3" y1="14" x2="3" y2="2"/><path d="M3 2l9 3.5-9 3.5Z" fill="currentColor"/></svg>` : ''}
        <span class="rc2-sprint-dot">${done ? '✓' : letters[idx]}</span>
        <em class="rc2-sprint-day">${letters[idx]}</em>
      </span>`;
    }).join('');

    return `<div class="rc2-sprint-track" aria-label="7-day sprint track">${nodes}</div>`;
  }

  function renderMonthlyTrail(r, engine, gSecs) {
    const dates = r.stats && r.stats.period ? r.stats.period.dates : [];
    const n = dates.length;
    if (!n) return '';

    // Find longest-streak index span inside period
    let bestStart = -1, bestEnd = -1, bestLen = 0;
    let curStart = -1, curLen = 0;
    const minActive = (engine.getLedger().settings.minActiveMins || 30) * 60;
    const tKey = r.todayKey || '';
    dates.forEach((d, i) => {
      if (tKey && d > tKey) return;
      const s = r.stats.dayTotals.get(d) || 0;
      const [y, m, day] = d.split('-').map(Number);
      const isSun = new Date(y, m - 1, day).getDay() === 0;
      if (s >= minActive) {
        if (curLen === 0) curStart = i;
        curLen++;
        if (curLen > bestLen) { bestLen = curLen; bestStart = curStart; bestEnd = i; }
      } else if (!isSun) {
        curLen = 0;
      }
    });

    const W = 560, H = 56, padX = 16;
    const pts = dates.map((d, i) => {
      const x = padX + (i / Math.max(1, n - 1)) * (W - padX * 2);
      const y = 32 + Math.sin((i / Math.max(1, n - 1)) * Math.PI * 3) * 10;
      const secs = r.stats.dayTotals.get(d) || 0;
      const isGoal = secs >= gSecs && secs > 0;
      const inStreak = bestLen >= 2 && i >= bestStart && i <= bestEnd;
      const tip = `${engine.formatPrettyDate(d)}: ${engine.formatDurationLabel(secs)}${isGoal ? ' (goal hit)' : ''}`;
      return { x, y, d, secs, isGoal, inStreak, tip, day: i + 1 };
    });

    const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    let streakD = '';
    if (bestLen >= 2) {
      streakD = pts.slice(bestStart, bestEnd + 1)
        .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    }

    const stones = pts.map((p, i) => `
      <g class="rc2-trail-stone ${p.secs > 0 ? 'is-lit' : ''} ${p.isGoal ? 'is-goal' : ''} ${p.inStreak ? 'is-streak' : ''}"
        tabindex="0" data-tooltip="${esc(p.tip)}" aria-label="${esc(p.tip)}" style="--t-idx:${i}">
        ${p.isGoal ? `<path class="rc2-trail-flag" d="M${p.x.toFixed(1)} ${(p.y - 5).toFixed(1)} v-10 l7 3 l-7 3" fill="currentColor" stroke="currentColor" stroke-width="1.3"/>` : ''}
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.secs > 0 ? 4.4 : 2.8}"/>
      </g>
    `).join('');

    return `<div class="rc2-trail-wrap">
      <div class="rc2-trail-meta">
        <span>30-day expedition trail</span>
        ${bestLen >= 2 ? `<span class="rc2-pill">${bestLen}-day highlighted streak</span>` : ''}
      </div>
      <svg class="rc2-trail-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Daily expedition trail across ${n} days">
        <path d="${pathD}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 4" opacity="0.32"/>
        ${streakD ? `<path class="rc2-trail-streak" d="${streakD}" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>` : ''}
        ${stones}
      </svg>
    </div>`;
  }

  function renderWeeklyStickyNotes(r, engine, lecPct, copy) {
    const c = copy || {};
    const notes = Array.isArray(c.weeklyStickyNotes) && c.weeklyStickyNotes.length ? c.weeklyStickyNotes : [
      {
        tilt: '-1.6deg',
        title: 'Best Day',
        value: r.stats.bestDaySecs > 0
          ? `${engine.formatPrettyDate(r.stats.bestDay)} · ${engine.formatDurationLabel(r.stats.bestDaySecs)}`
          : 'Waiting for first peak'
      },
      {
        tilt: '1.2deg',
        title: 'Lecture Pace',
        value: `${r.lecturesWatched} of ${r.paceTarget} lectures (${lecPct}%)`
      },
      {
        tilt: '-0.9deg',
        title: 'Goal Hits',
        value: `${r.goalHitDays} / ${r.stats.totalDaysCount} days on target`
      }
    ];
    return `<div class="rc2-sticky-row">
      ${notes.map((n, idx) => `<div class="rc2-sticky-note" style="--note-tilt:${n.tilt}; --note-idx:${idx}">
        <span class="rc2-sticky-label">${esc(n.title)}</span>
        <strong class="rc2-sticky-val">${esc(n.value)}</strong>
      </div>`).join('')}
    </div>`;
  }

  function renderMonthlyExtras(delta, gradeInfo, engine, copy) {
    const c = copy || {};
    let ribbonHtml = '';
    if (delta) {
      const maxBar = Math.max(1, delta.curSecs, delta.prevSecs);
      const curW = Math.max(8, Math.round((delta.curSecs / maxBar) * 100));
      const prevW = delta.prevSecs > 0 ? Math.max(8, Math.round((delta.prevSecs / maxBar) * 100)) : 4;
      ribbonHtml = `<div class="rc2-compare-ribbon">
        <div class="rc2-compare-head">
          <span class="rc2-compare-arrow is-${delta.dir}" aria-hidden="true">
            <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              ${delta.dir === 'down'
                ? '<line x1="9" y1="3" x2="9" y2="15"/><polyline points="4 10 9 15 14 10"/>'
                : '<line x1="9" y1="15" x2="9" y2="3"/><polyline points="4 8 9 3 14 8"/>'}
            </svg>
          </span>
          <span>vs. ${esc(delta.prevLabel)}: <strong>${esc(delta.text)}</strong></span>
        </div>
        <div class="rc2-compare-bars">
          <div class="rc2-cmp-row"><span>This month</span><span class="rc2-cmp-track"><i class="rc2-cmp-fill is-cur" style="--w:${curW}%"></i></span><strong class="rc2-mono">${esc(engine.formatDurationLabel(delta.curSecs))}</strong></div>
          <div class="rc2-cmp-row"><span>Prior month</span><span class="rc2-cmp-track"><i class="rc2-cmp-fill is-prev" style="--w:${prevW}%"></i></span><strong class="rc2-mono">${esc(engine.formatDurationLabel(delta.prevSecs))}</strong></div>
        </div>
      </div>`;
    }

    const totalMocks = gradeInfo.mockTests || 0;
    const totalSprints = gradeInfo.sprints || 0;
    const count = totalMocks >= 1 ? totalMocks : totalSprints;
    const cap = 24;
    const shown = Math.min(cap, count);
    const overflow = Math.max(0, count - cap);
    const label = c.mockLoaderLabel || (totalMocks >= 1
      ? `${totalMocks} full GATE mock ${totalMocks === 1 ? 'marathon' : 'marathons'} worth of focus`
      : `${totalSprints} deep-focus 25m sprints logged`);
    const pillLabel = c.mockLoaderPill || (totalMocks >= 1 ? `${totalMocks} × 3h` : `${totalSprints} × 25m`);

    const papersHtml = count > 0
      ? `<div class="rc2-mock-loader">
          <div class="rc2-mock-hdr">
            <span>${esc(label)}</span>
            <span class="rc2-pill rc2-mono">${esc(pillLabel)}</span>
          </div>
          <div class="rc2-mock-row" aria-label="${esc(label)}">
            ${Array.from({ length: shown }, (_, i) => `
              <span class="rc2-mock-paper" style="--mp-idx:${i}" aria-hidden="true">
                <svg viewBox="0 0 16 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M3 2h7l4 4v12H3V2Z" class="rc2-fill-soft"/>
                  <polyline points="10 2 10 6 14 6"/>
                  <line x1="5.5" y1="10" x2="11.5" y2="10"/>
                  <line x1="5.5" y1="14" x2="9.5" y2="14"/>
                </svg>
              </span>`).join('')}
            ${overflow > 0 ? `<span class="rc2-mock-plus rc2-mono">+${overflow}</span>` : ''}
          </div>
        </div>`
      : '';

    return ribbonHtml + papersHtml;
  }

  function renderReportHero(data, state) {
    const { r, engine, gSecs, gradeInfo, delta, periodName, lecPct, userName } = data;
    const c = data.copy || {};
    const isWeek = r.kind === 'week';
    const climberProg = getClimberProgress(r, gSecs, gradeInfo);
    const sceneHtml = isWeek ? renderWeeklyDeskSvg() : renderMonthlySummitSvg(climberProg);
    const trailHtml = isWeek ? renderWeeklySprintTrack(r, engine) : renderMonthlyTrail(r, engine, gSecs);
    const extraStrip = isWeek ? renderWeeklyStickyNotes(r, engine, lecPct, c) : renderMonthlyExtras(delta, gradeInfo, engine, c);

    const deltaHtml = delta
      ? `<span class="rc2-delta is-${delta.dir}">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            ${delta.dir === 'down'
              ? '<line x1="8" y1="3" x2="8" y2="13"/><polyline points="4 9 8 13 12 9"/>'
              : delta.dir === 'up'
                ? '<line x1="8" y1="13" x2="8" y2="3"/><polyline points="4 7 8 3 12 7"/>'
                : '<line x1="3" y1="8" x2="13" y2="8"/>'}
          </svg>
          <span>${esc(delta.text)}</span>
        </span>`
      : '';

    const slideCls = state && state.slideDir ? (state.slideDir > 0 ? 'is-slide-next' : 'is-slide-prev') : '';

    return `<section class="rc2-hero ${isWeek ? 'is-weekly' : 'is-monthly'} ${slideCls}">
      <div class="rc2-hero-grid">
        <div class="rc2-hero-copy">
          <div class="rc2-eyebrow-row">
            <span class="rc2-pulse-dot" aria-hidden="true"></span>
            <span class="rc2-eyebrow">${esc(isWeek ? (c.eyebrowWeekly || 'Sprint Desk Diary · Weekly') : (c.eyebrowMonthly || 'Expedition Summit · Monthly'))}</span>
          </div>
          <h2 class="rc2-hero-title">${esc(periodName)}</h2>
          <p class="rc2-hero-sub">${esc(c.heroSub || `${userName} · GATE CSE 2028 · ${Number((r && r.dailyLecTarget) || 1.8).toFixed(2)} lectures/day target`)}</p>
          <p class="rc2-hero-headline">${esc(c.gradeFunLine || gradeInfo.funLine)}</p>
          <div class="rc2-hero-badges">
            ${deltaHtml}
            <div class="rc2-score-meter" aria-label="${esc(c.scoreLabel || 'Focus Score')} ${gradeInfo.score} out of 100">
              <span class="rc2-score-lbl">${esc(c.scoreLabel || 'Focus Score')}</span>
              <span class="rc2-score-bar"><i style="width:${gradeInfo.score}%"></i></span>
              <strong class="rc2-mono" data-count-from="${state && state.prev ? state.prev.score : 0}" data-count-to="${gradeInfo.score}" data-count-fmt="int-slash-100">${gradeInfo.score}/100</strong>
            </div>
          </div>
        </div>
        <div class="rc2-hero-stage">
          <div class="rc2-hero-scene">${sceneHtml}</div>
          ${renderGradeStampSvg(gradeInfo)}
        </div>
      </div>
      ${trailHtml}
      ${extraStrip}
    </section>`;
  }

  // =========================================================================
  // 2. renderStatTiles (4 animated graphic KPI cards)
  // =========================================================================
  function renderStatTiles(data, prevVals) {
    const { r, engine, gSecs, lecPct, goalPct, activePct, hoursPct } = data;
    const c = data.copy || {};
    const prev = prevVals || {};
    const ringR = 24;
    const ringCirc = (2 * Math.PI * ringR).toFixed(2);
    const ringOff = (Number(ringCirc) * (1 - hoursPct / 100)).toFixed(2);
    const rocketLeft = Math.max(6, Math.min(94, lecPct));

    // Streak pips (up to 14 flames + "+N")
    const pipsShown = Math.min(14, r.longestStreak || 0);
    const pipsExtra = Math.max(0, (r.longestStreak || 0) - 14);
    const pipsHtml = pipsShown > 0
      ? `<div class="rc2-flame-pips" aria-hidden="true">
          ${Array.from({ length: pipsShown }, (_, i) => `
            <svg class="rc2-flame-pip" style="--fp-idx:${i}" viewBox="0 0 14 16" fill="currentColor" stroke="none">
              <path d="M7 1c1.4 2.7 4.2 3.8 4.2 7.2A4.2 4.2 0 1 1 2.8 8.2c0-1.7.9-3.2 2.1-4.1.1 1.4.9 2.1 1.7 2.3C6.2 4.6 6.4 2.6 7 1Z"/>
            </svg>`).join('')}
          ${pipsExtra > 0 ? `<span class="rc2-pip-more rc2-mono">+${pipsExtra}</span>` : ''}
        </div>`
      : '<span class="rc2-muted">Start a streak today</span>';

    const wkAvgs = getWeekdayAverages(r);
    const wkDotsHtml = wkAvgs.map(w => `
      <span class="rc2-wk-dot ${w.isBest ? 'is-win' : ''} ${w.avgSecs > 0 ? 'is-active' : ''}" data-tooltip="${esc(w.full)}: ${engine.formatDurationLabel(w.avgSecs)} avg" aria-label="${esc(w.full)}">
        <em>${esc(w.letter)}</em>
      </span>`).join('');

    const bestWdName = r.bestWeekday.split(' (')[0];
    const bestWdSub = r.bestWeekday.includes('(') ? r.bestWeekday.split('(')[1].replace(')', '') : 'No sessions yet';

    return `<section class="rc2-tiles-grid" aria-label="Key period statistics">
      <article class="rc2-tile rc2-anim-card" style="--tile-idx:0">
        <div class="rc2-tile-head">
          <span class="rc2-tile-lbl">${esc(c.tile1Label || 'Study time')}</span>
          <svg class="rc2-tile-donut" viewBox="0 0 60 60" aria-hidden="true">
            <circle cx="30" cy="30" r="${ringR}" fill="none" stroke="currentColor" stroke-width="5.5" opacity="0.14"/>
            <circle class="rc2-tile-donut-arc" cx="30" cy="30" r="${ringR}" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round"
              stroke-dasharray="${ringCirc}" stroke-dashoffset="${ringOff}" data-target-offset="${ringOff}" data-circ="${ringCirc}" transform="rotate(-90 30 30)"/>
            <text x="30" y="33.5" text-anchor="middle" class="rc2-mono" font-size="11" font-weight="700" fill="currentColor">${hoursPct}%</text>
          </svg>
        </div>
        <strong class="rc2-tile-big rc2-mono" data-count-from="${prev.totalSecs || 0}" data-count-to="${r.stats.totalSecs || 0}" data-count-fmt="duration">${esc(engine.formatDurationLabel(r.stats.totalSecs))}</strong>
        <span class="rc2-tile-sub">${c.tile1Sub ? esc(c.tile1Sub) : `<span class="rc2-mono">${r.stats.activeDays} / ${r.stats.totalDaysCount}</span> active days (${activePct}%)`}</span>
      </article>

      <article class="rc2-tile rc2-anim-card" style="--tile-idx:1">
        <div class="rc2-tile-head">
          <span class="rc2-tile-lbl">${esc(c.tile2Label || 'Lectures vs. pace')}</span>
          <span class="rc2-pill rc2-mono">${lecPct}%</span>
        </div>
        <strong class="rc2-tile-big rc2-mono" data-count-from="${prev.lecturesWatched || 0}" data-count-to="${r.lecturesWatched}" data-count-suffix=" / ${r.paceTarget}" data-count-fmt="int">${r.lecturesWatched} / ${r.paceTarget}</strong>
        <div class="rc2-rocket-bar" aria-hidden="true">
          <div class="rc2-track"><div class="rc2-track-fill" style="--w:${lecPct}%"></div></div>
          <span class="rc2-spark-trail" style="--w:${lecPct}%"></span>
          <svg class="rc2-rocket-ico" style="left:${rocketLeft}%" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path class="rc2-fill-soft" d="M17.5 4.5c-4 0-7.3 1.7-10 4.4L4.5 12l2.8 2.8 3.1-3c2.7-2.7 4.4-6 4.4-10Z"/>
            <circle cx="13.5" cy="8.5" r="1.4" fill="currentColor" stroke="none"/>
          </svg>
        </div>
        <span class="rc2-tile-sub">${c.tile2Sub ? esc(c.tile2Sub) : (lecPct >= 100 ? 'Pace target achieved!' : `${Math.max(0, r.paceTarget - r.lecturesWatched)} to hit target`)}</span>
      </article>

      <article class="rc2-tile rc2-anim-card" style="--tile-idx:2">
        <div class="rc2-tile-head">
          <span class="rc2-tile-lbl">${esc(c.tile3Label || 'Longest streak')}</span>
          <svg class="rc2-tile-flame" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path class="rc2-fill-soft" d="M12 3c2 4 6 5.5 6 10a6 6 0 1 1-12 0c0-2.5 1.3-4.6 3-6 .2 2 1.3 3 2.5 3.3C10.8 7.8 11.2 5 12 3Z"/>
          </svg>
        </div>
        <strong class="rc2-tile-big rc2-mono" data-count-from="${prev.longestStreak || 0}" data-count-to="${r.longestStreak}" data-count-fmt="days">${r.longestStreak} ${r.longestStreak === 1 ? 'day' : 'days'}</strong>
        ${pipsHtml}
        <span class="rc2-tile-sub">${c.tile3Sub ? esc(c.tile3Sub) : `<span class="rc2-mono">${r.goalHitDays}</span> goal ${r.goalHitDays === 1 ? 'day' : 'days'} (${goalPct}%)`}</span>
      </article>

      <article class="rc2-tile rc2-anim-card" style="--tile-idx:3">
        <div class="rc2-tile-head">
          <span class="rc2-tile-lbl">${esc(c.tile4Label || 'Power weekday')}</span>
          <svg class="rc2-tile-crown" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path class="rc2-fill-soft" d="M4 18L6 8L12 13L18 8L20 18Z"/>
            <line x1="4" y1="20" x2="20" y2="20"/>
          </svg>
        </div>
        <strong class="rc2-tile-big">${esc(bestWdName)}</strong>
        <div class="rc2-wk-dots" aria-label="Weekday averages">${wkDotsHtml}</div>
        <span class="rc2-tile-sub">${esc(bestWdSub)}</span>
      </article>
    </section>`;
  }

  // =========================================================================
  // 3. renderStickerBook (6 scrapbook stickers)
  // =========================================================================
  function renderStickerBook(data, prevVals) {
    const { stickers } = data;
    const prevEarned = prevVals ? prevVals.earnedCount : 0;
    const cardsHtml = stickers.badges.map((b, idx) => `
      <button type="button" class="rc2-sticker ${b.earned ? 'is-earned' : 'is-locked'}"
        style="--st-tilt:${b.tilt}deg; --st-idx:${idx}"
        data-action="focus-report-sticker"
        data-earned="${b.earned ? '1' : '0'}"
        data-title="${esc(b.title)}"
        data-desc="${esc(b.desc)}"
        aria-label="${esc(b.title)}: ${b.earned ? 'Unlocked' : `Locked, ${b.desc}`}">
        <span class="rc2-sticker-peel" aria-hidden="true"></span>
        ${!b.earned ? `<span class="rc2-sticker-lock" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="7.5" width="9" height="6.5" rx="1.5"/><path d="M5.5 7.5V5.5a2.5 2.5 0 0 1 5 0v2"/></svg></span>` : ''}
        <span class="rc2-sticker-ring" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${b.icon}</svg>
        </span>
        <span class="rc2-sticker-name">${esc(b.title)}</span>
        <span class="rc2-sticker-hint">${b.earned ? 'Collected' : esc(b.desc)}</span>
      </button>
    `).join('');

    return `<section class="rc2-card rc2-anim-card" style="--card-idx:1">
      ${sectionHeaderHtml('Sticker Book', '', '<polygon points="12 2 15 8.5 22 9.3 17 14 18.2 21 12 17.5 5.8 21 7 14 2 9.3 9 8.5 12 2"/>',
        `<span class="rc2-pill rc2-mono"><span data-count-from="${prevEarned}" data-count-to="${stickers.earnedCount}" data-count-fmt="int">${stickers.earnedCount}</span> / ${stickers.total} unlocked</span>`)}
      <div class="rc2-sticker-grid">${cardsHtml}</div>
    </section>`;
  }

  // =========================================================================
  // 4. renderRhythmChart (Bars | Line toggle + Catmull-Rom + Monthly Heatmap)
  // =========================================================================
  function buildCatmullRomPath(pts) {
    if (pts.length < 2) return pts.length === 1 ? `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}` : '';
    let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  }

  function renderRhythmSvg(data, mode) {
    const { r, engine, gSecs } = data;
    const dates = r.stats && r.stats.period ? r.stats.period.dates : [];
    const wkNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const isWeek = r.kind === 'week';
    const isCompactViewport = typeof window !== 'undefined' && window.innerWidth < 560;
    const tKey = r.todayKey || '';

    const items = dates.map((d, i) => {
      const secs = r.stats.dayTotals.get(d) || 0;
      const label = isWeek ? wkNames[i] : String(i + 1);
      const showLabel = isWeek
        ? true
        : (isCompactViewport ? (i === 0 || (i + 1) % 7 === 0) : (i === 0 || (i + 1) % 5 === 0));
      const metGoal = secs >= gSecs && secs > 0;
      const pretty = isWeek ? `${wkNames[i]} ${engine.formatPrettyDate(d)}` : engine.formatPrettyDate(d);
      const tip = `${pretty}: ${engine.formatDurationLabel(secs)}${metGoal ? ', goal met' : secs > 0 ? ', below goal' : ''}`;
      return { date: d, secs, label, showLabel, metGoal, isToday: d === tKey, isBest: d === r.stats.bestDay && secs > 0, tip };
    });

    const totalSecs = items.reduce((acc, it) => acc + it.secs, 0);
    const W = 680, H = isWeek ? 226 : 206;
    const padL = 44, padR = 20, padT = isWeek ? 34 : 24, padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxItem = Math.max(0, ...items.map(it => it.secs));
    const maxY = Math.max(3600, maxItem * 1.18, gSecs * 1.15);
    const baseY = padT + plotH;

    let gridHtml = '';
    [0, 0.5, 1].forEach(frac => {
      const y = (padT + plotH * (1 - frac)).toFixed(1);
      const hrs = (maxY * frac) / 3600;
      const lbl = hrs >= 10 ? `${Math.round(hrs)}h` : `${hrs.toFixed(1).replace(/\.0$/, '')}h`;
      gridHtml += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="currentColor" opacity="0.10" stroke-width="1"/>
        <text x="${padL - 8}" y="${parseFloat(y) + 4}" text-anchor="end" class="rc2-svg-lbl rc2-mono">${lbl}</text>`;
    });

    let goalLineHtml = '';
    if (gSecs > 0 && gSecs <= maxY) {
      const gy = (padT + plotH - (gSecs / maxY) * plotH).toFixed(1);
      const gyNum = parseFloat(gy);
      goalLineHtml = `<g class="rc2-goal-line">
        <line x1="${padL}" y1="${gy}" x2="${W - padR}" y2="${gy}" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4"/>
        <g transform="translate(${W - padR - 64}, ${Math.max(8, gyNum - 18)})">
          <rect width="64" height="16" rx="8" class="rc2-goal-flag-bg"/>
          <text x="32" y="11" text-anchor="middle" class="rc2-goal-flag-txt rc2-mono">Goal ${esc(engine.formatDurationLabel(gSecs))}</text>
        </g>
      </g>`;
    }

    const step = plotW / Math.max(1, items.length);
    const barW = isWeek
      ? Math.max(22, Math.min(46, step * 0.58))
      : Math.max(isCompactViewport ? 4.5 : 7, Math.min(16, step * 0.62));

    let bodyHtml = '';
    if (totalSecs === 0) {
      bodyHtml = `<text x="${W / 2}" y="${padT + plotH / 2}" text-anchor="middle" class="rc2-svg-empty">No study sessions logged in this ${esc(r.kind)} yet.</text>`;
    } else if (mode === 'line') {
      const pts = items.map((it, idx) => ({
        x: padL + idx * step + step / 2,
        y: padT + plotH - (it.secs / maxY) * plotH,
        it,
        idx
      }));
      const lineD = buildCatmullRomPath(pts);
      const areaD = `${lineD} L${pts[pts.length - 1].x.toFixed(1)} ${baseY.toFixed(1)} L${pts[0].x.toFixed(1)} ${baseY.toFixed(1)} Z`;
      const dotsHtml = pts.map(p => {
        const lbl = p.it.showLabel ? `<text x="${p.x.toFixed(1)}" y="${H - 8}" text-anchor="middle" class="rc2-svg-lbl rc2-mono">${esc(p.it.label)}</text>` : '';
        return `<g class="rc2-chart-pt" tabindex="0" data-tooltip="${esc(p.it.tip)}" aria-label="${esc(p.it.tip)}" style="--pt-idx:${p.idx}">
          ${p.it.metGoal ? `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="7" class="rc2-pt-halo"/>` : ''}
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.it.secs > 0 ? 4 : 2.3}" class="rc2-pt-dot ${p.it.secs === 0 ? 'is-zero' : ''}"/>
          ${lbl}
        </g>`;
      }).join('');
      bodyHtml = `<path d="${areaD}" fill="url(#rc2AreaGrad)"/>
        <path class="rc2-line-path" d="${lineD}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" pathLength="1000"/>
        ${dotsHtml}`;
    } else {
      bodyHtml = items.map((it, idx) => {
        const cx = padL + idx * step + step / 2;
        const x = cx - barW / 2;
        const h = Math.max(0, (it.secs / maxY) * plotH);
        const y = baseY - h;
        const xLbl = it.showLabel ? `<text x="${cx.toFixed(1)}" y="${H - 8}" text-anchor="middle" class="rc2-svg-lbl rc2-mono">${esc(it.label)}</text>` : '';

        if (it.secs === 0) {
          return `<g class="rc2-bar-group is-zero" tabindex="0" data-tooltip="${esc(it.tip)}" aria-label="${esc(it.tip)}">
            <circle cx="${cx.toFixed(1)}" cy="${(baseY - 3).toFixed(1)}" r="2.4" class="rc2-zero-dot"/>
            ${xLbl}
          </g>`;
        }

        const starY = Math.max(8, y - (isWeek ? 28 : 11));
        const star = it.metGoal
          ? `<path class="rc2-bar-star" d="M${cx.toFixed(1)} ${(starY - 4).toFixed(1)} l1.4 3 l3.2.4 l-2.3 2.2 l.6 3.2 l-2.9-1.5 l-2.9 1.5 l.6-3.2 l-2.3-2.2 l3.2-.4 Z" fill="currentColor" stroke="none"/>`
          : '';
        const durTxt = engine.formatDurationLabel(it.secs);
        const bubbleW = Math.max(36, durTxt.length * 6.4 + 10);
        const bubbleY = Math.max(6, y - 22);
        const speech = isWeek
          ? `<g class="rc2-bar-bubble" style="--b-idx:${idx}">
              <rect x="${(cx - bubbleW / 2).toFixed(1)}" y="${bubbleY.toFixed(1)}" width="${bubbleW.toFixed(1)}" height="16" rx="7" class="rc2-bubble-rect"/>
              <polygon points="${(cx - 3.5).toFixed(1)},${(bubbleY + 16).toFixed(1)} ${(cx + 3.5).toFixed(1)},${(bubbleY + 16).toFixed(1)} ${cx.toFixed(1)},${(bubbleY + 19.5).toFixed(1)}" class="rc2-bubble-tail"/>
              <text x="${cx.toFixed(1)}" y="${(bubbleY + 11).toFixed(1)}" text-anchor="middle" class="rc2-bubble-txt rc2-mono">${esc(durTxt)}</text>
            </g>`
          : '';

        return `<g class="rc2-bar-group" tabindex="0" data-tooltip="${esc(it.tip)}" aria-label="${esc(it.tip)}" style="--b-idx:${idx}">
          <rect class="rc2-bar-rect ${it.isBest ? 'is-best' : ''} ${it.isToday ? 'is-today' : ''}"
            x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(4, h).toFixed(1)}" rx="5"
            fill="url(#rc2BarGrad)"/>
          ${speech}
          ${star}
          ${xLbl}
        </g>`;
      }).join('');
    }

    const aria = `${r.kind === 'week' ? 'Weekly' : 'Monthly'} daily study rhythm chart. Total ${engine.formatDurationLabel(r.stats.totalSecs)} across ${r.stats.activeDays} active days.`;
    return `<svg class="rc2-rhythm-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(aria)}">
      <defs>
        <linearGradient id="rc2BarGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" class="rc2-grad-top"/>
          <stop offset="100%" class="rc2-grad-bot"/>
        </linearGradient>
        <linearGradient id="rc2AreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" class="rc2-grad-area-top"/>
          <stop offset="100%" class="rc2-grad-area-bot"/>
        </linearGradient>
      </defs>
      ${gridHtml}
      ${goalLineHtml}
      ${bodyHtml}
    </svg>`;
  }

  function renderMonthlyHeatmapHtml(data) {
    const { r, engine, gSecs } = data;
    const c = data.copy || {};
    if (r.kind !== 'month') return '';
    const hm = getHeatmapCells(r, engine, gSecs);
    if (!hm.cells.length) return '';

    const hdr = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(l => `<span class="rc2-hm-hdr">${l}</span>`).join('');
    const pads = Array.from({ length: hm.leadingPads }, () => '<span class="rc2-hm-pad" aria-hidden="true"></span>').join('');
    const cells = hm.cells.map(c => `
      <button type="button" class="rc2-hm-cell l${c.lvl} ${c.isGoal ? 'is-goal' : ''} ${c.isToday ? 'is-today' : ''} ${c.isFuture ? 'is-future' : ''}"
        style="--hm-diag:${c.diagIdx}"
        data-tooltip="${esc(c.label)}" aria-label="${esc(c.label)}" ${c.isFuture ? 'disabled' : ''}>
        <span class="rc2-mono">${c.dayNum}</span>
      </button>`).join('');

    return `<div class="rc2-heatmap-wrap">
      <div class="rc2-hm-top">
        <span class="rc2-hm-title">${esc(c.hmTitle || 'Month contribution grid')}</span>
        <div class="rc2-hm-legend" aria-hidden="true">
          <span>Less</span>
          <i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i>
          <span>More</span>
        </div>
      </div>
      <div class="rc2-hm-grid" role="group" aria-label="Monthly daily study intensity heatmap">
        ${hdr}${pads}${cells}
      </div>
    </div>`;
  }

  function renderRhythmChart(data, opts) {
    const mode = (opts && opts.chartMode === 'line') ? 'line' : 'bars';
    const { r } = data;
    const c = data.copy || {};
    const toggleHtml = `<div class="rc2-mini-seg" role="tablist" aria-label="Chart display mode">
      <button type="button" role="tab" aria-selected="${mode === 'bars'}" class="rc2-mini-seg-btn ${mode === 'bars' ? 'is-active' : ''}" data-action="focus-report-chart-mode" data-mode="bars">Bars</button>
      <button type="button" role="tab" aria-selected="${mode === 'line'}" class="rc2-mini-seg-btn ${mode === 'line' ? 'is-active' : ''}" data-action="focus-report-chart-mode" data-mode="line">Line</button>
    </div>`;

    const svgHtml = renderRhythmSvg(data, mode);
    const hmHtml = renderMonthlyHeatmapHtml(data);

    return `<section class="rc2-card rc2-rhythm-card rc2-anim-card" style="--card-idx:2">
      ${sectionHeaderHtml(c.rhythmTitle || 'Daily study rhythm', '', '<line x1="6" y1="20" x2="6" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="18" y1="20" x2="18" y2="14"/>', toggleHtml)}
      <div class="rc2-rhythm-body ${r.kind === 'month' ? 'has-heatmap' : ''}">
        <div class="rc2-chart-host" id="rc2-chart-host">${svgHtml}</div>
        ${hmHtml}
      </div>
    </section>`;
  }

  // =========================================================================
  // 5. renderWeekdayPulse (7 scaled pill blobs + crown)
  // =========================================================================
  function renderWeekdayPulse(data) {
    const { r, engine } = data;
    const list = getWeekdayAverages(r);
    if (!list.length) return '';

    const blobsHtml = list.map((w, idx) => {
      const hPct = w.avgSecs > 0 ? Math.max(24, Math.round(w.ratio * 100)) : 14;
      const tip = `${w.full}: ${engine.formatDurationLabel(w.avgSecs)} avg`;
      return `<div class="rc2-pulse-col ${w.isBest ? 'is-peak' : ''} ${w.avgSecs === 0 ? 'is-zero' : ''}"
        tabindex="0" data-tooltip="${esc(tip)}" aria-label="${esc(tip)}" style="--wp-idx:${idx}">
        <span class="rc2-pulse-crown-slot" aria-hidden="true">
          ${w.isBest ? `<svg class="rc2-pulse-crown" viewBox="0 0 18 14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path class="rc2-fill-soft" d="M2 12L4 4L9 8L14 4L16 12Z"/></svg>` : ''}
        </span>
        <span class="rc2-pulse-well">
          <span class="rc2-pulse-blob" style="height:${hPct}%"></span>
        </span>
        <span class="rc2-pulse-lbl">${esc(w.day)}</span>
        <span class="rc2-pulse-val rc2-mono">${w.avgSecs > 0 ? esc(engine.formatDurationLabel(w.avgSecs)) : '—'}</span>
      </div>`;
    }).join('');

    return `<section class="rc2-card rc2-anim-card" style="--card-idx:3">
      ${sectionHeaderHtml('Weekday pulse', 'Average per day', '<path d="M3 12h4l3-7 4 14 3-7h4"/>')}
      <div class="rc2-pulse-grid">${blobsHtml}</div>
    </section>`;
  }

  // =========================================================================
  // 6. renderSubjectDonut + Untouched Sleepy Chips
  // =========================================================================
  function renderSubjectDonut(data) {
    const { r, engine, subjName } = data;
    const c = data.copy || {};
    const share = getSubjectShareData(r, engine, subjName);

    let donutAndBars = '';
    if (share.mode === 'empty') {
      donutAndBars = `<div class="rc2-empty-state">
        <svg class="rc2-empty-ico" viewBox="0 0 56 44" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="24" cy="20" r="11" class="rc2-fill-soft"/>
          <line x1="32" y1="28" x2="44" y2="39" stroke-width="2.4"/>
          <path d="M19 20 Q24 15 29 20" opacity="0.6"/>
        </svg>
        <p>${esc(c.donutEmptyText || 'Tag timer sessions with a subject to light up your breakdown wheel.')}</p>
      </div>`;
    } else {
      const radius = 44;
      const circ = 2 * Math.PI * radius;
      const totalVal = Math.max(1, share.items.reduce((s, it) => s + it.val, 0));
      let offset = 0;

      const slices = share.items.map((it, idx) => {
        const frac = it.val / totalVal;
        const len = Math.max(3, frac * circ - (share.items.length > 1 ? 3 : 0));
        const midFrac = (offset + (frac * circ) / 2) / circ;
        const midAng = (-Math.PI / 2) + midFrac * Math.PI * 2;
        const ex = (Math.cos(midAng) * 4.5).toFixed(2);
        const ey = (Math.sin(midAng) * 4.5).toFixed(2);
        const dash = `${len.toFixed(2)} ${(circ - len).toFixed(2)}`;
        const curOff = -offset;
        offset += frac * circ;
        return `<g class="rc2-donut-slice" data-subject="${esc(it.key)}" data-slice-key="${esc(it.key)}"
          style="--ex:${ex}px; --ey:${ey}px; --sl-idx:${idx}"
          tabindex="0" role="button" aria-label="${esc(it.name)}: ${esc(it.valLabel)} (${it.pct}%)">
          <circle cx="64" cy="64" r="${radius}" fill="none" stroke="var(--sub-pri, var(--rc-accent))" stroke-width="17" stroke-linecap="round"
            stroke-dasharray="${dash}" stroke-dashoffset="${curOff.toFixed(2)}" transform="rotate(-90 64 64)"/>
        </g>`;
      }).join('');

      const bars = share.items.map(it => `
        <div class="rc2-subj-row" data-subject="${esc(it.key)}" data-slice-key="${esc(it.key)}" tabindex="0">
          <div class="rc2-subj-row-top">
            <span class="rc2-subj-name"><i class="rc2-subj-dot"></i>${esc(it.name)}</span>
            <span class="rc2-subj-meta rc2-mono">${esc(it.valLabel)} · ${it.pct}%</span>
          </div>
          <div class="rc2-subj-bar"><span class="rc2-subj-fill" style="--w:${it.pct}%"></span></div>
        </div>`).join('');

      donutAndBars = `<div class="rc2-donut-layout">
        <div class="rc2-donut-stage">
          <svg class="rc2-donut-svg" viewBox="0 0 128 128" role="img" aria-label="Subject time breakdown: ${esc(share.totalLabel)} across ${esc(share.subLabel)}">
            <circle cx="64" cy="64" r="${radius}" fill="none" stroke="currentColor" stroke-width="17" opacity="0.10"/>
            ${slices}
          </svg>
          <div class="rc2-donut-center">
            <strong class="rc2-mono">${esc(c.donutTotalLabel || share.totalLabel)}</strong>
            <span>${esc(c.donutSubLabel || share.subLabel)}</span>
          </div>
        </div>
        <div class="rc2-subj-bars">${bars}</div>
      </div>`;
    }

    const neg = r.neglected || [];
    const untouchedHtml = neg.length > 0
      ? `<div class="rc2-untouched-wrap">
          <div class="rc2-untouched-hdr">
            <span>${esc(c.untouchedTitle || 'Untouched subjects')}</span>
            <span class="rc2-pill rc2-mono">${neg.length} waiting</span>
          </div>
          <div class="rc2-sleepy-chips">
            ${neg.map(ab => `<span class="rc2-sleepy-chip" tabindex="0">
              <svg class="rc2-moon-ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M10.5 3.5a5 5 0 1 0 3.5 8.5A4.2 4.2 0 0 1 10.5 3.5Z"/>
              </svg>
              <span>${esc(ab)}</span>
              <em class="rc2-zzz" aria-hidden="true">z</em>
            </span>`).join('')}
          </div>
        </div>`
      : `<div class="rc2-all-touched">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path class="rc2-fill-soft" d="M12 2l2.4 5 5.6.8-4 3.9.9 5.5L12 14.6 7.1 17.2l.9-5.5-4-3.9 5.6-.8L12 2z"/>
          </svg>
          <span>${esc(c.allTouchedText || 'All subjects touched! Every pending course got study love.')}</span>
        </div>`;

    return `<section class="rc2-card rc2-anim-card" style="--card-idx:4">
      ${sectionHeaderHtml(c.donutTitle || 'Subject breakdown', c.donutBadge || (share.mode === 'lectures' ? 'By lectures' : 'By focus time'), '<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6.5 6.5"/>')}
      ${donutAndBars}
      ${untouchedHtml}
    </section>`;
  }

  // =========================================================================
  // 7. renderHighlightReel (Vertical timeline + medallions + leader lines)
  // =========================================================================
  function renderHighlightReel(data) {
    const { r, engine, lecPct, gradeInfo } = data;
    const c = data.copy || {};
    const avgSessSecs = r.stats.sessionCount > 0 ? Math.round((r.stats.totalSecs || 0) / r.stats.sessionCount) : 0;

    const rows = Array.isArray(c.highlightRows) && c.highlightRows.length ? c.highlightRows : [
      {
        label: 'Best single day',
        val: r.stats.bestDaySecs > 0
          ? `${engine.formatPrettyDate(r.stats.bestDay)} · ${engine.formatDurationLabel(r.stats.bestDaySecs)}`
          : '—',
        ico: '<path d="M6 4h12v5a6 6 0 0 1-12 0V4Z"/><path d="M12 15v4M8 19h8"/>'
      },
      {
        label: 'Average per study day',
        val: engine.formatDurationLabel(r.stats.avgPerActiveDay),
        ico: '<circle cx="12" cy="12" r="8"/><polyline points="12 7 12 12 15.5 14"/>'
      },
      {
        label: 'Daily goal hit days',
        val: `${r.goalHitDays} / ${r.stats.totalDaysCount}`,
        ico: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>'
      },
      {
        label: 'Lecture pace achieved',
        val: `${lecPct}% of target`,
        ico: '<polygon points="12 3 14.8 8.7 21 9.6 16.5 14 17.6 20 12 17 6.4 20 7.5 14 3 9.6 9.2 8.7 12 3"/>'
      },
      {
        label: '25m focus sprints & avg',
        val: `${gradeInfo.sprints} sprints · ${avgSessSecs > 0 ? `${engine.formatDurationLabel(avgSessSecs)}/sess` : '—'}`,
        ico: '<polygon points="12 4 20 19 4 19"/>'
      }
    ];

    const listHtml = rows.map((row, idx) => `
      <li class="rc2-hl-item" style="--hl-idx:${idx}">
        <span class="rc2-hl-medal" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${row.ico}</svg>
        </span>
        <span class="rc2-hl-lbl">${esc(row.label)}</span>
        <span class="rc2-hl-leader" aria-hidden="true"></span>
        <strong class="rc2-hl-val rc2-mono">${esc(row.val)}</strong>
      </li>`).join('');

    return `<section class="rc2-card rc2-anim-card" style="--card-idx:5">
      ${sectionHeaderHtml(c.highlightTitle || 'Highlight reel', c.highlightBadge || `${r.stats.sessionCount} sessions`, '<path d="M12 3v18M5 8l7-5 7 5M5 16l7 5 7-5"/>')}
      <ol class="rc2-hl-list">${listHtml}</ol>
    </section>`;
  }

  // =========================================================================
  // 8. renderTrophyShelf (Stroke-only shelf + medals or cobweb/spider empty state)
  // =========================================================================
  function renderTrophyShelf(data) {
    const { r, engine } = data;
    const c = data.copy || {};
    const chs = r.chaptersCompleted || [];

    const shelfSvg = `<svg class="rc2-shelf-line" viewBox="0 0 600 18" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <line x1="8" y1="6" x2="592" y2="6"/>
      <line x1="16" y1="11" x2="584" y2="11" opacity="0.45" stroke-width="1.2"/>
      <path d="M54 6 L44 16 M546 6 L556 16" opacity="0.65"/>
    </svg>`;

    let bodyHtml = '';
    if (chs.length === 0) {
      bodyHtml = `<div class="rc2-shelf-empty">
        <div class="rc2-shelf-art" aria-hidden="true">
          <svg viewBox="0 0 240 88" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
            <!-- Cobweb Corner -->
            <path d="M14 14 L52 14 M14 14 L14 52 M14 14 L44 42 M24 14 Q24 24 14 24 M36 14 Q36 34 14 36" opacity="0.35"/>
            <!-- Swinging Spider on Thread -->
            <g class="rc2-spider">
              <line x1="184" y1="6" x2="184" y2="38" opacity="0.55"/>
              <circle cx="184" cy="43" r="5" class="rc2-fill-soft"/>
              <circle cx="182.5" cy="42.5" r="0.9" fill="currentColor" stroke="none"/>
              <circle cx="185.5" cy="42.5" r="0.9" fill="currentColor" stroke="none"/>
              <path d="M179 41 L173 38 M179 43 L172 44 M179 45 L174 49 M189 41 L195 38 M189 43 L196 44 M189 45 L194 49"/>
            </g>
            <!-- Tiny Sleepy Sprout -->
            <path d="M88 72 V54 Q78 52 78 44 Q86 44 88 53 Q90 43 99 45 Q98 54 88 55" class="rc2-fill-soft"/>
            <!-- Shelf Plank -->
            <line x1="10" y1="73" x2="230" y2="73" stroke-width="2.2"/>
            <path d="M36 73 L28 84 M204 73 L212 84" opacity="0.55"/>
          </svg>
        </div>
        <p class="rc2-shelf-empty-txt">${esc(c.trophyEmptyText || 'Finish a chapter to earn your first trophy.')}</p>
      </div>`;
    } else {
      const items = chs.slice(0, 12).map((ch, idx) => `
        <div class="rc2-trophy-item" data-subject="${esc(ch.courseId)}" style="--tr-idx:${idx}">
          <span class="rc2-trophy-sparkle" aria-hidden="true"></span>
          <svg class="rc2-trophy-svg" viewBox="0 0 38 42" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path class="rc2-fill-soft" d="M10 6 H28 V16 C28 22 24 27 19 27 C14 27 10 22 10 16 Z"/>
            <path d="M10 9 H5.5 C3.5 9 3.5 16 6.5 17 H10 M28 9 H32.5 C34.5 9 34.5 16 31.5 17 H28"/>
            <path d="M19 27 V34 M12 36 H26"/>
            <polygon points="19 11 20.4 14 23.6 14.4 21.2 16.6 21.8 19.8 19 18.2 16.2 19.8 16.8 16.6 14.4 14.4 17.6 14" fill="currentColor" stroke="none"/>
          </svg>
          <span class="rc2-trophy-tag">
            <strong>${esc(ch.abbr)}</strong>
            <span title="${esc(ch.title)}">${esc(ch.title)}</span>
            <em class="rc2-mono">${esc(engine.formatPrettyDate(ch.date))}</em>
          </span>
        </div>`).join('');

      bodyHtml = `<div class="rc2-trophy-stage">
        <div class="rc2-trophy-row">${items}</div>
        ${shelfSvg}
      </div>`;
    }

    return `<section class="rc2-card rc2-anim-card" style="--card-idx:6">
      ${sectionHeaderHtml(c.trophyTitle || 'Chapters trophy shelf', `${chs.length} completed`, '<path d="M6 4h12v5a6 6 0 0 1-12 0V4Z"/><path d="M6 7H3v3a3 3 0 0 0 3 3M18 7h3v3a3 3 0 0 1-3 3M12 15v5M8 20h8"/>')}
      ${bodyHtml}
    </section>`;
  }

  // =========================================================================
  // 8b. renderExtraCharts (Optional Wasted time & Sleep charts for Habits)
  // =========================================================================
  function renderExtraChartSvg(chart, engine) {
    const dates = Array.isArray(chart.dates) ? chart.dates : [];
    const vals = Array.isArray(chart.valuesMins) ? chart.valuesMins : [];
    const W = 340, H = 132;
    const padL = 32, padR = 10, padT = 14, padB = 22;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const baseY = padT + plotH;
    const maxVal = Math.max(0, ...vals);
    const isSleep = chart.kind === 'sleep';
    const maxY = isSleep
      ? Math.max(600, Math.ceil((Math.max(maxVal, 540) * 1.1) / 60) * 60)
      : Math.max(120, Math.ceil((maxVal * 1.18) / 60) * 60);

    const gridFracs = [0, 0.5, 1];
    const gridHtml = gridFracs.map((f) => {
      const y = (baseY - f * plotH).toFixed(1);
      const hrs = ((f * maxY) / 60);
      const lbl = hrs === Math.round(hrs) ? `${Math.round(hrs)}h` : `${hrs.toFixed(1)}h`;
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="currentColor" stroke-opacity="0.12" stroke-dasharray="3 3" stroke-width="1"/>
        <text x="${padL - 5}" y="${(Number(y) + 3.5).toFixed(1)}" text-anchor="end" font-size="9.5" fill="currentColor" opacity="0.55" class="rc2-mono">${lbl}</text>`;
    }).join('');

    let bandHtml = '';
    if (isSleep && chart.bandMinMins && chart.bandMaxMins && maxY > chart.bandMinMins) {
      const yTop = baseY - (Math.min(maxY, chart.bandMaxMins) / maxY) * plotH;
      const yBot = baseY - (Math.max(0, chart.bandMinMins) / maxY) * plotH;
      bandHtml = `<rect class="rc2-sleep-band" x="${padL}" y="${yTop.toFixed(1)}" width="${plotW}" height="${Math.max(2, yBot - yTop).toFixed(1)}" rx="2"/>
        <text x="${W - padR - 2}" y="${(yTop + 10).toFixed(1)}" text-anchor="end" font-size="8.5" fill="currentColor" opacity="0.5">7–9h target</text>`;
    }

    const n = Math.max(1, dates.length);
    const slotW = plotW / n;
    const barW = Math.max(3, Math.min(10, slotW * 0.68));
    const tKey = chart.todayKey || '';
    const hatchId = `rc2WasteHatch_${String(chart.id || 'w').replace(/[^a-zA-Z0-9_]/g, '')}`;
    const defsHtml = isSleep
      ? ''
      : `<defs><pattern id="${hatchId}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="5" height="5" fill="var(--cal-missed-ink)" fill-opacity="0.22"/>
          <line x1="0" y1="0" x2="0" y2="5" stroke="var(--cal-missed-ink)" stroke-width="2" stroke-opacity="0.72"/>
        </pattern></defs>`;

    const barsHtml = dates.map((d, i) => {
      const mins = Number(vals[i]) || 0;
      const h = mins > 0 ? Math.max(3, (mins / maxY) * plotH) : 0;
      const x = padL + i * slotW + (slotW - barW) / 2;
      const y = baseY - h;
      const isToday = d === tKey;
      const showLbl = i === 0 || (i + 1) % 5 === 0 || i === n - 1;
      const pretty = engine.formatPrettyDate(d);
      const durLbl = mins > 0 ? engine.formatDurationLabel(mins * 60) : '0m';
      const tip = `${pretty}: ${durLbl}`;
      const barFill = isSleep ? 'var(--rc-accent)' : `url(#${hatchId})`;
      const barStroke = isSleep ? 'var(--rc-accent)' : 'var(--cal-missed-ink)';
      const todayRing = isToday
        ? `<rect x="${(x - 1).toFixed(1)}" y="${padT}" width="${(barW + 2).toFixed(1)}" height="${plotH}" rx="2" fill="none" stroke="currentColor" stroke-opacity="0.35" stroke-dasharray="2 2" stroke-width="1"/>`
        : '';
      const barRect = mins > 0
        ? `<rect class="rc2-mini-bar ${isSleep ? 'is-sleep' : 'is-wasted'}" style="--mb-idx:${i}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="2.5" fill="${barFill}" stroke="${barStroke}" stroke-width="0.75" stroke-opacity="${isSleep ? '0.9' : '0.85'}"/>`
        : '';
      const xLbl = showLbl
        ? `<text x="${(x + barW / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="9" fill="currentColor" opacity="0.55" class="rc2-mono">${i + 1}</text>`
        : '';
      return `<g class="rc2-mini-bar-grp" data-tooltip="${esc(tip)}" aria-label="${esc(tip)}">${todayRing}${barRect}${xLbl}</g>`;
    }).join('');

    return `<svg class="rc2-mini-chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(chart.title)} chart">
      ${defsHtml}${gridHtml}${bandHtml}${barsHtml}
    </svg>`;
  }

  function renderExtraCharts(data) {
    const c = data.copy || {};
    const list = Array.isArray(c.extraCharts) ? c.extraCharts : [];
    if (!list.length) return '';

    const cards = list.map((chart, idx) => {
      const hasAny = (chart.valuesMins || []).some((v) => Number(v) > 0);
      const body = hasAny
        ? renderExtraChartSvg(chart, data.engine)
        : `<div class="rc2-mini-empty">${esc(chart.emptyText || 'No data logged for this month yet.')}</div>`;
      const statsHtml = Array.isArray(chart.stats) && chart.stats.length
        ? `<div class="rc2-mini-chart-stats">${chart.stats.map((s) => `
            <div class="rc2-mini-stat">
              <strong class="rc2-mono">${esc(s.value)}</strong>
              <span>${esc(s.label)}</span>
            </div>`).join('')}</div>`
        : '';
      return `<section class="rc2-card rc2-mini-chart-card rc2-anim-card" data-chart-kind="${esc(chart.kind || '')}" style="--card-idx:${4 + idx}">
        ${sectionHeaderHtml(chart.title, chart.badge || '', chart.icon || '<line x1="6" y1="20" x2="6" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="18" y1="20" x2="18" y2="14"/>')}
        <div class="rc2-mini-chart-body">${body}</div>
        ${statsHtml}
      </section>`;
    }).join('');

    return `<div class="rc2-split rc2-extra-charts">${cards}</div>`;
  }

  // =========================================================================
  // 9. Runtime Color Reader + Canvas Celebration (Confetti & Fireworks)
  // =========================================================================
  function readRuntimePalette(hostEl) {
    const fallbackRoot = hostEl || document.documentElement;
    const probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;visibility:hidden;';
    const mixes = [
      'var(--rc-accent)',
      'color-mix(in srgb, var(--rc-accent) 72%, var(--text))',
      'color-mix(in srgb, var(--rc-accent) 55%, var(--surface))',
      'color-mix(in srgb, var(--rc-accent) 82%, var(--bg))',
      'var(--rc-accent-light)'
    ];
    const resolved = [];
    fallbackRoot.appendChild(probe);
    mixes.forEach(expr => {
      const span = document.createElement('span');
      span.style.color = expr;
      probe.appendChild(span);
      const col = getComputedStyle(span).color;
      if (col) resolved.push(col);
    });
    probe.remove();
    return resolved.length ? resolved : [getComputedStyle(fallbackRoot).color];
  }

  function fireCelebration(kind, hostEl, anchorEl) {
    if (!hostEl || prefersReducedMotion()) return;
    const modalCard = hostEl.closest('.modal-card-report') || hostEl;

    if (activeSession && activeSession.canvasEl && activeSession.canvasEl.parentNode) {
      activeSession.canvasEl.parentNode.removeChild(activeSession.canvasEl);
      activeSession.canvasEl = null;
    }

    const canvas = document.createElement('canvas');
    canvas.className = 'rc2-fx-canvas no-print';
    canvas.setAttribute('aria-hidden', 'true');
    modalCard.appendChild(canvas);
    if (activeSession) activeSession.canvasEl = canvas;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = modalCard.getBoundingClientRect();
    const w = Math.max(300, rect.width);
    const h = Math.max(300, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    const palette = readRuntimePalette(hostEl);
    const pickCol = (i) => palette[i % palette.length];

    if (kind === 'month') {
      // Trigger hero sun pulse + re-stamp
      const sun = hostEl.querySelector('.rc2-sun-group');
      if (sun) {
        sun.classList.remove('is-pulsing');
        void sun.getBoundingClientRect();
        sun.classList.add('is-pulsing');
      }
      const seal = hostEl.querySelector('.rc2-stamp-stage');
      if (seal) {
        seal.classList.remove('is-restamp');
        void seal.offsetWidth;
        seal.classList.add('is-restamp');
      }

      // 3 Fireworks bursts with rising rockets + spark trails + gravity (~3s)
      const bursts = [
        { delay: 0, x: w * 0.28, targetY: h * 0.24, col: pickCol(0) },
        { delay: 520, x: w * 0.72, targetY: h * 0.20, col: pickCol(1) },
        { delay: 1120, x: w * 0.50, targetY: h * 0.16, col: pickCol(2) }
      ];
      const rockets = bursts.map(b => ({ ...b, y: h * 0.78, vy: -8.8, exploded: false }));
      const sparks = [];
      const startMs = performance.now();

      const step = (now) => {
        if (!activeSession || activeSession.canvasEl !== canvas) return;
        const elapsed = now - startMs;
        ctx.clearRect(0, 0, w, h);

        rockets.forEach((rk, rIdx) => {
          if (elapsed < rk.delay || rk.exploded) return;
          rk.y += rk.vy;
          rk.vy *= 0.985;
          ctx.save();
          ctx.globalAlpha = 0.85;
          ctx.fillStyle = rk.col;
          ctx.beginPath();
          ctx.arc(rk.x, rk.y, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          if (rk.y <= rk.targetY || rk.vy > -1.5) {
            rk.exploded = true;
            for (let i = 0; i < 34; i++) {
              const ang = (Math.PI * 2 * i) / 34 + (Math.random() * 0.2 - 0.1);
              const spd = 2.0 + Math.random() * 3.8;
              sparks.push({
                x: rk.x, y: rk.y,
                px: rk.x, py: rk.y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                life: 0, maxLife: 75 + Math.random() * 30,
                col: pickCol(rIdx + i),
                size: 1.8 + Math.random() * 1.6
              });
            }
          }
        });

        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.px = sp.x; sp.py = sp.y;
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.vx *= 0.965;
          sp.vy = sp.vy * 0.965 + 0.075;
          sp.life++;
          const alpha = Math.max(0, 1 - sp.life / sp.maxLife);
          if (alpha <= 0.01) { sparks.splice(i, 1); continue; }
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = sp.col;
          ctx.lineWidth = sp.size;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(sp.px, sp.py);
          ctx.lineTo(sp.x, sp.y);
          ctx.stroke();
          ctx.restore();
        }

        const pendingRockets = rockets.some(rk => !rk.exploded);
        if ((pendingRockets || sparks.length > 0) && elapsed < 3300) {
          const id = requestAnimationFrame(step);
          activeSession.rafIds.add(id);
        } else {
          canvas.remove();
          if (activeSession && activeSession.canvasEl === canvas) activeSession.canvasEl = null;
        }
      };

      const id = requestAnimationFrame(step);
      activeSession.rafIds.add(id);
      return;
    }

    // Weekly: crisp 1.2s ~40-particle confetti POP from Celebrate button or seal
    let ox = w * 0.78, oy = 84;
    if (anchorEl && anchorEl.getBoundingClientRect) {
      const ar = anchorEl.getBoundingClientRect();
      ox = ar.left - rect.left + ar.width / 2;
      oy = ar.top - rect.top + ar.height / 2;
    }
    const particles = Array.from({ length: 40 }, (_, i) => {
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
      const spd = 3.5 + Math.random() * 6.5;
      return {
        x: ox, y: oy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        w: 6 + Math.random() * 4,
        h: 3.5 + Math.random() * 3,
        round: i % 3 === 0,
        col: pickCol(i),
        life: 0, maxLife: 68 + Math.random() * 14
      };
    });

    const stepConfetti = () => {
      if (!activeSession || activeSession.canvasEl !== canvas) return;
      ctx.clearRect(0, 0, w, h);
      let alive = 0;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.97;
        p.vy = p.vy * 0.97 + 0.16;
        p.rot += p.vRot;
        p.life++;
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        if (alpha <= 0.01) continue;
        alive++;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.col;
        if (p.round) {
          ctx.beginPath();
          ctx.arc(0, 0, p.h * 0.7, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }
      if (alive > 0) {
        const id = requestAnimationFrame(stepConfetti);
        activeSession.rafIds.add(id);
      } else {
        canvas.remove();
        if (activeSession && activeSession.canvasEl === canvas) activeSession.canvasEl = null;
      }
    };
    const cid = requestAnimationFrame(stepConfetti);
    activeSession.rafIds.add(cid);
  }

  // =========================================================================
  // 10. Lifecycle, Cleanup, Tooltip, Focus Trap & playEntrance
  // =========================================================================
  function cleanup(restoreFocus) {
    if (!activeSession) return;
    activeSession.rafIds.forEach(id => cancelAnimationFrame(id));
    activeSession.timers.forEach(id => clearTimeout(id));
    activeSession.observers.forEach(obs => obs.disconnect());
    activeSession.listeners.forEach(({ target, type, fn, opts }) => {
      if (target && target.removeEventListener) target.removeEventListener(type, fn, opts);
    });
    if (activeSession.modalObserver) activeSession.modalObserver.disconnect();
    if (activeSession.canvasEl && activeSession.canvasEl.parentNode) {
      activeSession.canvasEl.parentNode.removeChild(activeSession.canvasEl);
    }
    if (activeSession.tipEl && activeSession.tipEl.parentNode) {
      activeSession.tipEl.parentNode.removeChild(activeSession.tipEl);
    }
    const opener = openerElRef;
    activeSession = null;
    if (restoreFocus && opener && typeof opener.focus === 'function' && document.contains(opener)) {
      try { opener.focus(); } catch (e) { }
    }
  }

  function addListener(target, type, fn, opts) {
    if (!target || !target.addEventListener || !activeSession) return;
    target.addEventListener(type, fn, opts);
    activeSession.listeners.push({ target, type, fn, opts });
  }

  function formatCountValue(val, fmt, suffix, engine) {
    if (fmt === 'duration') return engine.formatDurationLabel(Math.round(val));
    if (fmt === 'days') {
      const n = Math.round(val);
      return `${n} ${n === 1 ? 'day' : 'days'}`;
    }
    if (fmt === 'int-slash-100') return `${Math.round(val)}/100`;
    return `${Math.round(val)}${suffix || ''}`;
  }

  function playEntrance(sheet, prevState, opts) {
    const engine = opts.engine;
    const reduced = prefersReducedMotion();
    const modalBackdrop = sheet.closest('.modal-backdrop');
    const modalCard = sheet.closest('.modal-card-report');
    const scrollHost = sheet.closest('.modal-body');

    // 1. Segmented pill thumb position
    const segCtrl = sheet.querySelector('.rc2-seg');
    const activeTab = segCtrl && segCtrl.querySelector('.rc2-seg-btn.is-active');
    const thumb = segCtrl && segCtrl.querySelector('.rc2-seg-thumb');
    if (segCtrl && activeTab && thumb) {
      const tabs = Array.from(segCtrl.querySelectorAll('.rc2-seg-btn'));
      const idx = Math.max(0, tabs.indexOf(activeTab));
      thumb.style.transform = `translateX(${idx * 100}%)`;
    }

    // 2. Position Monthly Climber along winding trail via SVG getPointAtLength
    const monthlySvg = sheet.querySelector('.rc2-scene-svg.is-monthly');
    if (monthlySvg) {
      const trailPath = monthlySvg.querySelector('.rc2-summit-trail-lit');
      const climber = monthlySvg.querySelector('.rc2-climber');
      const targetFrac = parseFloat(monthlySvg.getAttribute('data-climber-progress') || '0.5');
      if (trailPath && climber && typeof trailPath.getTotalLength === 'function') {
        const totalLen = trailPath.getTotalLength();
        trailPath.style.strokeDasharray = `${totalLen.toFixed(1)}`;
        if (reduced) {
          trailPath.style.strokeDashoffset = `${(totalLen * (1 - targetFrac)).toFixed(1)}`;
          const pt = trailPath.getPointAtLength(totalLen * targetFrac);
          climber.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
        } else {
          trailPath.style.strokeDashoffset = `${totalLen.toFixed(1)}`;
          const cStart = performance.now();
          const cDur = 1050;
          const stepClimber = (now) => {
            if (!activeSession || !document.contains(monthlySvg)) return;
            const t = Math.min(1, (now - cStart) / cDur);
            const ease = 1 - Math.pow(2, -10 * t);
            const curFrac = targetFrac * ease;
            trailPath.style.strokeDashoffset = `${(totalLen * (1 - curFrac)).toFixed(1)}`;
            const pt = trailPath.getPointAtLength(totalLen * curFrac);
            climber.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
            if (t < 1) {
              const id = requestAnimationFrame(stepClimber);
              activeSession.rafIds.add(id);
            }
          };
          const id = requestAnimationFrame(stepClimber);
          activeSession.rafIds.add(id);
        }
      }
    }

    // 3. Monthly hero parallax on pointer & scroll (max 8px, off under reduced-motion)
    if (monthlySvg && !reduced) {
      const layers = Array.from(monthlySvg.querySelectorAll('.rc2-px-layer'));
      const setShift = (nx, ny) => {
        layers.forEach(ly => {
          const depth = parseFloat(ly.getAttribute('data-depth') || '3');
          ly.style.transform = `translate3d(${(nx * depth).toFixed(1)}px, ${(ny * depth).toFixed(1)}px, 0)`;
        });
      };
      const heroEl = sheet.querySelector('.rc2-hero');
      if (heroEl) {
        addListener(heroEl, 'pointermove', (ev) => {
          const hr = heroEl.getBoundingClientRect();
          const nx = ((ev.clientX - hr.left) / Math.max(1, hr.width) - 0.5) * 1.6;
          const ny = ((ev.clientY - hr.top) / Math.max(1, hr.height) - 0.5) * 1.4;
          setShift(nx, ny);
        });
        addListener(heroEl, 'pointerleave', () => setShift(0, 0));
      }
      if (scrollHost) {
        addListener(scrollHost, 'scroll', () => {
          const sy = Math.min(1, scrollHost.scrollTop / 220);
          setShift(0, -sy * 1.2);
        }, { passive: true });
      }
    }

    // 4. 3D Pointer Tilt on Grade Stamp
    const stampBtn = sheet.querySelector('.rc2-stamp-btn');
    if (stampBtn && !reduced) {
      addListener(stampBtn, 'pointermove', (ev) => {
        const sr = stampBtn.getBoundingClientRect();
        const rx = ((ev.clientY - sr.top) / Math.max(1, sr.height) - 0.5) * -20;
        const ry = ((ev.clientX - sr.left) / Math.max(1, sr.width) - 0.5) * 20;
        stampBtn.style.transform = `perspective(420px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) rotate(-6deg) scale(1.05)`;
      });
      addListener(stampBtn, 'pointerleave', () => {
        stampBtn.style.transform = '';
      });
    }

    // 5. Stamp shake on hero entrance
    if (!reduced) {
      const heroEl = sheet.querySelector('.rc2-hero');
      if (heroEl) {
        const tId = setTimeout(() => {
          if (document.contains(heroEl)) heroEl.classList.add('is-stamp-impact');
        }, 210);
        activeSession.timers.add(tId);
      }
    }

    // 6. Count-up numbers (easeOutExpo 950ms, from previous value if navigating)
    const countEls = Array.from(sheet.querySelectorAll('[data-count-to]'));
    if (reduced) {
      countEls.forEach(el => {
        const to = parseFloat(el.getAttribute('data-count-to') || '0');
        const fmt = el.getAttribute('data-count-fmt') || 'int';
        const suf = el.getAttribute('data-count-suffix') || '';
        el.textContent = formatCountValue(to, fmt, suf, engine);
      });
    } else if (countEls.length > 0) {
      const dur = prevState ? 760 : 980;
      const start = performance.now();
      const targets = countEls.map(el => ({
        el,
        from: parseFloat(el.getAttribute('data-count-from') || '0'),
        to: parseFloat(el.getAttribute('data-count-to') || '0'),
        fmt: el.getAttribute('data-count-fmt') || 'int',
        suf: el.getAttribute('data-count-suffix') || ''
      }));
      const stepCount = (now) => {
        if (!activeSession || !document.contains(sheet)) return;
        const t = Math.min(1, (now - start) / dur);
        const ease = t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
        targets.forEach(item => {
          const cur = item.from + (item.to - item.from) * ease;
          item.el.textContent = formatCountValue(cur, item.fmt, item.suf, engine);
        });
        if (t < 1) {
          const id = requestAnimationFrame(stepCount);
          activeSession.rafIds.add(id);
        }
      };
      const id = requestAnimationFrame(stepCount);
      activeSession.rafIds.add(id);
    }

    // 7. Subject donut <-> legend bidirectional highlight & explode
    const wireSubjectSync = (rootEl) => {
      const syncKey = (key, on) => {
        rootEl.querySelectorAll('[data-slice-key]').forEach(el => {
          el.classList.toggle('is-active-slice', on && el.getAttribute('data-slice-key') === key);
        });
      };
      rootEl.querySelectorAll('[data-slice-key]').forEach(el => {
        const key = el.getAttribute('data-slice-key');
        addListener(el, 'mouseenter', () => syncKey(key, true));
        addListener(el, 'mouseleave', () => syncKey(key, false));
        addListener(el, 'focus', () => syncKey(key, true));
        addListener(el, 'blur', () => syncKey(key, false));
      });
    };
    wireSubjectSync(sheet);

    // 8. Floating tooltips inside modal (mouse + keyboard focus)
    const tipEl = document.createElement('div');
    tipEl.className = 'rc2-tooltip no-print';
    tipEl.setAttribute('role', 'tooltip');
    tipEl.hidden = true;
    (modalCard || sheet).appendChild(tipEl);
    activeSession.tipEl = tipEl;

    const showTip = (target) => {
      const txt = target && target.getAttribute('data-tooltip');
      if (!txt || !modalCard) { tipEl.hidden = true; return; }
      tipEl.textContent = txt;
      tipEl.hidden = false;
      const mr = modalCard.getBoundingClientRect();
      const tr = target.getBoundingClientRect();
      const tw = tipEl.offsetWidth || 160;
      const left = Math.max(12 + tw / 2, Math.min(mr.width - 12 - tw / 2, tr.left - mr.left + tr.width / 2));
      const top = Math.max(12, tr.top - mr.top - 10);
      tipEl.style.left = `${left.toFixed(1)}px`;
      tipEl.style.top = `${top.toFixed(1)}px`;
    };
    const hideTip = () => { tipEl.hidden = true; };

    addListener(sheet, 'mouseover', (ev) => {
      const tgt = ev.target && ev.target.closest && ev.target.closest('[data-tooltip]');
      if (tgt) showTip(tgt);
      else hideTip();
    });
    addListener(sheet, 'focusin', (ev) => {
      const tgt = ev.target && ev.target.closest && ev.target.closest('[data-tooltip]');
      if (tgt) showTip(tgt);
    });
    addListener(sheet, 'focusout', hideTip);
    addListener(sheet, 'mouseleave', hideTip);

    // 9. IntersectionObserver on scroll container for below-fold reveal
    const animCards = Array.from(sheet.querySelectorAll('.rc2-anim-card'));
    if (reduced || typeof IntersectionObserver === 'undefined') {
      animCards.forEach(c => c.classList.add('is-visible'));
    } else {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach(ent => {
          if (ent.isIntersecting) {
            ent.target.classList.add('is-visible');
            obs.unobserve(ent.target);
          }
        });
      }, { root: scrollHost || null, threshold: 0.08 });
      activeSession.observers.add(obs);
      animCards.forEach(c => obs.observe(c));
    }

    // 10. Pause infinite animations on document.hidden
    const syncVisibility = () => {
      if (!document.contains(sheet)) return;
      sheet.classList.toggle('is-paused', Boolean(document.hidden));
    };
    addListener(document, 'visibilitychange', syncVisibility);
    syncVisibility();

    // 11. Accessible focus trap inside .modal-card-report
    if (modalCard) {
      addListener(modalCard, 'keydown', (ev) => {
        if (ev.key !== 'Tab') return;
        const focusables = Array.from(modalCard.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )).filter(el => el.offsetParent !== null);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (ev.shiftKey && document.activeElement === first) {
          ev.preventDefault();
          last.focus();
        } else if (!ev.shiftKey && document.activeElement === last) {
          ev.preventDefault();
          first.focus();
        }
      });
    }

    // 12. Watch #modal-container so closing via any path cleans up & restores focus
    const mc = document.getElementById('modal-container');
    if (mc && typeof MutationObserver !== 'undefined') {
      const mo = new MutationObserver(() => {
        if (!document.contains(sheet)) {
          cleanup(true);
        }
      });
      mo.observe(mc, { childList: true });
      activeSession.modalObserver = mo;
    }

    // Keep modal backdrop accessible
    if (modalBackdrop && modalCard) {
      modalCard.setAttribute('role', 'dialog');
      modalCard.setAttribute('aria-modal', 'true');
      const titleEl = modalCard.querySelector('.modal-title');
      if (titleEl) {
        titleEl.id = 'rc2-modal-title';
        modalCard.setAttribute('aria-labelledby', 'rc2-modal-title');
      }
    }
  }

  // =========================================================================
  // Main Entry: openReportCardV2
  // =========================================================================
  function openReportCard(opts) {
    const {
      r,
      engine,
      gSecs,
      periodName,
      userName,
      themeVars,
      icons,
      subjName,
      openModal,
      isCurrentPeriod,
      slideDir,
      copy,
      onModeChange,
      onNav
    } = opts;

    const mc = document.getElementById('modal-container');
    const isAlreadyReportOpen = Boolean(mc && mc.querySelector('#fx-report-sheet'));
    if (!isAlreadyReportOpen && typeof document !== 'undefined') {
      openerElRef = document.activeElement || null;
      prevMetrics = null;
    }

    const prevValsSnapshot = prevMetrics ? { ...prevMetrics } : null;
    cleanup(false);
    activeSession = {
      rafIds: new Set(),
      timers: new Set(),
      observers: new Set(),
      listeners: [],
      canvasEl: null,
      tipEl: null,
      modalObserver: null
    };

    const lecPct = Math.min(100, Math.round((r.lecturesWatched / Math.max(1, r.paceTarget)) * 100));
    const goalPct = r.stats.totalDaysCount > 0 ? Math.round((r.goalHitDays / r.stats.totalDaysCount) * 100) : 0;
    const activePct = r.stats.totalDaysCount > 0 ? Math.round((r.stats.activeDays / r.stats.totalDaysCount) * 100) : 0;
    const targetPeriodSecs = Math.max(1, gSecs * Math.max(1, r.elapsedDays || r.stats.totalDaysCount));
    const hoursPct = Math.min(100, Math.round((r.stats.totalSecs / targetPeriodSecs) * 100));

    const gradeInfo = getGrade(r, gSecs);
    const delta = getDeltaVsPrior(r, engine);
    const stickers = (copy && copy.stickers) ? copy.stickers : getStickerData(r, lecPct, goalPct, gSecs);
    const chartMode = lsGet(LS_CHART_MODE) === 'line' ? 'line' : 'bars';
    const hasActivity = (r.stats.totalSecs || 0) > 0 || (r.lecturesWatched || 0) > 0;

    const data = {
      r,
      engine,
      gSecs,
      periodName,
      userName,
      subjName,
      lecPct,
      goalPct,
      activePct,
      hoursPct,
      gradeInfo,
      delta,
      stickers,
      copy: copy || null
    };

    const canNext = !isCurrentPeriod(r.stats);
    const bodyHtml = `<div class="fx-report-sheet rc2-sheet ${r.kind === 'week' ? 'is-weekly' : 'is-monthly'}" id="fx-report-sheet" data-palette="daily" data-kind="${r.kind}" style="${esc(themeVars)}">
      <div class="rc2-controls no-print">
        <div class="rc2-seg" role="tablist" aria-label="Report period">
          <span class="rc2-seg-thumb" aria-hidden="true"></span>
          <button type="button" role="tab" aria-selected="${r.kind === 'week'}" class="rc2-seg-btn ${r.kind === 'week' ? 'is-active' : ''}" data-action="focus-report-mode" data-kind="week">Weekly</button>
          <button type="button" role="tab" aria-selected="${r.kind === 'month'}" class="rc2-seg-btn ${r.kind === 'month' ? 'is-active' : ''}" data-action="focus-report-mode" data-kind="month">Monthly</button>
        </div>
        <div class="rc2-nav">
          <button type="button" class="rc2-icon-btn" data-action="focus-report-nav" data-dir="-1" data-kind="${r.kind}" aria-label="Previous ${r.kind}">${icons.chevLeft}</button>
          <span class="rc2-nav-lbl rc2-mono">${esc(periodName)}</span>
          <button type="button" class="rc2-icon-btn" data-action="focus-report-nav" data-dir="1" data-kind="${r.kind}" aria-label="Next ${r.kind}" ${canNext ? '' : 'disabled'}>${icons.chevRight}</button>
        </div>
        <button type="button" class="rc2-celebrate-btn ${hasActivity ? '' : 'is-quiet'}" data-action="focus-report-celebrate" title="Launch celebration" aria-label="Celebrate this period">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/></svg>
          <span>Celebrate</span>
        </button>
      </div>

      ${renderReportHero(data, { prev: prevValsSnapshot, slideDir })}
      ${renderStatTiles(data, prevValsSnapshot)}
      ${renderStickerBook(data, prevValsSnapshot)}
      ${renderRhythmChart(data, { chartMode })}
      ${renderExtraCharts(data)}
      ${renderWeekdayPulse(data)}

      <div class="rc2-split">
        ${renderSubjectDonut(data)}
        ${renderHighlightReel(data)}
      </div>

      ${renderTrophyShelf(data)}
    </div>`;

    openModal((copy && copy.modalTitle) || 'Retrospective report card', bodyHtml,
      `<button type="button" class="btn rc2-btn-ghost no-print" data-action="close-modal">Close</button><button type="button" class="btn rc2-btn-accent no-print" data-action="focus-print-report">Print / Save PDF</button>`,
      'modal-card-report');

    // Cache current metrics so next period switch counts from previous numbers
    prevMetrics = {
      score: gradeInfo.score,
      totalSecs: r.stats.totalSecs || 0,
      lecturesWatched: r.lecturesWatched || 0,
      longestStreak: r.longestStreak || 0,
      earnedCount: stickers.earnedCount
    };

    const sheet = document.getElementById('fx-report-sheet');
    if (sheet) {
      playEntrance(sheet, prevValsSnapshot, { engine });
      if (!isAlreadyReportOpen) {
        const focusTarget = sheet.querySelector('.rc2-seg-btn.is-active') || document.querySelector('.modal-card-report .modal-close-btn');
        if (focusTarget && typeof focusTarget.focus === 'function') {
          try { focusTarget.focus({ preventScroll: true }); } catch (e) { }
        }
      }
      if (!isAlreadyReportOpen && gradeInfo.tier === 'legend') {
        const tid = setTimeout(() => {
          if (document.contains(sheet)) fireCelebration(r.kind, sheet, sheet.querySelector('.rc2-celebrate-btn'));
        }, 380);
        if (activeSession) activeSession.timers.add(tid);
      }
    }

    // Store latest chart toggle data and optional custom callbacks on activeSession
    if (activeSession) {
      activeSession.chartData = data;
      activeSession.onModeChange = typeof onModeChange === 'function' ? onModeChange : null;
      activeSession.onNav = typeof onNav === 'function' ? onNav : null;
    }
  }

  function handleMode(kind) {
    if (activeSession && typeof activeSession.onModeChange === 'function') {
      activeSession.onModeChange(kind);
      return true;
    }
    return false;
  }

  function handleNav(kind, dir) {
    if (activeSession && typeof activeSession.onNav === 'function') {
      activeSession.onNav(kind, dir);
      return true;
    }
    return false;
  }

  function toggleChartMode(mode) {
    const cleanMode = mode === 'line' ? 'line' : 'bars';
    lsSet(LS_CHART_MODE, cleanMode);
    const sheet = document.getElementById('fx-report-sheet');
    if (!sheet || !activeSession || !activeSession.chartData) return;
    const host = document.getElementById('rc2-chart-host');
    if (host) {
      host.innerHTML = renderRhythmSvg(activeSession.chartData, cleanMode);
    }
    sheet.querySelectorAll('[data-action="focus-report-chart-mode"]').forEach(btn => {
      const active = btn.getAttribute('data-mode') === cleanMode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  return {
    getGrade,
    getDeltaVsPrior,
    getClimberProgress,
    getWeekdayAverages,
    getHeatmapCells,
    getStickerData,
    getSubjectShareData,
    renderReportHero,
    renderStatTiles,
    renderStickerBook,
    renderRhythmChart,
    renderWeekdayPulse,
    renderSubjectDonut,
    renderHighlightReel,
    renderTrophyShelf,
    fireCelebration,
    playEntrance,
    openReportCard,
    toggleChartMode,
    handleMode,
    handleNav,
    cleanup
  };
}));
