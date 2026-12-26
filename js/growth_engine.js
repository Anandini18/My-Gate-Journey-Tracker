/**
 * growth_engine.js - Pure functions for Nandini's Growth Quest
 * Dates (4:00 AM rollover), day themes, streaks, XP, levels, shields, badges, insights.
 */
(function (root, factory) {
  const mod = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else root.GrowthEngine = mod;
}(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  const LEVELS = [
    { name: 'Seed',           minXp: 0 },
    { name: 'Sprout',         minXp: 150 },
    { name: 'Riser',          minXp: 400 },
    { name: 'Early Bird',     minXp: 900 },
    { name: 'Steady Flame',   minXp: 1800 },
    { name: 'Unshakeable',    minXp: 3500 },
    { name: 'Moonlit Master', minXp: 6000 }
  ];

  const BADGE_DEFS = [
    { id: 'first_tick',    title: 'First Sprout',     desc: 'Completed your very first habit tick' },
    { id: 'complete_7',    title: '7 Complete Days',  desc: 'Closed all scheduled rings on 7 days' },
    { id: 'complete_30',   title: '30 Complete Days', desc: 'Closed all scheduled rings on 30 days' },
    { id: 'wake_5_row',    title: '5 Early Mornings', desc: 'Woke up on time 5 scheduled days in a row' },
    { id: 'first_comeback',title: 'Bounce Back',      desc: 'Returned after a missed day' },
    { id: 'monthly_all_3', title: 'Monthly Trio',     desc: 'Completed all 3 goals in a month' }
  ];

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function formatDateLocal(d) {
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }

  function parseDateLocal(dateStr) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || ''))) return null;
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function addDays(dateStr, delta) {
    const d = parseDateLocal(dateStr);
    if (!d) return dateStr;
    d.setDate(d.getDate() + delta);
    return formatDateLocal(d);
  }

  /**
   * Growth day rolls over at 4:00 AM local time.
   * 00:00..03:59 belongs to the previous calendar date; >= 04:00 belongs to today.
   */
  function getGrowthDate(nowInput) {
    const d = nowInput instanceof Date ? new Date(nowInput.getTime()) : (nowInput ? new Date(nowInput) : new Date());
    if (d.getHours() < 4) {
      d.setDate(d.getDate() - 1);
    }
    return formatDateLocal(d);
  }

  function getMonthKey(dateStr) {
    return String(dateStr || '').slice(0, 7);
  }

  function getDayOfWeek(dateStr) {
    const d = parseDateLocal(dateStr);
    return d ? d.getDay() : 0; // 0=Sun..6=Sat
  }

  function getDayTheme(dateStr, prepStartDate, themeMode, gradientsLib) {
    const lib = gradientsLib || (typeof window !== 'undefined' ? window.GATE_GRADIENTS : null);
    const start = new Date((prepStartDate || '2026-11-01') + 'T00:00:00');
    const day = new Date(dateStr + 'T00:00:00');
    const idx = Math.max(0, Math.round((day - start) / 86400000));
    const isLight = themeMode === 'light';
    if (!lib || typeof lib.getDailyGradient !== 'function') {
      return isLight
        ? { pri: '#1E7E4E', on: '#FFFFFF', ink: '#145836', tint: 'rgba(30,126,78,0.10)', line: 'rgba(30,126,78,0.24)', grad: 'linear-gradient(135deg,#1E7E4E,#2B8A6E)', name: 'Emerald', idx }
        : { pri: '#6EE7B7', on: '#0D1117', ink: '#6EE7B7', tint: 'rgba(110,231,183,0.12)', line: 'rgba(110,231,183,0.28)', grad: 'linear-gradient(135deg,#6EE7B7,#38BDF8)', name: 'Emerald', idx };
    }
    const g = lib.getDailyGradient(idx);
    return isLight
      ? { pri: g.priLight, on: g.onLight, ink: g.inkLight, tint: g.tintLight, line: g.lineLight, grad: g.gradientLight, name: g.name, idx }
      : { pri: g.priDark, on: g.onDark, ink: g.inkDark, tint: g.tintDark, line: g.lineDark, grad: g.gradientDark, name: g.name, idx };
  }

  function isDateInPausedRanges(dateStr, pausedRanges) {
    if (!Array.isArray(pausedRanges)) return false;
    for (let i = 0; i < pausedRanges.length; i++) {
      const r = pausedRanges[i];
      if (!r || !r.from) continue;
      if (dateStr >= r.from && (!r.to || dateStr <= r.to)) return true;
    }
    return false;
  }

  function isHabitScheduledOnDate(habit, dateStr) {
    if (!habit) return false;
    if (habit.startDate && dateStr < habit.startDate) return false;
    if (habit.archivedFrom && dateStr >= habit.archivedFrom) return false;
    if (isDateInPausedRanges(dateStr, habit.pausedRanges)) return false;
    const days = Array.isArray(habit.days) && habit.days.length > 0 ? habit.days : [0, 1, 2, 3, 4, 5, 6];
    const dow = getDayOfWeek(dateStr);
    return days.indexOf(dow) !== -1;
  }

  function parseHHMMToMins(hhmm, isEveningCutoff) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || '').trim());
    if (!m) return null;
    let h = Number(m[1]);
    const min = Number(m[2]);
    if (isEveningCutoff && h < 4) h += 24; // 00:00..03:59 belongs to same Growth Day evening
    return h * 60 + min;
  }

  function formatTimeFromDate(d) {
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }

  function formatTime12h(hhmm) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || '').trim());
    if (!m) return hhmm || '';
    let h = Number(m[1]);
    const min = m[2];
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    if (h === 0) h = 12;
    return `${h}:${min} ${ampm}`;
  }

  /**
   * Evaluates a time-cutoff habit ('done' | 'tiny' | 'late').
   */
  function evaluateTimeCutoff(habit, hhmm) {
    const targetStr = habit.target || '05:30';
    const tinyStr = habit.tinyTarget || (habit.id === 'sleep' ? '22:30' : '06:00');
    const targetRaw = parseHHMMToMins(targetStr, false);
    const isEvening = targetRaw !== null && targetRaw >= 18 * 60;
    const targetMins = parseHHMMToMins(targetStr, isEvening);
    const tinyMins = parseHHMMToMins(tinyStr, isEvening);
    const actualMins = parseHHMMToMins(hhmm, isEvening);
    if (actualMins === null || targetMins === null) return 'done';
    if (actualMins <= targetMins) return 'done';
    if (tinyMins !== null && actualMins <= tinyMins) return 'tiny';
    return 'late';
  }

  function getAutoLectureCount(dateStr, lectureDatesMap) {
    if (!lectureDatesMap || typeof lectureDatesMap !== 'object') return 0;
    const arr = lectureDatesMap[dateStr];
    return Array.isArray(arr) ? arr.length : 0;
  }

  function getEffectiveHabitLog(habit, dateStr, logsMap, lectureDatesMap) {
    if (habit && habit.autoType === 'lectures') {
      const target = Number(habit.target) || 2.5;
      const count = getAutoLectureCount(dateStr, lectureDatesMap);
      if (count >= target) return { status: 'done', value: count, auto: true };
      if (count >= 1) return { status: 'tiny', value: count, auto: true };
      return { status: 'none', value: count, auto: true };
    }
    const dayLog = logsMap && logsMap[dateStr];
    const entry = dayLog && dayLog[habit.id];
    if (!entry || !entry.status || entry.status === 'none') {
      return { status: 'none', value: entry ? entry.value : null, at: entry ? entry.at : null };
    }
    return entry;
  }

  function isPositiveStatus(status) {
    return status === 'done' || status === 'tiny';
  }

  function collectAllDates(data, todayStr) {
    const set = new Set();
    let minDate = todayStr;
    const habits = Array.isArray(data && data.habits) ? data.habits : [];
    for (let i = 0; i < habits.length; i++) {
      if (habits[i] && habits[i].startDate && habits[i].startDate < minDate) {
        minDate = habits[i].startDate;
      }
    }
    const logs = (data && data.logs) || {};
    Object.keys(logs).forEach((d) => {
      if (/^\d{4}-\d{2}-\d{2}$/.test(d)) {
        set.add(d);
        if (d < minDate) minDate = d;
      }
    });
    // Build continuous range from minDate to todayStr
    const out = [];
    let cur = minDate;
    let guard = 0;
    while (cur <= todayStr && guard < 1500) {
      out.push(cur);
      cur = addDays(cur, 1);
      guard++;
    }
    return out;
  }

  function getLevelForXp(xp) {
    let cur = LEVELS[0];
    let next = LEVELS[1] || null;
    for (let i = 0; i < LEVELS.length; i++) {
      if (xp >= LEVELS[i].minXp) {
        cur = LEVELS[i];
        next = LEVELS[i + 1] || null;
      }
    }
    const span = next ? (next.minXp - cur.minXp) : 1;
    const progress = next ? Math.min(1, Math.max(0, (xp - cur.minXp) / span)) : 1;
    return {
      name: cur.name,
      minXp: cur.minXp,
      nextName: next ? next.name : null,
      nextMinXp: next ? next.minXp : null,
      xpToNext: next ? Math.max(0, next.minXp - xp) : 0,
      progress
    };
  }

  function getMonthlyGoalProgress(goal, data, monthKey, lectureDatesMap) {
    if (!goal || !goal.title) return { current: 0, target: 1, pct: 0, done: false };
    if (goal.type === 'yesno') {
      const done = Boolean(goal.doneAt);
      return { current: done ? 1 : 0, target: 1, pct: done ? 100 : 0, done };
    }
    if (goal.type === 'habit' && goal.habitId) {
      const target = Math.max(1, Number(goal.target) || 1);
      const habit = (data.habits || []).find((h) => h.id === goal.habitId);
      let count = 0;
      if (habit) {
        const logs = data.logs || {};
        Object.keys(logs).forEach((d) => {
          if (d.slice(0, 7) !== monthKey) return;
          const entry = getEffectiveHabitLog(habit, d, logs, lectureDatesMap);
          if (isPositiveStatus(entry.status)) count++;
        });
      }
      const done = count >= target;
      return { current: count, target, pct: Math.min(100, Math.round((count / target) * 100)), done };
    }
    // number
    const target = Math.max(1, Number(goal.target) || 1);
    const current = Math.max(0, Number(goal.progress) || 0);
    const done = current >= target || Boolean(goal.doneAt);
    return { current, target, pct: Math.min(100, Math.round((current / target) * 100)), done };
  }

  /**
   * Computes all Growth stats from logs & monthly goals (no driftable stored counters).
   */
  function computeStats(data, todayStr, lectureDatesMap) {
    const safeData = data || { habits: [], logs: {}, monthly: {} };
    const habits = Array.isArray(safeData.habits) ? safeData.habits : [];
    const logs = safeData.logs || {};
    const dates = collectAllDates(safeData, todayStr);

    let xp = 0;
    let totalTicks = 0;
    let completeDays = 0;
    let comebacks = 0;
    let currentStreak = 0;
    let bestStreak = 0;
    let shields = 0;
    let earnedShieldTotal = 0;
    let completeCounterForShield = 0;
    let wakeRow = 0;
    let bestWakeRow = 0;

    const daySummaries = {};
    let prevDayMissed = false;
    let hadAnyActivityBefore = false;

    for (let i = 0; i < dates.length; i++) {
      const d = dates[i];
      const scheduled = habits.filter((h) => isHabitScheduledOnDate(h, d));
      if (scheduled.length === 0) {
        daySummaries[d] = { scheduled: 0, positive: 0, done: 0, tiny: 0, late: 0, complete: false, shielded: false };
        continue;
      }

      let pos = 0;
      let doneCnt = 0;
      let tinyCnt = 0;
      let lateCnt = 0;
      let dayXp = 0;

      for (let j = 0; j < scheduled.length; j++) {
        const h = scheduled[j];
        const entry = getEffectiveHabitLog(h, d, logs, lectureDatesMap);
        if (entry.status === 'done') {
          pos++;
          doneCnt++;
          totalTicks++;
          dayXp += 10;
        } else if (entry.status === 'tiny') {
          pos++;
          tinyCnt++;
          totalTicks++;
          dayXp += 6;
        } else if (entry.status === 'late') {
          lateCnt++;
          totalTicks++;
        }

        if (h.id === 'wake') {
          if (entry.status === 'done') {
            wakeRow++;
            if (wakeRow > bestWakeRow) bestWakeRow = wakeRow;
          } else if (d < todayStr) {
            wakeRow = 0;
          }
        }
      }

      const isComplete = pos === scheduled.length && scheduled.length > 0;
      if (isComplete) {
        dayXp += 15;
        completeDays++;
        completeCounterForShield++;
        if (completeCounterForShield % 7 === 0) {
          earnedShieldTotal++;
          if (shields < 2) shields++;
        }
      }

      if (pos > 0 && prevDayMissed && hadAnyActivityBefore) {
        dayXp += 5;
        comebacks++;
      }

      let shielded = false;
      if (d < todayStr) {
        if (pos === 0) {
          if (currentStreak > 0 && shields > 0) {
            shields--;
            shielded = true;
            // Streak preserved by shield
          } else {
            currentStreak = 0;
          }
          prevDayMissed = true;
        } else {
          currentStreak++;
          if (currentStreak > bestStreak) bestStreak = currentStreak;
          prevDayMissed = false;
          hadAnyActivityBefore = true;
        }
      } else if (d === todayStr) {
        if (pos > 0) {
          currentStreak++;
          if (currentStreak > bestStreak) bestStreak = currentStreak;
        }
      }

      xp += dayXp;
      daySummaries[d] = {
        scheduled: scheduled.length,
        positive: pos,
        done: doneCnt,
        tiny: tinyCnt,
        late: lateCnt,
        complete: isComplete,
        shielded,
        xp: dayXp
      };
    }

    // Monthly goal XP
    let anyAllThreeMonth = false;
    const monthly = safeData.monthly || {};
    Object.keys(monthly).forEach((mKey) => {
      const slots = Array.isArray(monthly[mKey]) ? monthly[mKey] : [];
      let doneInMonth = 0;
      for (let s = 0; s < 3; s++) {
        const g = slots[s];
        if (!g || !g.title) continue;
        const prog = getMonthlyGoalProgress(g, safeData, mKey, lectureDatesMap);
        if (prog.done) {
          xp += 100;
          doneInMonth++;
        }
      }
      if (doneInMonth === 3) {
        xp += 150;
        anyAllThreeMonth = true;
      }
    });

    const todaySummary = daySummaries[todayStr] || { scheduled: 0, positive: 0, done: 0, tiny: 0, late: 0, complete: false, shielded: false };
    const yesterdayStr = addDays(todayStr, -1);
    const yestSummary = daySummaries[yesterdayStr] || { scheduled: 0, positive: 0 };

    // Consecutive missed days ending yesterday
    let missedDaysBeforeToday = 0;
    let cursor = yesterdayStr;
    for (let k = 0; k < 30; k++) {
      const sum = daySummaries[cursor];
      if (!sum) break;
      if (sum.scheduled === 0) {
        cursor = addDays(cursor, -1);
        continue;
      }
      if (sum.positive === 0 && !sum.shielded) {
        missedDaysBeforeToday++;
        cursor = addDays(cursor, -1);
      } else {
        break;
      }
    }

    const badges = {
      first_tick: totalTicks > 0,
      complete_7: completeDays >= 7,
      complete_30: completeDays >= 30,
      wake_5_row: bestWakeRow >= 5,
      first_comeback: comebacks >= 1,
      monthly_all_3: anyAllThreeMonth
    };

    const level = getLevelForXp(xp);

    return {
      xp,
      level,
      currentStreak,
      bestStreak,
      shields,
      earnedShieldTotal,
      completeDays,
      totalTicks,
      comebacks,
      todaySummary,
      yestSummary,
      missedDaysBeforeToday,
      daySummaries,
      badges
    };
  }

  function computeHabitStreak(habit, data, todayStr, lectureDatesMap) {
    if (!habit) return 0;
    const logs = (data && data.logs) || {};
    let streak = 0;
    let cur = todayStr;
    const todayEntry = getEffectiveHabitLog(habit, todayStr, logs, lectureDatesMap);
    if (isHabitScheduledOnDate(habit, todayStr) && isPositiveStatus(todayEntry.status)) {
      streak++;
    }
    cur = addDays(todayStr, -1);
    for (let i = 0; i < 365; i++) {
      if (habit.startDate && cur < habit.startDate) break;
      if (!isHabitScheduledOnDate(habit, cur)) {
        cur = addDays(cur, -1);
        continue;
      }
      const e = getEffectiveHabitLog(habit, cur, logs, lectureDatesMap);
      if (isPositiveStatus(e.status)) {
        streak++;
        cur = addDays(cur, -1);
      } else {
        break;
      }
    }
    return streak;
  }

  function computeInsights(data, todayStr, lectureDatesMap) {
    const habits = (data && data.habits) || [];
    const logs = (data && data.logs) || {};
    const trend30 = [];
    const weekdayBuckets = [0, 0, 0, 0, 0, 0, 0].map(() => ({ pos: 0, sched: 0 }));

    let wakeSum = 0, wakeCnt = 0;
    let sleepSum = 0, sleepCnt = 0;

    for (let i = 29; i >= 0; i--) {
      const d = addDays(todayStr, -i);
      const dow = getDayOfWeek(d);
      const sched = habits.filter((h) => isHabitScheduledOnDate(h, d));
      let pos = 0;
      for (let j = 0; j < sched.length; j++) {
        const h = sched[j];
        const e = getEffectiveHabitLog(h, d, logs, lectureDatesMap);
        if (isPositiveStatus(e.status)) pos++;
        if (h.id === 'wake' && e.value && /^\d{1,2}:\d{2}$/.test(e.value)) {
          const m = parseHHMMToMins(e.value, false);
          if (m !== null) { wakeSum += m; wakeCnt++; }
        }
        if (h.id === 'sleep' && e.value && /^\d{1,2}:\d{2}$/.test(e.value)) {
          const m = parseHHMMToMins(e.value, true);
          if (m !== null) { sleepSum += m; sleepCnt++; }
        }
      }
      weekdayBuckets[dow].pos += pos;
      weekdayBuckets[dow].sched += sched.length;
      trend30.push({ date: d, pct: sched.length ? Math.round((pos / sched.length) * 100) : 0, pos, sched: sched.length });
    }

    const byHabit = habits.filter((h) => !h.archivedFrom).map((h) => {
      let sched = 0, pos = 0;
      for (let i = 29; i >= 0; i--) {
        const d = addDays(todayStr, -i);
        if (!isHabitScheduledOnDate(h, d)) continue;
        sched++;
        if (isPositiveStatus(getEffectiveHabitLog(h, d, logs, lectureDatesMap).status)) pos++;
      }
      return { id: h.id, title: h.title, pct: sched ? Math.round((pos / sched) * 100) : 0, pos, sched };
    });

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    let bestWeekday = null;
    let bestPct = -1;
    for (let w = 0; w < 7; w++) {
      const b = weekdayBuckets[w];
      if (b.sched > 0) {
        const p = Math.round((b.pos / b.sched) * 100);
        if (p > bestPct) { bestPct = p; bestWeekday = { name: dayNames[w], pct: p }; }
      }
    }

    const fmtAvg = (mins) => {
      const m = Math.round(mins) % (24 * 60);
      return formatTime12h(`${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`);
    };

    return {
      trend30,
      byHabit,
      bestWeekday,
      avgWake: wakeCnt > 0 ? fmtAvg(wakeSum / wakeCnt) : '—',
      avgSleep: sleepCnt > 0 ? fmtAvg(sleepSum / sleepCnt) : '—'
    };
  }

  return {
    LEVELS,
    BADGE_DEFS,
    formatDateLocal,
    parseDateLocal,
    addDays,
    getGrowthDate,
    getMonthKey,
    getDayOfWeek,
    getDayTheme,
    isHabitScheduledOnDate,
    evaluateTimeCutoff,
    formatTimeFromDate,
    formatTime12h,
    getEffectiveHabitLog,
    getMonthlyGoalProgress,
    computeStats,
    computeHabitStreak,
    computeInsights
  };
}));
