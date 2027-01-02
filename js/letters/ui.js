/**
 * js/letters/ui.js - Popup (own #letters-modal-root), wax-seal opening, archive pane,
 * scoped per-day theme via AppRender.getDailyGradientInfo(store, unlockDate),
 * speechSynthesis Read Aloud, plain-text Write back (preserves draft on Escape).
 */
(function (root, factory) {
  const mod = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else root.LettersUI = mod;
}(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  const E = () => root.LettersEngine;
  const A = () => root.LettersArt;

  let _storeRef = null;
  let _paneRef = null;
  let _chapterFilter = 'all';
  let _modeFilter = 'all'; // all | fav | unread
  let _searchQuery = '';
  let _openerEl = null;
  let _activeDay = null;
  let _keyHandler = null;
  let _writeBackOpen = false;
  let _resultFormOpen = false;
  let _activeIsDemo = false;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getUserInitials(store) {
    const raw = (store && typeof store.getUserName === 'function') ? String(store.getUserName() || '') : 'N';
    const clean = raw.replace(/:\)/g, '').trim() || 'N';
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return clean.slice(0, 1).toUpperCase();
  }

  /**
   * Scoped theme for a specific letter's unlock date.
   * Calls AppRender.getDailyGradientInfo(store, dateStr) — NEVER calls applyDailyThemeVars().
   */
  function getLetterTheme(store, unlockDateStr) {
    const r = root.AppRender;
    if (r && typeof r.getDailyGradientInfo === 'function') {
      const info = r.getDailyGradientInfo(store, unlockDateStr);
      if (info) return info;
    }
    const gLib = root.GATE_GRADIENTS;
    if (gLib && typeof gLib.getDailyGradient === 'function') {
      const start = new Date('2026-11-01T00:00:00');
      const d = new Date((unlockDateStr || '2027-01-01') + 'T00:00:00');
      const idx = Math.max(0, Math.round((d - start) / 86400000));
      const g = gLib.getDailyGradient(idx);
      const alt = typeof gLib.getAlternateGradient === 'function' ? gLib.getAlternateGradient(idx) : g;
      return { pri: g.priLight, imp: alt.priLight, ink: g.inkLight, on: g.onLight, tint: g.tintLight, line: g.lineLight };
    }
    return { pri: '#5b6cf9', imp: '#d9932b', ink: '#1e222a', on: '#ffffff', tint: 'rgba(91,108,249,0.10)', line: 'rgba(91,108,249,0.28)' };
  }

  function applyScopedTheme(el, theme) {
    if (!el || !theme) return;
    // Always use light-paper friendly high-contrast shades if dark hexes arrive
    el.style.setProperty('--ltr-pri', theme.pri || '#5b6cf9');
    el.style.setProperty('--ltr-imp', theme.imp || theme.pri || '#d9932b');
    el.style.setProperty('--ltr-ink', theme.ink || '#1e222a');
    el.style.setProperty('--ltr-on', theme.on || '#ffffff');
    el.style.setProperty('--ltr-tint', theme.tint || 'rgba(91,108,249,0.10)');
    el.style.setProperty('--ltr-line', theme.line || 'rgba(91,108,249,0.28)');
  }

  function ensureModalRoot() {
    let el = document.getElementById('letters-modal-root');
    if (!el) {
      el = document.createElement('div');
      el.id = 'letters-modal-root';
      document.body.appendChild(el);
    }
    return el;
  }

  function stopSpeech() {
    try {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    } catch (_) {}
  }

  function closePopup() {
    stopSpeech();
    if (_keyHandler) {
      document.removeEventListener('keydown', _keyHandler, true);
      _keyHandler = null;
    }
    // Save unsent Write back draft before closing (never in demo mode)
    const draftEl = document.getElementById('ltr-writeback-input');
    if (draftEl && _activeDay != null && !_activeIsDemo && E()) {
      E().saveDraft(_activeDay, draftEl.value);
    }
    const rootEl = document.getElementById('letters-modal-root');
    if (rootEl) rootEl.innerHTML = '';
    _activeDay = null;
    _activeIsDemo = false;
    _writeBackOpen = false;
    _resultFormOpen = false;
    if (_openerEl && typeof _openerEl.focus === 'function') {
      try { _openerEl.focus({ preventScroll: true }); } catch (_) {}
    }
    _openerEl = null;
  }

  function attachFocusTrap(dialog) {
    if (_keyHandler) document.removeEventListener('keydown', _keyHandler, true);
    _keyHandler = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closePopup();
        return;
      }
      if (e.key !== 'Tab' || !dialog) return;
      const focusable = Array.from(dialog.querySelectorAll('button:not([disabled]), textarea:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'))
        .filter((el) => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', _keyHandler, true);
  }

  function renderOpenLetter(dialog, letter, dayNum, info, isDemo) {
    const engine = E();
    const entry = isDemo ? { opened: false, fav: false, actionDone: false, replies: [], draft: '' } : engine.getEntry(dayNum);
    const ch = engine.getChapterForDay(dayNum);
    const st = engine.loadState();
    const psText = isDemo
      ? 'P.S. Demo preview for 31 Dec 2026: tomorrow, 1 January 2027, Day 1 unlocks for real. Rest well tonight, keep things simple, and start the year steady.'
      : (letter.ps || engine.getRealDatePs(info.dateStr, st.realResult));
    const showAltNote = !isDemo && st.realResult && String(st.realResult.marks) !== '92';
    const bodyHtml = (letter.body || []).map((p) => `<p>${esc(p)}</p>`).join('');
    const artHtml = A() ? A().renderScene(letter.scene, dayNum) : '';
    const stampArtHtml = A() && typeof A().renderStampArt === 'function' ? A().renderStampArt(dayNum) : '';
    const initials = getUserInitials(_storeRef);
    const rawUserName = (_storeRef && typeof _storeRef.getUserName === 'function')
      ? String(_storeRef.getUserName() || '').replace(/:\)/g, '').trim()
      : '';
    const toName = rawUserName ? `${rawUserName} (Today)` : 'Today’s Me';
    const storyDateShort = String(letter.storyDate || engine.formatPrettyDate(engine.getUnlockDateForDay(dayNum))).split('·')[0].trim();
    const pctDone = Math.round((ch.journeyIdx / Math.max(1, engine.JOURNEY_STEPS.length - 1)) * 100);

    const journeyDotsHtml = engine.JOURNEY_STEPS.map((step, i) => {
      const cls = i < ch.journeyIdx ? 'is-done' : (i === ch.journeyIdx ? 'is-current' : '');
      return `<div class="ltr-j-node ${cls}"><span class="ltr-j-dot" aria-hidden="true"></span><span class="ltr-j-label">${esc(step)}</span></div>`;
    }).join('');

    const showResultBtn = !isDemo && engine.isAfterResultDay(info.dateStr);

    dialog.innerHTML = `
      <button type="button" class="ltr-close-x" id="ltr-close-btn" aria-label="Close letter">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
      </button>

      <div class="ltr-scroll" id="ltr-scroll-body">
        <div class="ltr-paper-inner">
          ${isDemo ? `<div class="ltr-demo-pill">Demo preview · ${esc(engine.formatPrettyDate(info.dateStr))} · Nothing is saved</div>` : ''}

          <div class="ltr-header">
            <div class="ltr-addr-block">
              <div class="ltr-addr-row"><span class="ltr-addr-lbl">From</span><span class="ltr-addr-val">${esc(letter.from || 'You, Hostel Room, IIT Bombay, Powai')}</span></div>
              <div class="ltr-addr-row"><span class="ltr-addr-lbl">To</span><span class="ltr-addr-val">${esc(toName)}</span></div>
              <div class="ltr-addr-row"><span class="ltr-addr-lbl">Date</span><span class="ltr-addr-val">${esc(letter.storyDate || engine.formatPrettyDate(engine.getUnlockDateForDay(dayNum)))}</span></div>
            </div>

            <div class="ltr-postage-wrap" aria-hidden="true">
              <div class="ltr-stamp-perf">
                <div class="ltr-stamp-inner">${stampArtHtml}</div>
              </div>
              <div class="ltr-postmark">
                <span class="ltr-pm-top">POWAI</span>
                <span class="ltr-pm-date">${esc(storyDateShort)}</span>
                <span class="ltr-pm-bot">${isDemo ? 'DEMO' : `DAY ${dayNum}`}</span>
              </div>
            </div>
          </div>

          ${showAltNote ? `<div class="ltr-alt-path-note">This story is one path (${esc(st.realResult.marks)} marks is your real result). Your next step is still yours, and I am proud of you either way.</div>` : ''}

          <figure class="ltr-photo-wrap">
            <span class="ltr-tape" aria-hidden="true"></span>
            <div class="ltr-photo-frame">${artHtml}</div>
            <figcaption class="ltr-caption">${esc(letter.caption || '')}</figcaption>
          </figure>

          <div class="ltr-greeting">Dear me,</div>
          <div class="ltr-body">${bodyHtml}</div>

          <div class="ltr-note-section">
            <h3 class="ltr-note-label">Remember this day?</h3>
            <p class="ltr-note-text">${esc(letter.memory || '')}</p>
          </div>

          <div class="ltr-note-section">
            <h3 class="ltr-note-label">Do this today</h3>
            <label class="ltr-action-label">
              <input type="checkbox" id="ltr-action-check" ${entry.actionDone ? 'checked' : ''}>
              <span>${esc(letter.action || '')}</span>
            </label>
          </div>

          <div class="ltr-ps" id="ltr-ps-box">
            <span>${esc(psText)}</span>
            ${showResultBtn ? `<div><button type="button" class="ltr-btn" id="ltr-result-toggle" style="margin-top:8px;">My result is in</button></div>` : ''}
            ${_resultFormOpen ? `<div class="ltr-result-row">
              <input type="number" id="ltr-result-input" min="0" max="100" step="0.01" placeholder="Real marks" value="${esc(st.realResult ? st.realResult.marks : '')}">
              <button type="button" class="ltr-btn is-pri" id="ltr-result-save">Save</button>
            </div>` : ''}
          </div>

          <div class="ltr-sign-row">
            <div class="ltr-signature">With love and thanks,<br>the you who did it.</div>
            <div class="ltr-end-seal" aria-hidden="true">${esc(initials)}</div>
          </div>

          <div class="ltr-btn-row" role="group" aria-label="Letter actions">
            <button type="button" class="ltr-btn ${entry.fav ? 'is-pri' : ''}" id="ltr-fav-btn">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="${entry.fav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/></svg>
              <span>${entry.fav ? 'Saved' : 'Save'}</span>
            </button>
            <button type="button" class="ltr-btn" id="ltr-speak-btn">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9.5 9.5 0 0 1 0 14"/></svg>
              <span>Read aloud</span>
            </button>
            <button type="button" class="ltr-btn" id="ltr-reply-toggle">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>
              <span>Write back</span>
            </button>
          </div>

          <div class="ltr-replies-wrap" id="ltr-replies-list"></div>

          ${_writeBackOpen ? `<div class="ltr-writeback">
            <textarea id="ltr-writeback-input" placeholder="Write a few honest lines back to future me..."></textarea>
            <div style="display:flex;gap:8px;">
              <button type="button" class="ltr-btn is-pri" id="ltr-writeback-save">Save reply</button>
              <button type="button" class="ltr-btn" id="ltr-writeback-cancel">Hide</button>
            </div>
          </div>` : ''}

          <div class="ltr-journey-end" aria-label="Journey timeline">
            <div class="ltr-j-track">
              <div class="ltr-j-fill" style="width:${pctDone}%;"></div>
            </div>
            <div class="ltr-j-nodes">${journeyDotsHtml}</div>
          </div>
        </div>
      </div>`;

    // Render replies STRICTLY with textContent (never innerHTML)
    const repList = dialog.querySelector('#ltr-replies-list');
    if (repList && entry.replies && entry.replies.length) {
      entry.replies.forEach((r) => {
        const card = document.createElement('div');
        card.className = 'ltr-reply-card';
        const txt = document.createElement('span');
        txt.textContent = r.text;
        card.appendChild(txt);
        if (r.at) {
          const tm = document.createElement('span');
          tm.className = 'ltr-reply-time';
          const dt = new Date(r.at);
          tm.textContent = isNaN(dt.getTime()) ? r.at : dt.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
          card.appendChild(tm);
        }
        repList.appendChild(card);
      });
    }

    const draftInput = dialog.querySelector('#ltr-writeback-input');
    if (draftInput) {
      draftInput.value = entry.draft || '';
      if (!isDemo) draftInput.addEventListener('input', () => engine.saveDraft(dayNum, draftInput.value));
    }

    const actCheck = dialog.querySelector('#ltr-action-check');
    if (actCheck) actCheck.onchange = () => { if (!isDemo) engine.toggleAction(dayNum); };

    const favBtn = dialog.querySelector('#ltr-fav-btn');
    if (favBtn) favBtn.onclick = () => {
      const lbl = favBtn.querySelector('span');
      const star = favBtn.querySelector('svg');
      if (isDemo) {
        const active = favBtn.classList.toggle('is-pri');
        if (lbl) lbl.textContent = active ? 'Saved' : 'Save';
        if (star) star.setAttribute('fill', active ? 'currentColor' : 'none');
        return;
      }
      engine.toggleFav(dayNum);
      const updated = engine.getEntry(dayNum);
      favBtn.classList.toggle('is-pri', updated.fav);
      if (lbl) lbl.textContent = updated.fav ? 'Saved' : 'Save';
      if (star) star.setAttribute('fill', updated.fav ? 'currentColor' : 'none');
      if (_paneRef && _paneRef.classList.contains('active')) renderPane(_storeRef, _paneRef);
    };

    const speakBtn = dialog.querySelector('#ltr-speak-btn');
    if (speakBtn) {
      let speaking = false;
      const lbl = speakBtn.querySelector('span');
      speakBtn.onclick = () => {
        if (!window.speechSynthesis) return;
        if (speaking) {
          stopSpeech();
          speaking = false;
          if (lbl) lbl.textContent = 'Read aloud';
          return;
        }
        stopSpeech();
        const text = `Dear me. ${(letter.body || []).join(' ')} ${psText} With love and thanks, the you who did it.`;
        const u = new SpeechSynthesisUtterance(text);
        u.rate = 0.96;
        u.onend = () => { speaking = false; if (lbl) lbl.textContent = 'Read aloud'; };
        u.onerror = () => { speaking = false; if (lbl) lbl.textContent = 'Read aloud'; };
        speaking = true;
        if (lbl) lbl.textContent = 'Stop';
        window.speechSynthesis.speak(u);
      };
    }

    const repToggle = dialog.querySelector('#ltr-reply-toggle');
    if (repToggle) repToggle.onclick = () => {
      _writeBackOpen = !_writeBackOpen;
      renderOpenLetter(dialog, letter, dayNum, info, isDemo);
      const inp = dialog.querySelector('#ltr-writeback-input');
      if (inp) inp.focus();
    };

    const repSave = dialog.querySelector('#ltr-writeback-save');
    if (repSave) repSave.onclick = () => {
      const inp = dialog.querySelector('#ltr-writeback-input');
      if (inp && inp.value.trim()) {
        if (!isDemo) engine.submitReply(dayNum, inp.value);
        _writeBackOpen = false;
        renderOpenLetter(dialog, letter, dayNum, info, isDemo);
      }
    };

    const repCancel = dialog.querySelector('#ltr-writeback-cancel');
    if (repCancel) repCancel.onclick = () => {
      const inp = dialog.querySelector('#ltr-writeback-input');
      if (inp && !isDemo) engine.saveDraft(dayNum, inp.value);
      _writeBackOpen = false;
      renderOpenLetter(dialog, letter, dayNum, info, isDemo);
    };

    const resToggle = dialog.querySelector('#ltr-result-toggle');
    if (resToggle) resToggle.onclick = () => {
      _resultFormOpen = !_resultFormOpen;
      renderOpenLetter(dialog, letter, dayNum, info, isDemo);
    };

    const resSave = dialog.querySelector('#ltr-result-save');
    if (resSave) resSave.onclick = () => {
      const inp = dialog.querySelector('#ltr-result-input');
      if (inp && inp.value.trim()) {
        if (!isDemo) engine.setRealResult(inp.value.trim());
        _resultFormOpen = false;
        renderOpenLetter(dialog, letter, dayNum, info, isDemo);
      }
    };

    const closeBtn = dialog.querySelector('#ltr-close-btn');
    if (closeBtn) closeBtn.onclick = closePopup;
    attachFocusTrap(dialog);
  }

  function openLetterPopup(dayNum, opts) {
    const engine = E();
    if (!engine) return;
    const o = opts || {};
    const isDemo = Boolean(o.demo);
    const info = engine.getEffectiveDateInfo();
    if (!isDemo && dayNum > info.unlockedMaxDay && info.status !== 'after') return; // Locked letters cannot be opened
    const letter = engine.getLetter(dayNum);
    if (!letter) return;

    _openerEl = o.openerEl || document.activeElement || null;
    _activeDay = dayNum;
    _activeIsDemo = isDemo;
    _writeBackOpen = !isDemo && Boolean(engine.getEntry(dayNum).draft);
    _resultFormOpen = false;

    const unlockDate = o.themeDate || engine.getUnlockDateForDay(dayNum);
    const theme = getLetterTheme(_storeRef, unlockDate);

    const rootEl = ensureModalRoot();
    // NOTE: Does NOT close on backdrop click (explicit spec rule)
    rootEl.innerHTML = `<div class="ltr-backdrop"><div class="ltr-dialog" id="ltr-dialog" role="dialog" aria-modal="true" aria-label="${isDemo ? 'Demo Letter Preview' : `Letter Day ${dayNum}`}"></div></div>`;
    const dialog = rootEl.querySelector('#ltr-dialog');
    applyScopedTheme(dialog, theme);

    const reduceMotion = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (o.skipEnvelope || reduceMotion) {
      if (!isDemo) engine.markOpened(dayNum);
      renderOpenLetter(dialog, letter, dayNum, info, isDemo);
      if (!isDemo && root.AppRender && _storeRef) {
        const sb = document.getElementById('sidebar');
        if (sb) root.AppRender.renderSidebar(_storeRef, sb);
      }
      return;
    }

    const initials = getUserInitials(_storeRef);
    dialog.innerHTML = `
      <div class="ltr-env-stage" id="ltr-env-stage">
        <button type="button" class="ltr-env-btn" id="ltr-env-open-btn" aria-label="${isDemo ? 'Open demo sealed letter' : `Open sealed letter for Day ${dayNum}`}">
          <span class="ltr-env-paper-peek"></span>
          <span class="ltr-env-pocket"></span>
          <span class="ltr-env-flap"></span>
          <span class="ltr-wax-seal">${esc(initials)}</span>
        </button>
        <div class="ltr-env-caption">${isDemo ? 'Demo preview · 31 Dec 2026' : 'A letter from future you'}</div>
        <div class="ltr-env-meta">${isDemo ? 'Sample sealed envelope in today’s theme (nothing is saved)' : `Day ${dayNum} of ${engine.TOTAL_DAYS} · ${esc(engine.formatPrettyDate(unlockDate))}`}</div>
        <div class="ltr-env-actions">
          <button type="button" class="ltr-btn is-pri" id="ltr-env-skip-btn">Open letter</button>
          <button type="button" class="ltr-btn" id="ltr-env-close-btn">Later</button>
        </div>
      </div>`;

    const doOpen = (instant) => {
      const stage = dialog.querySelector('#ltr-env-stage');
      if (!isDemo) engine.markOpened(dayNum);
      if (instant || !stage) {
        renderOpenLetter(dialog, letter, dayNum, info, isDemo);
        return;
      }
      stage.classList.add('is-opening');
      setTimeout(() => {
        if (_activeDay === dayNum) renderOpenLetter(dialog, letter, dayNum, info, isDemo);
      }, 950);
    };

    dialog.querySelector('#ltr-env-open-btn').onclick = () => doOpen(false);
    dialog.querySelector('#ltr-env-skip-btn').onclick = () => doOpen(true);
    dialog.querySelector('#ltr-env-close-btn').onclick = closePopup;
    attachFocusTrap(dialog);
  }

  /**
   * Called strictly AFTER cloud_sync.js finishes applyUserSession() cloud merge.
   * Never shows on top of the login screen or twice on a second device.
   */
  function maybeShowDailyPopup() {
    const engine = E();
    if (!engine) return;
    if (document.body.getAttribute('data-auth-state') === 'locked') return;
    const authScreen = document.getElementById('auth-gate-screen');
    if (authScreen && !authScreen.hidden) return;

    const info = engine.getEffectiveDateInfo();
    if (info.status === 'before' || info.dayNumber <= 0) return;
    const st = engine.loadState();
    if (!info.isOverride && st.lastPopupDate === info.dateStr) return;

    const letter = engine.getLetter(info.dayNumber);
    if (!letter) return;
    if (!info.isOverride) engine.setLastPopupDate(info.dateStr);
    openLetterPopup(info.dayNumber, { openerEl: null });
  }

  function getUnreadBadgeText() {
    const engine = E();
    if (!engine) return '';
    const count = engine.getUnreadCount();
    return count > 0 ? String(count) : '';
  }

  function renderPane(store, pane) {
    _storeRef = store || _storeRef;
    _paneRef = pane || _paneRef;
    const engine = E();
    if (!pane || !engine) return;

    const info = engine.getEffectiveDateInfo();
    const st = engine.loadState();
    const openedCount = engine.getOpenedCount();

    const chChips = [{ key: 'all', label: 'All chapters' }].concat(
      engine.CHAPTERS.map((c) => ({ key: c.key, label: c.label }))
    ).map((c) => `<button type="button" class="ltr-filter-btn ${_chapterFilter === c.key ? 'is-active' : ''}" data-ltr-chapter="${esc(c.key)}">${esc(c.label)}</button>`).join('');

    const countdownHtml = info.status === 'before'
      ? `<div class="ltr-countdown-card">
          <div><strong>First letter arrives in ${info.daysUntilStart} ${info.daysUntilStart === 1 ? 'day' : 'days'}</strong> (1 January 2027). Until then, every envelope stays sealed — keep going steadily today.</div>
          <button type="button" class="ltr-btn is-pri" id="ltr-demo-btn">Open Dec 31 demo letter</button>
        </div>`
      : '';

    const mailIconOpen = `<svg class="ltr-tile-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z"/><path d="m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10"/></svg>`;
    const mailIconUnread = `<svg class="ltr-tile-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="m3 7 9 6 9-6"/><circle cx="19" cy="6" r="2.8" fill="currentColor" stroke="none"/></svg>`;
    const mailIconSealed = `<svg class="ltr-tile-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="m3 7 9 6 9-6"/><rect x="9.5" y="10.5" width="5" height="4.2" rx="1" fill="currentColor" opacity="0.85" stroke="none"/></svg>`;

    const tiles = [];
    if (info.status === 'before' && _modeFilter !== 'fav' && !_searchQuery) {
      const dTheme = getLetterTheme(store, info.dateStr);
      const dStyle = `--ltr-pri:${dTheme.pri};--ltr-imp:${dTheme.imp};--ltr-tint:${dTheme.tint};--ltr-line:${dTheme.line};`;
      const demoLetter = engine.getLetter(1);
      if (demoLetter) {
        tiles.push(`<button type="button" class="ltr-env-tile" id="ltr-demo-tile">
          <div class="ltr-env-tile-top">
            <span class="ltr-tile-day-wrap">${mailIconUnread}<span>Demo · 31 Dec</span></span>
            <span class="ltr-env-badge">Preview</span>
          </div>
          <div class="ltr-env-tile-title">${esc(demoLetter.title)}</div>
          <div class="ltr-env-tile-ctx">${esc(demoLetter.caption || 'Preview letter in today’s theme')}</div>
          <div class="ltr-env-tile-foot"><span>Unsealed preview</span><span>Today’s theme</span></div>
          <span class="ltr-tile-bar" aria-hidden="true"></span>
        </button>`);
      }
    }
    const totalToShow = Math.max(30, engine.getRegisteredDays().length, info.unlockedMaxDay);
    for (let d = 1; d <= Math.min(engine.TOTAL_DAYS, totalToShow); d++) {
      const unlocked = info.status === 'after' || d <= info.unlockedMaxDay;
      const letter = unlocked ? engine.getLetter(d) : null;
      const ch = engine.getChapterForDay(d);
      const entry = engine.getEntry(d);
      const unlockDate = engine.getUnlockDateForDay(d);

      if (_chapterFilter !== 'all' && ch.key !== _chapterFilter) continue;
      if (_modeFilter === 'fav' && (!unlocked || !entry.fav)) continue;
      if (_modeFilter === 'unread' && (!unlocked || entry.opened || !letter)) continue;
      if (_searchQuery) {
        if (!unlocked || !letter) continue;
        const q = _searchQuery.toLowerCase();
        const hay = `${letter.title} ${letter.body.join(' ')} ${letter.memory || ''}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }

      const theme = getLetterTheme(store, unlockDate);
      const styleStr = `--ltr-pri:${theme.pri};--ltr-imp:${theme.imp};--ltr-tint:${theme.tint};--ltr-line:${theme.line};`;

      if (!unlocked) {
        tiles.push(`<button type="button" class="ltr-env-tile is-locked" disabled aria-label="Sealed letter for ${esc(engine.formatPrettyDate(unlockDate))}">
          <div class="ltr-env-tile-top">
            <span class="ltr-tile-day-wrap">${mailIconSealed}<span>Day ${d}</span></span>
            <span class="ltr-env-badge is-sealed">Sealed</span>
          </div>
          <div class="ltr-env-tile-title">Opens ${esc(engine.formatPrettyDate(unlockDate))}</div>
          <div class="ltr-env-tile-ctx">Chapter: ${esc(ch.label)}</div>
          <div class="ltr-env-tile-foot"><span>Locked until unlock date</span><span>#${d}</span></div>
          <span class="ltr-tile-bar" aria-hidden="true"></span>
        </button>`);
      } else if (letter) {
        const isUnread = !entry.opened;
        const badge = isUnread
          ? '<span class="ltr-env-badge">Unread</span>'
          : (entry.fav ? '<span class="ltr-env-badge is-fav">★ Saved</span>' : '<span class="ltr-env-badge is-opened">Opened</span>');
        const ctxSnippet = String(letter.caption || ch.label).slice(0, 74) + (String(letter.caption || '').length > 74 ? '…' : '');
        tiles.push(`<button type="button" class="ltr-env-tile ${isUnread ? 'is-unread' : 'is-opened'}" data-ltr-open-day="${d}">
          <div class="ltr-env-tile-top">
            <span class="ltr-tile-day-wrap">${isUnread ? mailIconUnread : mailIconOpen}<span>Day ${d}</span></span>
            ${badge}
          </div>
          <div class="ltr-env-tile-title">${esc(letter.title)}</div>
          <div class="ltr-env-tile-ctx">${esc(ctxSnippet)}</div>
          <div class="ltr-env-tile-foot"><span>${esc(ch.label)}</span><span>${esc(engine.formatPrettyDate(unlockDate))}</span></div>
          <span class="ltr-tile-bar" aria-hidden="true"></span>
        </button>`);
      }
    }

    const heroMailArt = `
      <div class="ltr-hero-art" aria-hidden="true">
        <svg viewBox="0 0 180 96" width="180" height="96" fill="none">
          <path class="ltr-flight-arc" d="M12 72 Q68 8 158 26" stroke="var(--home-pri)" stroke-width="1.5" stroke-dasharray="4 5" opacity="0.55"/>
          <g class="ltr-float-plane">
            <path d="M142 18 L168 25 L147 36 L149 27 Z" fill="var(--home-pri)" opacity="0.9"/>
            <path d="M142 18 L149 27 L168 25 Z" fill="var(--home-ink, var(--text))" opacity="0.2"/>
          </g>
          <g class="ltr-float-env">
            <rect x="34" y="34" width="76" height="48" rx="6" fill="var(--home-tint)" stroke="var(--home-pri)" stroke-width="1.8"/>
            <path d="M36 37 L72 62 L108 37" stroke="var(--home-pri)" stroke-width="1.8" stroke-linejoin="round"/>
            <circle cx="72" cy="59" r="6" fill="var(--home-pri)"/>
            <circle cx="72" cy="59" r="2.2" fill="var(--surface, #1e2026)"/>
          </g>
          <circle class="ltr-hero-spark s1" cx="22" cy="40" r="2.2" fill="var(--home-pri)"/>
          <circle class="ltr-hero-spark s2" cx="128" cy="60" r="1.8" fill="var(--home-imp, var(--home-pri))"/>
          <circle class="ltr-hero-spark s3" cx="98" cy="20" r="2" fill="var(--home-imp, var(--home-pri))"/>
        </svg>
      </div>`;

    pane.innerHTML = `
      <div class="ltr-pane-hero">
        <div class="ltr-pane-hero-copy">
          <div class="ltr-pane-eyebrow">Letters from 2029</div>
          <h1 class="ltr-pane-title">${openedCount} of ${engine.TOTAL_DAYS} letters opened</h1>
          <p class="ltr-pane-sub">One quiet letter a day from the future you who stayed consistent and made it.</p>
          ${info.isOverride ? `<span class="ltr-filter-btn is-active" style="margin-top:8px;display:inline-flex;align-items:center;">Test date: ${esc(info.dateStr)}</span>` : ''}
        </div>
        ${heroMailArt}
      </div>

      ${countdownHtml}

      <div class="ltr-toolbar">
        <input type="search" class="ltr-search" id="ltr-search-input" placeholder="Search unlocked letters..." value="${esc(_searchQuery)}">
        <button type="button" class="ltr-filter-btn ${_modeFilter === 'all' ? 'is-active' : ''}" data-ltr-mode="all">All</button>
        <button type="button" class="ltr-filter-btn ${_modeFilter === 'unread' ? 'is-active' : ''}" data-ltr-mode="unread">Unread</button>
        <button type="button" class="ltr-filter-btn ${_modeFilter === 'fav' ? 'is-active' : ''}" data-ltr-mode="fav">Favourites</button>
      </div>

      <div class="ltr-toolbar">${chChips}</div>

      <div class="ltr-grid">${tiles.join('') || '<div class="ltr-env-tile-meta">No letters match this filter yet.</div>'}</div>`;

    const searchInp = pane.querySelector('#ltr-search-input');
    if (searchInp) {
      searchInp.addEventListener('input', () => {
        _searchQuery = searchInp.value;
        renderPane(store, pane);
        const nextInp = pane.querySelector('#ltr-search-input');
        if (nextInp) {
          nextInp.focus();
          nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length);
        }
      });
    }

    pane.querySelectorAll('[data-ltr-chapter]').forEach((btn) => {
      btn.onclick = () => { _chapterFilter = btn.getAttribute('data-ltr-chapter'); renderPane(store, pane); };
    });
    pane.querySelectorAll('[data-ltr-mode]').forEach((btn) => {
      btn.onclick = () => { _modeFilter = btn.getAttribute('data-ltr-mode'); renderPane(store, pane); };
    });
    pane.querySelectorAll('[data-ltr-open-day]').forEach((btn) => {
      btn.onclick = () => openLetterPopup(parseInt(btn.getAttribute('data-ltr-open-day'), 10), { openerEl: btn });
    });
    const demoBtn = pane.querySelector('#ltr-demo-btn');
    if (demoBtn) {
      demoBtn.onclick = () => openLetterPopup(1, { demo: true, themeDate: info.dateStr, openerEl: demoBtn });
    }
    const demoTile = pane.querySelector('#ltr-demo-tile');
    if (demoTile) {
      demoTile.onclick = () => openLetterPopup(1, { demo: true, themeDate: info.dateStr, openerEl: demoTile });
    }
  }

  return {
    openLetterPopup,
    closePopup,
    maybeShowDailyPopup,
    getUnreadBadgeText,
    renderPane,
    setStore: (s) => { _storeRef = s; }
  };
}));
