/**
 * js/letters/engine.js - Date logic, unlock rules, P.S. engine, and per-day cloud merge
 * for "Letters from 2029". Plain JS IIFE on window.LettersEngine (with CommonJS export for tests).
 */
(function (root, factory) {
  const mod = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else root.LettersEngine = mod;
}(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  const BASE_KEY = 'gt_letters_v1';
  const START_YEAR = 2027;
  const TOTAL_DAYS = 365;
  const START_DATE_STR = '2027-01-01';
  const END_DATE_STR = '2027-12-31';

  const CHAPTERS = [
    { key: 'result',     label: 'Result day',            min: 1,   max: 25,  journeyIdx: 1 },
    { key: 'admission',  label: 'Waiting & admission',   min: 26,  max: 55,  journeyIdx: 1 },
    { key: 'powai',      label: 'Reaching Powai',        min: 56,  max: 95,  journeyIdx: 2 },
    { key: 'sem1',       label: 'First semester',        min: 96,  max: 140, journeyIdx: 2 },
    { key: 'growing',    label: 'Growing',               min: 141, max: 180, journeyIdx: 2 },
    { key: 'internship', label: 'Internship',            min: 181, max: 215, journeyIdx: 3 },
    { key: 'placements', label: 'Placements',            min: 216, max: 260, journeyIdx: 4 },
    { key: 'lastsem',    label: 'Last semester',         min: 261, max: 285, journeyIdx: 4 },
    { key: 'firstjob',   label: 'First job',             min: 286, max: 325, journeyIdx: 5 },
    { key: 'money',      label: 'Money & family',        min: 326, max: 355, journeyIdx: 6 },
    { key: 'circle',     label: 'Full circle',           min: 356, max: 365, journeyIdx: 6 }
  ];

  const JOURNEY_STEPS = ['GATE', 'Result', 'IIT Bombay', 'Internship', 'Placement', 'Job', 'Home'];

  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  function formatLocalYYYYMMDD(dt) {
    return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
  }

  function parseLocalYYYYMMDD(str) {
    if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return null;
    const parts = str.split('-').map(Number);
    const dt = new Date(parts[0], parts[1] - 1, parts[2]);
    if (dt.getFullYear() !== parts[0] || dt.getMonth() !== parts[1] - 1 || dt.getDate() !== parts[2]) return null;
    return dt;
  }

  function isLocalhost() {
    try {
      if (typeof window === 'undefined' || !window.location) return false;
      const h = String(window.location.hostname || '').toLowerCase();
      return h === 'localhost' || h === '127.0.0.1' || h === '[::1]';
    } catch (_) {
      return false;
    }
  }

  function getTestOverrideDate() {
    try {
      if (!isLocalhost() || typeof window === 'undefined' || !window.location) return null;
      const params = new URLSearchParams(window.location.search || '');
      const val = params.get('noteDate');
      return parseLocalYYYYMMDD(val) ? val : null;
    } catch (_) {
      return null;
    }
  }

  /**
   * Single date function for Letters from 2029.
   * Uses LOCAL calendar date only (never toISOString()).
   */
  function getEffectiveDateInfo(explicitDateStr) {
    const overrideStr = explicitDateStr && parseLocalYYYYMMDD(explicitDateStr)
      ? explicitDateStr
      : getTestOverrideDate();
    const isOverride = Boolean(overrideStr && !explicitDateStr);
    const dateStr = overrideStr || formatLocalYYYYMMDD(new Date());
    const dt = parseLocalYYYYMMDD(dateStr);
    const startDt = new Date(START_YEAR, 0, 1);
    const endDt = new Date(START_YEAR, 11, 31);
    const diffDays = Math.round((new Date(dt.getFullYear(), dt.getMonth(), dt.getDate()) - startDt) / 86400000);

    if (diffDays < 0) {
      return {
        dateStr,
        status: 'before',
        dayNumber: 0,
        unlockedMaxDay: 0,
        daysUntilStart: Math.abs(diffDays),
        isOverride,
        month: dt.getMonth() + 1,
        day: dt.getDate()
      };
    }
    if (dt > endDt) {
      return {
        dateStr,
        status: 'after',
        dayNumber: TOTAL_DAYS,
        unlockedMaxDay: TOTAL_DAYS,
        daysUntilStart: 0,
        isOverride,
        month: dt.getMonth() + 1,
        day: dt.getDate()
      };
    }
    const dayNumber = Math.min(TOTAL_DAYS, Math.max(1, diffDays + 1));
    return {
      dateStr,
      status: 'active',
      dayNumber,
      unlockedMaxDay: dayNumber,
      daysUntilStart: 0,
      isOverride,
      month: dt.getMonth() + 1,
      day: dt.getDate()
    };
  }

  function getUnlockDateForDay(dayNum) {
    const n = Math.min(TOTAL_DAYS, Math.max(1, parseInt(dayNum, 10) || 1));
    const dt = new Date(START_YEAR, 0, 1 + (n - 1));
    return formatLocalYYYYMMDD(dt);
  }

  function formatPrettyDate(dateStr) {
    const dt = parseLocalYYYYMMDD(dateStr);
    if (!dt) return String(dateStr || '');
    return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function getChapterForDay(dayNum) {
    const n = parseInt(dayNum, 10) || 1;
    for (let i = 0; i < CHAPTERS.length; i++) {
      if (n >= CHAPTERS[i].min && n <= CHAPTERS[i].max) return CHAPTERS[i];
    }
    return CHAPTERS[0];
  }

  function getRealDatePs(dateStr, realResult) {
    const dt = parseLocalYYYYMMDD(dateStr) || new Date();
    const m = dt.getMonth() + 1;
    const d = dt.getDate();

    if (m === 1) {
      return 'P.S. Today is about calm revision, honest mock tests, and actually analysing every mistake you made. One fixed mistake today saves real marks in February.';
    }
    if (m === 2 && d <= 5) {
      return 'P.S. Keep things quiet now. Check your admit card and documents, sleep on time, and let your brain rest so it can show up sharp.';
    }
    if (m === 2 && d <= 21) {
      return 'P.S. Exam days are gentle days. Eat properly, breathe slowly, and do not carry yesterday’s paper into today. You already did the heavy work.';
    }
    if ((m === 2 && d >= 22) || (m === 3 && d <= 18)) {
      return 'P.S. Rest without guilt. If you check the answer key, check it once and close the tab. Waiting is hard, so be extra kind to yourself right now.';
    }
    if (m >= 3 && m <= 6) {
      if (realResult && realResult.marks !== '' && realResult.marks !== null && realResult.marks !== undefined) {
        return `P.S. You recorded ${realResult.marks} marks as your real result. Whatever number is on your screen, stay steady during counselling and interview prep — your next chapter is still yours to shape.`;
      }
      return 'P.S. Take result and counselling steps one form at a time. Ask seniors when unsure, prepare lightly for interviews, and keep your options wide open.';
    }
    return 'P.S. Use the second half of the year to build real skills, protect your health and sleep, and settle into a calm daily rhythm you can keep.';
  }

  function isAfterResultDay(dateStr) {
    const dt = parseLocalYYYYMMDD(dateStr);
    if (!dt) return false;
    const m = dt.getMonth() + 1;
    const d = dt.getDate();
    return (m > 3) || (m === 3 && d >= 19) || dt.getFullYear() > START_YEAR;
  }

  // =========================================================================
  // Persistence & Per-Letter-Day Cloud Merge
  // =========================================================================
  function nowISO() { return new Date().toISOString(); }

  function tsNum(iso) {
    const n = Date.parse(iso || '');
    return Number.isFinite(n) ? n : 0;
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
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

  function createEmptyState() {
    return {
      version: 1,
      updatedAt: '',
      lastPopupDate: '',
      lastPopupUpdatedAt: '',
      realResult: null,
      entries: {}
    };
  }

  function normalizeEntry(raw) {
    const e = raw && typeof raw === 'object' ? raw : {};
    const replies = Array.isArray(e.replies)
      ? e.replies
          .filter(r => r && typeof r.text === 'string' && r.text.trim())
          .map(r => ({ text: String(r.text), at: String(r.at || '') }))
      : [];
    return {
      opened: Boolean(e.opened),
      openedAt: String(e.openedAt || ''),
      fav: Boolean(e.fav),
      actionDone: Boolean(e.actionDone),
      draft: typeof e.draft === 'string' ? e.draft : '',
      promise: typeof e.promise === 'string' ? e.promise : '',
      replies,
      updatedAt: String(e.updatedAt || '')
    };
  }

  function ensureShape(raw) {
    const base = createEmptyState();
    if (!raw || typeof raw !== 'object') return base;
    base.version = 1;
    base.updatedAt = String(raw.updatedAt || '');
    base.lastPopupDate = typeof raw.lastPopupDate === 'string' ? raw.lastPopupDate : '';
    base.lastPopupUpdatedAt = String(raw.lastPopupUpdatedAt || '');
    if (raw.realResult && typeof raw.realResult === 'object' && raw.realResult.marks !== undefined && raw.realResult.marks !== null && String(raw.realResult.marks) !== '') {
      base.realResult = {
        marks: String(raw.realResult.marks),
        enteredAt: String(raw.realResult.enteredAt || ''),
        updatedAt: String(raw.realResult.updatedAt || '')
      };
    }
    if (raw.entries && typeof raw.entries === 'object') {
      Object.keys(raw.entries).forEach((k) => {
        if (/^\d+$/.test(k)) {
          base.entries[k] = normalizeEntry(raw.entries[k]);
        }
      });
    }
    return base;
  }

  let _cachedKey = null;
  let _cachedState = null;

  function loadState() {
    const key = getStorageKey();
    if (_cachedState && _cachedKey === key) return _cachedState;
    const s = getStorage();
    if (s) {
      try {
        const raw = s.getItem(key);
        if (raw) {
          _cachedKey = key;
          _cachedState = ensureShape(JSON.parse(raw));
          return _cachedState;
        }
      } catch (err) {
        console.warn('LettersEngine: corrupt storage ignored:', err);
      }
    }
    _cachedKey = key;
    _cachedState = createEmptyState();
    return _cachedState;
  }

  function reload() {
    _cachedKey = null;
    _cachedState = null;
    return loadState();
  }

  function writeLocalAndSync(state, skipCloud) {
    if (getTestOverrideDate()) return state; // Never persist during localhost ?noteDate= override
    state.updatedAt = nowISO();
    _cachedKey = getStorageKey();
    _cachedState = state;
    const s = getStorage();
    if (s) {
      try { s.setItem(_cachedKey, JSON.stringify(state)); } catch (_) {}
    }
    if (!skipCloud && root.AppCloudSync && typeof root.AppCloudSync.scheduleSave === 'function') {
      root.AppCloudSync.scheduleSave('letters');
    }
    if (typeof root.dispatchEvent === 'function' && typeof root.CustomEvent === 'function') {
      try { root.dispatchEvent(new root.CustomEvent('letters:changed')); } catch (_) {}
    }
    return state;
  }

  function getEntry(dayNum) {
    const st = loadState();
    return normalizeEntry(st.entries[String(dayNum)]);
  }

  function patchEntry(dayNum, updater) {
    const key = String(dayNum);
    const st = loadState();
    const prev = normalizeEntry(st.entries[key]);
    const next = updater(clone(prev));
    next.fav = Boolean(next.fav);
    next.actionDone = Boolean(next.actionDone);
    next.opened = Boolean(next.opened);
    next.updatedAt = nowISO();
    st.entries[key] = next;
    return writeLocalAndSync(st, false);
  }

  function markOpened(dayNum) {
    return patchEntry(dayNum, (e) => {
      if (!e.opened) {
        e.opened = true;
        e.openedAt = nowISO();
      }
      return e;
    });
  }

  function toggleFav(dayNum) {
    return patchEntry(dayNum, (e) => { e.fav = !e.fav; return e; });
  }

  function toggleAction(dayNum) {
    return patchEntry(dayNum, (e) => { e.actionDone = !e.actionDone; return e; });
  }

  function saveDraft(dayNum, text) {
    if (getTestOverrideDate()) return loadState();
    const key = String(dayNum);
    const st = loadState();
    const prev = normalizeEntry(st.entries[key]);
    prev.draft = String(text || '');
    prev.updatedAt = nowISO();
    st.entries[key] = prev;
    _cachedKey = getStorageKey();
    _cachedState = st;
    const s = getStorage();
    if (s) {
      try { s.setItem(_cachedKey, JSON.stringify(st)); } catch (_) {}
    }
    return st;
  }

  function submitReply(dayNum, text) {
    const clean = String(text || '').trim();
    if (!clean) return loadState();
    return patchEntry(dayNum, (e) => {
      e.replies.push({ text: clean, at: nowISO() });
      e.draft = '';
      return e;
    });
  }

  function setLastPopupDate(dateStr) {
    if (getTestOverrideDate()) return loadState();
    const st = loadState();
    st.lastPopupDate = String(dateStr || '');
    st.lastPopupUpdatedAt = nowISO();
    return writeLocalAndSync(st, false);
  }

  function setRealResult(marksStr) {
    const clean = String(marksStr || '').trim();
    if (!clean) return loadState();
    const st = loadState();
    const ts = nowISO();
    st.realResult = { marks: clean, enteredAt: ts, updatedAt: ts };
    return writeLocalAndSync(st, false);
  }

  function mergeStates(localRaw, cloudRaw) {
    const local = ensureShape(localRaw);
    if (!cloudRaw || typeof cloudRaw !== 'object') return local;
    const cloud = ensureShape(cloudRaw);
    const out = clone(local);

    if (tsNum(cloud.lastPopupUpdatedAt) > tsNum(local.lastPopupUpdatedAt)) {
      out.lastPopupDate = cloud.lastPopupDate;
      out.lastPopupUpdatedAt = cloud.lastPopupUpdatedAt;
    }

    if (cloud.realResult && (!local.realResult || tsNum(cloud.realResult.updatedAt) > tsNum(local.realResult.updatedAt))) {
      out.realResult = clone(cloud.realResult);
    }

    const allDays = new Set([...Object.keys(local.entries), ...Object.keys(cloud.entries)]);
    out.entries = {};
    allDays.forEach((dayKey) => {
      const le = local.entries[dayKey];
      const ce = cloud.entries[dayKey];
      if (!le) { out.entries[dayKey] = clone(ce); return; }
      if (!ce) { out.entries[dayKey] = clone(le); return; }
      const newer = tsNum(ce.updatedAt) > tsNum(le.updatedAt) ? clone(ce) : clone(le);
      // Merge replies union by text+at so replies from two devices are never lost
      const repMap = new Map();
      (le.replies || []).concat(ce.replies || []).forEach((r) => {
        if (r && r.text) repMap.set(`${r.at}::${r.text}`, r);
      });
      newer.replies = Array.from(repMap.values()).sort((a, b) => tsNum(a.at) - tsNum(b.at));
      // Keep non-empty local draft if cloud has none
      if (!newer.draft && le.draft) newer.draft = le.draft;
      out.entries[dayKey] = newer;
    });

    out.updatedAt = tsNum(cloud.updatedAt) > tsNum(local.updatedAt) ? cloud.updatedAt : local.updatedAt;
    return out;
  }

  function applyCloudMerge(cloudLetters) {
    const local = loadState();
    if (!cloudLetters || typeof cloudLetters !== 'object') {
      return { merged: local, differsFromCloud: Boolean(local.updatedAt) };
    }
    const merged = mergeStates(local, cloudLetters);
    const differsFromCloud = JSON.stringify(merged) !== JSON.stringify(ensureShape(cloudLetters));
    _cachedKey = getStorageKey();
    _cachedState = merged;
    const s = getStorage();
    if (s) {
      try { s.setItem(_cachedKey, JSON.stringify(merged)); } catch (_) {}
    }
    if (typeof root.dispatchEvent === 'function' && typeof root.CustomEvent === 'function') {
      try { root.dispatchEvent(new root.CustomEvent('letters:changed')); } catch (_) {}
    }
    return { merged, differsFromCloud };
  }

  function exportData() {
    return clone(loadState());
  }

  // Letter data registry (month-01.js ... month-12.js register here)
  const _lettersByDay = new Map();
  function registerLetters(arr) {
    if (!Array.isArray(arr)) return;
    arr.forEach((ltr) => {
      if (ltr && typeof ltr.day === 'number') _lettersByDay.set(ltr.day, ltr);
    });
  }
  function getLetter(dayNum) {
    return _lettersByDay.get(parseInt(dayNum, 10)) || null;
  }
  function getRegisteredDays() {
    return Array.from(_lettersByDay.keys()).sort((a, b) => a - b);
  }

  function getUnreadCount(explicitDateStr) {
    const info = getEffectiveDateInfo(explicitDateStr);
    if (info.unlockedMaxDay <= 0) return 0;
    const st = loadState();
    let unread = 0;
    for (let d = 1; d <= info.unlockedMaxDay; d++) {
      if (!st.entries[String(d)] || !st.entries[String(d)].opened) {
        if (_lettersByDay.has(d)) unread++;
      }
    }
    return unread;
  }

  function savePromise(dayNum, text) {
    const st = loadState();
    const k = String(dayNum);
    const cur = st.entries[k] ? normalizeEntry(st.entries[k]) : normalizeEntry({});
    cur.promise = String(text || '').slice(0, 240);
    cur.updatedAt = nowISO();
    st.entries[k] = cur;
    writeLocalAndSync(st);
    return cur;
  }

  function getDaysToExam(explicitDateStr) {
    const info = getEffectiveDateInfo(explicitDateStr);
    const dt = parseLocalYYYYMMDD(info.dateStr);
    if (!dt) return null;
    const examDt = new Date(2027, 1, 6); // 6 Feb 2027
    const cur = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
    if (cur >= examDt) return null;
    return Math.round((examDt - cur) / 86400000);
  }

  function getOpenedCount(explicitDateStr) {
    const info = getEffectiveDateInfo(explicitDateStr);
    const st = loadState();
    let opened = 0;
    for (let d = 1; d <= Math.min(TOTAL_DAYS, info.unlockedMaxDay); d++) {
      if (st.entries[String(d)] && st.entries[String(d)].opened) opened++;
    }
    return opened;
  }

  return {
    BASE_KEY,
    TOTAL_DAYS,
    START_DATE_STR,
    END_DATE_STR,
    CHAPTERS,
    JOURNEY_STEPS,
    formatLocalYYYYMMDD,
    parseLocalYYYYMMDD,
    getEffectiveDateInfo,
    getUnlockDateForDay,
    formatPrettyDate,
    getChapterForDay,
    getRealDatePs,
    isAfterResultDay,
    loadState,
    reload,
    getEntry,
    markOpened,
    toggleFav,
    toggleAction,
    saveDraft,
    savePromise,
    submitReply,
    getDaysToExam,
    setLastPopupDate,
    setRealResult,
    mergeStates,
    applyCloudMerge,
    exportData,
    registerLetters,
    getLetter,
    getRegisteredDays,
    getUnreadCount,
    getOpenedCount
  };
}));
