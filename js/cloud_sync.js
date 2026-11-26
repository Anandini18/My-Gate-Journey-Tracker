/**
 * cloud_sync.js - Multi-user Supabase Auth + JSONB Progress & Focus Sync
 * Isolates per-user localStorage/IndexedDB caches and syncs cleanly with public.user_tracker_state.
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

  let client = null;
  let configReady = false;
  let currentUser = null;
  let syncStatus = 'local'; // 'unconfigured' | 'signed_out' | 'syncing' | 'synced' | 'offline' | 'error'
  let lastErrorMsg = '';
  let saveTimer = null;
  let isApplyingRemote = false;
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
    if (typeof hooks.showToast === 'function') hooks.showToast(msg, ms || 3500);
  }

  async function resolvePublicConfig() {
    const localCfg = (root.SUPABASE_CONFIG && typeof root.SUPABASE_CONFIG === 'object')
      ? { url: (root.SUPABASE_CONFIG.url || '').trim(), anonKey: (root.SUPABASE_CONFIG.anonKey || '').trim() }
      : { url: '', anonKey: '' };

    if (localCfg.url && localCfg.anonKey) return localCfg;

    // In deployed Vercel environments, read public env config from /api/public-config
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

    // Union monotonic progress maps and take newer metadata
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
      last_updated: new Date(Math.max(aTime, bTime, Date.now())).toISOString()
    };
  }

  function buildFocusPayload() {
    if (!root.AppFocusEngine || typeof root.AppFocusEngine.exportCloudSnapshot !== 'function') {
      return {};
    }
    return root.AppFocusEngine.exportCloudSnapshot() || {};
  }

  function buildPrefsPayload(uid) {
    const goal = readScopedGoal(uid);
    return {
      goal: goal || null
    };
  }

  async function applyUserSession(user) {
    if (!user || !user.id || !storeRef) return;
    const uid = user.id;
    const email = (user.email || '').trim().toLowerCase();
    const displayName = (user.user_metadata && (user.user_metadata.full_name || user.user_metadata.name))
      || (email === SEEDED_LEGACY_EMAIL ? 'Nandini :)' : (email ? email.split('@')[0] : 'Aspirant'));

    currentUser = user;
    syncStatus = 'syncing';
    lastErrorMsg = '';
    refreshSidebar();

    isApplyingRemote = true;
    try {
      const { data: row, error } = await client
        .from('user_tracker_state')
        .select('progress_json, focus_json, prefs_json, display_name, updated_at')
        .eq('user_id', uid)
        .maybeSingle();

      if (error) throw error;

      let cloudProgress = (row && row.progress_json && typeof row.progress_json === 'object') ? row.progress_json : null;
      let cloudFocus = (row && row.focus_json && typeof row.focus_json === 'object') ? row.focus_json : null;
      let cloudPrefs = (row && row.prefs_json && typeof row.prefs_json === 'object') ? row.prefs_json : null;
      let needsPush = !row;

      // Preserve any newer un-scoped local progress exclusively for the original owner email
      if (email === SEEDED_LEGACY_EMAIL) {
        const legacyProg = (typeof storeRef.readLegacyLocalProgress === 'function') ? storeRef.readLegacyLocalProgress() : null;
        if (legacyProg && (countDoneLectures(legacyProg) > 0 || Object.keys(legacyProg.activity_log || {}).length > 0)) {
          const mergedProg = mergeProgressObjects(cloudProgress, legacyProg);
          if (JSON.stringify(mergedProg) !== JSON.stringify(cloudProgress || {})) {
            cloudProgress = mergedProg;
            needsPush = true;
          }
        }

        if (root.AppFocusEngine && typeof root.AppFocusEngine.readLegacyLocalFocus === 'function') {
          const legacyFocus = await root.AppFocusEngine.readLegacyLocalFocus();
          if (legacyFocus && Array.isArray(legacyFocus.sessions) && legacyFocus.sessions.length > 0) {
            const cloudSess = (cloudFocus && Array.isArray(cloudFocus.sessions)) ? cloudFocus.sessions : [];
            const mergedSess = root.AppFocusEngine.mergeSessionLists(cloudSess, legacyFocus.sessions);
            if (mergedSess.length > cloudSess.length) {
              cloudFocus = { ...(legacyFocus || {}), ...(cloudFocus || {}), sessions: mergedSess };
              needsPush = true;
            }
          }
        }

        if ((!cloudPrefs || !cloudPrefs.goal)) {
          const legacyGoal = readLegacyGoal();
          if (legacyGoal) {
            cloudPrefs = { ...(cloudPrefs || {}), goal: legacyGoal };
            needsPush = true;
          }
        }
      }

      const resolvedName = (row && row.display_name) || displayName;

      // Apply scoped goal before UI render
      if (cloudPrefs && cloudPrefs.goal) {
        writeScopedGoal(uid, cloudPrefs.goal);
      }

      // Reload progress store isolated to this user ID
      if (typeof storeRef.reloadForUser === 'function') {
        storeRef.reloadForUser(uid, cloudProgress, resolvedName);
      }

      // Reload focus engine isolated to this user ID
      if (root.AppFocusEngine && typeof root.AppFocusEngine.switchUser === 'function') {
        root.AppFocusEngine.switchUser(uid, cloudFocus, () => refreshUI());
      }
      if (root.AppFocus && typeof root.AppFocus.reloadUserPrefs === 'function') {
        root.AppFocus.reloadUserPrefs();
      }

      if (needsPush) {
        await pushToCloudInternal();
      }

      syncStatus = 'synced';
      refreshUI();
    } catch (err) {
      console.error('Cloud sync load failed:', err);
      syncStatus = (typeof navigator !== 'undefined' && navigator.onLine === false) ? 'offline' : 'error';
      lastErrorMsg = err && err.message ? err.message : 'Sync failed';
      // Still switch local namespace so users stay isolated even offline
      if (typeof storeRef.reloadForUser === 'function') {
        storeRef.reloadForUser(uid, null, displayName);
      }
      if (root.AppFocusEngine && typeof root.AppFocusEngine.switchUser === 'function') {
        root.AppFocusEngine.switchUser(uid, null, () => refreshUI());
      }
      refreshUI();
    } finally {
      isApplyingRemote = false;
    }
  }

  async function pushToCloudInternal() {
    if (!client || !currentUser || !storeRef || isApplyingRemote) return false;
    const uid = currentUser.id;
    const email = (currentUser.email || '').trim().toLowerCase();
    const displayName = (typeof storeRef.getUserName === 'function') ? storeRef.getUserName() : '';

    const payload = {
      user_id: uid,
      email,
      display_name: displayName,
      progress_json: storeRef.exportState(),
      focus_json: buildFocusPayload(),
      prefs_json: buildPrefsPayload(uid)
    };

    syncStatus = 'syncing';
    refreshSidebar();

    const { error } = await client
      .from('user_tracker_state')
      .upsert(payload, { onConflict: 'user_id' });

    if (error) {
      syncStatus = (typeof navigator !== 'undefined' && navigator.onLine === false) ? 'offline' : 'error';
      lastErrorMsg = error.message || 'Save failed';
      refreshSidebar();
      return false;
    }

    syncStatus = 'synced';
    lastErrorMsg = '';
    refreshSidebar();
    return true;
  }

  function scheduleSave() {
    if (!client || !currentUser || isApplyingRemote) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      pushToCloudInternal().catch(err => {
        console.warn('Scheduled cloud save failed:', err);
      });
    }, 1200);
  }

  async function syncNow() {
    if (!client || !currentUser) {
      openAuthModal();
      return;
    }
    const ok = await pushToCloudInternal();
    toast(ok ? 'Synced progress to cloud.' : (`Sync failed: ${lastErrorMsg || 'offline'}`));
  }

  async function signInWithGoogle() {
    if (!client || !configReady) {
      openAuthModal();
      return;
    }
    const redirectTo = `${root.location.origin}${root.location.pathname}`;
    const { error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo }
    });
    if (error) {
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
      toast(`Login email error: ${error.message}`);
      return false;
    }
    toast(`Sign-in link sent to ${clean}. Check your inbox.`);
    return true;
  }

  async function signOut() {
    clearTimeout(saveTimer);
    if (client && currentUser) {
      await pushToCloudInternal().catch(() => {});
      await client.auth.signOut().catch(() => {});
    }
    currentUser = null;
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
    refreshUI();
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
      ? 'Syncing...'
      : syncStatus === 'offline'
        ? 'Offline cache'
        : syncStatus === 'error'
          ? 'Sync error'
          : 'Cloud synced';

    return `
      <div class="sidebar-auth-card is-signed-in">
        <div class="sidebar-auth-user btn-text-hide-collapse" title="${esc(email)}">
          <span class="sidebar-auth-dot is-${esc(syncStatus)}"></span>
          <div class="sidebar-auth-meta">
            <span class="sidebar-auth-email">${esc(shortEmail)}</span>
            <span class="sidebar-auth-state">${esc(statusText)}</span>
          </div>
        </div>
        <div class="sidebar-auth-actions">
          <button class="btn btn-sm btn-sidebar-stacked" data-action="auth-sync-now" title="Sync progress now (${esc(statusText)})">
            <svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"></polyline><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path></svg>
            <span class="btn-text-hide-collapse">Sync now</span>
          </button>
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
              <span class="modal-title">Account & Cloud Sync</span>
              <button class="modal-close-btn" data-action="close-modal" aria-label="Close dialog">&times;</button>
            </div>
            <div class="modal-body" style="display:flex;flex-direction:column;gap:14px;">
              <p class="text-sm text-muted">Sign in to keep your GATE CSE lectures, revisions, mocks, and focus sessions private to your account across devices.</p>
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
              <p>To enable Google Sign-In &amp; Cloud Sync in the browser:</p>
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

    initPromise = (async () => {
      const cfg = await resolvePublicConfig();
      const hasSdk = Boolean(root.supabase && typeof root.supabase.createClient === 'function');
      if (!cfg.url || !cfg.anonKey || !hasSdk) {
        configReady = false;
        syncStatus = 'unconfigured';
        refreshSidebar();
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
        await applyUserSession(sessionData.session.user);
      } else {
        syncStatus = 'signed_out';
        refreshSidebar();
      }

      client.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' && session && session.user) {
          if (!currentUser || currentUser.id !== session.user.id) {
            await applyUserSession(session.user);
          }
        } else if (event === 'SIGNED_OUT') {
          currentUser = null;
          syncStatus = 'signed_out';
          refreshSidebar();
        }
      });

      if (typeof root.addEventListener === 'function') {
        root.addEventListener('online', () => {
          if (currentUser) pushToCloudInternal().catch(() => {});
        });
        root.addEventListener('beforeunload', () => {
          if (currentUser && saveTimer) {
            clearTimeout(saveTimer);
            pushToCloudInternal().catch(() => {});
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
    getStatus: () => ({ configReady, syncStatus, lastErrorMsg, userId: currentUser ? currentUser.id : null }),
    isConfigured: () => configReady
  };
}));
