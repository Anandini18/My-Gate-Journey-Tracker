/**
 * growth_messages.js - Reactive tone-aware messages, 100+ original quotes, and category tips
 */
(function (root, factory) {
  const mod = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else root.GrowthMessages = mod;
}(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  const HIST_KEY = 'gt_growth_msg_hist_v1';

  const POOLS = {
    not_started: {
      gentle: [
        'No big plan needed, {name}. Only {tiny}.',
        '{name}, zero ticks so far — pick {quest} and start gently.',
        'The first minute is the whole hurdle, {name}. Try {tiny}.',
        'A blank trail just means a fresh start, {name}. Begin with {tiny}.',
        '{name}, even 30 seconds on {quest} breaks the seal.',
        'Start messy, start small, {name} — just do {tiny}.',
        'Your future self is cheering for one tiny yes, {name}.',
        '{name}, don’t wait for energy; {tiny} creates it.',
        'One small step on {quest} flips the whole day, {name}.',
        'Take a breath, {name}, and claim your first win with {tiny}.'
      ],
      push: [
        '{name}, you’re not doing it yet. Come on, just {tiny}. You can.',
        'No negotiating, {name}. Start {quest} right now — {tiny}.',
        '{name}, drop the scrolling and earn your first hit in 60 seconds.',
        'You promised yourself {quest}, {name}. Keep the promise.',
        'Five minutes of effort beats a whole evening of regret, {name}.',
        '{name}, you’ve solved harder GATE problems than {tiny}. Move!',
        'Stand up, {name}. Action creates motivation, not the reverse.',
        'Clock’s running, {name}. Hit the monster once with {tiny}.',
        'Don’t let today drift, {name}. Knock out {quest} now.',
        '{name}, no overthinking — do {tiny} and tap the button.'
      ]
    },
    partly_done: {
      gentle: [
        'Look at you go, {name}. {left} more and the monster is gone.',
        'Nice momentum, {name}! Keep that rhythm warm with {quest}.',
        'You’ve already shown up today, {name}. {left} left on the trail.',
        'Steady progress, {name}. {quest} is waiting whenever you’re ready.',
        'The flywheel is spinning, {name}. Only {left} more quest(s) to clear.',
        '{name}, you’re closer to a complete day than ten minutes ago.',
        'Keep the chain alive gently, {name} — next up is {quest}.',
        'Good pace, {name}. Even {tiny} moves you forward.',
        '{name}, your constellation star is {left} step(s) away.',
        'One step at a time, {name} — you’re already mid-stride.'
      ],
      push: [
        'Keep pushing, {name}! {left} more and that monster drops.',
        'Don’t coast now, {name} — {quest} is right in front of you.',
        '{name}, you’re already moving. Finish {quest} before excuses creep in.',
        'Half-cleared trails don’t open chests, {name}. {left} to go!',
        'Stay locked in, {name}. Knock {quest} out right now.',
        '{name}, ride this momentum straight through {quest}.',
        'You started strong, {name} — now close the gap ({left} left).',
        'No slowing down, {name}. Hit {quest} next.',
        '{name}, make today’s monster regret showing up. {left} left!',
        'Finish what you started, {name}. Next target: {quest}.'
      ]
    },
    one_left: {
      gentle: [
        'So close, {name}. {quest} is the final blow.',
        'Just {quest} left, {name} — one last gentle push for tonight’s star.',
        '{name}, the monster is down to 1 HP. Finish with {quest}!',
        'Only {quest} stands between you and a complete day, {name}.',
        'Almost a clean sweep, {name}. Even {tiny} seals the chest!',
        '{name}, one last tiny yes on {quest} and you’re 100% done.',
        'Look at that trail, {name} — only {quest} remaining.',
        'You’re one tap from victory, {name}. Go clear {quest}.',
        '{name}, close the final ring with {quest} and rest proud.',
        'Last station on the trail, {name}: {quest}.'
      ],
      push: [
        '1 quest left, {name}. {quest} is the final blow — take it!',
        'The monster is at 1 HP, {name}! Finish {quest} right now!',
        'Don’t stop at 90%, {name}. Clear {quest} and claim the chest.',
        '{name}, one single quest left: {quest}. Zero excuses now.',
        'Finish the fight, {name}! Knock out {quest} and collect your reward.',
        'You’re right at the summit, {name} — {quest} finishes it.',
        '{name}, nobody stops one step from the chest. Do {quest}!',
        'One last hit, {name}. {quest} — go!',
        'Close it out, {name}. {quest} is all that’s left.',
        'End today undefeated, {name}: clear {quest}.'
      ]
    },
    missed_yesterday: {
      gentle: [
        'Yesterday’s gone, {name}. Never miss twice. Start with {tiny}.',
        'One blank day doesn’t erase weeks of work, {name}. Try {tiny}.',
        'Fresh page today, {name}. Earn that +5 XP comeback bonus.',
        '{name}, leave yesterday in yesterday — today only asks for {tiny}.',
        'A stumble isn’t a stop, {name}. Step back on the trail with {quest}.',
        'Welcome back, {name}. One small yes on {quest} restarts everything.',
        '{name}, the best streaks belong to people who came back after a miss.',
        'No guilt today, {name} — just {tiny} to get rolling again.',
        'Today is clean and unspent, {name}. Start with {quest}.',
        '{name}, bounce back gently: {tiny} is enough to begin.'
      ],
      push: [
        'Yesterday slipped, {name}. Never miss twice — do {tiny} now.',
        'Leave yesterday behind, {name}, and prove it with {quest} right now.',
        '{name}, comebacks start with action, not regret. Hit {quest}!',
        'One missed day is fine, {name}; two is a habit. Break it with {tiny}.',
        'Reset the scoreboard today, {name}. Claim that +5 XP comeback!',
        '{name}, shake off yesterday and knock out {quest}.',
        'No brooding over yesterday, {name}. Get up and do {tiny}.',
        'Show up stronger today, {name}. {quest} is waiting.',
        '{name}, turn yesterday’s miss into today’s fuel.',
        'Back on the trail, {name} — {tiny} right now.'
      ]
    },
    missed_several: {
      gentle: [
        'Welcome back, {name}. No catching up, just one small quest: {tiny}.',
        'Forget the missed days, {name} — today is a brand new Day 1.',
        '{name}, lower the bar until it feels effortless: start with {tiny}.',
        'A pause doesn’t mean quitting, {name}. Glad you’re here.',
        'No marathon needed today, {name} — just {tiny} on {quest}.',
        '{name}, your constellation still has room for tonight’s star.',
        'Restart gently, {name}. Consistency is a skill you’re practicing.',
        '{name}, you don’t owe yesterday anything. Only {tiny} today.',
        'The trail is always open, {name}. Tap {quest} when ready.',
        'One tiny tick breaks any dry spell, {name}. Try {tiny}.'
      ],
      push: [
        'Welcome back, {name}. Zero catching up — just crush {tiny} right now.',
        'Long pause over, {name}. Day 1 starts this minute with {quest}.',
        '{name}, break the rust off right now: {tiny}.',
        'Don’t look back at the calendar, {name}. Look at {quest} and move.',
        'You’re back in the arena, {name}. Take one swing: {tiny}.',
        '{name}, rebuild momentum from one honest tick on {quest}.',
        'Stop waiting for Monday, {name}. Start today with {tiny}.',
        'One win today changes the whole week, {name}. Go get {quest}.',
        '{name}, prove you’re still in this — {tiny} now.',
        'Back to business, {name}. Clear {quest}.'
      ]
    },
    late_night: {
      gentle: [
        'The quest now is sleep, {name}. Close the books and wind down.',
        '{name}, future-you wants that restful sleep. Start dimming screens.',
        'Night is here, {name}. Wrap up gently and protect tomorrow’s energy.',
        '{name}, great mornings are quietly built right now at bedtime.',
        'Let the day rest, {name} — head toward bed on time.',
        'Check off your night routine, {name}, and give your brain real rest.',
        '{name}, sleep is the save button for everything you studied today.',
        'Almost bedtime, {name}. Close up with pride.',
        '{name}, trade late scrolling for a calm, rested morning.',
        'Wind down, {name} — tomorrow’s 5:30 AM starts tonight.'
      ],
      push: [
        'The quest now is sleep, {name}. Close the books right now.',
        'Don’t steal tomorrow’s focus for midnight scrolling, {name}. Bedtime!',
        '{name}, screens down! Protect that 5:30 AM wake-up.',
        'Stop negotiating with bedtime, {name}. Wrap up and sleep.',
        '{name}, your rank needs deep sleep more than one more tired hour.',
        'Put the phone across the room, {name}. Night quest starts now.',
        'Close the tabs, {name}. Head to bed on time.',
        '{name}, discipline at night makes morning effortless. Go sleep.',
        'Shut it down for tonight, {name} — rest like an athlete.',
        '{name}, bedtime is a non-negotiable quest. Lock it in.'
      ]
    },
    streak: {
      gentle: [
        '{streak} days, {name}. You’re becoming someone who shows up.',
        'Look at that {streak}-day flame, {name} — quiet self-trust in action.',
        '{name}, {streak} days in a row! Every small tick added up to this.',
        'Steady, calm, {streak} days strong, {name}. Keep going gently.',
        '{name}, your {streak}-day streak is proof your word means something.',
        'Celebrating {streak} days with you, {name}! Guard that flame.',
        '{streak} days of showing up, {name} — even on tired ones.',
        'Your future GATE-day self is standing on this {streak}-day streak, {name}.',
        '{name}, {streak} days! Habits are starting to run on autopilot.',
        'Keep rolling, {name} — {streak} days and counting.'
      ],
      push: [
        '{streak} days, {name}! Don’t you dare break that flame — next: {quest}.',
        '{streak}-day streak, {name}! Champions protect the chain on busy days.',
        '{name}, {streak} days proves you can. Now keep the standard high!',
        'Guard that {streak}-day flame, {name}. Knock out {quest}!',
        '{streak} days strong, {name} — keep stacking wins.',
        'Nobody hands out a {streak}-day streak, {name}. You earned it.',
        '{name}, {streak} days! Make it {streak} + 1 today.',
        'Stay hungry, {name} — {streak} days is just the base camp.',
        '{name}, protect the streak with {quest} right now.',
        '{streak} days locked in, {name}. Keep the pace!'
      ]
    },
    complete: {
      gentle: [
        'Every quest cleared, {name}. Rest like a champion.',
        'All done, {name}! You kept every promise you made to yourself today.',
        'Ring closed, monster defeated, star earned! Smile, {name}.',
        '{name}, 100% today — that’s how quiet greatness is built.',
        'Clean sweep, {name}! Enjoy the rest of your day guilt-free.',
        'Every station cleared, {name}. Tomorrow will feel lighter.',
        '{name}, consistency looks really good on you. Complete day unlocked!',
        'Open your daily chest, {name} — you earned every spark today.',
        'Zero loose ends, {name}. Take a deep breath and be proud.',
        '{name}, another star added to your constellation. Well done!'
      ],
      push: [
        'Every quest cleared, {name}! Rest like a champion — same fire tomorrow.',
        'Monster defeated, {name}! 100% cleared. Enjoy the win!',
        'Clean sweep, {name}! That’s what keeping promises looks like.',
        '{name}, total domination today. Claim your chest and recharge!',
        'All quests down, {name}. You owned today from start to finish.',
        'Undefeated today, {name}! Lock in your rest and repeat tomorrow.',
        '{name}, 100% cleared — you’re building an unstoppable standard.',
        'Boss down, chest unlocked, {name}! Stand tall.',
        'Every single box ticked, {name}. Pure execution.',
        '{name}, you showed up and finished everything. Respect.'
      ]
    }
  };

  // 105 original motivational quotes (no unverified attributions)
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
    'Protect your sleep like your rank depends on it — because your memory does.',
    'Action cures anxiety faster than planning ever will.',
    'You do not rise to your goals; you fall to your daily defaults.',
    'One glass of water and five deep breaths can rescue a sluggish afternoon.',
    'Make starting so easy that saying yes takes less effort than making an excuse.',
    'The monster grows only when you negotiate with the snooze button.',
    'A tiny rep today keeps the identity alive for tomorrow.',
    'Quiet mornings build loud results months later.',
    'Never measure a day by how you felt at 6 AM; measure it by what you still chose to do.',
    'Momentum is fragile at the start and unstoppable once it rolls.',
    'Put tomorrow’s tools on your desk tonight and watch friction disappear.',
    'Your future self is watching what you do in the next five minutes.',
    'Do not wait for mood; mood follows movement.',
    'Even a 50% day beats a 0% day by miles.',
    'Every completed quest is a vote for the person you are becoming.',
    'Confidence is built in private before it ever shows up in a mock score.',
    'Treat rest as part of training, not the opposite of it.',
    'A cluttered night steals focus from a crisp morning.',
    'Start before you feel ready; readiness arrives mid-step.',
    'The hardest push-up is getting onto the floor.',
    'Keep promises to yourself with the same respect you give a friend.',
    'Missed days are data, not verdicts.',
    'One honest tick is worth a hundred grand intentions.',
    'Guard the first hour of your morning and the rest of the day follows.',
    'When willpower runs low, rely on cues, not pep talks.',
    'Small wins compound faster than occasional heroics.',
    'Closing your books on time is a skill, just like solving recurrences.',
    'Calm repetition beats frantic cramming every single month.',
    'You are one good night of sleep away from clearer thinking.',
    'Let the tiny version be your safety net, never your ceiling.',
    'Notice what tripped you up once, then redesign tomorrow’s cue.',
    'A streak is just today’s decision repeated gently.',
    'Energy is earned by moving your body, not by staring at a screen.',
    'The best time to wind down is thirty minutes before you think you need to.',
    'Every page read and every problem solved leaves a trace.',
    'Do not let perfection talk you out of a good enough day.',
    'Your environment whispers what to do; arrange your room for success.',
    'Celebration wires habits into your brain faster than self-criticism.',
    'Be kinder to yesterday and firmer with the next ten minutes.',
    'Greatness in March is built in ordinary mornings in December.',
    'When stuck, shrink the step until you can start in five seconds.',
    'A tidy desk invites a tidy mind.',
    'Hydration, movement, sleep: the unglamorous trio behind peak focus.',
    'You never regret an early morning once you are awake.',
    'Leave screens outside the bedroom and watch your mornings transform.',
    'Progress is quiet; only quitting makes a scene.',
    'Do the thing you are avoiding for just two minutes.',
    'Strength grows in the reps you almost skipped.',
    'Consistency turns intimidating syllabi into manageable chapters.',
    'Every summit looks steep from the parking lot; just start walking.',
    'Trust the boring days — they do the heavy lifting.',
    'A steady flame outlasts a firework.',
    'Your attention is your sharpest tool; spend it deliberately.',
    'One good choice at 9:30 PM buys two great hours at 5:30 AM.',
    'Stop counting how far is left; count how much you already built.',
    'Habits are bridges between who you are and who you want to be.',
    'Even a short walk resets a tangled mind.',
    'Write one honest line at night and sleep lighter.',
    'Victory is rarely dramatic; it looks like ticking three small boxes.',
    'Let your calendar reflect what you value, not what distracted you.',
    'Keep the bar low enough to clear, high enough to matter.',
    'You are allowed to restart as many times as it takes.',
    'Focus is saying no to a hundred decent things for one important thing.',
    'A rested brain solves in ten minutes what a tired brain fights for an hour.',
    'Build systems that work even on your worst Tuesday.',
    'Gratitude and grit belong in the same backpack.',
    'Every completed month is a constellation you drew yourself.',
    'Don’t break the chain twice; one off-day is just a breather.',
    'Movement shakes off mental cobwebs faster than caffeine.',
    'Put your alarm where your feet have to find it.',
    'Real discipline feels calm, not frantic.',
    'Small daily anchors keep stormier weeks steady.',
    'You already know what to do; now make it easy to begin.',
    'Praise yourself for starting, not only for finishing.',
    'The gap between knowing and doing is bridged by one tiny action.',
    'Protect your evenings if you want to own your mornings.',
    'A clear cue beats a loud reminder.',
    'Show up, do the work, log honestly, rest well.',
    'Your streak is a mirror of your daily respect for yourself.',
    'Keep your goals visible and your excuses small.',
    'One habit mastered makes the next habit twice as easy.',
    'Never underestimate ten focused minutes.',
    'Let today’s theme remind you that every day is fresh.',
    'You are building a life, not just a test score.',
    'Stay patient with slow growth; roots grow before branches.',
    'End the day proud of how you treated your mind and body.',
    'Tomorrow’s energy is being decided tonight.',
    'Keep going — the view from the summit is worth every step.',
    'You don’t need more hours; you need cleaner transitions.',
    'Begin with what is right in front of you.',
    'Every tick is a quiet promise kept.',
    'Shine steady, Nandini — one quest at a time.',
    'Today is a great day to surprise yourself.',
    'Finish small, sleep deep, rise early.'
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
    Morning: [
      'Link your morning quest to turning off your alarm or drinking your first glass of water.',
      'Prepare everything the night before so morning decisions are zero.'
    ],
    Body: [
      'Shrink physical habits to a 60-second starter on tired days so you never break the chain.',
      'Pair movement with a natural break like right after lunch.'
    ],
    Mind: [
      'Do mindfulness or journaling right before opening or closing your study desk.',
      'Keep a pen on your journal so writing one line takes under 20 seconds.'
    ],
    Study: [
      'Write tomorrow’s very first problem or lecture number on a sticky note before sleeping.',
      'Start with a 5-minute warm-up problem to beat inertia.'
    ],
    Night: [
      'Dim lights 45 minutes before bed so your brain gets a clear sleep cue.',
      'Charge your phone outside the bedroom overnight.'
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
    const left = Math.max(0, today.scheduled - today.positive);

    if (today.scheduled > 0 && today.complete) return 'complete';
    if (left === 1 && today.scheduled > 1) return 'one_left';
    if (stats.missedDaysBeforeToday >= 2 && today.positive === 0) return 'missed_several';
    if (stats.missedDaysBeforeToday === 1 && today.positive === 0) return 'missed_yesterday';
    if (stats.currentStreak > 0 && (stats.currentStreak === 3 || stats.currentStreak === 7 || stats.currentStreak === 14 || stats.currentStreak === 21 || stats.currentStreak % 30 === 0)) {
      return 'streak';
    }
    if ((hour >= 21 || hour < 4) && left > 0) return 'late_night';
    if (today.positive === 0) return 'not_started';
    return 'partly_done';
  }

  function fillPlaceholders(tpl, ctx) {
    return String(tpl || '')
      .replace(/\{name\}/g, ctx.name || 'Nandini')
      .replace(/\{quest\}/g, ctx.quest || 'your next quest')
      .replace(/\{tiny\}/g, ctx.tiny || 'one tiny step')
      .replace(/\{left\}/g, String(ctx.left != null ? ctx.left : 1))
      .replace(/\{streak\}/g, String(ctx.streak != null ? ctx.streak : 0));
  }

  function pickDailyMessage(stats, data, dateStr, nowDate, nextPendingHabit) {
    const stateKey = determineState(stats, data, nowDate);
    const tone = (data && data.settings && data.settings.tone === 'push') ? 'push' : 'gentle';
    const stateObj = POOLS[stateKey] || POOLS.not_started;
    const pool = stateObj[tone] || stateObj.gentle;
    const today = stats.todaySummary || { scheduled: 0, positive: 0 };
    const left = Math.max(1, today.scheduled - today.positive);

    const ctx = {
      name: 'Nandini',
      quest: nextPendingHabit ? nextPendingHabit.title : 'your next quest',
      tiny: nextPendingHabit ? nextPendingHabit.tiny : 'one tiny step',
      left,
      streak: stats.currentStreak || 0
    };

    const hist = readHistory();
    const cacheKey = `${dateStr}::${stateKey}::${tone}::${today.positive}`;
    if (hist[cacheKey] && pool.indexOf(hist[cacheKey]) !== -1) {
      return { stateKey, tone, text: fillPlaceholders(hist[cacheKey], ctx) };
    }

    const recentlyUsed = new Set();
    Object.keys(hist).forEach((k) => {
      const parts = k.split('::');
      if (parts.length >= 2 && /^\d{4}-\d{2}-\d{2}$/.test(parts[0])) {
        const diff = Math.abs(daysBetween(parts[0], dateStr));
        if (diff > 0 && diff <= 14) recentlyUsed.add(hist[k]);
      }
    });

    const candidates = pool.filter((line) => !recentlyUsed.has(line));
    const list = candidates.length > 0 ? candidates : pool;
    let hash = 0;
    const seed = `${dateStr}:${stateKey}:${tone}:${today.positive}`;
    for (let i = 0; i < seed.length; i++) hash = ((hash << 5) - hash + seed.charCodeAt(i)) | 0;
    const chosenTpl = list[Math.abs(hash) % list.length];

    hist[cacheKey] = chosenTpl;
    Object.keys(hist).forEach((k) => {
      const dPart = k.split('::')[0];
      if (/^\d{4}-\d{2}-\d{2}$/.test(dPart) && daysBetween(dPart, dateStr) > 30) {
        delete hist[k];
      }
    });
    writeHistory(hist);
    return { stateKey, tone, text: fillPlaceholders(chosenTpl, ctx) };
  }

  function pickDailyQuote(dateStr, offset) {
    let hash = 0;
    for (let i = 0; i < dateStr.length; i++) hash = ((hash << 5) - hash + dateStr.charCodeAt(i)) | 0;
    const idx = (Math.abs(hash) + (Number(offset) || 0)) % ORIGINAL_QUOTES.length;
    return ORIGINAL_QUOTES[idx];
  }

  function pickStruggleTip(insights, dateStr) {
    let targetKey = 'general';
    if (insights && Array.isArray(insights.byHabit) && insights.byHabit.length > 0 && insights.totalPositive > 0) {
      const sorted = insights.byHabit.slice().sort((a, b) => a.pct - b.pct);
      const lowest = sorted[0];
      if (lowest && lowest.pct < 85) {
        if (TIPS[lowest.id]) targetKey = lowest.id;
        else if (lowest.category && TIPS[lowest.category]) targetKey = lowest.category;
      }
    }
    const pool = TIPS[targetKey] || TIPS.general;
    let hash = 0;
    const s = `${dateStr}:${targetKey}`;
    for (let i = 0; i < s.length; i++) hash = ((hash << 5) - hash + s.charCodeAt(i)) | 0;
    return {
      habitId: targetKey,
      text: pool[Math.abs(hash) % pool.length]
    };
  }

  return {
    POOLS,
    ORIGINAL_QUOTES,
    TIPS,
    determineState,
    pickDailyMessage,
    pickDailyQuote,
    pickStruggleTip
  };
}));
