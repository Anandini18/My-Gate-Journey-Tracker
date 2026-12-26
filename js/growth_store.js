/**
 * growth_store.js - Persistence, seeding, mutations, entry-by-entry sync merge, export/import
 */
(function (root, factory) {
  const mod = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else root.GrowthStore = mod;
}(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  const BASE_KEY = 'gt_growth_v1';

  const SUGGESTION_TEMPLATES = [
    { id: 'water',      title: 'Drink 2.5L water',       icon: 'droplet',  type: 'tick',  target: null,   tiny: '1 full glass right now',   cue: 'Keep bottle beside desk',         why: 'Stay sharp without afternoon brain fog' },
    { id: 'walk10',     title: '10-minute walk',         icon: 'footprints', type: 'tick', target: null,  tiny: '3 minutes outside',        cue: 'Right after lunch',               why: 'Reset eyes and posture between study blocks' },
    { id: 'read20',     title: '20 minutes reading',     icon: 'book',     type: 'tick',  target: null,   tiny: 'Read 2 pages',             cue: 'Before evening wind-down',        why: 'Keep curiosity alive outside syllabus' },
    { id: 'nophone930', title: 'No phone after 9:30 PM', icon: 'phoneoff', type: 'tick',  target: null,   tiny: 'Phone across room by 9:45', cue: 'At 9:30 PM, plug phone outside',  why: 'Protect deep sleep and tomorrow’s 5:30 wake' },
    { id: 'journal',    title: '3-line journal',         icon: 'feather',  type: 'tick',  target: null,   tiny: 'Write 1 honest sentence',  cue: 'Before getting into bed',         why: 'Unload today’s worries onto paper' },
    { id: 'stretch',    title: '5-minute stretching',    icon: 'stretch',  type: 'tick',  target: null,   tiny: '30s neck & back stretch',  cue: 'After finishing afternoon block', why: 'Keep neck and lower back pain-free' }
  ];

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
    return [
      {
        id: 'wake',
        title: 'Wake by 5:30 AM',
        icon: 'sunrise',
        type: 'time',
        target: '05:30',
        tinyTarget: '06:00',
        days: [0, 1, 2, 3, 4, 5, 6],
        tiny: 'Up by 6:00',
        cue: 'When my 5:30 alarm rings, feet on the floor',
        why: 'Own the quiet morning hours before the day gets noisy',
        startDate: d,
        pausedRanges: [],
        archivedFrom: null,
        order: 0,
        updatedAt: ts
      },
      {
        id: 'exercise',
        title: 'Exercise',
        icon: 'dumbbell',
        type: 'tick',
        target: null,
        days: [0, 1, 2, 3, 4, 5, 6],
        tiny: '1 push-up',
        cue: 'Right after drinking morning water',
        why: 'Keep energy steady through long GATE problem-solving',
        startDate: d,
        pausedRanges: [],
        archivedFrom: null,
        order: 1,
        updatedAt: ts
      },
      {
        id: 'sleep',
        title: 'Sleep by 10 PM',
        icon: 'moon',
        type: 'time',
        target: '22:00',
        tinyTarget: '22:30',
        days: [0, 1, 2, 3, 4, 5, 6],
        tiny: 'In bed by 10:30',
        cue: 'At 9:30 PM, close books and dim lights',
        why: 'Deep sleep consolidates memory and makes 5:30 effortless',
        startDate: d,
        pausedRanges: [],
        archivedFrom: null,
        order: 2,
        updatedAt: ts
      }
    ];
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
      settings: {
        tone: 'gentle',
        sound: false,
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
    const base = createEmptyData(todayStr);
    const out = {
      version: 1,
      updatedAt: raw.updatedAt || base.updatedAt,
      habits: Array.isArray(raw.habits) && raw.habits.length > 0 ? raw.habits.map((h, i) => ({
        id: String(h.id || `h_${i}`),
        title: String(h.title || 'Habit'),
        icon: String(h.icon || 'spark'),
        type: h.type || 'tick',
        target: h.target !== undefined ? h.target : null,
        tinyTarget: h.tinyTarget || null,
        autoType: h.autoType || null,
        days: Array.isArray(h.days) && h.days.length ? h.days.slice() : [0, 1, 2, 3, 4, 5, 6],
        tiny: String(h.tiny || 'Tiny version'),
        cue: String(h.cue || ''),
        why: String(h.why || ''),
        startDate: h.startDate || todayStr,
        pausedRanges: Array.isArray(h.pausedRanges) ? h.pausedRanges.slice() : [],
        archivedFrom: h.archivedFrom || null,
        order: typeof h.order === 'number' ? h.order : i,
        updatedAt: h.updatedAt || base.updatedAt
      })) : base.habits,
      logs: (raw.logs && typeof raw.logs === 'object' && !Array.isArray(raw.logs)) ? clone(raw.logs) : {},
      notes: (raw.notes && typeof raw.notes === 'object' && !Array.isArray(raw.notes)) ? clone(raw.notes) : {},
      monthly: (raw.monthly && typeof raw.monthly === 'object' && !Array.isArray(raw.monthly)) ? clone(raw.monthly) : {},
      reviews: (raw.reviews && typeof raw.reviews === 'object' && !Array.isArray(raw.reviews)) ? clone(raw.reviews) : {},
      settings: {
        tone: (raw.settings && raw.settings.tone === 'push') ? 'push' : 'gentle',
        sound: Boolean(raw.settings && raw.settings.sound),
        updatedAt: (raw.settings && raw.settings.updatedAt) || base.settings.updatedAt
      }
    };
    return out;
  }

  let _cachedKey = null;
  let _cachedData = null;

  function loadData() {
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
    trySaveToStorage(nextData);
    if (!o.skipCloud && root.AppCloudSync && typeof root.AppCloudSync.scheduleSave === 'function') {
      root.AppCloudSync.scheduleSave('growth');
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
    // Write explicit status: 'none' with fresh updatedAt so sync never revives old tick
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
    const maxOrder = data.habits.reduce((m, h) => Math.max(m, h.order || 0), -1);
    data.habits.push({
      id,
      title: String(habitInput.title || 'New habit').trim().slice(0, 60),
      icon: String(habitInput.icon || 'spark'),
      type: habitInput.type || 'tick',
      target: habitInput.target !== undefined ? habitInput.target : null,
      tinyTarget: habitInput.tinyTarget || null,
      autoType: habitInput.autoType || null,
      days: Array.isArray(habitInput.days) && habitInput.days.length ? habitInput.days.slice() : [0, 1, 2, 3, 4, 5, 6],
      tiny: String(habitInput.tiny || 'Tiny version').trim().slice(0, 60),
      cue: String(habitInput.cue || '').trim().slice(0, 120),
      why: String(habitInput.why || '').trim().slice(0, 140),
      startDate: habitInput.startDate || todayStr,
      pausedRanges: [],
      archivedFrom: null,
      order: maxOrder + 1,
      updatedAt: ts
    });
    return saveData(data, { action: 'addHabit', id });
  }

  function updateHabit(habitId, patch) {
    const data = clone(loadData());
    const h = data.habits.find((x) => x.id === habitId);
    if (!h) return data;
    const fields = ['title', 'icon', 'type', 'target', 'tinyTarget', 'days', 'tiny', 'cue', 'why', 'pausedRanges', 'archivedFrom', 'order'];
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
    return updateHabit(habitId, { archivedFrom: null, pausedRanges: [] });
  }

  function removeHabit(habitId) {
    const data = clone(loadData());
    data.habits = data.habits.filter((x) => x.id !== habitId);
    return saveData(data, { action: 'removeHabit', habitId });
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

  function updateSettings(patch) {
    const data = clone(loadData());
    data.settings = Object.assign({}, data.settings, patch || {}, { updatedAt: nowISO() });
    return saveData(data, { action: 'updateSettings' });
  }

  function tsNum(iso) {
    const n = Date.parse(iso || '');
    return Number.isFinite(n) ? n : 0;
  }

  /**
   * Entry-by-entry newest-updatedAt merge between local and remote Growth objects.
   */
  function mergeData(localInput, cloudInput) {
    const local = ensureShape(localInput);
    if (!cloudInput || typeof cloudInput !== 'object') return local;
    const cloud = ensureShape(cloudInput);
    const out = clone(local);

    // 1. Habits by id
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

    // 6. Settings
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
    saveNote,
    saveMonthlyGoal,
    clearMonthlyGoal,
    saveReview,
    updateSettings,
    mergeData,
    applyCloudMerge,
    exportData,
    importAndMerge
  };
}));
