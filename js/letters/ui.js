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
      if (info) {
        return Object.assign({}, info, {
          grad: info.grad || `linear-gradient(90deg, ${info.pri || '#5b6cf9'}, ${info.imp || info.pri || '#5b6cf9'})`
        });
      }
    }
    const gLib = root.GATE_GRADIENTS;
    if (gLib && typeof gLib.getDailyGradient === 'function') {
      const start = new Date('2026-11-01T00:00:00');
      const d = new Date((unlockDateStr || '2027-01-01') + 'T00:00:00');
      const idx = Math.max(0, Math.round((d - start) / 86400000));
      const g = gLib.getDailyGradient(idx);
      const alt = typeof gLib.getAlternateGradient === 'function' ? gLib.getAlternateGradient(idx) : g;
      const pri = g.priDark || g.priLight;
      const imp = alt.priDark || alt.priLight;
      return { pri, imp, ink: g.inkDark || g.inkLight, on: g.onDark || g.onLight, tint: g.tintDark || g.tintLight, line: g.lineDark || g.lineLight, grad: g.grad || `linear-gradient(90deg, ${pri}, ${imp})` };
    }
    return { pri: 'var(--home-pri, #888)', imp: 'var(--home-imp, #888)', ink: '#e9e5dc', on: '#17181d', tint: 'var(--home-tint)', line: 'var(--home-line)', grad: 'var(--home-grad)' };
  }

  function applyScopedTheme(el, theme) {
    if (!el || !theme) return;
    const pri = theme.pri || 'var(--home-pri)';
    const grad = theme.grad || `linear-gradient(90deg, ${pri}, color-mix(in srgb, ${pri} 60%, white))`;
    el.style.setProperty('--ltr-pri', pri);
    el.style.setProperty('--ltr-imp', theme.imp || pri);
    el.style.setProperty('--ltr-grad', grad);
    el.style.setProperty('--ltr-tint', theme.tint || `color-mix(in srgb, ${pri} 14%, transparent)`);
    el.style.setProperty('--ltr-line', theme.line || `color-mix(in srgb, ${pri} 30%, transparent)`);
    el.style.setProperty('--letter-bg', `color-mix(in srgb, ${pri} 12%, #17181d)`);
    el.style.setProperty('--letter-card', `color-mix(in srgb, ${pri} 18%, #1d1f25)`);
    el.style.setProperty('--letter-line', `color-mix(in srgb, ${pri} 30%, transparent)`);
    el.style.setProperty('--letter-accent', `color-mix(in srgb, ${pri} 60%, white)`);
    el.style.setProperty('--letter-text', '#e9e5dc');
    el.style.setProperty('--letter-grad', grad);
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
    const wasDemo = _activeIsDemo;
    _activeDay = null;
    _activeIsDemo = false;
    _writeBackOpen = false;
    _resultFormOpen = false;
    if (!wasDemo) {
      if (_paneRef && _paneRef.classList.contains('active')) renderPane(_storeRef, _paneRef);
      if (root.AppRender && _storeRef) {
        const sb = document.getElementById('sidebar');
        if (sb) root.AppRender.renderSidebar(_storeRef, sb);
      }
    }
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

  function getScrollStoreKey() {
    const uid = root.GATE_ACTIVE_USER_ID ? String(root.GATE_ACTIVE_USER_ID) : '';
    return uid ? `gt_letters_scroll_v1::${uid}` : 'gt_letters_scroll_v1';
  }

  function loadSavedScroll(dayNum) {
    try {
      const raw = localStorage.getItem(getScrollStoreKey());
      const map = raw ? JSON.parse(raw) : {};
      const val = Number(map[String(dayNum)]);
      return Number.isFinite(val) && val > 0 ? val : 0;
    } catch (_) {
      return 0;
    }
  }

  function saveScrollPos(dayNum, pos) {
    try {
      const raw = localStorage.getItem(getScrollStoreKey());
      const map = raw ? JSON.parse(raw) : {};
      map[String(dayNum)] = Math.max(0, Math.round(Number(pos) || 0));
      localStorage.setItem(getScrollStoreKey(), JSON.stringify(map));
    } catch (_) {}
  }

  function countBodyWords(letter) {
    if (!letter || !Array.isArray(letter.body)) return 0;
    return letter.body.join(' ').trim().split(/\s+/).filter(Boolean).length;
  }

  function getPostmarkPlace(letter) {
    const raw = String((letter && letter.from) || 'Home');
    const parts = raw.split(',').map((s) => s.trim()).filter(Boolean);
    const place = parts.length ? parts[parts.length - 1] : 'Home';
    return place.toUpperCase().slice(0, 12);
  }

  function getChapterRoman(ch) {
    const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    const ERef = E();
    const list = (ERef && Array.isArray(ERef.CHAPTERS)) ? ERef.CHAPTERS : [];
    const idx = list.findIndex((c) => c.key === (ch && ch.key));
    return romans[idx >= 0 ? idx : 0] || 'I';
  }

  function extractPullLine(paragraphs) {
    const paras = Array.isArray(paragraphs) ? paragraphs.map((p) => String(p || '')) : [];
    if (paras.length < 2) return { pullLine: '', bodyParas: paras };
    let best = null;
    for (let pi = 1; pi < paras.length; pi++) {
      const sents = paras[pi].split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
      for (let si = 0; si < sents.length; si++) {
        const s = sents[si];
        const wc = s.split(/\s+/).filter(Boolean).length;
        if (wc >= 9 && wc <= 22 && !/^"/.test(s) && !/"$/.test(s)) {
          const score = (s.includes('because of you') ? 10 : 0) + (pi >= 1 && pi <= paras.length - 2 ? 4 : 0) + (22 - Math.abs(15 - wc));
          if (!best || score > best.score) best = { pi, si, text: s, score };
        }
      }
    }
    if (!best) return { pullLine: '', bodyParas: paras };
    const nextParas = paras.map((p, idx) => {
      if (idx !== best.pi) return p;
      const sents = p.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
      sents.splice(best.si, 1);
      return sents.join(' ').trim();
    }).filter(Boolean);
    return { pullLine: best.text, bodyParas: nextParas };
  }

  function getMarginNote(letter, dayNum, ch) {
    const notes = {
      result: 'Keep this evening close. Every small hour counted.',
      admission: 'Patience through forms is quiet courage too.',
      powai: 'New rain, new desk, same steady heart.',
      sem1: 'Being confused on day one means you are learning.',
      growing: 'Small steady blocks build real strength.',
      internship: 'Show up curious, ask honest questions.',
      placements: 'Rejection is traffic, never a verdict.',
      lastsem: 'Look up from the screen and enjoy the lake.',
      firstjob: 'Simple, honest work earns trust fastest.',
      money: 'Calm saving beats loud spending.',
      circle: 'You kept every promise you made at this desk.'
    };
    return (letter && letter.marginNote) || notes[ch && ch.key] || `Written for Day ${dayNum}.`;
  }

  function renderKeepsakeHtml(letter, ch, dayNum) {
    const key = (ch && ch.key) || 'result';
    if (key === 'result') {
      return `<div class="ltr-keepsake" aria-label="Enclosed keepsake: Scorecard slip">
        <div class="ltr-ks-label">Enclosed · Scorecard Slip</div>
        <div class="ltr-ks-main"><span>GATE CS · Paper Code CS</span><strong>92.00</strong></div>
        <div class="ltr-ks-sub">Verified at ${esc(getPostmarkPlace(letter))} · Ref #${String(dayNum).padStart(3, '0')}</div>
      </div>`;
    }
    if (key === 'admission' || key === 'placements') {
      const title = key === 'admission' ? 'Offer Acknowledgement Slip' : 'Interview Call Slip';
      const val = key === 'admission' ? 'IITB CSE' : 'ROUND CLEAR';
      return `<div class="ltr-keepsake" aria-label="Enclosed keepsake">
        <div class="ltr-ks-label">Enclosed · ${title}</div>
        <div class="ltr-ks-main"><span>Portal Status · Confirmed</span><strong>${val}</strong></div>
        <div class="ltr-ks-sub">Keep calm and check dates twice · #${String(dayNum).padStart(3, '0')}</div>
      </div>`;
    }
    if (key === 'powai' || key === 'sem1' || key === 'growing') {
      return `<div class="ltr-keepsake" aria-label="Enclosed keepsake: Hostel key tag">
        <div class="ltr-ks-label">Enclosed · Hostel Key Tag</div>
        <div class="ltr-ks-main"><span>Powai Campus · Wing B</span><strong>KEY #${100 + (dayNum % 80)}</strong></div>
        <div class="ltr-ks-sub">Keep on the hook beside the desk · Day ${dayNum}</div>
      </div>`;
    }
    if (key === 'money') {
      return `<div class="ltr-keepsake" aria-label="Enclosed keepsake: Boarding pass">
        <div class="ltr-ks-label">Enclosed · Family Boarding Pass</div>
        <div class="ltr-ks-main"><span>Window Seat · 14A / 14B</span><strong>BOARDED</strong></div>
        <div class="ltr-ks-sub">Saved calmly, never rushed · Ref #${String(dayNum).padStart(3, '0')}</div>
      </div>`;
    }
    return `<div class="ltr-keepsake" aria-label="Enclosed keepsake">
      <div class="ltr-ks-label">Enclosed · Desk Pass</div>
      <div class="ltr-ks-main"><span>${esc(ch.label)}</span><strong>DAY ${dayNum}</strong></div>
      <div class="ltr-ks-sub">${esc(getPostmarkPlace(letter))} · Kept for future you</div>
    </div>`;
  }

  function getJourneyStopIcon(idx) {
    const icons = [
      '<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 15V5h9l3 3v7H4z"/><path d="M7 9h6M7 12h4"/></svg>',
      '<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M10 3l2 4.2 4.6.7-3.3 3.2.8 4.6-4.1-2.2-4.1 2.2.8-4.6L3.4 7.9 8 7.2z"/></svg>',
      '<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 16h14M5 16V9l5-4 5 4v7"/><rect x="8.5" y="11.5" width="3" height="4.5"/></svg>',
      '<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="5" width="14" height="9" rx="1.5"/><path d="M2 16h16"/></svg>',
      '<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="4" y="6" width="12" height="10" rx="1.5"/><path d="M8 6V4h4v2"/></svg>',
      '<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="10" cy="10" r="6"/><path d="M10 6.5V10l2.5 1.5"/></svg>',
      '<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 10l7-6 7 6v7H3z"/></svg>'
    ];
    return icons[idx] || icons[0];
  }

  function renderOpenLetter(dialog, letter, dayNum, info, isDemo) {
    const engine = E();
    const entry = isDemo ? { opened: false, fav: false, actionDone: false, replies: [], draft: '', promise: '' } : engine.getEntry(dayNum);
    const ch = engine.getChapterForDay(dayNum);
    const st = engine.loadState();
    const psText = isDemo
      ? 'P.S. Demo preview: Day 1 is ready for real reading. Rest well tonight, keep things simple, and stay steady.'
      : (letter.ps || engine.getRealDatePs(info.dateStr, st.realResult));
    const showAltNote = !isDemo && st.realResult && String(st.realResult.marks) !== '92';
    const { pullLine, bodyParas } = extractPullLine(letter.body || []);
    const bodyHtml = bodyParas.map((p, idx) => `<p class="${idx === 0 ? 'ltr-first-para' : ''}">${esc(p)}</p>`).join('');
    const artHtml = A() ? A().renderScene(letter.scene, dayNum) : '';
    const postmarkPlace = getPostmarkPlace(letter);
    const stampArtHtml = A() && typeof A().renderStampArt === 'function' ? A().renderStampArt(dayNum, postmarkPlace) : '';
    const initials = getUserInitials(_storeRef);
    const rawUserName = (_storeRef && typeof _storeRef.getUserName === 'function')
      ? String(_storeRef.getUserName() || '').replace(/:\)/g, '').trim()
      : '';
    const toName = rawUserName ? `${rawUserName} (Today)` : 'Today’s Me';
    const storyDateShort = String(letter.storyDate || engine.formatPrettyDate(engine.getUnlockDateForDay(dayNum))).split('·')[0].trim();
    const wordCount = countBodyWords(letter);
    const readMins = Math.max(1, Math.round(wordCount / 200));
    const daysToExam = typeof engine.getDaysToExam === 'function' ? engine.getDaysToExam(info.dateStr) : null;
    const chapterRoman = getChapterRoman(ch);
    const marginNote = getMarginNote(letter, dayNum, ch);
    const keepsakeHtml = renderKeepsakeHtml(letter, ch, dayNum);

    const journeyStopsHtml = engine.JOURNEY_STEPS.map((step, i) => {
      const cls = i < ch.journeyIdx ? 'is-done' : (i === ch.journeyIdx ? 'is-current' : '');
      return `<div class="ltr-j-stop ${cls}">
        <span class="ltr-j-ico" aria-hidden="true">${getJourneyStopIcon(i)}</span>
        <span class="ltr-j-label">${esc(step)}</span>
      </div>`;
    }).join('');

    const showResultBtn = !isDemo && engine.isAfterResultDay(info.dateStr);

    dialog.innerHTML = `
      <div class="ltr-read-progress" aria-hidden="true"><div class="ltr-read-progress-fill" id="ltr-read-progress-fill"></div></div>
      <button type="button" class="ltr-close-x" id="ltr-close-btn" aria-label="Close letter">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
      </button>

      <div class="ltr-scroll" id="ltr-scroll-body">
        <div class="ltr-ribbon" aria-hidden="true"></div>
        <div class="ltr-paper-inner">
          ${isDemo ? `<div class="ltr-demo-pill">Demo preview · ${esc(engine.formatPrettyDate(info.dateStr))} · Nothing is saved</div>` : ''}

          <div class="ltr-header">
            <div class="ltr-header-left">
              <div class="ltr-monogram" aria-hidden="true">${esc(initials)}</div>
              <div class="ltr-addr-plain">
                <div class="ltr-addr-line"><span class="ltr-addr-lbl">From</span><span class="ltr-addr-val">${esc(letter.from || 'You, Study Table, Home')}</span></div>
                <div class="ltr-addr-line"><span class="ltr-addr-lbl">To</span><span class="ltr-addr-val">${esc(toName)}</span></div>
                <div class="ltr-addr-line"><span class="ltr-addr-lbl">Date</span><span class="ltr-addr-val">${esc(letter.storyDate || engine.formatPrettyDate(engine.getUnlockDateForDay(dayNum)))}</span></div>
                <div class="ltr-read-meta">About ${readMins} min read${daysToExam !== null ? ` · ${daysToExam} ${daysToExam === 1 ? 'day' : 'days'} to 6 Feb 2027` : ''}</div>
              </div>
            </div>

            <div class="ltr-postage-wrap" aria-hidden="true">
              <div class="ltr-stamp-perf">
                <div class="ltr-stamp-inner">${stampArtHtml}</div>
              </div>
              <div class="ltr-postmark">
                <span class="ltr-pm-top">${esc(postmarkPlace)}</span>
                <span class="ltr-pm-date">${esc(storyDateShort)}</span>
                <span class="ltr-pm-bot">${isDemo ? 'DEMO' : `DAY ${dayNum}`}</span>
              </div>
            </div>
          </div>

          <div class="ltr-title-block">
            <div class="ltr-chapter-lbl">Chapter ${chapterRoman} · ${esc(ch.label)}</div>
            <h2 class="ltr-title">${esc(letter.title)}</h2>
            <div class="ltr-ornament" aria-hidden="true"><span></span><i>✦</i><span></span></div>
          </div>

          ${showAltNote ? `<div class="ltr-alt-path-note">This story is one path (${esc(st.realResult.marks)} marks is your real result). Your next step is still yours, and I am proud of you either way.</div>` : ''}

          <figure class="ltr-polaroid">
            <span class="ltr-tape-left" aria-hidden="true"></span>
            <span class="ltr-tape-right" aria-hidden="true"></span>
            <div class="ltr-polaroid-img">${artHtml}</div>
            <figcaption class="ltr-caption">${esc(letter.caption || '')}</figcaption>
          </figure>

          <div class="ltr-body-grid">
            <div class="ltr-body-col">
              <div class="ltr-greeting">Dear me,</div>
              <div class="ltr-body">${bodyHtml}</div>
              ${pullLine ? `<blockquote class="ltr-pull-line">“${esc(pullLine)}”</blockquote>` : ''}
            </div>
            <aside class="ltr-margin-note" aria-label="Margin note">${esc(marginNote)}</aside>
          </div>

          <div class="ltr-keepsakes-grid">
            <div class="ltr-torn-note">
              <span class="ltr-paperclip" aria-hidden="true">
                <svg viewBox="0 0 24 38" width="20" height="32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 12v16a5 5 0 0 0 10 0V9a3.5 3.5 0 0 0-7 0v17a2 2 0 0 0 4 0V11"/></svg>
              </span>
              <h3 class="ltr-ks-heading">Remember this day?</h3>
              <p class="ltr-torn-text">${esc(letter.memory || '')}</p>
            </div>

            <div class="ltr-ticket-stub ${entry.actionDone ? 'is-done' : ''}" id="ltr-ticket-stub">
              <h3 class="ltr-ks-heading">Do this today</h3>
              <label class="ltr-action-label">
                <input type="checkbox" id="ltr-action-check" ${entry.actionDone ? 'checked' : ''}>
                <span>${esc(letter.action || '')}</span>
              </label>
              <span class="ltr-done-stamp" aria-hidden="true">DONE</span>
            </div>
          </div>

          ${keepsakeHtml}

          <div class="ltr-promise-row">
            <label for="ltr-promise-input" class="ltr-promise-lbl">Before you close this, I promise to…</label>
            <input type="text" id="ltr-promise-input" class="ltr-promise-input" placeholder="Write one small honest promise for today" value="${esc(entry.promise || '')}">
          </div>

          <div class="ltr-sign-row">
            <div class="ltr-signature">With love and thanks,<br>the you who did it.</div>
            <div class="ltr-end-seal" aria-hidden="true">${esc(initials)}</div>
          </div>

          <div class="ltr-ps-plain" id="ltr-ps-box">
            <span>${esc(psText)}</span>
            ${showResultBtn ? `<div><button type="button" class="ltr-btn" id="ltr-result-toggle" style="margin-top:8px;">My result is in</button></div>` : ''}
            ${_resultFormOpen ? `<div class="ltr-result-row">
              <input type="number" id="ltr-result-input" min="0" max="100" step="0.01" placeholder="Real marks" value="${esc(st.realResult ? st.realResult.marks : '')}">
              <button type="button" class="ltr-btn is-pri" id="ltr-result-save">Save</button>
            </div>` : ''}
          </div>

          <div class="ltr-btn-row-wrap" id="ltr-btn-row-wrap">
            <div class="ltr-btn-row" id="ltr-btn-row" role="group" aria-label="Letter actions">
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
            <div class="ltr-j-route">
              <div class="ltr-j-dotted"></div>
              <div class="ltr-j-stops">${journeyStopsHtml}</div>
            </div>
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

    const promiseInput = dialog.querySelector('#ltr-promise-input');
    if (promiseInput && !isDemo && typeof engine.savePromise === 'function') {
      promiseInput.addEventListener('input', () => engine.savePromise(dayNum, promiseInput.value));
    }

    const draftInput = dialog.querySelector('#ltr-writeback-input');
    if (draftInput) {
      draftInput.value = entry.draft || '';
      if (!isDemo) draftInput.addEventListener('input', () => engine.saveDraft(dayNum, draftInput.value));
    }

    const actCheck = dialog.querySelector('#ltr-action-check');
    const ticketStub = dialog.querySelector('#ltr-ticket-stub');
    if (actCheck) {
      actCheck.onchange = () => {
        if (ticketStub) ticketStub.classList.toggle('is-done', actCheck.checked);
        if (!isDemo) engine.toggleAction(dayNum);
      };
    }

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

    // Reading progress line & remember scroll position
    const scrollEl = dialog.querySelector('#ltr-scroll-body');
    const progFill = dialog.querySelector('#ltr-read-progress-fill');
    const btnRow = dialog.querySelector('#ltr-btn-row');
    if (scrollEl) {
      const updateProgress = () => {
        const max = Math.max(0, scrollEl.scrollHeight - scrollEl.clientHeight);
        const pct = max > 0 ? Math.min(100, Math.round((scrollEl.scrollTop / max) * 100)) : 100;
        if (progFill) progFill.style.width = `${pct}%`;
        if (btnRow) {
          const midReading = scrollEl.scrollTop > 160 && scrollEl.scrollTop < max - 220;
          btnRow.classList.toggle('is-floating', midReading);
        }
      };
      let scrollSaveTimer = null;
      scrollEl.addEventListener('scroll', () => {
        updateProgress();
        if (!isDemo) {
          clearTimeout(scrollSaveTimer);
          scrollSaveTimer = setTimeout(() => saveScrollPos(dayNum, scrollEl.scrollTop), 180);
        }
      }, { passive: true });
      const savedTop = isDemo ? 0 : loadSavedScroll(dayNum);
      if (savedTop > 20) {
        requestAnimationFrame(() => {
          scrollEl.scrollTop = savedTop;
          updateProgress();
        });
      } else {
        updateProgress();
      }
    }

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
    rootEl.innerHTML = `<div class="ltr-backdrop" id="ltr-backdrop"><div class="ltr-dialog" id="ltr-dialog" role="dialog" aria-modal="true" aria-label="${isDemo ? 'Demo Letter Preview' : `Letter Day ${dayNum}`}"></div></div>`;
    const backdrop = rootEl.querySelector('#ltr-backdrop');
    const dialog = rootEl.querySelector('#ltr-dialog');
    applyScopedTheme(backdrop, theme);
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
        <svg viewBox="0 0 210 112" width="210" height="112" fill="none">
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
