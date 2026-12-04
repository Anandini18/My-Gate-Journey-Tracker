/**
 * focus_engine.js - Study Timer Ledger, Redundant Storage & Analytics Engine
 * Offline-first vanilla JS module for GATE CSE Tracker.
 * Primary key: localStorage['gate_focus_v1'] (or 'gate_focus_demo_v1' under ?focus_demo=1).
 * Mirror: IndexedDB['gate_focus_db'] + daily/monthly snapshots.
 * Never touches gate_cse_amit_khurana_progress_v3 or AppState.store. Zero emojis.
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(root);
  } else {
    root.AppFocusEngine = factory(root);
  }
}(typeof self !== 'undefined' ? self : this, function (root) {

  const STORAGE_KEY = 'gate_focus_v1';
  const BACKUP_V1_KEY = 'gate_focus_v1_backup';
  const DEMO_STORAGE_KEY = 'gate_focus_demo_v1';
  const SNAP_PREFIX = 'gate_focus_snap_';
  const IDB_NAME = 'gate_focus_db';
  const IDB_STORE = 'sessions';
  const FIVE_HOURS_MS = 5 * 3600 * 1000;
  const GAP_THRESHOLD_MS = 10 * 60 * 1000;
  const LONG_RUN_CAP_SECS = 12 * 3600;
  const DAY_MS = 86400000;

  function isDemoMode() {
    try {
      if (typeof window !== 'undefined' && window.location && window.location.search) {
        return /[?&]focus_demo=1\b/.test(window.location.search);
      }
    } catch (e) {}
    return false;
  }

  function getGlobalHost() {
    if (typeof window !== 'undefined') return window;
    if (typeof root !== 'undefined') return root;
    return null;
  }

  function getUserNamespace() {
    const g = getGlobalHost();
    return (g && g.GATE_ACTIVE_USER_ID) ? String(g.GATE_ACTIVE_USER_ID) : '';
  }

  function getActiveStorageKey() {
    if (isDemoMode()) return DEMO_STORAGE_KEY;
    const uid = getUserNamespace();
    return uid ? `${STORAGE_KEY}::${uid}` : STORAGE_KEY;
  }

  function getBackupV1Key() {
    const uid = getUserNamespace();
    return uid ? `${BACKUP_V1_KEY}::${uid}` : BACKUP_V1_KEY;
  }

  function getSnapPrefix() {
    const uid = getUserNamespace();
    return uid ? `${SNAP_PREFIX}${uid}_` : SNAP_PREFIX;
  }

  function getIdbName() {
    const uid = getUserNamespace();
    return uid ? `${IDB_NAME}_${uid}` : IDB_NAME;
  }

  function defaultSettings() {
    return {
      dailyGoalMins: 240,
      minActiveMins: 30,
      breakNudgeMins: 0,
      sound: false,
      palette: 'daily',
      lastBackupAt: 0
    };
  }

  function defaultLedger() {
    return {
      version: 2,
      running: null,
      sessions: [],
      settings: defaultSettings(),
      lastBeat: 0,
      lastSubjectId: null,
      legacyExtra: {}
    };
  }

  // Date & formatting helpers (5 AM study-day rollover)
  function formatLocalYYYYMMDD(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function studyDateKey(ts) {
    const shifted = new Date((typeof ts === 'number' ? ts : Date.now()) - FIVE_HOURS_MS);
    return formatLocalYYYYMMDD(shifted);
  }

  function studyDayStartMs(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d, 5, 0, 0, 0).getTime();
  }

  function addDaysStr(dateStr, delta) {
    if (root.AppState && typeof root.AppState.addDays === 'function') {
      return root.AppState.addDays(dateStr, delta);
    }
    const [y, m, d] = dateStr.split('-').map(Number);
    return formatLocalYYYYMMDD(new Date(y, m - 1, d + delta));
  }

  function formatHMS(totalSecs) {
    const s = Math.max(0, Math.floor(totalSecs || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }

  function formatMS(totalSecs) {
    const s = Math.max(0, Math.floor(totalSecs || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }

  function formatDurationLabel(totalSecs) {
    const mins = Math.round((totalSecs || 0) / 60);
    if (mins < 60) return `${mins}m`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  }

  function formatDecimalHours(totalSecs) {
    return `${((totalSecs || 0) / 3600).toFixed(2)} h`;
  }

  function formatTimeOfDay(ms) {
    const d = new Date(ms);
    let h = d.getHours();
    const m = String(d.getMinutes()).padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${m} ${ampm}`;
  }

  function formatHourLabel(h24) {
    const h = ((h24 % 24) + 24) % 24;
    if (h === 0) return '12 AM';
    if (h === 12) return '12 PM';
    return h > 12 ? `${h - 12} PM` : `${h} AM`;
  }

  function formatPrettyDate(dateStr) {
    if (!dateStr) return '';
    if (root.AppRender && typeof root.AppRender.formatShortDate === 'function') {
      return root.AppRender.formatShortDate(dateStr);
    }
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function splitSessionByStudyDay(session) {
    const slices = [];
    if (!session || session.deletedAt || session.end <= session.start) return slices;
    let cursor = session.start;
    const totalMs = Math.max(1, session.end - session.start);
    const totalSecs = session.secs || Math.round(totalMs / 1000);
    let safety = 0;
    while (cursor < session.end && safety < 30) {
      safety++;
      const dKey = studyDateKey(cursor);
      const nextBoundary = studyDayStartMs(addDaysStr(dKey, 1));
      const sliceEnd = Math.min(session.end, nextBoundary);
      const ratio = (sliceEnd - cursor) / totalMs;
      const sliceSecs = Math.max(0, Math.round(totalSecs * ratio));
      slices.push({
        dateKey: dKey,
        start: cursor,
        end: sliceEnd,
        secs: sliceSecs,
        session
      });
      cursor = sliceEnd;
    }
    return slices;
  }

  // -------------------------------------------------------------------------
  // Compact Encoding & Lossless Expansion (50k+ sessions in < 5 MB)
  // -------------------------------------------------------------------------
  function compactSerialize(ledger) {
    const subjects = [];
    const subjMap = new Map();
    function getSubjIdx(id) {
      if (!id) return -1;
      const str = String(id);
      if (subjMap.has(str)) return subjMap.get(str);
      const idx = subjects.length;
      subjects.push(str);
      subjMap.set(str, idx);
      return idx;
    }

    const compactSessions = ledger.sessions.map(s => {
      let flags = 0;
      if (s.manual) flags |= 1;
      if (s.deletedAt) flags |= 2;
      const hist = (Array.isArray(s.history) && s.history.length > 0)
        ? s.history.map(h => [
            Math.floor((h.at || 0) / 1000),
            Math.floor((h.start || 0) / 1000),
            Math.round(h.secs || 0),
            getSubjIdx(h.subjectId)
          ])
        : 0;
      const row = [
        String(s.id),
        Math.floor((s.start || 0) / 1000),
        Math.round(s.secs || 0),
        getSubjIdx(s.subjectId),
        flags,
        s.deletedAt ? Math.floor(s.deletedAt / 1000) : 0
      ];
      if (hist !== 0) row.push(hist);
      return row;
    });

    return {
      version: 2,
      running: ledger.running ? {
        id: String(ledger.running.id),
        startedAt: ledger.running.startedAt,
        subjectId: ledger.running.subjectId ? String(ledger.running.subjectId) : null
      } : null,
      subjects,
      compactSessions,
      settings: Object.assign(defaultSettings(), ledger.settings || {}),
      lastBeat: Number(ledger.lastBeat) || 0,
      lastSubjectId: ledger.lastSubjectId ? String(ledger.lastSubjectId) : null,
      legacyExtra: ledger.legacyExtra || {}
    };
  }

  function sanitizeSessionObj(s) {
    if (!s || typeof s !== 'object') return null;
    const start = Number(s.start);
    const end = Number(s.end);
    // Reject impossible timestamps (before year 2000 or after year 2100) or >24h corrupt sessions
    if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return null;
    if (start < 946684800000 || start > 4102444800000 || end > 4102444800000) return null;
    const secs = Math.max(0, Math.round(typeof s.secs === 'number' ? s.secs : (end - start) / 1000));
    if (secs > 86400) return null;
    const history = Array.isArray(s.history)
      ? s.history.map(h => ({
          at: Number(h.at) || 0,
          start: Number(h.start) || start,
          end: Number(h.end) || (Number(h.start) + (Number(h.secs) || 0) * 1000),
          secs: Math.max(0, Math.round(Number(h.secs) || 0)),
          subjectId: h.subjectId ? String(h.subjectId) : null
        }))
      : [];
    return {
      id: String(s.id || `s_${start}_${secs}`),
      start,
      end,
      secs,
      subjectId: s.subjectId ? String(s.subjectId) : null,
      manual: Boolean(s.manual),
      deletedAt: s.deletedAt ? Number(s.deletedAt) : null,
      history
    };
  }

  function expandDeserialize(raw) {
    const base = defaultLedger();
    if (!raw || typeof raw !== 'object') return base;

    const rStart = raw.running && typeof raw.running === 'object'
      ? (typeof raw.running.startedAt === 'number' ? raw.running.startedAt : raw.running.start)
      : NaN;
    if (!isNaN(rStart) && isFinite(rStart)) {
      base.running = {
        id: String(raw.running.id || `run_${rStart}`),
        startedAt: rStart,
        subjectId: raw.running.subjectId ? String(raw.running.subjectId) : null
      };
    }

    if (raw.settings && typeof raw.settings === 'object') {
      const pal = ['daily', 'twilight', 'sage', 'ember'].includes(raw.settings.palette) ? raw.settings.palette : 'daily';
      base.settings = {
        dailyGoalMins: Math.max(15, Math.min(960, parseInt(raw.settings.dailyGoalMins, 10) || 240)),
        minActiveMins: Math.max(5, Math.min(240, parseInt(raw.settings.minActiveMins, 10) || 30)),
        breakNudgeMins: Math.max(0, Math.min(240, parseInt(raw.settings.breakNudgeMins, 10) || 0)),
        sound: Boolean(raw.settings.sound),
        palette: pal,
        lastBackupAt: Number(raw.settings.lastBackupAt) || 0
      };
    }

    base.lastBeat = Number(raw.lastBeat) || 0;
    base.lastSubjectId = raw.lastSubjectId ? String(raw.lastSubjectId) : null;

    // Preserve unknown legacy fields safely
    const knownKeys = new Set(['version', 'running', 'subjects', 'compactSessions', 'sessions', 'settings', 'lastBeat', 'lastSubjectId', 'legacyExtra']);
    const extra = Object.assign({}, (raw.legacyExtra && typeof raw.legacyExtra === 'object') ? raw.legacyExtra : {});
    Object.keys(raw).forEach(k => {
      if (!knownKeys.has(k)) extra[k] = raw[k];
    });
    base.legacyExtra = extra;

    const subjects = Array.isArray(raw.subjects) ? raw.subjects : [];
    if (Array.isArray(raw.compactSessions)) {
      base.sessions = raw.compactSessions.map(row => {
        if (!Array.isArray(row) || row.length < 3) return null;
        const id = String(row[0]);
        const start = Number(row[1]) * 1000;
        const secs = Math.max(0, Number(row[2]) || 0);
        const end = start + secs * 1000;
        const subjIdx = Number(row[3]);
        const subjectId = (subjIdx >= 0 && subjIdx < subjects.length) ? String(subjects[subjIdx]) : null;
        const flags = Number(row[4]) || 0;
        const manual = Boolean(flags & 1);
        const trashed = Boolean(flags & 2);
        const delSec = Number(row[5]) || 0;
        const deletedAt = (trashed || delSec > 0) ? (delSec > 0 ? delSec * 1000 : Date.now()) : null;
        const rawHist = Array.isArray(row[6]) ? row[6] : [];
        const history = rawHist.map(h => {
          const hStart = Number(h[1]) * 1000;
          const hSecs = Number(h[2]) || 0;
          const hSubjIdx = Number(h[3]);
          return {
            at: Number(h[0]) * 1000,
            start: hStart,
            end: hStart + hSecs * 1000,
            secs: hSecs,
            subjectId: (hSubjIdx >= 0 && hSubjIdx < subjects.length) ? String(subjects[hSubjIdx]) : null
          };
        });
        return sanitizeSessionObj({ id, start, end, secs, subjectId, manual, deletedAt, history });
      }).filter(Boolean);
    } else if (Array.isArray(raw.sessions)) {
      // Legacy v1 or expanded array
      base.sessions = raw.sessions.map(sanitizeSessionObj).filter(Boolean);
    }

    return base;
  }

  function mergeSessionLists(listA, listB, preferLocalIds) {
    const byId = new Map();
    const compositeMap = new Map();
    const preferSet = preferLocalIds ? new Set(preferLocalIds) : null;

    function addOrMerge(s) {
      const clean = sanitizeSessionObj(s);
      if (!clean) return;
      const existing = byId.get(clean.id);
      if (!existing) {
        byId.set(clean.id, clean);
        compositeMap.set(`${clean.start}_${clean.end}_${clean.subjectId || ''}`, clean.id);
        return;
      }
      // Keep the version with explicit local preference, more edit history, or later modification
      const histA = Array.isArray(existing.history) ? existing.history : [];
      const histB = Array.isArray(clean.history) ? clean.history : [];
      const latestAtA = histA.length ? Math.floor((histA[histA.length - 1].at || 0) / 1000) : 0;
      const latestAtB = histB.length ? Math.floor((histB[histB.length - 1].at || 0) / 1000) : 0;
      const winner = (preferSet && preferSet.has(clean.id))
        ? existing
        : ((histB.length > histA.length || latestAtB > latestAtA) ? clean : existing);
      const mergedHist = [...histA];
      histB.forEach(hb => {
        if (!mergedHist.some(ha => ha.at === hb.at && ha.start === hb.start && ha.secs === hb.secs)) {
          mergedHist.push(hb);
        }
      });
      mergedHist.sort((a, b) => a.at - b.at);
      const deletedAt = winner.deletedAt != null
        ? winner.deletedAt
        : ((preferSet && preferSet.has(clean.id)) ? null : ((existing.deletedAt && clean.deletedAt) ? Math.max(existing.deletedAt, clean.deletedAt) : null));
      byId.set(clean.id, Object.assign({}, winner, { history: mergedHist, deletedAt }));
    }

    (listA || []).forEach(addOrMerge);
    (listB || []).forEach(s => {
      const clean = sanitizeSessionObj(s);
      if (!clean) return;
      if (byId.has(clean.id)) {
        addOrMerge(clean);
      } else {
        const compKey = `${clean.start}_${clean.end}_${clean.subjectId || ''}`;
        if (!compositeMap.has(compKey)) {
          addOrMerge(clean);
        }
      }
    });

    return Array.from(byId.values()).sort((a, b) => a.start - b.start);
  }

  // -------------------------------------------------------------------------
  // Engine Instance State
  // -------------------------------------------------------------------------
  let ledger = defaultLedger();
  let hasLoaded = false;
  let sessionsVersion = 1;
  let memoCache = new Map();
  let storeRef = null;
  let storageUnavailable = false;
  let quotaWarning = false;
  let recoveredNotice = null;
  let storageProtected = 'unknown';
  let fsFileHandle = null;
  let lastSnapshotDate = '';

  function getNowMs() {
    if (storeRef && typeof storeRef.getNow === 'function') return storeRef.getNow().getTime();
    if (root.AppState && typeof root.AppState.getNowDate === 'function') return root.AppState.getNowDate().getTime();
    return Date.now();
  }

  function bumpVersion() {
    sessionsVersion++;
    memoCache.clear();
  }

  // IndexedDB Mirror (silent graceful no-op if unavailable)
  function openIdb(overrideDbName) {
    return new Promise((resolve) => {
      try {
        if (isDemoMode() || typeof indexedDB === 'undefined') return resolve(null);
        const req = indexedDB.open(overrideDbName || getIdbName(), 1);
        req.onupgradeneeded = (ev) => {
          const db = ev.target.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE, { keyPath: 'id' });
          }
        };
        req.onsuccess = (ev) => resolve(ev.target.result);
        req.onerror = () => resolve(null);
      } catch (e) {
        resolve(null);
      }
    });
  }

  async function mirrorToIdb(sessions, clearFirst = false) {
    try {
      const db = await openIdb();
      if (!db) return;
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const os = tx.objectStore(IDB_STORE);
      if (clearFirst) os.clear();
      sessions.forEach(s => os.put(s));
      tx.oncomplete = () => db.close();
      tx.onerror = () => db.close();
    } catch (e) {}
  }

  async function readFromIdb(overrideDbName) {
    try {
      const db = await openIdb(overrideDbName);
      if (!db) return [];
      return await new Promise((resolve) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const os = tx.objectStore(IDB_STORE);
        const req = os.getAll();
        req.onsuccess = () => { db.close(); resolve(req.result || []); };
        req.onerror = () => { db.close(); resolve([]); };
      });
    } catch (e) {
      return [];
    }
  }

  function lsGet(k) {
    try {
      if (typeof window !== 'undefined' && window.localStorage) return window.localStorage.getItem(k);
    } catch (e) {}
    return null;
  }

  function lsSet(k, v) {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(k, v);
    }
  }

  function lsRemove(k) {
    try {
      if (typeof window !== 'undefined' && window.localStorage) window.localStorage.removeItem(k);
    } catch (e) {}
  }

  function listSnapshotKeys() {
    const keys = [];
    const pref = getSnapPrefix();
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        for (let i = 0; i < window.localStorage.length; i++) {
          const k = window.localStorage.key(i);
          if (k && k.startsWith(pref) && /^\d{4}-\d{2}-\d{2}$/.test(k.slice(pref.length))) {
            keys.push(k);
          }
        }
      }
    } catch (e) {}
    return keys.sort();
  }

  function pruneOldSnapshots() {
    const keys = listSnapshotKeys();
    const pref = getSnapPrefix();
    if (keys.length <= 7) return;
    const keep = new Set(keys.slice(-7));
    const monthsKept = new Set();
    for (let i = keys.length - 1; i >= 0; i--) {
      const k = keys[i];
      const mo = k.slice(pref.length, pref.length + 7); // YYYY-MM
      if (!monthsKept.has(mo) && monthsKept.size < 24) {
        monthsKept.add(mo);
        keep.add(k);
      }
    }
    keys.forEach(k => {
      if (!keep.has(k)) lsRemove(k);
    });
  }

  function writeDailySnapshot(serializedStr) {
    if (isDemoMode()) return;
    const pref = getSnapPrefix();
    const today = studyDateKey(getNowMs());
    if (lastSnapshotDate === today && lsGet(pref + today)) return;
    try {
      lsSet(pref + today, serializedStr);
      lastSnapshotDate = today;
      pruneOldSnapshots();
    } catch (e) {}
  }

  function atomicWriteToStorage(key, dataObj) {
    const jsonStr = JSON.stringify(dataObj);
    const tmpKey = `${key}_tmp`;
    lsSet(tmpKey, jsonStr);
    const verifyRaw = lsGet(tmpKey);
    const parsedVerify = JSON.parse(verifyRaw);
    if (!parsedVerify || !Array.isArray(parsedVerify.compactSessions) || parsedVerify.compactSessions.length < dataObj.compactSessions.length) {
      throw new Error('Write verification mismatch');
    }
    lsSet(key, jsonStr);
    lsRemove(tmpKey);
    return jsonStr;
  }

  function save(opts = {}) {
    const key = getActiveStorageKey();
    if (typeof window === 'undefined' || !window.localStorage) {
      storageUnavailable = true;
      return;
    }

    // Cross-tab safety: union latest storage sessions before write
    if (!opts.skipCrossTabMerge) {
      try {
        const currentRaw = lsGet(key);
        const backupKey = getBackupV1Key();
        if (currentRaw) {
          const parsedCur = JSON.parse(currentRaw);
          // Back up legacy v1 permanently if migrating for first time
          if (!isDemoMode() && parsedCur && parsedCur.version === 1 && !lsGet(backupKey)) {
            try { lsSet(backupKey, currentRaw); } catch (e) {}
          }
          const remote = expandDeserialize(parsedCur);
          ledger.sessions = mergeSessionLists(ledger.sessions, remote.sessions, opts.preferLocalIds);
          // Only preserve a running timer started in another tab if it has a fresh heartbeat (< 2 mins)
          const remoteBeat = (remote && (remote.lastBeat || (remote.running && remote.running.startedAt))) || 0;
          if (!ledger.running && remote.running && !opts.explicitStop && (Date.now() - remoteBeat) < 120000) {
            ledger.running = remote.running;
          }
        }
      } catch (e) {}
    }

    let compact = compactSerialize(ledger);
    try {
      const writtenStr = atomicWriteToStorage(key, compact);
      storageUnavailable = false;
      quotaWarning = false;
      writeDailySnapshot(writtenStr);
    } catch (err) {
      // Handle QuotaExceededError cleanly without losing sessions
      try {
        const slim = Object.assign({}, compact, { legacyExtra: {} });
        const snapKeys = listSnapshotKeys();
        if (snapKeys.length > 1) snapKeys.slice(0, -1).forEach(k => lsRemove(k));
        atomicWriteToStorage(key, slim);
        quotaWarning = true;
      } catch (err2) {
        quotaWarning = true;
        storageUnavailable = true;
      }
    }

    mirrorToIdb(ledger.sessions, Boolean(opts.clearIdb));
    if (fsFileHandle) autoWriteFsBackup();
    if (!opts.skipCloudSync && root.AppCloudSync && typeof root.AppCloudSync.scheduleSave === 'function') {
      root.AppCloudSync.scheduleSave('focus');
    }
  }

  async function autoWriteFsBackup() {
    if (!fsFileHandle) return;
    try {
      const writable = await fsFileHandle.createWritable();
      await writable.write(buildBackupJsonString());
      await writable.close();
    } catch (e) {}
  }

  function tryRecoverFromSnapshotsOrBackup() {
    const snaps = listSnapshotKeys();
    for (let i = snaps.length - 1; i >= 0; i--) {
      try {
        const raw = lsGet(snaps[i]);
        if (raw) {
          const exp = expandDeserialize(JSON.parse(raw));
          if (exp.sessions.length > 0) return { source: snaps[i], ledger: exp };
        }
      } catch (e) {}
    }
    try {
      const backupKey = getBackupV1Key();
      const v1 = lsGet(backupKey);
      if (v1) {
        const exp = expandDeserialize(JSON.parse(v1));
        if (exp.sessions.length > 0) return { source: backupKey, ledger: exp };
      }
    } catch (e) {}
    return null;
  }

  function exportCloudSnapshot() {
    if (!hasLoaded) load();
    return compactSerialize(ledger);
  }

  async function readLegacyLocalFocus() {
    let out = defaultLedger();
    try {
      const raw = lsGet(STORAGE_KEY);
      if (raw) out = expandDeserialize(JSON.parse(raw));
    } catch (e) {}
    try {
      const idbSessions = await readFromIdb(IDB_NAME);
      if (Array.isArray(idbSessions) && idbSessions.length > 0) {
        out.sessions = mergeSessionLists(out.sessions, idbSessions);
      }
    } catch (e) {}
    return out;
  }

  function switchUser(uid, cloudFocusData, onAsyncMerge) {
    const g = getGlobalHost();
    if (g) {
      g.GATE_ACTIVE_USER_ID = uid ? String(uid) : null;
    }
    lastSnapshotDate = null;
    load(onAsyncMerge);

    if (cloudFocusData && typeof cloudFocusData === 'object' && Object.keys(cloudFocusData).length > 0) {
      const remote = expandDeserialize(cloudFocusData);
      ledger.sessions = mergeSessionLists(remote.sessions || [], ledger.sessions || []);
      if (remote.settings) ledger.settings = Object.assign(defaultSettings(), ledger.settings || {}, remote.settings);
      if (remote.legacyExtra && typeof remote.legacyExtra === 'object') {
        ledger.legacyExtra = Object.assign({}, ledger.legacyExtra || {}, remote.legacyExtra);
      }
      // Never resurrect a stale running timer from cloud sync data on startup/merge
      if (!ledger.lastSubjectId && remote.lastSubjectId) ledger.lastSubjectId = remote.lastSubjectId;
      bumpVersion();
      save({ skipCrossTabMerge: true, skipCloudSync: true, clearIdb: true });
    }
  }

  function load(onAsyncMerge) {
    hasLoaded = true;
    const key = getActiveStorageKey();
    recoveredNotice = null;

    if (typeof window === 'undefined' || !window.localStorage) {
      storageUnavailable = true;
      ledger = defaultLedger();
      bumpVersion();
      return;
    }

    const raw = lsGet(key);
    const backupKey = getBackupV1Key();
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (!isDemoMode() && parsed && parsed.version === 1 && !lsGet(backupKey)) {
          try { lsSet(backupKey, raw); } catch (e) {}
        }
        ledger = expandDeserialize(parsed);
        storageUnavailable = false;
      } catch (parseErr) {
        // Corrupt JSON: preserve raw string before attempting recovery
        const corruptKey = `gate_focus_corrupt_${Date.now()}`;
        try { lsSet(corruptKey, raw); } catch (e) {}
        const rec = tryRecoverFromSnapshotsOrBackup();
        if (rec) {
          ledger = rec.ledger;
          recoveredNotice = { source: rec.source, corruptKey, rawBackup: buildBackupJsonString() };
        } else {
          ledger = defaultLedger();
        }
      }
    } else {
      // Empty primary: check snapshots/v1 backup
      const rec = !isDemoMode() ? tryRecoverFromSnapshotsOrBackup() : null;
      if (rec) {
        ledger = rec.ledger;
        recoveredNotice = { source: rec.source, rawBackup: buildBackupJsonString() };
      } else {
        ledger = defaultLedger();
      }
    }

    if (isDemoMode() && ledger.sessions.length === 0) {
      seedDemoSessions(400);
    }

    bumpVersion();

    // Check IndexedDB mirror asynchronously & union if needed
    readFromIdb().then(idbSessions => {
      if (!Array.isArray(idbSessions) || idbSessions.length === 0) return;
      const beforeLen = ledger.sessions.length;
      const merged = mergeSessionLists(ledger.sessions, idbSessions);
      if (merged.length > beforeLen) {
        ledger.sessions = merged;
        if (beforeLen === 0 && !recoveredNotice) {
          recoveredNotice = { source: 'IndexedDB mirror', rawBackup: buildBackupJsonString() };
        }
        bumpVersion();
        save({ skipCrossTabMerge: true });
        if (typeof onAsyncMerge === 'function') onAsyncMerge();
      }
    }).catch(() => {});
  }

  // -------------------------------------------------------------------------
  // Demo Seeder (400 days spanning previous + current year for full YoY reports)
  // -------------------------------------------------------------------------
  function seedDemoSessions(daysCount = 400) {
    const now = getNowMs();
    const today = studyDateKey(now);
    const courses = (storeRef && storeRef.courses && storeRef.courses.length)
      ? storeRef.courses.map(c => c.id)
      : ['5', '45', '35', '74', '36', '37', '38', '67', '86', '118', '141'];

    const sessions = [];
    for (let d = daysCount - 1; d >= 0; d--) {
      const dateStr = addDaysStr(today, -d);
      const dayHash = (d * 37 + 13) % 19;
      if (d > 2 && (dayHash === 0 || dayHash === 7 || dayHash === 14)) continue;

      const dayStart = studyDayStartMs(dateStr);
      const count = d === 0 ? 3 : (1 + (d % 4));
      const slots = [0.7, 3.8, 10.5, 14.2]; // relative to 6 AM -> 6:42 AM, 9:48 AM, 4:30 PM, 8:12 PM

      for (let k = 0; k < count; k++) {
        const offsetH = slots[k % slots.length] + ((d + k) % 3) * 0.35;
        const mins = d === 0 ? [55, 72, 65][k] : (25 + ((d * 17 + k * 23) % 85));
        const start = Math.round(dayStart + offsetH * 3600 * 1000);
        const end = start + mins * 60 * 1000;
        if (end > now - 60000) continue;
        const subjectId = (d + k) % 8 === 0 ? null : courses[(d + k * 2) % courses.length];
        sessions.push({
          id: `demo_${dateStr}_${k}`,
          start,
          end,
          secs: mins * 60,
          subjectId,
          manual: false,
          deletedAt: null,
          history: []
        });
      }
    }

    ledger = defaultLedger();
    ledger.sessions = sessions;
    save({ skipCrossTabMerge: true });
    bumpVersion();
  }

  // -------------------------------------------------------------------------
  // Timer Actions & Ledger Mutations (Never Permanently Delete!)
  // -------------------------------------------------------------------------
  function requestStoragePersistOnce() {
    try {
      if (typeof navigator !== 'undefined' && navigator.storage && typeof navigator.storage.persist === 'function') {
        navigator.storage.persist().then(granted => {
          storageProtected = granted ? 'yes' : 'no';
        }).catch(() => {});
      }
    } catch (e) {}
  }

  function startFocus() {
    if (ledger.running) return false;
    const now = getNowMs();
    ledger.running = {
      id: `run_${now}_${Math.floor(Math.random() * 10000)}`,
      startedAt: now,
      subjectId: ledger.lastSubjectId || null
    };
    ledger.lastBeat = now;
    requestStoragePersistOnce();
    save();
    bumpVersion();
    return true;
  }

  function stopFocus(opts = {}) {
    if (!ledger.running) return null;
    const run = ledger.running;
    const endMs = typeof opts.overrideEndMs === 'number' ? opts.overrideEndMs : getNowMs();
    const secs = Math.max(0, Math.round((endMs - run.startedAt) / 1000));
    ledger.running = null;
    ledger.lastBeat = 0;

    let created = null;
    if (secs >= 5) {
      created = {
        id: run.id,
        start: run.startedAt,
        end: endMs,
        secs,
        subjectId: run.subjectId || null,
        manual: false,
        deletedAt: null,
        history: []
      };
      ledger.sessions.push(created);
    }
    save({ explicitStop: true });
    bumpVersion();
    return created;
  }

  function addManualSession({ dateStr, timeStr, mins, subjectId }) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const [hh, mm] = (timeStr || '09:00').split(':').map(Number);
    const start = new Date(y, m - 1, d, hh || 0, mm || 0, 0, 0).getTime();
    const durSecs = Math.max(60, Math.min(720 * 60, Math.round((Number(mins) || 45) * 60)));
    const s = {
      id: `manual_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      start,
      end: start + durSecs * 1000,
      secs: durSecs,
      subjectId: subjectId ? String(subjectId) : null,
      manual: true,
      deletedAt: null,
      history: []
    };
    ledger.sessions.push(s);
    ledger.sessions.sort((a, b) => a.start - b.start);
    save();
    bumpVersion();
    return s;
  }

  function editSession(id, { dateStr, timeStr, mins, subjectId }) {
    const s = ledger.sessions.find(x => x.id === id);
    if (!s) return null;
    if (!Array.isArray(s.history)) s.history = [];
    s.history.push({
      at: Date.now(),
      start: s.start,
      end: s.end,
      secs: s.secs,
      subjectId: s.subjectId
    });
    const [y, m, d] = dateStr.split('-').map(Number);
    const [hh, mm] = (timeStr || '09:00').split(':').map(Number);
    const newStart = new Date(y, m - 1, d, hh || 0, mm || 0, 0, 0).getTime();
    const newSecs = Math.max(60, Math.min(720 * 60, Math.round((Number(mins) || 1) * 60)));
    s.start = newStart;
    s.secs = newSecs;
    s.end = newStart + newSecs * 1000;
    s.subjectId = subjectId ? String(subjectId) : null;
    ledger.sessions.sort((a, b) => a.start - b.start);
    save({ preferLocalIds: [id] });
    bumpVersion();
    return s;
  }

  function moveToTrash(id) {
    const s = ledger.sessions.find(x => x.id === id);
    if (!s || s.deletedAt) return false;
    s.deletedAt = Date.now();
    save({ preferLocalIds: [id] });
    bumpVersion();
    return true;
  }

  function restoreFromTrash(id) {
    const s = ledger.sessions.find(x => x.id === id);
    if (!s || !s.deletedAt) return false;
    s.deletedAt = null;
    save({ preferLocalIds: [id] });
    bumpVersion();
    return true;
  }

  function getTrashedSessions() {
    return ledger.sessions.filter(s => Boolean(s.deletedAt)).sort((a, b) => b.deletedAt - a.deletedAt);
  }

  function buildBackupJsonString() {
    const out = compactSerialize(ledger);
    out.exportedAt = new Date().toISOString();
    return JSON.stringify(out, null, 2);
  }

  function buildCsvString() {
    const rows = [['id', 'study_date', 'start_iso', 'end_iso', 'duration_secs', 'duration_mins', 'subject_id', 'manual']];
    ledger.sessions.filter(s => !s.deletedAt).forEach(s => {
      rows.push([
        s.id,
        studyDateKey(s.start),
        new Date(s.start).toISOString(),
        new Date(s.end).toISOString(),
        s.secs,
        (s.secs / 60).toFixed(2),
        s.subjectId || '',
        s.manual ? '1' : '0'
      ]);
    });
    return rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  }

  function parseCsvImport(text) {
    const lines = String(text || '').trim().split(/\r?\n/);
    if (lines.length < 2) return [];
    const header = lines[0].split(',').map(h => h.replace(/^"|"$/g, '').trim().toLowerCase());
    const idxId = header.indexOf('id');
    const idxStart = header.indexOf('start_iso');
    const idxEnd = header.indexOf('end_iso');
    const idxSecs = header.indexOf('duration_secs');
    const idxSubj = header.indexOf('subject_id');
    const idxManual = header.indexOf('manual');
    const out = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].match(/("([^"]|"")*"|[^,]*)/g).filter((_, idx) => idx % 2 === 0).map(c => c.replace(/^"|"$/g, '').replace(/""/g, '"'));
      const start = idxStart >= 0 ? Date.parse(cols[idxStart]) : NaN;
      if (!Number.isFinite(start)) continue;
      const secs = idxSecs >= 0 ? Math.max(0, Math.round(Number(cols[idxSecs]) || 0)) : 0;
      const end = (idxEnd >= 0 && Number.isFinite(Date.parse(cols[idxEnd]))) ? Date.parse(cols[idxEnd]) : (start + secs * 1000);
      out.push({
        id: (idxId >= 0 && cols[idxId]) ? cols[idxId] : `csv_${start}_${secs}`,
        start,
        end,
        secs: secs || Math.round((end - start) / 1000),
        subjectId: (idxSubj >= 0 && cols[idxSubj]) ? cols[idxSubj] : null,
        manual: idxManual >= 0 ? cols[idxManual] === '1' : false,
        deletedAt: null,
        history: []
      });
    }
    return out;
  }

  function previewImport(rawText, isCsv) {
    const incoming = isCsv ? parseCsvImport(rawText) : expandDeserialize(JSON.parse(rawText)).sessions;
    const existingIds = new Set(ledger.sessions.map(s => s.id));
    const existingComps = new Set(ledger.sessions.map(s => `${s.start}_${s.end}_${s.subjectId || ''}`));
    const toAdd = [];
    let skippedCount = 0;

    incoming.forEach(s => {
      const clean = sanitizeSessionObj(s);
      if (!clean) { skippedCount++; return; }
      const comp = `${clean.start}_${clean.end}_${clean.subjectId || ''}`;
      if (existingIds.has(clean.id) || existingComps.has(comp)) {
        skippedCount++;
      } else {
        existingIds.add(clean.id);
        existingComps.add(comp);
        toAdd.push(clean);
      }
    });

    return { addedCount: toAdd.length, skippedCount, newSessions: toAdd };
  }

  function commitImport(preview) {
    if (!preview || !Array.isArray(preview.newSessions)) return 0;
    ledger.sessions = mergeSessionLists(ledger.sessions, preview.newSessions);
    save();
    bumpVersion();
    return preview.newSessions.length;
  }

  // -------------------------------------------------------------------------
  // Memoized Analytics Selectors (Split by 6 AM boundary, respect subjectFilter)
  // -------------------------------------------------------------------------
  function getAllSlices(includeRunning = true, subjectFilter = null) {
    const now = getNowMs();
    const liveBucket = includeRunning && ledger.running ? Math.floor(now / 15000) : 'static';
    const subjKey = subjectFilter === undefined ? 'all' : (subjectFilter === null ? 'all' : String(subjectFilter));
    const cacheKey = `slices_${sessionsVersion}_${liveBucket}_${subjKey}`;
    if (memoCache.has(cacheKey)) return memoCache.get(cacheKey);

    const slices = [];
    for (const s of ledger.sessions) {
      if (s.deletedAt) continue;
      if (subjectFilter && String(s.subjectId || '') !== String(subjectFilter)) continue;
      if (subjectFilter === '__untagged__' && s.subjectId) continue;
      const parts = splitSessionByStudyDay(s);
      for (const p of parts) slices.push(p);
    }

    if (includeRunning && ledger.running) {
      const matchSubj = !subjectFilter
        || (subjectFilter === '__untagged__' && !ledger.running.subjectId)
        || (String(ledger.running.subjectId || '') === String(subjectFilter));
      if (matchSubj) {
        const runSecs = Math.max(0, Math.floor((now - ledger.running.startedAt) / 1000));
        const liveSession = {
          id: ledger.running.id,
          start: ledger.running.startedAt,
          end: now,
          secs: runSecs,
          subjectId: ledger.running.subjectId,
          manual: false,
          deletedAt: null,
          isLive: true
        };
        const parts = splitSessionByStudyDay(liveSession);
        for (const p of parts) slices.push(p);
      }
    }

    memoCache.set(cacheKey, slices);
    return slices;
  }

  function getTodaySummary() {
    const now = getNowMs();
    const today = studyDateKey(now);
    const slices = getAllSlices(true, null).filter(sl => sl.dateKey === today);
    let totalSecs = 0;
    let longestSecs = 0;
    let firstStart = null;
    const seenIds = new Set();
    slices.forEach(sl => {
      totalSecs += sl.secs;
      seenIds.add(sl.session.id);
      if (sl.session.secs > longestSecs) longestSecs = sl.session.secs;
      if (firstStart === null || sl.start < firstStart) firstStart = sl.start;
    });
    return {
      today,
      totalSecs,
      sessionCount: seenIds.size,
      longestSecs,
      firstStart,
      slices
    };
  }

  function getRunningElapsedSecs() {
    if (!ledger.running) return 0;
    return Math.max(0, Math.floor((getNowMs() - ledger.running.startedAt) / 1000));
  }

  function getTodaySecs() {
    if (!hasLoaded) load();
    return getTodaySummary().totalSecs;
  }

  function getPeriodDates(tab, anchorDate) {
    if (tab === 'day') {
      return { start: anchorDate, end: anchorDate, dates: [anchorDate], label: formatPrettyDate(anchorDate) };
    }
    if (tab === 'week') {
      const [y, m, d] = anchorDate.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      const dow = (dt.getDay() + 6) % 7;
      const monStr = addDaysStr(anchorDate, -dow);
      const dates = [];
      for (let i = 0; i < 7; i++) dates.push(addDaysStr(monStr, i));
      return {
        start: dates[0],
        end: dates[6],
        dates,
        label: `Week of ${formatPrettyDate(dates[0])} – ${formatPrettyDate(dates[6])}`
      };
    }
    if (tab === 'month') {
      const [y, m] = anchorDate.split('-').map(Number);
      const daysInMonth = new Date(y, m, 0).getDate();
      const dates = [];
      for (let i = 1; i <= daysInMonth; i++) dates.push(`${y}-${String(m).padStart(2, '0')}-${String(i).padStart(2, '0')}`);
      const label = new Date(y, m - 1, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' });
      return { start: dates[0], end: dates[dates.length - 1], dates, year: y, month: m - 1, label };
    }
    const y = parseInt(anchorDate.slice(0, 4), 10);
    const dates = [];
    const dt = new Date(y, 0, 1);
    while (dt.getFullYear() === y) {
      dates.push(formatLocalYYYYMMDD(dt));
      dt.setDate(dt.getDate() + 1);
    }
    return { start: `${y}-01-01`, end: `${y}-12-31`, dates, year: y, label: String(y) };
  }

  function computeStreaks(subjectFilter = null) {
    const cacheKey = `streaks_${sessionsVersion}_${subjectFilter || 'all'}`;
    if (memoCache.has(cacheKey)) return memoCache.get(cacheKey);

    const minSecs = (ledger.settings.minActiveMins || 30) * 60;
    const byDay = new Map();
    for (const sl of getAllSlices(true, subjectFilter)) {
      byDay.set(sl.dateKey, (byDay.get(sl.dateKey) || 0) + sl.secs);
    }

    const activeDays = Array.from(byDay.entries()).filter(([, secs]) => secs >= minSecs).map(([d]) => d).sort();
    let longest = 0, run = 0, prev = null;
    for (const d of activeDays) {
      run = (prev && addDaysStr(prev, 1) === d) ? run + 1 : 1;
      if (run > longest) longest = run;
      prev = d;
    }

    const today = studyDateKey(getNowMs());
    const yest = addDaysStr(today, -1);
    let current = 0;
    let cur = (byDay.get(today) || 0) >= minSecs ? today : ((byDay.get(yest) || 0) >= minSecs ? yest : null);
    while (cur && (byDay.get(cur) || 0) >= minSecs) {
      current++;
      cur = addDaysStr(cur, -1);
    }

    // Days since a break / longest gap
    let daysSinceBreak = current;
    let longestGap = 0;
    for (let i = 1; i < activeDays.length; i++) {
      const gap = Math.round((new Date(activeDays[i] + 'T00:00:00') - new Date(activeDays[i - 1] + 'T00:00:00')) / DAY_MS) - 1;
      if (gap > longestGap) longestGap = gap;
    }

    const res = { current, longest, daysSinceBreak, longestGap, byDay, activeDaysCount: activeDays.length };
    memoCache.set(cacheKey, res);
    return res;
  }

  function computePeriodStats(tab, anchorDate, subjectFilter = null) {
    const period = getPeriodDates(tab, anchorDate);
    const dateSet = new Set(period.dates);
    const allSlices = getAllSlices(true, subjectFilter);
    const periodSlices = allSlices.filter(sl => dateSet.has(sl.dateKey));

    let prevAnchor = anchorDate;
    if (tab === 'day') prevAnchor = addDaysStr(anchorDate, -1);
    else if (tab === 'week') prevAnchor = addDaysStr(anchorDate, -7);
    else if (tab === 'month') {
      const [y, m] = anchorDate.split('-').map(Number);
      prevAnchor = formatLocalYYYYMMDD(new Date(y, m - 2, 1));
    } else {
      prevAnchor = `${parseInt(anchorDate.slice(0, 4), 10) - 1}-01-01`;
    }
    const prevPeriod = getPeriodDates(tab, prevAnchor);
    const prevSet = new Set(prevPeriod.dates);
    const prevSlices = allSlices.filter(sl => prevSet.has(sl.dateKey));
    const prevSecs = prevSlices.reduce((acc, sl) => acc + sl.secs, 0);

    const totalSecs = periodSlices.reduce((acc, sl) => acc + sl.secs, 0);
    const dayTotals = new Map();
    const subjectTotals = new Map();
    const seenSess = new Map();

    for (const sl of periodSlices) {
      dayTotals.set(sl.dateKey, (dayTotals.get(sl.dateKey) || 0) + sl.secs);
      const subK = sl.session.subjectId || '__untagged__';
      subjectTotals.set(subK, (subjectTotals.get(subK) || 0) + sl.secs);
      if (!seenSess.has(sl.session.id)) seenSess.set(sl.session.id, sl.session);
    }

    const minActiveSecs = (ledger.settings.minActiveMins || 30) * 60;
    const goalSecs = (ledger.settings.dailyGoalMins || 240) * 60;
    let activeDays = 0, goalHitDays = 0, bestDay = period.dates[0], bestDaySecs = 0;
    period.dates.forEach(d => {
      const s = dayTotals.get(d) || 0;
      if (s >= minActiveSecs) activeDays++;
      if (s >= goalSecs) goalHitDays++;
      if (s > bestDaySecs) { bestDaySecs = s; bestDay = d; }
    });

    let longestSecs = 0;
    seenSess.forEach(s => { if (s.secs > longestSecs) longestSecs = s.secs; });

    const elapsedDaysInPeriod = (() => {
      const today = studyDateKey(getNowMs());
      return period.dates.filter(d => d <= today).length || period.dates.length;
    })();

    const anyStudyDays = Array.from(dayTotals.values()).filter(v => v > 0).length;
    const avgPerActiveDay = anyStudyDays > 0 ? Math.round(totalSecs / anyStudyDays) : 0;
    const avgAllDays = Math.round(totalSecs / Math.max(1, elapsedDaysInPeriod));
    const sessionCount = seenSess.size;
    const avgSessionSecs = sessionCount > 0 ? Math.round(totalSecs / sessionCount) : 0;

    return {
      period,
      totalSecs,
      prevSecs,
      deltaSecs: totalSecs - prevSecs,
      avgPerActiveDay,
      avgAllDays,
      bestDay,
      bestDaySecs,
      activeDays,
      totalDaysCount: period.dates.length,
      elapsedDaysInPeriod,
      goalHitDays,
      sessionCount,
      longestSecs,
      avgSessionSecs,
      dayTotals,
      subjectTotals,
      periodSlices,
      sessions: Array.from(seenSess.values()).sort((a, b) => b.start - a.start)
    };
  }

  function computeConsistency(stats) {
    const today = studyDateKey(getNowMs());
    const minActiveSecs = (ledger.settings.minActiveMins || 30) * 60;
    const datesToScore = stats.period.dates.filter(d => d <= today);
    const totalDays = Math.max(1, datesToScore.length);
    let active = 0;
    datesToScore.forEach(d => { if ((stats.dayTotals.get(d) || 0) >= minActiveSecs) active++; });
    const score = Math.round((active / totalDays) * 100);
    let label = 'Building';
    if (score >= 85) label = 'Elite';
    else if (score >= 65) label = 'Strong';
    else if (score >= 40) label = 'Steady';

    // Last 30 days dot strip
    const allSlices = getAllSlices(true, null);
    const allDayTotals = new Map();
    allSlices.forEach(sl => allDayTotals.set(sl.dateKey, (allDayTotals.get(sl.dateKey) || 0) + sl.secs));
    const dotStrip = [];
    for (let i = 29; i >= 0; i--) {
      const d = addDaysStr(today, -i);
      dotStrip.push({ date: d, secs: allDayTotals.get(d) || 0 });
    }

    // Weekday pattern & Regularity
    const wkSum = new Array(7).fill(0);
    const wkCnt = new Array(7).fill(0);
    datesToScore.forEach(d => {
      const [y, m, da] = d.split('-').map(Number);
      const dow = (new Date(y, m - 1, da).getDay() + 6) % 7;
      wkSum[dow] += (stats.dayTotals.get(d) || 0);
      wkCnt[dow]++;
    });
    const weekdayAvgs = wkSum.map((sum, i) => wkCnt[i] > 0 ? Math.round(sum / wkCnt[i]) : 0);
    let bestWeekday = 0;
    weekdayAvgs.forEach((v, i) => { if (v > weekdayAvgs[bestWeekday]) bestWeekday = i; });

    // Rolling 7-day average over last 30 days
    const rolling7 = dotStrip.map((_, idx) => {
      let sum = 0, cnt = 0;
      for (let k = Math.max(0, idx - 6); k <= idx; k++) { sum += dotStrip[k].secs; cnt++; }
      return Math.round(sum / Math.max(1, cnt));
    });

    // Regularity (1 - normalized std dev across active days; fallback to trailing 30d in Day view)
    const periodVals = datesToScore.map(d => (stats.dayTotals.get(d) || 0) / 3600).filter(v => v > 0);
    const activeVals = periodVals.length >= 2
      ? periodVals
      : dotStrip.map(d => d.secs / 3600).filter(v => v > 0);
    let regularityPct = activeVals.length === 1 ? 100 : 0;
    if (activeVals.length >= 2) {
      const mean = activeVals.reduce((a, b) => a + b, 0) / activeVals.length;
      const variance = activeVals.reduce((a, v) => a + Math.pow(v - mean, 2), 0) / activeVals.length;
      const cv = mean > 0 ? Math.sqrt(variance) / mean : 1;
      regularityPct = Math.max(0, Math.min(100, Math.round((1 - Math.min(1, cv)) * 100)));
    }

    return { score, label, active, totalDays, dotStrip, weekdayAvgs, bestWeekday, rolling7, regularityPct };
  }

  function computeProductiveHours(slices) {
    const bins6am = new Array(24).fill(0); // index 0 = 6 AM, 23 = 5 AM
    const weekdayBins = Array.from({ length: 7 }, () => new Array(24).fill(0));
    const sessionIds = new Set();

    for (const sl of slices) {
      sessionIds.add(sl.session.id);
      let cur = sl.start;
      let safety = 0;
      while (cur < sl.end && safety < 48) {
        safety++;
        const dt = new Date(cur);
        const h24 = dt.getHours();
        const dow = (dt.getDay() + 6) % 7;
        const nextH = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), h24 + 1, 0, 0, 0).getTime();
        const segEnd = Math.min(sl.end, nextH);
        const mins = (segEnd - cur) / 60000;
        const idx6 = (h24 - 6 + 24) % 24;
        bins6am[idx6] += mins;
        weekdayBins[dow][idx6] += mins;
        cur = segEnd;
      }
    }

    let peakIdx6 = 0;
    bins6am.forEach((m, i) => { if (m > bins6am[peakIdx6]) peakIdx6 = i; });
    let goldenIdx6 = 0, goldenMax = -1;
    for (let i = 0; i < 24; i++) {
      const pair = bins6am[i] + bins6am[(i + 1) % 24];
      if (pair > goldenMax) { goldenMax = pair; goldenIdx6 = i; }
    }

    let totalW = 0, weightedSum = 0;
    bins6am.forEach((m, i) => { totalW += m; weightedSum += m * (6 + i + 0.5); });
    const com = totalW > 0 ? weightedSum / totalW : 14;
    let chronotype = 'Daytime studier';
    if (com < 11.5) chronotype = 'Early bird';
    else if (com < 17) chronotype = 'Daytime studier';
    else if (com < 21.5) chronotype = 'Evening studier';
    else chronotype = 'Night owl';

    return {
      sessionCount: sessionIds.size,
      bins6am,
      weekdayBins,
      peakHour24: (6 + peakIdx6) % 24,
      goldenStart24: (6 + goldenIdx6) % 24,
      goldenEnd24: (6 + goldenIdx6 + 2) % 24,
      chronotype
    };
  }

  function computeYearReport(year, subjectFilter = null) {
    const cacheKey = `yearReport_${year}_${sessionsVersion}_${subjectFilter || 'all'}`;
    if (memoCache.has(cacheKey)) return memoCache.get(cacheKey);

    const stats = computePeriodStats('year', `${year}-01-01`, subjectFilter);
    const prevStats = computePeriodStats('year', `${year - 1}-01-01`, subjectFilter);
    const streaks = computeStreaks(subjectFilter);
    const goalSecs = (ledger.settings.dailyGoalMins || 240) * 60;
    const minActiveSecs = (ledger.settings.minActiveMins || 30) * 60;
    const today = studyDateKey(getNowMs());

    // Monthly totals + prev year + consistency% + subject stack
    const monthlySecs = new Array(12).fill(0);
    const prevMonthlySecs = new Array(12).fill(0);
    const monthlyGoals = new Array(12).fill(0);
    const monthlyConsistencyPct = new Array(12).fill(0);
    const monthlySubjectMap = Array.from({ length: 12 }, () => new Map());
    const monthHourMatrix = Array.from({ length: 12 }, () => new Array(24).fill(0));

    for (let m = 0; m < 12; m++) {
      const daysInMo = new Date(year, m + 1, 0).getDate();
      monthlyGoals[m] = daysInMo * goalSecs;
      let activeInMo = 0, elapsedInMo = 0;
      for (let d = 1; d <= daysInMo; d++) {
        const dk = `${year}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const s = stats.dayTotals.get(dk) || 0;
        monthlySecs[m] += s;
        if (dk <= today) {
          elapsedInMo++;
          if (s >= minActiveSecs) activeInMo++;
        }
      }
      monthlyConsistencyPct[m] = elapsedInMo > 0 ? Math.round((activeInMo / elapsedInMo) * 100) : 0;
    }

    prevStats.dayTotals.forEach((s, dk) => {
      const mIdx = parseInt(dk.slice(5, 7), 10) - 1;
      if (mIdx >= 0 && mIdx < 12) prevMonthlySecs[mIdx] += s;
    });

    stats.periodSlices.forEach(sl => {
      const mIdx = parseInt(sl.dateKey.slice(5, 7), 10) - 1;
      if (mIdx < 0 || mIdx >= 12) return;
      const subK = sl.session.subjectId || '__untagged__';
      monthlySubjectMap[mIdx].set(subK, (monthlySubjectMap[mIdx].get(subK) || 0) + sl.secs);

      let cur = sl.start;
      let safety = 0;
      while (cur < sl.end && safety < 48) {
        safety++;
        const dt = new Date(cur);
        const h24 = dt.getHours();
        const nextH = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), h24 + 1, 0, 0, 0).getTime();
        const segEnd = Math.min(sl.end, nextH);
        monthHourMatrix[mIdx][(h24 - 6 + 24) % 24] += (segEnd - cur) / 60000;
        cur = segEnd;
      }
    });

    let bestMonthIdx = 0;
    monthlySecs.forEach((s, i) => { if (s > monthlySecs[bestMonthIdx]) bestMonthIdx = i; });

    // Weekly totals (53 ISO-like weeks)
    const weeklySecs = new Array(53).fill(0);
    const jan1 = new Date(year, 0, 1);
    const offset = (jan1.getDay() + 6) % 7;
    stats.dayTotals.forEach((s, dk) => {
      const [y, mo, da] = dk.split('-').map(Number);
      const doy = Math.floor((new Date(y, mo - 1, da) - jan1) / DAY_MS);
      const wkIdx = Math.min(52, Math.floor((doy + offset) / 7));
      if (wkIdx >= 0) weeklySecs[wkIdx] += s;
    });
    let bestWeekIdx = 0;
    weeklySecs.forEach((s, i) => { if (s > weeklySecs[bestWeekIdx]) bestWeekIdx = i; });

    // Cumulative actual vs target pace
    const cumActual = [];
    const cumGoal = [];
    let runSum = 0;
    let cumTarget = 0;
    stats.period.dates.forEach((dk, idx) => {
      if (dk <= today) {
        runSum += (stats.dayTotals.get(dk) || 0);
        cumTarget += goalSecs;
        cumActual.push(runSum);
        cumGoal.push(cumTarget);
      }
    });

    // Records
    let earliestStartMin = 24 * 60, earliestSession = null;
    let latestFinishMin = -1, latestSession = null;
    const sessCountByDay = new Map();
    stats.sessions.forEach(s => {
      const d = new Date(s.start);
      const sm = ((d.getHours() - 6 + 24) % 24) * 60 + d.getMinutes();
      if (sm < earliestStartMin) { earliestStartMin = sm; earliestSession = s; }
      const de = new Date(s.end);
      const em = ((de.getHours() - 6 + 24) % 24) * 60 + de.getMinutes();
      if (em > latestFinishMin) { latestFinishMin = em; latestSession = s; }
      const dk = studyDateKey(s.start);
      sessCountByDay.set(dk, (sessCountByDay.get(dk) || 0) + 1);
    });
    let mostSessDay = stats.bestDay, mostSessCount = 0;
    sessCountByDay.forEach((c, dk) => { if (c > mostSessCount) { mostSessCount = c; mostSessDay = dk; } });

    const prod = computeProductiveHours(stats.periodSlices);
    const consistency = computeConsistency(stats);
    const topSubjEntry = Array.from(stats.subjectTotals.entries()).sort((a, b) => b[1] - a[1])[0];

    const res = {
      year,
      stats,
      prevStats,
      streaks,
      monthlySecs,
      prevMonthlySecs,
      monthlyGoals,
      monthlyConsistencyPct,
      monthlySubjectMap,
      monthHourMatrix,
      bestMonthIdx,
      weeklySecs,
      bestWeekIdx,
      cumActual,
      cumGoal,
      consistency,
      prod,
      records: {
        bestDay: stats.bestDay,
        bestDaySecs: stats.bestDaySecs,
        bestWeekIdx,
        bestWeekSecs: weeklySecs[bestWeekIdx],
        bestMonthIdx,
        bestMonthSecs: monthlySecs[bestMonthIdx],
        longestSecs: stats.longestSecs,
        longestStreak: streaks.longest,
        earliestSession,
        latestSession,
        mostSessDay,
        mostSessCount
      },
      topSubject: topSubjEntry ? { id: topSubjEntry[0], secs: topSubjEntry[1] } : null
    };
    memoCache.set(cacheKey, res);
    return res;
  }

  function getAvailableYears(subjectFilter = null) {
    const curYear = new Date(getNowMs()).getFullYear();
    const years = new Set([curYear]);
    getAllSlices(true, subjectFilter).forEach(sl => {
      const y = parseInt(sl.dateKey.slice(0, 4), 10);
      if (y >= 2020) years.add(y);
    });
    return Array.from(years).sort((a, b) => a - b);
  }

  function getMultiYearSummary(subjectFilter = null) {
    const years = getAvailableYears(subjectFilter);
    return years.map(y => {
      const rep = computeYearReport(y, subjectFilter);
      return {
        year: y,
        totalSecs: rep.stats.totalSecs,
        activeDays: rep.stats.activeDays,
        avgPerDay: rep.stats.avgPerActiveDay,
        bestMonthIdx: rep.bestMonthIdx,
        bestMonthSecs: rep.monthlySecs[rep.bestMonthIdx],
        longestStreak: rep.streaks.longest,
        monthlySecs: rep.monthlySecs,
        cumActual: rep.cumActual
      };
    });
  }

  function computeRoadToGate() {
    const examDateStr = (root.AppState && root.AppState.EXAM_DATE) || '2028-02-02';
    const todayStr = studyDateKey(getNowMs());
    const examDate = new Date(examDateStr + 'T00:00:00');
    const todayDate = new Date(todayStr + 'T00:00:00');
    const daysLeft = Math.max(0, Math.round((examDate - todayDate) / DAY_MS));

    const allSlices = getAllSlices(true, null);
    const totalAllSecs = allSlices.reduce((a, sl) => a + sl.secs, 0);

    const last30Start = addDaysStr(todayStr, -29);
    let last30Secs = 0;
    allSlices.forEach(sl => {
      if (sl.dateKey >= last30Start && sl.dateKey <= todayStr) last30Secs += sl.secs;
    });
    const avg30SecsPerDay = last30Secs / 30;
    const projectedTotalSecs = Math.round(totalAllSecs + avg30SecsPerDay * daysLeft);

    // 12-week weekly sparkline
    const sparkWeeks = [];
    for (let w = 11; w >= 0; w--) {
      const wEnd = addDaysStr(todayStr, -w * 7);
      const wStart = addDaysStr(wEnd, -6);
      let sum = 0;
      allSlices.forEach(sl => { if (sl.dateKey >= wStart && sl.dateKey <= wEnd) sum += sl.secs; });
      sparkWeeks.push(sum);
    }

    return {
      examDateStr,
      daysLeft,
      totalAllSecs,
      avg30SecsPerDay,
      projectedTotalSecs,
      sparkWeeks
    };
  }

  function generateInsights(stats, prod, consistency, streaks) {
    if (!stats || stats.totalSecs < 300) {
      return [{ icon: 'clock', text: 'Complete your first focus session to unlock personalized study insights.' }];
    }
    const out = [];
    const diffMins = Math.round(stats.deltaSecs / 60);
    if (Math.abs(diffMins) >= 15) {
      out.push({
        icon: diffMins > 0 ? 'trendUp' : 'trendDown',
        text: diffMins > 0
          ? `You studied ${formatDurationLabel(diffMins * 60)} more than the previous period.`
          : `You are ${formatDurationLabel(Math.abs(diffMins) * 60)} behind the previous period.`
      });
    }
    if (streaks.longest > 0) {
      out.push({
        icon: 'flame',
        text: `Your longest streak is ${streaks.longest} ${streaks.longest === 1 ? 'day' : 'days'} (current: ${streaks.current} days).`
      });
    }
    // Morning (6 AM - 2 PM) vs Evening (2 PM - 10 PM)
    let morning = 0, evening = 0;
    for (let i = 0; i < 8; i++) morning += prod.bins6am[i];
    for (let i = 8; i < 16; i++) evening += prod.bins6am[i];
    if (morning > evening * 1.15 && morning > 30) {
      const pct = Math.round(((morning - evening) / Math.max(1, evening)) * 100);
      out.push({ icon: 'sun', text: `Mornings are ${pct}% stronger than afternoons and evenings.` });
    } else if (evening > morning * 1.15 && evening > 30) {
      const pct = Math.round(((evening - morning) / Math.max(1, morning)) * 100);
      out.push({ icon: 'moon', text: `Afternoons and evenings are ${pct}% stronger than mornings.` });
    }
    const dayNames = ['Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays', 'Sundays'];
    let weakest = 0;
    consistency.weekdayAvgs.forEach((v, i) => { if (v < consistency.weekdayAvgs[weakest]) weakest = i; });
    out.push({
      icon: 'calendar',
      text: `${dayNames[consistency.bestWeekday]} average ${formatDurationLabel(consistency.weekdayAvgs[consistency.bestWeekday])}, while ${dayNames[weakest]} are your lightest day.`
    });
    return out.slice(0, 4);
  }

  return {
    STORAGE_KEY,
    BACKUP_V1_KEY,
    DEMO_STORAGE_KEY,
    GAP_THRESHOLD_MS,
    LONG_RUN_CAP_SECS,
    isDemoMode,
    getActiveStorageKey,
    studyDateKey,
    studyDayStartMs,
    addDaysStr,
    formatLocalYYYYMMDD,
    formatHMS,
    formatMS,
    formatDurationLabel,
    formatDecimalHours,
    formatTimeOfDay,
    formatHourLabel,
    formatPrettyDate,
    compactSerialize,
    expandDeserialize,
    mergeSessionLists,
    load,
    save,
    switchUser,
    exportCloudSnapshot,
    readLegacyLocalFocus,
    getLedger: () => ledger,
    getVersion: () => sessionsVersion,
    getNowMs,
    getStatus: () => ({
      storageUnavailable,
      quotaWarning,
      recoveredNotice,
      storageProtected,
      hasFsHandle: Boolean(fsFileHandle)
    }),
    clearRecoveredNotice: () => { recoveredNotice = null; },
    setFsFileHandle: (h) => { fsFileHandle = h; if (h) autoWriteFsBackup(); },
    setStoreRef: (s) => { storeRef = s; },
    startFocus,
    stopFocus,
    addManualSession,
    editSession,
    moveToTrash,
    restoreFromTrash,
    getTrashedSessions,
    buildBackupJsonString,
    buildCsvString,
    previewImport,
    commitImport,
    seedDemoSessions,
    getAllSlices,
    getTodaySummary,
    getRunningElapsedSecs,
    getTodaySecs,
    getPeriodDates,
    computeStreaks,
    computePeriodStats,
    computeConsistency,
    computeProductiveHours,
    computeYearReport,
    getAvailableYears,
    getMultiYearSummary,
    computeRoadToGate,
    generateInsights
  };
}));
