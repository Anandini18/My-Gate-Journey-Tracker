/**
 * focus_nudges.js - Daily performance messages for the study timer.
 * Always addressed to Nandini. 66 messages across 14 situations.
 * Pure + deterministic: same day + same situation + same time block = same message,
 * so the text never flickers on re-render.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AppFocusNudges = factory();
}(typeof self !== 'undefined' ? self : this, function () {

  const NAME = 'Nandini';

  // tokens: {mins} minutes studied today, {left} minutes left to goal, {goal} goal label,
  // {streak} current streak days, {run} minutes in current session
  const POOLS = {
    idleMorning: [
      "Good morning, Nandini. One clean block before anything else sets the tone for the day.",
      "Nandini, the morning is the quietest part of your day. Start with just 25 minutes.",
      "A fresh day, Nandini. Open one topic and give it your first focused session.",
      "Nandini, nothing is logged yet and that is perfectly fine. Press start while the day is still yours.",
      "Early hours are gold, Nandini. Pick the hardest subject first."
    ],
    idleMidday: [
      "Nandini, midday is already over. When are you going to start studying?",
      "It is past noon and the timer is still at zero, Nandini. Start with 20 minutes, only 20.",
      "Half the day is gone, Nandini. The other half can still be a good one. Begin now.",
      "Nandini, no study logged yet. Lunch done? Then it is time to open the book.",
      "The afternoon is waiting, Nandini. One short countdown is enough to break the stillness."
    ],
    idleAfternoon: [
      "Nandini, it is already afternoon with no study logged. Set a 30 minute countdown and begin.",
      "Still zero, Nandini. The evening is not too late, but it will not wait forever.",
      "Nandini, a late start is still a start. One session now changes how today looks.",
      "Today is slipping by, Nandini. Choose one chapter and give it 30 honest minutes.",
      "You do not need the perfect mood, Nandini. Just press start."
    ],
    idleEvening: [
      "Nandini, the day is nearly over and nothing is logged. Even 20 minutes protects your streak.",
      "Evening, Nandini. Do not let today be a blank. One small session is better than none.",
      "Nandini, you still have a few hours. A single focused block can save this day.",
      "Rescue the day, Nandini. Set 25 minutes and see how you feel after.",
      "Zero today so far, Nandini. Tomorrow will thank you for starting right now."
    ],
    idleLate: [
      "It is late, Nandini. If you can, do one short session. If not, rest well and win tomorrow.",
      "Nandini, a quick 15 minutes before sleep still counts. Or sleep, and start early.",
      "Late night, Nandini. Be kind to yourself. Plan the first session of tomorrow instead."
    ],
    behind: [
      "You have done {mins} so far, Nandini. A bit behind the day, but one more block closes the gap.",
      "Nandini, there is still room today. {left} to reach your goal.",
      "Slow start, Nandini, but you started. Keep going and the day will balance out.",
      "Nandini, you are behind the pace of your goal. A focused 30 minutes helps a lot.",
      "Do not look at the whole goal, Nandini. Just the next session.",
      "{mins} down, {left} to go, Nandini. Take a short break and go again."
    ],
    onTrack: [
      "Steady, Nandini. {mins} done and you are moving at a healthy pace.",
      "Nice rhythm today, Nandini. Keep stacking sessions.",
      "You are on track, Nandini. Consistency like this wins exams.",
      "{mins} so far, Nandini. Calm and steady beats rushed and tired.",
      "Good momentum, Nandini. One more session and you are well past halfway.",
      "This is how preparation really happens, Nandini. Quietly, one block at a time."
    ],
    strong: [
      "Almost there, Nandini. Only {left} left to reach today's goal.",
      "So close, Nandini. One more short session and the goal is yours.",
      "{mins} studied. You can see the finish line, Nandini.",
      "Strong day, Nandini. Finish what you started.",
      "Nandini, you are in the final stretch. Keep the focus."
    ],
    goalMet: [
      "Daily goal reached, Nandini. That is a day well spent.",
      "Goal done, Nandini. Everything extra now is a bonus.",
      "You showed up and delivered today, Nandini. Be proud.",
      "Nandini, {goal} completed. Rest your mind, you earned it.",
      "Target hit, Nandini. This is exactly how rank-making habits look.",
      "Another goal day in the books, Nandini."
    ],
    beyond: [
      "Way beyond your goal, Nandini. Remember to rest and drink water.",
      "Nandini, this is a monster day. Do not forget to stretch.",
      "{mins} today, Nandini. Incredible discipline. Sleep well tonight.",
      "Past 150 percent of your goal, Nandini. Quality over quantity now, take a break."
    ],
    running: [
      "You are in it, Nandini. {run} minutes of focus so far.",
      "Phone away, Nandini. Only this page matters for now.",
      "Stay with it, Nandini. The urge to quit usually peaks right before focus deepens.",
      "Deep work is happening, Nandini. Do not break the chain.",
      "Every minute here is a minute your future self will thank you for, Nandini.",
      "Breathe, sit tall, keep going, Nandini.",
      "One topic, one page, one more question, Nandini.",
      "This is the hard part and you are doing it, Nandini."
    ],
    comeback: [
      "Welcome back, Nandini. A new session is all it takes to restart the streak.",
      "Missed a few days, Nandini? It happens. Today is the day to begin again.",
      "Nandini, the streak is at zero, but you are not. Start with 20 minutes.",
      "No guilt, Nandini. Just one small session to get the engine running again."
    ],
    streak: [
      "{streak} days in a row, Nandini. Do not let today be the break.",
      "Your streak is {streak} days, Nandini. Protect it with one session.",
      "Nandini, {streak} days of showing up. That is real consistency.",
      "The chain is {streak} days long, Nandini. Add one more link."
    ]
  };

  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h >>> 0);
  }

  function fmtMins(secs) {
    const m = Math.max(0, Math.round(secs / 60));
    if (m < 60) return `${m} min`;
    const h = Math.floor(m / 60), r = m % 60;
    return r ? `${h}h ${r}m` : `${h}h`;
  }

  function fill(text, c) {
    return text
      .replace(/\{mins\}/g, fmtMins(c.todaySecs))
      .replace(/\{left\}/g, fmtMins(Math.max(0, c.goalSecs - c.todaySecs)))
      .replace(/\{goal\}/g, fmtMins(c.goalSecs))
      .replace(/\{streak\}/g, String(c.streak || 0))
      .replace(/\{run\}/g, String(Math.floor((c.runSecs || 0) / 60)));
  }

  /**
   * ctx: { dateKey, hour (0-23, local), minute, todaySecs, goalSecs,
   *        running, runSecs, streak, hasHistory }
   * returns { key, tone, text }  tone: nudge | good | goal | run
   */
  function pick(ctx) {
    const c = Object.assign({ hour: 12, minute: 0, todaySecs: 0, goalSecs: 14400, running: false, runSecs: 0, streak: 0, hasHistory: false, dateKey: '' }, ctx || {});
    const pct = c.goalSecs > 0 ? (c.todaySecs / c.goalSecs) * 100 : 0;
    const elapsedH = ((c.hour + c.minute / 60) - 6 + 24) % 24;
    const expectedPct = Math.min(100, (elapsedH / 16) * 100);
    let pool = 'onTrack', tone = 'good', seedExtra = Math.floor(c.hour / 2);

    if (c.running) {
      pool = 'running'; tone = 'run'; seedExtra = Math.floor((c.runSecs || 0) / 900);
    } else if (pct >= 150) { pool = 'beyond'; tone = 'goal'; }
    else if (pct >= 100) { pool = 'goalMet'; tone = 'goal'; }
    else if (c.todaySecs < 60) {
      tone = 'nudge';
      const h = c.hour;
      if (c.streak === 0 && c.hasHistory && hash(c.dateKey + 'cb') % 3 === 0) pool = 'comeback';
      else if (c.streak >= 3 && hash(c.dateKey + 'st') % 3 === 0) pool = 'streak';
      else if (h >= 6 && h < 12) pool = 'idleMorning';
      else if (h >= 12 && h < 15) pool = 'idleMidday';
      else if (h >= 15 && h < 19) pool = 'idleAfternoon';
      else if (h >= 19 && h < 23) pool = 'idleEvening';
      else pool = 'idleLate';
    } else if (pct >= 75) { pool = 'strong'; }
    else if (elapsedH >= 5 && pct < expectedPct * 0.5) { pool = 'behind'; tone = 'nudge'; }
    else { pool = 'onTrack'; }

    const list = POOLS[pool];
    const idx = hash(`${c.dateKey}|${pool}|${seedExtra}`) % list.length;
    return { key: `${pool}:${idx}`, tone, text: fill(list[idx], c) };
  }

  const total = Object.values(POOLS).reduce((a, l) => a + l.length, 0);
  return { NAME, POOLS, pick, total };
}));
