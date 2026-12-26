/**
 * growth_store.js - Persistence, seeding, tombstones, entry-by-entry sync merge, chests & seen state
 */
(function (root, factory) {
  const mod = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else root.GrowthStore = mod;
}(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  const BASE_KEY = 'gt_growth_v1';
  let DEMO_MODE = (typeof process === 'undefined'); // Dec 1-31 demo preview in browser; toggleable or removable

  function buildDemoDecemberData() {
    const ts = '2026-12-26T14:00:00.000Z';
    const habits = [
      { id: 'wake', category: 'Morning', title: 'Wake by 5:30 AM', icon: 'sunrise', type: 'time', target: '05:30', tinyTarget: '06:00', autoType: null, days: [0,1,2,3,4,5,6], tiny: 'Up by 6:00', cue: 'Feet on floor at 5:30', why: 'Quiet morning focus', startDate: '2026-12-01', pausedRanges: [], archivedFrom: null, deletedAt: null, order: 0, updatedAt: ts },
      { id: 'exercise', category: 'Body', title: 'Exercise', icon: 'dumbbell', type: 'tick', target: null, tinyTarget: null, autoType: null, days: [0,1,2,3,4,5,6], tiny: '1 push-up', cue: 'After morning water', why: 'Energy for study', startDate: '2026-12-01', pausedRanges: [], archivedFrom: null, deletedAt: null, order: 1, updatedAt: ts },
      { id: 'water', category: 'Morning', title: 'Drink 2.5L water', icon: 'droplet', type: 'tick', target: null, tinyTarget: null, autoType: null, days: [0,1,2,3,4,5,6], tiny: '1 glass now', cue: 'Bottle on desk', why: 'Stay sharp', startDate: '2026-12-01', pausedRanges: [], archivedFrom: null, deletedAt: null, order: 2, updatedAt: ts },
      { id: 'read20', category: 'Mind', title: '20 mins reading', icon: 'book', type: 'tick', target: null, tinyTarget: null, autoType: null, days: [0,1,2,3,4,5,6], tiny: '2 pages', cue: 'Before bed', why: 'Unwind offline', startDate: '2026-12-01', pausedRanges: [], archivedFrom: null, deletedAt: null, order: 3, updatedAt: ts },
      { id: 'sleep', category: 'Night', title: 'Sleep by 10 PM', icon: 'moon', type: 'time', target: '22:00', tinyTarget: '22:30', autoType: null, days: [0,1,2,3,4,5,6], tiny: 'In bed by 10:30', cue: 'Dim screens at 9:30', why: 'Deep memory consolidation', startDate: '2026-12-01', pausedRanges: [], archivedFrom: null, deletedAt: null, order: 4, updatedAt: ts }
    ];

    const logs = {};
    const days = {};
    const tags = ['DSA', 'OS', 'Maths', 'TOC'];
    const moods = [7,8,6,7,9,8,5,7,8,8,7,6,8,9,8,7,6,7,8,9,8,7,8,9,8,8,7,9,8,8,9];

    for (let d = 1; d <= 31; d++) {
      const ds = `2026-12-${d < 10 ? '0' + d : d}`;
      const wakeSt = (d === 7 || d === 18 || d === 28) ? 'none' : (d % 5 === 0 ? 'tiny' : 'done');
      const exSt = (d === 7 || d === 12 || d === 29) ? 'none' : (d % 4 === 0 ? 'tiny' : 'done');
      const watSt = (d === 12 || d === 24) ? 'none' : 'done';
      const readSt = (d % 3 === 0) ? (d === 9 || d === 27 ? 'tiny' : 'none') : 'done';
      const slpSt = (d === 6 || d === 17 || d === 30) ? 'tiny' : (d === 12 ? 'none' : 'done');

      logs[ds] = {
        wake: { status: wakeSt, value: wakeSt === 'done' ? '05:22' : (wakeSt === 'tiny' ? '05:48' : null), at: ts, updatedAt: ts },
        exercise: { status: exSt, value: null, at: ts, updatedAt: ts },
        water: { status: watSt, value: null, at: ts, updatedAt: ts },
        read20: { status: readSt, value: null, at: ts, updatedAt: ts },
        sleep: { status: slpSt, value: slpSt === 'done' ? '21:55' : (slpSt === 'tiny' ? '22:20' : null), at: ts, updatedAt: ts }
      };

      const subj = tags[(d - 1) % tags.length];
      const blocks = {
        [`b_${d}_s1`]: { start: 0, end: d % 4 === 0 ? 360 : 330, kind: 'sleep', label: 'Sleep', habitId: null, tag: null, screen: false, updatedAt: ts, deletedAt: null },
        [`b_${d}_p1`]: { start: 390, end: 570, kind: 'productive', label: `${subj} lectures`, habitId: 'wake', tag: subj, screen: true, updatedAt: ts, deletedAt: null },
        [`b_${d}_p2`]: { start: 630, end: 810, kind: 'productive', label: `${subj} PYQs`, habitId: null, tag: subj, screen: false, updatedAt: ts, deletedAt: null },
        [`b_${d}_i1`]: { start: 810, end: 870, kind: 'important_lost', label: 'Lunch & chores', habitId: null, tag: null, screen: false, updatedAt: ts, deletedAt: null }
      };
      if (d % 2 === 0 || d === 31) {
        blocks[`b_${d}_w1`] = { start: 900, end: d % 3 === 0 ? 1020 : 990, kind: 'wasted', label: 'Reels & drift', habitId: null, tag: null, screen: true, updatedAt: ts, deletedAt: null };
      }
      blocks[`b_${d}_p3`] = { start: 1050, end: 1230, kind: 'productive', label: 'Evening revision', habitId: 'read20', tag: 'Maths', screen: false, updatedAt: ts, deletedAt: null };
      blocks[`b_${d}_s2`] = { start: 1320, end: 1440, kind: 'sleep', label: 'Sleep', habitId: 'sleep', tag: null, screen: false, updatedAt: ts, deletedAt: null };
      days[ds] = { mood: { value: moods[d - 1], updatedAt: ts }, blocks };
    }

    // Preserve any real monthly goals already saved in localStorage
    let decGoals = [
      { id: 'mg_demo_0', title: 'Solve 12 full mocks', type: 'number', target: 12, progress: 10, habitId: null, doneAt: null, updatedAt: ts },
      { id: 'mg_demo_1', title: 'Exercise 20 days', type: 'habit', target: 20, progress: 0, habitId: 'exercise', doneAt: null, updatedAt: ts },
      { id: 'mg_demo_2', title: 'Revise all OS notes', type: 'yesno', target: 1, progress: 1, habitId: null, doneAt: ts, updatedAt: ts }
    ];
    try {
      const s = getStorage();
      const raw = s && s.getItem(getStorageKey());
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.monthly && Array.isArray(parsed.monthly['2026-12'])) {
          parsed.monthly['2026-12'].forEach((g, idx) => {
            if (g && g.title) decGoals[idx] = g;
          });
        }
      }
    } catch (_) {}

    return {
      version: 1,
      updatedAt: ts,
      habits,
      logs,
      notes: {},
      monthly: { '2026-12': decGoals },
      reviews: {},
      chests: {},
      days,
      seen: { level: 'Riser', badges: {}, updatedAt: ts },
      settings: {
        tone: 'gentle',
        sound: false,
        trackerView: 'grid',
        chartHoursMode: 'kind',
        chartTab: 'hours',
        dailyGoalHours: 6,
        timeMapTab: 'heatmap',
        timeMapKind: 'productive',
        kindLabels: { productive: 'Productive', wasted: 'Wasted', important_lost: 'Important, but time lost' },
        updatedAt: ts
      }
    };
  }

  function setDemoMode(enabled) {
    DEMO_MODE = Boolean(enabled);
    _cachedKey = null;
    _cachedData = null;
    notifyChange({ action: 'demoToggle' });
  }

  const QUEST_LIBRARY = [
    // Morning
    { id: 'wake',       category: 'Morning', title: 'Wake by 5:30 AM',       icon: 'sunrise',    type: 'time',  target: '05:30', tinyTarget: '06:00', tiny: 'Up by 6:00',               cue: 'When my 5:30 alarm rings, feet on floor', why: 'Own the quiet morning hours' },
    { id: 'water',      category: 'Morning', title: 'Drink 2.5L water',      icon: 'droplet',    type: 'tick',  target: null,    tinyTarget: null,    tiny: '1 full glass right now',   cue: 'Keep bottle beside desk',                why: 'Stay sharp without afternoon fog' },
    // Body
    { id: 'exercise',   category: 'Body',    title: 'Exercise',              icon: 'dumbbell',   type: 'tick',  target: null,    tinyTarget: null,    tiny: '1 push-up',                cue: 'Right after drinking morning water',     why: 'Keep energy steady for GATE study' },
    { id: 'walk10',     category: 'Body',    title: '10-minute walk',        icon: 'footprints', type: 'tick',  target: null,    tinyTarget: null,    tiny: '3 minutes outside',        cue: 'Right after lunch',                      why: 'Reset eyes and posture between blocks' },
    { id: 'stretch',    category: 'Body',    title: '5-minute stretching',   icon: 'stretch',    type: 'tick',  target: null,    tinyTarget: null,    tiny: '30s neck & back stretch',  cue: 'After finishing afternoon block',        why: 'Keep neck and lower back pain-free' },
    // Mind
    { id: 'meditate',   category: 'Mind',    title: '5-minute meditation',   icon: 'heart',      type: 'tick',  target: null,    tinyTarget: null,    tiny: '3 slow deep breaths',      cue: 'Before opening books',                   why: 'Calm focus before deep work' },
    { id: 'journal',    category: 'Mind',    title: '3-line journal',        icon: 'feather',    type: 'tick',  target: null,    tinyTarget: null,    tiny: 'Write 1 honest sentence',  cue: 'Before getting into bed',                why: 'Unload today’s worries onto paper' },
    { id: 'read20',     category: 'Mind',    title: '20 minutes reading',    icon: 'book',       type: 'tick',  target: null,    tinyTarget: null,    tiny: 'Read 2 pages',             cue: 'Before evening wind-down',               why: 'Keep curiosity alive outside syllabus' },
    // Study
    { id: 'dsa1',       category: 'Study',   title: 'Solve 1 DSA problem',   icon: 'target',     type: 'tick',  target: null,    tinyTarget: null,    tiny: 'Dry-run 1 example',        cue: 'After morning theory lecture',           why: 'Build sharp problem-solving muscle' },
    { id: 'revise15',   category: 'Study',   title: '15-min active recall',  icon: 'spark',      type: 'tick',  target: null,    tinyTarget: null,    tiny: 'Recall 3 key formulas',    cue: 'At the start of evening study',          why: 'Lock old subjects into long-term memory' },
    // Night
    { id: 'nophone930', category: 'Night',   title: 'No phone after 9:30 PM', icon: 'phoneoff',  type: 'tick',  target: null,    tinyTarget: null,    tiny: 'Phone across room by 9:45', cue: 'At 9:30 PM, plug phone outside',         why: 'Protect deep sleep and 5:30 wake' },
    { id: 'sleep',      category: 'Night',   title: 'Sleep by 10 PM',        icon: 'moon',       type: 'time',  target: '22:00', tinyTarget: '22:30', tiny: 'In bed by 10:30',          cue: 'At 9:30 PM, close books and dim lights', why: 'Deep sleep consolidates memory' }
  ];

  const SUGGESTION_TEMPLATES = QUEST_LIBRARY.filter((q) => !['wake', 'exercise', 'sleep'].includes(q.id));

  function getEngine() {
    if (root.GrowthEngine) return root.GrowthEngine;
    if (typeof require === 'function') {
      try { return require('./growth_engine.js'); } catch (_) {}
    }
    return null;
  }

  function nowISO() {
    return new Date().toISOString();
  }

  function getStorageKey() {
    if (root.AppState && typeof root.AppState.getScopedKey === 'function') {
      return root.AppState.getScopedKey(BASE_KEY);
    }
    const uid = root.GATE_ACTIVE_USER_ID ? String(root.GATE_ACTIVE_USER_ID) : '';
    return uid ? `${BASE_KEY}::${uid}` : BASE_KEY;
  }

  function getStorage() {
    try {
      return typeof localStorage !== 'undefined' ? localStorage : (root.localStorage || null);
    } catch (_) {
      return null;
    }
  }

  function defaultHabits(todayStr) {
    const ts = nowISO();
    const d = todayStr || (getEngine() ? getEngine().getGrowthDate() : '2026-12-26');
    return ['wake', 'exercise', 'sleep'].map((id, idx) => {
      const tpl = QUEST_LIBRARY.find((q) => q.id === id);
      return {
        id: tpl.id,
        category: tpl.category,
        title: tpl.title,
        icon: tpl.icon,
        type: tpl.type,
        target: tpl.target,
        tinyTarget: tpl.tinyTarget,
        autoType: null,
        days: [0, 1, 2, 3, 4, 5, 6],
        tiny: tpl.tiny,
        cue: tpl.cue,
        why: tpl.why,
        startDate: d,
        pausedRanges: [],
        archivedFrom: null,
        deletedAt: null,
        order: idx,
        updatedAt: ts
      };
    });
  }

  function createEmptyData(todayStr) {
    const ts = nowISO();
    return {
      version: 1,
      updatedAt: ts,
      habits: defaultHabits(todayStr),
      logs: {},
      notes: {},
      monthly: {},
      reviews: {},
      chests: {},
      days: {},
      seen: {
        level: 'Seed',
        badges: {},
        updatedAt: ts
      },
      settings: {
        tone: 'gentle',
        sound: false,
        trackerView: 'grid',
        chartHoursMode: 'kind',
        chartTab: 'hours',
        dailyGoalHours: 6,
        timeMapTab: 'heatmap',
        timeMapKind: 'productive',
        kindLabels: {
          productive: 'Productive',
          wasted: 'Wasted',
          important_lost: 'Important, but time lost'
        },
        updatedAt: ts
      }
    };
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function ensureShape(raw) {
    const eng = getEngine();
    const todayStr = eng ? eng.getGrowthDate() : '2026-12-26';
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return createEmptyData(todayStr);
    }
    const ts = raw.updatedAt || nowISO();
    const habitsList = Array.isArray(raw.habits)
      ? raw.habits.map((h, i) => ({
          id: String(h.id || `h_${i}`),
          category: String(h.category || ''),
          title: String(h.title || 'Habit'),
          icon: String(h.icon || 'spark'),
          type: h.type || 'tick',
          target: h.target !== undefined ? h.target : null,
          tinyTarget: h.tinyTarget || (h.type === 'time' && eng ? eng.computeDefaultGraceTime(h.target) : null),
          autoType: h.autoType || null,
          days: Array.isArray(h.days) && h.days.length ? h.days.slice() : [0, 1, 2, 3, 4, 5, 6],
          tiny: String(h.tiny || 'Tiny version'),
          cue: String(h.cue || ''),
          why: String(h.why || ''),
          startDate: h.startDate || todayStr,
          pausedRanges: Array.isArray(h.pausedRanges) ? h.pausedRanges.slice() : [],
          archivedFrom: h.archivedFrom || null,
          deletedAt: h.deletedAt || null,
          order: typeof h.order === 'number' ? h.order : i,
          updatedAt: h.updatedAt || ts
        }))
      : defaultHabits(todayStr);

    return {
      version: 1,
      updatedAt: ts,
      habits: habitsList,
      logs: (raw.logs && typeof raw.logs === 'object' && !Array.isArray(raw.logs)) ? clone(raw.logs) : {},
      notes: (raw.notes && typeof raw.notes === 'object' && !Array.isArray(raw.notes)) ? clone(raw.notes) : {},
      monthly: (raw.monthly && typeof raw.monthly === 'object' && !Array.isArray(raw.monthly)) ? clone(raw.monthly) : {},
      reviews: (raw.reviews && typeof raw.reviews === 'object' && !Array.isArray(raw.reviews)) ? clone(raw.reviews) : {},
      chests: (raw.chests && typeof raw.chests === 'object' && !Array.isArray(raw.chests)) ? clone(raw.chests) : {},
      days: (raw.days && typeof raw.days === 'object' && !Array.isArray(raw.days)) ? clone(raw.days) : {},
      seen: {
        level: (raw.seen && raw.seen.level) || 'Seed',
        badges: (raw.seen && raw.seen.badges && typeof raw.seen.badges === 'object') ? clone(raw.seen.badges) : {},
        updatedAt: (raw.seen && raw.seen.updatedAt) || ts
      },
      settings: {
        tone: (raw.settings && raw.settings.tone === 'push') ? 'push' : 'gentle',
        sound: Boolean(raw.settings && raw.settings.sound),
        trackerView: (raw.settings && raw.settings.trackerView === 'cards') ? 'cards' : 'grid',
        chartHoursMode: (raw.settings && raw.settings.chartHoursMode === 'subject') ? 'subject' : 'kind',
        chartTab: (raw.settings && ['hours', 'sleep_screen', 'mood'].includes(raw.settings.chartTab)) ? raw.settings.chartTab : 'hours',
        dailyGoalHours: (raw.settings && Number(raw.settings.dailyGoalHours) > 0) ? Number(raw.settings.dailyGoalHours) : 6,
        timeMapTab: (raw.settings && raw.settings.timeMapTab === 'byday') ? 'byday' : 'heatmap',
        timeMapKind: (raw.settings && raw.settings.timeMapKind === 'wasted') ? 'wasted' : 'productive',
        kindLabels: Object.assign(
          { productive: 'Productive', wasted: 'Wasted', important_lost: 'Important, but time lost' },
          (raw.settings && raw.settings.kindLabels && typeof raw.settings.kindLabels === 'object') ? raw.settings.kindLabels : {}
        ),
        updatedAt: (raw.settings && raw.settings.updatedAt) || ts
      }
    };
  }

  let _cachedKey = null;
  let _cachedData = null;

  function loadData() {
    if (DEMO_MODE) {
      if (!_cachedData) _cachedData = buildDemoDecemberData();
      return _cachedData;
    }
    const key = getStorageKey();
    if (_cachedData && _cachedKey === key) return _cachedData;
    const s = getStorage();
    if (s) {
      try {
        const rawStr = s.getItem(key);
        if (rawStr) {
          const parsed = JSON.parse(rawStr);
          _cachedKey = key;
          _cachedData = ensureShape(parsed);
          return _cachedData;
        }
      } catch (e) {
        console.warn('GrowthStore: corrupt storage ignored without overwriting:', e);
        _cachedKey = key;
        _cachedData = createEmptyData();
        return _cachedData;
      }
    }
    _cachedKey = key;
    _cachedData = createEmptyData();
    trySaveToStorage(_cachedData);
    return _cachedData;
  }

  function trySaveToStorage(data) {
    const s = getStorage();
    if (!s) return false;
    try {
      s.setItem(getStorageKey(), JSON.stringify(data));
      return true;
    } catch (e) {
      console.warn('GrowthStore: storage write failed (possibly full):', e);
      return false;
    }
  }

  function notifyChange(meta) {
    if (typeof root.dispatchEvent === 'function' && typeof root.CustomEvent === 'function') {
      try {
        root.dispatchEvent(new root.CustomEvent('growth:changed', { detail: meta || {} }));
      } catch (_) {}
    }
  }

  function saveData(nextData, opts) {
    const o = opts || {};
    nextData.updatedAt = nowISO();
    _cachedKey = getStorageKey();
    _cachedData = nextData;
    if (!DEMO_MODE) {
      trySaveToStorage(nextData);
      if (!o.skipCloud && root.AppCloudSync && typeof root.AppCloudSync.scheduleSave === 'function') {
        root.AppCloudSync.scheduleSave('growth');
      }
    }
    notifyChange({ action: o.action || 'save' });
    return nextData;
  }

  function reload() {
    _cachedKey = null;
    _cachedData = null;
    return loadData();
  }

  function tickHabit(dateStr, habitId, status, value) {
    const data = clone(loadData());
    if (!data.logs[dateStr] || typeof data.logs[dateStr] !== 'object') {
      data.logs[dateStr] = {};
    }
    const ts = nowISO();
    data.logs[dateStr][habitId] = {
      status: status || 'done',
      value: value !== undefined ? value : null,
      at: ts,
      updatedAt: ts
    };
    return saveData(data, { action: 'tick', dateStr, habitId });
  }

  function undoHabit(dateStr, habitId) {
    const data = clone(loadData());
    if (!data.logs[dateStr] || typeof data.logs[dateStr] !== 'object') {
      data.logs[dateStr] = {};
    }
    const ts = nowISO();
    data.logs[dateStr][habitId] = {
      status: 'none',
      value: null,
      at: null,
      updatedAt: ts
    };
    return saveData(data, { action: 'undo', dateStr, habitId });
  }

  function addHabit(habitInput) {
    const data = clone(loadData());
    const eng = getEngine();
    const todayStr = eng ? eng.getGrowthDate() : '2026-12-26';
    const ts = nowISO();
    const id = habitInput.id || `h_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const existingIdx = data.habits.findIndex((h) => h.id === id);
    const maxOrder = data.habits.reduce((m, h) => Math.max(m, h.order || 0), -1);
    const type = habitInput.type || 'tick';
    const target = habitInput.target !== undefined ? habitInput.target : null;
    const tinyTarget = habitInput.tinyTarget || (type === 'time' && eng ? eng.computeDefaultGraceTime(target) : null);

    const newHabit = {
      id,
      category: String(habitInput.category || ''),
      title: String(habitInput.title || 'New habit').trim().slice(0, 60),
      icon: String(habitInput.icon || 'spark'),
      type,
      target,
      tinyTarget,
      autoType: habitInput.autoType || null,
      days: Array.isArray(habitInput.days) && habitInput.days.length ? habitInput.days.slice() : [0, 1, 2, 3, 4, 5, 6],
      tiny: String(habitInput.tiny || 'Tiny version').trim().slice(0, 60),
      cue: String(habitInput.cue || '').trim().slice(0, 120),
      why: String(habitInput.why || '').trim().slice(0, 140),
      startDate: habitInput.startDate || todayStr,
      pausedRanges: [],
      archivedFrom: null,
      deletedAt: null,
      order: existingIdx >= 0 ? data.habits[existingIdx].order : maxOrder + 1,
      updatedAt: ts
    };

    if (existingIdx >= 0) {
      // Re-adding a previously deleted/archived preset
      data.habits[existingIdx] = Object.assign({}, data.habits[existingIdx], newHabit, {
        startDate: data.habits[existingIdx].startDate || todayStr,
        deletedAt: null,
        archivedFrom: null,
        updatedAt: ts
      });
    } else {
      data.habits.push(newHabit);
    }
    return saveData(data, { action: 'addHabit', id });
  }

  function updateHabit(habitId, patch) {
    const data = clone(loadData());
    const h = data.habits.find((x) => x.id === habitId);
    if (!h) return data;
    const fields = ['category', 'title', 'icon', 'type', 'target', 'tinyTarget', 'days', 'tiny', 'cue', 'why', 'pausedRanges', 'archivedFrom', 'deletedAt', 'order'];
    for (let i = 0; i < fields.length; i++) {
      const f = fields[i];
      if (patch[f] !== undefined) h[f] = patch[f];
    }
    h.updatedAt = nowISO();
    return saveData(data, { action: 'updateHabit', habitId });
  }

  function archiveHabit(habitId, fromDateStr) {
    const eng = getEngine();
    const d = fromDateStr || (eng ? eng.getGrowthDate() : '2026-12-26');
    return updateHabit(habitId, { archivedFrom: d });
  }

  function restoreHabit(habitId) {
    return updateHabit(habitId, { archivedFrom: null, deletedAt: null, pausedRanges: [] });
  }

  function removeHabit(habitId, fromDateStr) {
    const eng = getEngine();
    const d = fromDateStr || (eng ? eng.getGrowthDate() : '2026-12-26');
    return updateHabit(habitId, { deletedAt: d });
  }

  function pauseHabit(habitId, fromDateStr, toDateStr) {
    const data = clone(loadData());
    const h = data.habits.find((x) => x.id === habitId);
    if (!h) return data;
    if (!Array.isArray(h.pausedRanges)) h.pausedRanges = [];
    h.pausedRanges.push({ from: fromDateStr, to: toDateStr || null });
    h.updatedAt = nowISO();
    return saveData(data, { action: 'pauseHabit', habitId });
  }

  function moveHabit(habitId, delta) {
    const data = clone(loadData());
    const active = data.habits.filter((h) => !h.deletedAt && !h.archivedFrom).sort((a, b) => (a.order || 0) - (b.order || 0));
    const idx = active.findIndex((h) => h.id === habitId);
    const swapIdx = idx + (delta < 0 ? -1 : 1);
    if (idx < 0 || swapIdx < 0 || swapIdx >= active.length) return data;
    const ts = nowISO();
    active.forEach((h, i) => { h.order = i; });
    const tmp = active[idx].order;
    active[idx].order = active[swapIdx].order;
    active[swapIdx].order = tmp;
    active[idx].updatedAt = ts;
    active[swapIdx].updatedAt = ts;
    data.habits.sort((a, b) => (a.order || 0) - (b.order || 0));
    return saveData(data, { action: 'moveHabit', habitId });
  }

  function setMood(dateStr, value) {
    const data = clone(loadData());
    if (!data.days[dateStr] || typeof data.days[dateStr] !== 'object') data.days[dateStr] = { blocks: {} };
    data.days[dateStr].mood = { value: Math.max(1, Math.min(10, Number(value) || 5)), updatedAt: nowISO() };
    return saveData(data, { action: 'setMood', dateStr });
  }

  function addOrUpdateBlock(dateStr, blockInput, opts) {
    const o = opts || {};
    const eng = getEngine();
    const data = clone(loadData());
    const ts = nowISO();
    const segments = eng ? eng.splitBlockAcrossMidnight(dateStr, blockInput.start, blockInput.end) : [{ date: dateStr, start: blockInput.start, end: blockInput.end }];
    if (segments.length === 0) return data;

    // If editing an existing single-day block, soft-delete its old id first if splitting or replacing
    if (blockInput.id && data.days[dateStr] && data.days[dateStr].blocks && data.days[dateStr].blocks[blockInput.id]) {
      data.days[dateStr].blocks[blockInput.id].deletedAt = ts;
      data.days[dateStr].blocks[blockInput.id].updatedAt = ts;
    }

    segments.forEach((seg, idx) => {
      if (!data.days[seg.date] || typeof data.days[seg.date] !== 'object') data.days[seg.date] = { blocks: {} };
      if (!data.days[seg.date].blocks || typeof data.days[seg.date].blocks !== 'object') data.days[seg.date].blocks = {};
      const blocksMap = data.days[seg.date].blocks;

      if (o.replaceOverlaps) {
        Object.keys(blocksMap).forEach((bid) => {
          const ex = blocksMap[bid];
          if (!ex || ex.deletedAt) return;
          if (ex.start >= seg.end || ex.end <= seg.start) return;
          // Overlap: trim or split existing block
          if (ex.start < seg.start && ex.end > seg.end) {
            const rightId = `b_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
            blocksMap[rightId] = Object.assign({}, ex, { start: seg.end, updatedAt: ts });
            ex.end = seg.start;
            ex.updatedAt = ts;
          } else if (ex.start >= seg.start && ex.end <= seg.end) {
            ex.deletedAt = ts;
            ex.updatedAt = ts;
          } else if (ex.start < seg.start) {
            ex.end = seg.start;
            ex.updatedAt = ts;
          } else {
            ex.start = seg.end;
            ex.updatedAt = ts;
          }
        });
      }

      const bid = (idx === 0 && blockInput.id) ? blockInput.id : `b_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      blocksMap[bid] = {
        start: seg.start,
        end: seg.end,
        kind: blockInput.kind || 'productive',
        label: String(blockInput.label || '').trim().slice(0, 80),
        habitId: blockInput.habitId || null,
        tag: blockInput.tag ? String(blockInput.tag).trim().slice(0, 32) : null,
        screen: Boolean(blockInput.screen),
        updatedAt: ts,
        deletedAt: null
      };
    });

    return saveData(data, { action: 'saveBlock', dateStr });
  }

  function deleteBlock(dateStr, blockId) {
    const data = clone(loadData());
    const b = data.days[dateStr] && data.days[dateStr].blocks && data.days[dateStr].blocks[blockId];
    if (!b) return data;
    b.deletedAt = nowISO();
    b.updatedAt = b.deletedAt;
    return saveData(data, { action: 'deleteBlock', dateStr, blockId });
  }

  function restoreBlock(dateStr, blockId) {
    const data = clone(loadData());
    const b = data.days[dateStr] && data.days[dateStr].blocks && data.days[dateStr].blocks[blockId];
    if (!b) return data;
    b.deletedAt = null;
    b.updatedAt = nowISO();
    return saveData(data, { action: 'restoreBlock', dateStr, blockId });
  }

  function saveNote(dateStr, text) {
    const data = clone(loadData());
    data.notes[dateStr] = { text: String(text || '').trim().slice(0, 240), updatedAt: nowISO() };
    return saveData(data, { action: 'saveNote', dateStr });
  }

  function saveMonthlyGoal(monthKey, slotIndex, patch) {
    const data = clone(loadData());
    if (!Array.isArray(data.monthly[monthKey])) {
      data.monthly[monthKey] = [null, null, null];
    }
    const existing = data.monthly[monthKey][slotIndex] || {
      id: `mg_${monthKey}_${slotIndex}_${Date.now().toString(36)}`,
      title: '',
      type: 'yesno',
      target: 1,
      progress: 0,
      habitId: null,
      doneAt: null
    };
    const next = Object.assign({}, existing, patch || {}, { updatedAt: nowISO() });
    data.monthly[monthKey][slotIndex] = next;
    return saveData(data, { action: 'saveMonthlyGoal', monthKey, slotIndex });
  }

  function clearMonthlyGoal(monthKey, slotIndex) {
    const data = clone(loadData());
    if (!Array.isArray(data.monthly[monthKey])) {
      data.monthly[monthKey] = [null, null, null];
    }
    data.monthly[monthKey][slotIndex] = {
      id: `mg_${monthKey}_${slotIndex}`,
      title: '',
      type: 'yesno',
      target: 1,
      progress: 0,
      habitId: null,
      doneAt: null,
      updatedAt: nowISO()
    };
    return saveData(data, { action: 'clearMonthlyGoal', monthKey, slotIndex });
  }

  function saveReview(weekKey, reviewObj) {
    const data = clone(loadData());
    data.reviews[weekKey] = Object.assign({}, reviewObj, { updatedAt: nowISO() });
    return saveData(data, { action: 'saveReview', weekKey });
  }

  function openChest(dateStr, cardId) {
    const data = clone(loadData());
    if (!data.chests || typeof data.chests !== 'object') data.chests = {};
    data.chests[dateStr] = { cardId, updatedAt: nowISO() };
    return saveData(data, { action: 'openChest', dateStr });
  }

  function markSeen(levelName, unlockedBadgesMap) {
    const data = clone(loadData());
    const ts = nowISO();
    if (!data.seen || typeof data.seen !== 'object') data.seen = { level: 'Seed', badges: {}, updatedAt: ts };
    if (levelName) data.seen.level = levelName;
    if (unlockedBadgesMap && typeof unlockedBadgesMap === 'object') {
      Object.keys(unlockedBadgesMap).forEach((b) => {
        if (unlockedBadgesMap[b]) data.seen.badges[b] = true;
      });
    }
    data.seen.updatedAt = ts;
    return saveData(data, { action: 'markSeen' });
  }

  function updateSettings(patch) {
    const data = clone(loadData());
    data.settings = Object.assign({}, data.settings, patch || {}, { updatedAt: nowISO() });
    return saveData(data, { action: 'updateSettings' });
  }

  function tsNum(iso) {
    const n = Date.parse(iso || '');
    return Number.isFinite(n) ? n : 0;
  }

  function mergeData(localInput, cloudInput) {
    const local = ensureShape(localInput);
    if (!cloudInput || typeof cloudInput !== 'object') return local;
    const cloud = ensureShape(cloudInput);
    const out = clone(local);

    // 1. Habits by id (preserving deletedAt tombstones)
    const habitMap = new Map();
    local.habits.forEach((h) => habitMap.set(h.id, clone(h)));
    cloud.habits.forEach((ch) => {
      const lh = habitMap.get(ch.id);
      if (!lh || tsNum(ch.updatedAt) > tsNum(lh.updatedAt)) {
        habitMap.set(ch.id, clone(ch));
      }
    });
    out.habits = Array.from(habitMap.values()).sort((a, b) => (a.order || 0) - (b.order || 0));

    // 2. Logs by dateStr -> habitId
    const allLogDates = new Set([...Object.keys(local.logs || {}), ...Object.keys(cloud.logs || {})]);
    out.logs = {};
    allLogDates.forEach((d) => {
      const lDay = (local.logs && local.logs[d]) || {};
      const cDay = (cloud.logs && cloud.logs[d]) || {};
      const ids = new Set([...Object.keys(lDay), ...Object.keys(cDay)]);
      out.logs[d] = {};
      ids.forEach((hid) => {
        const le = lDay[hid];
        const ce = cDay[hid];
        if (!le) out.logs[d][hid] = clone(ce);
        else if (!ce) out.logs[d][hid] = clone(le);
        else out.logs[d][hid] = tsNum(ce.updatedAt) > tsNum(le.updatedAt) ? clone(ce) : clone(le);
      });
    });

    // 3. Notes by dateStr
    const allNoteDates = new Set([...Object.keys(local.notes || {}), ...Object.keys(cloud.notes || {})]);
    out.notes = {};
    allNoteDates.forEach((d) => {
      const ln = local.notes[d];
      const cn = cloud.notes[d];
      if (!ln) out.notes[d] = clone(cn);
      else if (!cn) out.notes[d] = clone(ln);
      else out.notes[d] = tsNum(cn.updatedAt) > tsNum(ln.updatedAt) ? clone(cn) : clone(ln);
    });

    // 4. Monthly goals by monthKey -> slot 0..2
    const allMonths = new Set([...Object.keys(local.monthly || {}), ...Object.keys(cloud.monthly || {})]);
    out.monthly = {};
    allMonths.forEach((m) => {
      const ls = Array.isArray(local.monthly[m]) ? local.monthly[m] : [null, null, null];
      const cs = Array.isArray(cloud.monthly[m]) ? cloud.monthly[m] : [null, null, null];
      out.monthly[m] = [0, 1, 2].map((idx) => {
        const lg = ls[idx];
        const cg = cs[idx];
        if (!lg) return cg ? clone(cg) : null;
        if (!cg) return clone(lg);
        return tsNum(cg.updatedAt) > tsNum(lg.updatedAt) ? clone(cg) : clone(lg);
      });
    });

    // 5. Reviews by weekKey
    const allWeeks = new Set([...Object.keys(local.reviews || {}), ...Object.keys(cloud.reviews || {})]);
    out.reviews = {};
    allWeeks.forEach((w) => {
      const lr = local.reviews[w];
      const cr = cloud.reviews[w];
      if (!lr) out.reviews[w] = clone(cr);
      else if (!cr) out.reviews[w] = clone(lr);
      else out.reviews[w] = tsNum(cr.updatedAt) > tsNum(lr.updatedAt) ? clone(cr) : clone(lr);
    });

    // 6. Chests by dateStr
    const allChests = new Set([...Object.keys(local.chests || {}), ...Object.keys(cloud.chests || {})]);
    out.chests = {};
    allChests.forEach((d) => {
      const lc = local.chests && local.chests[d];
      const cc = cloud.chests && cloud.chests[d];
      if (!lc) out.chests[d] = clone(cc);
      else if (!cc) out.chests[d] = clone(lc);
      else out.chests[d] = tsNum(cc.updatedAt) > tsNum(lc.updatedAt) ? clone(cc) : clone(lc);
    });

    // 7. Seen (union badges, newest/highest level)
    const eng = getEngine();
    const levels = eng ? eng.LEVELS.map((l) => l.name) : [];
    const lIdx = levels.indexOf(local.seen && local.seen.level);
    const cIdx = levels.indexOf(cloud.seen && cloud.seen.level);
    const mergedBadges = Object.assign({}, (local.seen && local.seen.badges) || {}, (cloud.seen && cloud.seen.badges) || {});
    out.seen = {
      level: cIdx > lIdx ? cloud.seen.level : (local.seen && local.seen.level) || 'Seed',
      badges: mergedBadges,
      updatedAt: tsNum(cloud.seen && cloud.seen.updatedAt) > tsNum(local.seen && local.seen.updatedAt)
        ? cloud.seen.updatedAt
        : (local.seen && local.seen.updatedAt) || nowISO()
    };

    // 8. Days (24h blocks & mood)
    const allDays = new Set([...Object.keys(local.days || {}), ...Object.keys(cloud.days || {})]);
    out.days = {};
    allDays.forEach((d) => {
      const ld = (local.days && local.days[d]) || {};
      const cd = (cloud.days && cloud.days[d]) || {};
      const mergedMood = (!ld.mood)
        ? (cd.mood ? clone(cd.mood) : null)
        : (!cd.mood ? clone(ld.mood) : (tsNum(cd.mood.updatedAt) > tsNum(ld.mood.updatedAt) ? clone(cd.mood) : clone(ld.mood)));

      const lBlocks = ld.blocks || {};
      const cBlocks = cd.blocks || {};
      const allBIds = new Set([...Object.keys(lBlocks), ...Object.keys(cBlocks)]);
      const mergedBlocks = {};
      allBIds.forEach((bid) => {
        const lb = lBlocks[bid];
        const cb = cBlocks[bid];
        if (!lb) mergedBlocks[bid] = clone(cb);
        else if (!cb) mergedBlocks[bid] = clone(lb);
        else mergedBlocks[bid] = tsNum(cb.updatedAt) > tsNum(lb.updatedAt) ? clone(cb) : clone(lb);
      });
      out.days[d] = { mood: mergedMood, blocks: mergedBlocks };
    });

    // 9. Settings
    out.settings = tsNum(cloud.settings && cloud.settings.updatedAt) > tsNum(local.settings && local.settings.updatedAt)
      ? clone(cloud.settings)
      : clone(local.settings);

    out.updatedAt = tsNum(cloud.updatedAt) > tsNum(local.updatedAt) ? cloud.updatedAt : local.updatedAt;
    return out;
  }

  function applyCloudMerge(cloudGrowth) {
    const local = loadData();
    if (!cloudGrowth || typeof cloudGrowth !== 'object') {
      return { merged: local, differsFromCloud: true };
    }
    const merged = mergeData(local, cloudGrowth);
    const differsFromCloud = JSON.stringify(merged) !== JSON.stringify(ensureShape(cloudGrowth));
    _cachedKey = getStorageKey();
    _cachedData = merged;
    trySaveToStorage(merged);
    notifyChange({ action: 'cloudMerge' });
    return { merged, differsFromCloud };
  }

  function exportData() {
    return clone(loadData());
  }

  function importAndMerge(raw) {
    if (!raw || typeof raw !== 'object') return loadData();
    const merged = mergeData(loadData(), raw);
    return saveData(merged, { action: 'import' });
  }

  return {
    BASE_KEY,
    QUEST_LIBRARY,
    SUGGESTION_TEMPLATES,
    getStorageKey,
    loadData,
    saveData,
    reload,
    tickHabit,
    undoHabit,
    addHabit,
    updateHabit,
    archiveHabit,
    restoreHabit,
    removeHabit,
    pauseHabit,
    moveHabit,
    setMood,
    addOrUpdateBlock,
    deleteBlock,
    restoreBlock,
    saveNote,
    saveMonthlyGoal,
    clearMonthlyGoal,
    saveReview,
    openChest,
    markSeen,
    updateSettings,
    mergeData,
    applyCloudMerge,
    exportData,
    importAndMerge,
    isDemoMode: () => DEMO_MODE,
    setDemoMode
  };
}));
