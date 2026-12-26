/**
 * growth_fx.js - Reward loop FX: flying XP orbs, Web Audio chimes, level-up overlay, daily chest cards
 */
(function (root, factory) {
  const mod = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else root.GrowthFX = mod;
}(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  const CHEST_CARDS = [
    { id: 'card_dawn',     title: 'Dawn Keeper',      quote: 'You met the morning before the world woke up.', svg: '<circle cx="24" cy="24" r="9"/><path d="M24 6v5M24 37v5M6 24h5M37 24h5M11 11l4 4M33 33l4 4M11 37l4-4M33 15l4-4"/>' },
    { id: 'card_iron',     title: 'Iron Rep',         quote: 'One honest rep beats ten imagined workouts.', svg: '<path d="M12 14v20M36 14v20M7 18v12M41 18v12M12 24h24"/>' },
    { id: 'card_moon',     title: 'Moon Guardian',    quote: 'Rest on time is tomorrow’s secret weapon.', svg: '<path d="M31 12A13 13 0 1 0 36 33 10 10 0 1 1 31 12Z"/><circle cx="35" cy="14" r="1.5"/>' },
    { id: 'card_compass',  title: 'True North',       quote: 'Direction matters more than speed.', svg: '<circle cx="24" cy="24" r="16"/><polygon points="24,13 28,24 24,35 20,24"/>' },
    { id: 'card_spark',    title: 'Quiet Spark',      quote: 'Small sparks lit daily become steady fire.', svg: '<path d="M24 6l4 13 13 5-13 5-4 13-4-13-13-5 13-5z"/>' },
    { id: 'card_shield',   title: 'Aegis Heart',      quote: 'You protected your promise on a hard day.', svg: '<path d="M24 6l14 5v10c0 9-6 16-14 20-8-4-14-11-14-20V11z"/>' },
    { id: 'card_summit',   title: 'Ridge Walker',     quote: 'Every summit is climbed one switchback at a time.', svg: '<path d="M6 38L18 16l8 12 6-8 10 18z"/>' },
    { id: 'card_owl',      title: 'Night Scholar',    quote: 'Calm focus closes the day with pride.', svg: '<circle cx="18" cy="21" r="4"/><circle cx="30" cy="21" r="4"/><path d="M12 36c0-9 5-18 12-18s12 9 12 18zM24 25l-2 3h4z"/>' }
  ];

  let _audioCtx = null;

  function prefersReducedMotion() {
    try {
      return typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (_) {
      return false;
    }
  }

  function playChime(kind, soundEnabled) {
    if (!soundEnabled || typeof window === 'undefined') return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    try {
      if (!_audioCtx) _audioCtx = new Ctx();
      if (_audioCtx.state === 'suspended') _audioCtx.resume();
      const now = _audioCtx.currentTime;
      const notes = kind === 'levelup'
        ? [523.25, 659.25, 783.99, 1046.5]
        : kind === 'chest'
          ? [587.33, 739.99, 880]
          : kind === 'tiny'
            ? [523.25, 659.25]
            : [587.33, 880];
      notes.forEach((freq, i) => {
        const osc = _audioCtx.createOscillator();
        const gain = _audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.001, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.24);
        osc.connect(gain);
        gain.connect(_audioCtx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.26);
      });
    } catch (_) {}
  }

  function flyXpOrbs(fromEl, toEl, count, theme) {
    if (prefersReducedMotion() || typeof document === 'undefined' || !fromEl || !toEl) return;
    if (typeof fromEl.getBoundingClientRect !== 'function' || typeof toEl.getBoundingClientRect !== 'function') return;
    const r1 = fromEl.getBoundingClientRect();
    const r2 = toEl.getBoundingClientRect();
    if (!r1.width || !r2.width) return;

    const sx = r1.left + r1.width / 2;
    const sy = r1.top + r1.height / 2;
    const ex = r2.left + r2.width / 2;
    const ey = r2.top + r2.height / 2;
    const n = Math.min(5, Math.max(2, count || 3));

    for (let i = 0; i < n; i++) {
      const orb = document.createElement('div');
      orb.className = 'gr-xp-orb';
      orb.style.left = `${sx}px`;
      orb.style.top = `${sy}px`;
      if (theme && theme.pri) {
        orb.style.borderColor = theme.pri;
        orb.style.background = theme.tint;
      }
      document.body.appendChild(orb);
      const midX = (sx + ex) / 2 + (i - 1) * 26;
      const midY = Math.min(sy, ey) - 42 - i * 10;
      if (typeof orb.animate === 'function') {
        const anim = orb.animate([
          { transform: 'translate(-50%, -50%) scale(0.7)', opacity: 0.95 },
          { transform: `translate(${midX - sx}px, ${midY - sy}px) scale(1.1)`, opacity: 1, offset: 0.45 },
          { transform: `translate(${ex - sx}px, ${ey - sy}px) scale(0.5)`, opacity: 0 }
        ], {
          duration: 650 + i * 70,
          delay: i * 55,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
        });
        anim.onfinish = () => orb.remove();
      } else {
        orb.remove();
      }
    }
  }

  function pickChestCardForDate(dateStr) {
    let hash = 0;
    for (let i = 0; i < dateStr.length; i++) hash = ((hash << 5) - hash + dateStr.charCodeAt(i)) | 0;
    return CHEST_CARDS[Math.abs(hash) % CHEST_CARDS.length];
  }

  function applyTheme(el, theme) {
    if (!el || !theme) return;
    el.style.setProperty('--home-pri', theme.pri);
    el.style.setProperty('--home-on', theme.on);
    el.style.setProperty('--home-ink', theme.ink);
    el.style.setProperty('--home-tint', theme.tint);
    el.style.setProperty('--home-line', theme.line);
    el.style.setProperty('--home-grad', theme.grad);
  }

  function showLevelUpOverlay(levelName, theme) {
    if (typeof document === 'undefined') return;
    const old = document.getElementById('gr-fx-overlay');
    if (old) old.remove();
    const wrap = document.createElement('div');
    wrap.className = 'gr-modal-backdrop';
    wrap.id = 'gr-fx-overlay';
    applyTheme(wrap, theme);
    wrap.innerHTML = `
      <div class="gr-modal" role="dialog" aria-modal="true" style="text-align:center;align-items:center;">
        <svg width="88" height="88" viewBox="0 0 88 88" fill="none" stroke="var(--home-pri)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <circle class="gr-arc-draw" pathLength="1" cx="44" cy="44" r="36" fill="var(--home-tint)"/>
          <path class="gr-trophy-draw" pathLength="1" d="M44 20l6 15 15 5-15 5-6 15-6-15-15-5 15-5z"/>
        </svg>
        <div style="font-size:12px;font-weight:700;letter-spacing:0.06em;color:var(--home-ink);text-transform:uppercase;">Level Up!</div>
        <h3 style="margin:0;font-size:22px;">${levelName}</h3>
        <p style="margin:0;font-size:13.5px;color:var(--text-muted);">Every small promise you kept built this rank, Nandini.</p>
        <button type="button" class="gr-btn gr-btn-pri" id="gr-fx-close">Keep playing</button>
      </div>`;
    wrap.addEventListener('click', (e) => {
      if (e.target === wrap || e.target.id === 'gr-fx-close') wrap.remove();
    });
    document.body.appendChild(wrap);
  }

  function showChestOverlay(card, theme, collectedIds) {
    if (typeof document === 'undefined' || !card) return;
    const old = document.getElementById('gr-fx-overlay');
    if (old) old.remove();
    const wrap = document.createElement('div');
    wrap.className = 'gr-modal-backdrop';
    wrap.id = 'gr-fx-overlay';
    applyTheme(wrap, theme);
    const total = CHEST_CARDS.length;
    const owned = collectedIds ? collectedIds.size : 1;
    wrap.innerHTML = `
      <div class="gr-modal" role="dialog" aria-modal="true" style="text-align:center;align-items:center;">
        <div style="font-size:12px;font-weight:700;letter-spacing:0.05em;color:var(--home-ink);text-transform:uppercase;">Daily Chest Opened!</div>
        <svg width="84" height="84" viewBox="0 0 48 48" fill="none" stroke="var(--home-pri)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="background:var(--home-tint);border-radius:18px;padding:10px;border:1px solid var(--home-line);">
          ${card.svg}
        </svg>
        <h3 style="margin:0;font-size:19px;">${card.title}</h3>
        <p style="margin:0;font-size:13px;font-style:italic;color:var(--text-muted);">“${card.quote}”</p>
        <div style="font-size:11.5px;color:var(--text-muted);">Sticker album: ${owned} / ${total} collected</div>
        <button type="button" class="gr-btn gr-btn-pri" id="gr-fx-close">Collect sticker</button>
      </div>`;
    wrap.addEventListener('click', (e) => {
      if (e.target === wrap || e.target.id === 'gr-fx-close') wrap.remove();
    });
    document.body.appendChild(wrap);
  }

  return {
    CHEST_CARDS,
    playChime,
    flyXpOrbs,
    pickChestCardForDate,
    showLevelUpOverlay,
    showChestOverlay
  };
}));
