/**
 * growth_engine.js - Pure functions for Nandini's Growth Quest
 * Dates (4:00 AM rollover), day themes, time-cutoffs, streaks, XP, levels, shields, badges, insights.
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
    { id: 'first_tick',     title: 'First Sprout',     desc: 'Complete your very first quest', target: 1 },
    { id: 'complete_7',     title: '7 Complete Days',  desc: 'Close all scheduled rings on 7 days', target: 7 },
    { id: 'complete_30',    title: '30 Complete Days', desc: 'Close all scheduled rings on 30 days', target: 30 },
    { id: 'wake_5_row',     title: '5 Early Mornings', desc: 'Wake up on time 5 scheduled days in a row', target: 5 },
    { id: 'first_comeback', title: 'Bounce Back',      desc: 'Return after a missed day', target: 1 },
    { id: 'monthly_all_3',  title: 'Monthly Trio',     desc: 'Complete all 3 summits in a month', target: 3 }
  ];

  const MASTERY_RANKS = [
    { name: 'Novice', min: 0 },
    { name: 'Bronze', min: 7 },
    { name: 'Silver', min: 21 },
    { name: 'Gold',   min: 50 },
    { name: 'Legend', min: 100 }
  ];

  const MILESTONES = [
    { id: 'w05',  label: '½ Week',      days: 4 },
    { id: 'w1',   label: '1 Week',      days: 7 },
    { id: 'w15',  label: '1.5 Weeks',   days: 11 },
    { id: 'w2',   label: '2 Weeks',     days: 14 },
    { id: 'w25',  label: '2.5 Weeks',   days: 18 },
    { id: 'w3',   label: '3 Weeks',     days: 21 },
    { id: 'm085', label: '3.5 Weeks',   days: 26 },
    { id: 'm1',   label: '1 Month',     days: 30 },
    { id: 'm125', label: '1.25 Mo',     days: 38 },
    { id: 'm15',  label: '1.5 Months',  days: 45 },
    { id: 'm175', label: '1.75 Mo',     days: 53 },
    { id: 'm2',   label: '2 Months',    days: 60 },
    { id: 'm225', label: '2.25 Mo',     days: 68 },
    { id: 'm25',  label: '2.5 Months',  days: 75 },
    { id: 'm275', label: '2.75 Mo',     days: 83 },
    { id: 'm3',   label: '3 Months',    days: 90 }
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
    const mk = String(dateStr || '').slice(0, 7);
    if (Array.isArray(habit.removedMonths) && habit.removedMonths.indexOf(mk) !== -1) return false;
    if (habit.startDate && dateStr < habit.startDate) return false;
    if (habit.deletedAt && dateStr >= habit.deletedAt) return false;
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
    if (isEveningCutoff && h < 4) h += 24;
    return h * 60 + min;
  }

  function computeDefaultGraceTime(targetHHMM) {
    const mins = parseHHMMToMins(targetHHMM, false);
    if (mins === null) return '06:00';
    const next = (mins + 30) % (24 * 60);
    return `${pad2(Math.floor(next / 60))}:${pad2(next % 60)}`;
  }

  function isEveningTimeHabit(habit) {
    if (!habit || habit.type !== 'time') return false;
    const mins = parseHHMMToMins(habit.target || '', false);
    return mins !== null && mins >= 18 * 60;
  }

  function isTimeHabitLocked(habit, nowInput) {
    if (!isEveningTimeHabit(habit)) return false;
    const d = nowInput instanceof Date ? nowInput : (nowInput ? new Date(nowInput) : new Date());
    const h = d.getHours();
    // Evening bedtime/cutoff logging opens at 7:00 PM (19:00) through 3:59 AM of that Growth day
    return h >= 4 && h < 19;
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
    const tinyStr = habit.tinyTarget || computeDefaultGraceTime(targetStr);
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

  function getAutoMathsCount(dateStr, aptLogsMap) {
    if (!aptLogsMap || typeof aptLogsMap !== 'object') return 0;
    const entry = aptLogsMap[dateStr];
    return entry && Number(entry.count) ? Number(entry.count) : 0;
  }

  function getEffectiveHabitLog(habit, dateStr, logsMap, lectureDatesMap, aptLogsMap) {
    if (habit && habit.autoType === 'lectures') {
      const target = Number(habit.target) || 2.5;
      const count = getAutoLectureCount(dateStr, lectureDatesMap);
      if (count >= target) return { status: 'done', value: count, auto: true };
      if (count >= 1) return { status: 'tiny', value: count, auto: true };
      return { status: 'none', value: count, auto: true };
    }
    if (habit && habit.autoType === 'maths') {
      const target = Number(habit.target) || 5;
      const count = getAutoMathsCount(dateStr, aptLogsMap);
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
    let minDate = todayStr;
    const habits = Array.isArray(data && data.habits) ? data.habits : [];
    for (let i = 0; i < habits.length; i++) {
      if (habits[i] && habits[i].startDate && habits[i].startDate < minDate) {
        minDate = habits[i].startDate;
      }
    }
    const logs = (data && data.logs) || {};
    Object.keys(logs).forEach((d) => {
      if (/^\d{4}-\d{2}-\d{2}$/.test(d) && d < minDate) {
        minDate = d;
      }
    });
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

  function getMasteryForCount(totalCompletions) {
    let cur = MASTERY_RANKS[0];
    let next = MASTERY_RANKS[1] || null;
    for (let i = 0; i < MASTERY_RANKS.length; i++) {
      if (totalCompletions >= MASTERY_RANKS[i].min) {
        cur = MASTERY_RANKS[i];
        next = MASTERY_RANKS[i + 1] || null;
      }
    }
    return {
      name: cur.name,
      count: totalCompletions,
      nextName: next ? next.name : null,
      toNext: next ? Math.max(0, next.min - totalCompletions) : 0
    };
  }

  function getMonthlyGoalProgress(goal, data, monthKey, lectureDatesMap, aptLogsMap) {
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
          const entry = getEffectiveHabitLog(habit, d, logs, lectureDatesMap, aptLogsMap);
          if (isPositiveStatus(entry.status)) count++;
        });
      }
      const done = count >= target;
      return { current: count, target, pct: Math.min(100, Math.round((count / target) * 100)), done };
    }
    const target = Math.max(1, Number(goal.target) || 1);
    const current = Math.max(0, Number(goal.progress) || 0);
    const done = current >= target || Boolean(goal.doneAt);
    return { current, target, pct: Math.min(100, Math.round((current / target) * 100)), done };
  }

  function computeStats(data, todayStr, lectureDatesMap, aptLogsMap) {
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

    const habitTotalCompletions = {};
    habits.forEach((h) => { if (h) habitTotalCompletions[h.id] = 0; });

    const daySummaries = {};
    let prevDayMissed = false;
    let hadAnyActivityBefore = false;

    for (let i = 0; i < dates.length; i++) {
      const d = dates[i];
      const scheduled = habits.filter((h) => isHabitScheduledOnDate(h, d));
      if (scheduled.length === 0) {
        daySummaries[d] = { scheduled: 0, positive: 0, done: 0, tiny: 0, late: 0, complete: false, shielded: false, xp: 0 };
        continue;
      }

      let pos = 0;
      let doneCnt = 0;
      let tinyCnt = 0;
      let lateCnt = 0;
      let dayXp = 0;

      for (let j = 0; j < scheduled.length; j++) {
        const h = scheduled[j];
        const entry = getEffectiveHabitLog(h, d, logs, lectureDatesMap, aptLogsMap);
        if (entry.status === 'done') {
          pos++;
          doneCnt++;
          totalTicks++;
          dayXp += 10;
          habitTotalCompletions[h.id] = (habitTotalCompletions[h.id] || 0) + 1;
        } else if (entry.status === 'tiny') {
          pos++;
          tinyCnt++;
          totalTicks++;
          dayXp += 6;
          habitTotalCompletions[h.id] = (habitTotalCompletions[h.id] || 0) + 1;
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

    let anyAllThreeMonth = false;
    let maxMonthlyDone = 0;
    const monthly = safeData.monthly || {};
    Object.keys(monthly).forEach((mKey) => {
      const slots = Array.isArray(monthly[mKey]) ? monthly[mKey] : [];
      let doneInMonth = 0;
      for (let s = 0; s < 3; s++) {
        const g = slots[s];
        if (!g || !g.title) continue;
        const prog = getMonthlyGoalProgress(g, safeData, mKey, lectureDatesMap, aptLogsMap);
        if (prog.done) {
          xp += 100;
          doneInMonth++;
        }
      }
      if (doneInMonth > maxMonthlyDone) maxMonthlyDone = doneInMonth;
      if (doneInMonth === 3) {
        xp += 150;
        anyAllThreeMonth = true;
      }
    });

    const todaySummary = daySummaries[todayStr] || { scheduled: 0, positive: 0, done: 0, tiny: 0, late: 0, complete: false, shielded: false, xp: 0 };
    const yesterdayStr = addDays(todayStr, -1);
    const yestSummary = daySummaries[yesterdayStr] || { scheduled: 0, positive: 0 };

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

    const badgeProgress = {
      first_tick: Math.min(1, totalTicks),
      complete_7: Math.min(7, completeDays),
      complete_30: Math.min(30, completeDays),
      wake_5_row: Math.min(5, bestWakeRow),
      first_comeback: Math.min(1, comebacks),
      monthly_all_3: Math.min(3, maxMonthlyDone)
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
      badges,
      badgeProgress,
      habitTotalCompletions
    };
  }

  function computeHabitStreak(habit, data, todayStr, lectureDatesMap, aptLogsMap) {
    if (!habit) return 0;
    const logs = (data && data.logs) || {};
    let streak = 0;
    let cur = todayStr;
    const todayEntry = getEffectiveHabitLog(habit, todayStr, logs, lectureDatesMap, aptLogsMap);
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
      const e = getEffectiveHabitLog(habit, cur, logs, lectureDatesMap, aptLogsMap);
      if (isPositiveStatus(e.status)) {
        streak++;
        cur = addDays(cur, -1);
      } else {
        break;
      }
    }
    return streak;
  }

  function computeHabitBestStreak(habit, data, todayStr, lectureDatesMap, aptLogsMap) {
    if (!habit) return 0;
    const logs = (data && data.logs) || {};
    const curStreak = computeHabitStreak(habit, data, todayStr, lectureDatesMap, aptLogsMap);
    const start = habit.startDate || addDays(todayStr, -120);
    let d = start > todayStr ? todayStr : start;
    let best = curStreak;
    let run = 0;
    for (let i = 0; i < 366 && d <= todayStr; i++) {
      if (isHabitScheduledOnDate(habit, d)) {
        const e = getEffectiveHabitLog(habit, d, logs, lectureDatesMap, aptLogsMap);
        if (isPositiveStatus(e.status)) {
          run++;
          if (run > best) best = run;
        } else {
          run = 0;
        }
      }
      d = addDays(d, 1);
    }
    return best;
  }

  function computeInsights(data, todayStr, lectureDatesMap, aptLogsMap) {
    const habits = (data && data.habits) || [];
    const logs = (data && data.logs) || {};
    const trend30 = [];
    const weekdayBuckets = [0, 0, 0, 0, 0, 0, 0].map(() => ({ pos: 0, sched: 0 }));

    let wakeSum = 0, wakeCnt = 0;
    let sleepSum = 0, sleepCnt = 0;
    let totalPositive = 0;

    for (let i = 29; i >= 0; i--) {
      const d = addDays(todayStr, -i);
      const dow = getDayOfWeek(d);
      const sched = habits.filter((h) => isHabitScheduledOnDate(h, d));
      let pos = 0;
      for (let j = 0; j < sched.length; j++) {
        const h = sched[j];
        const e = getEffectiveHabitLog(h, d, logs, lectureDatesMap, aptLogsMap);
        if (isPositiveStatus(e.status)) {
          pos++;
          totalPositive++;
        }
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

    const byHabit = habits.filter((h) => !h.archivedFrom && !h.deletedAt).map((h) => {
      let sched = 0, pos = 0;
      for (let i = 29; i >= 0; i--) {
        const d = addDays(todayStr, -i);
        if (!isHabitScheduledOnDate(h, d)) continue;
        sched++;
        if (isPositiveStatus(getEffectiveHabitLog(h, d, logs, lectureDatesMap, aptLogsMap).status)) pos++;
      }
      return { id: h.id, title: h.title, category: h.category || '', pct: sched ? Math.round((pos / sched) * 100) : 0, pos, sched };
    });

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    let bestWeekday = null;
    let bestPct = -1;
    if (totalPositive > 0) {
      for (let w = 0; w < 7; w++) {
        const b = weekdayBuckets[w];
        if (b.sched > 0 && b.pos > 0) {
          const p = Math.round((b.pos / b.sched) * 100);
          if (p > bestPct) { bestPct = p; bestWeekday = { name: dayNames[w], pct: p }; }
        }
      }
    }

    const fmtAvg = (mins) => {
      const m = Math.round(mins) % (24 * 60);
      return formatTime12h(`${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`);
    };

    return {
      totalPositive,
      trend30,
      byHabit,
      bestWeekday,
      avgWake: wakeCnt > 0 ? fmtAvg(wakeSum / wakeCnt) : '—',
      avgSleep: sleepCnt > 0 ? fmtAvg(sleepSum / sleepCnt) : '—'
    };
  }

  /**
   * Splits [startMins, endMins) across midnight if endMins < startMins.
   * Rejects zero-length (startMins === endMins).
   */
  function splitBlockAcrossMidnight(dateStr, startMins, endMins) {
    const s = Math.max(0, Math.min(1440, Math.round(Number(startMins) || 0)));
    const e = Math.max(0, Math.min(1440, Math.round(Number(endMins) || 0)));
    if (s === e) return [];
    if (e > s) return [{ date: dateStr, start: s, end: e }];
    const out = [];
    if (s < 1440) out.push({ date: dateStr, start: s, end: 1440 });
    if (e > 0) out.push({ date: addDays(dateStr, 1), start: 0, end: e });
    return out;
  }

  function getDayWithFocusSessions(dayObj, dateStr, focusSessions) {
    const base = (dayObj && typeof dayObj === 'object') ? dayObj : { blocks: {}, mood: null };
    const list = Array.isArray(focusSessions) ? focusSessions : [];
    if (!list.length) return base;
    const p = String(dateStr || '').split('-').map(Number);
    if (p.length !== 3) return base;
    const dayStartMs = new Date(p[0], p[1] - 1, p[2], 0, 0, 0, 0).getTime();
    const dayEndMs = new Date(p[0], p[1] - 1, p[2], 24, 0, 0, 0).getTime();

    const manual = getActiveBlocks(base);
    const mergedBlocks = Object.assign({}, base.blocks || {});

    for (let i = 0; i < list.length; i++) {
      const s = list[i];
      if (!s || s.deletedAt) continue;
      const st = Number(s.start) || 0;
      const en = Number(s.end) || 0;
      if (en <= st || en <= dayStartMs || st >= dayEndMs) continue;

      const segStart = Math.max(0, Math.floor((Math.max(st, dayStartMs) - dayStartMs) / 60000));
      const segEnd = Math.min(1440, Math.ceil((Math.min(en, dayEndMs) - dayStartMs) / 60000));
      if (segEnd <= segStart) continue;

      // Carve out any intervals already covered by manual blocks so time is never double-counted
      let free = [[segStart, segEnd]];
      for (let j = 0; j < manual.length; j++) {
        const mb = manual[j];
        if (mb.end <= segStart || mb.start >= segEnd) continue;
        const nextFree = [];
        for (let k = 0; k < free.length; k++) {
          const [a, b] = free[k];
          if (mb.end <= a || mb.start >= b) nextFree.push([a, b]);
          else {
            if (mb.start > a) nextFree.push([a, mb.start]);
            if (mb.end < b) nextFree.push([mb.end, b]);
          }
        }
        free = nextFree;
        if (!free.length) break;
      }

      for (let k = 0; k < free.length; k++) {
        const [a, b] = free[k];
        if (b - a < 1) continue;
        const bid = `auto_ft_${s.id || i}_${k}`;
        mergedBlocks[bid] = {
          start: a,
          end: b,
          kind: 'productive',
          label: 'Study',
          tag: null,
          habitId: null,
          screen: false,
          autoFromTimer: true
        };
      }
    }

    return { mood: base.mood || null, blocks: mergedBlocks };
  }

  function getActiveBlocks(dayObj) {
    const map = (dayObj && dayObj.blocks) || {};
    return Object.keys(map)
      .map((id) => Object.assign({ id }, map[id]))
      .filter((b) => b && !b.deletedAt && b.end > b.start)
      .sort((a, b) => a.start - b.start);
  }

  function findOverlaps(dayObj, startMins, endMins, excludeId) {
    return getActiveBlocks(dayObj).filter((b) => b.id !== excludeId && b.start < endMins && b.end > startMins);
  }

  function computeDay24hStats(dayObj) {
    const blocks = getActiveBlocks(dayObj);
    let productiveMins = 0;
    let wastedMins = 0;
    let importantLostMins = 0;
    let sleepMins = 0;
    let screenMins = 0;
    const byTag = {};

    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      const dur = Math.max(0, b.end - b.start);
      if (b.kind === 'productive') productiveMins += dur;
      else if (b.kind === 'wasted') wastedMins += dur;
      else if (b.kind === 'important_lost') importantLostMins += dur;
      else if (b.kind === 'sleep') sleepMins += dur;
      if (b.screen) screenMins += dur;
      if (b.tag) byTag[b.tag] = (byTag[b.tag] || 0) + dur;
    }

    const gaps = [];
    let cursor = 0;
    for (let i = 0; i < blocks.length; i++) {
      if (blocks[i].start > cursor) {
        gaps.push({ start: cursor, end: blocks[i].start, mins: blocks[i].start - cursor });
      }
      cursor = Math.max(cursor, blocks[i].end);
    }
    if (cursor < 1440) gaps.push({ start: cursor, end: 1440, mins: 1440 - cursor });

    const loggedMins = productiveMins + wastedMins + importantLostMins + sleepMins;
    return {
      blocks,
      gaps,
      productiveMins,
      wastedMins,
      importantLostMins,
      sleepMins,
      screenMins,
      loggedMins,
      unloggedMins: Math.max(0, 1440 - loggedMins),
      byTag
    };
  }

  function formatMinsDuration(mins) {
    const m = Math.max(0, Math.round(mins));
    const h = Math.floor(m / 60);
    const rem = m % 60;
    if (h === 0) return `${rem}m`;
    if (rem === 0) return `${h}h`;
    return `${h}h ${rem}m`;
  }

  function formatMinsHHMM(mins) {
    const m = Math.max(0, Math.min(1440, Math.round(mins)));
    const h = Math.floor(m / 60) % 24;
    const min = m % 60;
    return `${pad2(h)}:${pad2(min)}`;
  }

  function findPeakWastedWindow(data, monthKey, daysInMonth) {
    const hourBuckets = new Array(24).fill(0);
    const days = (data && data.days) || {};
    let loggedDaysCount = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      const dStr = `${monthKey}-${pad2(d)}`;
      const blocks = getActiveBlocks(days[dStr]);
      if (blocks.length > 0) loggedDaysCount++;
      for (let i = 0; i < blocks.length; i++) {
        const b = blocks[i];
        if (b.kind !== 'wasted') continue;
        for (let h = 0; h < 24; h++) {
          const hs = h * 60;
          const he = hs + 60;
          const ov = Math.min(b.end, he) - Math.max(b.start, hs);
          if (ov > 0) hourBuckets[h] += ov;
        }
      }
    }
    if (loggedDaysCount < 7) return '';
    let bestH = -1;
    let bestVal = 0;
    for (let h = 0; h < 24; h++) {
      const pair = hourBuckets[h] + hourBuckets[(h + 1) % 24];
      if (pair > bestVal) { bestVal = pair; bestH = h; }
    }
    if (bestVal === 0 || bestH < 0) return '';
    const fmtH = (hr) => {
      const ampm = hr >= 12 ? 'PM' : 'AM';
      const h12 = hr % 12 === 0 ? 12 : hr % 12;
      return `${h12} ${ampm}`;
    };
    return `Most time slips away between ${fmtH(bestH)} and ${fmtH((bestH + 2) % 24)}.`;
  }

  return {
    LEVELS,
    BADGE_DEFS,
    MASTERY_RANKS,
    MILESTONES,
    getDayWithFocusSessions,
    formatDateLocal,
    parseDateLocal,
    addDays,
    getGrowthDate,
    getMonthKey,
    getDayOfWeek,
    getDayTheme,
    isHabitScheduledOnDate,
    parseHHMMToMins,
    computeDefaultGraceTime,
    isEveningTimeHabit,
    isTimeHabitLocked,
    evaluateTimeCutoff,
    formatTimeFromDate,
    formatTime12h,
    getEffectiveHabitLog,
    getMasteryForCount,
    getMonthlyGoalProgress,
    computeStats,
    computeHabitStreak,
    computeHabitBestStreak,
    computeInsights,
    splitBlockAcrossMidnight,
    getActiveBlocks,
    findOverlaps,
    computeDay24hStats,
    formatMinsDuration,
    formatMinsHHMM,
    findPeakWastedWindow
  };
}));
