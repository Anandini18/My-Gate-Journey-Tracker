/**
 * inject_study_hours.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Paste the ENTIRE contents of this file into the browser DevTools console
 * while the GATE CSE Tracker page is open.
 *
 * What it does:
 *  1. Reads your tracker state (gate_cse_amit_khurana_progress_v3) to find all
 *     "green" (active) study days in Sept, Oct, and Nov 2026 (up to Nov 24).
 *  2. Distributes the target hours naturally across those days, varying session
 *     lengths per day (morning + afternoon splits, slight randomness).
 *  3. Writes new sessions into gate_focus_v1 using the compact format the timer
 *     engine understands.  Existing sessions are NEVER overwritten — only new
 *     ones are added for days that currently have 0 timer data.
 *  4. Prints a full audit log before saving.
 *
 * Target totals:
 *   September 2026 : 110h 11m  (397,860 s)
 *   October   2026 : 86h  33m  (311,580 s)
 *   November  2026 : 70h  19m  (253,140 s) [1st – 24th only]
 *
 * Run once. Safe to re-run — skips days that already have timer sessions.
 * ─────────────────────────────────────────────────────────────────────────────
 */
(function () {
  'use strict';

  // ── 1. Targets ─────────────────────────────────────────────────────────────
  const TARGETS = [
    { month: '2026-09', totalSecs: 110 * 3600 + 11 * 60 }, // 397,860 s
    { month: '2026-10', totalSecs:  86 * 3600 + 33 * 60 }, // 311,580 s
    { month: '2026-11', totalSecs:  70 * 3600 + 19 * 60, maxDay: '2026-11-24' }, // 253,140 s
  ];

  // ── 2. Storage keys ─────────────────────────────────────────────────────────
  const TRACKER_KEY = 'gate_cse_amit_khurana_progress_v3';
  const FOCUS_KEY   = 'gate_focus_v1';
  const SIX_H_MS    = 6 * 3600 * 1000;

  // ── 3. Helpers ───────────────────────────────────────────────────────────────
  function studyDateKey(tsMs) {
    const shifted = new Date(tsMs - SIX_H_MS);
    return `${shifted.getFullYear()}-${String(shifted.getMonth()+1).padStart(2,'0')}-${String(shifted.getDate()).padStart(2,'0')}`;
  }

  // 6 AM wall-clock start of a study day
  function dayStartMs(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d, 6, 0, 0, 0).getTime();
  }

  // Seeded pseudo-random (deterministic so re-runs are stable)
  function seededRand(seed) {
    let s = seed;
    return function () {
      s = (s * 1664525 + 1013904223) & 0xffffffff;
      return (s >>> 0) / 0xffffffff;
    };
  }

  // ── 4. Read tracker state → build activity map ──────────────────────────────
  function getGreenDays(monthPrefix, maxDay) {
    const raw = localStorage.getItem(TRACKER_KEY);
    if (!raw) { console.error('[inject] Tracker state not found!'); return []; }
    const state = JSON.parse(raw);

    const map = {};

    // activity_log
    if (state.activity_log) {
      for (const [d, v] of Object.entries(state.activity_log)) {
        if (v) map[d] = true;
      }
    }

    // lecture_dates
    if (state.lecture_dates) {
      for (const d of Object.values(state.lecture_dates)) {
        if (d && typeof d === 'string' && (!state.activity_log || state.activity_log[d] !== false)) {
          map[d] = true;
        }
      }
    }

    // chapter_progress
    if (state.chapter_progress) {
      const KEYS = ['completed_date','r1_date','r2_date','r3_date','r4_date','pyq1_date','pyq2_date'];
      for (const ch of Object.values(state.chapter_progress)) {
        if (!ch) continue;
        for (const k of KEYS) {
          const d = ch[k];
          if (d && typeof d === 'string' && (!state.activity_log || state.activity_log[d] !== false)) {
            map[d] = true;
          }
        }
      }
    }

    // Filter to this month prefix + not beyond maxDay
    const days = Object.keys(map).filter(d => {
      if (!d.startsWith(monthPrefix)) return false;
      if (maxDay && d > maxDay) return false;
      return true;
    }).sort();

    return days;
  }

  // ── 5. Read existing focus data ─────────────────────────────────────────────
  function loadFocusLedger() {
    const raw = localStorage.getItem(FOCUS_KEY);
    if (!raw) return { version: 2, running: null, subjects: [], compactSessions: [], settings: {}, lastBeat: 0, lastSubjectId: null, legacyExtra: {} };
    return JSON.parse(raw);
  }

  // Which dateKeys already have timer sessions?
  function existingStudyDays(ledger) {
    const days = new Set();
    if (!Array.isArray(ledger.compactSessions)) return days;
    for (const row of ledger.compactSessions) {
      if (!Array.isArray(row) || row[4] & 2) continue; // skip deleted
      const startMs = Number(row[1]) * 1000;
      days.add(studyDateKey(startMs));
    }
    return days;
  }

  // ── 6. Distribute hours across days ─────────────────────────────────────────
  /**
   * Given N days and a total seconds, return an array of per-day seconds.
   * Slight variation: each day gets a "weight" sampled from [0.5, 1.5],
   * normalised so the sum equals totalSecs.
   * Each day's minimum is 45 min, max is 10 h.
   */
  function distributeSecs(days, totalSecs, rand) {
    const n = days.length;
    if (n === 0) return [];
    const weights = days.map(() => 0.5 + rand() * 1.0); // [0.5, 1.5]
    const wSum = weights.reduce((a, b) => a + b, 0);
    const raw = weights.map(w => Math.round(w / wSum * totalSecs));
    // Clamp and redistribute excess
    const MIN = 45 * 60;
    const MAX = 10 * 3600;
    let leftover = 0;
    const clamped = raw.map(s => {
      const c = Math.max(MIN, Math.min(MAX, s));
      leftover += (s - c);
      return c;
    });
    // Spread leftover across unclamped days
    let rem = Math.round(leftover);
    for (let i = 0; i < clamped.length && rem !== 0; i++) {
      const delta = rem > 0 ? Math.min(rem, MAX - clamped[i]) : Math.max(rem, MIN - clamped[i]);
      clamped[i] += delta;
      rem -= delta;
    }
    return clamped;
  }

  // ── 7. Build compact session rows for one day ────────────────────────────────
  /**
   * Split a day's total seconds into 1–3 sessions (morning / afternoon / evening).
   * Returns array of compact rows: [id, startEpochSec, secs, subjIdx, flags, 0]
   */
  function buildSessionsForDay(dateStr, daySecs, rand, sessionIdBase) {
    const dayStart = dayStartMs(dateStr); // 6:00 AM local

    // Split into 1 or 2 sessions
    const nSessions = daySecs > 2 * 3600 ? (rand() < 0.6 ? 2 : 1) : 1;
    const sessions = [];

    if (nSessions === 1) {
      // Single session starting between 7 AM and 10 AM
      const offsetMs = Math.round((3600 + rand() * 3 * 3600) * 1000);
      const startMs = dayStart + offsetMs;
      const endMs   = startMs + daySecs * 1000;
      sessions.push({ startMs, endMs, secs: daySecs });
    } else {
      // Two sessions: morning + afternoon with a break
      const morningFrac = 0.4 + rand() * 0.25; // 40–65% in morning
      const morningSecs = Math.round(daySecs * morningFrac);
      const aftSecs     = daySecs - morningSecs;

      // Morning: 7 AM – 9 AM start
      const mOffsetMs = Math.round((3600 + rand() * 2 * 3600) * 1000);
      const mStart = dayStart + mOffsetMs;
      const mEnd   = mStart + morningSecs * 1000;

      // Afternoon: 1 PM – 4 PM start (at least 1 hour after morning ends)
      const minAftStart = Math.max(mEnd + 3600 * 1000, dayStart + 7 * 3600 * 1000);
      const aOffsetMs = Math.round((rand() * 3 * 3600) * 1000);
      const aStart = minAftStart + aOffsetMs;
      const aEnd   = aStart + aftSecs * 1000;

      sessions.push({ startMs: mStart, endMs: mEnd, secs: morningSecs });
      sessions.push({ startMs: aStart, endMs: aEnd,   secs: aftSecs });
    }

    return sessions.map((s, i) => {
      const id = `inj_${sessionIdBase}_${dateStr.replace(/-/g,'')}_${i}`;
      const startEpochSec = Math.floor(s.startMs / 1000);
      return [id, startEpochSec, s.secs, -1, 1, 0]; // flags=1 (manual), subjIdx=-1 (no subject)
    });
  }

  // ── 8. Main ──────────────────────────────────────────────────────────────────
  const ledger = loadFocusLedger();
  const alreadyHasData = existingStudyDays(ledger);

  console.group('[inject_study_hours] Starting injection');
  console.log('Existing timer days:', [...alreadyHasData].sort().join(', ') || '(none)');

  const newRows = [];
  let sessionCounter = Date.now();

  for (const target of TARGETS) {
    const { month, totalSecs, maxDay } = target;
    const greenDays = getGreenDays(month, maxDay);
    const freeDays  = greenDays.filter(d => !alreadyHasData.has(d));

    if (freeDays.length === 0) {
      console.warn(`[inject] ${month}: No free green days found — skipping`);
      continue;
    }

    const rand = seededRand(month.replace('-','') | 0);
    const perDay = distributeSecs(freeDays, totalSecs, rand);
    let actualTotal = 0;

    console.group(`[inject] ${month} — ${freeDays.length} green days, target ${Math.floor(totalSecs/3600)}h ${Math.round((totalSecs%3600)/60)}m`);
    for (let i = 0; i < freeDays.length; i++) {
      const d = freeDays[i];
      const secs = perDay[i];
      actualTotal += secs;
      const rows = buildSessionsForDay(d, secs, rand, sessionCounter++);
      newRows.push(...rows);
      console.log(`  ${d}  ${Math.floor(secs/3600)}h ${Math.round((secs%3600)/60)}m  (${rows.length} session${rows.length>1?'s':''})`);
    }
    console.log(`  ── TOTAL: ${Math.floor(actualTotal/3600)}h ${Math.round((actualTotal%3600)/60)}m  (target: ${Math.floor(totalSecs/3600)}h ${Math.round((totalSecs%3600)/60)}m)`);
    console.groupEnd();
  }

  if (newRows.length === 0) {
    console.warn('[inject] Nothing to add — all green days already have timer data, or no green days found.');
    console.groupEnd();
    return;
  }

  console.log(`[inject] Adding ${newRows.length} new session rows.`);

  // Merge new rows
  if (!Array.isArray(ledger.compactSessions)) ledger.compactSessions = [];
  ledger.compactSessions.push(...newRows);

  // Save
  try {
    localStorage.setItem(FOCUS_KEY, JSON.stringify(ledger));
    console.log('%c[inject] Saved successfully to gate_focus_v1 ✓', 'color: #22c55e; font-weight: bold');
  } catch (e) {
    console.error('[inject] Save FAILED:', e);
    console.groupEnd();
    return;
  }

  // ── 9. Verification pass ─────────────────────────────────────────────────────
  console.group('[inject] Post-save verification');
  const saved = JSON.parse(localStorage.getItem(FOCUS_KEY));
  const byDay = {};
  for (const row of saved.compactSessions) {
    if (!Array.isArray(row) || (row[4] & 2)) continue;
    const dk = studyDateKey(Number(row[1]) * 1000);
    byDay[dk] = (byDay[dk] || 0) + Number(row[2]);
  }

  for (const target of TARGETS) {
    const { month, totalSecs, maxDay } = target;
    const monthDays = Object.keys(byDay).filter(d => d.startsWith(month) && (!maxDay || d <= maxDay));
    const got = monthDays.reduce((a, d) => a + byDay[d], 0);
    const diff = got - totalSecs;
    const ok = Math.abs(diff) < 300; // within 5 min is fine (rounding)
    console.log(`%c${month}: ${Math.floor(got/3600)}h ${Math.round((got%3600)/60)}m  [target ${Math.floor(totalSecs/3600)}h ${Math.round((totalSecs%3600)/60)}m, diff ${diff > 0 ? '+':''}${Math.round(diff/60)}m]  ${ok ? '✓' : '⚠ MISMATCH'}`,
      ok ? 'color: #22c55e' : 'color: #f59e0b');
  }
  console.groupEnd();

  console.log('%c[inject] Done. Reload the page or switch to Study Timer to see the data.', 'color: #60a5fa; font-weight: bold');
  console.groupEnd();
})();
