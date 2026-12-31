/**
 * cloud_sync.js - Multi-user Supabase Auth Gate + Hardened Column-Split Autosync
 * - Dedicated login screen when signed out; zero-button autosync when signed in.
 * - Debounced (1.2s) column-split saves with in-flight coalescing.
 * - Reliable tab-close flush via fetch(..., { keepalive: true }) + persisted pending queue.
 * - Exponential backoff retry on offline/errors + silent pull when resuming an idle tab.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(root);
  } else {
    root.AppCloudSync = factory(root);
  }
}(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  const SEEDED_LEGACY_EMAIL = 'anandini18git@gmail.com';
  const LEGACY_GOAL_KEY = 'gate_goal_v1';
  const PENDING_KEY_PREFIX = 'gate_cloud_pending::';
  const RETRY_DELAYS_MS = [5000, 15000, 30000, 60000];

  let client = null;
  let activeConfig = { url: '', anonKey: '' };
  let configReady = false;
  let currentUser = null;
  let latestAccessToken = '';
  let syncStatus = 'local'; // 'unconfigured' | 'signed_out' | 'syncing' | 'synced' | 'retrying' | 'offline' | 'error'
  let lastErrorMsg = '';
  let cloudLoadFailed = false;
  let authBanner = null;
  let googleEnabledCache = null;

  let saveTimer = null;
  let retryTimer = null;
  let retryAttempt = 0;
  let isSaving = false;
  let saveQueued = false;
  let isApplyingRemote = false;
  let lastSyncedCloudAt = '';
  let lastResumeCheckAt = 0;
  const dirtySections = new Set();

  let storeRef = null;
  let hooks = {};
  let initPromise = null;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function refreshSidebar() {
    if (typeof hooks.renderSidebar === 'function') hooks.renderSidebar();
  }

  function refreshUI() {
    if (typeof hooks.renderAll === 'function') hooks.renderAll();
  }

  function toast(msg, ms) {
    if (typeof hooks.showToast === 'function') hooks.showToast(msg, ms || 60000);
  }

  function getPendingKey(uid) {
    return uid ? `${PENDING_KEY_PREFIX}${uid}` : '';
  }

  function loadPendingFromStorage(uid) {
    dirtySections.clear();
    if (!uid || typeof localStorage === 'undefined') return;
    try {
      const raw = localStorage.getItem(getPendingKey(uid));
      if (!raw) return;
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        arr.forEach(s => { if (s) dirtySections.add(String(s)); });
      }
    } catch (_) {}
  }

  function persistPendingToStorage(uid) {
    if (!uid || typeof localStorage === 'undefined') return;
    try {
      const k = getPendingKey(uid);
      if (dirtySections.size === 0) localStorage.removeItem(k);
      else localStorage.setItem(k, JSON.stringify(Array.from(dirtySections)));
    } catch (_) {}
  }

  function markDirty(section) {
    const uid = currentUser && currentUser.id;
    if (!uid) return;
    if (!section || section === 'all') {
      dirtySections.add('progress');
      dirtySections.add('focus');
      dirtySections.add('goal');
      dirtySections.add('dailyGoals');
    } else {
      dirtySections.add(String(section));
    }
    persistPendingToStorage(uid);
  }

  function clearDirty(sentSections) {
    const uid = currentUser && currentUser.id;
    sentSections.forEach(s => dirtySections.delete(s));
    if (uid) persistPendingToStorage(uid);
  }

  function getGateEl() {
    return (typeof document !== 'undefined') ? document.getElementById('auth-gate-screen') : null;
  }

  function setBodyAuthState(mode) {
    if (typeof document === 'undefined' || !document.body) return;
    document.body.classList.remove('auth-checking', 'auth-locked');
    const gateEl = getGateEl();
    if (mode === 'checking') {
      document.body.classList.add('auth-checking');
      if (gateEl) {
        gateEl.hidden = false;
        gateEl.innerHTML = `
          <div class="auth-gate-card">
            <div class="auth-gate-brand">
              <div class="auth-gate-logo" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="13" stroke="currentColor" stroke-width="2.75"></circle><path d="M16 8.5V16H23" stroke="currentColor" stroke-width="2.75" stroke-linecap="round"></path></svg>
              </div>
              <div>
                <h1 class="auth-gate-title">GATE CSE Tracker</h1>
                <p class="auth-gate-sub">Restoring your session...</p>
              </div>
            </div>
            <div class="auth-gate-loading">Checking authentication...</div>
          </div>
        `;
      }
      return;
    }

    if (mode === 'locked') {
      document.body.classList.add('auth-locked');
      renderAuthGateScreen();
      return;
    }

    if (gateEl) {
      gateEl.hidden = true;
      gateEl.innerHTML = '';
    }
  }

  function renderAuthGateScreen() {
    const gateEl = getGateEl();
    if (!gateEl) return;
    gateEl.hidden = false;

    const alertHtml = authBanner
      ? `<div class="auth-gate-alert ${authBanner.type === 'info' ? 'is-info' : ''}" role="alert">${esc(authBanner.message)}</div>`
      : '';

    gateEl.innerHTML = `
      <div class="auth-gate-card">
        <div class="auth-gate-brand">
          <div class="auth-gate-logo" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="13" stroke="currentColor" stroke-width="2.75"></circle><path d="M16 8.5V16H23" stroke="currentColor" stroke-width="2.75" stroke-linecap="round"></path></svg>
          </div>
          <div>
            <h1 class="auth-gate-title">GATE CSE Tracker</h1>
            <p class="auth-gate-sub">Sign in to open your personal syllabus progress, daily goals, and study timer.</p>
          </div>
        </div>

        ${alertHtml}

        <button type="button" class="auth-gate-google-btn" id="auth-gate-google-btn" data-action="auth-google">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="currentColor" d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.5c-.2 1.2-.9 2.3-2 3v2.5h3.2c1.9-1.7 3.1-4.3 3.1-7.3z"/>
            <path fill="currentColor" fill-opacity="0.78" d="M12 22c2.7 0 5-.9 6.7-2.5l-3.2-2.5c-.9.6-2.1 1-3.5 1-2.7 0-4.9-1.8-5.7-4.2H3v2.6C4.7 19.8 8.1 22 12 22z"/>
            <path fill="currentColor" fill-opacity="0.6" d="M6.3 13.8c-.2-.6-.3-1.2-.3-1.8s.1-1.2.3-1.8V7.6H3C2.4 8.9 2 10.4 2 12s.4 3.1 1 4.4l3.3-2.6z"/>
            <path fill="currentColor" fill-opacity="0.88" d="M12 6c1.5 0 2.8.5 3.9 1.5l2.9-2.9C17 3 14.7 2 12 2 8.1 2 4.7 4.2 3 7.6l3.3 2.6C7.1 7.8 9.3 6 12 6z"/>
          </svg>
          <span>Continue with Google</span>
        </button>

        <div class="auth-gate-divider">or sign in with email link</div>

        <form id="auth-gate-magic-form" class="auth-gate-magic-form">
          <input type="email" id="auth-gate-magic-email" class="input" placeholder="you@gmail.com" required autocomplete="email">
          <button type="submit" class="btn btn-primary">Send link</button>
        </form>
      </div>
    `;

    const googleBtn = document.getElementById('auth-gate-google-btn');
    if (googleBtn) {
      googleBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        signInWithGoogle();
      });
    }

    const magicForm = document.getElementById('auth-gate-magic-form');
    if (magicForm) {
      magicForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const inp = document.getElementById('auth-gate-magic-email');
        if (inp) await sendMagicLink(inp.value);
      });
    }
  }

  function extractUrlAuthError() {
    try {
      const searchParams = new URLSearchParams(root.location.search || '');
      const hashStr = (root.location.hash || '').replace(/^#/, '');
      const hashParams = new URLSearchParams(hashStr);
      const errDesc = searchParams.get('error_description') || hashParams.get('error_description') || searchParams.get('error') || hashParams.get('error');
      if (errDesc) authBanner = { type: 'error', message: errDesc };
    } catch (_) {}
  }

  async function resolvePublicConfig() {
    const localCfg = (root.SUPABASE_CONFIG && typeof root.SUPABASE_CONFIG === 'object')
      ? { url: (root.SUPABASE_CONFIG.url || '').trim(), anonKey: (root.SUPABASE_CONFIG.anonKey || '').trim() }
      : { url: '', anonKey: '' };

    if (localCfg.url && localCfg.anonKey) return localCfg;

    if (typeof fetch === 'function' && root.location && /^https?:$/i.test(root.location.protocol)) {
      try {
        const res = await fetch('/api/public-config', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          return {
            url: (data && data.url ? String(data.url).trim() : '') || localCfg.url,
            anonKey: (data && data.anonKey ? String(data.anonKey).trim() : '') || localCfg.anonKey
          };
        }
      } catch (_) {}
    }

    return localCfg;
  }

  async function checkGoogleProviderEnabled() {
    if (googleEnabledCache === true) return true;
    if (!activeConfig.url || !activeConfig.anonKey || typeof fetch !== 'function') return null;
    try {
      const res = await fetch(`${activeConfig.url}/auth/v1/settings`, {
        headers: { apikey: activeConfig.anonKey }
      });
      if (!res.ok) return null;
      const settings = await res.json();
      if (settings && settings.external && typeof settings.external.google === 'boolean') {
        googleEnabledCache = settings.external.google;
        return googleEnabledCache;
      }
    } catch (_) {}
    return null;
  }

  function readLegacyGoal() {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(LEGACY_GOAL_KEY);
        return raw ? JSON.parse(raw) : null;
      }
    } catch (_) {}
    return null;
  }

  function readScopedGoal(uid) {
    try {
      if (typeof localStorage !== 'undefined') {
        const key = uid ? `${LEGACY_GOAL_KEY}::${uid}` : LEGACY_GOAL_KEY;
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
      }
    } catch (_) {}
    return null;
  }

  function writeScopedGoal(uid, goalObj) {
    if (!goalObj || typeof goalObj !== 'object') return;
    try {
      if (typeof localStorage !== 'undefined') {
        const key = uid ? `${LEGACY_GOAL_KEY}::${uid}` : LEGACY_GOAL_KEY;
        localStorage.setItem(key, JSON.stringify(goalObj));
      }
    } catch (_) {}
  }

  function countDoneLectures(progressObj) {
    if (!progressObj || !progressObj.completed_ids) return 0;
    return Object.values(progressObj.completed_ids).filter(Boolean).length;
  }

  function mergeProgressObjects(cloudProg, localProg) {
    const a = (cloudProg && typeof cloudProg === 'object') ? cloudProg : {};
    const b = (localProg && typeof localProg === 'object') ? localProg : {};
    const aCount = countDoneLectures(a);
    const bCount = countDoneLectures(b);
    const aTime = Date.parse(a.last_updated || '') || 0;
    const bTime = Date.parse(b.last_updated || '') || 0;

    if (aCount === 0 && bCount > 0) return b;
    if (bCount === 0 && aCount > 0) return a;

    const primary = bTime > aTime ? b : a;
    const secondary = bTime > aTime ? a : b;

    const mergedIds = { ...(secondary.completed_ids || {}), ...(primary.completed_ids || {}) };
    const mergedDates = { ...(secondary.lecture_dates || {}), ...(primary.lecture_dates || {}) };
    const mergedTimestamps = { ...(secondary.lecture_timestamps || {}), ...(primary.lecture_timestamps || {}) };
    const mergedActivity = { ...(secondary.activity_log || {}), ...(primary.activity_log || {}) };
    const mergedWins = { ...(secondary.wins || {}), ...(primary.wins || {}) };
    const mergedChapters = { ...(secondary.chapter_progress || {}) };
    for (const [k, v] of Object.entries(primary.chapter_progress || {})) {
      mergedChapters[k] = { ...(mergedChapters[k] || {}), ...(v || {}) };
    }

    const mocksMap = new Map();
    [...(secondary.mocks || []), ...(primary.mocks || [])].forEach(m => {
      if (m && m.id) mocksMap.set(m.id, m);
    });

    const secApt = (secondary.aptitude_practice && typeof secondary.aptitude_practice === 'object') ? secondary.aptitude_practice : {};
    const priApt = (primary.aptitude_practice && typeof primary.aptitude_practice === 'object') ? primary.aptitude_practice : {};
    const mergedAptLogs = {};
    for (const src of [secApt.logs || {}, priApt.logs || {}]) {
      for (const [dKey, entry] of Object.entries(src)) {
        if (!entry || typeof entry !== 'object') continue;
        const prev = mergedAptLogs[dKey];
        if (!prev || (entry.updatedAt && (!prev.updatedAt || entry.updatedAt >= prev.updatedAt))) {
          mergedAptLogs[dKey] = { ...entry };
        }
      }
    }
    const mergedAptitude = {
      dailyTarget: priApt.dailyTarget || secApt.dailyTarget || 15,
      logs: mergedAptLogs
    };

    return {
      ...secondary,
      ...primary,
      completed_ids: mergedIds,
      lecture_dates: mergedDates,
      lecture_timestamps: mergedTimestamps,
      activity_log: mergedActivity,
      chapter_progress: mergedChapters,
      wins: mergedWins,
      celebrated_wins: Array.from(new Set([...(secondary.celebrated_wins || []), ...(primary.celebrated_wins || [])])),
      mocks: Array.from(mocksMap.values()),
      aptitude_practice: mergedAptitude,
      last_updated: new Date(Math.max(aTime, bTime, Date.now())).toISOString()
    };
  }

  function buildFocusPayload() {
    if (!root.AppFocusEngine || typeof root.AppFocusEngine.exportCloudSnapshot !== 'function') {
      return {};
    }
    return root.AppFocusEngine.exportCloudSnapshot() || {};
  }

  const DAILY_KEYS = {
    store: 'gt_daily_v1',
    settings: 'gt_daily_settings',
    notes: 'gt_daily_notes_v1',
    badges: 'gt_daily_badges',
    shiftLocks: 'dg_shift_locks_v1'
  };

  function readJsonLS(key) {
    try {
      if (typeof localStorage === 'undefined') return null;
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function writeJsonLS(key, val) {
    try {
      if (typeof localStorage === 'undefined' || val === null || val === undefined) return;
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  }

  function readDailyGoalsPayload() {
    const store = readJsonLS(DAILY_KEYS.store);
    const settings = readJsonLS(DAILY_KEYS.settings);
    const notes = readJsonLS(DAILY_KEYS.notes);
    const badges = readJsonLS(DAILY_KEYS.badges);
    const shiftLocks = readJsonLS(DAILY_KEYS.shiftLocks);
    if (!store && !settings && !notes && !badges && !shiftLocks) return null;
    return { store, settings, notes, badges, shiftLocks };
  }

  function hasDailyData(st) {
    if (!st || typeof st !== 'object') return false;
    return (Array.isArray(st.plans) && st.plans.length > 0)
      || (Array.isArray(st.items) && st.items.length > 0)
      || (Array.isArray(st.tasks) && st.tasks.length > 0);
  }

  function applyDailyGoalsFromCloud(cloudDG) {
    if (!cloudDG || typeof cloudDG !== 'object') {
      if (readDailyGoalsPayload()) markDirty('dailyGoals');
      return;
    }

    const localStore = readJsonLS(DAILY_KEYS.store);
    const cloudStore = cloudDG.store;
    if (cloudStore && typeof cloudStore === 'object') {
      if (!hasDailyData(localStore)) {
        writeJsonLS(DAILY_KEYS.store, cloudStore);
      } else if (hasDailyData(cloudStore)) {
        const cTs = String(cloudStore.updatedAt || '');
        const lTs = String(localStore.updatedAt || '');
        if (cTs >= lTs) {
          writeJsonLS(DAILY_KEYS.store, cloudStore);
        } else {
          markDirty('dailyGoals');
        }
      } else {
        markDirty('dailyGoals');
      }
    } else if (hasDailyData(localStore)) {
      markDirty('dailyGoals');
    }

    if (cloudDG.settings && typeof cloudDG.settings === 'object') {
      const localSet = readJsonLS(DAILY_KEYS.settings) || {};
      writeJsonLS(DAILY_KEYS.settings, { ...localSet, ...cloudDG.settings });
    }
    if (cloudDG.notes && typeof cloudDG.notes === 'object') {
      const localNotes = readJsonLS(DAILY_KEYS.notes) || {};
      writeJsonLS(DAILY_KEYS.notes, { ...localNotes, ...cloudDG.notes });
    }
    if (cloudDG.badges && typeof cloudDG.badges === 'object') {
      const localBadges = readJsonLS(DAILY_KEYS.badges) || {};
      writeJsonLS(DAILY_KEYS.badges, { ...localBadges, ...cloudDG.badges });
    }
    if (cloudDG.shiftLocks && typeof cloudDG.shiftLocks === 'object') {
      const localLocks = readJsonLS(DAILY_KEYS.shiftLocks) || {};
      writeJsonLS(DAILY_KEYS.shiftLocks, { ...localLocks, ...cloudDG.shiftLocks });
    }

    try {
      if (typeof document !== 'undefined' && typeof CustomEvent === 'function') {
        document.dispatchEvent(new CustomEvent('dailygoals:changed', { detail: { action: 'cloudSync' } }));
      }
    } catch (_) {}
  }

  function buildPrefsPayload(uid) {
    const goal = readScopedGoal(uid);
    const motivations = (typeof window !== 'undefined' && window.Motivation && typeof window.Motivation.exportSyncState === 'function')
      ? window.Motivation.exportSyncState()
      : null;
    const growth = (typeof window !== 'undefined' && window.GrowthStore && typeof window.GrowthStore.exportData === 'function')
      ? window.GrowthStore.exportData()
      : null;
    const letters = (typeof window !== 'undefined' && window.LettersEngine && typeof window.LettersEngine.exportData === 'function')
      ? window.LettersEngine.exportData()
      : null;
    return {
      goal: goal || null,
      dailyGoals: readDailyGoalsPayload(),
      motivations: motivations || null,
      growth: growth || null,
      letters: letters || null
    };
  }

  function buildColumnPayload(sectionsSet) {
    const uid = currentUser.id;
    const email = (currentUser.email || '').trim().toLowerCase();
    const displayName = (typeof storeRef.getUserName === 'function') ? storeRef.getUserName() : '';
    const sent = new Set(sectionsSet && sectionsSet.size ? sectionsSet : ['progress', 'focus', 'goal', 'dailyGoals', 'growth', 'letters']);

    const payload = {
      user_id: uid,
      email,
      display_name: displayName
    };
    if (sent.has('progress') || sent.has('all')) payload.progress_json = storeRef.exportState();
    if (sent.has('focus') || sent.has('all')) payload.focus_json = buildFocusPayload();
    if (sent.has('goal') || sent.has('dailyGoals') || sent.has('growth') || sent.has('letters') || sent.has('all')) payload.prefs_json = buildPrefsPayload(uid);
    return { payload, sent: Array.from(sent) };
  }

  function scheduleRetry() {
    clearTimeout(retryTimer);
    if (!client || !currentUser || dirtySections.size === 0 || cloudLoadFailed) return;
    const delay = RETRY_DELAYS_MS[Math.min(retryAttempt, RETRY_DELAYS_MS.length - 1)];
    retryAttempt++;
    retryTimer = setTimeout(() => {
      pushToCloudInternal().catch(() => {});
    }, delay);
  }

  async function applyUserSession(user, opts = {}) {
    if (!user || !user.id || !storeRef) return;
    const silent = Boolean(opts.silent);
    const uid = user.id;
    const email = (user.email || '').trim().toLowerCase();
    const displayName = (user.user_metadata && (user.user_metadata.full_name || user.user_metadata.name))
      || (email === SEEDED_LEGACY_EMAIL ? 'Nandini :)' : (email ? email.split('@')[0] : 'Aspirant'));

    currentUser = user;
    authBanner = null;
    loadPendingFromStorage(uid);
    if (!silent) {
      syncStatus = 'syncing';
      refreshSidebar();
    }

    isApplyingRemote = true;
    try {
      const { data: row, error } = await client
        .from('user_tracker_state')
        .select('progress_json, focus_json, prefs_json, display_name, updated_at')
        .eq('user_id', uid)
        .maybeSingle();

      if (error) throw error;

      if (row && row.updated_at) {
        lastSyncedCloudAt = row.updated_at;
      }

      let cloudProgress = (row && row.progress_json && typeof row.progress_json === 'object') ? row.progress_json : null;
      let cloudFocus = (row && row.focus_json && typeof row.focus_json === 'object') ? row.focus_json : null;
      let cloudPrefs = (row && row.prefs_json && typeof row.prefs_json === 'object') ? row.prefs_json : null;

      if (!row) {
        markDirty('all');
      }

      if (email === SEEDED_LEGACY_EMAIL) {
        const legacyProg = (typeof storeRef.readLegacyLocalProgress === 'function') ? storeRef.readLegacyLocalProgress() : null;
        if (legacyProg && (countDoneLectures(legacyProg) > 0 || Object.keys(legacyProg.activity_log || {}).length > 0)) {
          const mergedProg = mergeProgressObjects(cloudProgress, legacyProg);
          if (JSON.stringify(mergedProg) !== JSON.stringify(cloudProgress || {})) {
            cloudProgress = mergedProg;
            markDirty('progress');
          }
        }

        if (root.AppFocusEngine && typeof root.AppFocusEngine.readLegacyLocalFocus === 'function') {
          const legacyFocus = await root.AppFocusEngine.readLegacyLocalFocus();
          if (legacyFocus && Array.isArray(legacyFocus.sessions) && legacyFocus.sessions.length > 0) {
            const cloudSess = (cloudFocus && Array.isArray(cloudFocus.sessions)) ? cloudFocus.sessions : [];
            const mergedSess = root.AppFocusEngine.mergeSessionLists(cloudSess, legacyFocus.sessions);
            if (mergedSess.length > cloudSess.length) {
              cloudFocus = { ...(legacyFocus || {}), ...(cloudFocus || {}), sessions: mergedSess };
              markDirty('focus');
            }
          }
        }

        if (!cloudPrefs || !cloudPrefs.goal) {
          const legacyGoal = readLegacyGoal();
          if (legacyGoal) {
            cloudPrefs = { ...(cloudPrefs || {}), goal: legacyGoal };
            markDirty('goal');
          }
        }
      }

      const resolvedName = (row && row.display_name) || displayName;

      if (!dirtySections.has('goal') && cloudPrefs && cloudPrefs.goal) {
        writeScopedGoal(uid, cloudPrefs.goal);
      }

      if (!dirtySections.has('dailyGoals')) {
        applyDailyGoalsFromCloud(cloudPrefs && cloudPrefs.dailyGoals ? cloudPrefs.dailyGoals : null);
      }

      if (cloudPrefs && cloudPrefs.motivations && typeof window !== 'undefined' && window.Motivation && typeof window.Motivation.importSyncState === 'function') {
        window.Motivation.importSyncState(cloudPrefs.motivations);
      }

      if (typeof storeRef.reloadForUser === 'function') {
        storeRef.reloadForUser(uid, cloudProgress, resolvedName);
      }

      if (typeof window !== 'undefined' && window.GrowthStore) {
        if (typeof window.GrowthStore.reload === 'function') window.GrowthStore.reload();
        if (typeof window.GrowthStore.applyCloudMerge === 'function') {
          const res = window.GrowthStore.applyCloudMerge(cloudPrefs && cloudPrefs.growth ? cloudPrefs.growth : null);
          if (res && res.differsFromCloud) markDirty('growth');
        }
      }

      if (typeof window !== 'undefined' && window.LettersEngine) {
        if (typeof window.LettersEngine.reload === 'function') window.LettersEngine.reload();
        if (typeof window.LettersEngine.applyCloudMerge === 'function') {
          const lRes = window.LettersEngine.applyCloudMerge(cloudPrefs && cloudPrefs.letters ? cloudPrefs.letters : null);
          if (lRes && lRes.differsFromCloud) markDirty('letters');
        }
      }

      if (root.AppFocusEngine && typeof root.AppFocusEngine.switchUser === 'function') {
        root.AppFocusEngine.switchUser(uid, cloudFocus, () => refreshUI());
      }
      if (root.AppFocus && typeof root.AppFocus.reloadUserPrefs === 'function') {
        root.AppFocus.reloadUserPrefs();
      }

      cloudLoadFailed = false;
      isApplyingRemote = false;

      if (dirtySections.size > 0) {
        await pushToCloudInternal();
      } else {
        syncStatus = 'synced';
      }

      if (!silent) setBodyAuthState('unlocked');
      refreshUI();
      if (!silent && typeof window !== 'undefined' && window.LettersUI && typeof window.LettersUI.maybeShowDailyPopup === 'function') {
        try { window.LettersUI.maybeShowDailyPopup(); } catch (_) {}
      }
    } catch (err) {
      console.error('Cloud sync load failed:', err);
      cloudLoadFailed = true;
      syncStatus = (typeof navigator !== 'undefined' && navigator.onLine === false) ? 'offline' : 'error';
      lastErrorMsg = err && err.message ? err.message : 'Sync failed';
      if (!silent) {
        if (typeof storeRef.reloadForUser === 'function') {
          storeRef.reloadForUser(uid, null, displayName);
        }
        if (root.AppFocusEngine && typeof root.AppFocusEngine.switchUser === 'function') {
          root.AppFocusEngine.switchUser(uid, null, () => refreshUI());
        }
        setBodyAuthState('unlocked');
        refreshUI();
      } else {
        refreshSidebar();
      }
    } finally {
      isApplyingRemote = false;
    }
  }

  async function pushToCloudInternal() {
    if (!client || !currentUser || !storeRef || isApplyingRemote || cloudLoadFailed) return false;
    if (dirtySections.size === 0) {
      syncStatus = 'synced';
      refreshSidebar();
      return true;
    }
    if (isSaving) {
      saveQueued = true;
      return true;
    }

    isSaving = true;
    clearTimeout(retryTimer);

    const { payload, sent } = buildColumnPayload(dirtySections);
    syncStatus = 'syncing';
    refreshSidebar();

    let ok = false;
    try {
      const { data, error } = await client
        .from('user_tracker_state')
        .upsert(payload, { onConflict: 'user_id' })
        .select('updated_at')
        .maybeSingle();

      if (error) throw error;

      if (data && data.updated_at) {
        lastSyncedCloudAt = data.updated_at;
      }
      clearDirty(sent);
      retryAttempt = 0;
      lastErrorMsg = '';
      syncStatus = dirtySections.size > 0 ? 'syncing' : 'synced';
      ok = true;
    } catch (err) {
      lastErrorMsg = err && err.message ? err.message : 'Save failed';
      syncStatus = (typeof navigator !== 'undefined' && navigator.onLine === false) ? 'offline' : 'retrying';
      scheduleRetry();
    } finally {
      isSaving = false;
      refreshSidebar();
      if (saveQueued && dirtySections.size > 0) {
        saveQueued = false;
        pushToCloudInternal().catch(() => {});
      }
    }

    return ok;
  }

  function flushWithKeepalive() {
    if (!client || !currentUser || !storeRef || isApplyingRemote || cloudLoadFailed) return;
    if (!saveTimer && dirtySections.size === 0) return;

    clearTimeout(saveTimer);
    saveTimer = null;

    if (dirtySections.size === 0) return;
    if (isSaving) {
      saveQueued = true;
      return;
    }

    const { payload, sent } = buildColumnPayload(dirtySections);
    const body = JSON.stringify(payload);

    // Use synchronous keepalive POST when <= 60KB and cached token is available
    if (latestAccessToken && activeConfig.url && activeConfig.anonKey && body.length <= 60000 && typeof fetch === 'function') {
      try {
        fetch(`${activeConfig.url}/rest/v1/user_tracker_state?on_conflict=user_id`, {
          method: 'POST',
          keepalive: true,
          headers: {
            apikey: activeConfig.anonKey,
            Authorization: `Bearer ${latestAccessToken}`,
            'Content-Type': 'application/json',
            Prefer: 'resolution=merge-duplicates,return=minimal'
          },
          body
        }).then(res => {
          if (res && res.ok) {
            clearDirty(sent);
            syncStatus = dirtySections.size > 0 ? 'syncing' : 'synced';
            refreshSidebar();
          }
        }).catch(() => {});
        return;
      } catch (_) {}
    }

    pushToCloudInternal().catch(() => {});
  }

  async function pullIfRemoteNewer() {
    if (!client || !currentUser || isApplyingRemote || isSaving || dirtySections.size > 0 || cloudLoadFailed) return;
    const now = Date.now();
    if (now - lastResumeCheckAt < 30000) return;
    lastResumeCheckAt = now;

    try {
      const { data, error } = await client
        .from('user_tracker_state')
        .select('updated_at')
        .eq('user_id', currentUser.id)
        .maybeSingle();

      if (!error && data && data.updated_at && (!lastSyncedCloudAt || data.updated_at > lastSyncedCloudAt)) {
        await applyUserSession(currentUser, { silent: true });
      }
    } catch (_) {}
  }

  function scheduleSave(section) {
    if (!client || !currentUser || isApplyingRemote || cloudLoadFailed) return;
    markDirty(section || 'all');
    if (syncStatus === 'synced') {
      syncStatus = 'syncing';
      refreshSidebar();
    }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveTimer = null;
      pushToCloudInternal().catch(err => {
        console.warn('Scheduled cloud save failed:', err);
      });
    }, 1200);
  }

  async function syncNow() {
    if (!client || !currentUser) return false;
    if (cloudLoadFailed) {
      await applyUserSession(currentUser);
      return !cloudLoadFailed;
    }
    clearTimeout(saveTimer);
    saveTimer = null;
    markDirty('all');
    return pushToCloudInternal();
  }

  async function signInWithGoogle() {
    if (!client || !configReady) {
      openAuthModal();
      return;
    }

    const enabled = await checkGoogleProviderEnabled();
    if (enabled === false) {
      authBanner = {
        type: 'error',
        message: 'Google sign-in is not enabled yet in Supabase (Authentication → Providers → Google). Turn it on with your Google OAuth Client ID & Secret, or sign in with the email link below right now.'
      };
      if (document.body.classList.contains('auth-locked')) {
        renderAuthGateScreen();
      } else {
        toast('Enable Google provider in Supabase Auth → Providers first (or use Email sign-in).', 5000);
      }
      return;
    }

    const redirectTo = `${root.location.origin}${root.location.pathname}`;
    const { error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo }
    });
    if (error) {
      authBanner = { type: 'error', message: error.message || 'Google sign-in failed.' };
      if (document.body.classList.contains('auth-locked')) renderAuthGateScreen();
      toast(`Google sign-in error: ${error.message}`);
    }
  }

  async function sendMagicLink(email) {
    const clean = (email || '').trim();
    if (!clean || !clean.includes('@')) {
      toast('Enter a valid email address.');
      return false;
    }
    if (!client || !configReady) {
      toast('Add SUPABASE_ANON_KEY first to enable login.');
      return false;
    }
    const emailRedirectTo = `${root.location.origin}${root.location.pathname}`;
    const { error } = await client.auth.signInWithOtp({
      email: clean,
      options: { emailRedirectTo }
    });
    if (error) {
      authBanner = { type: 'error', message: error.message || 'Failed to send sign-in link.' };
      if (document.body.classList.contains('auth-locked')) renderAuthGateScreen();
      toast(`Login email error: ${error.message}`);
      return false;
    }
    authBanner = { type: 'info', message: `Sign-in link sent to ${clean}. Open it from your inbox to continue.` };
    if (document.body.classList.contains('auth-locked')) renderAuthGateScreen();
    toast(`Sign-in link sent to ${clean}. Check your inbox.`);
    return true;
  }

  async function signOut() {
    clearTimeout(saveTimer);
    clearTimeout(retryTimer);
    saveTimer = null;
    retryTimer = null;
    if (client && currentUser) {
      if (dirtySections.size > 0 && !cloudLoadFailed) {
        await pushToCloudInternal().catch(() => {});
      }
      await client.auth.signOut().catch(() => {});
    }
    currentUser = null;
    latestAccessToken = '';
    lastSyncedCloudAt = '';
    dirtySections.clear();
    cloudLoadFailed = false;
    authBanner = null;
    syncStatus = configReady ? 'signed_out' : 'unconfigured';
    lastErrorMsg = '';

    isApplyingRemote = true;
    try {
      if (storeRef && typeof storeRef.reloadForUser === 'function') {
        storeRef.reloadForUser(null, null, '');
      }
      if (root.AppFocusEngine && typeof root.AppFocusEngine.switchUser === 'function') {
        root.AppFocusEngine.switchUser(null, null, () => refreshUI());
      }
      if (root.AppFocus && typeof root.AppFocus.reloadUserPrefs === 'function') {
        root.AppFocus.reloadUserPrefs();
      }
    } finally {
      isApplyingRemote = false;
    }

    if (configReady) {
      setBodyAuthState('locked');
    } else {
      refreshUI();
    }
    toast('Signed out.');
  }

  function renderAccountCardHtml() {
    if (!configReady) {
      return `
        <div class="sidebar-auth-card">
          <button class="btn btn-sm btn-sidebar-stacked" data-action="auth-open-modal" title="Connect Supabase Auth for multi-user cloud sync">
            <svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
            <span class="btn-text-hide-collapse">Cloud Sync · Setup</span>
          </button>
        </div>
      `;
    }

    if (!currentUser) {
      return `
        <div class="sidebar-auth-card">
          <button class="btn btn-sm btn-sidebar-stacked sidebar-auth-google" data-action="auth-google" title="Sign in with Google to sync progress">
            <svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"></circle><path d="M12 8v8M8 12h8"></path></svg>
            <span class="btn-text-hide-collapse">Sign in (Google)</span>
          </button>
          <button class="btn btn-sm btn-sidebar-stacked" data-action="auth-open-modal" title="More sign-in options">
            <svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><path d="M4 4h16v16H4z"></path><polyline points="4 6 12 13 20 6"></polyline></svg>
            <span class="btn-text-hide-collapse">Email Sign-in</span>
          </button>
        </div>
      `;
    }

    const email = currentUser.email || 'Signed in';
    const shortEmail = email.length > 22 ? `${email.slice(0, 19)}...` : email;
    const statusText = syncStatus === 'syncing'
      ? 'Autosaving...'
      : syncStatus === 'retrying'
        ? 'Retrying autosync...'
        : syncStatus === 'offline'
          ? 'Offline (saved locally)'
          : syncStatus === 'error'
            ? 'Sync error'
            : 'Autosynced';

    return `
      <div class="sidebar-auth-card is-signed-in">
        <div class="sidebar-auth-user btn-text-hide-collapse" title="${esc(email)} · ${esc(statusText)}${lastErrorMsg ? ' (' + esc(lastErrorMsg) + ')' : ''}">
          <span class="sidebar-auth-dot is-${esc(syncStatus)}"></span>
          <div class="sidebar-auth-meta">
            <span class="sidebar-auth-email">${esc(shortEmail)}</span>
            <span class="sidebar-auth-state">${esc(statusText)}</span>
          </div>
        </div>
        <div class="sidebar-auth-actions">
          <button class="btn btn-sm btn-sidebar-stacked" data-action="auth-signout" title="Sign out of ${esc(email)}">
            <svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
            <span class="btn-text-hide-collapse">Sign out</span>
          </button>
        </div>
      </div>
    `;
  }

  function openAuthModal() {
    if (typeof hooks.renderModal !== 'function') return;
    const bodyHtml = configReady
      ? `
        <div class="modal-backdrop">
          <div class="modal-card" style="max-width: 420px;">
            <div class="modal-header">
              <span class="modal-title">Account & Autosync</span>
              <button class="modal-close-btn" data-action="close-modal" aria-label="Close dialog">&times;</button>
            </div>
            <div class="modal-body" style="display:flex;flex-direction:column;gap:14px;">
              <p class="text-sm text-muted">Sign in to keep your GATE CSE lectures, revisions, mocks, and focus sessions automatically synced across devices.</p>
              <button class="btn btn-primary" data-action="auth-google" style="width:100%;justify-content:center;">Continue with Google</button>
              <div style="display:flex;align-items:center;gap:8px;opacity:0.6;font-size:12px;"><hr style="flex:1;border:none;border-top:1px solid var(--border);"><span>or email magic link</span><hr style="flex:1;border:none;border-top:1px solid var(--border);"></div>
              <form id="auth-magic-form" style="display:flex;gap:8px;">
                <input type="email" id="auth-magic-email" class="input" placeholder="you@gmail.com" required style="flex:1;" value="${esc((currentUser && currentUser.email) || '')}">
                <button type="submit" class="btn">Send link</button>
              </form>
            </div>
          </div>
        </div>
      `
      : `
        <div class="modal-backdrop">
          <div class="modal-card" style="max-width: 460px;">
            <div class="modal-header">
              <span class="modal-title">Finish Supabase Auth Setup</span>
              <button class="modal-close-btn" data-action="close-modal" aria-label="Close dialog">&times;</button>
            </div>
            <div class="modal-body" style="display:flex;flex-direction:column;gap:10px;font-size:13px;line-height:1.5;">
              <p>Your database tables and <strong>anandini18git@gmail.com</strong> account seed are ready in Supabase.</p>
              <p>To enable Google Sign-In &amp; Autosync in the browser:</p>
              <ol style="padding-left:18px;display:flex;flex-direction:column;gap:6px;">
                <li>Copy your <strong>anon public</strong> key from <em>Supabase → Project Settings → API</em> into <code>js/supabase_config.js</code> (or Vercel Env <code>SUPABASE_ANON_KEY</code>).</li>
                <li>Enable <strong>Google</strong> in <em>Supabase → Authentication → Providers</em> with your Google Cloud OAuth Client ID &amp; Secret.</li>
                <li>Add your localhost &amp; Vercel URL under <em>Authentication → URL Configuration</em>.</li>
              </ol>
            </div>
          </div>
        </div>
      `;

    hooks.renderModal(bodyHtml);

    const form = document.getElementById('auth-magic-form');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const inp = document.getElementById('auth-magic-email');
        if (inp) {
          const ok = await sendMagicLink(inp.value);
          if (ok && typeof hooks.closeModal === 'function') hooks.closeModal();
        }
      });
    }
  }

  async function init(opts = {}) {
    if (initPromise) return initPromise;
    storeRef = opts.store || null;
    hooks = opts;

    const isHttp = root.location && /^https?:$/i.test(root.location.protocol);
    if (isHttp) {
      setBodyAuthState('checking');
    }

    extractUrlAuthError();

    initPromise = (async () => {
      const cfg = await resolvePublicConfig();
      activeConfig = cfg;
      const hasSdk = Boolean(root.supabase && typeof root.supabase.createClient === 'function');
      if (!cfg.url || !cfg.anonKey || !hasSdk) {
        configReady = false;
        syncStatus = 'unconfigured';
        setBodyAuthState('unlocked');
        refreshUI();
        return;
      }

      configReady = true;
      client = root.supabase.createClient(cfg.url, cfg.anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      });

      const { data: sessionData } = await client.auth.getSession();
      if (sessionData && sessionData.session && sessionData.session.user) {
        latestAccessToken = sessionData.session.access_token || '';
        await applyUserSession(sessionData.session.user);
      } else {
        syncStatus = 'signed_out';
        setBodyAuthState('locked');
      }

      client.auth.onAuthStateChange(async (event, session) => {
        latestAccessToken = (session && session.access_token) ? session.access_token : '';
        if (event === 'SIGNED_IN' && session && session.user) {
          if (!currentUser || currentUser.id !== session.user.id) {
            await applyUserSession(session.user);
          }
        } else if (event === 'SIGNED_OUT') {
          currentUser = null;
          latestAccessToken = '';
          syncStatus = 'signed_out';
          setBodyAuthState('locked');
        }
      });

      if (typeof root.addEventListener === 'function') {
        root.addEventListener('online', () => {
          retryAttempt = 0;
          clearTimeout(retryTimer);
          if (currentUser && dirtySections.size > 0) {
            pushToCloudInternal().catch(() => {});
          }
        });
        root.addEventListener('pagehide', flushWithKeepalive);
        root.addEventListener('beforeunload', flushWithKeepalive);
      }

      if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'hidden') {
            flushWithKeepalive();
          } else if (document.visibilityState === 'visible' && currentUser) {
            if (dirtySections.size > 0) {
              retryAttempt = 0;
              clearTimeout(retryTimer);
              pushToCloudInternal().catch(() => {});
            } else {
              pullIfRemoteNewer().catch(() => {});
            }
          }
        });
      }
    })();

    return initPromise;
  }

  return {
    init,
    signInWithGoogle,
    sendMagicLink,
    signOut,
    syncNow,
    scheduleSave,
    openAuthModal,
    renderAccountCardHtml,
    getUser: () => currentUser,
    getStatus: () => ({
      configReady,
      syncStatus,
      lastErrorMsg,
      pendingCount: dirtySections.size,
      userId: currentUser ? currentUser.id : null
    }),
    isConfigured: () => configReady
  };
}));
