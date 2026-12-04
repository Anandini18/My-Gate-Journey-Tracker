/**
 * daily_garden.js - Study Garden, Badges, 30 Mascot Lines, Time-of-Day Moods & 1-in-20 Surprise
 * Persists in gt_daily_garden and gt_daily_badges. Respects gt_daily_settings.calm.
 */
(function (root) {
  'use strict';

  const DailyGoals = root.DailyGoals = root.DailyGoals || {};
  const GARDEN_KEY = 'gt_daily_garden';
  const BADGES_KEY = 'gt_daily_badges';

  const ENCOURAGING_LINES = [
    'Quiet steps today build unstoppable momentum.',
    'One checked box is already a win.',
    'Steady beats fast — keep your calm rhythm.',
    'Every concept you lock in stays with you.',
    'Your future self is cheering for this session.',
    'Small progress compounds faster than you think.',
    'Breathe, focus on just this next block.',
    'Consistency looks really good on you.',
    'No rush — clarity comes one lecture at a time.',
    'You showed up today, and that matters most.',
    'Gentle focus turns big syllabi into small wins.',
    'One problem solved is one less mystery on exam day.',
    'Keep it light, keep it steady.',
    'Your study garden grows with every finished day.',
    'Progress is quiet, until suddenly it is huge.',
    'Take a sip of water — you are doing great.',
    'Even 20 minutes of focus shifts the needle.',
    'Trust the plan you set for yourself.',
    'Finish one thing cleanly, then see how you feel.',
    'Calm minds solve harder problems.',
    'You are building real mastery, brick by brick.',
    'Halfway through is closer than you think.',
    'Every revision pass makes recall effortless.',
    'Stay kind to yourself on heavy days.',
    'Look how far your streak and garden have come!',
    'One more tick, or rest if you need it — both are okay.',
    'Sharp focus, soft pace.',
    'Today’s effort is tomorrow’s confidence.',
    'Little roots today, strong trees later.',
    'Proud of you for keeping at it.'
  ];

  const BADGE_DEFS = [
    { id: 'first_tick', title: 'First Tick', desc: 'Complete your first item', icon: 'check-circle' },
    { id: 'first_perfect', title: 'First Perfect Day', desc: 'Finish 100% of a day’s plan', icon: 'sparkles' },
    { id: 'streak_3', title: '3-Day Streak', desc: 'Complete 3 days in a row', icon: 'flame' },
    { id: 'streak_7', title: '7-Day Streak', desc: 'Complete 7 days in a row', icon: 'flame' },
    { id: 'streak_30', title: '30-Day Streak', desc: 'Complete 30 days in a row', icon: 'trophy' },
    { id: 'plan_finisher', title: 'Plan Finisher', desc: 'Complete a subject plan 100%', icon: 'award' },
    { id: 'early_bird', title: 'Early Bird', desc: 'Finish a day before 6pm (5x)', icon: 'sun' },
    { id: 'catchup_hero', title: 'Catch-up Hero', desc: 'Clear 5 overdue items', icon: 'zap' },
    { id: 'marathon', title: 'Marathon', desc: 'Finish 10 lectures in one day', icon: 'target' }
  ];

  const STREAK_CRITTERS = [
    { streak: 3, kind: 'cat', label: 'Cat' },
    { streak: 7, kind: 'fox', label: 'Fox' },
    { streak: 14, kind: 'panda', label: 'Panda' },
    { streak: 30, kind: 'frog', label: 'Frog' },
    { streak: 60, kind: 'bunny', label: 'Bunny' }
  ];

  function getStorage() {
    try {
      return root.localStorage || null;
    } catch (_) {
      return null;
    }
  }

  function readJson(key, fallback) {
    const st = getStorage();
    if (!st) return fallback;
    try {
      const raw = st.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeJson(key, val) {
    const st = getStorage();
    if (!st) return;
    try {
      st.setItem(key, JSON.stringify(val));
      if (root.AppCloudSync && typeof root.AppCloudSync.scheduleSave === 'function') {
        root.AppCloudSync.scheduleSave('dailyGoals');
      }
    } catch (_) {
      // Ignore quota errors
    }
  }

  function icon(name, size) {
    return typeof DailyGoals.icon === 'function' ? DailyGoals.icon(name, size) : '';
  }

  function isCalmMode() {
    if (typeof DailyGoals.getSettings === 'function') {
      return Boolean(DailyGoals.getSettings().calm);
    }
    return false;
  }

  function hashStr(str) {
    let h = 0;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h = (h * 31 + s.charCodeAt(i)) % 1000003;
    }
    return h;
  }

  function buildPlantSvg(speciesIdx) {
    const idx = speciesIdx % 4;
    if (idx === 0) {
      // Sprout
      return '<svg class="dg-garden-svg" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V10"/><path d="M12 13c-3 0-5-2-5-5 3 0 5 2 5 5Z"/><path d="M12 11c3 0 5-2 5-5-3 0-5 2-5 5Z"/><line x1="8" y1="20" x2="16" y2="20"/></svg>';
    }
    if (idx === 1) {
      // Tulip flower
      return '<svg class="dg-garden-svg" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21v-9"/><path d="M8 7c0 3 1.8 5 4 5s4-2 4-5l-2 2-2-3-2 3-2-2Z"/><path d="M12 16c-2.5 0-4-1.2-4-3"/><line x1="9" y1="21" x2="15" y2="21"/></svg>';
    }
    if (idx === 2) {
      // Daisy flower
      return '<svg class="dg-garden-svg" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21v-8"/><circle cx="12" cy="9" r="2.2"/><path d="M12 4.5v2M12 11.5v2M7.5 9h2M14.5 9h2M8.8 5.8l1.4 1.4M13.8 10.8l1.4 1.4M15.2 5.8l-1.4 1.4M10.2 10.8l-1.4 1.4"/></svg>';
    }
    // Small fern / tree
    return '<svg class="dg-garden-svg" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21v-7"/><circle cx="12" cy="9" r="5"/><path d="M9.5 10.5L12 8l2.5 2.5"/><line x1="8" y1="21" x2="16" y2="21"/></svg>';
  }

  function buildCritterFriendSvg(kind) {
    if (kind === 'fox') {
      return '<svg class="dg-garden-svg" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 10L6 4l4 4h4l4-4 1 6c1 4-2 8-7 8s-8-4-7-8Z"/><circle cx="9.5" cy="11.5" r="0.8" fill="currentColor"/><circle cx="14.5" cy="11.5" r="0.8" fill="currentColor"/><path d="M11 14.5l1 1 1-1"/></svg>';
    }
    if (kind === 'panda') {
      return '<svg class="dg-garden-svg" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7" cy="7" r="2.2"/><circle cx="17" cy="7" r="2.2"/><circle cx="12" cy="13" r="6.5"/><circle cx="9.8" cy="12" r="1"/><circle cx="14.2" cy="12" r="1"/><path d="M10.5 15.5q1.5 1.2 3 0"/></svg>';
    }
    // Cat / default
    return '<svg class="dg-garden-svg" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 11V5l3.5 3h5L18 5v6c1.5 2 1.2 6-1.5 7.5-2.5 1.3-6.5 1.3-9 0C4.8 17 4.5 13 6 11Z"/><circle cx="10" cy="12.5" r="0.8" fill="currentColor"/><circle cx="14" cy="12.5" r="0.8" fill="currentColor"/></svg>';
  }

  function syncGardenAndBadges(state, todayStr) {
    const st = state || (typeof DailyGoals.getAll === 'function' ? DailyGoals.getAll() : { plans: [], items: [], tasks: [] });
    const garden = readJson(GARDEN_KEY, { plants: [], critters: [] });
    if (!Array.isArray(garden.plants)) garden.plants = [];
    if (!Array.isArray(garden.critters)) garden.critters = [];

    const plantSet = new Set(garden.plants);
    const items = Array.isArray(st.items) ? st.items : [];
    const tasks = Array.isArray(st.tasks) ? st.tasks : [];

    // Collect all dates that had activity and check 100% completion
    const datesSet = new Set();
    items.forEach(it => { if (it && it.date) datesSet.add(it.date); });
    tasks.forEach(t => {
      if (t && t.progressByDate) {
        Object.keys(t.progressByDate).forEach(d => datesSet.add(d));
      }
    });
    if (todayStr) datesSet.add(todayStr);

    let perfectDaysCount = 0;
    let earlyBirdCount = 0;
    let maxLecturesInDay = 0;
    let totalDoneItems = 0;
    const doneByDate = {};

    items.forEach(it => {
      if (!it || !it.done) return;
      totalDoneItems++;
      doneByDate[it.date] = (doneByDate[it.date] || 0) + 1;
      if (doneByDate[it.date] > maxLecturesInDay) maxLecturesInDay = doneByDate[it.date];
    });

    datesSet.forEach(d => {
      if (typeof DailyGoals.getDayView !== 'function') return;
      const dv = DailyGoals.getDayView(d, st);
      if (dv.assigned > 0 && dv.remaining === 0) {
        perfectDaysCount++;
        if (!plantSet.has(d)) {
          plantSet.add(d);
        }
        // Check Early Bird (finished before 18:00)
        const hasLate = dv.lectureItems.some(it => it.doneAt && Number(String(it.doneAt).slice(11, 13)) >= 18);
        if (!hasLate && dv.lectureItems.some(it => it.doneAt)) {
          earlyBirdCount++;
        }
      }
    });

    garden.plants = Array.from(plantSet).sort();

    const stats = typeof DailyGoals.getStats === 'function' ? DailyGoals.getStats('today', todayStr, st) : { streak: 0 };
    const critterSet = new Set(garden.critters);
    STREAK_CRITTERS.forEach(sc => {
      if (stats.streak >= sc.streak) critterSet.add(sc.kind);
    });
    garden.critters = Array.from(critterSet);
    writeJson(GARDEN_KEY, garden);

    // Evaluate badges
    const badges = readJson(BADGES_KEY, {});
    const newlyUnlocked = [];
    function grant(id) {
      if (!badges[id]) {
        badges[id] = { unlockedAt: todayStr || 'today' };
        const def = BADGE_DEFS.find(b => b.id === id);
        if (def) newlyUnlocked.push(def);
      }
    }

    if (totalDoneItems > 0 || tasks.some(t => t && t.progressByDate && Object.values(t.progressByDate).some(Boolean))) {
      grant('first_tick');
    }
    if (perfectDaysCount >= 1) grant('first_perfect');
    if (stats.streak >= 3) grant('streak_3');
    if (stats.streak >= 7) grant('streak_7');
    if (stats.streak >= 30) grant('streak_30');
    if (earlyBirdCount >= 5) grant('early_bird');
    if (maxLecturesInDay >= 10) grant('marathon');

    const plans = Array.isArray(st.plans) ? st.plans : [];
    const anyPlanComplete = plans.some(p => {
      const pItems = items.filter(it => it && it.planId === p.id);
      return pItems.length > 0 && pItems.every(it => it.done);
    });
    if (anyPlanComplete) grant('plan_finisher');

    // Catch-up hero: 5+ items done whose date < doneAt date
    let clearedOverdue = 0;
    items.forEach(it => {
      if (it && it.done && it.doneAt && it.date && String(it.doneAt).slice(0, 10) > it.date) {
        clearedOverdue++;
      }
    });
    if (clearedOverdue >= 5) grant('catchup_hero');

    if (newlyUnlocked.length > 0) {
      writeJson(BADGES_KEY, badges);
      if (typeof document !== 'undefined') {
        const toastBox = document.getElementById('toast-container');
        if (toastBox) {
          newlyUnlocked.forEach(b => {
            const toast = document.createElement('div');
            toast.className = 'toast';
            toast.textContent = `Badge unlocked: ${b.title}!`;
            toastBox.appendChild(toast);
            setTimeout(() => {
              toast.classList.add('fade-out');
              setTimeout(() => toast.remove(), 160);
            }, 60000);
          });
        }
      }
    }

    return { garden, badges };
  }

  function renderGardenStrip(container, state, todayStr) {
    if (!container) return;
    const settings = typeof DailyGoals.getSettings === 'function' ? DailyGoals.getSettings() : { showGarden: true };
    if (settings.showGarden === false) {
      container.innerHTML = '';
      return;
    }

    const { garden } = syncGardenAndBadges(state, todayStr);
    const totalPlants = garden.plants.length;
    const maxVisible = 30;
    const critterCount = garden.critters.length;
    const plantSlots = Math.max(0, maxVisible - critterCount);
    const visiblePlants = garden.plants.slice(-plantSlots);
    const overflow = Math.max(0, totalPlants - visiblePlants.length);

    if (totalPlants === 0 && critterCount === 0) {
      container.innerHTML = `
        <div class="dg-garden-strip is-empty">
          <span class="dg-garden-label">${icon('sprout', 15)}<span>Study Garden</span></span>
          <span class="dg-garden-hint">Complete 100% of a day to grow your first plant.</span>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="dg-garden-strip" aria-label="Study garden with ${totalPlants} plants and ${critterCount} friends">
        <span class="dg-garden-label">${icon('sprout', 15)}<span>Garden</span></span>
        <div class="dg-garden-items">
          ${overflow > 0 ? `<span class="dg-garden-overflow">+${overflow} plants</span>` : ''}
          ${visiblePlants.map(d => `<span class="dg-garden-plant" title="Completed ${d}">${buildPlantSvg(hashStr(d))}</span>`).join('')}
        </div>
      </div>
    `;
  }

  function getBadgesSnapshot() {
    const badges = readJson(BADGES_KEY, {});
    return BADGE_DEFS.map(def => ({
      id: def.id,
      title: def.title,
      desc: def.desc,
      icon: def.icon,
      unlockedAt: badges[def.id] ? badges[def.id].unlockedAt : null
    }));
  }

  function getEncouragingLine(seed) {
    const idx = Math.abs(Number(seed) || 0) % ENCOURAGING_LINES.length;
    return ENCOURAGING_LINES[idx];
  }

  function maybeTriggerTickSurprise() {
    if (isCalmMode() || typeof document === 'undefined') return;
    if (typeof root.matchMedia === 'function' && root.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (Math.floor(Math.random() * 20) !== 0) return;

    const runner = document.createElement('div');
    runner.className = 'dg-surprise-runner';
    runner.setAttribute('aria-hidden', 'true');
    runner.innerHTML = `${buildCritterFriendSvg('cat')}<span class="dg-surprise-heart">${icon('heart', 13)}</span>`;
    document.body.appendChild(runner);
    setTimeout(() => {
      if (runner.parentNode) runner.parentNode.removeChild(runner);
    }, 2300);
  }

  Object.assign(DailyGoals, {
    garden: {
      syncGardenAndBadges,
      renderGardenStrip,
      getBadgesSnapshot,
      getEncouragingLine,
      maybeTriggerTickSurprise,
      ENCOURAGING_LINES
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
