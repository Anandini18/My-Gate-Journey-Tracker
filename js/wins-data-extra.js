/* ==========================================================================
   wins-data-extra.js - 300 Additional GATE CSE Wins (w101 .. w400)
   Calibrated dynamically against runtime COURSE_DATA totals.
   ========================================================================== */

(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = factory(root);
  } else {
    const mod = factory(root);
    root.GATE_WINS_EXTRA = mod.EXTRA_WINS;
    root.GATE_WINS_TOTALS = mod.RUNTIME_TOTALS;
  }
}(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  const XP_BY_TIER = {
    common: 10,
    uncommon: 25,
    rare: 50,
    epic: 100,
    legendary: 250
  };

  function getRuntimeTotals() {
    const courses = (root && root.COURSE_DATA && Array.isArray(root.COURSE_DATA.courses))
      ? root.COURSE_DATA.courses
      : [];

    if (courses.length === 0) {
      return {
        totalLectures: 641,
        totalChapters: 65,
        totalHours: 940,
        subjectCount: 11,
        subjects: [
          { id: '5', name: 'Discrete Maths', lectures: 50, chapters: 6, hours: 94 },
          { id: '45', name: 'C, DS & ALGO', lectures: 134, chapters: 14, hours: 199 },
          { id: '35', name: 'Theory of Computation', lectures: 43, chapters: 4, hours: 85 },
          { id: '74', name: 'Aptitude', lectures: 43, chapters: 9, hours: 50 },
          { id: '36', name: 'Digital Logic', lectures: 46, chapters: 5, hours: 79 },
          { id: '37', name: 'Computer Networks', lectures: 67, chapters: 6, hours: 86 },
          { id: '38', name: 'Operating Systems', lectures: 81, chapters: 5, hours: 92 },
          { id: '67', name: 'Databases (DBMS)', lectures: 50, chapters: 6, hours: 82 },
          { id: '86', name: 'Compiler Design', lectures: 45, chapters: 8, hours: 58 },
          { id: '118', name: 'Computer Architecture (CAO)', lectures: 60, chapters: 10, hours: 81 },
          { id: '141', name: 'Engineering Mathematics', lectures: 33, chapters: 3, hours: 42 }
        ]
      };
    }

    let totalLectures = 0;
    let totalChapters = 0;
    let totalSecs = 0;
    const subjects = courses.map(c => {
      const nonSylCh = (c.chapters || []).filter(ch => !(ch.name || '').toLowerCase().includes('syllabus'));
      const vids = c.videos || [];
      const secs = vids.reduce((acc, v) => acc + (Number(v.duration_in_secs) || 0), 0);
      totalLectures += vids.length;
      totalChapters += Math.max(1, nonSylCh.length);
      totalSecs += secs;
      return {
        id: String(c.id),
        name: c.cleanName || c.displayName || c.name,
        lectures: vids.length,
        chapters: Math.max(1, nonSylCh.length),
        hours: Math.max(1, Math.round(secs / 3600))
      };
    });

    return {
      totalLectures: Math.max(100, totalLectures),
      totalChapters: Math.max(10, totalChapters),
      totalHours: Math.max(100, Math.floor(totalSecs / 3600)),
      subjectCount: subjects.length,
      subjects
    };
  }

  const RUNTIME_TOTALS = getRuntimeTotals();

  const SUBJECT_ICON_MAP = {
    '5': 'network',
    '45': 'binary',
    '35': 'automaton',
    '74': 'sigma',
    '36': 'logic-gate',
    '37': 'network',
    '38': 'cpu',
    '67': 'database',
    '86': 'braces',
    '118': 'cpu',
    '141': 'function'
  };

  let seq = 101;
  function makeWin({ category, tier, title, desc, icon, metric, target, maxTarget, check, progress }) {
    const id = 'w' + seq++;
    const safeTarget = typeof maxTarget === 'number' ? Math.min(target, maxTarget) : target;
    return {
      id,
      category,
      tier,
      title,
      desc,
      hint: desc.replace(/\d+/g, 'target').slice(0, 58),
      icon: icon || 'star',
      metric: metric || id,
      target: safeTarget,
      xp: XP_BY_TIER[tier] || 10,
      check: check || function (stats) {
        return Number(stats[metric] || 0) >= safeTarget;
      },
      progress: progress || function (stats) {
        const val = Math.max(0, Number(stats[metric] || 0));
        return { value: Math.min(safeTarget, val), target: safeTarget };
      }
    };
  }

  const EXTRA_WINS = [];

  // 1. LECTURES WATCHED (40 wins: 15 common, 11 uncommon, 8 rare, 4 epic, 2 legendary)
  (function buildLectures() {
    const maxL = RUNTIME_TOTALS.totalLectures;
    const rawTargets = [
      2, 3, 7, 15, 20, 30, 40, 60, 70, 80, 90, 111, 120, 130, 140,
      160, 175, 190, 210, 222, 240, 260, 275, 290, 315, 333,
      360, 380, 410, 444, 465, 490, 520, 540,
      555, 575, 595, Math.round(maxL * 0.92),
      Math.max(1, maxL - 10), maxL
    ];
    const tiers = [
      ...Array(15).fill('common'),
      ...Array(11).fill('uncommon'),
      ...Array(8).fill('rare'),
      ...Array(4).fill('epic'),
      ...Array(2).fill('legendary')
    ];
    const names = [
      'Spark Ignited', 'Hat-Trick Viewer', 'Lucky Seven', 'Fifteen Forward', 'Score of Lectures',
      'Thirty Strong', 'Forty & Focused', 'Sixty Sprint', 'Seventy Surge', 'Eighty Engine',
      'Ninety Climber', 'Triple-One Club', 'One-Twenty Mark', 'One-Thirty Stride', 'One-Forty Flow',
      'Quarter-Plus', 'One-Seventy-Five', 'Approaching Two Hundred', 'Two-Ten Trailblazer', 'Double-Two-Two',
      'Two-Forty Driver', 'Two-Sixty Builder', 'Two-Seventy-Five', 'Two-Ninety Runner', 'Halfway Overdrive',
      'Triple-Three Legend', 'Three-Sixty Scope', 'Three-Eighty Mastery', 'Four-Ten Force', 'Quad-Four-Four',
      'Four-Sixty-Five', 'Four-Ninety Titan', 'Five-Twenty Vanguard', 'Five-Forty Peak',
      'Triple-Five Ace', 'Five-Seventy-Five', 'Almost Complete', 'Ninety-Two Percent',
      'Final Ten Countdown', 'Complete Syllabus Viewer'
    ];
    const icons = ['seed', 'play-circle', 'play-circle', 'film', 'film', 'ladder', 'trending-up', 'rocket', 'crown'];
    const used = new Set();
    rawTargets.forEach((rawT, idx) => {
      let t = Math.min(maxL, rawT);
      while (used.has(t) && t > 1) t--;
      used.add(t);
      const tier = tiers[idx];
      EXTRA_WINS.push(makeWin({
        category: 'lectures',
        tier,
        title: names[idx],
        desc: `Watch ${t} total lectures.`,
        icon: icons[Math.min(icons.length - 1, Math.floor(idx / 5))],
        metric: 'completedLectures',
        target: t,
        maxTarget: maxL
      }));
    });
  })();

  // 2. LECTURE HOURS WATCHED (28 wins: 10 common, 8 uncommon, 5 rare, 3 epic, 2 legendary)
  (function buildHours() {
    const maxH = RUNTIME_TOTALS.totalHours;
    const rawTargets = [
      2, 6, 12, 18, 25, 35, 45, 60, 75, 90,
      110, 130, 160, 190, 220, 260, 300, 340,
      390, 440, 500, 560, 620,
      Math.round(maxH * 0.72), Math.round(maxH * 0.8), Math.round(maxH * 0.88),
      Math.round(maxH * 0.95), maxH
    ];
    const tiers = [
      ...Array(10).fill('common'),
      ...Array(8).fill('uncommon'),
      ...Array(5).fill('rare'),
      ...Array(3).fill('epic'),
      ...Array(2).fill('legendary')
    ];
    const names = [
      'Two-Hour Warmup', 'Six-Hour Start', 'Half-Day Scholar', 'Eighteen Hours', 'Quarter-Century Hours',
      'Thirty-Five Hours', 'Forty-Five Hours', 'Sixty-Hour Engine', 'Seventy-Five Hours', 'Ninety-Hour Club',
      'Centurion Plus Ten', 'One-Thirty Hours', 'Deep Dive 160', '190-Hour Grind', '220-Hour Milestone',
      '260-Hour Voyager', '300-Hour Spartan', '340-Hour Pillar',
      '390-Hour Architect', '440-Hour Veteran', '500-Hour Titan', '560-Hour Master', '620-Hour Sage',
      '72% Hours Mastery', '80% Hours Zenith', '88% Hours Summit',
      '95% Hours Sovereign', 'All Lecture Hours Completed'
    ];
    const used = new Set();
    rawTargets.forEach((rawT, idx) => {
      let t = Math.min(maxH, rawT);
      while (used.has(t) && t > 1) t--;
      used.add(t);
      const tier = tiers[idx];
      EXTRA_WINS.push(makeWin({
        category: 'hours',
        tier,
        title: names[idx],
        desc: `Watch ${t} hours of lecture content.`,
        icon: idx >= 23 ? 'hourglass' : (idx >= 12 ? 'stopwatch' : 'clock'),
        metric: 'completedHours',
        target: t,
        maxTarget: maxH
      }));
    });
  })();

  // 3. CHAPTERS COMPLETED (30 wins: 11 common, 9 uncommon, 5 rare, 3 epic, 2 legendary)
  (function buildChapters() {
    const maxC = RUNTIME_TOTALS.totalChapters;
    const rawTargets = [
      2, 4, 6, 7, 9, 11, 12, 13, 14, 16, 17,
      19, 21, 23, 25, 27, 29, 31, 33, 35,
      38, 42, 46, 50, 54,
      57, 60, 62,
      Math.max(1, maxC - 1), maxC
    ];
    const tiers = [
      ...Array(11).fill('common'),
      ...Array(9).fill('uncommon'),
      ...Array(5).fill('rare'),
      ...Array(3).fill('epic'),
      ...Array(2).fill('legendary')
    ];
    const names = [
      'Chapter Duo', 'Four Chapters Down', 'Half-Dozen Chapters', 'Seven Chapters', 'Nine Chapters',
      'Eleven Chapters', 'Dozen Done', 'Baker’s Dozen', 'Fourteen Strong', 'Sixteen Solid', 'Seventeen Cleared',
      'Nineteen Chapters', 'Twenty-One Chapters', 'Twenty-Three Chapters', 'Quarter-Hundred Chapters', 'Twenty-Seven Chapters',
      'Twenty-Nine Chapters', 'Thirty-One Chapters', 'Thirty-Three Chapters', 'Thirty-Five Chapters',
      'Thirty-Eight Chapters', 'Forty-Two Chapters', 'Forty-Six Chapters', 'Fifty-Chapter Fortress', 'Fifty-Four Chapters',
      'Fifty-Seven Chapters', 'Sixty-Chapter Legend', 'Sixty-Two Chapters',
      'Penultimate Chapter', 'Every Chapter Conquered'
    ];
    const used = new Set();
    rawTargets.forEach((rawT, idx) => {
      let t = Math.min(maxC, rawT);
      while (used.has(t) && t > 1) t--;
      used.add(t);
      EXTRA_WINS.push(makeWin({
        category: 'chapters',
        tier: tiers[idx],
        title: names[idx],
        desc: `Complete ${t} syllabus chapters.`,
        icon: idx >= 25 ? 'layers' : (idx >= 15 ? 'bookmark' : 'book-open'),
        metric: 'completedChaptersCount',
        target: t,
        maxTarget: maxC
      }));
    });
  })();

  // 4. SUBJECTS PER-SUBJECT & CROSS-SUBJECT (36 wins: 12 common, 11 uncommon, 8 rare, 4 epic, 1 legendary)
  (function buildSubjects() {
    const subs = RUNTIME_TOTALS.subjects.slice(0, 11);
    const subWins = [];
    // 11 * 3 = 33 per-subject wins: 11 common (first blood), 11 uncommon (50%), 8 rare + 3 epic (100%)
    subs.forEach((s, idx) => {
      const sIcon = SUBJECT_ICON_MAP[s.id] || 'brain';
      subWins.push(makeWin({
        category: 'subjects',
        tier: 'common',
        title: `${s.name}: First Blood`,
        desc: `Watch your first lecture in ${s.name}.`,
        icon: sIcon,
        metric: `sub_${s.id}_done`,
        target: 1,
        check: stats => (stats.subjectPercents && stats.subjectPercents[s.id] > 0) || false,
        progress: stats => {
          const pct = (stats.subjectPercents && stats.subjectPercents[s.id]) || 0;
          return { value: pct > 0 ? 1 : 0, target: 1 };
        }
      }));
      subWins.push(makeWin({
        category: 'subjects',
        tier: 'uncommon',
        title: `${s.name}: Halfway Hero`,
        desc: `Reach 50% completion in ${s.name}.`,
        icon: sIcon,
        metric: `sub_${s.id}_pct_50`,
        target: 50,
        check: stats => ((stats.subjectPercents && stats.subjectPercents[s.id]) || 0) >= 50,
        progress: stats => ({ value: Math.min(50, (stats.subjectPercents && stats.subjectPercents[s.id]) || 0), target: 50 })
      }));
      subWins.push(makeWin({
        category: 'subjects',
        tier: idx < 8 ? 'rare' : 'epic',
        title: `${s.name}: Conqueror`,
        desc: `Complete 100% of ${s.name}.`,
        icon: 'shield',
        metric: `sub_${s.id}_pct_100`,
        target: 100,
        check: stats => ((stats.subjectPercents && stats.subjectPercents[s.id]) || 0) >= 100,
        progress: stats => ({ value: Math.min(100, (stats.subjectPercents && stats.subjectPercents[s.id]) || 0), target: 100 })
      }));
    });
    // 3 cross-subject wins to reach 36 (1 common, 1 epic, 1 legendary)
    subWins.push(makeWin({
      category: 'subjects',
      tier: 'common',
      title: 'Subject Explorer',
      desc: 'Start studying at least 4 different subjects.',
      icon: 'compass',
      metric: 'touchedSubjectsCount',
      target: 4,
      maxTarget: RUNTIME_TOTALS.subjectCount
    }));
    subWins.push(makeWin({
      category: 'subjects',
      tier: 'epic',
      title: 'Seven-Subject Savant',
      desc: 'Complete 100% of 7 different subjects.',
      icon: 'brain',
      metric: 'completedSubjectsCount',
      target: 7,
      maxTarget: RUNTIME_TOTALS.subjectCount
    }));
    subWins.push(makeWin({
      category: 'subjects',
      tier: 'legendary',
      title: 'Nine-Subject Sovereign',
      desc: 'Complete 100% of 9 different subjects.',
      icon: 'crown',
      metric: 'completedSubjectsCount',
      target: 9,
      maxTarget: RUNTIME_TOTALS.subjectCount
    }));
    EXTRA_WINS.push(...subWins);
  })();

  // 5. STREAKS (24 wins: 8 common, 7 uncommon, 5 rare, 3 epic, 1 legendary)
  (function buildStreaks() {
    const targets = [2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 15, 17, 19, 21, 24, 28, 33, 38, 45, 55, 70, 85, 100];
    const tiers = [
      ...Array(8).fill('common'),
      ...Array(7).fill('uncommon'),
      ...Array(5).fill('rare'),
      ...Array(3).fill('epic'),
      'legendary'
    ];
    const names = [
      'Two-Day Spark', 'Three-Day Chain', 'Four-Day Flow', 'Five-Day Rhythm', 'Six-Day Stride',
      'Eight-Day Drive', 'Nine-Day Focus', 'Ten-Day Flame', 'Eleven-Day Grit', 'Twelve-Day Surge',
      'Thirteen-Day Streak', 'Fifteen-Day Fire', 'Seventeen-Day Force', 'Nineteen-Day Streak', 'Three-Week Warrior',
      'Twenty-Four-Day Streak', 'Four-Week Fortress', 'Thirty-Three-Day Sorcerer', 'Thirty-Eight-Day Streak', 'Forty-Five-Day Titan',
      'Fifty-Five-Day Blaze', 'Seventy-Day Inferno', 'Eighty-Five-Day Monarch', 'Hundred-Day Ember'
    ];
    targets.forEach((t, idx) => {
      EXTRA_WINS.push(makeWin({
        category: 'streaks',
        tier: tiers[idx],
        title: names[idx],
        desc: `Maintain a ${t}-day study streak.`,
        icon: idx >= 18 ? 'bolt' : 'flame',
        metric: 'longestStreak',
        target: t,
        maxTarget: 100
      }));
    });
  })();

  // 6. ACTIVE DAYS (18 wins: 6 common, 5 uncommon, 4 rare, 2 epic, 1 legendary)
  (function buildActiveDays() {
    const targets = [2, 4, 6, 8, 12, 16, 20, 25, 35, 40, 50, 65, 80, 100, 130, 165, 220, 300];
    const tiers = [
      ...Array(6).fill('common'),
      ...Array(5).fill('uncommon'),
      ...Array(4).fill('rare'),
      ...Array(2).fill('epic'),
      'legendary'
    ];
    const names = [
      'Second Day Back', 'Four Active Days', 'Six Active Days', 'Eight Active Days', 'Twelve Study Days',
      'Sixteen Study Days', 'Twenty Active Days', 'Quarter-Hundred Days', 'Thirty-Five Days', 'Forty Study Days',
      'Fifty Days Logged', 'Sixty-Five Days', 'Eighty Study Days', 'Hundred-Day Scholar', '130 Active Days',
      '165 Active Days', '220 Active Days', '300-Day Pillar'
    ];
    targets.forEach((t, idx) => {
      EXTRA_WINS.push(makeWin({
        category: 'active_days',
        tier: tiers[idx],
        title: names[idx],
        desc: `Log study activity on ${t} total days.`,
        icon: idx >= 13 ? 'calendar-star' : 'calendar-check',
        metric: 'activeDays',
        target: t,
        maxTarget: 365
      }));
    });
  })();

  // 7. SINGLE-DAY RECORDS (24 wins: 9 common, 7 uncommon, 4 rare, 3 epic, 1 legendary)
  (function buildSingleDay() {
    const defs = [
      // lectures in one day (8)
      { t: 2, tier: 'common', title: 'Double Feature', desc: 'Watch 2 lectures in a single day.', m: 'maxLecturesInOneDay', icon: 'play-circle' },
      { t: 3, tier: 'common', title: 'Triple Threat Day', desc: 'Watch 3 lectures in a single day.', m: 'maxLecturesInOneDay', icon: 'play-circle' },
      { t: 4, tier: 'common', title: 'Quad Lecture Day', desc: 'Watch 4 lectures in a single day.', m: 'maxLecturesInOneDay', icon: 'film' },
      { t: 5, tier: 'uncommon', title: 'Five-Lecture Blitz', desc: 'Watch 5 lectures in a single day.', m: 'maxLecturesInOneDay', icon: 'film' },
      { t: 6, tier: 'uncommon', title: 'Six-Lecture Surge', desc: 'Watch 6 lectures in a single day.', m: 'maxLecturesInOneDay', icon: 'zap' },
      { t: 8, tier: 'rare', title: 'Eight-Lecture Marathon', desc: 'Watch 8 lectures in a single day.', m: 'maxLecturesInOneDay', icon: 'rocket' },
      { t: 10, tier: 'epic', title: 'Ten-Lecture Supernova', desc: 'Watch 10 lectures in a single day.', m: 'maxLecturesInOneDay', icon: 'bolt' },
      { t: 12, tier: 'legendary', title: 'Twelve-Lecture Legend', desc: 'Watch 12 lectures in a single day.', m: 'maxLecturesInOneDay', icon: 'crown' },
      // hours in one day (10)
      { t: 1, tier: 'common', title: 'One-Hour Power', desc: 'Study 1 hour in a single day.', m: 'maxHoursInOneDay', icon: 'clock' },
      { t: 2, tier: 'common', title: 'Two-Hour Block', desc: 'Study 2 hours in a single day.', m: 'maxHoursInOneDay', icon: 'clock' },
      { t: 3, tier: 'common', title: 'Three-Hour Deep Work', desc: 'Study 3 hours in a single day.', m: 'maxHoursInOneDay', icon: 'stopwatch' },
      { t: 4, tier: 'common', title: 'Four-Hour Focus', desc: 'Study 4 hours in a single day.', m: 'maxHoursInOneDay', icon: 'stopwatch' },
      { t: 5, tier: 'uncommon', title: 'Five-Hour Grind', desc: 'Study 5 hours in a single day.', m: 'maxHoursInOneDay', icon: 'dumbbell' },
      { t: 6, tier: 'uncommon', title: 'Six-Hour Session', desc: 'Study 6 hours in a single day.', m: 'maxHoursInOneDay', icon: 'dumbbell' },
      { t: 7, tier: 'rare', title: 'Seven-Hour Surge', desc: 'Study 7 hours in a single day.', m: 'maxHoursInOneDay', icon: 'flame' },
      { t: 8, tier: 'rare', title: 'Eight-Hour Full Shift', desc: 'Study 8 hours in a single day.', m: 'maxHoursInOneDay', icon: 'flame' },
      { t: 9, tier: 'epic', title: 'Nine-Hour Monolith', desc: 'Study 9 hours in a single day.', m: 'maxHoursInOneDay', icon: 'bolt' },
      { t: 10, tier: 'epic', title: 'Ten-Hour Peak Output', desc: 'Study 10 hours in a single day.', m: 'maxHoursInOneDay', icon: 'trophy' },
      // chapters in one day (3) + weekend / personal bests (3) -> 6 more = 24
      { t: 1, tier: 'common', title: 'One-Day Chapter Clear', desc: 'Finish 1 full chapter in a single day.', m: 'maxChaptersInOneDay', icon: 'book-open' },
      { t: 2, tier: 'uncommon', title: 'Twin-Chapter Day', desc: 'Finish 2 full chapters in a single day.', m: 'maxChaptersInOneDay', icon: 'layers' },
      { t: 3, tier: 'rare', title: 'Hat-Trick Chapter Day', desc: 'Finish 3 full chapters in a single day.', m: 'maxChaptersInOneDay', icon: 'mountain-flag' },
      { t: 7, tier: 'common', title: 'Seven-Lecture Day', desc: 'Watch 7 lectures in a single day.', m: 'maxLecturesInOneDay', icon: 'star' },
      { t: 9, tier: 'uncommon', title: 'Nine-Lecture Peak', desc: 'Watch 9 lectures in a single day.', m: 'maxLecturesInOneDay', icon: 'sparkles' },
      { t: 11, tier: 'uncommon', title: 'Eleven-Lecture Rush', desc: 'Watch 11 lectures in a single day.', m: 'maxLecturesInOneDay', icon: 'running-shoe' }
    ];
    // Reorder tiers count check: 9 common, 7 uncommon, 4 rare, 3 epic, 1 legendary -> exact!
    defs.forEach(d => {
      EXTRA_WINS.push(makeWin({
        category: 'single_day',
        tier: d.tier,
        title: d.title,
        desc: d.desc,
        icon: d.icon,
        metric: d.m,
        target: d.t
      }));
    });
  })();

  // 8. WEEKLY & MONTHLY (14 wins: 4 common, 4 uncommon, 3 rare, 2 epic, 1 legendary)
  (function buildWeeklyMonthly() {
    const defs = [
      { t: 3, tier: 'common', title: '3-Day Week', desc: 'Study 3 active days in the current week.', m: 'weeklyActiveDays', icon: 'calendar-check' },
      { t: 5, tier: 'common', title: 'Five-Day Workweek', desc: 'Study 5 active days in the current week.', m: 'weeklyActiveDays', icon: 'calendar-check' },
      { t: 7, tier: 'uncommon', title: 'Full Seven-Day Week', desc: 'Study all 7 days in the current week.', m: 'weeklyActiveDays', icon: 'calendar-star' },
      { t: 5, tier: 'common', title: 'Weekly Five Lectures', desc: 'Watch 5 lectures in the current week.', m: 'weeklyLectures', icon: 'play-circle' },
      { t: 10, tier: 'common', title: 'Weekly Ten Lectures', desc: 'Watch 10 lectures in the current week.', m: 'weeklyLectures', icon: 'film' },
      { t: 20, tier: 'uncommon', title: 'Weekly Twenty', desc: 'Watch 20 lectures in the current week.', m: 'weeklyLectures', icon: 'chart-up' },
      { t: 30, tier: 'rare', title: 'Weekly Thirty Blitz', desc: 'Watch 30 lectures in the current week.', m: 'weeklyLectures', icon: 'rocket' },
      { t: 10, tier: 'uncommon', title: 'Ten-Hour Week', desc: 'Watch 10 lecture hours in the current week.', m: 'weeklyHours', icon: 'clock' },
      { t: 20, tier: 'rare', title: 'Twenty-Hour Week', desc: 'Watch 20 lecture hours in the current week.', m: 'weeklyHours', icon: 'stopwatch' },
      { t: 30, tier: 'epic', title: 'Thirty-Hour Power Week', desc: 'Watch 30 lecture hours in the current week.', m: 'weeklyHours', icon: 'bolt' },
      { t: 25, tier: 'uncommon', title: 'Monthly 25 Lectures', desc: 'Watch 25 lectures in the current month.', m: 'monthlyLectures', icon: 'trending-up' },
      { t: 50, tier: 'rare', title: 'Monthly 50 Lectures', desc: 'Watch 50 lectures in the current month.', m: 'monthlyLectures', icon: 'trending-up' },
      { t: 80, tier: 'epic', title: 'Monthly 80 Lectures', desc: 'Watch 80 lectures in the current month.', m: 'monthlyLectures', icon: 'trophy' },
      { t: 100, tier: 'legendary', title: 'Monthly Century', desc: 'Watch 100 lectures in a single month.', m: 'monthlyLectures', icon: 'crown' }
    ];
    defs.forEach(d => {
      EXTRA_WINS.push(makeWin({
        category: 'weekly_monthly',
        tier: d.tier,
        title: d.title,
        desc: d.desc,
        icon: d.icon,
        metric: d.m,
        target: d.t
      }));
    });
  })();

  // 9. PACE & TARGET (14 wins: 5 common, 4 uncommon, 3 rare, 1 epic, 1 legendary)
  (function buildPace() {
    // Using paceProgress = max(0, 100 - paceGap) where 100 means gap 0, 110 means +10 ahead!
    // That way progress bars go UP smoothly from 36/50 (gap 64 -> 50) to 100/100 (gap 0) and beyond!
    const defs = [
      { gap: 60, tier: 'common', title: 'Gap Trimmer', desc: 'Reduce your pace gap to 60 lectures or fewer.' },
      { gap: 55, tier: 'common', title: 'Closing Fifty-Five', desc: 'Reduce your pace gap to 55 lectures or fewer.' },
      { gap: 50, tier: 'common', title: 'Sub-Fifty Gap', desc: 'Cut your pace gap to 50 lectures or fewer.' },
      { gap: 45, tier: 'common', title: 'Gap Under 45', desc: 'Cut your pace gap to 45 lectures or fewer.' },
      { gap: 40, tier: 'common', title: 'Gap Closer', desc: 'Cut your pace gap to 40 lectures or fewer.' },
      { gap: 35, tier: 'uncommon', title: 'Thirty-Five Behind', desc: 'Cut your pace gap to 35 lectures or fewer.' },
      { gap: 30, tier: 'uncommon', title: 'Sub-Thirty Pace', desc: 'Cut your pace gap to 30 lectures or fewer.' },
      { gap: 20, tier: 'uncommon', title: 'Final Twenty Gap', desc: 'Cut your pace gap to 20 lectures or fewer.' },
      { gap: 10, tier: 'uncommon', title: 'Single-Digit Sight', desc: 'Cut your pace gap to 10 lectures or fewer.' },
      { gap: 5, tier: 'rare', title: 'Five Steps From Par', desc: 'Cut your pace gap to 5 lectures or fewer.' },
      { gap: 0, tier: 'rare', title: 'Back on Track', desc: 'Reach a pace gap of 0 lectures.' },
      { gap: -1, tier: 'rare', title: 'Ahead of Schedule', desc: 'Move 1 lecture ahead of target pace.' },
      { gap: -10, tier: 'epic', title: 'Ten Ahead of Pace', desc: 'Move 10 lectures ahead of target pace.' },
      { gap: -25, tier: 'legendary', title: 'Pace Dominator', desc: 'Move 25 lectures ahead of target pace.' }
    ];
    defs.forEach(d => {
      const targetVal = 100 - d.gap;
      EXTRA_WINS.push(makeWin({
        category: 'pace',
        tier: d.tier,
        title: d.title,
        desc: d.desc,
        icon: d.gap <= 0 ? 'rocket' : 'gauge',
        metric: 'paceScore',
        target: targetVal,
        check: stats => (stats.paceGap !== undefined && stats.paceGap <= d.gap),
        progress: stats => {
          const cur = Math.max(0, 100 - (stats.paceGap !== undefined ? stats.paceGap : 100));
          return { value: Math.min(targetVal, cur), target: targetVal };
        }
      }));
    });
  })();

  // 10. REVISION & PYQ (22 wins: 7 common, 6 uncommon, 5 rare, 3 epic, 1 legendary)
  (function buildRevisions() {
    const maxC = RUNTIME_TOTALS.totalChapters;
    const revTargets = [2, 4, 8, 12, 18, 25, 35, 45, 55, maxC];
    const pyqTargets = [2, 4, 8, 12, 16, 22, 28, 36, 44, 52, 60, maxC];
    const revNames = [
      'Second Look', 'Four Revisions', 'Eight-Chapter Recall', 'Dozen Replays', 'Eighteen Revised',
      'Quarter-Hundred Recall', 'Thirty-Five Revised', 'Forty-Five Reinforced', 'Fifty-Five Mastered', 'Full Syllabus Revised'
    ];
    const pyqNames = [
      'PYQ Pair', 'Four PYQ Sets', 'Eight PYQ Chapters', 'Dozen PYQ Sets', 'Sixteen PYQ Sets',
      'Twenty-Two PYQ Sets', 'Twenty-Eight PYQ Sets', 'Thirty-Six PYQ Sets', 'Forty-Four PYQ Sets',
      'Fifty-Two PYQ Sets', 'Sixty PYQ Sets', 'All PYQ Sets Cleared'
    ];
    const revTiers = ['common', 'common', 'common', 'uncommon', 'uncommon', 'uncommon', 'rare', 'rare', 'epic', 'epic'];
    const pyqTiers = ['common', 'common', 'common', 'common', 'uncommon', 'uncommon', 'uncommon', 'rare', 'rare', 'rare', 'epic', 'legendary'];

    const usedRev = new Set();
    revTargets.forEach((rawT, i) => {
      let t = Math.min(maxC, rawT);
      while (usedRev.has(t) && t > 1) t--;
      usedRev.add(t);
      EXTRA_WINS.push(makeWin({
        category: 'revisions',
        tier: revTiers[i],
        title: revNames[i],
        desc: `Complete Round 1 revision for ${t} chapters.`,
        icon: 'repeat',
        metric: 'r1Count',
        target: t,
        maxTarget: maxC
      }));
    });

    const usedPyq = new Set();
    pyqTargets.forEach((rawT, i) => {
      let t = Math.min(maxC, rawT);
      while (usedPyq.has(t) && t > 1) t--;
      usedPyq.add(t);
      EXTRA_WINS.push(makeWin({
        category: 'revisions',
        tier: pyqTiers[i],
        title: pyqNames[i],
        desc: `Solve PYQ Pass 1 for ${t} chapters.`,
        icon: 'refresh',
        metric: 'pyq1Count',
        target: t,
        maxTarget: maxC
      }));
    });
  })();

  // 11. MOCKS (16 wins: 5 common, 4 uncommon, 4 rare, 2 epic, 1 legendary)
  (function buildMocks() {
    const defs = [
      { t: 2, tier: 'common', title: 'Mock Sequel', desc: 'Attempt 2 mock tests.', m: 'mocksCount', icon: 'target' },
      { t: 4, tier: 'common', title: 'Four-Mock Rhythm', desc: 'Attempt 4 mock tests.', m: 'mocksCount', icon: 'target' },
      { t: 6, tier: 'common', title: 'Six-Mock Stamina', desc: 'Attempt 6 mock tests.', m: 'mocksCount', icon: 'bullseye' },
      { t: 8, tier: 'uncommon', title: 'Eight-Mock Veteran', desc: 'Attempt 8 mock tests.', m: 'mocksCount', icon: 'bullseye' },
      { t: 12, tier: 'uncommon', title: 'Dozen Mocks', desc: 'Attempt 12 mock tests.', m: 'mocksCount', icon: 'chart-up' },
      { t: 15, tier: 'rare', title: 'Fifteen-Mock Grinder', desc: 'Attempt 15 mock tests.', m: 'mocksCount', icon: 'chart-up' },
      { t: 20, tier: 'rare', title: 'Twenty-Mock Warrior', desc: 'Attempt 20 mock tests.', m: 'mocksCount', icon: 'shield' },
      { t: 25, tier: 'epic', title: 'Twenty-Five Mocks', desc: 'Attempt 25 mock tests.', m: 'mocksCount', icon: 'trophy' },
      { t: 30, tier: 'legendary', title: 'Thirty-Mock Grandmaster', desc: 'Attempt 30 mock tests.', m: 'mocksCount', icon: 'crown' },
      { t: 45, tier: 'common', title: 'Forty-Five Percent', desc: 'Score 45% or higher in any mock test.', m: 'highestMockScorePct', icon: 'award' },
      { t: 55, tier: 'common', title: 'Fifty-Five Percent', desc: 'Score 55% or higher in any mock test.', m: 'highestMockScorePct', icon: 'award' },
      { t: 65, tier: 'uncommon', title: 'Sixty-Five Percent', desc: 'Score 65% or higher in any mock test.', m: 'highestMockScorePct', icon: 'star' },
      { t: 75, tier: 'rare', title: 'Seventy-Five Percent', desc: 'Score 75% or higher in any mock test.', m: 'highestMockScorePct', icon: 'sparkles' },
      { t: 85, tier: 'epic', title: 'Eighty-Five Percent Elite', desc: 'Score 85% or higher in any mock test.', m: 'highestMockScorePct', icon: 'gem' },
      { t: 2, tier: 'uncommon', title: 'Double Upward Trend', desc: 'Improve your mock score 2 times in a row.', m: 'mockConsecutiveImprovements', icon: 'trending-up' },
      { t: 3, tier: 'rare', title: 'Three-Mock Rise', desc: 'Improve your mock score 3 times in a row.', m: 'mockConsecutiveImprovements', icon: 'trending-up' }
    ];
    defs.forEach(d => {
      EXTRA_WINS.push(makeWin({
        category: 'mocks',
        tier: d.tier,
        title: d.title,
        desc: d.desc,
        icon: d.icon,
        metric: d.m,
        target: d.t
      }));
    });
  })();

  // 12. APTITUDE PRACTICE (12 wins: 4 common, 4 uncommon, 2 rare, 1 epic, 1 legendary)
  (function buildAptitude() {
    const defs = [
      { t: 1, tier: 'common', title: 'Aptitude Opener', desc: 'Log your first aptitude practice question.', m: 'aptitudeSolved', icon: 'sigma' },
      { t: 10, tier: 'common', title: 'Ten Apti Solved', desc: 'Solve 10 aptitude practice questions.', m: 'aptitudeSolved', icon: 'sigma' },
      { t: 25, tier: 'common', title: 'Twenty-Five Apti', desc: 'Solve 25 aptitude practice questions.', m: 'aptitudeSolved', icon: 'puzzle' },
      { t: 50, tier: 'uncommon', title: 'Fifty Apti Milestone', desc: 'Solve 50 aptitude practice questions.', m: 'aptitudeSolved', icon: 'puzzle' },
      { t: 100, tier: 'uncommon', title: 'Hundred Apti Club', desc: 'Solve 100 aptitude practice questions.', m: 'aptitudeSolved', icon: 'lightbulb' },
      { t: 200, tier: 'rare', title: 'Two-Hundred Apti', desc: 'Solve 200 aptitude practice questions.', m: 'aptitudeSolved', icon: 'brain' },
      { t: 350, tier: 'epic', title: 'Three-Fifty Apti Ace', desc: 'Solve 350 aptitude practice questions.', m: 'aptitudeSolved', icon: 'trophy' },
      { t: 500, tier: 'legendary', title: 'Five-Hundred Apti Titan', desc: 'Solve 500 aptitude practice questions.', m: 'aptitudeSolved', icon: 'crown' },
      { t: 3, tier: 'common', title: 'Three Apti Days', desc: 'Practice aptitude on 3 separate days.', m: 'aptitudeDays', icon: 'calendar-check' },
      { t: 7, tier: 'uncommon', title: 'Seven Apti Days', desc: 'Practice aptitude on 7 separate days.', m: 'aptitudeDays', icon: 'calendar-check' },
      { t: 14, tier: 'uncommon', title: 'Two-Week Apti Habit', desc: 'Practice aptitude on 14 separate days.', m: 'aptitudeDays', icon: 'calendar-star' },
      { t: 30, tier: 'rare', title: 'Thirty-Day Apti Master', desc: 'Practice aptitude on 30 separate days.', m: 'aptitudeDays', icon: 'medal' }
    ];
    defs.forEach(d => {
      EXTRA_WINS.push(makeWin({
        category: 'aptitude',
        tier: d.tier,
        title: d.title,
        desc: d.desc,
        icon: d.icon,
        metric: d.m,
        target: d.t
      }));
    });
  })();

  // 13. HABITS & DISCIPLINE (12 wins: 4 common, 4 uncommon, 2 rare, 1 epic, 1 legendary)
  (function buildHabits() {
    const defs = [
      { t: 1, tier: 'common', title: 'First Timer Session', desc: 'Complete 1 study timer session.', m: 'timerSessions', icon: 'stopwatch' },
      { t: 5, tier: 'common', title: 'Five Timer Sessions', desc: 'Complete 5 study timer sessions.', m: 'timerSessions', icon: 'stopwatch' },
      { t: 15, tier: 'uncommon', title: 'Fifteen Focus Blocks', desc: 'Complete 15 study timer sessions.', m: 'timerSessions', icon: 'coffee' },
      { t: 30, tier: 'rare', title: 'Thirty Focus Blocks', desc: 'Complete 30 study timer sessions.', m: 'timerSessions', icon: 'coffee' },
      { t: 60, tier: 'epic', title: 'Sixty Timer Master', desc: 'Complete 60 study timer sessions.', m: 'timerSessions', icon: 'brain' },
      { t: 100, tier: 'legendary', title: 'Hundred Focus Sessions', desc: 'Complete 100 study timer sessions.', m: 'timerSessions', icon: 'crown' },
      { t: 3, tier: 'common', title: 'Daily Logger: 3 Days', desc: 'Complete tasks in Daily Log on 3 days.', m: 'dailyLogDays', icon: 'checklist' },
      { t: 7, tier: 'common', title: 'Daily Logger: 7 Days', desc: 'Complete tasks in Daily Log on 7 days.', m: 'dailyLogDays', icon: 'checklist' },
      { t: 14, tier: 'uncommon', title: 'Daily Logger: 14 Days', desc: 'Complete tasks in Daily Log on 14 days.', m: 'dailyLogDays', icon: 'notebook' },
      { t: 30, tier: 'rare', title: 'Daily Logger: 30 Days', desc: 'Complete tasks in Daily Log on 30 days.', m: 'dailyLogDays', icon: 'notebook' },
      { t: 60, tier: 'uncommon', title: 'One-Hour Timer Total', desc: 'Log 60 total minutes in the study timer.', m: 'timerMinutes', icon: 'clock' },
      { t: 600, tier: 'uncommon', title: 'Ten-Hour Timer Total', desc: 'Log 600 total minutes in the study timer.', m: 'timerMinutes', icon: 'hourglass' }
    ];
    defs.forEach(d => {
      EXTRA_WINS.push(makeWin({
        category: 'habits',
        tier: d.tier,
        title: d.title,
        desc: d.desc,
        icon: d.icon,
        metric: d.m,
        target: d.t
      }));
    });
  })();

  // 14. META & JOURNEY (10 wins: 0 common, 1 uncommon, 2 rare, 3 epic, 4 legendary)
  // Evaluated in pass 2 after non-meta wins!
  (function buildMeta() {
    const defs = [
      { t: 5, tier: 'uncommon', title: 'Level 5 Milestone', desc: 'Reach Level 5 in your GATE journey.', m: 'currentLevel', icon: 'shield' },
      { t: 8, tier: 'rare', title: 'Level 8 Ascendant', desc: 'Reach Level 8 in your GATE journey.', m: 'currentLevel', icon: 'star' },
      { t: 10, tier: 'epic', title: 'Double-Digit Level', desc: 'Reach Level 10 in your GATE journey.', m: 'currentLevel', icon: 'sparkles' },
      { t: 15, tier: 'epic', title: 'Level 15 Luminary', desc: 'Reach Level 15 in your GATE journey.', m: 'currentLevel', icon: 'gem' },
      { t: 20, tier: 'legendary', title: 'Level 20 Apex', desc: 'Reach the maximum Level 20.', m: 'currentLevel', icon: 'crown' },
      { t: 50, tier: 'rare', title: 'Fifty Wins Collected', desc: 'Unlock 50 total achievements.', m: 'unlockedCount', icon: 'trophy' },
      { t: 100, tier: 'epic', title: 'Century of Wins', desc: 'Unlock 100 total achievements.', m: 'unlockedCount', icon: 'trophy' },
      { t: 200, tier: 'legendary', title: 'Two-Hundred Hall', desc: 'Unlock 200 total achievements.', m: 'unlockedCount', icon: 'medal' },
      { t: 300, tier: 'legendary', title: 'Three-Hundred Titan', desc: 'Unlock 300 total achievements.', m: 'unlockedCount', icon: 'gem' },
      { t: 400, tier: 'legendary', title: '400/400 Completionist', desc: 'Unlock all 400 achievements in the tracker.', m: 'unlockedCount', icon: 'infinity' }
    ];
    defs.forEach(d => {
      EXTRA_WINS.push(makeWin({
        category: 'meta',
        tier: d.tier,
        title: d.title,
        desc: d.desc,
        icon: d.icon,
        metric: d.m,
        target: d.t
      }));
    });
  })();

  // 15. ADDITIONAL 5 WINS PER SUBJECT (55 wins: w401..w455)
  // 1/2 of 1st chapter, 1st chapter complete, 50% chapters, 75% subject, 100% chapters
  (function buildSubjectMilestonesExtra() {
    RUNTIME_TOTALS.subjects.slice(0, 11).forEach(s => {
      const sIcon = SUBJECT_ICON_MAP[s.id] || 'brain';
      EXTRA_WINS.push(makeWin({
        category: 'subjects',
        tier: 'common',
        title: `${s.name}: Ch. 1 Halfway`,
        desc: `Complete 50% of Chapter 1 in ${s.name}.`,
        icon: sIcon,
        metric: `sub_${s.id}_ch1_half`,
        target: 50,
        check: stats => ((stats.subjectFirstChapPct && stats.subjectFirstChapPct[s.id]) || 0) >= 50,
        progress: stats => ({ value: Math.min(50, (stats.subjectFirstChapPct && stats.subjectFirstChapPct[s.id]) || 0), target: 50 })
      }));
      EXTRA_WINS.push(makeWin({
        category: 'subjects',
        tier: 'common',
        title: `${s.name}: Ch. 1 Cleared`,
        desc: `Complete 100% of Chapter 1 in ${s.name}.`,
        icon: 'book-open',
        metric: `sub_${s.id}_ch1_done`,
        target: 100,
        check: stats => ((stats.subjectFirstChapPct && stats.subjectFirstChapPct[s.id]) || 0) >= 100,
        progress: stats => ({ value: Math.min(100, (stats.subjectFirstChapPct && stats.subjectFirstChapPct[s.id]) || 0), target: 100 })
      }));
      EXTRA_WINS.push(makeWin({
        category: 'subjects',
        tier: 'uncommon',
        title: `${s.name}: 50% Chapters`,
        desc: `Complete 50% of chapters in ${s.name}.`,
        icon: 'layers',
        metric: `sub_${s.id}_ch_50`,
        target: 50,
        check: stats => ((stats.subjectChapterPct && stats.subjectChapterPct[s.id]) || 0) >= 50,
        progress: stats => ({ value: Math.min(50, (stats.subjectChapterPct && stats.subjectChapterPct[s.id]) || 0), target: 50 })
      }));
      EXTRA_WINS.push(makeWin({
        category: 'subjects',
        tier: 'rare',
        title: `${s.name}: 75% Mastery`,
        desc: `Reach 75% completion in ${s.name}.`,
        icon: sIcon,
        metric: `sub_${s.id}_pct_75`,
        target: 75,
        check: stats => ((stats.subjectPercents && stats.subjectPercents[s.id]) || 0) >= 75,
        progress: stats => ({ value: Math.min(75, (stats.subjectPercents && stats.subjectPercents[s.id]) || 0), target: 75 })
      }));
      EXTRA_WINS.push(makeWin({
        category: 'subjects',
        tier: 'epic',
        title: `${s.name}: All Chapters`,
        desc: `Complete 100% of chapters in ${s.name}.`,
        icon: 'trophy',
        metric: `sub_${s.id}_ch_100`,
        target: 100,
        check: stats => ((stats.subjectChapterPct && stats.subjectChapterPct[s.id]) || 0) >= 100,
        progress: stats => ({ value: Math.min(100, (stats.subjectChapterPct && stats.subjectChapterPct[s.id]) || 0), target: 100 })
      }));
    });
  })();

  return {
    EXTRA_WINS,
    RUNTIME_TOTALS,
    XP_BY_TIER
  };
}));
