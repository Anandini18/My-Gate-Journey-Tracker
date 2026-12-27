/**
 * focus.js (v2) - Calm study timer + Forest-style insights.
 *  - Timer page: one ring, stopwatch OR countdown (10/20/30/40/50/60/custom), daily nudge for Nandini.
 *  - Insights page: Day / Week / Month / Year with a left rail to jump to any day, week, month or year.
 *  - Countdown sessions are saved through the same engine, so they add to the global total.
 * Engine (focus_engine.js) and chart helpers (focus_charts.js) are reused unchanged.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(root);
  else root.AppFocus = factory(root);
}(typeof self !== 'undefined' ? self : this, function (root) {

  function E() { return root.AppFocusEngine; }
  function C() { return root.AppFocusCharts; }
  function N() { return root.AppFocusNudges; }

  function esc(str) {
    return String(str == null ? '' : str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  const svg = (inner, cls, sw) => `<svg class="icon-svg ${cls || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw || 1.75}" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
  const ICONS = {
    play: svg('<polygon points="6 4 20 12 6 20 6 4"></polygon>', '', 2),
    pause: svg('<rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect>', '', 2),
    stop: svg('<rect x="5" y="5" width="14" height="14" rx="2"></rect>', '', 2),
    reset: svg('<polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>', 'icon-svg-sm'),
    zen: svg('<polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line>', 'icon-svg-sm'),
    gear: svg('<circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l-.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.79 1 1.44 1H21a2 2 0 1 1 0 4h-.09c-.65 0-1.18.4-1.51 1z"></path>', 'icon-svg-sm'),
    plus: svg('<line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line>', 'icon-svg-sm', 2),
    edit: svg('<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>', 'icon-svg-sm'),
    trash: svg('<polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>', 'icon-svg-sm'),
    chevLeft: svg('<polyline points="15 18 9 12 15 6"></polyline>', 'icon-svg-sm', 2),
    chevRight: svg('<polyline points="9 18 15 12 9 6"></polyline>', 'icon-svg-sm', 2),
    chevDown: svg('<polyline points="6 9 12 15 18 9"></polyline>', 'icon-svg-sm', 2),
    up: svg('<line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline>', 'icon-svg-sm', 2),
    down: svg('<line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline>', 'icon-svg-sm', 2),
    spark: svg('<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"></path>', 'icon-svg-sm')
  };

  const PRESETS = [10, 20, 30, 40, 50, 60];
  const PAGE_KEY = 'gate_focus_page_tab';
  const CD_KEY = 'gate_focus_cd_v1';
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const MONTHS_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  // ---- persistence helpers (never throw) --------------------------------
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }

  // Countdown state lives beside the engine ledger. Sessions themselves are saved by the engine.
  function getActiveCdKey() {
    const uid = (typeof root !== 'undefined' && root.GATE_ACTIVE_USER_ID) ? String(root.GATE_ACTIVE_USER_ID) : '';
    return uid ? `${CD_KEY}::${uid}` : CD_KEY;
  }

  function loadCdFromStorage() {
    const base = { mode: 'stopwatch', mins: 25, active: null, pausedRemaining: null, pausedTotal: null };
    try {
      const raw = lsGet(getActiveCdKey());
      if (raw) return Object.assign(base, JSON.parse(raw));
    } catch (e) { }
    return base;
  }

  const cd = loadCdFromStorage();
  function saveCd() { lsSet(getActiveCdKey(), JSON.stringify(cd)); }
  function reloadUserPrefs() {
    const fresh = loadCdFromStorage();
    Object.assign(cd, fresh);
    if (storeRef) backfill2026GreenDays(storeRef);
    syncToday();
    refreshBadge();
    renderIfActive();
  }

  const uiState = {
    page: 'timer',
    view: 'day',
    year: 2026, month: 10, day: 25,
    railYear: 2026, railMonth: 10,
    subjectFilter: null,
    zenOpen: false,
    subjectPopoverOpen: false,
    railSheetOpen: false,
    customOpen: false,
    backupBannerDismissed: false
  };

  let storeRef = null, containerRef = null, initialized = false;
  let origTitle = (typeof document !== 'undefined') ? document.title : 'GATE CSE Tracker';
  let tickerId = null, beatCounter = 0, consBeatCounter = 0, lastBreakBucket = 0, lastLongRunId = null, gapOpen = false;
  let goalCelebratedFor = '', activeTip = null, zenIdle = null, pendingImport = null, lastNudgeKey = '';

  // ---- date helpers -----------------------------------------------------
  function todayKey() { return E().studyDateKey(E().getNowMs()); }
  function anchorStr() {
    const maxDay = new Date(uiState.year, uiState.month + 1, 0).getDate();
    return `${uiState.year}-${String(uiState.month + 1).padStart(2, '0')}-${String(Math.min(uiState.day, maxDay)).padStart(2, '0')}`;
  }
  function setAnchor(dStr) {
    if (!dStr) return;
    const [y, m, d] = dStr.split('-').map(Number);
    uiState.year = y; uiState.month = m - 1; uiState.day = d;
    uiState.railYear = y; uiState.railMonth = m - 1;
  }
  function syncToday() { setAnchor(todayKey()); }
  function dk(y, m, d) { return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`; }

  // ---- subject helpers --------------------------------------------------
  function subjName(id) {
    if (!id || id === '__untagged__') return 'No subject';
    const list = (storeRef && Array.isArray(storeRef.courses)) ? storeRef.courses : [];
    const c = list.find(x => String(x.id) === String(id));
    if (c) return c.cleanName || (root.AppState && root.AppState.getCleanSubjectName ? root.AppState.getCleanSubjectName(c.name) : c.name);
    return `Subject ${id}`;
  }
  function subjAbbr(id) {
    if (!id) return 'No subject';
    if (id === '__untagged__') return 'Untagged';
    const full = subjName(id);
    if (root.AppState && typeof root.AppState.getSubjectAbbreviation === 'function') {
      const ab = root.AppState.getSubjectAbbreviation(id, full);
      if (ab && ab.length <= 16) return ab;
    }
    return full.length > 16 ? full.split(/[\s(,&]+/).slice(0, 2).join(' ') : full;
  }

  // ---- toast / sound / download ----------------------------------------
  function toast(msg, opts) {
    opts = opts || {};
    if (typeof document === 'undefined') return;
    const tc = document.getElementById('toast-container');
    if (!tc) return;
    const t = document.createElement('div');
    t.className = 'toast';
    if (opts.subjectId) t.setAttribute('data-subject', opts.subjectId);
    t.textContent = msg;
    tc.appendChild(t);
    setTimeout(() => { t.classList.add('fade-out'); setTimeout(() => t.remove(), 160); }, opts.duration || 60000);
  }
  function chime(force) {
    if (!force && !E().getLedger().settings.sound) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      [523.25, 659.25, 783.99].forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, ctx.currentTime + i * 0.12);
        g.gain.setValueAtTime(0.09, ctx.currentTime + i * 0.12);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.12 + 0.5);
        o.connect(g); g.connect(ctx.destination);
        o.start(ctx.currentTime + i * 0.12); o.stop(ctx.currentTime + i * 0.12 + 0.52);
      });
    } catch (e) { }
  }
  function download(name, content, mime) {
    const blob = new Blob([content], { type: mime || 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  // =======================================================================
  // Timer math (stopwatch + countdown share the engine's single running slot)
  // =======================================================================
  function goalSecs() { return (E().getLedger().settings.dailyGoalMins || 240) * 60; }

  function display() {
    const engine = E();
    const ledger = engine.getLedger();
    const running = Boolean(ledger.running);
    const now = engine.getNowMs();
    const todaySecs = engine.getTodaySecs();
    const gPct = Math.min(100, (todaySecs / goalSecs()) * 100);

    if (cd.mode === 'countdown') {
      let remaining, total;
      if (cd.active) {
        remaining = Math.max(0, Math.ceil((cd.active.endsAt - now) / 1000));
        total = cd.active.durationSecs;
      } else if (cd.pausedRemaining != null) {
        remaining = cd.pausedRemaining; total = cd.pausedTotal || cd.mins * 60;
      } else {
        remaining = cd.mins * 60; total = remaining;
      }
      return { secs: remaining, pct: total > 0 ? (remaining / total) * 100 : 0, running, todaySecs, gPct, countdown: true, paused: !cd.active && cd.pausedRemaining != null };
    }
    return { secs: running ? engine.getRunningElapsedSecs() : 0, pct: gPct, running, todaySecs, gPct, countdown: false, paused: false };
  }

  function digitsText(secs) { return E().formatMS(secs); }

  function startAction() {
    const engine = E();
    if (cd.mode === 'countdown') {
      const remaining = cd.pausedRemaining != null ? cd.pausedRemaining : cd.mins * 60;
      const total = cd.pausedRemaining != null ? (cd.pausedTotal || remaining) : remaining;
      const now = engine.getNowMs();
      cd.active = { startedAt: now, endsAt: now + remaining * 1000, durationSecs: total };
      cd.pausedRemaining = null; cd.pausedTotal = null;
      saveCd();
    }
    lastBreakBucket = 0; lastLongRunId = null; consBeatCounter = 0;
    engine.startFocus();
  }

  // Stop = save the session through the engine. For countdown, remember what is left.
  function stopAction(opts) {
    opts = opts || {};
    const engine = E();
    let saved = null;
    if (cd.mode === 'countdown' && cd.active && !opts.completed) {
      const rem = Math.max(1, Math.ceil((cd.active.endsAt - engine.getNowMs()) / 1000));
      cd.pausedRemaining = opts.reset ? null : rem;
      cd.pausedTotal = opts.reset ? null : cd.active.durationSecs;
    }
    if (opts.completed || opts.reset) { cd.pausedRemaining = null; cd.pausedTotal = null; }
    const endMs = opts.completed && cd.active ? cd.active.endsAt : undefined;
    saved = engine.stopFocus(endMs ? { overrideEndMs: endMs } : {});
    cd.active = null;
    consBeatCounter = 0;
    saveCd();
    return saved;
  }

  function toggleTimer() {
    const engine = E();
    const ledger = engine.getLedger();
    if (ledger.running) {
      const saved = stopAction({});
      if (saved) toast(`Session saved (${engine.formatDurationLabel(saved.secs)})`, { subjectId: saved.subjectId });
      announce(cd.mode === 'countdown' ? 'Countdown paused' : 'Focus stopped');
    } else {
      startAction();
      announce('Focus started');
    }
    refreshBadge();
    if (!patchTimerDom(true)) renderIfActive();
  }

  function resetCountdown() {
    if (E().getLedger().running) {
      const saved = stopAction({ reset: true });
      if (saved) toast(`Session saved (${E().formatDurationLabel(saved.secs)})`, { subjectId: saved.subjectId });
    } else {
      cd.pausedRemaining = null; cd.pausedTotal = null; cd.active = null; saveCd();
    }
    refreshBadge();
    renderIfActive();
  }

  function finishCountdown() {
    const engine = E();
    const mins = Math.round(cd.active.durationSecs / 60);
    const saved = stopAction({ completed: true });
    chime(true);
    toast(`Nandini, your ${mins} minute timer is done. Great focus.`, { duration: 60000, subjectId: saved && saved.subjectId });
    refreshBadge();
    renderIfActive();
  }

  function announce(text) {
    if (typeof document === 'undefined') return;
    const el = document.getElementById('focus-live-region');
    if (el) el.textContent = text;
  }

  // =======================================================================
  // Nudge
  // =======================================================================
  function currentNudge() {
    const engine = E();
    const now = new Date(engine.getNowMs());
    const streaks = engine.computeStreaks();
    const ledger = engine.getLedger();
    return N().pick({
      dateKey: todayKey(),
      hour: now.getHours(), minute: now.getMinutes(),
      todaySecs: engine.getTodaySecs(), goalSecs: goalSecs(),
      running: Boolean(ledger.running), runSecs: engine.getRunningElapsedSecs(),
      streak: streaks.current, hasHistory: streaks.activeDaysCount > 0
    });
  }

  function nudgeEyebrow(n) {
    if (n.tone === 'run') return 'Deep focus active';
    if (n.tone === 'goal') return 'Daily goal reached';
    if (n.tone === 'nudge') return '';
    return '';
  }

  function nudgeAsideText() {
    const engine = E();
    const todaySecs = engine.getTodaySecs();
    const gSecs = goalSecs();
    const pct = Math.min(999, Math.round((todaySecs / Math.max(1, gSecs)) * 100));
    const goalLbl = engine.formatDurationLabel(gSecs);
    return todaySecs > 0
      ? `${engine.formatDurationLabel(todaySecs)} of ${goalLbl} (${pct}%)`
      : `0m logged · ${goalLbl} goal`;
  }

  function clockBadgeSvg() {
    return `<svg class="fx-clock-svg" viewBox="0 0 44 44" width="44" height="44" aria-hidden="true">
      <circle cx="22" cy="22" r="18" fill="var(--home-tint)" stroke="var(--home-pri)" stroke-width="2.2"/>
      <circle cx="22" cy="8.5" r="1.4" fill="var(--home-pri)"/>
      <line x1="22" y1="22" x2="22" y2="10.5" stroke="var(--home-pri)" stroke-width="2.4" stroke-linecap="round"
            style="transform-origin: 22px 22px; animation: fx-clock-sec 60s steps(60, end) infinite;"/>
      <circle cx="22" cy="22" r="2.6" fill="var(--home-pri)"/>
    </svg>`;
  }

  function detectBurnoutPatterns() {
    if (uiState.burnoutDismissed) return null;
    const engine = E();
    const tKey = todayKey();
    const slices = engine.getAllSlices(false, null);
    if (!slices.length) return null;

    // 1. Late-night drift: 3+ consecutive recent study days ending past 2:00 AM
    // Study day starts at 6:00 AM; 2:00 AM next calendar day is +20h from studyDayStartMs.
    const latestEndByDay = new Map();
    const secsByDay = new Map();
    slices.forEach(sl => {
      secsByDay.set(sl.dateKey, (secsByDay.get(sl.dateKey) || 0) + sl.secs);
      const prev = latestEndByDay.get(sl.dateKey) || 0;
      if (sl.end > prev) latestEndByDay.set(sl.dateKey, sl.end);
    });

    let lateStreak = 0;
    for (let i = 0; i < 7; i++) {
      const d = engine.addDaysStr(tKey, -i);
      const endMs = latestEndByDay.get(d);
      if (!endMs) { if (i === 0) continue; break; }
      const cutoff2am = engine.studyDayStartMs(d) + 20 * 3600 * 1000;
      if (endMs >= cutoff2am) lateStreak++;
      else break;
    }
    if (lateStreak >= 3) {
      return {
        kind: 'late-night',
        title: 'Late-night drift detected',
        text: `${lateStreak} consecutive days ended past 2:00 AM. Consider wrapping up earlier tonight and switching to a lighter revision block.`
      };
    }

    // 2. 40%+ weekly spike followed by a 2+ day zero-hour crash (excluding Sunday rest days)
    let cur7 = 0, prev7 = 0;
    for (let i = 2; i < 9; i++) cur7 += secsByDay.get(engine.addDaysStr(tKey, -i)) || 0;
    for (let i = 9; i < 16; i++) prev7 += secsByDay.get(engine.addDaysStr(tKey, -i)) || 0;
    const isSun = (ds) => { const [y, m, d] = ds.split('-').map(Number); return new Date(y, m - 1, d).getDay() === 0; };
    let zeroNonSun = 0;
    for (let i = 1; i <= 3 && zeroNonSun < 2; i++) {
      const ds = engine.addDaysStr(tKey, -i);
      if (isSun(ds)) continue;
      if ((secsByDay.get(ds) || 0) === 0) zeroNonSun++;
      else break;
    }
    if (prev7 >= 5 * 3600 && cur7 >= 10 * 3600 && cur7 >= prev7 * 1.4 && zeroNonSun >= 2) {
      return {
        kind: 'spike-crash',
        title: 'Pace spike & recovery dip',
        text: 'Last week spiked 40%+ above your prior pace, followed by zero-hour days. Start with one calm 30-minute revision block to rebuild rhythm.'
      };
    }

    // 3. Shrinking average session lengths (last 5 sessions vs prior 10)
    const activeSessions = engine.getLedger().sessions
      .filter(s => s && !s.deletedAt && !s.manual && s.secs >= 180)
      .sort((a, b) => a.start - b.start);
    if (activeSessions.length >= 15) {
      const recent5 = activeSessions.slice(-5);
      const prior10 = activeSessions.slice(-15, -5);
      const avgRecent = recent5.reduce((a, s) => a + s.secs, 0) / 5;
      const avgPrior = prior10.reduce((a, s) => a + s.secs, 0) / 10;
      if (avgPrior >= 25 * 60 && avgRecent < avgPrior * 0.65) {
        return {
          kind: 'shrinking',
          title: 'Shortening focus blocks',
          text: `Recent sessions average ${engine.formatDurationLabel(avgRecent)} (down from ${engine.formatDurationLabel(avgPrior)}). Try a lighter revision pass or an earlier cutoff today.`
        };
      }
    }

    return null;
  }

  function burnoutAdvisoryHtml(b) {
    if (!b) return '';
    return `<div class="fx-burnout-bar" id="fx-burnout-bar" role="note">
      <span class="fx-burnout-dot" aria-hidden="true"></span>
      <span class="fx-burnout-msg"><strong>${esc(b.title)}:</strong> ${esc(b.text)}</span>
      <button type="button" class="fx-burnout-close" data-action="focus-dismiss-burnout" aria-label="Dismiss pacing advisory" title="Dismiss">&times;</button>
    </div>`;
  }

  function nudgeHtml() {
    const n = currentNudge();
    const eye = nudgeEyebrow(n);
    const burnout = detectBurnoutPatterns();
    lastNudgeKey = n.key + n.text;
    return `<div class="fx-nudge is-${n.tone}" id="fx-nudge" role="status">
      <div class="fx-nudge-glow" aria-hidden="true"></div>
      <div class="fx-nudge-accent-bar" aria-hidden="true"></div>
      <div class="fx-nudge-badge" aria-hidden="true">${clockBadgeSvg()}</div>
      <div class="fx-nudge-body">
        <div class="fx-nudge-kicker" id="fx-nudge-kicker-wrap" ${eye ? '' : 'style="display:none"'}>
          <span class="fx-nudge-dot" aria-hidden="true"></span>
          <span id="fx-nudge-kicker">${esc(eye)}</span>
        </div>
        <p class="fx-nudge-quote">
          <span class="fx-qmark" aria-hidden="true">&ldquo;</span><span class="fx-nudge-text" id="fx-nudge-text">${esc(n.text)}</span><span class="fx-qmark" aria-hidden="true">&rdquo;</span>
        </p>
        <div id="fx-burnout-slot">${burnoutAdvisoryHtml(burnout)}</div>
      </div>
      <div class="fx-nudge-aside" id="fx-nudge-aside">${esc(nudgeAsideText())}</div>
    </div>`;
  }

  // =======================================================================
  // TIMER PAGE
  // =======================================================================
  function subjectPopoverHtml(selectedId) {
    const courses = (storeRef && Array.isArray(storeRef.courses)) ? storeRef.courses : [];
    const items = [
      `<button type="button" class="focus-subj-pop-item ${!selectedId ? 'is-selected' : ''}" data-action="focus-pick-subject" data-subject-id="">
         <span class="focus-subj-dot is-neutral"></span><span class="focus-subj-pop-text"><strong>No subject</strong><span>Untagged study block</span></span></button>`,
      ...courses.map(c => `
        <button type="button" class="focus-subj-pop-item ${String(selectedId) === String(c.id) ? 'is-selected' : ''}" data-action="focus-pick-subject" data-subject-id="${c.id}" data-subject="${c.id}">
          <span class="focus-subj-dot"></span><span class="focus-subj-pop-text"><strong>${esc(subjAbbr(c.id))}</strong><span>${esc(subjName(c.id))}</span></span></button>`)
    ].join('');
    return `<div class="focus-subj-popover ${uiState.subjectPopoverOpen ? 'is-open' : ''}" id="focus-subj-popover" role="dialog" aria-label="Choose subject">
      <div class="focus-subj-pop-hdr"><span>Select study subject</span><button type="button" class="modal-close-btn" data-action="focus-close-subject-popover" aria-label="Close">&times;</button></div>
      <div class="focus-subj-pop-grid">${items}</div></div>`;
  }

  function ctaLabel(d) {
    if (d.running) return d.countdown ? 'Pause' : 'Stop and save';
    if (d.countdown) return d.paused ? 'Resume' : `Start ${cd.mins} min`;
    return 'Start focus';
  }
  function ctaIcon(d) { return d.running ? (d.countdown ? ICONS.pause : ICONS.stop) : ICONS.play; }

  function statusText(d, subjId) {
    const sub = subjId ? ` · ${subjName(subjId)}` : '';
    if (d.running) return `Focusing${sub}`;
    if (d.countdown && d.paused) return 'Paused';
    return d.gPct >= 100 ? 'Daily goal reached' : 'Ready to focus';
  }

  function presetsHtml(d) {
    const locked = d.running || d.paused;
    const chips = PRESETS.map(m => `<button type="button" class="fx-chip ${cd.mins === m ? 'is-active' : ''}" data-action="focus-set-preset" data-mins="${m}" ${locked ? 'disabled' : ''}>${m}</button>`).join('');
    const isCustom = !PRESETS.includes(cd.mins);
    const custom = uiState.customOpen
      ? `<span class="fx-custom"><input type="number" id="fx-custom-mins" class="fx-custom-input" min="1" max="240" placeholder="min" value="${isCustom ? cd.mins : ''}" aria-label="Custom minutes"><button type="button" class="fx-chip is-active" data-action="focus-apply-custom">Set</button></span>`
      : `<button type="button" class="fx-chip ${isCustom ? 'is-active' : ''}" data-action="focus-open-custom" ${locked ? 'disabled' : ''}>${isCustom ? cd.mins : 'Custom'}</button>`;
    return `<div class="fx-presets" id="fx-presets" role="group" aria-label="Countdown minutes">${chips}${custom}</div>`;
  }

  function timerPageHtml() {
    const engine = E(), charts = C();
    const ledger = engine.getLedger();
    const d = display();
    const subjId = d.running ? ledger.running.subjectId : ledger.lastSubjectId;
    const goalMet = d.gPct >= 100;
    const modeLocked = d.running || d.paused;
    const ringPct = d.countdown ? d.pct : d.gPct;

    return `
      <div class="fx-timer-wrap">
        <section class="fx-stage ${d.running ? 'is-running' : ''} ${goalMet ? 'is-goal-reached' : ''}" id="focus-hero-card" aria-label="Study timer">
          <div class="fx-swing-art" aria-hidden="true">
            <svg width="136" height="82" viewBox="0 0 136 82" fill="none" stroke="var(--home-pri)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <line x1="20" y1="4" x2="116" y2="4" stroke-opacity="0.35" stroke-width="1.6" />
              <path class="fx-swing-star" style="animation-delay:0s" d="M26 22 L27.3 25 L30.3 26.3 L27.3 27.6 L26 30.6 L24.7 27.6 L21.7 26.3 L24.7 25 Z" stroke-width="1.2" />
              <path class="fx-swing-star" style="animation-delay:1.2s" d="M110 20 L111.2 22.8 L114 24 L111.2 25.2 L110 28 L108.8 25.2 L106 24 L108.8 22.8 Z" stroke-width="1.2" />
              <g class="fx-girl-swing">
                <!-- Swing ropes -->
                <line x1="55" y1="4" x2="51" y2="62" stroke-opacity="0.72" />
                <line x1="81" y1="4" x2="85" y2="62" stroke-opacity="0.72" />
                <!-- Seat -->
                <path d="M47 62 H89" stroke-width="2.4" />
                <!-- Cute girl with pigtails -->
                <path d="M58 34 C51 32 49 38 52 42" stroke-width="1.6" />
                <path d="M78 34 C85 32 87 38 84 42" stroke-width="1.6" />
                <circle cx="68" cy="35" r="9.5" fill="var(--home-tint)" />
                <circle class="fx-swing-eye" cx="64.5" cy="34.2" r="1.3" fill="var(--home-pri)" stroke="none" />
                <circle class="fx-swing-eye" cx="71.5" cy="34.2" r="1.3" fill="var(--home-pri)" stroke="none" />
                <path d="M65.5 38.5 Q68 40.5 70.5 38.5" stroke-width="1.4" />
                <!-- Dress/torso & swinging legs -->
                <path d="M62 44.5 L59 60.5 H77 L74 44.5 Z" fill="var(--home-tint)" />
                <path d="M63.5 60.5 L60.5 72 M72.5 60.5 L75.5 72" stroke-width="1.8" />
              </g>
            </svg>
          </div>
          <div class="fx-mode" role="tablist" aria-label="Timer mode">
            <button type="button" class="fx-mode-btn ${!d.countdown ? 'is-active' : ''}" data-action="focus-set-mode" data-mode="stopwatch" ${modeLocked ? 'disabled' : ''} role="tab" aria-selected="${!d.countdown}">Stopwatch</button>
            <button type="button" class="fx-mode-btn ${d.countdown ? 'is-active' : ''}" data-action="focus-set-mode" data-mode="countdown" ${modeLocked ? 'disabled' : ''} role="tab" aria-selected="${d.countdown}">Countdown</button>
          </div>

          <div class="fx-status" id="focus-status-line">${esc(statusText(d, subjId))}</div>

          <div class="fx-ring">
            ${charts.renderHeroRingSvg(ringPct, -1, goalMet && !d.countdown)}
            <div class="fx-ring-center">
              <div class="fx-digits" id="fx-digits" role="timer" aria-live="off">${digitsText(d.secs)}</div>
              <div class="fx-digits-sub" id="fx-digits-sub">${esc(subText(d))}</div>
            </div>
          </div>

          ${d.countdown ? presetsHtml(d) : '<div class="fx-presets-spacer" id="fx-presets"></div>'}

          <div class="fx-cta-row">
            <button type="button" class="fx-cta ${d.running ? 'is-running' : ''}" id="focus-toggle-btn" data-action="focus-toggle-timer" title="${ctaLabel(d)} (Space)">
              ${ctaIcon(d)}<span>${ctaLabel(d)}</span>
            </button>
            ${d.countdown && (d.running || d.paused) ? `<button type="button" class="fx-ghost" data-action="focus-reset-countdown" aria-label="Reset countdown" title="Reset">${ICONS.reset}</button>` : ''}
          </div>

          <div class="fx-tools">
            <div class="focus-subj-picker-wrap">
              <button type="button" class="focus-subj-pill" id="focus-subj-pill-btn" data-action="focus-toggle-subject-popover" ${subjId ? `data-subject="${esc(subjId)}"` : ''} aria-expanded="${uiState.subjectPopoverOpen}">
                <span class="focus-subj-dot ${subjId ? '' : 'is-neutral'}"></span><span>${esc(subjAbbr(subjId))}</span>${ICONS.chevDown}
              </button>
              ${subjectPopoverHtml(subjId)}
            </div>
            <button type="button" class="fx-icon-btn" data-action="focus-enter-zen" title="Zen mode (Esc to exit)" aria-label="Enter Zen mode">${ICONS.zen}</button>
          </div>
        </section>

        <div id="focus-live-region" class="sr-only" aria-live="polite"></div>
      </div>`;
  }

  // =======================================================================
  // CONSISTENCY CARD (53-week GitHub-style rolling heatmap on Timer page)
  // =======================================================================
  const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function consLevel(secs, gSecs) {
    return secs <= 0 ? 0 : Math.min(5, Math.ceil((secs / Math.max(1, gSecs)) * 5));
  }

  function consTooltip(dStr, secs, gSecs) {
    const engine = E();
    const [y, m, d] = dStr.split('-').map(Number);
    const dow = new Date(y, m - 1, d).getDay();
    const wk = WEEKDAYS_SHORT[dow];
    const pretty = engine.formatPrettyDate(dStr);
    const dur = engine.formatDurationLabel(secs);
    if (secs <= 0 && dow === 0) return `${wk}, ${pretty} · Day off (Sunday)`;
    if (secs <= 0) return `${wk}, ${pretty} · ${dur}`;
    if (secs >= gSecs) return `${wk}, ${pretty} · ${dur} · goal met`;
    const pct = Math.round((secs / Math.max(1, gSecs)) * 100);
    return `${wk}, ${pretty} · ${dur} · ${pct}% of goal`;
  }

  function consWindowTotals(today) {
    const engine = E();
    const curWeek = engine.getPeriodDates('week', today);
    const startMon = engine.addDaysStr(curWeek.start, -52 * 7);
    const curYear = parseInt(today.slice(0, 4), 10);
    const startYear = parseInt(startMon.slice(0, 4), 10);

    const dayTotals = new Map();
    const years = [];
    for (let y = startYear; y <= curYear; y++) {
      const anchor = (y === curYear) ? today : `${y}-01-01`;
      const st = engine.computePeriodStats('year', anchor, null);
      st.dayTotals.forEach((secs, d) => { dayTotals.set(d, (dayTotals.get(d) || 0) + secs); });
      years.push(y);
    }

    const weeks = [];
    for (let c = 0; c < 53; c++) {
      const colDates = [];
      for (let r = 0; r < 7; r++) colDates.push(engine.addDaysStr(startMon, c * 7 + r));
      weeks.push(colDates);
    }
    return { weeks, dayTotals, years };
  }

  function consWindowStats(weeks, dayTotals, today) {
    const engine = E();
    const minActiveSecs = (engine.getLedger().settings.minActiveMins || 30) * 60;
    const gSecs = goalSecs();
    const hasAnySession = engine.getAllSlices(true, null).length > 0;
    let studyDays = 0, goalDays = 0, totalSecs = 0, bestSecs = 0, bestDate = null;
    for (let c = 0; c < weeks.length; c++) {
      for (let r = 0; r < 7; r++) {
        const dStr = weeks[c][r];
        if (dStr > today) continue;
        const s = dayTotals.get(dStr) || 0;
        totalSecs += s;
        if (s >= minActiveSecs) studyDays++;
        if (s >= gSecs) goalDays++;
        if (s > bestSecs) { bestSecs = s; bestDate = dStr; }
      }
    }
    const streaks = engine.computeStreaks();
    const summaryText = !hasAnySession
      ? 'Your study days will appear here as you log sessions.'
      : `${studyDays} ${studyDays === 1 ? 'study day' : 'study days'} in the last year · ${streaks.current} day streak · best ${streaks.longest} ${streaks.longest === 1 ? 'day' : 'days'}`;
    return { hasAnySession, studyDays, goalDays, totalSecs, bestSecs, bestDate, streaks, summaryText };
  }

  function consSummaryText(weeks, dayTotals, today) {
    return consWindowStats(weeks, dayTotals, today).summaryText;
  }

  function renderThisWeekMiniCard(today, gSecs) {
    const engine = E();
    const wk = engine.computePeriodStats('week', today, null);
    const dates = wk.period.dates;
    const dayTotals = wk.dayTotals;
    const letters = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

    let maxSecs = gSecs;
    let goalDays = 0;
    dates.forEach(d => {
      const s = dayTotals.get(d) || 0;
      if (s > maxSecs) maxSecs = s;
      if (d <= today && s >= gSecs && s > 0) goalDays++;
    });

    const goalPct = Math.min(100, Math.round((gSecs / Math.max(1, maxSecs)) * 100));
    const barsHtml = dates.map((dStr, i) => {
      const isFuture = dStr > today;
      const isToday = dStr === today;
      const secs = isFuture ? 0 : (dayTotals.get(dStr) || 0);
      const hPct = secs > 0 ? Math.max(6, Math.round((secs / Math.max(1, maxSecs)) * 100)) : 0;
      const isMet = secs >= gSecs && secs > 0;
      const durLbl = secs >= 60 ? engine.formatDurationLabel(secs) : '';
      const tip = isFuture
        ? `${WEEKDAYS_SHORT[(i + 1) % 7]}, ${engine.formatPrettyDate(dStr)} · upcoming`
        : consTooltip(dStr, secs, gSecs);

      if (isFuture) {
        return `<div class="fx-cons-wk-col">
          <span class="fx-cons-wk-dur"></span>
          <div class="fx-cons-wk-slot"><span class="fx-cons-wk-bar is-future" aria-hidden="true"></span></div>
          <span class="fx-cons-wk-lbl">${letters[i]}</span>
        </div>`;
      }
      return `<div class="fx-cons-wk-col">
        <span class="fx-cons-wk-dur" ${isToday ? 'id="fx-cons-week-today-dur"' : ''}>${esc(durLbl)}</span>
        <div class="fx-cons-wk-slot">
          <button type="button" ${isToday ? 'id="fx-cons-week-today" ' : ''}class="fx-cons-wk-bar${isMet ? ' is-met' : ''}${isToday ? ' is-today' : ''}${secs === 0 ? ' is-zero' : ''}"
            style="height:${secs > 0 ? hPct : 4}%" data-action="focus-consistency-open-day" data-date="${dStr}" data-tooltip="${esc(tip)}" aria-label="${esc(tip)}"></button>
        </div>
        <span class="fx-cons-wk-lbl">${letters[i]}</span>
      </div>`;
    }).join('');

    const sub = `${engine.formatDurationLabel(wk.totalSecs)} this week · ${goalDays} of 7 days on goal`;
    return `<section class="fx-cons-mini" aria-label="This week">
      <div class="fx-cons-mini-hdr">
        <h4 class="fx-cons-mini-title">This week</h4>
        <p class="fx-cons-mini-sub" id="fx-cons-week-sub">${esc(sub)}</p>
      </div>
      <div class="fx-cons-wk-chart">
        <div class="fx-cons-wk-goal" style="bottom:${goalPct}%" aria-hidden="true"></div>
        ${barsHtml}
      </div>
    </section>`;
  }

  function renderSubjects30MiniCard(today) {
    const engine = E();
    const cutoff = engine.addDaysStr(today, -29);
    const slices = engine.getAllSlices(true, null).filter(sl => sl.dateKey >= cutoff && sl.dateKey <= today);
    const bySubj = new Map();
    let totalSecs = 0;
    slices.forEach(sl => {
      const k = sl.session && sl.session.subjectId ? String(sl.session.subjectId) : '__untagged__';
      bySubj.set(k, (bySubj.get(k) || 0) + sl.secs);
      totalSecs += sl.secs;
    });

    if (totalSecs <= 0) {
      return `<section class="fx-cons-mini" aria-label="Last 30 days by subject">
        <div class="fx-cons-mini-hdr">
          <h4 class="fx-cons-mini-title">Last 30 days by subject</h4>
          <p class="fx-cons-mini-sub">No sessions logged in the last 30 days</p>
        </div>
        <p class="fx-cons-mini-empty">Tag your sessions with a subject to see where your time goes.</p>
      </section>`;
    }

    const sorted = Array.from(bySubj.entries()).sort((a, b) => b[1] - a[1]);
    const top4 = sorted.slice(0, 4);
    const restSecs = sorted.slice(4).reduce((a, [, s]) => a + s, 0);
    const items = top4.map(([k, s]) => ({
      key: k,
      label: k === '__untagged__' ? 'No subject' : subjAbbr(k),
      secs: s,
      pct: Math.max(1, Math.round((s / totalSecs) * 100))
    }));
    if (restSecs > 0) {
      items.push({ key: '__other__', label: 'Other', secs: restSecs, pct: Math.max(1, Math.round((restSecs / totalSecs) * 100)) });
    }

    const segsHtml = items.map(it => {
      const attr = (it.key !== '__untagged__' && it.key !== '__other__') ? `data-subject="${esc(it.key)}"` : '';
      const cls = it.key === '__untagged__' ? 'is-neutral' : (it.key === '__other__' ? 'is-other' : '');
      const tip = `${it.label} · ${engine.formatDurationLabel(it.secs)} (${it.pct}%)`;
      return `<span class="fx-cons-stack-seg ${cls}" ${attr} style="width:${(it.secs / totalSecs) * 100}%" data-tooltip="${esc(tip)}" aria-label="${esc(tip)}"></span>`;
    }).join('');

    const legendHtml = items.map(it => {
      const attr = (it.key !== '__untagged__' && it.key !== '__other__') ? `data-subject="${esc(it.key)}"` : '';
      const cls = it.key === '__untagged__' ? 'is-neutral' : (it.key === '__other__' ? 'is-other' : '');
      return `<span class="fx-cons-subj-item" ${attr}>
        <span class="focus-subj-dot ${cls}"></span>
        <span class="fx-cons-subj-name">${esc(it.label)}</span>
        <span class="fx-muted">${engine.formatDurationLabel(it.secs)} · ${it.pct}%</span>
      </span>`;
    }).join('');

    return `<section class="fx-cons-mini" aria-label="Last 30 days by subject">
      <div class="fx-cons-mini-hdr">
        <h4 class="fx-cons-mini-title">Last 30 days by subject</h4>
        <p class="fx-cons-mini-sub">${engine.formatDurationLabel(totalSecs)} across ${sorted.length} ${sorted.length === 1 ? 'category' : 'categories'}</p>
      </div>
      <div class="fx-cons-stack-bar" role="img" aria-label="Subject time distribution">${segsHtml}</div>
      <div class="fx-cons-subj-legend">${legendHtml}</div>
    </section>`;
  }

  function renderBestTimeMiniCard() {
    const engine = E();
    const slices = engine.getAllSlices(true, null);
    const prod = engine.computeProductiveHours(slices);
    const hasEnough = prod.sessionCount >= 5;
    const maxMins = Math.max(1, ...prod.bins6am);
    const gStart = prod.goldenStart24;
    const gNext = (gStart + 1) % 24;

    const cellsHtml = prod.bins6am.map((mins, idx6) => {
      const h24 = (6 + idx6) % 24;
      const lvl = (!hasEnough || mins <= 0) ? 0 : Math.min(5, Math.ceil((mins / maxMins) * 5));
      const isGolden = hasEnough && (h24 === gStart || h24 === gNext);
      const secs = Math.round(mins * 60);
      const tip = `${engine.formatHourLabel(h24)} · ${engine.formatDurationLabel(secs)} total`;
      return `<button type="button" class="fx-cons-hr-cell l${lvl}${isGolden ? ' is-golden' : ''}" data-tooltip="${esc(tip)}" aria-label="${esc(tip)}"></button>`;
    }).join('');

    const sub = hasEnough
      ? `Golden hours: ${engine.formatHourLabel(gStart)} to ${engine.formatHourLabel(prod.goldenEnd24)} · ${prod.chronotype}`
      : 'Log 5 sessions to reveal your golden hours.';

    const cartoonSvg = `<div class="fx-cons-cartoon" aria-hidden="true">
      <svg viewBox="0 0 320 46" fill="none" stroke="var(--home-pri)" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
        <path class="fx-cartoon-ground" d="M8 40 H312" opacity="0.45"/>
        <path class="fx-cartoon-draw" d="M44 40 C42 30, 46 21, 54 19 L56 12 L62 17 C65 16.5, 69 16.5, 72 17 L78 12 L80 19 C88 21, 92 30, 90 40"/>
        <circle cx="62" cy="25" r="1" fill="var(--home-pri)" stroke="none"/>
        <circle cx="72" cy="25" r="1" fill="var(--home-pri)" stroke="none"/>
        <path d="M65.5 28.5 Q67 30 68.5 28.5"/>
        <path class="fx-cartoon-tail" d="M90 36 Q102 34 101 25 Q100 20 95 22"/>
        <path class="fx-cartoon-draw" d="M128 40 L128 24 Q142 21 156 26 Q170 21 184 24 L184 40 Q170 37 156 40 Q142 37 128 40 Z"/>
        <line x1="156" y1="26" x2="156" y2="40"/>
        <line x1="135" y1="29" x2="149" y2="30" opacity="0.65"/>
        <line x1="135" y1="33.5" x2="147" y2="34.5" opacity="0.65"/>
        <line x1="163" y1="30" x2="177" y2="29" opacity="0.65"/>
        <line x1="165" y1="34.5" x2="177" y2="33.5" opacity="0.65"/>
        <path class="fx-cartoon-draw" d="M214 26 H232 V36 C232 38.5 230 40 227 40 H219 C216 40 214 38.5 214 36 Z"/>
        <path d="M232 28.5 H235.5 C237.5 28.5 238.5 30 238.5 32 C238.5 34 237.5 35.5 235.5 35.5 H232"/>
        <path class="fx-cartoon-steam s1" d="M219 22 Q217 18 220 14"/>
        <path class="fx-cartoon-steam s2" d="M226 22 Q228 17 225 13"/>
        <path class="fx-cartoon-twinkle" d="M276 14 L277.5 18.5 L282 20 L277.5 21.5 L276 26 L274.5 21.5 L270 20 L274.5 18.5 Z"/>
        <path class="fx-cartoon-twinkle t2" d="M296 24 A6 6 0 1 0 303 31 A4.5 4.5 0 1 1 296 24 Z"/>
      </svg>
    </div>`;

    return `<section class="fx-cons-mini fx-cons-mini-grow" aria-label="Best time of day">
      <div class="fx-cons-mini-hdr">
        <h4 class="fx-cons-mini-title">Best time of day</h4>
        <p class="fx-cons-mini-sub">${esc(sub)}</p>
      </div>
      <div class="fx-cons-hr-strip" role="group" aria-label="24-hour study intensity">${cellsHtml}</div>
      <div class="fx-cons-hr-labels" aria-hidden="true"><span>6 AM</span><span>12 PM</span><span>6 PM</span><span>12 AM</span></div>
      ${cartoonSvg}
    </section>`;
  }

  function renderConsistencyCard() {
    const engine = E();
    const today = todayKey();
    const gSecs = goalSecs();
    const { weeks, dayTotals } = consWindowTotals(today);
    const meta = consWindowStats(weeks, dayTotals, today);

    const monthHeaders = weeks.map(wk => {
      const firstOfMo = wk.find(dStr => dStr.slice(8, 10) === '01');
      if (!firstOfMo) return '<span class="fx-cons-mo-lbl"></span>';
      const moIdx = parseInt(firstOfMo.slice(5, 7), 10) - 1;
      return `<span class="fx-cons-mo-lbl">${MONTHS[moIdx]}</span>`;
    }).join('');

    const colsHtml = weeks.map(wk => {
      const cells = wk.map((dStr, r) => {
        if (dStr > today) {
          return '<button type="button" class="fx-cons-cell is-future l0" disabled aria-hidden="true" tabindex="-1"></button>';
        }
        const secs = dayTotals.get(dStr) || 0;
        const lvl = consLevel(secs, gSecs);
        const isToday = dStr === today;
        const isGoal = secs >= gSecs && secs > 0;
        const isRest = secs <= 0 && r === 6;
        const tip = consTooltip(dStr, secs, gSecs);
        return `<button type="button" ${isToday ? 'id="fx-cons-today" ' : ''}class="fx-cons-cell l${lvl}${isToday ? ' is-today' : ''}${isGoal ? ' is-goal' : ''}${isRest ? ' is-rest' : ''}" data-action="focus-consistency-open-day" data-date="${dStr}" data-tooltip="${esc(tip)}" aria-label="${esc(tip)}"></button>`;
      }).join('');
      return `<div class="fx-cons-col">${cells}</div>`;
    }).join('');

    const legendSwatches = [0, 1, 2, 4, 5].map(l => `<span class="fx-cons-swatch l${l}"></span>`).join('');
    const bestHtml = meta.bestDate && meta.bestSecs > 0
      ? `<button type="button" class="fx-cons-best-btn" data-action="focus-consistency-open-day" data-date="${meta.bestDate}">Best day: <strong>${esc(engine.formatPrettyDate(meta.bestDate))}</strong> · ${engine.formatDurationLabel(meta.bestSecs)}</button>`
      : `<span class="fx-muted">Goal ${engine.formatDurationLabel(gSecs)}/day · active ≥ ${engine.getLedger().settings.minActiveMins || 30}m</span>`;

    const avgPerStudyDay = meta.studyDays > 0 ? Math.round(meta.totalSecs / meta.studyDays) : 0;
    const goalRatePct = meta.studyDays > 0 ? Math.min(100, Math.round((meta.goalDays / meta.studyDays) * 100)) : 0;
    const activeYrPct = Math.min(100, Math.round((meta.studyDays / 365) * 100));
    const streakPct = meta.streaks.longest > 0 ? Math.min(100, Math.round((meta.streaks.current / meta.streaks.longest) * 100)) : 0;

    const last7 = [];
    for (let i = 6; i >= 0; i--) last7.push(dayTotals.get(engine.addDaysStr(today, -i)) || 0);
    const max7 = Math.max(gSecs, ...last7, 1);
    const sparkBars = last7.map((s, idx) => {
      const h = s > 0 ? Math.max(18, Math.round((s / max7) * 100)) : 8;
      return `<span class="fx-cons-spark-bar ${s > 0 ? 'is-on' : ''} ${idx === 6 ? 'is-today' : ''}" style="height:${h}%"></span>`;
    }).join('');

    const icoClock = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>`;
    const icoCal = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><polyline points="9 16 11 18 15 14"/></svg>`;
    const icoBolt = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`;
    const icoTarget = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>`;

    return `
      <div class="fx-cons-col-stack">
        <section class="fx-card fx-cons-card" aria-label="Consistency">
          <div class="fx-cons-hdr">
            <div class="fx-cons-hdr-left">
              <h3 class="fx-cons-title">Consistency</h3>
              <p class="fx-cons-summary" id="fx-cons-summary">${esc(meta.summaryText)}</p>
            </div>
            <div class="fx-cons-legend" aria-hidden="true"><span>Less</span>${legendSwatches}<span>More</span></div>
          </div>
          <div class="fx-cons-subfoot">
            ${bestHtml}
            <span class="fx-muted">Click any cell to open that day</span>
          </div>
          <div class="fx-cons-layout">
            <div class="fx-cons-wk-labels" aria-hidden="true"><span class="fx-cons-wk-mo-gap"></span><span>Mon</span><span></span><span>Wed</span><span></span><span>Fri</span><span></span><span>Sun</span></div>
            <div class="fx-cons-scroll" id="fx-cons-scroll">
              <div class="fx-cons-outer">
                <div class="fx-cons-mo-track">${monthHeaders}</div>
                <div class="fx-cons-grid" role="group" aria-label="Study consistency over the last year">${colsHtml}</div>
              </div>
            </div>
          </div>
          <div class="fx-cons-metrics">
            <div class="fx-cons-metric is-hero">
              <div class="fx-cons-m-top"><span class="fx-cons-m-ico">${icoClock}</span><span class="fx-muted">Total logged (1y)</span></div>
              <div class="fx-cons-m-mid">
                <strong class="fx-cons-m-val">${engine.formatDurationLabel(meta.totalSecs)}</strong>
                <span class="fx-cons-spark" aria-hidden="true">${sparkBars}</span>
              </div>
              <span class="fx-cons-m-sub">${avgPerStudyDay > 0 ? `${engine.formatDurationLabel(avgPerStudyDay)} / active day` : 'No sessions yet'}</span>
            </div>
            <div class="fx-cons-metric">
              <div class="fx-cons-m-top"><span class="fx-cons-m-ico">${icoCal}</span><span class="fx-muted">Active study days</span></div>
              <strong class="fx-cons-m-val">${meta.studyDays} <span class="fx-cons-m-unit">/ 365</span></strong>
              <span class="fx-cons-m-bar"><span style="width:${activeYrPct}%"></span></span>
              <span class="fx-cons-m-sub">${activeYrPct}% of the year</span>
            </div>
            <div class="fx-cons-metric ${meta.streaks.current > 0 ? 'is-lit' : ''}">
              <div class="fx-cons-m-top"><span class="fx-cons-m-ico">${icoBolt}</span><span class="fx-muted">Current streak</span></div>
              <strong class="fx-cons-m-val">${meta.streaks.current} ${meta.streaks.current === 1 ? 'day' : 'days'}</strong>
              <span class="fx-cons-m-bar"><span style="width:${streakPct}%"></span></span>
              <span class="fx-cons-m-sub">Best streak: ${meta.streaks.longest} ${meta.streaks.longest === 1 ? 'day' : 'days'}</span>
            </div>
            <div class="fx-cons-metric is-goal">
              <div class="fx-cons-m-top"><span class="fx-cons-m-ico">${icoTarget}</span><span class="fx-muted">Goal days met</span></div>
              <strong class="fx-cons-m-val">${meta.goalDays}</strong>
              <span class="fx-cons-m-bar"><span style="width:${goalRatePct}%"></span></span>
              <span class="fx-cons-m-sub">${goalRatePct}% of active days</span>
            </div>
          </div>
        </section>
        <div class="fx-cons-minis">
          ${renderThisWeekMiniCard(today, gSecs)}
          ${renderBestTimeMiniCard()}
        </div>
      </div>`;
  }

  function updateConsistencyTodayCell() {
    if (!containerRef || !containerRef.classList.contains('active') || uiState.page !== 'timer') return;
    const cell = document.getElementById('fx-cons-today');
    const sumEl = document.getElementById('fx-cons-summary');
    const wkBar = document.getElementById('fx-cons-week-today');
    if (!cell && !sumEl && !wkBar) return;

    const engine = E();
    const today = todayKey();
    const gSecs = goalSecs();
    const todaySecs = engine.getTodaySecs();
    if (cell) {
      const lvl = consLevel(todaySecs, gSecs);
      const isGoal = todaySecs >= gSecs && todaySecs > 0;
      const tip = consTooltip(today, todaySecs, gSecs);
      cell.className = `fx-cons-cell l${lvl} is-today${isGoal ? ' is-goal' : ''}`;
      cell.setAttribute('data-date', today);
      cell.setAttribute('data-tooltip', tip);
      cell.setAttribute('aria-label', tip);
    }
    if (wkBar) {
      const wk = engine.computePeriodStats('week', today, null);
      let maxSecs = gSecs;
      let goalDays = 0;
      wk.period.dates.forEach(d => {
        const s = (d === today) ? todaySecs : (wk.dayTotals.get(d) || 0);
        if (s > maxSecs) maxSecs = s;
        if (d <= today && s >= gSecs && s > 0) goalDays++;
      });
      const hPct = todaySecs > 0 ? Math.max(6, Math.round((todaySecs / Math.max(1, maxSecs)) * 100)) : 4;
      const isMet = todaySecs >= gSecs && todaySecs > 0;
      const tip = consTooltip(today, todaySecs, gSecs);
      wkBar.className = `fx-cons-wk-bar${isMet ? ' is-met' : ''} is-today${todaySecs === 0 ? ' is-zero' : ''}`;
      wkBar.style.height = `${hPct}%`;
      wkBar.setAttribute('data-tooltip', tip);
      wkBar.setAttribute('aria-label', tip);
      const durEl = document.getElementById('fx-cons-week-today-dur');
      if (durEl) durEl.textContent = todaySecs >= 60 ? engine.formatDurationLabel(todaySecs) : '';
      const subEl = document.getElementById('fx-cons-week-sub');
      if (subEl) {
        const prevToday = wk.dayTotals.get(today) || 0;
        const wkTotal = Math.max(0, wk.totalSecs - prevToday + todaySecs);
        subEl.textContent = `${engine.formatDurationLabel(wkTotal)} this week · ${goalDays} of 7 days on goal`;
      }
    }
    if (sumEl) {
      const { weeks, dayTotals } = consWindowTotals(today);
      sumEl.textContent = consSummaryText(weeks, dayTotals, today);
    }
  }

  function subText(d) {
    const engine = E();
    if (d.countdown) {
      const total = cd.active ? cd.active.durationSecs : (d.paused ? (cd.pausedTotal || cd.mins * 60) : cd.mins * 60);
      return `${Math.round(total / 60)} minute focus`;
    }
    return d.running ? `Today ${engine.formatDurationLabel(d.todaySecs)}` : 'Session time';
  }

  // Cheap in-place update used by the 1s ticker and start/stop.
  function patchTimerDom(full) {
    if (!containerRef || !containerRef.classList.contains('active') || uiState.page !== 'timer') return false;
    const card = document.getElementById('focus-hero-card');
    if (!card) return false;
    const engine = E();
    const ledger = engine.getLedger();
    const d = display();
    const subjId = d.running ? ledger.running.subjectId : ledger.lastSubjectId;
    const goalMet = d.gPct >= 100;

    const dig = document.getElementById('fx-digits');
    const t = digitsText(d.secs);
    if (dig && dig.textContent !== t) dig.textContent = t;
    const arc = document.getElementById('focus-hero-ring-arc');
    const ringPct = d.countdown ? d.pct : d.gPct;
    if (arc) {
      const circ = parseFloat(arc.getAttribute('data-circ')) || 1005.31;
      arc.style.strokeDashoffset = (circ * (1 - ringPct / 100)).toFixed(2);
    }
    const dur = document.getElementById('focus-today-inline-dur');
    if (dur) dur.textContent = engine.formatDurationLabel(d.todaySecs);
    const fill = document.getElementById('focus-today-bar-fill');
    if (fill) { fill.style.width = `${Math.round(d.gPct)}%`; fill.classList.toggle('is-met', goalMet); }

    if (full) {
      card.classList.toggle('is-running', d.running);
      card.classList.toggle('is-goal-reached', goalMet);
      const st = document.getElementById('focus-status-line'); if (st) st.textContent = statusText(d, subjId);
      const sub = document.getElementById('fx-digits-sub'); if (sub) sub.textContent = subText(d);
      const btn = document.getElementById('focus-toggle-btn');
      if (btn) {
        btn.classList.toggle('is-running', d.running);
        btn.innerHTML = `${ctaIcon(d)}<span>${ctaLabel(d)}</span>`;
        btn.title = `${ctaLabel(d)} (Space)`;
      }
      // mode buttons, presets and reset button depend on running state: re-render once
      renderIfActive();
      return true;
    }

    const sub = document.getElementById('fx-digits-sub');
    if (sub && !d.countdown) { const s = subText(d); if (sub.textContent !== s) sub.textContent = s; }

    // refresh nudge only when its message or minute summary actually changes
    const n = currentNudge();
    if ((n.key + n.text) !== lastNudgeKey) {
      lastNudgeKey = n.key + n.text;
      const eye = nudgeEyebrow(n);
      const box = document.getElementById('fx-nudge');
      const txt = document.getElementById('fx-nudge-text');
      const kick = document.getElementById('fx-nudge-kicker');
      const kickWrap = document.getElementById('fx-nudge-kicker-wrap');
      if (box && txt) { box.className = `fx-nudge is-${n.tone}`; txt.textContent = n.text; }
      if (kick) kick.textContent = eye;
      if (kickWrap) kickWrap.style.display = eye ? '' : 'none';
      const bSlot = document.getElementById('fx-burnout-slot');
      if (bSlot) bSlot.innerHTML = burnoutAdvisoryHtml(detectBurnoutPatterns());
    }
    const aside = document.getElementById('fx-nudge-aside');
    if (aside) {
      const aTxt = nudgeAsideText();
      if (aside.textContent !== aTxt) aside.textContent = aTxt;
    }
    return true;
  }

  function zenHtml(ledger) {
    if (!uiState.zenOpen) return '';
    const d = display();
    const subjId = d.running ? ledger.running.subjectId : ledger.lastSubjectId;
    const n = currentNudge();
    return `
      <div class="focus-zen-overlay ${d.running ? 'is-running' : ''}" id="focus-zen-overlay" role="dialog" aria-label="Zen focus mode">
        <button type="button" class="btn btn-sm focus-zen-exit" data-action="focus-exit-zen">Exit Zen (Esc)</button>
        <div class="focus-zen-center">
          <div class="focus-zen-subj" ${subjId ? `data-subject="${esc(subjId)}"` : ''}><span class="focus-subj-dot ${subjId ? '' : 'is-neutral'}"></span><span>${esc(subjName(subjId))}</span></div>
          <div class="focus-zen-digits" id="focus-zen-digits">${digitsText(d.secs)}</div>
          <div class="focus-zen-sub" id="focus-zen-sub">${esc(n.text)}</div>
          <button type="button" class="fx-cta ${d.running ? 'is-running' : ''}" data-action="focus-toggle-timer">${ctaIcon(d)}<span>${ctaLabel(d)}</span></button>
        </div>
      </div>`;
  }

  // =======================================================================
  // INSIGHTS PAGE  (Forest-style: view tabs + period navigator + jump rail)
  // =======================================================================
  function deltaChip(delta, label) {
    const engine = E();
    const mins = Math.round((delta || 0) / 60);
    if (mins === 0) return `<span class="fx-delta is-flat">Same as ${label}</span>`;
    const pos = mins > 0;
    return `<span class="fx-delta ${pos ? 'is-pos' : 'is-neg'}">${pos ? ICONS.up : ICONS.down}<span>${engine.formatDurationLabel(Math.abs(mins) * 60)} ${pos ? 'more' : 'less'} than ${label}</span></span>`;
  }

  function levelOf(secs) {
    const g = goalSecs();
    return secs === 0 ? 0 : Math.min(5, Math.ceil((secs / Math.max(1, g)) * 5));
  }

  function stepperHtml(label, prevAct, nextAct, nextDisabled) {
    return `<div class="fx-stepper">
      <button type="button" class="fx-icon-btn" data-action="${prevAct}" aria-label="Previous">${ICONS.chevLeft}</button>
      <span class="fx-stepper-label">${esc(label)}</span>
      <button type="button" class="fx-icon-btn" data-action="${nextAct}" aria-label="Next" ${nextDisabled ? 'disabled' : ''}>${ICONS.chevRight}</button>
    </div>`;
  }

  function outlinedArtStripHtml(kind) {
    if (kind === 'subjects') {
      return `<div class="fx-cons-cartoon fx-insights-art" aria-hidden="true">
        <svg viewBox="0 0 260 44" fill="none" stroke="var(--home-pri)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 38 H248" opacity="0.4"/>
          <rect class="fx-cartoon-draw" x="38" y="27" width="54" height="11" rx="2"/>
          <line x1="46" y1="32.5" x2="78" y2="32.5" opacity="0.6"/>
          <rect class="fx-cartoon-draw" x="45" y="16" width="44" height="11" rx="2"/>
          <path class="fx-cartoon-draw" d="M116 38 L124 14 L132 16 L124 38 Z"/>
          <path class="fx-cartoon-twinkle" d="M158 14 L159.5 18 L163.5 19.5 L159.5 21 L158 25 L156.5 21 L152.5 19.5 L156.5 18 Z"/>
          <circle class="fx-cartoon-steam" cx="192" cy="25" r="7"/>
          <path d="M189 25 L191.5 27.5 L196 22.5"/>
          <path class="fx-cartoon-twinkle t2" d="M222 18 A5 5 0 1 0 228 24 A3.8 3.8 0 1 1 222 18 Z"/>
        </svg>
      </div>`;
    }
    if (kind === 'sessions') {
      return `<div class="fx-cons-cartoon fx-insights-art fx-sessions-art" aria-hidden="true">
        <svg viewBox="0 0 260 92" fill="none" stroke="var(--home-pri)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M10 80 H250" opacity="0.4"/>
          <path class="fx-cartoon-draw" d="M36 80 H72 M54 80 V38 L78 20"/>
          <path class="fx-cartoon-draw" d="M70 15 L92 26 L78 38 Z" fill="var(--home-tint)"/>
          <path class="fx-cartoon-steam" d="M84 44 L80 56 M94 42 L97 56"/>
          <rect class="fx-cartoon-draw" x="110" y="54" width="60" height="26" rx="4" fill="var(--home-tint)"/>
          <line x1="122" y1="63" x2="158" y2="63" opacity="0.75"/>
          <line x1="122" y1="71" x2="148" y2="71" opacity="0.6"/>
          <circle class="fx-cartoon-twinkle" cx="206" cy="52" r="18" fill="var(--home-tint)"/>
          <path d="M206 52 L206 42 M206 52 L214 56"/>
          <path class="fx-cartoon-twinkle t2" d="M148 22 L150 27 L155 29 L150 31 L148 36 L146 31 L141 29 L146 27 Z"/>
          <circle class="fx-cartoon-twinkle" cx="176" cy="18" r="2.2" fill="var(--home-pri)"/>
        </svg>
      </div>`;
    }
    // rail: mountain climb + waving flag + moon & stars
    return `<div class="fx-cons-cartoon fx-insights-art fx-rail-art" aria-hidden="true">
      <svg viewBox="0 0 220 96" fill="none" stroke="var(--home-pri)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M6 84 H214" opacity="0.4"/>
        <path class="fx-cartoon-draw" d="M16 84 L58 40 L98 84" fill="var(--home-tint)"/>
        <path class="fx-cartoon-draw" d="M66 84 L118 22 L172 84" fill="var(--home-tint)"/>
        <line x1="118" y1="22" x2="118" y2="6"/>
        <path class="fx-cartoon-tail" d="M118 6 L136 12 L118 18 Z" fill="var(--home-tint)"/>
        <path class="fx-cartoon-twinkle" d="M180 22 L182 28 L188 30 L182 32 L180 38 L178 32 L172 30 L178 28 Z"/>
        <path class="fx-cartoon-twinkle t2" d="M196 42 A7 7 0 1 0 205 51 A5.5 5.5 0 1 1 196 42 Z" fill="var(--home-tint)"/>
        <circle class="fx-cartoon-twinkle" cx="38" cy="24" r="2.2" fill="var(--home-pri)"/>
      </svg>
    </div>`;
  }

  function railHtml() {
    const engine = E();
    const today = todayKey();
    const curY = +today.slice(0, 4), curM = +today.slice(5, 7) - 1;
    const filter = uiState.subjectFilter;
    const view = uiState.view;
    const anchor = anchorStr();

    if (view === 'year') {
      const avail = engine.getAvailableYears(filter) || [];
      const sums = new Map((engine.getMultiYearSummary(filter) || []).map(s => [s.year, s.totalSecs]));
      const years = Array.from(new Set([...avail, curY])).sort((a, b) => b - a);
      const max = Math.max(3600, ...years.map(y => sums.get(y) || 0));
      const rowsHtml = years.map(y => {
        const secs = sums.get(y) || 0;
        return `<button type="button" class="fx-rail-row ${y === uiState.year ? 'is-selected' : ''}" data-action="focus-pick-year" data-year="${y}">
          <span class="fx-rail-name">${y}</span>
          <span class="fx-rail-bar"><span style="width:${secs ? Math.max(6, Math.round(secs / max * 100)) : 0}%"></span></span>
          <span class="fx-rail-val">${engine.formatDurationLabel(secs)}</span></button>`;
      }).join('');

      const yrRep = engine.computeYearReport(uiState.year, filter);
      const yrStats = engine.computePeriodStats('year', `${uiState.year}-01-01`, filter);
      const moArr = Array.isArray(yrRep && yrRep.monthlySecs) ? yrRep.monthlySecs : new Array(12).fill(0);
      const maxMo = Math.max(3600, ...moArr);
      let peakMoIdx = -1, peakMoSecs = 0;
      moArr.forEach((s, i) => { if (s > peakMoSecs) { peakMoSecs = s; peakMoIdx = i; } });
      const activeMonths = moArr.filter(s => s > 0).length;
      const gSecsYr = goalSecs();
      let goalDaysYr = 0;
      if (yrStats && yrStats.dayTotals && typeof yrStats.dayTotals.forEach === 'function') {
        yrStats.dayTotals.forEach((s) => { if (s >= gSecsYr && s > 0) goalDaysYr++; });
      }
      const totalYrSecs = (yrStats && yrStats.totalSecs) || 0;
      const activeDaysYr = (yrStats && yrStats.activeDays) || 0;
      const avgActiveYr = activeDaysYr > 0 ? Math.round(totalYrSecs / activeDaysYr) : 0;
      const bestDayLbl = (yrStats && yrStats.bestDaySecs > 0 && yrStats.bestDay)
        ? `${engine.formatPrettyDate(yrStats.bestDay)}`
        : '—';
      const bestDayVal = (yrStats && yrStats.bestDaySecs > 0)
        ? engine.formatDurationLabel(yrStats.bestDaySecs)
        : '0m';

      const miniBarsHtml = moArr.map((s, i) => {
        const hPct = s > 0 ? Math.max(12, Math.round((s / maxMo) * 100)) : 5;
        const isPeak = i === peakMoIdx && peakMoSecs > 0;
        const tip = `${MONTHS_FULL[i]} ${uiState.year}: ${engine.formatDurationLabel(s)}`;
        return `<button type="button" class="fx-ys-bar-btn ${isPeak ? 'is-peak' : ''} ${s === 0 ? 'is-empty' : ''}" data-action="focus-pick-month-chart" data-val="${i}" data-tooltip="${esc(tip)}" aria-label="${esc(tip)}">
          <span class="fx-ys-bar-well"><i style="height:${hPct}%"></i></span>
          <span class="fx-ys-bar-lbl">${MONTHS[i][0]}</span>
        </button>`;
      }).join('');

      const yearSummaryHtml = `<div class="fx-year-summary">
        <div class="fx-ys-hdr">
          <span class="fx-ys-title">${uiState.year} Snapshot</span>
          <span class="fx-ys-pill">${activeMonths}/12 mo</span>
        </div>
        <div class="fx-ys-hero">
          <strong class="fx-ys-total">${esc(engine.formatDurationLabel(totalYrSecs))}</strong>
          <span class="fx-ys-sub">${activeDaysYr} active ${activeDaysYr === 1 ? 'day' : 'days'} · ${goalDaysYr} goal hits</span>
        </div>
        <div class="fx-ys-stats">
          <div class="fx-ys-stat"><span class="fx-ys-k">Daily avg</span><strong class="fx-ys-v">${esc(engine.formatDurationLabel(avgActiveYr))}</strong></div>
          <div class="fx-ys-stat"><span class="fx-ys-k">Peak month</span><strong class="fx-ys-v">${peakMoIdx >= 0 ? `${MONTHS[peakMoIdx]} · ${esc(engine.formatDurationLabel(peakMoSecs))}` : '—'}</strong></div>
          <div class="fx-ys-stat"><span class="fx-ys-k">Best day</span><strong class="fx-ys-v">${bestDayLbl}${yrStats && yrStats.bestDaySecs > 0 ? ` · ${esc(bestDayVal)}` : ''}</strong></div>
          <div class="fx-ys-stat"><span class="fx-ys-k">Goal pace</span><strong class="fx-ys-v">${activeDaysYr > 0 ? Math.round((goalDaysYr / activeDaysYr) * 100) : 0}% of days</strong></div>
        </div>
        <div class="fx-ys-spark-wrap">
          <span class="fx-ys-k">Monthly rhythm</span>
          <div class="fx-ys-spark">${miniBarsHtml}</div>
        </div>
      </div>`;

      return `<div class="fx-rail-title">Jump to year</div>${rowsHtml}${yearSummaryHtml}`;
    }

    const rep = engine.computeYearReport(uiState.railYear, filter);

    if (view === 'month') {
      const max = Math.max(3600, ...rep.monthlySecs);
      const rows = MONTHS_FULL.map((name, i) => {
        const secs = rep.monthlySecs[i] || 0;
        const future = uiState.railYear > curY || (uiState.railYear === curY && i > curM);
        const sel = uiState.railYear === uiState.year && i === uiState.month;
        return `<button type="button" class="fx-rail-row ${sel ? 'is-selected' : ''} ${future ? 'is-future' : ''}" data-action="focus-pick-month" data-month="${i}" ${future ? 'disabled' : ''}>
          <span class="fx-rail-name">${MONTHS[i]}${uiState.railYear === curY && i === curM ? '<span class="fx-now-dot"></span>' : ''}</span>
          <span class="fx-rail-bar"><span style="width:${secs ? Math.max(6, Math.round(secs / max * 100)) : 0}%"></span></span>
          <span class="fx-rail-val">${secs ? engine.formatDurationLabel(secs) : '0m'}</span></button>`;
      }).join('');
      return `<div class="fx-rail-title">Jump to month</div>
        ${stepperHtml(String(uiState.railYear), 'focus-rail-year-prev', 'focus-rail-year-next', uiState.railYear >= curY)}
        <div class="fx-rail-list">${rows}</div>`;
    }

    // day + week share a month stepper
    const stepLbl = `${MONTHS_FULL[uiState.railMonth]} ${uiState.railYear}`;
    const nextDis = uiState.railYear > curY || (uiState.railYear === curY && uiState.railMonth >= curM);
    const stepper = stepperHtml(stepLbl, 'focus-rail-month-prev', 'focus-rail-month-next', nextDis);
    const daysInMo = new Date(uiState.railYear, uiState.railMonth + 1, 0).getDate();

    if (view === 'week') {
      const seen = new Map();
      for (let d = 1; d <= daysInMo; d++) {
        const p = engine.getPeriodDates('week', dk(uiState.railYear, uiState.railMonth, d));
        if (!seen.has(p.start)) {
          const secs = p.dates.reduce((a, ds) => a + (rep.stats.dayTotals.get(ds) || 0), 0);
          seen.set(p.start, { start: p.start, end: p.end, secs });
        }
      }
      const weeks = Array.from(seen.values());
      const max = Math.max(3600, ...weeks.map(w => w.secs));
      const selStart = engine.getPeriodDates('week', anchor).start;
      return `<div class="fx-rail-title">Jump to week</div>${stepper}<div class="fx-rail-list">${weeks.map(w => `
        <button type="button" class="fx-rail-row is-wide ${w.start === selStart ? 'is-selected' : ''}" data-action="focus-pick-week" data-date="${w.start}">
          <span class="fx-rail-name">${esc(engine.formatPrettyDate(w.start))} – ${esc(engine.formatPrettyDate(w.end))}</span>
          <span class="fx-rail-bar"><span style="width:${w.secs ? Math.max(6, Math.round(w.secs / max * 100)) : 0}%"></span></span>
          <span class="fx-rail-val">${engine.formatDurationLabel(w.secs)}</span></button>`).join('')}</div>`;
    }

    // day: mini calendar
    const firstDow = (new Date(uiState.railYear, uiState.railMonth, 1).getDay() + 6) % 7;
    const cells = [];
    for (let i = 0; i < firstDow; i++) cells.push('<span class="fx-cal-pad"></span>');
    for (let d = 1; d <= daysInMo; d++) {
      const key = dk(uiState.railYear, uiState.railMonth, d);
      const secs = rep.stats.dayTotals.get(key) || 0;
      const future = key > today;
      cells.push(`<button type="button" class="fx-cal-cell l${levelOf(secs)} ${key === today ? 'is-today' : ''} ${key === anchor ? 'is-selected' : ''}" data-action="focus-pick-day" data-date="${key}" ${future ? 'disabled' : ''}
        data-tooltip="${esc(engine.formatPrettyDate(key))}: ${engine.formatDurationLabel(secs)}" aria-label="${esc(engine.formatPrettyDate(key))}, ${engine.formatDurationLabel(secs)}">${d}</button>`);
    }
    return `<div class="fx-rail-title">Jump to day</div>${stepper}
      <div class="fx-cal">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<span class="fx-cal-hdr">${x}</span>`).join('')}${cells.join('')}</div>
      <div class="fx-legend"><span>Less</span>${[0, 1, 2, 3, 4, 5].map(l => `<i class="l${l}"></i>`).join('')}<span>More</span></div>`;
  }

  function periodLabel(stats) {
    const engine = E();
    const v = uiState.view;
    const a = anchorStr();
    if (v === 'day') {
      const [y, m, d] = a.split('-').map(Number);
      const s = new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
      return a === todayKey() ? `${s} (Today)` : s;
    }
    if (v === 'week') return `${engine.formatPrettyDate(stats.period.start)} – ${engine.formatPrettyDate(stats.period.end)}, ${stats.period.start.slice(0, 4)}`;
    if (v === 'month') return `${MONTHS_FULL[uiState.month]} ${uiState.year}`;
    return String(uiState.year);
  }

  function isCurrentPeriod(stats) {
    const t = todayKey();
    return stats.period.dates.includes(t) || stats.period.dates[0] > t;
  }

  function summaryHtml(stats) {
    const engine = E();
    const v = uiState.view;
    const prevLabel = { day: 'the day before', week: 'last week', month: 'last month', year: 'last year' }[v];
    let a, b, c;
    if (v === 'day') {
      a = ['Sessions', String(stats.sessionCount)];
      b = ['Longest session', engine.formatDurationLabel(stats.longestSecs)];
      c = ['Of daily goal', `${Math.min(999, Math.round((stats.totalSecs / goalSecs()) * 100))}%`];
    } else {
      a = ['Active days', `${stats.activeDays} / ${stats.totalDaysCount}`];
      b = ['Best day', stats.bestDaySecs > 0 ? `${engine.formatDurationLabel(stats.bestDaySecs)}` : '0m'];
      c = ['Avg per study day', engine.formatDurationLabel(stats.avgPerActiveDay)];
    }
    return `<section class="fx-card fx-summary">
      <div class="fx-summary-main">
        <span class="fx-muted">Total focused time</span>
        <span class="fx-big">${engine.formatDurationLabel(stats.totalSecs)}</span>
        ${deltaChip(stats.deltaSecs, prevLabel)}
      </div>
      <div class="fx-summary-stats">
        ${[a, b, c].map(x => `<div class="fx-stat"><span class="fx-muted">${x[0]}</span><strong>${esc(x[1])}</strong></div>`).join('')}
      </div>
    </section>`;
  }

  function chartHtml(stats) {
    const engine = E(), charts = C();
    const v = uiState.view;
    const tKey = todayKey();
    const gSecs = goalSecs();
    let title = '', sub = '', body = '';

    if (v === 'day') {
      title = 'Focused time by hour';
      sub = '6 AM – 6 AM study day';
      const hr = new Array(24).fill(0);
      stats.periodSlices.forEach(sl => {
        let cur = sl.start, safety = 0;
        while (cur < sl.end && safety < 25) {
          safety++;
          const dt = new Date(cur);
          const h24 = dt.getHours();
          const nextH = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), h24 + 1, 0, 0, 0).getTime();
          const segEnd = Math.min(sl.end, nextH);
          hr[(h24 - 6 + 24) % 24] += Math.round((segEnd - cur) / 1000);
          cur = segEnd;
        }
      });
      const maxHr = Math.max(0, ...hr);
      body = charts.renderBarChartSvg(hr.map((secs, i) => {
        const h24 = (6 + i) % 24;
        return { label: engine.formatHourLabel(h24).replace(' ', ''), showLabel: i % 3 === 0, valSecs: secs, isBest: secs === maxHr && secs > 0, tooltip: `${engine.formatHourLabel(h24)}: ${engine.formatDurationLabel(secs)}` };
      }), { emptyText: 'Nothing logged on this day yet.' });
    } else if (v === 'week') {
      title = 'Focused time by day';
      sub = `Goal ${engine.formatDurationLabel(gSecs)}/day`;
      const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const daySecsArr = stats.period.dates.map((key) => stats.dayTotals.get(key) || 0);
      const goalHits = daySecsArr.filter((s) => s >= gSecs && s > 0).length;
      const activeCnt = daySecsArr.filter((s) => s > 0).length;
      const bestIdx = stats.bestDay ? stats.period.dates.indexOf(stats.bestDay) : -1;
      const bestLabel = bestIdx >= 0 && stats.bestDaySecs > 0
        ? `${names[bestIdx]} · ${engine.formatDurationLabel(stats.bestDaySecs)}`
        : '—';
      const avgSecs = activeCnt > 0 ? Math.round((stats.totalSecs || 0) / activeCnt) : 0;
      const weekLine = stats.totalSecs <= 0
        ? 'No focus sessions logged this week yet.'
        : goalHits >= 5
          ? `Strong week — ${goalHits}/7 days hit your ${engine.formatDurationLabel(gSecs)} goal.`
          : goalHits >= 1
            ? `${goalHits}/7 days met your goal · ${engine.formatDurationLabel(stats.totalSecs)} total across ${activeCnt} ${activeCnt === 1 ? 'day' : 'days'}.`
            : `${engine.formatDurationLabel(stats.totalSecs)} focused across ${activeCnt} active ${activeCnt === 1 ? 'day' : 'days'}.`;

      body = charts.renderBarChartSvg(stats.period.dates.map((key, i) => {
        const secs = stats.dayTotals.get(key) || 0;
        return { label: names[i], valSecs: secs, isBest: key === stats.bestDay && secs > 0, isToday: key === tKey, clickAction: 'focus-jump-day', clickVal: key, tooltip: `${names[i]} ${engine.formatPrettyDate(key)}: ${engine.formatDurationLabel(secs)}` };
      }), { goalSecs: gSecs, height: 300, maxBarWidth: 50, showTopLabels: true, emptyText: 'No study logged this week yet.' });

      const summaryHtml = `<div class="fx-week-summary">
        <div class="fx-ws-grid">
          <div class="fx-ws-item"><strong class="fx-ws-val">${esc(engine.formatDurationLabel(stats.totalSecs || 0))}</strong><span class="fx-ws-lbl">Total focused</span></div>
          <div class="fx-ws-item"><strong class="fx-ws-val">${esc(engine.formatDurationLabel(avgSecs))}</strong><span class="fx-ws-lbl">Avg / active day</span></div>
          <div class="fx-ws-item"><strong class="fx-ws-val">${goalHits} / 7</strong><span class="fx-ws-lbl">Goal days hit</span></div>
          <div class="fx-ws-item"><strong class="fx-ws-val">${esc(bestLabel)}</strong><span class="fx-ws-lbl">Best day</span></div>
        </div>
        <p class="fx-ws-note">${esc(weekLine)}</p>
      </div>`;
      return `<section class="fx-card"><div class="fx-card-hdr"><h3 class="fx-card-title">${title}</h3><span class="fx-muted">${sub}</span></div><div class="fx-chart-wrap">${body}</div>${summaryHtml}</section>`;
    } else if (v === 'month') {
      title = 'Focused time by day';
      sub = 'Click any bar to inspect day';
      body = charts.renderBarChartSvg(stats.period.dates.map((key, i) => {
        const secs = stats.dayTotals.get(key) || 0;
        return { label: String(i + 1), showLabel: i === 0 || (i + 1) % 5 === 0, valSecs: secs, isBest: key === stats.bestDay && secs > 0, isToday: key === tKey, clickAction: 'focus-jump-day', clickVal: key, tooltip: `${engine.formatPrettyDate(key)}: ${engine.formatDurationLabel(secs)}` };
      }), { goalSecs: gSecs, emptyText: 'No study logged this month yet.' });
    } else {
      title = 'Focused time by month';
      sub = 'Click any month to open';
      const mo = new Array(12).fill(0);
      stats.dayTotals.forEach((secs, key) => { mo[+key.slice(5, 7) - 1] += secs; });
      const best = Math.max(0, ...mo);
      body = charts.renderBarChartSvg(mo.map((secs, i) => ({ label: MONTHS[i], valSecs: secs, isBest: secs === best && secs > 0, clickAction: 'focus-pick-month-chart', clickVal: String(i), tooltip: `${MONTHS_FULL[i]}: ${engine.formatDurationLabel(secs)}` })), { showTopLabels: true, emptyText: `Nothing logged in ${uiState.year} yet.` });
    }
    return `<section class="fx-card"><div class="fx-card-hdr"><h3 class="fx-card-title">${title}</h3><span class="fx-muted">${sub}</span></div><div class="fx-chart-wrap">${body}</div></section>`;
  }

  function extraHtml(stats) {
    const engine = E(), charts = C();
    const v = uiState.view;
    const tKey = todayKey();
    const gSecs = goalSecs();

    if (v === 'day') {
      const rows = stats.sessions.length === 0
        ? `<div class="fx-empty">No sessions on this day. Use "Add past session" to log time you forgot to track.</div>`
        : stats.sessions.map(s => `
          <div class="fx-session" ${s.subjectId ? `data-subject="${esc(s.subjectId)}"` : ''}>
            <span class="focus-subj-dot ${s.subjectId ? '' : 'is-neutral'}"></span>
            <div class="fx-session-main"><div class="fx-session-title">${esc(subjName(s.subjectId))}${s.manual ? ' · manual' : ''}${s.history && s.history.length ? ' · edited' : ''}</div>
              <div class="fx-muted">${engine.formatTimeOfDay(s.start)} – ${engine.formatTimeOfDay(s.end)}</div></div>
            <span class="fx-session-dur">${engine.formatDurationLabel(s.secs)}</span>
            ${!s.isLive ? `<button type="button" class="fx-icon-btn" data-action="focus-open-edit-session" data-session-id="${esc(s.id)}" aria-label="Edit session">${ICONS.edit}</button>
              <button type="button" class="fx-icon-btn" data-action="focus-trash-session" data-session-id="${esc(s.id)}" aria-label="Move session to trash">${ICONS.trash}</button>` : '<span class="fx-live-pill">Live</span>'}
          </div>`).join('');
      return `<section class="fx-card"><div class="fx-card-hdr"><h3 class="fx-card-title">Sessions</h3>
        <button type="button" class="btn btn-sm" data-action="focus-open-add-session">${ICONS.plus}<span>Add past session</span></button></div><div class="fx-sessions-list">${rows}</div>${stats.sessions.length <= 2 ? outlinedArtStripHtml('sessions') : ''}</section>`;
    }

    if (v === 'month') {
      const { year, month } = stats.period;
      const firstDow = (new Date(year, month, 1).getDay() + 6) % 7;
      const cells = [];
      for (let i = 0; i < firstDow; i++) cells.push('<span class="fx-cal-pad"></span>');
      stats.period.dates.forEach((key, i) => {
        const secs = stats.dayTotals.get(key) || 0;
        const [cy, cm, cd] = key.split('-').map(Number);
        const isSun = new Date(cy, cm - 1, cd).getDay() === 0;
        const isRest = secs <= 0 && isSun && key <= tKey;
        const tip = isRest ? `${engine.formatPrettyDate(key)}: Day off (Sunday)` : `${engine.formatPrettyDate(key)}: ${engine.formatDurationLabel(secs)}`;
        cells.push(`<button type="button" class="fx-cal-cell is-big l${levelOf(secs)} ${key === tKey ? 'is-today' : ''} ${isRest ? 'is-rest' : ''}" data-action="focus-jump-day" data-date="${key}" ${key > tKey ? 'disabled' : ''}
          data-tooltip="${esc(tip)}"><span>${i + 1}</span>${secs > 0 ? `<em>${engine.formatDurationLabel(secs)}</em>` : (isRest ? '<em>Off</em>' : '')}</button>`);
      });
      return `<section class="fx-card"><div class="fx-card-hdr"><h3 class="fx-card-title">Calendar</h3>
        <span class="fx-legend">Less <i></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><i class="l5"></i> More</span></div>
        <div class="fx-cal is-big">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(x => `<span class="fx-cal-hdr">${x}</span>`).join('')}${cells.join('')}</div></section>`;
    }

    if (v === 'year') {
      return `<section class="fx-card"><div class="fx-card-hdr"><h3 class="fx-card-title">Year at a glance</h3>
        <span class="fx-legend">Less <i></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><i class="l5"></i> More</span></div>
        ${charts.renderYearGridHtml(uiState.year, stats.dayTotals, gSecs, tKey)}</section>`;
    }
    return '';
  }

  function subjectsHtml(stats) {
    const engine = E();
    const entries = Array.from(stats.subjectTotals.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6);
    if (entries.length === 0) return '';
    const total = Math.max(1, stats.totalSecs);
    return `<section class="fx-card"><div class="fx-card-hdr"><h3 class="fx-card-title">Subjects</h3><span class="fx-muted">Tap to filter</span></div>
      ${entries.map(([sk, secs]) => {
      const pct = Math.round((secs / total) * 100);
      return `<button type="button" class="fx-subj ${uiState.subjectFilter === sk ? 'is-active' : ''}" ${sk !== '__untagged__' ? `data-subject="${esc(sk)}"` : ''} data-action="focus-toggle-subject-filter" data-subject-id="${esc(sk)}">
          <span class="fx-subj-top"><span class="fx-subj-name"><span class="focus-subj-dot ${sk === '__untagged__' ? 'is-neutral' : ''}"></span>${esc(subjName(sk))}</span><span class="fx-muted">${engine.formatDurationLabel(secs)} · ${pct}%</span></span>
          <span class="fx-bar"><span class="fx-bar-fill fx-subj-fill" style="width:${pct}%"></span></span></button>`;
    }).join('')}${entries.length <= 3 ? outlinedArtStripHtml('subjects') : ''}</section>`;
  }

  function insightsPageHtml() {
    const engine = E();
    const stats = engine.computePeriodStats(uiState.view, anchorStr(), uiState.subjectFilter);
    const courses = (storeRef && Array.isArray(storeRef.courses)) ? storeRef.courses : [];
    const nextDisabled = isCurrentPeriod(stats);

    const tabs = ['day', 'week', 'month', 'year'].map(t => `<button type="button" class="fx-mode-btn ${uiState.view === t ? 'is-active' : ''}" data-action="focus-set-view" data-view="${t}" role="tab" aria-selected="${uiState.view === t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('');
    const filter = courses.length ? `<label class="fx-filter"><span class="sr-only">Filter by subject</span>
      <select data-change="focus-subject-filter" class="fx-select">
        <option value="">All subjects</option>
        ${courses.map(c => `<option value="${c.id}" ${String(uiState.subjectFilter) === String(c.id) ? 'selected' : ''}>${esc(subjAbbr(c.id))}</option>`).join('')}
      </select><span class="fx-filter-chev" aria-hidden="true">${ICONS.chevDown}</span></label>` : '';

    const summary = summaryHtml(stats);
    const chart = chartHtml(stats);
    const extra = extraHtml(stats);
    const subs = subjectsHtml(stats);

    let mainBody = '';
    if (uiState.view === 'week') {
      const pairCls = subs ? 'fx-insights-pair' : 'fx-insights-pair is-single';
      mainBody = `${summary}<div class="${pairCls}">${chart}${subs}</div>`;
    } else if (uiState.view === 'year') {
      const pairCls = subs ? 'fx-insights-pair' : 'fx-insights-pair is-single';
      mainBody = `${summary}${extra}<div class="${pairCls}">${chart}${subs}</div>`;
    } else {
      // Day and Month: 2-row bento so nothing ever overflows vertically
      const leftCol = subs ? `<div class="fx-insights-stack">${chart}${subs}</div>` : chart;
      mainBody = `${summary}<div class="fx-insights-pair fx-insights-bento">${leftCol}${extra}</div>`;
    }

    return `
      <div class="fx-toolbar">
        <div class="fx-mode fx-mode-4" role="tablist" aria-label="Range">${tabs}</div>
        <div class="fx-period">
          <button type="button" class="fx-icon-btn" data-action="focus-period-nav" data-dir="-1" aria-label="Previous ${uiState.view}">${ICONS.chevLeft}</button>
          <button type="button" class="fx-period-label" data-action="focus-open-rail">${esc(periodLabel(stats))}<span class="fx-period-caret">${ICONS.chevDown}</span></button>
          <button type="button" class="fx-icon-btn" data-action="focus-period-nav" data-dir="1" aria-label="Next ${uiState.view}" ${nextDisabled ? 'disabled' : ''}>${ICONS.chevRight}</button>
          <button type="button" class="btn btn-sm fx-today-btn" data-action="focus-period-today">Today</button>
        </div>
        <div class="fx-toolbar-actions">
          ${filter}
          <button type="button" class="btn btn-sm fx-report-btn" data-action="focus-open-report-card" title="Open printable weekly/monthly retrospective">Report card</button>
        </div>
      </div>
      <div class="fx-insights">
        <aside class="fx-rail ${uiState.railSheetOpen ? 'is-open' : ''}" id="fx-rail" aria-label="Jump to a date">
          <div class="fx-rail-sheet-hdr"><strong>Choose date</strong><button type="button" class="modal-close-btn" data-action="focus-close-rail" aria-label="Close">&times;</button></div>
          ${railHtml()}
          ${outlinedArtStripHtml('rail')}
        </aside>
        <div class="fx-main fx-main-${uiState.view}">
          ${mainBody}
        </div>
      </div>
      ${uiState.railSheetOpen ? '<div class="fx-scrim" data-action="focus-close-rail"></div>' : ''}`;
  }

  // =======================================================================
  // Header + page shell
  // =======================================================================
  function headerHtml(ledger, status) {
    const engine = E();
    const now = engine.getNowMs();
    const lastBk = ledger.settings.lastBackupAt || 0;
    const daysSince = lastBk > 0 ? Math.floor((now - lastBk) / 86400000) : null;
    const needsBackup = ledger.sessions.filter(s => !s.deletedAt).length >= 5 && (daysSince === null || daysSince >= 14);

    let notice = '';
    if (status.recoveredNotice) {
      notice = `<div class="focus-notice-banner is-info" role="status"><span>Restored your study ledger from backup (${esc(status.recoveredNotice.source)}).</span>
        <div class="focus-banner-actions"><button type="button" class="btn btn-sm btn-primary" data-action="focus-download-recovered">Download</button><button type="button" class="btn btn-sm" data-action="focus-dismiss-recovered">Dismiss</button></div></div>`;
    } else if (status.quotaWarning) {
      notice = `<div class="focus-notice-banner is-warn" role="alert"><span>Browser storage is nearly full. Download a backup file.</span>
        <button type="button" class="btn btn-sm btn-primary" data-action="focus-backup-json">Export now</button></div>`;
    }

    return `${notice}
      <div class="fx-head">
        <h1 class="fx-title">Study timer</h1>
        <div class="fx-mode fx-mode-nav" role="tablist" aria-label="Study timer sections">
          <button type="button" class="fx-mode-btn ${uiState.page === 'timer' ? 'is-active' : ''}" data-action="focus-set-page" data-page="timer" role="tab" aria-selected="${uiState.page === 'timer'}">Timer</button>
          <button type="button" class="fx-mode-btn ${uiState.page === 'insights' ? 'is-active' : ''}" data-action="focus-set-page" data-page="insights" role="tab" aria-selected="${uiState.page === 'insights'}">Insights</button>
        </div>
        <button type="button" class="fx-icon-btn fx-gear" data-action="focus-open-settings" title="${needsBackup ? 'Settings (backup recommended)' : 'Settings'}" aria-label="Timer settings">${ICONS.gear}${needsBackup && !notice ? '<span class="fx-gear-dot"></span>' : ''}</button>
      </div>`;
  }

  function renderPage(store, container) {
    if (store) storeRef = store;
    if (container) containerRef = container;
    if (!initialized) init(storeRef);
    if (!containerRef) return;

    const engine = E(), charts = C();
    const ledger = engine.getLedger();
    const status = engine.getStatus();

    // Always follow the Home page's daily theme
    const gi = (root.AppRender && root.AppRender.getDailyGradientInfo) ? root.AppRender.getDailyGradientInfo(storeRef) : null;
    if (gi && root.AppRender.applyDailyThemeVars) root.AppRender.applyDailyThemeVars(gi, [containerRef]);
    containerRef.setAttribute('data-palette', 'daily');

    containerRef.innerHTML = `
      ${charts.sharedDefsSvg()}
      <div class="fx-page ${uiState.page === 'timer' ? 'is-timer' : 'is-insights'}">
        ${headerHtml(ledger, status)}
        ${uiState.page === 'timer' ? `${nudgeHtml()}<div class="fx-timer-split">${timerPageHtml()}${renderConsistencyCard()}</div>` : insightsPageHtml()}
      </div>
      ${zenHtml(ledger)}`;

    if (uiState.page === 'timer') {
      const cs = document.getElementById('fx-cons-scroll');
      if (cs) {
        cs.scrollLeft = cs.scrollWidth;
        if (typeof requestAnimationFrame === 'function') {
          requestAnimationFrame(() => {
            const el = document.getElementById('fx-cons-scroll');
            if (el) el.scrollLeft = el.scrollWidth;
          });
        }
      }
    }
  }

  function renderIfActive() {
    if (containerRef && containerRef.classList.contains('active')) renderPage(storeRef, containerRef);
  }

  // =======================================================================
  // Sidebar badge
  // =======================================================================
  function badgeText() {
    const d = display();
    return E().formatMS(d.countdown ? d.secs : E().getRunningElapsedSecs());
  }
  function sidebarBadgeHtml(store) {
    if (store && !initialized) init(store);
    if (!E().getLedger().running) return `<span class="focus-sidebar-badge" id="focus-sidebar-badge" style="display:none;"></span>`;
    return `<span class="focus-sidebar-badge" id="focus-sidebar-badge"><span class="focus-live-dot" aria-hidden="true"></span><span class="btn-text-hide-collapse" id="focus-sidebar-badge-time">${badgeText()}</span></span>`;
  }
  function refreshBadge() {
    if (typeof document === 'undefined') return;
    const badge = document.getElementById('focus-sidebar-badge');
    if (!badge) return;
    if (!E().getLedger().running) { badge.style.display = 'none'; badge.innerHTML = ''; }
    else { badge.style.display = 'inline-flex'; badge.innerHTML = `<span class="focus-live-dot" aria-hidden="true"></span><span class="btn-text-hide-collapse" id="focus-sidebar-badge-time">${badgeText()}</span>`; }
  }

  // =======================================================================
  // Retrospective Report Card (Monthly & Weekly Printable Summary)
  // =======================================================================
  function buildRetrospectiveData(kind) {
    const engine = E();
    const viewKind = kind === 'week' ? 'week' : 'month';
    const stats = engine.computePeriodStats(viewKind, anchorStr(), null);
    const dates = stats.period.dates;
    const startStr = stats.period.start;
    const endStr = stats.period.end;
    const tKey = todayKey();
    const minActiveSecs = (engine.getLedger().settings.minActiveMins || 30) * 60;

    // 1. Longest streak within period (Sundays off don't break streaks)
    let longestStreak = 0, runStreak = 0;
    dates.forEach(d => {
      if (d > tKey) return;
      const [y, m, day] = d.split('-').map(Number);
      const isSun = new Date(y, m - 1, day).getDay() === 0;
      const secs = stats.dayTotals.get(d) || 0;
      if (secs >= minActiveSecs) {
        runStreak++;
        if (runStreak > longestStreak) longestStreak = runStreak;
      } else if (!isSun) {
        runStreak = 0;
      }
    });

    // 2. Best weekday (average across occurrences in period)
    const wkSum = new Array(7).fill(0);
    const wkCnt = new Array(7).fill(0);
    const WK_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    dates.forEach(d => {
      if (d > tKey) return;
      const [y, m, day] = d.split('-').map(Number);
      const dow = new Date(y, m - 1, day).getDay();
      wkSum[dow] += stats.dayTotals.get(d) || 0;
      wkCnt[dow]++;
    });
    let bestDow = -1, bestDowAvg = 0;
    for (let i = 0; i < 7; i++) {
      const avg = wkCnt[i] > 0 ? wkSum[i] / wkCnt[i] : 0;
      if (avg > bestDowAvg) { bestDowAvg = avg; bestDow = i; }
    }
    const WK_SHORT_MON = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const MON_TO_SUN_DOW = [1, 2, 3, 4, 5, 6, 0];
    const wkAvgsMonSun = MON_TO_SUN_DOW.map((dow, idx) => ({
      day: WK_SHORT_MON[idx],
      full: WK_FULL[dow],
      avgSecs: wkCnt[dow] > 0 ? Math.round(wkSum[dow] / wkCnt[dow]) : 0,
      isBest: dow === bestDow && bestDowAvg > 0
    }));
    const elapsedDays = Math.max(1, dates.filter(d => d <= tKey).length || dates.length);

    // 3. Lectures watched & chapters completed from storeRef
    let lecturesWatched = 0;
    const lecturesByCourse = {};
    const chaptersCompleted = [];
    const st = (storeRef && storeRef.state) ? storeRef.state : {};
    const lecDates = st.lecture_dates || {};
    for (const vid in lecDates) {
      const d = lecDates[vid];
      if (d && d >= startStr && d <= endStr) {
        lecturesWatched++;
        const vObj = storeRef.videoMap ? storeRef.videoMap.get(String(vid)) : null;
        const cId = vObj && (vObj.course_id || vObj.courseId);
        if (cId) {
          lecturesByCourse[cId] = (lecturesByCourse[cId] || 0) + 1;
        }
      }
    }

    const courses = (storeRef && Array.isArray(storeRef.courses)) ? storeRef.courses : [];
    const chProg = st.chapter_progress || {};
    courses.forEach(c => {
      const chs = Array.isArray(c.chapters) ? c.chapters : [];
      chs.forEach(ch => {
        if (ch.isSyllabus) return;
        const chKeyName = ch.originalName || ch.name;
        const p = (storeRef && typeof storeRef.getChapterData === 'function')
          ? storeRef.getChapterData(c.id, chKeyName)
          : (chProg[`${c.id}:::${chKeyName}`] || chProg[`${c.id}:::${ch.name}`]);
        let compDate = p && p.completed_date ? String(p.completed_date) : '';
        if (!compDate && storeRef && typeof storeRef.chapterStats === 'function') {
          const chSt = storeRef.chapterStats(c.id, chKeyName);
          if (chSt && chSt.isLecturesDone) {
            (ch.video_ids || []).forEach(vid => {
              const ld = lecDates[vid];
              if (ld && (!compDate || ld > compDate)) compDate = ld;
            });
          }
        }
        if (compDate && compDate >= startStr && compDate <= endStr) {
          chaptersCompleted.push({ courseId: c.id, abbr: subjAbbr(c.id), title: ch.name || ch.title || 'Chapter', date: compDate });
        }
      });
    });
    chaptersCompleted.sort((a, b) => a.date.localeCompare(b.date));

    // Pace target for this period (derived from lecture finish goal date or custom weekly target)
    const wp = (storeRef && typeof storeRef.getWeekProgress === 'function') ? storeRef.getWeekProgress() : null;
    const dailyLecTarget = (storeRef && typeof storeRef.getDailyLectureTarget === 'function') ? storeRef.getDailyLectureTarget() : 1.8;
    const weeklyTarget = wp ? wp.target : Math.ceil(dailyLecTarget * 7);
    const paceTarget = (wp && wp.isCustomTarget)
      ? (viewKind === 'week' ? weeklyTarget : Math.max(1, Math.round((weeklyTarget / 7) * dates.length)))
      : (viewKind === 'week' ? weeklyTarget : Math.max(1, Math.round(dailyLecTarget * dates.length)));

    // 4. Most-studied & neglected subjects
    const subEntries = Array.from(stats.subjectTotals.entries()).filter(([k]) => k !== '__untagged__').sort((a, b) => b[1] - a[1]);
    let mostStudied = subEntries.length ? { name: subjName(subEntries[0][0]), secs: subEntries[0][1], note: engine.formatDurationLabel(subEntries[0][1]) } : null;
    if (!mostStudied) {
      const lecRank = Object.entries(lecturesByCourse).sort((a, b) => b[1] - a[1]);
      if (lecRank.length) mostStudied = { name: subjName(lecRank[0][0]), secs: 0, note: `${lecRank[0][1]} lectures` };
    }

    const neglected = [];
    courses.forEach(c => {
      const cStats = (storeRef && typeof storeRef.courseStats === 'function') ? storeRef.courseStats(c.id) : null;
      if (cStats && cStats.percent >= 100) return;
      const tSecs = stats.subjectTotals.get(String(c.id)) || 0;
      const lCnt = lecturesByCourse[c.id] || 0;
      if (tSecs === 0 && lCnt === 0) neglected.push(subjAbbr(c.id));
    });

    const title = viewKind === 'week'
      ? `Weekly retrospective · ${engine.formatPrettyDate(startStr)} – ${engine.formatPrettyDate(endStr)}, ${startStr.slice(0, 4)}`
      : `Monthly retrospective · ${MONTHS_FULL[uiState.month]} ${uiState.year}`;

    return {
      kind: viewKind,
      title,
      todayKey: tKey,
      stats,
      longestStreak,
      bestWeekday: bestDow >= 0 ? `${WK_FULL[bestDow]} (${engine.formatDurationLabel(bestDowAvg)} avg)` : 'No sessions yet',
      wkAvgsMonSun,
      elapsedDays,
      lecturesWatched,
      lecturesByCourse,
      paceTarget,
      dailyLecTarget: Number(dailyLecTarget.toFixed(2)),
      mostStudied,
      neglected,
      chaptersCompleted,
      goalHitDays: stats.goalHitDays || 0
    };
  }

  function openReportCard(kind, slideDir) {
    const engine = E();
    const rc = root.AppReportCard;
    if (!rc || typeof rc.openReportCard !== 'function') return;
    const r = buildRetrospectiveData(kind || (uiState.view === 'week' ? 'week' : 'month'));
    const gSecs = goalSecs();
    const periodName = r.kind === 'week'
      ? `${engine.formatPrettyDate(r.stats.period.start)} – ${engine.formatPrettyDate(r.stats.period.end)}, ${r.stats.period.start.slice(0, 4)}`
      : `${MONTHS_FULL[uiState.month]} ${uiState.year}`;
    const gi = (root.AppRender && root.AppRender.getDailyGradientInfo) ? root.AppRender.getDailyGradientInfo(storeRef) : null;
    const themeVars = gi
      ? `--home-pri:${gi.pri};--home-on:${gi.on};--home-ink:${gi.ink};--home-tint:${gi.tint};--home-line:${gi.line};`
      : '';
    const userName = (N() && N().FOCUS_USER_NAME) || 'Nandini';

    rc.openReportCard({
      r,
      engine,
      gSecs,
      periodName,
      userName,
      themeVars,
      icons: ICONS,
      subjName,
      openModal,
      isCurrentPeriod,
      slideDir: slideDir || 0
    });
  }

  // =======================================================================
  // Modals (unchanged behaviour from v1, palette option removed)
  // =======================================================================
  function closeModal() {
    if (root.AppReportCard && typeof root.AppReportCard.cleanup === 'function') {
      root.AppReportCard.cleanup(true);
    }
    const mc = document.getElementById('modal-container');
    if (mc) mc.innerHTML = '';
    gapOpen = false;
  }
  function openModal(title, body, footer, cardClass) {
    const mc = document.getElementById('modal-container');
    if (!mc) return;
    const cls = cardClass ? `modal-card ${cardClass}` : 'modal-card';
    mc.innerHTML = `<div class="modal-backdrop"><div class="${cls}"><div class="modal-header"><span class="modal-title">${esc(title)}</span>
      <button type="button" class="modal-close-btn" data-action="close-modal" aria-label="Close dialog">&times;</button></div>
      <div class="modal-body">${body}</div>${footer ? `<div class="modal-footer focus-modal-footer">${footer}</div>` : ''}</div></div>`;
  }

  function openSettings() {
    const engine = E();
    const s = engine.getLedger().settings;
    const status = engine.getStatus();
    const trashed = engine.getTrashedSessions();
    const trashHtml = trashed.length === 0 ? '<div class="focus-muted-12">Trash is empty.</div>' : trashed.map(t => `
      <div class="focus-trash-row"><div><strong>${esc(subjName(t.subjectId))}</strong><div class="focus-muted-12">${engine.formatPrettyDate(engine.studyDateKey(t.start))} · ${engine.formatDurationLabel(t.secs)}</div></div>
      <button type="button" class="btn btn-sm" data-action="focus-restore-session" data-session-id="${esc(t.id)}">Restore</button></div>`).join('');
    const fs = typeof window !== 'undefined' && typeof window.showSaveFilePicker === 'function';
    openModal('Study timer settings', `<div class="focus-settings-form">
      <div class="focus-settings-row2">
        <label class="focus-field"><span>Daily goal (minutes)</span><input type="number" id="focus-set-goal" class="input-text" min="15" max="960" value="${s.dailyGoalMins}"></label>
        <label class="focus-field"><span>Min active day (minutes)</span><input type="number" id="focus-set-minactive" class="input-text" min="5" max="240" value="${s.minActiveMins}"></label>
      </div>
      <label class="focus-field"><span>Break reminder (minutes, 0 = off)</span><input type="number" id="focus-set-break" class="input-text" min="0" max="240" value="${s.breakNudgeMins}"></label>
      <label class="focus-check-inline"><input type="checkbox" id="focus-set-sound" ${s.sound ? 'checked' : ''}><span>Chime on break reminder and daily goal</span></label>
      <div class="focus-muted-12">Colours follow the Home page theme of the day. Storage protected: <strong>${status.storageProtected}</strong>.</div>
      <div class="focus-settings-io">
        <button type="button" class="btn btn-sm" data-action="focus-backup-json">Export JSON backup</button>
        <button type="button" class="btn btn-sm" data-action="focus-export-csv">Export CSV</button>
        <button type="button" class="btn btn-sm" data-action="focus-trigger-import">Import (merge JSON/CSV)</button>
        ${fs ? `<button type="button" class="btn btn-sm" data-action="focus-setup-autosave">${status.hasFsHandle ? 'Auto-backup active' : 'Auto-save backup file'}</button>` : ''}
        <input type="file" id="focus-import-file" accept=".json,.csv" style="display:none;">
      </div>
      <div class="focus-trash-box"><div class="focus-muted-12" style="font-weight:600;color:var(--text);">Trash (${trashed.length})</div><div class="focus-trash-list">${trashHtml}</div></div>
    </div>`, `<button type="button" class="btn" data-action="close-modal">Cancel</button><button type="button" class="btn btn-primary" data-action="focus-save-settings">Save settings</button>`);
  }

  function openAddEdit(sess) {
    const engine = E();
    const isEdit = Boolean(sess);
    const courses = (storeRef && Array.isArray(storeRef.courses)) ? storeRef.courses : [];
    const curDate = isEdit ? engine.formatLocalYYYYMMDD(new Date(sess.start)) : anchorStr();
    const st = isEdit ? new Date(sess.start) : null;
    const curTime = isEdit ? `${String(st.getHours()).padStart(2, '0')}:${String(st.getMinutes()).padStart(2, '0')}` : '09:00';
    const curMins = isEdit ? Math.max(1, Math.round(sess.secs / 60)) : 45;
    const curSubj = isEdit ? (sess.subjectId || '') : (engine.getLedger().lastSubjectId || '');
    const opts = `<option value="">No subject</option>` + courses.map(c => `<option value="${c.id}" ${String(curSubj) === String(c.id) ? 'selected' : ''}>${esc(subjName(c.id))}</option>`).join('');
    openModal(isEdit ? 'Edit study session' : 'Add past study session', `<div class="focus-settings-form">
      <label class="focus-field"><span>Date</span><input type="date" id="focus-man-date" class="input-text" value="${curDate}"></label>
      <label class="focus-field"><span>Start time</span><input type="time" id="focus-man-time" class="input-text" value="${curTime}"></label>
      <label class="focus-field"><span>Duration (minutes)</span><input type="number" id="focus-man-mins" class="input-text" min="1" max="720" value="${curMins}"></label>
      <label class="focus-field"><span>Subject</span><select id="focus-man-subj" class="input-text">${opts}</select></label></div>`,
      `<button type="button" class="btn" data-action="close-modal">Cancel</button>
       <button type="button" class="btn btn-primary" data-action="${isEdit ? 'focus-save-edit' : 'focus-save-manual'}" ${isEdit ? `data-session-id="${esc(sess.id)}"` : ''}>${isEdit ? 'Save changes' : 'Add session'}</button>`);
  }

  function openGapModal(gapMs) {
    if (gapOpen || !E().getLedger().running) return;
    gapOpen = true;
    openModal('Timer was running while closed', `<p style="font-size:14px;">Your timer was running while the page was closed (last activity ${Math.round(gapMs / 60000)} minutes ago). How should this session be recorded?</p>`,
      `<button type="button" class="btn" data-action="focus-gap-choice" data-choice="lastBeat">Count until last activity</button><button type="button" class="btn btn-primary" data-action="focus-gap-choice" data-choice="whole">Count the whole gap</button>`);
  }

  // =======================================================================
  // 1 second ticker
  // =======================================================================
  function tick() {
    const engine = E();
    const ledger = engine.getLedger();
    const now = engine.getNowMs();

    // Countdown completion (also catches a countdown that finished while the tab slept)
    if (cd.mode === 'countdown' && cd.active) {
      if (!ledger.running) { cd.active = null; saveCd(); }
      else if (now >= cd.active.endsAt) { finishCountdown(); return; }
    }

    if (typeof document !== 'undefined') {
      if (ledger.running) {
        const d = display();
        document.title = `${engine.formatMS(d.countdown ? d.secs : engine.getRunningElapsedSecs())} · Focus`;
      } else if (document.title.endsWith('· Focus')) document.title = origTitle;
    }

    if (ledger.running) {
      beatCounter++;
      if (beatCounter >= 15) { beatCounter = 0; ledger.lastBeat = now; engine.save(); }
      consBeatCounter++;
      if (consBeatCounter >= 60) { consBeatCounter = 0; updateConsistencyTodayCell(); }
      const runSecs = engine.getRunningElapsedSecs();
      const nudge = ledger.settings.breakNudgeMins || 0;
      if (nudge > 0) {
        const bucket = Math.floor(runSecs / (nudge * 60));
        if (bucket > 0 && bucket !== lastBreakBucket) {
          lastBreakBucket = bucket;
          toast(`Nandini, ${bucket * nudge} minutes in. Stretch for 5.`);
          chime();
        }
      }
      if (runSecs >= engine.LONG_RUN_CAP_SECS && lastLongRunId !== ledger.running.id) {
        lastLongRunId = ledger.running.id;
        openModal('12 hour session check', '<p style="font-size:14px;">This session has passed 12 hours. Bank it now or keep running?</p>',
          `<button type="button" class="btn" data-action="close-modal">Keep running</button><button type="button" class="btn btn-primary" data-action="focus-bank-now">Bank session now</button>`);
      }
    }

    if (typeof document === 'undefined') return;
    const sb = document.getElementById('focus-sidebar-badge-time');
    if (sb && ledger.running) { const t = badgeText(); if (sb.textContent !== t) sb.textContent = t; }

    if (containerRef && containerRef.classList.contains('active')) {
      patchTimerDom(false);
      if (uiState.zenOpen) {
        const d = display();
        const z = document.getElementById('focus-zen-digits');
        const t = digitsText(d.secs);
        if (z && z.textContent !== t) z.textContent = t;
      }
      const tk = todayKey();
      if (ledger.running && engine.getTodaySecs() >= goalSecs() && goalCelebratedFor !== tk) {
        goalCelebratedFor = tk;
        toast('Nandini, daily goal reached. Beautiful work.');
        chime();
        renderIfActive();
      }
    }
  }

  // =======================================================================
  // Events
  // =======================================================================
  function navigatePeriod(dir) {
    const engine = E();
    const a = anchorStr();
    const v = uiState.view;
    if (v === 'day') setAnchor(engine.addDaysStr(a, dir));
    else if (v === 'week') setAnchor(engine.addDaysStr(a, dir * 7));
    else if (v === 'month') { const dt = new Date(uiState.year, uiState.month + dir, 1); setAnchor(dk(dt.getFullYear(), dt.getMonth(), 1)); }
    else { uiState.year += dir; uiState.railYear = uiState.year; uiState.day = 1; uiState.month = Math.min(uiState.month, 11); }
    // never browse into the future
    const t = todayKey();
    if (anchorStr() > t && v !== 'year') syncToday();
    if (v === 'year' && uiState.year > +t.slice(0, 4)) { uiState.year = +t.slice(0, 4); uiState.railYear = uiState.year; }
  }

  function wireEvents() {
    if (typeof document === 'undefined') return;

    document.addEventListener('click', (e) => {
      // Handle close-modal: Cancel buttons, ✕ header button, and backdrop click
      const closeBtn = e.target && e.target.closest('[data-action="close-modal"]');
      if (closeBtn) { gapOpen = false; closeModal(); return; }
      if (e.target && e.target.classList?.contains('modal-backdrop')) { gapOpen = false; closeModal(); return; }

      const btn = e.target.closest('[data-action^="focus-"]');
      if (!btn) {
        if (uiState.subjectPopoverOpen && !e.target.closest('.focus-subj-picker-wrap')) { uiState.subjectPopoverOpen = false; renderIfActive(); }
        return;
      }
      if (btn.disabled) return;
      const engine = E();
      const ledger = engine.getLedger();
      const a = btn.getAttribute('data-action');
      const attr = (n) => btn.getAttribute(n);

      switch (a) {
        case 'focus-set-page': {
          const p = attr('data-page') === 'insights' ? 'insights' : 'timer';
          if (uiState.page !== p) { uiState.page = p; lsSet(PAGE_KEY, p); uiState.railSheetOpen = false; renderIfActive(); }
          return;
        }
        case 'focus-toggle-timer': toggleTimer(); return;
        case 'focus-reset-countdown': resetCountdown(); return;
        case 'focus-set-mode': {
          const m = attr('data-mode') === 'countdown' ? 'countdown' : 'stopwatch';
          if (!ledger.running && cd.pausedRemaining == null) { cd.mode = m; saveCd(); renderIfActive(); }
          return;
        }
        case 'focus-set-preset': cd.mins = parseInt(attr('data-mins'), 10) || 25; uiState.customOpen = false; saveCd(); renderIfActive(); return;
        case 'focus-open-custom': uiState.customOpen = true; renderIfActive(); setTimeout(() => { const i = document.getElementById('fx-custom-mins'); if (i) i.focus(); }, 0); return;
        case 'focus-apply-custom': {
          const v = parseInt((document.getElementById('fx-custom-mins') || {}).value, 10);
          if (v >= 1 && v <= 240) { cd.mins = v; saveCd(); uiState.customOpen = false; renderIfActive(); }
          else toast('Enter between 1 and 240 minutes');
          return;
        }
        case 'focus-toggle-subject-popover': uiState.subjectPopoverOpen = !uiState.subjectPopoverOpen; renderIfActive(); return;
        case 'focus-close-subject-popover': uiState.subjectPopoverOpen = false; renderIfActive(); return;
        case 'focus-pick-subject': {
          const sid = attr('data-subject-id') || null;
          ledger.lastSubjectId = sid;
          if (ledger.running) ledger.running.subjectId = sid;
          engine.save(); uiState.subjectPopoverOpen = false; renderIfActive(); return;
        }
        case 'focus-enter-zen': uiState.zenOpen = true; renderIfActive(); return;
        case 'focus-exit-zen': uiState.zenOpen = false; document.body.style.cursor = ''; renderIfActive(); return;
        case 'focus-open-settings': openSettings(); return;
        case 'focus-open-add-session': openAddEdit(null); return;
        case 'focus-open-edit-session': { const s = ledger.sessions.find(x => x.id === attr('data-session-id')); if (s) openAddEdit(s); return; }
        case 'focus-save-manual':
        case 'focus-save-edit': {
          const v = (id, d) => (document.getElementById(id) || {}).value || d;
          const payload = { dateStr: v('focus-man-date', anchorStr()), timeStr: v('focus-man-time', '09:00'), mins: v('focus-man-mins', 45), subjectId: v('focus-man-subj', '') || null };
          if (a === 'focus-save-edit') { engine.editSession(attr('data-session-id'), payload); toast('Session updated'); }
          else { engine.addManualSession(payload); toast('Session added'); }
          closeModal(); renderIfActive(); return;
        }
        case 'focus-trash-session': engine.moveToTrash(attr('data-session-id')); toast('Moved to trash (restore in Settings)'); renderIfActive(); return;
        case 'focus-restore-session': engine.restoreFromTrash(attr('data-session-id')); openSettings(); toast('Session restored'); renderIfActive(); return;
        case 'focus-save-settings': {
          const n = (id) => parseInt((document.getElementById(id) || {}).value, 10);
          ledger.settings.dailyGoalMins = Math.max(15, Math.min(960, n('focus-set-goal') || 240));
          ledger.settings.minActiveMins = Math.max(5, Math.min(240, n('focus-set-minactive') || 30));
          ledger.settings.breakNudgeMins = Math.max(0, Math.min(240, n('focus-set-break') || 0));
          ledger.settings.palette = 'daily';
          ledger.settings.sound = Boolean((document.getElementById('focus-set-sound') || {}).checked);
          engine.save(); closeModal(); toast('Settings saved'); renderIfActive(); return;
        }
        case 'focus-backup-json':
          ledger.settings.lastBackupAt = engine.getNowMs(); engine.save();
          download(`study_timer_backup_${todayKey()}.json`, engine.buildBackupJsonString(), 'application/json');
          uiState.backupBannerDismissed = true; renderIfActive(); return;
        case 'focus-export-csv': download(`study_timer_sessions_${todayKey()}.csv`, engine.buildCsvString(), 'text/csv'); return;
        case 'focus-download-recovered': download(`study_timer_recovered_${todayKey()}.json`, engine.buildBackupJsonString(), 'application/json'); return;
        case 'focus-dismiss-recovered': engine.clearRecoveredNotice(); renderIfActive(); return;
        case 'focus-setup-autosave':
          if (window.showSaveFilePicker) window.showSaveFilePicker({ suggestedName: 'study_timer_auto_backup.json' }).then(h => { engine.setFsFileHandle(h); openSettings(); toast('Auto-backup file linked'); }).catch(() => { });
          return;
        case 'focus-trigger-import': {
          const inp = document.getElementById('focus-import-file');
          if (inp) {
            inp.onchange = (ev) => {
              const f = ev.target.files && ev.target.files[0];
              if (!f) return;
              const reader = new FileReader();
              reader.onload = () => {
                try {
                  pendingImport = engine.previewImport(String(reader.result), f.name.toLowerCase().endsWith('.csv'));
                  openModal('Confirm study data merge', `<p style="font-size:14px;">Import will add <strong>${pendingImport.addedCount}</strong> new sessions and skip <strong>${pendingImport.skippedCount}</strong> duplicates. Existing sessions are never overwritten.</p>`,
                    `<button type="button" class="btn" data-action="close-modal">Cancel</button><button type="button" class="btn btn-primary" data-action="focus-commit-import">Merge ${pendingImport.addedCount} sessions</button>`);
                } catch (err) { toast('Could not parse import file'); }
              };
              reader.readAsText(f);
            };
            inp.click();
          }
          return;
        }
        case 'focus-commit-import':
          if (pendingImport) { const c = engine.commitImport(pendingImport); pendingImport = null; closeModal(); toast(`Merged ${c} new sessions`); renderIfActive(); }
          return;

        // ---- insights navigation ----
        case 'focus-set-view': uiState.view = attr('data-view') || 'day'; uiState.railYear = uiState.year; uiState.railMonth = uiState.month; renderIfActive(); return;
        case 'focus-period-today': syncToday(); renderIfActive(); return;
        case 'focus-period-nav': navigatePeriod(parseInt(attr('data-dir'), 10) || 0); renderIfActive(); return;
        case 'focus-open-rail': uiState.railSheetOpen = true; renderIfActive(); return;
        case 'focus-close-rail': uiState.railSheetOpen = false; renderIfActive(); return;
        case 'focus-rail-month-prev':
        case 'focus-rail-month-next': {
          const dir = a.endsWith('prev') ? -1 : 1;
          const dt = new Date(uiState.railYear, uiState.railMonth + dir, 1);
          uiState.railYear = dt.getFullYear(); uiState.railMonth = dt.getMonth(); renderIfActive(); return;
        }
        case 'focus-rail-year-prev': uiState.railYear--; renderIfActive(); return;
        case 'focus-rail-year-next': uiState.railYear++; renderIfActive(); return;
        case 'focus-pick-day': setAnchor(attr('data-date')); uiState.view = 'day'; uiState.railSheetOpen = false; renderIfActive(); return;
        case 'focus-pick-week': setAnchor(attr('data-date')); uiState.view = 'week'; uiState.railSheetOpen = false; renderIfActive(); return;
        case 'focus-pick-month': {
          const m = parseInt(attr('data-month'), 10) || 0;
          uiState.year = uiState.railYear; uiState.month = m; uiState.day = 1; uiState.view = 'month'; uiState.railSheetOpen = false; renderIfActive(); return;
        }
        case 'focus-pick-month-chart': {
          uiState.month = parseInt(attr('data-date'), 10) || 0; uiState.day = 1; uiState.railMonth = uiState.month; uiState.view = 'month'; renderIfActive(); return;
        }
        case 'focus-pick-year': uiState.year = parseInt(attr('data-year'), 10) || uiState.year; uiState.railYear = uiState.year; uiState.view = 'year'; uiState.railSheetOpen = false; renderIfActive(); return;
        case 'focus-jump-day': setAnchor(attr('data-date')); uiState.view = 'day'; renderIfActive(); return;
        case 'focus-consistency-open-day': {
          const dStr = attr('data-date');
          if (dStr) { setAnchor(dStr); uiState.view = 'day'; uiState.page = 'insights'; lsSet(PAGE_KEY, 'insights'); uiState.railSheetOpen = false; renderIfActive(); }
          return;
        }
        case 'focus-toggle-subject-filter': { const sid = attr('data-subject-id'); uiState.subjectFilter = (uiState.subjectFilter === sid) ? null : sid; renderIfActive(); return; }
        case 'focus-dismiss-burnout': uiState.burnoutDismissed = true; renderIfActive(); return;
        case 'focus-open-report-card': openReportCard(uiState.view === 'week' ? 'week' : 'month'); return;
        case 'focus-report-mode': {
          const k = attr('data-kind') === 'week' ? 'week' : 'month';
          if (root.AppReportCard && typeof root.AppReportCard.handleMode === 'function' && root.AppReportCard.handleMode(k)) return;
          uiState.view = k; openReportCard(k); renderIfActive(); return;
        }
        case 'focus-report-nav': {
          const k = attr('data-kind') === 'week' ? 'week' : 'month';
          const dir = parseInt(attr('data-dir'), 10) || 0;
          if (root.AppReportCard && typeof root.AppReportCard.handleNav === 'function' && root.AppReportCard.handleNav(k, dir)) return;
          uiState.view = k;
          navigatePeriod(dir);
          openReportCard(k, dir); renderIfActive(); return;
        }
        case 'focus-report-chart-mode': {
          if (root.AppReportCard && typeof root.AppReportCard.toggleChartMode === 'function') {
            root.AppReportCard.toggleChartMode(attr('data-mode'));
          }
          return;
        }
        case 'focus-report-celebrate': {
          const sheet = document.getElementById('fx-report-sheet');
          if (sheet && root.AppReportCard) {
            const seal = sheet.querySelector('.rc2-stamp-stage');
            if (seal) {
              seal.classList.remove('is-restamp');
              void seal.offsetWidth;
              seal.classList.add('is-restamp');
            }
            const kindNow = sheet.getAttribute('data-kind') === 'week' ? 'week' : 'month';
            root.AppReportCard.fireCelebration(kindNow, sheet, btn);
            chime(false);
          }
          return;
        }
        case 'focus-report-sticker': {
          btn.classList.remove('is-wiggling');
          void btn.offsetWidth;
          btn.classList.add('is-wiggling');
          const earned = attr('data-earned') === '1';
          const stTitle = attr('data-title') || 'Sticker';
          const stDesc = attr('data-desc') || '';
          if (earned) {
            const sheet = document.getElementById('fx-report-sheet');
            if (sheet && root.AppReportCard) root.AppReportCard.fireCelebration('week', sheet, btn);
            toast(`${stTitle} unlocked!`);
          } else {
            toast(`To unlock ${stTitle}: ${stDesc}`);
          }
          return;
        }
        case 'focus-print-report': if (typeof window !== 'undefined' && window.print) window.print(); return;
        case 'focus-bank-now': closeModal(); stopAction({}); refreshBadge(); renderIfActive(); return;
        case 'focus-gap-choice': {
          const beat = ledger.lastBeat || engine.getNowMs();
          closeModal();
          if (attr('data-choice') === 'lastBeat') { cd.active = null; saveCd(); engine.stopFocus({ overrideEndMs: beat }); }
          else { ledger.lastBeat = engine.getNowMs(); engine.save(); }
          refreshBadge(); renderIfActive(); return;
        }
        default: return;
      }
    });

    document.addEventListener('change', (e) => {
      const el = e.target.closest && e.target.closest('[data-change="focus-subject-filter"]');
      if (el) { uiState.subjectFilter = el.value || null; renderIfActive(); }
    });

    document.addEventListener('keydown', (e) => {
      if (!containerRef || !containerRef.classList.contains('active')) return;
      const modal = document.getElementById('modal-container');
      const hasModal = modal && modal.innerHTML.trim() !== '';
      if (e.key === 'Escape') {
        if (uiState.zenOpen) { uiState.zenOpen = false; document.body.style.cursor = ''; renderIfActive(); return; }
        if (uiState.railSheetOpen) { uiState.railSheetOpen = false; renderIfActive(); return; }
      }
      if (hasModal || document.querySelector('.celebrate-overlay')) return;
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (e.key === 'Enter' && document.activeElement && document.activeElement.id === 'fx-custom-mins') {
        e.preventDefault();
        const b = containerRef.querySelector('[data-action="focus-apply-custom"]'); if (b) b.click();
        return;
      }
      if (isFocusActive() && e.code === 'Space' && uiState.page === 'timer' && !e.ctrlKey && !e.metaKey && !e.altKey && !['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(tag)) {
        e.preventDefault(); toggleTimer();
      }
    });

    document.addEventListener('mousemove', () => {
      if (!uiState.zenOpen) return;
      document.body.style.cursor = '';
      if (zenIdle) clearTimeout(zenIdle);
      zenIdle = setTimeout(() => { if (uiState.zenOpen) document.body.style.cursor = 'none'; }, 3000);
    });

    document.addEventListener('mouseover', (e) => {
      const tgt = e.target.closest('[data-tooltip]');
      if (!tgt || !containerRef || !containerRef.contains(tgt)) { if (activeTip) { activeTip.remove(); activeTip = null; } return; }
      const txt = tgt.getAttribute('data-tooltip');
      if (!txt) return;
      if (!activeTip) { activeTip = document.createElement('div'); activeTip.className = 'focus-floating-tooltip'; document.body.appendChild(activeTip); }
      activeTip.textContent = txt;
      const r = tgt.getBoundingClientRect();
      activeTip.style.left = `${Math.max(16, Math.min(window.innerWidth - 220, r.left + r.width / 2))}px`;
      activeTip.style.top = `${Math.max(8, r.top - 36)}px`;
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        const l = E().getLedger();
        if (l.running) { l.lastBeat = E().getNowMs(); E().save(); }
      } else {
        tick();
      }
    });

    if (typeof window !== 'undefined') {
      const flushRunning = () => {
        const l = E().getLedger();
        if (l.running) { l.lastBeat = E().getNowMs(); E().save(); }
      };
      window.addEventListener('beforeunload', flushRunning);
      window.addEventListener('pagehide', flushRunning);
      window.addEventListener('storage', (ev) => {
        if (ev.key === E().getActiveStorageKey() && ev.newValue) {
          E().load(() => { refreshBadge(); renderIfActive(); });
          refreshBadge(); renderIfActive();
        }
      });
    }
  }

  function backfill2026GreenDays(store) {
    if (!store || typeof store.getActivityMap !== 'function') return;
    const engine = E();
    const uid = (typeof root !== 'undefined' && root.GATE_ACTIVE_USER_ID) ? String(root.GATE_ACTIVE_USER_ID) : '';
    const cloudUser = (root.AppCloudSync && typeof root.AppCloudSync.getUser === 'function') ? root.AppCloudSync.getUser() : null;
    const cloudEmail = cloudUser && cloudUser.email ? String(cloudUser.email).toLowerCase() : '';
    // Only backfill legacy 2026 study blocks in offline/demo mode or for the original owner account
    if (uid && cloudEmail && cloudEmail !== 'anandini18git@gmail.com' && !engine.isDemoMode()) return;

    const baseFlagKey = engine.isDemoMode() ? 'gate_focus_backfill_2026_demo_v1' : 'gate_focus_backfill_2026_v1';
    const flagKey = (uid && !engine.isDemoMode()) ? `${baseFlagKey}::${uid}` : baseFlagKey;
    if (lsGet(flagKey) === '1') return;

    const actMap = store.getActivityMap() || {};
    const TARGETS = [
      { month: '2026-09', totalSecs: 110 * 3600 + 11 * 60 },
      { month: '2026-10', totalSecs: 86 * 3600 + 33 * 60 },
      { month: '2026-11', totalSecs: 70 * 3600 + 19 * 60, maxDay: '2026-11-24' }
    ];

    const existingByDay = {};
    engine.getAllSlices(false, null).forEach(sl => {
      existingByDay[sl.dateKey] = (existingByDay[sl.dateKey] || 0) + sl.secs;
    });

    function seededRand(seed) {
      let s = seed | 0;
      return () => {
        s = (s * 1664525 + 1013904223) & 0xffffffff;
        return (s >>> 0) / 0xffffffff;
      };
    }

    let anyGreen = false;
    const newSessions = [];

    TARGETS.forEach(({ month, totalSecs, maxDay }) => {
      const greenDays = Object.keys(actMap).filter(d =>
        actMap[d] === true && d.startsWith(month) && (!maxDay || d <= maxDay)
      ).sort();
      if (greenDays.length === 0) return;
      anyGreen = true;

      const existingMonthSecs = Object.keys(existingByDay)
        .filter(d => d.startsWith(month) && (!maxDay || d <= maxDay))
        .reduce((acc, d) => acc + existingByDay[d], 0);
      const remSecs = Math.max(0, totalSecs - existingMonthSecs);
      if (remSecs < 60) return;

      const freeDays = greenDays.filter(d => !(existingByDay[d] > 0));
      const targetDays = freeDays.length > 0 ? freeDays : greenDays;
      const rand = seededRand(parseInt(month.replace(/-/g, ''), 10));

      const weights = targetDays.map(() => 0.55 + rand() * 0.9);
      const wSum = weights.reduce((a, b) => a + b, 0);
      const perDay = weights.map(w => Math.max(60, Math.floor((w / wSum) * remSecs)));
      let diff = remSecs - perDay.reduce((a, b) => a + b, 0);
      for (let i = 0; diff !== 0; i = (i + 1) % perDay.length) {
        if (diff > 0) { perDay[i]++; diff--; }
        else if (perDay[i] > 60) { perDay[i]--; diff++; }
      }

      targetDays.forEach((dStr, idx) => {
        const daySecs = perDay[idx];
        const dayStart = engine.studyDayStartMs(dStr); // 6:00 AM local
        const parts = daySecs > 9000 ? [Math.round(daySecs * (0.42 + rand() * 0.2)), 0] : [daySecs];
        if (parts.length === 2) parts[1] = daySecs - parts[0];

        parts.forEach((pSecs, pIdx) => {
          if (pSecs <= 0) return;
          const offsetHrs = pIdx === 0 ? (1.5 + rand() * 2.5) : (7.5 + rand() * 2.5);
          const start = dayStart + Math.round(offsetHrs * 3600 * 1000);
          const end = start + pSecs * 1000;
          newSessions.push({
            id: `bf26_${dStr.replace(/-/g, '')}_${pIdx}`,
            start,
            end,
            secs: pSecs,
            subjectId: null,
            manual: true,
            deletedAt: null,
            history: []
          });
        });
      });
    });

    if (newSessions.length > 0) engine.commitImport({ newSessions });
    if (anyGreen) lsSet(flagKey, '1');
  }

  function init(store) {
    const engine = E();
    if (store) { storeRef = store; engine.setStoreRef(store); }
    if (initialized) return;
    initialized = true;

    syncToday();
    engine.load(() => {
      backfill2026GreenDays(storeRef);
      refreshBadge();
      renderIfActive();
    });
    backfill2026GreenDays(storeRef);
    wireEvents();

    const ledger = engine.getLedger();
    const now = engine.getNowMs();

    // A countdown that expired while the page was closed: bank it exactly at its end time.
    if (cd.mode === 'countdown' && cd.active) {
      if (!ledger.running) { cd.active = null; saveCd(); }
      else if (now >= cd.active.endsAt) { finishCountdown(); }
    }
    if (ledger.running && ledger.lastBeat > 0 && !(cd.active)) {
      const gap = now - ledger.lastBeat;
      if (gap > engine.GAP_THRESHOLD_MS) setTimeout(() => openGapModal(gap), 120);
      else { ledger.lastBeat = now; engine.save(); }
    } else if (ledger.running) { ledger.lastBeat = now; engine.save(); }

    if (!tickerId) tickerId = setInterval(tick, 1000);
    tick();
  }

  const api = {
    init, renderPage, sidebarBadgeHtml, reloadUserPrefs,
    showTimerTab: () => { uiState.page = 'timer'; uiState.railSheetOpen = false; lsSet(PAGE_KEY, 'timer'); },
    isRunning: () => Boolean(E().getLedger().running),
    getTodaySecs: () => E().getTodaySecs(),
    getNudge: () => currentNudge()   // lets the Home hero reuse the same message later
  };
  if (E() && E().isDemoMode()) {
    api.debug = { seed: (n) => { E().seedDemoSessions(n || 400); refreshBadge(); renderIfActive(); }, reset: () => { E().seedDemoSessions(0); refreshBadge(); renderIfActive(); } };
  }
  return api;
}));
