/* ==========================================================================
   wins.js - 100 Hidden Secret Achievements System for GATE CSE Tracker
   Strictly: 100 unique wins, pure evaluation, locked mystery, XP progression.
   ========================================================================== */

(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    const winsModule = factory();
    root.GATE_WINS = winsModule.GATE_WINS;
    root.WinsEngine = winsModule;
    root.GATE_WINS_ENGINE = winsModule;
  }
}(typeof self !== 'undefined' ? self : this, function () {

  const XP_MAP = {
    common: 10,
    uncommon: 25,
    rare: 50,
    epic: 100,
    legendary: 200
  };

  const LEVEL_CONFIG = [
    { level: 1, name: 'Starter', minXp: 0, title: 'Novice Aspirant' },
    { level: 2, name: 'Committed', minXp: 75, title: 'Committed Scholar' },
    { level: 3, name: 'Consistent', minXp: 200, title: 'Consistent Learner' },
    { level: 4, name: 'Focused', minXp: 400, title: 'Focused Mind' },
    { level: 5, name: 'Disciplined', minXp: 650, title: 'Disciplined Engineer' },
    { level: 6, name: 'Relentless', minXp: 950, title: 'Relentless' },
    { level: 7, name: 'Unstoppable', minXp: 1300, title: 'Unstoppable Force' },
    { level: 8, name: 'Scholar', minXp: 1750, title: 'Systems Scholar' },
    { level: 9, name: 'Architect', minXp: 2300, title: 'Algorithm Architect' },
    { level: 10, name: 'Specialist', minXp: 2950, title: 'Kernel Specialist' },
    { level: 11, name: 'Mastermind', minXp: 3700, title: 'Compiler Mastermind' },
    { level: 12, name: 'Virtuoso', minXp: 4550, title: 'Automata Virtuoso' },
    { level: 13, name: 'Sage', minXp: 5500, title: 'Logic Sage' },
    { level: 14, name: 'Sentinel', minXp: 6550, title: 'Syllabus Sentinel' },
    { level: 15, name: 'Vanguard', minXp: 7700, title: 'IIT Vanguard' },
    { level: 16, name: 'Champion', minXp: 8950, title: 'Mock Champion' },
    { level: 17, name: 'Grandmaster', minXp: 10300, title: 'Grandmaster' },
    { level: 18, name: 'Titan', minXp: 11750, title: 'GATE Titan' },
    { level: 19, name: 'Top Ranker', minXp: 13300, title: 'Top Ranker' },
    { level: 20, name: 'Architect', minXp: 14500, title: 'Grand Architect' },
    { level: 21, name: 'Conqueror', minXp: 15500, title: 'Syllabus Conqueror' },
    { level: 22, name: 'Maestro', minXp: 16500, title: 'GATE Maestro' },
    { level: 23, name: 'Supreme', minXp: 17500, title: 'Ranker Supreme' },
    { level: 24, name: 'Contender', minXp: 18500, title: 'AIR 1 Contender' },
    { level: 25, name: 'Legend', minXp: 19500, title: 'AIR 1 Legend' }
  ];

  const CELEBRATION_LINES = [
  "Another milestone crossed on your road to top IITs.",
  "Discipline turned into tangible progress today.",
  "Quiet consistency speaks louder than loud ambition.",
  "Your daily study habit is paying clear dividends.",
  "Step by step, the entire GATE syllabus is yielding.",
  "A hard-earned badge of technical rigor and stamina.",
  "One more proof that methodical effort always works.",
  "The momentum is building; keep this focus alive.",
  "You are outworking yesterday's doubts and hesitations.",
  "Mastery is built through precisely this kind of persistence.",
  "Another barrier removed between you and an AIR under 100.",
  "The quiet scholar advances while the world sleeps.",
  "Your future master's thesis begins with daily discipline like this.",
  "Every win is a testament to showing up when it counts.",
  "Precision and patience make the toughest concepts simple.",
  "You are building an intellectual foundation that lasts a lifetime.",
  "Confidence earned through sweat cannot be shaken by exam pressure.",
  "The distance to IIT Bombay shrinks with every completed task.",
  "One more achievement unlocked through steady, honest work.",
  "The standard you set for yourself today defines tomorrow.",
  "Hard questions become easy when preparation is thorough.",
  "You refused to take shortcuts, and this milestone proves it.",
  "Consistency is the ultimate competitive advantage in GATE CSE.",
  "Your dedication to deep understanding is bearing fruit.",
  "A well-deserved unlock on your journey to technical excellence.",
  "Steady progress beats sporadic bursts every single time.",
  "You are transforming effort into undeniable technical mastery.",
  "The scoreboard changes because you decided to show up and execute.",
  "Respect is earned one lecture, one chapter, and one test at a time.",
  "Keep your standards high and continue the daily march forward.",
  "Proof to yourself that your potential is real and actionable.",
  "Another step forward in your legacy of academic excellence."
];

  // 100 Wins Array
  const GATE_WINS = [
    {
      id: "lec_001",
      category: "lectures",
      tier: "common",
      title: "First Step",
      desc: "Watched your 1st lecture.",
      hint: "Every massive journey begins with a single move.",
      xp: 10,
      check: function (stats) { return !!(stats.completedLectures >= 1); },
      progress: function (stats) { return { value: Math.min(1, stats.completedLectures), target: 1 }; }
    },
    {
      id: "lec_005",
      category: "lectures",
      tier: "common",
      title: "Gaining Traction",
      desc: "Watched 5 lectures.",
      hint: "Turning early intention into steady study momentum.",
      xp: 10,
      check: function (stats) { return !!(stats.completedLectures >= 5); },
      progress: function (stats) { return { value: Math.min(5, stats.completedLectures), target: 5 }; }
    },
    {
      id: "lec_010",
      category: "lectures",
      tier: "common",
      title: "Double Digits",
      desc: "Watched 10 lectures.",
      hint: "Reaching a clean milestone in your video log.",
      xp: 10,
      check: function (stats) { return !!(stats.completedLectures >= 10); },
      progress: function (stats) { return { value: Math.min(10, stats.completedLectures), target: 10 }; }
    },
    {
      id: "lec_025",
      category: "lectures",
      tier: "common",
      title: "Quarter Century",
      desc: "Watched 25 lectures.",
      hint: "Building the habit block by block.",
      xp: 10,
      check: function (stats) { return !!(stats.completedLectures >= 25); },
      progress: function (stats) { return { value: Math.min(25, stats.completedLectures), target: 25 }; }
    },
    {
      id: "lec_050",
      category: "lectures",
      tier: "common",
      title: "Fifty and Counting",
      desc: "Watched 50 lectures.",
      hint: "Halfway to the first three-figure mark.",
      xp: 10,
      check: function (stats) { return !!(stats.completedLectures >= 50); },
      progress: function (stats) { return { value: Math.min(50, stats.completedLectures), target: 50 }; }
    },
    {
      id: "lec_075",
      category: "lectures",
      tier: "common",
      title: "Three Quarters",
      desc: "Watched 75 lectures.",
      hint: "Approaching triple digits with quiet resolve.",
      xp: 10,
      check: function (stats) { return !!(stats.completedLectures >= 75); },
      progress: function (stats) { return { value: Math.min(75, stats.completedLectures), target: 75 }; }
    },
    {
      id: "lec_100",
      category: "lectures",
      tier: "uncommon",
      title: "Century Club",
      desc: "Watched 100 lectures.",
      hint: "Entering three-figure territory.",
      xp: 25,
      check: function (stats) { return !!(stats.completedLectures >= 100); },
      progress: function (stats) { return { value: Math.min(100, stats.completedLectures), target: 100 }; }
    },
    {
      id: "lec_150",
      category: "lectures",
      tier: "uncommon",
      title: "Deep in the Flow",
      desc: "Watched 150 lectures.",
      hint: "Pushing past early stages into true routine.",
      xp: 25,
      check: function (stats) { return !!(stats.completedLectures >= 150); },
      progress: function (stats) { return { value: Math.min(150, stats.completedLectures), target: 150 }; }
    },
    {
      id: "lec_200",
      category: "lectures",
      tier: "uncommon",
      title: "Double Century",
      desc: "Watched 200 lectures.",
      hint: "A serious volume of theory under your belt.",
      xp: 25,
      check: function (stats) { return !!(stats.completedLectures >= 200); },
      progress: function (stats) { return { value: Math.min(200, stats.completedLectures), target: 200 }; }
    },
    {
      id: "lec_250",
      category: "lectures",
      tier: "rare",
      title: "Midway Ascent",
      desc: "Watched 250 lectures.",
      hint: "Climbing toward the higher peaks of the course.",
      xp: 50,
      check: function (stats) { return !!(stats.completedLectures >= 250); },
      progress: function (stats) { return { value: Math.min(250, stats.completedLectures), target: 250 }; }
    },
    {
      id: "lec_300",
      category: "lectures",
      tier: "rare",
      title: "Triple Century",
      desc: "Watched 300 lectures.",
      hint: "A mountain of knowledge steadily conquered.",
      xp: 50,
      check: function (stats) { return !!(stats.completedLectures >= 300); },
      progress: function (stats) { return { value: Math.min(300, stats.completedLectures), target: 300 }; }
    },
    {
      id: "lec_400",
      category: "lectures",
      tier: "rare",
      title: "Four Hundred Strong",
      desc: "Watched 400 lectures.",
      hint: "Most give up here; you keep marching.",
      xp: 50,
      check: function (stats) { return !!(stats.completedLectures >= 400); },
      progress: function (stats) { return { value: Math.min(400, stats.completedLectures), target: 400 }; }
    },
    {
      id: "lec_500",
      category: "lectures",
      tier: "epic",
      title: "Half a Thousand",
      desc: "Watched 500 lectures.",
      hint: "Entering the elite zone of syllabus coverage.",
      xp: 100,
      check: function (stats) { return !!(stats.completedLectures >= 500); },
      progress: function (stats) { return { value: Math.min(500, stats.completedLectures), target: 500 }; }
    },
    {
      id: "lec_600",
      category: "lectures",
      tier: "epic",
      title: "Final Stretch",
      desc: "Watched 600 lectures.",
      hint: "The end of video content is finally in sight.",
      xp: 100,
      check: function (stats) { return !!(stats.completedLectures >= 600); },
      progress: function (stats) { return { value: Math.min(600, stats.completedLectures), target: 600 }; }
    },
    {
      id: "lec_641",
      category: "lectures",
      tier: "legendary",
      title: "Every Single Lecture",
      desc: "Watched all 652 core syllabus lectures.",
      hint: "Complete mastery of the full video curriculum.",
      xp: 200,
      check: function (stats) { const t = stats.totalLectures || 652; return !!(stats.completedLectures >= t); },
      progress: function (stats) { const t = stats.totalLectures || 652; return { value: Math.min(t, stats.completedLectures), target: t }; }
    },
    {
      id: "hrs_005",
      category: "hours",
      tier: "common",
      title: "First Block",
      desc: "Completed 5 hours of study videos.",
      hint: "The first few hours of dedicated watch time.",
      xp: 10,
      check: function (stats) { return !!(stats.completedHours >= 5); },
      progress: function (stats) { return { value: Math.min(5, stats.completedHours), target: 5 }; }
    },
    {
      id: "hrs_010",
      category: "hours",
      tier: "common",
      title: "Ten Hours Logged",
      desc: "Completed 10 hours of study videos.",
      hint: "Double digits on the clock.",
      xp: 10,
      check: function (stats) { return !!(stats.completedHours >= 10); },
      progress: function (stats) { return { value: Math.min(10, stats.completedHours), target: 10 }; }
    },
    {
      id: "hrs_025",
      category: "hours",
      tier: "common",
      title: "Time Invested",
      desc: "Completed 25 hours of study videos.",
      hint: "A full day of pure learning accumulated.",
      xp: 10,
      check: function (stats) { return !!(stats.completedHours >= 25); },
      progress: function (stats) { return { value: Math.min(25, stats.completedHours), target: 25 }; }
    },
    {
      id: "hrs_050",
      category: "hours",
      tier: "common",
      title: "Fifty Hours",
      desc: "Completed 50 hours of study videos.",
      hint: "Solid foundation of lecture time.",
      xp: 10,
      check: function (stats) { return !!(stats.completedHours >= 50); },
      progress: function (stats) { return { value: Math.min(50, stats.completedHours), target: 50 }; }
    },
    {
      id: "hrs_075",
      category: "hours",
      tier: "common",
      title: "Seventy Five Hours",
      desc: "Completed 75 hours of study videos.",
      hint: "Accumulating time with quiet focus.",
      xp: 10,
      check: function (stats) { return !!(stats.completedHours >= 75); },
      progress: function (stats) { return { value: Math.min(75, stats.completedHours), target: 75 }; }
    },
    {
      id: "hrs_100",
      category: "hours",
      tier: "uncommon",
      title: "Hundred Hour Milestone",
      desc: "Completed 100 hours of study videos.",
      hint: "Triple-digit watch time reached.",
      xp: 25,
      check: function (stats) { return !!(stats.completedHours >= 100); },
      progress: function (stats) { return { value: Math.min(100, stats.completedHours), target: 100 }; }
    },
    {
      id: "hrs_150",
      category: "hours",
      tier: "uncommon",
      title: "Deep Time",
      desc: "Completed 150 hours of study videos.",
      hint: "Steep immersion in core concepts.",
      xp: 25,
      check: function (stats) { return !!(stats.completedHours >= 150); },
      progress: function (stats) { return { value: Math.min(150, stats.completedHours), target: 150 }; }
    },
    {
      id: "hrs_200",
      category: "hours",
      tier: "uncommon",
      title: "Two Hundred Hours",
      desc: "Completed 200 hours of study videos.",
      hint: "A formidable investment of attention.",
      xp: 25,
      check: function (stats) { return !!(stats.completedHours >= 200); },
      progress: function (stats) { return { value: Math.min(200, stats.completedHours), target: 200 }; }
    },
    {
      id: "hrs_300",
      category: "hours",
      tier: "rare",
      title: "Three Hundred Hours",
      desc: "Completed 300 hours of study videos.",
      hint: "A masterclass in patient stamina.",
      xp: 50,
      check: function (stats) { return !!(stats.completedHours >= 300); },
      progress: function (stats) { return { value: Math.min(300, stats.completedHours), target: 300 }; }
    },
    {
      id: "hrs_400",
      category: "hours",
      tier: "rare",
      title: "Four Hundred Hours",
      desc: "Completed 400 hours of study videos.",
      hint: "Approaching half of the full syllabus duration.",
      xp: 50,
      check: function (stats) { return !!(stats.completedHours >= 400); },
      progress: function (stats) { return { value: Math.min(400, stats.completedHours), target: 400 }; }
    },
    {
      id: "hrs_600",
      category: "hours",
      tier: "epic",
      title: "Six Hundred Hours",
      desc: "Completed 600 hours of study videos.",
      hint: "Passing the major time summit.",
      xp: 100,
      check: function (stats) { return !!(stats.completedHours >= 600); },
      progress: function (stats) { return { value: Math.min(600, stats.completedHours), target: 600 }; }
    },
    {
      id: "hrs_900",
      category: "hours",
      tier: "epic",
      title: "Nine Hundred Hours",
      desc: "Completed 900 hours of study videos.",
      hint: "Near the peak of total syllabus duration.",
      xp: 100,
      check: function (stats) { return !!(stats.completedHours >= 900); },
      progress: function (stats) { return { value: Math.min(900, stats.completedHours), target: 900 }; }
    },
    {
      id: "strk_003",
      category: "streaks",
      tier: "common",
      title: "Three in a Row",
      desc: "Maintained a 3-day study streak.",
      hint: "A spark of early daily regularity.",
      xp: 10,
      check: function (stats) { return !!(stats.longestStreak >= 3); },
      progress: function (stats) { return { value: Math.min(3, stats.longestStreak), target: 3 }; }
    },
    {
      id: "strk_005",
      category: "streaks",
      tier: "common",
      title: "Working Week",
      desc: "Maintained a 5-day study streak.",
      hint: "Consecutive days of uninterrupted learning.",
      xp: 10,
      check: function (stats) { return !!(stats.longestStreak >= 5); },
      progress: function (stats) { return { value: Math.min(5, stats.longestStreak), target: 5 }; }
    },
    {
      id: "strk_007",
      category: "streaks",
      tier: "common",
      title: "Full Week",
      desc: "Maintained a 7-day study streak.",
      hint: "An entire week without missing a beat.",
      xp: 10,
      check: function (stats) { return !!(stats.longestStreak >= 7); },
      progress: function (stats) { return { value: Math.min(7, stats.longestStreak), target: 7 }; }
    },
    {
      id: "strk_010",
      category: "streaks",
      tier: "uncommon",
      title: "Ten Day March",
      desc: "Maintained a 10-day study streak.",
      hint: "Double-digit days of unbroken dedication.",
      xp: 25,
      check: function (stats) { return !!(stats.longestStreak >= 10); },
      progress: function (stats) { return { value: Math.min(10, stats.longestStreak), target: 10 }; }
    },
    {
      id: "strk_014",
      category: "streaks",
      tier: "uncommon",
      title: "Fortnight Focus",
      desc: "Maintained a 14-day study streak.",
      hint: "Two continuous weeks of presence.",
      xp: 25,
      check: function (stats) { return !!(stats.longestStreak >= 14); },
      progress: function (stats) { return { value: Math.min(14, stats.longestStreak), target: 14 }; }
    },
    {
      id: "strk_021",
      category: "streaks",
      tier: "uncommon",
      title: "Habit Formed",
      desc: "Maintained a 21-day study streak.",
      hint: "Three weeks where study became second nature.",
      xp: 25,
      check: function (stats) { return !!(stats.longestStreak >= 21); },
      progress: function (stats) { return { value: Math.min(21, stats.longestStreak), target: 21 }; }
    },
    {
      id: "strk_030",
      category: "streaks",
      tier: "uncommon",
      title: "Iron Month",
      desc: "Maintained a 30-day study streak.",
      hint: "A full month of relentless consistency.",
      xp: 25,
      check: function (stats) { return !!(stats.longestStreak >= 30); },
      progress: function (stats) { return { value: Math.min(30, stats.longestStreak), target: 30 }; }
    },
    {
      id: "strk_045",
      category: "streaks",
      tier: "rare",
      title: "Unbroken Chain",
      desc: "Maintained a 45-day study streak.",
      hint: "Six unbroken weeks of showing up.",
      xp: 50,
      check: function (stats) { return !!(stats.longestStreak >= 45); },
      progress: function (stats) { return { value: Math.min(45, stats.longestStreak), target: 45 }; }
    },
    {
      id: "strk_060",
      category: "streaks",
      tier: "rare",
      title: "Sixty Days Solid",
      desc: "Maintained a 60-day study streak.",
      hint: "Two solid months without a single missed day.",
      xp: 50,
      check: function (stats) { return !!(stats.longestStreak >= 60); },
      progress: function (stats) { return { value: Math.min(60, stats.longestStreak), target: 60 }; }
    },
    {
      id: "strk_100",
      category: "streaks",
      tier: "legendary",
      title: "Centurion Streak",
      desc: "Maintained a 100-day study streak.",
      hint: "Unshakeable iron will across three figures.",
      xp: 200,
      check: function (stats) { return !!(stats.longestStreak >= 100); },
      progress: function (stats) { return { value: Math.min(100, stats.longestStreak), target: 100 }; }
    },
    {
      id: "act_001",
      category: "active_days",
      tier: "common",
      title: "Day One",
      desc: "Logged activity on your first study day.",
      hint: "The first mark on your calendar.",
      xp: 10,
      check: function (stats) { return !!(stats.activeDays >= 1); },
      progress: function (stats) { return { value: Math.min(1, stats.activeDays), target: 1 }; }
    },
    {
      id: "act_010",
      category: "active_days",
      tier: "common",
      title: "Ten Active Days",
      desc: "Logged study activity across 10 days.",
      hint: "Accumulating double-digit study days.",
      xp: 10,
      check: function (stats) { return !!(stats.activeDays >= 10); },
      progress: function (stats) { return { value: Math.min(10, stats.activeDays), target: 10 }; }
    },
    {
      id: "act_025",
      category: "active_days",
      tier: "common",
      title: "Quarter Hundred Days",
      desc: "Logged study activity across 25 days.",
      hint: "Twenty-five distinct days of progress.",
      xp: 10,
      check: function (stats) { return !!(stats.activeDays >= 25); },
      progress: function (stats) { return { value: Math.min(25, stats.activeDays), target: 25 }; }
    },
    {
      id: "act_050",
      category: "active_days",
      tier: "common",
      title: "Fifty Days Strong",
      desc: "Logged study activity across 50 days.",
      hint: "Fifty active days on your journey.",
      xp: 10,
      check: function (stats) { return !!(stats.activeDays >= 50); },
      progress: function (stats) { return { value: Math.min(50, stats.activeDays), target: 50 }; }
    },
    {
      id: "act_075",
      category: "active_days",
      tier: "uncommon",
      title: "Seventy Five Days",
      desc: "Logged study activity across 75 days.",
      hint: "Approaching triple digits of study presence.",
      xp: 25,
      check: function (stats) { return !!(stats.activeDays >= 75); },
      progress: function (stats) { return { value: Math.min(75, stats.activeDays), target: 75 }; }
    },
    {
      id: "act_100",
      category: "active_days",
      tier: "uncommon",
      title: "Hundred Days Logged",
      desc: "Logged study activity across 100 days.",
      hint: "A hundred days of showing up for your goal.",
      xp: 25,
      check: function (stats) { return !!(stats.activeDays >= 100); },
      progress: function (stats) { return { value: Math.min(100, stats.activeDays), target: 100 }; }
    },
    {
      id: "act_150",
      category: "active_days",
      tier: "uncommon",
      title: "Hundred and Fifty Days",
      desc: "Logged study activity across 150 days.",
      hint: "Substantial calendar presence.",
      xp: 25,
      check: function (stats) { return !!(stats.activeDays >= 150); },
      progress: function (stats) { return { value: Math.min(150, stats.activeDays), target: 150 }; }
    },
    {
      id: "act_200",
      category: "active_days",
      tier: "rare",
      title: "Two Hundred Days",
      desc: "Logged study activity across 200 days.",
      hint: "Two hundred days dedicated to your goal.",
      xp: 50,
      check: function (stats) { return !!(stats.activeDays >= 200); },
      progress: function (stats) { return { value: Math.min(200, stats.activeDays), target: 200 }; }
    },
    {
      id: "act_300",
      category: "active_days",
      tier: "rare",
      title: "Three Hundred Days",
      desc: "Logged study activity across 300 days.",
      hint: "A massive body of daily work.",
      xp: 50,
      check: function (stats) { return !!(stats.activeDays >= 300); },
      progress: function (stats) { return { value: Math.min(300, stats.activeDays), target: 300 }; }
    },
    {
      id: "act_400",
      category: "active_days",
      tier: "epic",
      title: "Four Hundred Days",
      desc: "Logged study activity across 400 days.",
      hint: "Nearly the entire preparation timeline active.",
      xp: 100,
      check: function (stats) { return !!(stats.activeDays >= 400); },
      progress: function (stats) { return { value: Math.min(400, stats.activeDays), target: 400 }; }
    },
    {
      id: "subj_first_half",
      category: "subjects",
      tier: "common",
      title: "Halfway Through",
      desc: "Reached 50% in your first subject.",
      hint: "Reaching the midpoint of any course.",
      xp: 10,
      check: function (stats) { return !!(stats.maxSubjectPercent >= 50); },
      progress: function (stats) { return { value: Math.min(50, stats.maxSubjectPercent), target: 50 }; }
    },
    {
      id: "subj_first_done",
      category: "subjects",
      tier: "common",
      title: "Subject Master",
      desc: "Completed 100% of your first subject.",
      hint: "Crossing the finish line in a course.",
      xp: 10,
      check: function (stats) { return !!(stats.completedSubjectsCount >= 1); },
      progress: function (stats) { return { value: Math.min(1, stats.completedSubjectsCount), target: 1 }; }
    },
    {
      id: "subj_two_done",
      category: "subjects",
      tier: "uncommon",
      title: "Dual Mastery",
      desc: "Completed 2 full subjects.",
      hint: "Finishing a pair of courses.",
      xp: 25,
      check: function (stats) { return !!(stats.completedSubjectsCount >= 2); },
      progress: function (stats) { return { value: Math.min(2, stats.completedSubjectsCount), target: 2 }; }
    },
    {
      id: "subj_three_done",
      category: "subjects",
      tier: "uncommon",
      title: "Triple Threat",
      desc: "Completed 3 full subjects.",
      hint: "Three complete subjects conquered.",
      xp: 25,
      check: function (stats) { return !!(stats.completedSubjectsCount >= 3); },
      progress: function (stats) { return { value: Math.min(3, stats.completedSubjectsCount), target: 3 }; }
    },
    {
      id: "subj_five_done",
      category: "subjects",
      tier: "rare",
      title: "High Five",
      desc: "Completed 5 full subjects.",
      hint: "Nearly half the curriculum mastered.",
      xp: 50,
      check: function (stats) { return !!(stats.completedSubjectsCount >= 5); },
      progress: function (stats) { return { value: Math.min(5, stats.completedSubjectsCount), target: 5 }; }
    },
    {
      id: "subj_eight_done",
      category: "subjects",
      tier: "rare",
      title: "Eight Down",
      desc: "Completed 8 full subjects.",
      hint: "Only a handful of courses remaining.",
      xp: 50,
      check: function (stats) { return !!(stats.completedSubjectsCount >= 8); },
      progress: function (stats) { return { value: Math.min(8, stats.completedSubjectsCount), target: 8 }; }
    },
    {
      id: "subj_all_done",
      category: "subjects",
      tier: "legendary",
      title: "Grand Syllabus Master",
      desc: "Completed all 11 GATE CSE subjects.",
      hint: "Complete mastery across every single subject.",
      xp: 200,
      check: function (stats) { return !!(stats.completedSubjectsCount >= 11); },
      progress: function (stats) { return { value: Math.min(11, stats.completedSubjectsCount), target: 11 }; }
    },
    {
      id: "subj_toc_quarter",
      category: "subjects",
      tier: "common",
      title: "Automata Explorer",
      desc: "Reached 25% in Theory of Computation.",
      hint: "Getting a foothold in formal languages.",
      xp: 10,
      check: function (stats) { return !!((stats.subjectPercents["35"] || 0) >= 25); },
      progress: function (stats) { return { value: Math.min(25, (stats.subjectPercents["35"] || 0)), target: 25 }; }
    },
    {
      id: "subj_os_quarter",
      category: "subjects",
      tier: "common",
      title: "Kernel Pioneer",
      desc: "Reached 25% in Operating Systems.",
      hint: "Grasping early systems concepts.",
      xp: 10,
      check: function (stats) { return !!((stats.subjectPercents["38"] || 0) >= 25); },
      progress: function (stats) { return { value: Math.min(25, (stats.subjectPercents["38"] || 0)), target: 25 }; }
    },
    {
      id: "subj_cn_quarter",
      category: "subjects",
      tier: "common",
      title: "Packet Tracer",
      desc: "Reached 25% in Computer Networks.",
      hint: "Routing your way through network layers.",
      xp: 10,
      check: function (stats) { return !!((stats.subjectPercents["37"] || 0) >= 25); },
      progress: function (stats) { return { value: Math.min(25, (stats.subjectPercents["37"] || 0)), target: 25 }; }
    },
    {
      id: "subj_all_touched",
      category: "subjects",
      tier: "uncommon",
      title: "Broad Horizons",
      desc: "Watched at least one lecture in all 11 subjects.",
      hint: "Tasting every topic across the syllabus.",
      xp: 25,
      check: function (stats) { return !!(stats.touchedSubjectsCount >= 11); },
      progress: function (stats) { return { value: Math.min(11, stats.touchedSubjectsCount), target: 11 }; }
    },
    {
      id: "subj_no_weakness",
      category: "subjects",
      tier: "epic",
      title: "Zero Blindspots",
      desc: "Reached at least 25% in every single subject.",
      hint: "No course left trailing behind.",
      xp: 100,
      check: function (stats) { return !!(stats.minSubjectPercent >= 25); },
      progress: function (stats) { return { value: Math.min(25, stats.minSubjectPercent), target: 25 }; }
    },
    {
      id: "ch_01",
      category: "chapters",
      tier: "common",
      title: "Chapter One",
      desc: "Completed all lectures in your 1st chapter.",
      hint: "Wrapping up your inaugural chapter.",
      xp: 10,
      check: function (stats) { return !!(stats.completedChaptersCount >= 1); },
      progress: function (stats) { return { value: Math.min(1, stats.completedChaptersCount), target: 1 }; }
    },
    {
      id: "ch_05",
      category: "chapters",
      tier: "common",
      title: "High Five Chapters",
      desc: "Completed 5 chapters.",
      hint: "A handful of chapters fully watched.",
      xp: 10,
      check: function (stats) { return !!(stats.completedChaptersCount >= 5); },
      progress: function (stats) { return { value: Math.min(5, stats.completedChaptersCount), target: 5 }; }
    },
    {
      id: "ch_10",
      category: "chapters",
      tier: "common",
      title: "Deca Chapter",
      desc: "Completed 10 chapters.",
      hint: "Reaching double figures in chapter completion.",
      xp: 10,
      check: function (stats) { return !!(stats.completedChaptersCount >= 10); },
      progress: function (stats) { return { value: Math.min(10, stats.completedChaptersCount), target: 10 }; }
    },
    {
      id: "ch_20",
      category: "chapters",
      tier: "uncommon",
      title: "Score of Chapters",
      desc: "Completed 20 chapters.",
      hint: "A major portion of core chapters finished.",
      xp: 25,
      check: function (stats) { return !!(stats.completedChaptersCount >= 20); },
      progress: function (stats) { return { value: Math.min(20, stats.completedChaptersCount), target: 20 }; }
    },
    {
      id: "ch_30",
      category: "chapters",
      tier: "uncommon",
      title: "Thirty Down",
      desc: "Completed 30 chapters.",
      hint: "Nearly half of all syllabus chapters complete.",
      xp: 25,
      check: function (stats) { return !!(stats.completedChaptersCount >= 30); },
      progress: function (stats) { return { value: Math.min(30, stats.completedChaptersCount), target: 30 }; }
    },
    {
      id: "ch_40",
      category: "chapters",
      tier: "rare",
      title: "Fortress Built",
      desc: "Completed 40 chapters.",
      hint: "Past the midpoint of all syllabus units.",
      xp: 50,
      check: function (stats) { return !!(stats.completedChaptersCount >= 40); },
      progress: function (stats) { return { value: Math.min(40, stats.completedChaptersCount), target: 40 }; }
    },
    {
      id: "ch_50",
      category: "chapters",
      tier: "epic",
      title: "Fifty Chapters",
      desc: "Completed 50 chapters.",
      hint: "Entering the final tier of chapter coverage.",
      xp: 100,
      check: function (stats) { return !!(stats.completedChaptersCount >= 50); },
      progress: function (stats) { return { value: Math.min(50, stats.completedChaptersCount), target: 50 }; }
    },
    {
      id: "ch_all_65",
      category: "chapters",
      tier: "legendary",
      title: "Every Chapter Mastered",
      desc: "Completed all 66 syllabus chapters.",
      hint: "Every single chapter completely conquered.",
      xp: 200,
      check: function (stats) { const tc = stats.totalChapters || 66; return !!(stats.completedChaptersCount >= tc); },
      progress: function (stats) { const tc = stats.totalChapters || 66; return { value: Math.min(tc, stats.completedChaptersCount), target: tc }; }
    },
    {
      id: "rev_first",
      category: "revisions",
      tier: "common",
      title: "First Recall",
      desc: "Revised your first chapter in Revision Pass 1.",
      hint: "Taking your first step into active recall.",
      xp: 10,
      check: function (stats) { return !!(stats.r1Count >= 1); },
      progress: function (stats) { return { value: Math.min(1, stats.r1Count), target: 1 }; }
    },
    {
      id: "rev1_25",
      category: "revisions",
      tier: "common",
      title: "Revision Quarter",
      desc: "Reached 25% in Revision Pass 1.",
      hint: "A quarter of the syllabus reviewed once.",
      xp: 10,
      check: function (stats) { return !!(stats.r1Count >= 17); },
      progress: function (stats) { return { value: Math.min(17, stats.r1Count), target: 17 }; }
    },
    {
      id: "rev1_50",
      category: "revisions",
      tier: "uncommon",
      title: "Revision Halfway",
      desc: "Reached 50% in Revision Pass 1.",
      hint: "Halfway through your first revision cycle.",
      xp: 25,
      check: function (stats) { return !!(stats.r1Count >= 33); },
      progress: function (stats) { return { value: Math.min(33, stats.r1Count), target: 33 }; }
    },
    {
      id: "rev1_100",
      category: "revisions",
      tier: "rare",
      title: "Full Cycle One",
      desc: "Completed 100% of Revision Pass 1.",
      hint: "Every chapter revisited once.",
      xp: 50,
      check: function (stats) { const tc = stats.totalChapters || 66; return !!(stats.r1Count >= tc); },
      progress: function (stats) { const tc = stats.totalChapters || 66; return { value: Math.min(tc, stats.r1Count), target: tc }; }
    },
    {
      id: "rev2_started",
      category: "revisions",
      tier: "uncommon",
      title: "Second Glance",
      desc: "Started Revision Pass 2.",
      hint: "Beginning the second layer of memory.",
      xp: 25,
      check: function (stats) { return !!(stats.r2Count >= 1); },
      progress: function (stats) { return { value: Math.min(1, stats.r2Count), target: 1 }; }
    },
    {
      id: "rev_all_four_started",
      category: "revisions",
      tier: "rare",
      title: "Quad Reviewer",
      desc: "Started all four revision passes.",
      hint: "Active in every revision tier.",
      xp: 50,
      check: function (stats) { return !!(stats.r1Count >= 1 && stats.r2Count >= 1 && stats.r3Count >= 1 && stats.r4Count >= 1); },
      progress: function (stats) { return { value: (stats.r1Count>=1?1:0)+(stats.r2Count>=1?1:0)+(stats.r3Count>=1?1:0)+(stats.r4Count>=1?1:0), target: 4 }; }
    },
    {
      id: "pyq1_started",
      category: "revisions",
      tier: "common",
      title: "PYQ Explorer",
      desc: "Started PYQ Pass 1.",
      hint: "Testing your knowledge against past papers.",
      xp: 10,
      check: function (stats) { return !!(stats.pyq1Count >= 1); },
      progress: function (stats) { return { value: Math.min(1, stats.pyq1Count), target: 1 }; }
    },
    {
      id: "pyq1_50",
      category: "revisions",
      tier: "rare",
      title: "PYQ Halfway",
      desc: "Reached 50% in PYQ Pass 1.",
      hint: "Half of the past questions solved.",
      xp: 50,
      check: function (stats) { return !!(stats.pyq1Count >= 33); },
      progress: function (stats) { return { value: Math.min(33, stats.pyq1Count), target: 33 }; }
    },
    {
      id: "pyq1_100",
      category: "revisions",
      tier: "epic",
      title: "PYQ Conqueror",
      desc: "Completed 100% of PYQ Pass 1.",
      hint: "Every past question chapter solved.",
      xp: 100,
      check: function (stats) { const tc = stats.totalChapters || 66; return !!(stats.pyq1Count >= tc); },
      progress: function (stats) { const tc = stats.totalChapters || 66; return { value: Math.min(tc, stats.pyq1Count), target: tc }; }
    },
    {
      id: "rev_all_six",
      category: "revisions",
      tier: "legendary",
      title: "Six Pass Perfection",
      desc: "Completed all 6 revision and PYQ passes across all chapters.",
      hint: "Total perfection across all six preparation tiers.",
      xp: 200,
      check: function (stats) { const tc = stats.totalChapters || 66; return !!(stats.r1Count >= tc && stats.r2Count >= tc && stats.r3Count >= tc && stats.r4Count >= tc && stats.pyq1Count >= tc && stats.pyq2Count >= tc); },
      progress: function (stats) { const tc = stats.totalChapters || 66; return { value: (stats.r1Count>=tc?1:0)+(stats.r2Count>=tc?1:0)+(stats.r3Count>=tc?1:0)+(stats.r4Count>=tc?1:0)+(stats.pyq1Count>=tc?1:0)+(stats.pyq2Count>=tc?1:0), target: 6 }; }
    },
    {
      id: "mock_first",
      category: "mocks",
      tier: "common",
      title: "Simulation Start",
      desc: "Logged your first mock test.",
      hint: "Stepping into simulated exam conditions.",
      xp: 10,
      check: function (stats) { return !!(stats.mocksCount >= 1); },
      progress: function (stats) { return { value: Math.min(1, stats.mocksCount), target: 1 }; }
    },
    {
      id: "mock_05",
      category: "mocks",
      tier: "common",
      title: "Test Veteran",
      desc: "Logged 5 mock tests.",
      hint: "Full simulation tests recorded.",
      xp: 10,
      check: function (stats) { return !!(stats.mocksCount >= 5); },
      progress: function (stats) { return { value: Math.min(5, stats.mocksCount), target: 5 }; }
    },
    {
      id: "mock_10",
      category: "mocks",
      tier: "uncommon",
      title: "Battle Tested",
      desc: "Logged 10 mock tests.",
      hint: "Substantial simulation experience under your belt.",
      xp: 25,
      check: function (stats) { return !!(stats.mocksCount >= 10); },
      progress: function (stats) { return { value: Math.min(10, stats.mocksCount), target: 10 }; }
    },
    {
      id: "mock_25",
      category: "mocks",
      tier: "epic",
      title: "Exam Hardened",
      desc: "Logged 25 mock tests.",
      hint: "Extensive test series experience.",
      xp: 100,
      check: function (stats) { return !!(stats.mocksCount >= 25); },
      progress: function (stats) { return { value: Math.min(25, stats.mocksCount), target: 25 }; }
    },
    {
      id: "mock_target_hit",
      category: "mocks",
      tier: "uncommon",
      title: "On Target",
      desc: "Scored at or above your target score in a mock.",
      hint: "Hitting your desired benchmark percentage.",
      xp: 25,
      check: function (stats) { return !!(stats.hasMockAboveTarget); },
      progress: function (stats) { return { value: stats.hasMockAboveTarget ? 1 : 0, target: 1 }; }
    },
    {
      id: "mock_three_hits",
      category: "mocks",
      tier: "uncommon",
      title: "Triple Bullseye",
      desc: "Scored at or above target in 3 consecutive mocks.",
      hint: "Successive tests above your benchmark.",
      xp: 25,
      check: function (stats) { return !!(stats.mockConsecutiveAboveTarget >= 3); },
      progress: function (stats) { return { value: Math.min(3, stats.mockConsecutiveAboveTarget), target: 3 }; }
    },
    {
      id: "mock_three_climbs",
      category: "mocks",
      tier: "rare",
      title: "Upward Trajectory",
      desc: "Improved your score in 3 consecutive mocks.",
      hint: "Successive tests of higher scores.",
      xp: 50,
      check: function (stats) { return !!(stats.mockConsecutiveImprovements >= 3); },
      progress: function (stats) { return { value: Math.min(3, stats.mockConsecutiveImprovements), target: 3 }; }
    },
    {
      id: "mock_high_score",
      category: "mocks",
      tier: "epic",
      title: "Top Tier Performer",
      desc: "Achieved an 80% or higher score in a mock test.",
      hint: "A remarkably high score in a simulation.",
      xp: 100,
      check: function (stats) { return !!(stats.highestMockScorePct >= 80); },
      progress: function (stats) { return { value: Math.min(80, stats.highestMockScorePct), target: 80 }; }
    },
    {
      id: "hab_early_bird",
      category: "habits",
      tier: "common",
      title: "Dawn Patrol",
      desc: "Completed a study lecture before 6 AM.",
      hint: "Studying before the world awakens.",
      xp: 10,
      check: function (stats) { return !!(stats.hasEarlyMorningActivity); },
      progress: function (stats) { return { value: stats.hasEarlyMorningActivity ? 1 : 0, target: 1 }; }
    },
    {
      id: "hab_night_owl",
      category: "habits",
      tier: "uncommon",
      title: "Midnight Oil",
      desc: "Completed a study lecture after midnight.",
      hint: "Quiet hours of midnight scholarship.",
      xp: 25,
      check: function (stats) { return !!(stats.hasMidnightActivity); },
      progress: function (stats) { return { value: stats.hasMidnightActivity ? 1 : 0, target: 1 }; }
    },
    {
      id: "hab_weekend_double",
      category: "habits",
      tier: "uncommon",
      title: "Weekend Warrior",
      desc: "Studied 2+ lectures on both Saturday and Sunday.",
      hint: "A double day of weekend dedication.",
      xp: 25,
      check: function (stats) { return !!(stats.hasWeekendDoubleDay); },
      progress: function (stats) { return { value: stats.hasWeekendDoubleDay ? 1 : 0, target: 1 }; }
    },
    {
      id: "hab_daily_5",
      category: "habits",
      tier: "common",
      title: "Power Day",
      desc: "Completed 5 lectures in a single day.",
      hint: "A high-output daily lecture sprint.",
      xp: 10,
      check: function (stats) { return !!(stats.maxLecturesInOneDay >= 5); },
      progress: function (stats) { return { value: Math.min(5, stats.maxLecturesInOneDay), target: 5 }; }
    },
    {
      id: "hab_daily_10",
      category: "habits",
      tier: "rare",
      title: "Unstoppable Day",
      desc: "Completed 10 lectures in a single day.",
      hint: "An intense double-digit lecture sprint.",
      xp: 50,
      check: function (stats) { return !!(stats.maxLecturesInOneDay >= 10); },
      progress: function (stats) { return { value: Math.min(10, stats.maxLecturesInOneDay), target: 10 }; }
    },
    {
      id: "hab_daily_4h",
      category: "habits",
      tier: "uncommon",
      title: "Deep Immersion",
      desc: "Completed 4 hours of lectures in a single day.",
      hint: "Four hours of focused lecture study.",
      xp: 25,
      check: function (stats) { return !!(stats.maxHoursInOneDay >= 4); },
      progress: function (stats) { return { value: Math.min(4, stats.maxHoursInOneDay), target: 4 }; }
    },
    {
      id: "hab_comeback",
      category: "habits",
      tier: "uncommon",
      title: "The Comeback",
      desc: "Returned to study after a gap of 3 or more days.",
      hint: "Picking up your journey after a pause.",
      xp: 25,
      check: function (stats) { return !!(stats.hasComebackAfterGap); },
      progress: function (stats) { return { value: stats.hasComebackAfterGap ? 1 : 0, target: 1 }; }
    },
    {
      id: "hab_perfect_week",
      category: "habits",
      tier: "rare",
      title: "Perfect Week",
      desc: "Studied all 7 days in a single calendar week.",
      hint: "Every single day of the week active.",
      xp: 50,
      check: function (stats) { return !!(stats.hasPerfectWeek); },
      progress: function (stats) { return { value: stats.hasPerfectWeek ? 1 : 0, target: 1 }; }
    },
    {
      id: "jrn_day30",
      category: "journey",
      tier: "common",
      title: "Month One Done",
      desc: "Reached Day 30 of your GATE journey.",
      hint: "One month into your scheduled path.",
      xp: 10,
      check: function (stats) { return !!(stats.journeyDay >= 30); },
      progress: function (stats) { return { value: Math.min(30, stats.journeyDay), target: 30 }; }
    },
    {
      id: "jrn_day100",
      category: "journey",
      tier: "uncommon",
      title: "Triple Digit Journey",
      desc: "Reached Day 100 of your GATE journey.",
      hint: "Triple figures along your roadmap.",
      xp: 25,
      check: function (stats) { return !!(stats.journeyDay >= 100); },
      progress: function (stats) { return { value: Math.min(100, stats.journeyDay), target: 100 }; }
    },
    {
      id: "jrn_day200",
      category: "journey",
      tier: "uncommon",
      title: "Two Hundred Days In",
      desc: "Reached Day 200 of your GATE journey.",
      hint: "Past the two-century mark of preparation.",
      xp: 25,
      check: function (stats) { return !!(stats.journeyDay >= 200); },
      progress: function (stats) { return { value: Math.min(200, stats.journeyDay), target: 200 }; }
    },
    {
      id: "jrn_day300",
      category: "journey",
      tier: "rare",
      title: "Three Hundred Days In",
      desc: "Reached Day 300 of your GATE journey.",
      hint: "Three hundred days of faithful execution.",
      xp: 50,
      check: function (stats) { return !!(stats.journeyDay >= 300); },
      progress: function (stats) { return { value: Math.min(300, stats.journeyDay), target: 300 }; }
    },
    {
      id: "jrn_gate100",
      category: "journey",
      tier: "common",
      title: "Century to Exam",
      desc: "Reached 100 days remaining to GATE.",
      hint: "Triple-digit countdown to the final bell.",
      xp: 10,
      check: function (stats) { return !!(stats.daysRemaining <= 100); },
      progress: function (stats) { return { value: Math.max(0, 100 - stats.daysRemaining), target: 100 }; }
    },
    {
      id: "jrn_gate30",
      category: "journey",
      tier: "uncommon",
      title: "One Month Countdown",
      desc: "Reached 30 days remaining to GATE.",
      hint: "Entering the final thirty days before the test.",
      xp: 25,
      check: function (stats) { return !!(stats.daysRemaining <= 30); },
      progress: function (stats) { return { value: Math.max(0, 30 - stats.daysRemaining), target: 30 }; }
    },
    {
      id: "jrn_exam_week",
      category: "journey",
      tier: "rare",
      title: "Exam Week",
      desc: "Reached the final 7 days before GATE.",
      hint: "The final week before your moment arrives.",
      xp: 50,
      check: function (stats) { return !!(stats.daysRemaining <= 7); },
      progress: function (stats) { return { value: Math.max(0, 7 - stats.daysRemaining), target: 7 }; }
    }
  ];

  /**
   * Derive all needed stats from state and current time
   */
  function getStats(stateOrStore, nowDateInput) {
    const isStore = !!(stateOrStore && stateOrStore.state && typeof stateOrStore.state === 'object');
    const store = isStore ? stateOrStore : (typeof window !== 'undefined' && window.__appStore ? window.__appStore : null);
    const state = isStore ? stateOrStore.state : (stateOrStore || {});

    const completed = Array.isArray(state.completed)
      ? state.completed
      : Object.keys(state.completed_ids || {}).filter(id => state.completed_ids[id]);
    const completedSet = new Set(completed);
    const chapterProgress = state.chapter_progress || {};
    const lectureDates = state.lecture_dates || {};
    const lectureTimestamps = state.lecture_timestamps || {};
    const mocks = Array.isArray(state.mocks) ? state.mocks : [];
    const targetMockScore = state.targetMockScore || 70;

    let calendarActivity = {};
    if (state.calendar_activity && Object.keys(state.calendar_activity).length > 0) {
      calendarActivity = state.calendar_activity;
    } else if (store && typeof store.getCalendarActivityMap === 'function') {
      calendarActivity = store.getCalendarActivityMap() || {};
    } else if (state.activity_log) {
      calendarActivity = state.activity_log;
    }

    // Dates and Day math (aligned with state.prep_start_date and render.js Roadmap)
    const now = nowDateInput instanceof Date ? nowDateInput : new Date(nowDateInput || (typeof window !== 'undefined' && window.AppState && window.AppState.getNowDate ? window.AppState.getNowDate() : new Date()));
    const prepStartStr = (state && typeof state.prep_start_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(state.prep_start_date))
      ? state.prep_start_date
      : '2026-09-01';
    const examDate = new Date('2028-02-02T00:00:00+05:30');
    
    // Effective app date (6 AM rollover)
    const effectiveNow = new Date(now.getTime());
    if (effectiveNow.getHours() < 6) {
      effectiveNow.setDate(effectiveNow.getDate() - 1);
    }
    const effectiveDayStart = new Date(effectiveNow.getFullYear(), effectiveNow.getMonth(), effectiveNow.getDate());
    const startParts = prepStartStr.split('-').map(Number);
    const journeyStartDay = new Date(startParts[0] || 2026, (startParts[1] || 9) - 1, startParts[2] || 1);
    const journeyDay = Math.max(1, Math.round((effectiveDayStart.getTime() - journeyStartDay.getTime()) / 86400000) + 1);
    const msDiffExam = Math.max(0, examDate.getTime() - effectiveNow.getTime());
    const daysRemaining = Math.ceil(msDiffExam / 86400000);

    // Lectures and hours (exclude syllabus intro videos to match store.overallStats())
    let completedLectures = 0;
    let completedHours = 0;
    const subjectVideoCounts = {};
    const subjectCompletedCounts = {};
    const subjectPercents = {};
    const chapterCompletedCounts = {};

    // If courses_data available
    const courses = (store && Array.isArray(store.courses) && store.courses.length > 0)
      ? store.courses
      : ((typeof window !== 'undefined' && ((window.COURSE_DATA && window.COURSE_DATA.courses) || window.COURSES_DATA)) || []);
    courses.forEach(c => {
      const vids = (c.videos || []).filter(v => !v.isSyllabus);
      subjectVideoCounts[c.id] = vids.length;
      let doneInC = 0;
      vids.forEach(v => {
        if (completedSet.has(v.id)) {
          doneInC++;
          completedLectures++;
          if (typeof v.duration_in_secs === 'number' && v.duration_in_secs > 0) {
            completedHours += v.duration_in_secs / 3600;
          } else if (v.duration) {
            const parts = v.duration.match(/(\d+)\s*hrs?\s*(\d+)?\s*mins?/i);
            if (parts) {
              const h = parseInt(parts[1], 10) || 0;
              const m = parseInt(parts[2], 10) || 0;
              completedHours += h + (m / 60);
            }
          }
        }
      });
      subjectCompletedCounts[c.id] = doneInC;
      subjectPercents[c.id] = subjectVideoCounts[c.id] > 0 ? Math.round((doneInC / subjectVideoCounts[c.id]) * 100) : 0;
    });

    if (store && typeof store.overallStats === 'function') {
      try {
        const os = store.overallStats();
        if (os && typeof os.completedLectures === 'number') {
          completedLectures = os.completedLectures;
        }
      } catch (_) {}
    } else if (courses.length === 0) {
      completedLectures = completed.length;
    }

    // Fallback if courses not loaded in environment
    if (courses.length === 0 && completed.length > 0) {
      completedHours = +(completed.length * 1.45).toFixed(1);
    }

    // Chapters count
    let completedChaptersCount = 0;
    let r1Count = 0, r2Count = 0, r3Count = 0, r4Count = 0, pyq1Count = 0, pyq2Count = 0;
    Object.keys(chapterProgress).forEach(k => {
      const p = chapterProgress[k];
      if (p.r1) r1Count++;
      if (p.r2) r2Count++;
      if (p.r3) r3Count++;
      if (p.r4) r4Count++;
      if (p.pyq1) pyq1Count++;
      if (p.pyq2) pyq2Count++;
    });

    // If courses loaded, compute chapters with all videos completed + per-subject chapter progress
    const subjectFirstChapPct = {};
    const subjectChapterPct = {};
    courses.forEach(c => {
      const nonSyl = (c.chapters || []).filter(ch => !ch.isSyllabus && !(ch.name || '').toLowerCase().includes('syllabus'));
      let chDoneInSub = 0;
      nonSyl.forEach((ch, idx) => {
        const vList = ch.videos || ch.lectures || (Array.isArray(ch.video_ids) ? ch.video_ids.map(id => ({ id })) : []);
        const doneInCh = vList.filter(v => completedSet.has(v.id)).length;
        if (idx === 0) {
          subjectFirstChapPct[c.id] = vList.length > 0 ? Math.round((doneInCh / vList.length) * 100) : 0;
        }
        if (vList.length > 0 && doneInCh >= vList.length) {
          chDoneInSub++;
        }
      });
      subjectChapterPct[c.id] = nonSyl.length > 0 ? Math.round((chDoneInSub / nonSyl.length) * 100) : 0;

      (c.chapters || []).forEach(ch => {
        const vList = ch.videos || ch.lectures || (Array.isArray(ch.video_ids) ? ch.video_ids.map(id => ({ id })) : []);
        if (vList.length > 0 && vList.every(v => completedSet.has(v.id))) {
          completedChaptersCount++;
        }
      });
    });

    // Subject aggregates
    const subPctValues = Object.values(subjectPercents);
    const maxSubjectPercent = subPctValues.length > 0 ? Math.max(...subPctValues) : 0;
    const minSubjectPercent = subPctValues.length > 0 ? Math.min(...subPctValues) : 0;
    const completedSubjectsCount = subPctValues.filter(p => p >= 100).length;
    const touchedSubjectsCount = Object.values(subjectCompletedCounts).filter(c => c > 0).length;

    // Active days and streaks from calendarActivity
    const activeDates = Object.keys(calendarActivity).filter(d => calendarActivity[d] > 0).sort();
    const activeDays = activeDates.length;

    // Compute longest and current streak
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    let prevDate = null;
    let hasComebackAfterGap = false;

    activeDates.forEach(dStr => {
      const curD = new Date(dStr + 'T12:00:00');
      if (prevDate) {
        const diffDays = Math.round((curD - prevDate) / 86400000);
        if (diffDays === 1) {
          tempStreak++;
        } else {
          if (diffDays >= 4) {
            hasComebackAfterGap = true;
          }
          tempStreak = 1;
        }
      } else {
        tempStreak = 1;
      }
      if (tempStreak > longestStreak) longestStreak = tempStreak;
      prevDate = curD;
    });

    // Current streak ending today or yesterday
    const todayStr = effectiveNow.toISOString().slice(0, 10);
    const yestD = new Date(effectiveNow.getTime() - 86400000);
    const yestStr = yestD.toISOString().slice(0, 10);
    if (calendarActivity[todayStr] > 0 || calendarActivity[yestStr] > 0) {
      let checkD = calendarActivity[todayStr] > 0 ? effectiveNow : yestD;
      let count = 0;
      while (true) {
        const s = checkD.toISOString().slice(0, 10);
        if (calendarActivity[s] > 0) {
          count++;
          checkD = new Date(checkD.getTime() - 86400000);
        } else {
          break;
        }
      }
      currentStreak = count;
    }

    // Daily lecture counts (combine lectureDates counts with numeric calendarActivity counts)
    const dailyLectureMap = {};
    Object.keys(lectureDates).forEach(vid => {
      const d = lectureDates[vid];
      if (d && completedSet.has(vid)) {
        dailyLectureMap[d] = (dailyLectureMap[d] || 0) + 1;
      }
    });
    Object.keys(calendarActivity).forEach(d => {
      const v = calendarActivity[d];
      if (typeof v === 'number' && v > (dailyLectureMap[d] || 0)) {
        dailyLectureMap[d] = v;
      } else if (v && !dailyLectureMap[d]) {
        dailyLectureMap[d] = 1;
      }
    });
    const dailyCounts = Object.values(dailyLectureMap);
    const maxLecturesInOneDay = dailyCounts.length > 0 ? Math.max(...dailyCounts) : 0;
    const maxHoursInOneDay = +(maxLecturesInOneDay * 1.3).toFixed(1);

    // Habits & Timing checks
    let hasEarlyMorningActivity = false;
    let hasMidnightActivity = false;
    let hasWeekendDoubleDay = false;
    let hasPerfectWeek = false;

    // Check timestamps if stored, or check dates
    Object.values(lectureTimestamps).forEach(iso => {
      try {
        const h = new Date(iso).getHours();
        if (h >= 4 && h < 6) hasEarlyMorningActivity = true;
        if (h >= 0 && h < 4) hasMidnightActivity = true;
      } catch (e) {}
    });

    // Weekend double day check
    for (let i = 0; i < activeDates.length - 1; i++) {
      const d1 = new Date(activeDates[i] + 'T12:00:00');
      const d2 = new Date(activeDates[i + 1] + 'T12:00:00');
      if (d1.getDay() === 6 && d2.getDay() === 0 && Math.round((d2 - d1) / 86400000) === 1) {
        if ((dailyLectureMap[activeDates[i]] || 0) >= 2 && (dailyLectureMap[activeDates[i + 1]] || 0) >= 2) {
          hasWeekendDoubleDay = true;
          break;
        }
      }
    }

    // Perfect week check (7 consecutive days starting Monday or any 7 consecutive days)
    if (longestStreak >= 7) {
      hasPerfectWeek = true;
    }

    // Mock stats
    const mocksCount = mocks.length;
    let highestMockScorePct = 0;
    let hasMockAboveTarget = false;
    let mockConsecutiveAboveTarget = 0;
    let currentConsecAbove = 0;
    let mockConsecutiveImprovements = 0;
    let currentConsecImprove = 0;
    let prevScore = null;

    mocks.forEach(m => {
      const pct = Math.round((m.score / (m.total || 100)) * 100);
      if (pct > highestMockScorePct) highestMockScorePct = pct;
      if (pct >= targetMockScore) {
        hasMockAboveTarget = true;
        currentConsecAbove++;
        if (currentConsecAbove > mockConsecutiveAboveTarget) {
          mockConsecutiveAboveTarget = currentConsecAbove;
        }
      } else {
        currentConsecAbove = 0;
      }

      if (prevScore !== null) {
        if (m.score > prevScore) {
          currentConsecImprove++;
          if (currentConsecImprove > mockConsecutiveImprovements) {
            mockConsecutiveImprovements = currentConsecImprove;
          }
        } else {
          currentConsecImprove = 0;
        }
      }
      prevScore = m.score;
    });

    // Weekly & Monthly aggregates
    const todayIso = effectiveNow.toISOString().slice(0, 10);
    const dowMon = (effectiveNow.getDay() + 6) % 7;
    const weekStartD = new Date(effectiveNow.getTime() - dowMon * 86400000);
    const weekStartStr = weekStartD.toISOString().slice(0, 10);
    const monthPrefix = todayIso.slice(0, 7);

    let weeklyLectures = 0;
    let weeklyHours = 0;
    let weeklyActiveDays = 0;
    let monthlyLectures = 0;

    activeDates.forEach(dStr => {
      if (dStr >= weekStartStr && dStr <= todayIso) weeklyActiveDays++;
    });

    const vidSecsMap = {};
    courses.forEach(c => {
      (c.videos || []).forEach(v => {
        vidSecsMap[v.id] = Number(v.duration_in_secs) || 0;
      });
    });

    Object.keys(lectureDates).forEach(vid => {
      if (!completedSet.has(vid)) return;
      const dStr = lectureDates[vid];
      if (!dStr) return;
      if (dStr >= weekStartStr && dStr <= todayIso) {
        weeklyLectures++;
        weeklyHours += (vidSecsMap[vid] || 4800) / 3600;
      }
      if (dStr.slice(0, 7) === monthPrefix) {
        monthlyLectures++;
      }
    });

    // Max chapters completed in one day (from chapter_progress dates if available)
    const chapDayCounts = {};
    Object.values(chapterProgress).forEach(p => {
      if (p && p.r1 && typeof p.r1 === 'string') {
        chapDayCounts[p.r1] = (chapDayCounts[p.r1] || 0) + 1;
      }
    });
    const maxChaptersInOneDay = Object.values(chapDayCounts).length > 0
      ? Math.max(...Object.values(chapDayCounts))
      : (completedChaptersCount > 0 ? 1 : 0);

    // Pace gap (expected lectures by today vs completedLectures)
    let paceGap = 0;
    if (store && typeof store.overallStats === 'function' && typeof store.getPaceForecast === 'function') {
      try {
        const pf = store.getPaceForecast();
        if (pf && typeof pf.paceGap === 'number') paceGap = pf.paceGap;
      } catch (e) {}
    } else {
      const totalLecs = courses.reduce((a, c) => a + (c.videos || []).length, 0) || 652;
      const prepStart = new Date((state.prep_start_date || '2026-11-01') + 'T00:00:00');
      const targetEnd = new Date('2027-09-30T00:00:00');
      const totalSpan = Math.max(1, (targetEnd - prepStart) / 86400000);
      const elapsed = Math.max(0, (effectiveNow - prepStart) / 86400000);
      const expected = Math.min(totalLecs, Math.round((elapsed / totalSpan) * totalLecs));
      paceGap = expected - completedLectures;
    }

    // Aptitude Practice stats
    let aptitudeSolved = 0;
    let aptitudeDays = 0;
    let aptitudeStreak = 0;
    if (store && typeof store.getAptitudePracticeStats === 'function') {
      try {
        const aptStats = store.getAptitudePracticeStats(todayIso);
        if (aptStats) {
          aptitudeSolved = aptStats.totalSolved || 0;
          aptitudeDays = aptStats.activeDays || 0;
          aptitudeStreak = aptStats.bestStreak || 0;
        }
      } catch (e) {}
    } else if (state.aptitude_practice && state.aptitude_practice.logs) {
      Object.values(state.aptitude_practice.logs).forEach(entry => {
        const cnt = Number(entry && entry.count) || 0;
        if (cnt > 0) {
          aptitudeSolved += cnt;
          aptitudeDays++;
        }
      });
    }

    // Study timer sessions (AppFocusEngine)
    let timerSessions = 0;
    let timerMinutes = 0;
    try {
      if (typeof window !== 'undefined' && window.AppFocusEngine && typeof window.AppFocusEngine.getLedger === 'function') {
        const ledger = window.AppFocusEngine.getLedger();
        const sessions = (ledger && Array.isArray(ledger.sessions)) ? ledger.sessions : [];
        timerSessions = sessions.length;
        timerMinutes = Math.round(sessions.reduce((acc, s) => acc + (Number(s.durationMin || s.minutes) || 0), 0));
      }
    } catch (e) {}

    // Daily log active days (DailyGoals)
    let dailyLogDays = 0;
    try {
      if (typeof window !== 'undefined' && window.DailyGoals && typeof window.DailyGoals.loadState === 'function') {
        const dgState = window.DailyGoals.loadState();
        const completions = (dgState && dgState.completions) ? dgState.completions : {};
        const dgDates = new Set();
        Object.keys(completions).forEach(k => {
          if (completions[k]) {
            const m = k.match(/(\d{4}-\d{2}-\d{2})/);
            if (m) dgDates.add(m[1]);
          }
        });
        dailyLogDays = dgDates.size;
      }
    } catch (e) {}

    const existingWinsMap = state.wins || {};
    const unlockedCount = Object.keys(existingWinsMap).length;
    const currentXp = computeTotalXp(existingWinsMap);
    const currentLevel = getLevel(currentXp).level;

    return {
      completedLectures,
      completedHours: +completedHours.toFixed(1),
      currentStreak,
      longestStreak,
      activeDays,
      journeyDay,
      daysRemaining,
      completedChaptersCount,
      r1Count,
      r2Count,
      r3Count,
      r4Count,
      pyq1Count,
      pyq2Count,
      subjectPercents,
      subjectFirstChapPct,
      subjectChapterPct,
      maxSubjectPercent,
      minSubjectPercent,
      completedSubjectsCount,
      touchedSubjectsCount,
      maxLecturesInOneDay,
      maxHoursInOneDay,
      hasEarlyMorningActivity,
      hasMidnightActivity,
      hasWeekendDoubleDay,
      hasComebackAfterGap,
      hasPerfectWeek,
      mocksCount,
      highestMockScorePct,
      hasMockAboveTarget,
      mockConsecutiveAboveTarget,
      mockConsecutiveImprovements,
      weeklyLectures,
      weeklyHours: +weeklyHours.toFixed(1),
      weeklyActiveDays,
      monthlyLectures,
      maxChaptersInOneDay,
      paceGap,
      aptitudeSolved,
      aptitudeDays,
      aptitudeStreak,
      timerSessions,
      timerMinutes,
      dailyLogDays,
      unlockedCount,
      currentLevel
    };
  }

  // Merge extra 300 wins (from window.GATE_WINS_EXTRA or ./wins-data-extra.js in Node)
  (function mergeExtraWins() {
    let extra = null;
    if (typeof window !== 'undefined' && Array.isArray(window.GATE_WINS_EXTRA)) {
      extra = window.GATE_WINS_EXTRA;
    } else if (typeof module === 'object' && module.exports && typeof require === 'function') {
      try {
        const mod = require('./wins-data-extra.js');
        if (mod && Array.isArray(mod.EXTRA_WINS)) extra = mod.EXTRA_WINS;
      } catch (e) {}
    }
    if (Array.isArray(extra)) {
      const existingIds = new Set(GATE_WINS.map(w => w.id));
      extra.forEach(w => {
        if (w && !existingIds.has(w.id)) {
          GATE_WINS.push(w);
          existingIds.add(w.id);
        }
      });
    }
  })();

  /**
   * Pure evaluation function: checks all wins (non-meta first, then meta) and returns newly unlocked IDs
   */
  function evaluateWins(stateOrStore, nowDateInput) {
    const state = (stateOrStore && stateOrStore.state && typeof stateOrStore.state === 'object') ? stateOrStore.state : (stateOrStore || {});
    const existingWins = state.wins || {};
    const stats = getStats(stateOrStore, nowDateInput);
    const newWins = [];
    const metaWins = [];

    for (let i = 0; i < GATE_WINS.length; i++) {
      const w = GATE_WINS[i];
      if (w.category === 'meta') {
        metaWins.push(w);
        continue;
      }
      if (!existingWins[w.id]) {
        try {
          if (w.check(stats)) {
            newWins.push(w.id);
          }
        } catch (err) {
          console.error('Error evaluating win ' + w.id, err);
        }
      }
    }

    // Pass 2: update unlockedCount & currentLevel including newly unlocked non-meta wins, then evaluate meta wins
    if (newWins.length > 0 || metaWins.length > 0) {
      const simulatedWins = { ...existingWins };
      newWins.forEach(id => { simulatedWins[id] = { unlockedAt: 'pending' }; });
      stats.unlockedCount = Object.keys(simulatedWins).length;
      stats.currentLevel = getLevel(computeTotalXp(simulatedWins)).level;

      for (let j = 0; j < metaWins.length; j++) {
        const mw = metaWins[j];
        if (!existingWins[mw.id]) {
          try {
            if (mw.check(stats)) {
              newWins.push(mw.id);
              simulatedWins[mw.id] = { unlockedAt: 'pending' };
              stats.unlockedCount = Object.keys(simulatedWins).length;
              stats.currentLevel = getLevel(computeTotalXp(simulatedWins)).level;
            }
          } catch (err) {
            console.error('Error evaluating meta win ' + mw.id, err);
          }
        }
      }
    }

    return newWins;
  }

  /**
   * Get user level and level progress from total XP
   */
  function getLevel(xp) {
    xp = Math.max(0, parseInt(xp, 10) || 0);
    let currentLevel = LEVEL_CONFIG[0];
    let nextLevel = LEVEL_CONFIG[1];

    for (let i = 0; i < LEVEL_CONFIG.length; i++) {
      if (xp >= LEVEL_CONFIG[i].minXp) {
        currentLevel = LEVEL_CONFIG[i];
        nextLevel = LEVEL_CONFIG[i + 1] || null;
      } else {
        break;
      }
    }

    const currentBaseXp = currentLevel.minXp;
    const nextBaseXp = nextLevel ? nextLevel.minXp : currentBaseXp + 1000;
    const xpIntoLevel = xp - currentBaseXp;
    const xpNeededForLevel = nextBaseXp - currentBaseXp;
    const percent = Math.min(100, Math.round((xpIntoLevel / xpNeededForLevel) * 100));

    return {
      level: currentLevel.level,
      name: currentLevel.name,
      title: currentLevel.title,
      totalXp: xp,
      xpIntoLevel,
      xpNeededForLevel,
      percent,
      nextLevelName: nextLevel ? nextLevel.name : 'Max Level',
      xpToNext: nextLevel ? Math.max(0, nextLevel.minXp - xp) : 0
    };
  }

  /**
   * Compute total XP from unlocked wins map
   */
  function computeTotalXp(winsMap) {
    if (!winsMap) return 0;
    let total = 0;
    const winLookup = {};
    GATE_WINS.forEach(w => { winLookup[w.id] = w.xp; });
    Object.keys(winsMap).forEach(id => {
      if (winLookup[id]) total += winLookup[id];
    });
    return total;
  }

  /**
   * Available user titles unlocked by level and legendary achievements
   */
  function getTitleOptions(unlockedWinsMap, currentLevelNum) {
    unlockedWinsMap = unlockedWinsMap || {};
    currentLevelNum = currentLevelNum || 1;
    const titles = [];

    // Titles from levels
    LEVEL_CONFIG.forEach(lvl => {
      if (currentLevelNum >= lvl.level) {
        titles.push({ id: 'lvl_' + lvl.level, title: lvl.title, source: 'Level ' + lvl.level });
      }
    });

    // Special titles from legendary wins
    if (unlockedWinsMap['lec_641']) titles.push({ id: 'win_lec_641', title: 'Curriculum Master', source: 'All 641 Lectures' });
    if (unlockedWinsMap['strk_100']) titles.push({ id: 'win_strk_100', title: 'Iron Will', source: '100-Day Streak' });
    if (unlockedWinsMap['subj_all_done']) titles.push({ id: 'win_subj_all', title: 'Grandmaster', source: '11 Subjects Mastered' });
    if (unlockedWinsMap['ch_all_65']) titles.push({ id: 'win_ch_65', title: 'Syllabus Conqueror', source: 'All 65 Chapters' });
    if (unlockedWinsMap['rev_all_six']) titles.push({ id: 'win_rev_six', title: 'Six-Pass Legend', source: 'Six Revision Passes' });

    return titles;
  }

  /**
   * Deterministic celebration line for a win
   */
  function getCelebrationLine(winId) {
    let hash = 0;
    const s = String(winId || 'gate');
    for (let i = 0; i < s.length; i++) {
      hash = ((hash << 5) - hash) + s.charCodeAt(i);
      hash |= 0;
    }
    const idx = Math.abs(hash) % CELEBRATION_LINES.length;
    return CELEBRATION_LINES[idx];
  }

  /**
   * Self-check validator for all 400 wins
   */
  function validateCatalogue() {
    const idSet = new Set();
    const extraMetricTargetSet = new Set();
    const tierCounts = { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0 };
    const catCounts = {};
    GATE_WINS.forEach(w => {
      if (!w.id || idSet.has(w.id)) throw new Error('Duplicate/invalid ID: ' + w.id);
      idSet.add(w.id);
      if (tierCounts[w.tier] === undefined) throw new Error('Invalid tier: ' + w.tier);
      tierCounts[w.tier]++;
      catCounts[w.category] = (catCounts[w.category] || 0) + 1;
      if (w.metric !== undefined && w.target !== undefined) {
        const mt = `${w.metric}::${w.target}`;
        if (extraMetricTargetSet.has(mt)) throw new Error('Duplicate metric+target: ' + mt);
        extraMetricTargetSet.add(mt);
      }
    });
    return { total: GATE_WINS.length, tierCounts, catCounts };
  }

  return {
    GATE_WINS,
    XP_MAP,
    LEVEL_CONFIG,
    CELEBRATION_LINES,
    getStats,
    evaluateWins,
    getLevel,
    computeTotalXp,
    getTitleOptions,
    getCelebrationLine,
    validateCatalogue
  };
}));
