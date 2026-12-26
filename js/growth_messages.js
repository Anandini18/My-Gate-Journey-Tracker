/**
 * growth_messages.js - Quotes, nudges, priority message picker & struggle-based tips
 * All quotes are original lines. Tone: warm, playful, honest friend to Nandini.
 */
(function (root, factory) {
  const mod = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else root.GrowthMessages = mod;
}(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  const HIST_KEY = 'gt_growth_msg_hist_v1';

  const MESSAGES = {
    not_started: [
      'Nandini, the list is still waiting. Come on, just one push-up.',
      'Nandini, zero ticks so far — pick the easiest one and start the ring.',
      'The hardest part is the first minute, Nandini. Give me one tiny win.',
      'Nandini, your future self is quietly cheering for the first tick today.',
      'Morning light is here, Nandini. One small action flips the whole day.',
      'Don’t wait for a big burst of energy, Nandini — just do the tiny version.',
      'Nandini, even 30 seconds of movement counts. Break the seal!',
      'A blank ring is just an open invitation, Nandini. Tap one.',
      'Nandini, start messy, start small, just start.',
      'Coffee tastes better after your first tick, Nandini. Go claim it.',
      'Nandini, one small yes right now beats a perfect plan at midnight.',
      'Hey Nandini, the clock is ticking gently — give today its first spark.'
    ],
    push_me: [
      'Nandini, you’re not doing it yet. Get up. One. You can.',
      'No negotiating with the snooze button, Nandini. Move right now.',
      'Nandini, stop scrolling and earn your first tick in the next 60 seconds.',
      'You promised yourself this, Nandini. Keep the promise — even the tiny one.',
      'Nandini, five minutes of discomfort beats a whole evening of regret.',
      'Drop the excuses, Nandini. One push-up or one glass of water. Now.',
      'Nandini, discipline is just doing it before you feel like it.',
      'Don’t let today drift, Nandini. Take charge of the next two minutes.',
      'Nandini, you’ve handled harder GATE problems than this. Knock it out.',
      'Stand up, Nandini. Action creates motivation, not the other way around.',
      'Nandini, no overthinking. Tap the button after you do the thing.',
      'Clock’s running, Nandini. Show up for yourself right now.'
    ],
    partly_done: [
      'Look at you, already moving. One more and the ring closes.',
      'Nice start, Nandini! Keep that momentum warm.',
      'Halfway feels good, Nandini — finish what you started today.',
      'Nandini, the flywheel is spinning now. Ride it to the next habit.',
      'You already showed up once today, Nandini. One more small yes!',
      'Steady progress, Nandini. Your constellation is waiting for tonight’s star.',
      'Nandini, you’re closer to a complete day than you were ten minutes ago.',
      'Keep the chain alive, Nandini — just one more check.',
      'Momentum loves company, Nandini. Knock out the next one.',
      'Nandini, you’ve built the spark; now let’s close the circle.',
      'Good pace, Nandini. Finish the remaining quest before evening gets busy.',
      'One step at a time, Nandini — and you’re already mid-stride.'
    ],
    missed_yesterday: [
      'Yesterday is over. Today only asks for one small yes.',
      'Nandini, one blank square doesn’t erase weeks of effort. Start fresh today.',
      'Fresh page today, Nandini. Let’s earn that +5 XP comeback bonus.',
      'Yesterday was rest; today is your comeback, Nandini.',
      'Nandini, never miss twice — one tiny tick today keeps your rhythm alive.',
      'Leave yesterday in yesterday, Nandini. Focus only on the next tick.',
      'A stumble isn’t a stop, Nandini. Step right back onto the path.',
      'Nandini, you’re one tick away from being right back in motion.',
      'Today is clean and unspent, Nandini. Claim one win early.',
      'Nandini, the best streaks are built by people who came back after a miss.',
      'No guilt, Nandini — just one tiny action to restart the engine.',
      'Welcome back, Nandini. Let’s make today count.'
    ],
    missed_several: [
      'No catching up needed. Pick the easiest habit and restart there.',
      'Nandini, forget the missed days — today is a brand new Day 1.',
      'Start tiny today, Nandini. Even 1 push-up rebuilds the bridge.',
      'Nandini, you don’t owe yesterday anything. Just show up for one habit now.',
      'A pause doesn’t mean quitting, Nandini. Glad you’re back here.',
      'Nandini, lower the bar for today until it feels effortless, then step over it.',
      'One tiny tick breaks a week of stillness, Nandini. Pick the easiest one.',
      'Nandini, your constellation still has room for tonight’s star.',
      'No marathon today, Nandini — just put one foot in front of the other.',
      'Welcome back to the desk, Nandini. One small habit is enough for today.',
      'Nandini, restart gently. Consistency is a skill you’re practicing.',
      'The door is always open, Nandini. Tap one tiny quest and breathe.'
    ],
    evening: [
      'Nandini, future-you wants that 10 PM bedtime. Start closing up.',
      'Evening check, Nandini: finish any open quest and let the night be peaceful.',
      'Nandini, dim the screens soon — tomorrow’s 5:30 AM starts tonight.',
      'Almost bedtime, Nandini. Wrap up strong and protect your sleep.',
      'Nandini, the moon is out. Close your remaining ring and wind down.',
      'Don’t trade tomorrow’s focus for late-night scrolling, Nandini.',
      'Nandini, one last check-in before 10 PM — you’ll thank yourself at sunrise.',
      'Time to land the plane for today, Nandini. Finish up and rest well.',
      'Nandini, great mornings are quietly built at 9:30 PM.',
      'Check your evening quests, Nandini, then give your brain real rest.',
      'Nandini, close the books with pride and head toward bed on time.',
      'Night is falling, Nandini — lock in today’s star and recharge.'
    ],
    complete: [
      'All done! You kept every promise you made to yourself today.',
      'Ring closed, star earned! Sleep proud tonight, Nandini.',
      'Nandini, 100% today — that’s how quiet greatness is built.',
      'Every single quest ticked, Nandini. Enjoy the rest of your day guilt-free.',
      'Nandini, another star added to your constellation. Beautifully done.',
      'You showed up completely today, Nandini. Take a deep breath and smile.',
      'Full marks on today’s promises, Nandini. Tomorrow will feel lighter.',
      'Nandini, consistency looks really good on you. Complete day unlocked!',
      'Zero excuses, all heart — another complete day in the bank, Nandini.',
      'Nandini, you did what you said you’d do. Nothing beats that feeling.',
      'Clean sweep, Nandini! Rest well and let the compound interest work.',
      'Look at that closed ring, Nandini. You earned every bit of it.'
    ],
    streak_milestone: [
      'Look at that streak, Nandini! Every day you kept going added up to this.',
      'Nandini, your streak just hit a milestone — that’s real self-trust.',
      'Days into weeks, Nandini! Your habits are starting to run on autopilot.',
      'Nandini, this flame didn’t happen by luck — it happened because you showed up.',
      'Milestone streak, Nandini! Even on tired days, you found a way.',
      'Nandini, you’re proving to yourself that your word means something.',
      'That streak number is proof of quiet discipline, Nandini.',
      'Nandini, keep guarding that flame — you’re building something rare.',
      'Another streak milestone unlocked, Nandini. Steady, calm, unstoppable.',
      'Nandini, look how far one tiny habit a day has carried you.',
      'Milestone reached, Nandini! Celebrate with a deep breath and keep rolling.',
      'Nandini, your future GATE-day self is standing on the shoulders of this streak.'
    ]
  };

  const ORIGINAL_QUOTES = [
    'Small promises kept before sunrise quietly rewrite your entire year.',
    'You do not need a dramatic Monday; you need an honest Tuesday.',
    'Sleep is not lost study time; it is the save button for everything you learned.',
    'The tiny version is not cheating — it is how you keep the door open on hard days.',
    'Discipline feels heavy only until it becomes your normal rhythm.',
    'A calm morning is worth two frantic hours at midnight.',
    'Consistency is simply refusing to let one off-day become an off-week.',
    'Your habits are the quiet scaffolding holding up your GATE rank.',
    'Rest on purpose, start on time, and trust the slow accumulation.',
    'Show up for ten minutes on the days you want to quit; those are the days that count.',
    'Every star in the constellation was once just one ordinary evening.',
    'Protect your sleep like your rank depends on it — because your memory does.'
  ];

  const TIPS = {
    wake: [
      'Put your phone alarm across the room so you have to stand up to turn it off.',
      'Keep a full glass of water beside your bed and drink it before looking at any screen.',
      'Set out tomorrow’s study notebook and pen tonight so 5:30 AM has zero friction.'
    ],
    exercise: [
      'Keep your exercise clothes right beside the bed so you can change without thinking.',
      'On low-energy days, commit to just 1 push-up or 60 seconds of stretching — never zero.',
      'Anchor movement right after brushing your teeth so it runs on autopilot.'
    ],
    sleep: [
      'Set a “start winding down” alarm at 9:15 PM to close books and dim bright lights.',
      'If 10 PM keeps slipping, move your bedtime 15 minutes earlier every few days.',
      'Park your phone outside arm’s reach by 9:30 PM so late-night scrolling cannot steal tomorrow.'
    ],
    general: [
      'Pair a new habit with something you already do every day (“After X, I will Y”).',
      'Use the tiny version whenever life gets chaotic — keeping the chain alive matters most.',
      'Note one quick line about what helped or blocked you; patterns appear within a week.'
    ]
  };

  function readHistory() {
    try {
      const s = typeof localStorage !== 'undefined' ? localStorage : (root.localStorage || null);
      if (!s) return {};
      const raw = s.getItem(HIST_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function writeHistory(hist) {
    try {
      const s = typeof localStorage !== 'undefined' ? localStorage : (root.localStorage || null);
      if (!s) return;
      s.setItem(HIST_KEY, JSON.stringify(hist));
    } catch (_) {}
  }

  function daysBetween(d1, d2) {
    const a = new Date(d1 + 'T00:00:00');
    const b = new Date(d2 + 'T00:00:00');
    return Math.round((b - a) / 86400000);
  }

  function determineState(stats, data, nowDate) {
    const now = nowDate instanceof Date ? nowDate : new Date();
    const hour = now.getHours();
    const today = stats.todaySummary || { scheduled: 0, positive: 0, complete: false };
    const tone = (data && data.settings && data.settings.tone) || 'gentle';

    if (today.scheduled > 0 && today.complete) return 'complete';
    if (stats.missedDaysBeforeToday === 1 && today.positive > 0) return 'missed_yesterday';
    if (stats.missedDaysBeforeToday >= 2) return 'missed_several';
    if (stats.missedDaysBeforeToday === 1) return 'missed_yesterday';
    if (stats.currentStreak > 0 && (stats.currentStreak === 3 || stats.currentStreak === 7 || stats.currentStreak === 14 || stats.currentStreak === 21 || stats.currentStreak % 30 === 0)) {
      return 'streak_milestone';
    }
    if (hour >= 20 && today.scheduled > today.positive) return 'evening';
    if (today.positive === 0) return tone === 'push' ? 'push_me' : 'not_started';
    if (today.positive > 0 && today.positive < today.scheduled) return 'partly_done';
    return tone === 'push' ? 'push_me' : 'not_started';
  }

  /**
   * Picks a stable message for (dateStr, stateKey) and avoids repeating within 14 days.
   */
  function pickDailyMessage(stats, data, dateStr, nowDate) {
    const stateKey = determineState(stats, data, nowDate);
    const pool = MESSAGES[stateKey] || MESSAGES.not_started;
    const hist = readHistory();
    const dayCacheKey = `${dateStr}::${stateKey}`;

    if (hist[dayCacheKey] && pool.indexOf(hist[dayCacheKey]) !== -1) {
      return { stateKey, text: hist[dayCacheKey] };
    }

    // Collect lines used in the last 14 days
    const recentlyUsed = new Set();
    Object.keys(hist).forEach((k) => {
      const parts = k.split('::');
      if (parts.length === 2 && /^\d{4}-\d{2}-\d{2}$/.test(parts[0])) {
        const diff = Math.abs(daysBetween(parts[0], dateStr));
        if (diff > 0 && diff <= 14) recentlyUsed.add(hist[k]);
      }
    });

    const candidates = pool.filter((line) => !recentlyUsed.has(line));
    const list = candidates.length > 0 ? candidates : pool;

    // Deterministic hash from dateStr + stateKey
    let hash = 0;
    const seedStr = `${dateStr}:${stateKey}`;
    for (let i = 0; i < seedStr.length; i++) {
      hash = ((hash << 5) - hash + seedStr.charCodeAt(i)) | 0;
    }
    const chosen = list[Math.abs(hash) % list.length];

    hist[dayCacheKey] = chosen;
    // Prune entries older than 30 days
    Object.keys(hist).forEach((k) => {
      const dPart = k.split('::')[0];
      if (/^\d{4}-\d{2}-\d{2}$/.test(dPart) && daysBetween(dPart, dateStr) > 30) {
        delete hist[k];
      }
    });
    writeHistory(hist);
    return { stateKey, text: chosen };
  }

  function pickDailyQuote(dateStr) {
    let hash = 0;
    for (let i = 0; i < dateStr.length; i++) {
      hash = ((hash << 5) - hash + dateStr.charCodeAt(i)) | 0;
    }
    return ORIGINAL_QUOTES[Math.abs(hash) % ORIGINAL_QUOTES.length];
  }

  function pickStruggleTip(insights, dateStr) {
    let targetId = 'general';
    if (insights && Array.isArray(insights.byHabit) && insights.byHabit.length > 0) {
      const sorted = insights.byHabit.slice().sort((a, b) => a.pct - b.pct);
      const lowest = sorted[0];
      if (lowest && lowest.pct < 85 && TIPS[lowest.id]) {
        targetId = lowest.id;
      }
    }
    const pool = TIPS[targetId] || TIPS.general;
    let hash = 0;
    const s = `${dateStr}:${targetId}`;
    for (let i = 0; i < s.length; i++) hash = ((hash << 5) - hash + s.charCodeAt(i)) | 0;
    return {
      habitId: targetId,
      text: pool[Math.abs(hash) % pool.length]
    };
  }

  return {
    MESSAGES,
    ORIGINAL_QUOTES,
    TIPS,
    determineState,
    pickDailyMessage,
    pickDailyQuote,
    pickStruggleTip
  };
}));
