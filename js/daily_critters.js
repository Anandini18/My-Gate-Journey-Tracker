/**
 * daily_critters.js - Mascot, tick celebrations, ambient critters & big moments
 * Reuses js/critters.js (PageCritters) builders & outline style. Zero animation libs.
 */
(function (root) {
  'use strict';

  const DailyGoals = root.DailyGoals = root.DailyGoals || {};
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const DAY_CRITTER_TYPES = ['cat', 'panda', 'fox', 'frog', 'chick', 'bunny'];
  const SPEECH_HAPPY = [
    'Purr! +5 focus unlocked!',
    'Soft paws, steady rhythm!',
    'Every checkmark compounds.',
    'Headpats received. Let us roll!'
  ];
  const SPEECH_WORRIED = [
    'Deep breath — tap Rebalance!',
    'Small steps shrink any backlog.'
  ];
  const TRICK_CLASSES = ['is-trick-hop', 'is-trick-spin', 'is-trick-wiggle'];

  const crState = {
    pets: 0,
    ambientLayer: null,
    visibilityBound: false,
    paneObserverBound: false,
    celebrationTimer: null,
    speechTimer: null
  };

  function isCrittersEnabled() {
    try {
      if (typeof DailyGoals.getSettings === 'function' && DailyGoals.getSettings().calm) {
        return false;
      }
      if (root.PageCritters && typeof root.PageCritters.isEnabled === 'function') {
        return root.PageCritters.isEnabled();
      }
    } catch (_) {
      // Fallback enabled
    }
    return true;
  }

  function prefersReducedMotion() {
    try {
      return Boolean(
        root.matchMedia &&
        root.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    } catch (_) {
      return false;
    }
  }

  function svgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    const map = attrs || {};
    const keys = Object.keys(map);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (map[k] !== undefined && map[k] !== null) {
        el.setAttribute(k, String(map[k]));
      }
    }
    return el;
  }

  function createOutlineSvg(vb, cls) {
    return svgEl('svg', {
      viewBox: vb || '0 0 64 56',
      fill: 'none',
      stroke: 'var(--critter, var(--dg-accent))',
      'stroke-width': '2.1',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      class: cls || 'dg-critter-svg',
      'aria-hidden': 'true'
    });
  }

  function cloneExistingCritterSvg(subjectKey, extraClass) {
    try {
      const registry = root.PageCritters && root.PageCritters.CRITTERS;
      const spec = registry && registry[String(subjectKey)];
      if (spec && typeof spec.buildSVG === 'function') {
        const svg = spec.buildSVG(true);
        if (svg) {
          svg.setAttribute('aria-hidden', 'true');
          if (extraClass) svg.classList.add(extraClass);
          return svg;
        }
      }
    } catch (_) {
      // Fallback if PageCritters absent
    }
    return null;
  }

  /* ---------- New Outline SVG Critters (matching PageCritters style) ---------- */

  function buildCatMascotSvg(mood) {
    const svg = createOutlineSvg('0 0 68 58', 'dg-mascot-svg');
    const soft = 'var(--critter-soft, var(--dg-accent-soft))';

    // Tail
    svg.appendChild(svgEl('path', {
      class: 'dg-mascot-tail',
      d: 'M18 42 C9 42 7 31 13 28 C16 27 17 31 15 34'
    }));

    // Round body / head
    svg.appendChild(svgEl('path', {
      d: 'M20 23 L19 11 L28 17 C31 16 37 16 40 17 L49 11 L48 23 C52 27 53 35 49 41 C45 47 23 47 19 41 C15 35 16 27 20 23 Z',
      fill: soft
    }));

    // Whiskers
    svg.appendChild(svgEl('path', { d: 'M18 33 L11 31 M18 36 L11 37 M50 33 L57 31 M50 36 L57 37', 'stroke-width': '1.4' }));

    if (mood === 'sleepy') {
      // Closed relaxed eyes + floating z z z
      svg.appendChild(svgEl('path', { d: 'M26 29 Q28.5 31 31 29', 'stroke-width': '1.7' }));
      svg.appendChild(svgEl('path', { d: 'M37 29 Q39.5 31 42 29', 'stroke-width': '1.7' }));
      svg.appendChild(svgEl('path', { d: 'M32 35 Q34 36.5 36 35', 'stroke-width': '1.5' }));
    } else if (mood === 'worried') {
      // Gentle worried brows + small sweat drop
      svg.appendChild(svgEl('path', { d: 'M25 24 L30 26 M43 24 L38 26', 'stroke-width': '1.5' }));
      svg.appendChild(svgEl('circle', { cx: '28.5', cy: '29', r: '1.5', fill: 'var(--critter, var(--dg-accent))', stroke: 'none' }));
      svg.appendChild(svgEl('circle', { cx: '39.5', cy: '29', r: '1.5', fill: 'var(--critter, var(--dg-accent))', stroke: 'none' }));
      svg.appendChild(svgEl('path', { d: 'M31 36 Q34 34 37 36', 'stroke-width': '1.5' }));
      svg.appendChild(svgEl('path', {
        class: 'dg-mascot-sweat',
        d: 'M53 16 C55 19 56 21 54.5 23 C53 24 51.5 23 51.5 21 C51.5 19 53 16 53 16 Z',
        fill: soft,
        'stroke-width': '1.4'
      }));
    } else if (mood === 'dancing') {
      // Joyful curved eyes + big smile + raised paws
      svg.appendChild(svgEl('path', { d: 'M26 29 Q28.5 25.5 31 29', 'stroke-width': '1.8' }));
      svg.appendChild(svgEl('path', { d: 'M37 29 Q39.5 25.5 42 29', 'stroke-width': '1.8' }));
      svg.appendChild(svgEl('path', { d: 'M31 34 Q34 38 37 34', 'stroke-width': '1.6' }));
      svg.appendChild(svgEl('path', { d: 'M17 34 L12 26 M51 34 L56 26', 'stroke-width': '1.9' }));
    } else {
      // Bouncing alert happy cat
      svg.appendChild(svgEl('circle', { cx: '28.5', cy: '28.5', r: '1.6', fill: 'var(--critter, var(--dg-accent))', stroke: 'none' }));
      svg.appendChild(svgEl('circle', { cx: '39.5', cy: '28.5', r: '1.6', fill: 'var(--critter, var(--dg-accent))', stroke: 'none' }));
      svg.appendChild(svgEl('path', { d: 'M31.5 34 Q34 36.8 36.5 34', 'stroke-width': '1.6' }));
    }

    // Little nose
    svg.appendChild(svgEl('circle', { cx: '34', cy: '32', r: '1.1', fill: 'var(--critter, var(--dg-accent))', stroke: 'none' }));
    return svg;
  }

  function buildRoundCatMiniSvg() {
    const svg = createOutlineSvg('0 0 48 44', 'dg-cell-critter-svg');
    svg.appendChild(svgEl('path', {
      d: 'M12 18 L12 8 L20 14 C22 13 26 13 28 14 L36 8 L36 18 C39 22 39 30 35 35 C31 39 17 39 13 35 C9 30 9 22 12 18 Z',
      fill: 'var(--critter-soft, var(--dg-accent-soft))'
    }));
    svg.appendChild(svgEl('circle', { cx: '20', cy: '23', r: '1.4', fill: 'var(--critter, var(--dg-accent))', stroke: 'none' }));
    svg.appendChild(svgEl('circle', { cx: '28', cy: '23', r: '1.4', fill: 'var(--critter, var(--dg-accent))', stroke: 'none' }));
    svg.appendChild(svgEl('path', { d: 'M22 27 Q24 29 26 27', 'stroke-width': '1.5' }));
    return svg;
  }

  function buildPandaMiniSvg() {
    const svg = createOutlineSvg('0 0 48 44', 'dg-cell-critter-svg');
    const ink = 'var(--critter, var(--dg-accent))';
    svg.appendChild(svgEl('circle', { cx: '13', cy: '13', r: '4.5', fill: 'var(--critter-soft, var(--dg-accent-soft))' }));
    svg.appendChild(svgEl('circle', { cx: '35', cy: '13', r: '4.5', fill: 'var(--critter-soft, var(--dg-accent-soft))' }));
    svg.appendChild(svgEl('circle', { cx: '24', cy: '24', r: '13', fill: 'var(--critter-soft, var(--dg-accent-soft))' }));
    svg.appendChild(svgEl('ellipse', { cx: '19', cy: '22', rx: '2.8', ry: '3.4', transform: 'rotate(-15 19 22)' }));
    svg.appendChild(svgEl('ellipse', { cx: '29', cy: '22', rx: '2.8', ry: '3.4', transform: 'rotate(15 29 22)' }));
    svg.appendChild(svgEl('circle', { cx: '19.3', cy: '21.8', r: '1.1', fill: ink, stroke: 'none' }));
    svg.appendChild(svgEl('circle', { cx: '28.7', cy: '21.8', r: '1.1', fill: ink, stroke: 'none' }));
    svg.appendChild(svgEl('path', { d: 'M22 28 Q24 30.5 26 28', 'stroke-width': '1.5' }));
    return svg;
  }

  function buildChickMiniSvg() {
    const svg = createOutlineSvg('0 0 48 44', 'dg-cell-critter-svg');
    const ink = 'var(--critter, var(--dg-accent))';
    svg.appendChild(svgEl('path', { d: 'M24 9 Q22 5 26 6 Q28 7 25 10', 'stroke-width': '1.6' }));
    svg.appendChild(svgEl('circle', { cx: '24', cy: '24', r: '12', fill: 'var(--critter-soft, var(--dg-accent-soft))' }));
    svg.appendChild(svgEl('circle', { cx: '19.5', cy: '22', r: '1.4', fill: ink, stroke: 'none' }));
    svg.appendChild(svgEl('circle', { cx: '28.5', cy: '22', r: '1.4', fill: ink, stroke: 'none' }));
    svg.appendChild(svgEl('polygon', { points: '22,25 26,25 24,28', fill: ink }));
    svg.appendChild(svgEl('path', { d: 'M12 24 C9 21 9 27 12 27 M36 24 C39 21 39 27 36 27', 'stroke-width': '1.6' }));
    return svg;
  }

  function buildBunnyMiniSvg() {
    const svg = createOutlineSvg('0 0 48 44', 'dg-cell-critter-svg');
    const ink = 'var(--critter, var(--dg-accent))';
    svg.appendChild(svgEl('ellipse', { cx: '18', cy: '12', rx: '3.2', ry: '8', fill: 'var(--critter-soft, var(--dg-accent-soft))' }));
    svg.appendChild(svgEl('ellipse', { cx: '30', cy: '12', rx: '3.2', ry: '8', fill: 'var(--critter-soft, var(--dg-accent-soft))' }));
    svg.appendChild(svgEl('circle', { cx: '24', cy: '27', r: '11.5', fill: 'var(--critter-soft, var(--dg-accent-soft))' }));
    svg.appendChild(svgEl('circle', { cx: '20', cy: '26', r: '1.4', fill: ink, stroke: 'none' }));
    svg.appendChild(svgEl('circle', { cx: '28', cy: '26', r: '1.4', fill: ink, stroke: 'none' }));
    svg.appendChild(svgEl('path', { d: 'M22 30 Q24 32 26 30', 'stroke-width': '1.5' }));
    return svg;
  }

  function hashDateIndex(dateStr, mod) {
    let sum = 0;
    const str = String(dateStr || '');
    for (let i = 0; i < str.length; i++) {
      sum = (sum * 31 + str.charCodeAt(i)) % 1000003;
    }
    return sum % mod;
  }

  function getDayCritterSvg(dateStr) {
    const kind = DAY_CRITTER_TYPES[hashDateIndex(dateStr, DAY_CRITTER_TYPES.length)];
    let svg = null;
    if (kind === 'fox') svg = cloneExistingCritterSvg('74', 'dg-cell-critter-svg');
    else if (kind === 'frog') svg = cloneExistingCritterSvg('38', 'dg-cell-critter-svg');
    else if (kind === 'panda') svg = buildPandaMiniSvg();
    else if (kind === 'chick') svg = buildChickMiniSvg();
    else if (kind === 'bunny') svg = buildBunnyMiniSvg();
    else svg = buildRoundCatMiniSvg();

    const wrap = document.createElement('span');
    wrap.className = 'dg-cell-critter';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.setAttribute('data-dg-critter-kind', kind);
    wrap.appendChild(svg);
    return wrap.outerHTML;
  }

  /* ---------- 1. Summary Mascot ---------- */

  function computeMascotMood(stats) {
    const hr = new Date().getHours();
    if (stats && stats.assigned > 0 && stats.percent >= 100) return 'dancing';
    if (stats && (stats.overdue >= 4 || (stats.overdue >= 3 && stats.percent < 100))) return 'worried';
    if (hr >= 22 || hr < 6) return 'sleepy';
    if (stats && (stats.done > 0 || stats.percent > 0)) return 'bouncing';
    return hr >= 6 && hr < 12 ? 'bouncing' : 'sleepy';
  }

  function mountMascot(containerEl, stats) {
    if (!containerEl) return;
    if (!isCrittersEnabled()) {
      containerEl.innerHTML = '';
      return;
    }

    const mood = computeMascotMood(stats);
    const pct = stats ? Math.round(stats.percent || 0) : 0;

    let statusPillHtml = '';
    if (mood === 'sleepy') {
      statusPillHtml = '<span class="dg-mascot-zzz" aria-hidden="true">z z z</span>';
    } else if (mood === 'bouncing') {
      statusPillHtml = `<span class="dg-mascot-pct" aria-hidden="true">${pct}%</span>`;
    } else if (mood === 'dancing') {
      statusPillHtml = '<span class="dg-mascot-confetti" aria-hidden="true">✦ ✧ ✦</span>';
    } else if (mood === 'worried') {
      statusPillHtml = '<span class="dg-mascot-pct" aria-hidden="true">stay steady</span>';
    }

    const showPetTip = crState.pets === 0;
    containerEl.innerHTML = `
      <div class="dg-mascot-wrap is-mood-${mood}">
        ${statusPillHtml}
        <button
          type="button"
          class="dg-mascot-btn"
          data-dg-action="pet-mascot"
          aria-label="Study companion mascot (${mood}). Click to pet."
        >
          ${showPetTip ? '<span class="dg-mascot-tooltip" aria-hidden="true">Pet it!</span>' : ''}
          <span class="dg-mascot-speech" aria-hidden="true"></span>
        </button>
      </div>
    `;

    const btn = containerEl.querySelector('.dg-mascot-btn');
    if (btn) {
      btn.insertBefore(buildCatMascotSvg(mood), btn.firstChild);
    }
  }

  function handleMascotPet(btn) {
    if (!btn) return;
    crState.pets += 1;

    const tip = btn.querySelector('.dg-mascot-tooltip');
    if (tip) tip.remove();

    const wrap = btn.closest('.dg-mascot-wrap');
    const isWorried = wrap && wrap.classList.contains('is-mood-worried');
    const speechPool = isWorried ? SPEECH_WORRIED : SPEECH_HAPPY;
    const msg = (DailyGoals.garden && typeof DailyGoals.garden.getEncouragingLine === 'function' && !isWorried)
      ? DailyGoals.garden.getEncouragingLine(crState.pets)
      : speechPool[crState.pets % speechPool.length];

    const speechEl = btn.querySelector('.dg-mascot-speech');
    if (speechEl) {
      speechEl.textContent = msg;
      speechEl.classList.add('is-visible');
      clearTimeout(crState.speechTimer);
      crState.speechTimer = setTimeout(() => {
        speechEl.classList.remove('is-visible');
      }, 2100);
    }

    if (!prefersReducedMotion()) {
      TRICK_CLASSES.forEach(cls => btn.classList.remove(cls));
      void btn.offsetWidth;
      const trick = TRICK_CLASSES[Math.floor(Math.random() * TRICK_CLASSES.length)];
      btn.classList.add(trick);
      setTimeout(() => btn.classList.remove(trick), 680);
    }
  }

  /* ---------- 2. Tick Celebration & Micro Bursts ---------- */

  function spawnTickBurst(sourceEl) {
    if (!sourceEl || prefersReducedMotion() || !isCrittersEnabled() || typeof document === 'undefined') return;
    const rect = sourceEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    const burstLayer = document.createElement('div');
    burstLayer.className = 'dg-burst-layer';
    burstLayer.setAttribute('aria-hidden', 'true');

    const count = 6;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const dist = 22 + (i % 2) * 10;
      const dx = Math.cos(ang) * dist;
      const dy = Math.sin(ang) * dist;

      const p = document.createElement('span');
      p.className = 'dg-burst-particle';
      p.style.left = `${cx.toFixed(1)}px`;
      p.style.top = `${cy.toFixed(1)}px`;
      p.style.setProperty('--bx', `${dx.toFixed(1)}px`);
      p.style.setProperty('--by', `${dy.toFixed(1)}px`);
      p.textContent = i % 2 === 0 ? '🐾' : '✦';
      burstLayer.appendChild(p);
    }

    document.body.appendChild(burstLayer);
    setTimeout(() => {
      if (burstLayer.parentNode) burstLayer.parentNode.removeChild(burstLayer);
    }, 650);
  }

  function spawnModalMiniConfetti() {
    if (prefersReducedMotion() || !isCrittersEnabled() || typeof document === 'undefined') return;
    const card = document.querySelector('#modal-container .dg-modal-card');
    if (!card) return;

    const wrap = document.createElement('div');
    wrap.className = 'dg-modal-confetti';
    wrap.setAttribute('aria-hidden', 'true');

    for (let i = 0; i < 16; i++) {
      const dot = document.createElement('span');
      dot.className = 'dg-confetti-piece';
      dot.style.left = `${8 + ((i * 5.7) % 84)}%`;
      dot.style.setProperty('--cx', `${((i % 5) - 2) * 14}px`);
      dot.style.setProperty('--crot', `${(i * 47) % 360}deg`);
      dot.style.animationDelay = `${(i % 4) * 55}ms`;
      wrap.appendChild(dot);
    }

    card.appendChild(wrap);
    setTimeout(() => {
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
    }, 1500);
  }

  function onTick(el, payload) {
    if (!payload || !payload.done) return;

    if (el) {
      const row = el.closest('.dg-detail-row');
      if (row) {
        row.classList.add('is-just-ticked');
        setTimeout(() => row.classList.remove('is-just-ticked'), 480);
      }
      spawnTickBurst(el);
    }

    if (payload.date && typeof DailyGoals.getDayView === 'function') {
      const dv = DailyGoals.getDayView(payload.date);
      if (dv.assigned > 0 && dv.remaining === 0) {
        spawnModalMiniConfetti();
      }
    }

    if (DailyGoals.garden && typeof DailyGoals.garden.maybeTriggerTickSurprise === 'function') {
      DailyGoals.garden.maybeTriggerTickSurprise();
    }

    if (typeof DailyGoals.getStats === 'function') {
      const wk = DailyGoals.getStats('week');
      if (wk.assigned > 0 && wk.remaining === 0) {
        triggerBigMoment('week');
      }
    }
  }

  /* ---------- 3. Ambient Layer ---------- */

  function destroyAmbient() {
    if (crState.ambientLayer && crState.ambientLayer.parentNode) {
      crState.ambientLayer.parentNode.removeChild(crState.ambientLayer);
    }
    crState.ambientLayer = null;

    if (crState.celebrationTimer) {
      clearTimeout(crState.celebrationTimer);
      crState.celebrationTimer = null;
    }
    const existingCel = typeof document !== 'undefined' ? document.getElementById('dg-celebration-layer') : null;
    if (existingCel && existingCel.parentNode) {
      existingCel.parentNode.removeChild(existingCel);
    }
  }

  function bindLifecycleListenersOnce() {
    if (typeof document === 'undefined') return;

    if (!crState.visibilityBound) {
      crState.visibilityBound = true;
      document.addEventListener('visibilitychange', () => {
        if (crState.ambientLayer) {
          crState.ambientLayer.classList.toggle('is-paused', Boolean(document.hidden));
        }
      });

      document.addEventListener('click', (e) => {
        const petBtn = e.target && e.target.closest ? e.target.closest('[data-dg-action="pet-mascot"]') : null;
        if (petBtn) {
          handleMascotPet(petBtn);
        }
      });
    }

    if (!crState.paneObserverBound && typeof MutationObserver === 'function') {
      const pane = document.getElementById('pane-daily');
      if (pane) {
        crState.paneObserverBound = true;
        const obs = new MutationObserver(() => {
          if (!pane.classList.contains('active')) {
            destroyAmbient();
          }
        });
        obs.observe(pane, { attributes: true, attributeFilter: ['class'] });
      }
    }
  }

  function initAmbient(paneEl) {
    bindLifecycleListenersOnce();
    destroyAmbient();

    const pane = paneEl || (typeof document !== 'undefined' ? document.getElementById('pane-daily') : null);
    if (!pane || !pane.classList.contains('active') || !isCrittersEnabled() || prefersReducedMotion()) {
      return;
    }

    const layer = document.createElement('div');
    layer.className = 'dg-ambient-layer';
    layer.setAttribute('aria-hidden', 'true');
    if (document.hidden) layer.classList.add('is-paused');

    // Bottom tiny strollers (reuse PageCritters SVGs cleanly)
    const strollers = [
      { id: '45', dur: '26s', delay: '-4s', bottom: '12px' },
      { id: '86', dur: '31s', delay: '-15s', bottom: '18px' },
      { id: '37', dur: '29s', delay: '-9s', bottom: '10px' },
      { id: '35', dur: '24s', delay: '-19s', bottom: '15px' }
    ];
    strollers.forEach(cfg => {
      const svg = cloneExistingCritterSvg(cfg.id, 'dg-ambient-svg');
      if (!svg) return;
      const actor = document.createElement('div');
      actor.className = 'dg-ambient-walker';
      actor.style.bottom = cfg.bottom;
      actor.style.animationDuration = cfg.dur;
      actor.style.animationDelay = cfg.delay;
      actor.appendChild(svg);
      layer.appendChild(actor);
    });

    // Hero drifter (butterfly / bird)
    const flyerSvg = cloneExistingCritterSvg('141', 'dg-ambient-svg') || cloneExistingCritterSvg('36', 'dg-ambient-svg');
    if (flyerSvg) {
      const flyer = document.createElement('div');
      flyer.className = 'dg-ambient-flyer';
      flyer.appendChild(flyerSvg);
      layer.appendChild(flyer);
    }

    pane.appendChild(layer);
    crState.ambientLayer = layer;
  }

  /* ---------- 4. Big Moments (under 2.5s, <= 40 elements, canvas-free) ---------- */

  function triggerBigMoment(kind, subjectId) {
    if (prefersReducedMotion() || !isCrittersEnabled() || typeof document === 'undefined') return;

    const existing = document.getElementById('dg-celebration-layer');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
    if (crState.celebrationTimer) clearTimeout(crState.celebrationTimer);

    const layer = document.createElement('div');
    layer.id = 'dg-celebration-layer';
    layer.className = 'dg-celebration-layer';
    layer.setAttribute('aria-hidden', 'true');
    if (subjectId) layer.setAttribute('data-subject', String(subjectId));

    // 26 confetti elements + 4 parading critters = 30 total (capped <= 40)
    for (let i = 0; i < 26; i++) {
      const piece = document.createElement('span');
      piece.className = 'dg-big-confetti';
      piece.style.left = `${4 + ((i * 3.6) % 92)}%`;
      piece.style.setProperty('--dx', `${((i % 7) - 3) * 26}px`);
      piece.style.setProperty('--rot', `${(i * 67) % 360}deg`);
      piece.style.animationDelay = `${(i % 6) * 65}ms`;
      layer.appendChild(piece);
    }

    const paradeIds = subjectId ? [String(subjectId), '74', '38', '141'] : ['74', '38', '141', '37'];
    for (let i = 0; i < paradeIds.length; i++) {
      const svg = cloneExistingCritterSvg(paradeIds[i], 'dg-parade-svg') || buildRoundCatMiniSvg();
      const runner = document.createElement('div');
      runner.className = 'dg-parade-critter';
      runner.style.bottom = `${18 + (i % 2) * 38}px`;
      runner.style.animationDelay = `${i * 150}ms`;
      runner.appendChild(svg);
      layer.appendChild(runner);
    }

    document.body.appendChild(layer);
    crState.celebrationTimer = setTimeout(() => {
      if (layer.parentNode) layer.parentNode.removeChild(layer);
      crState.celebrationTimer = null;
    }, 2300);
  }

  /* ---------- 5. Reactive Summary Scene (Archer + Critter + Ring) ---------- */

  function getSkyPeriod() {
    const hr = new Date().getHours();
    if (hr >= 5 && hr < 11) return 'dawn';
    if (hr >= 11 && hr < 17) return 'noon';
    if (hr >= 17 && hr < 20) return 'dusk';
    return 'night';
  }

  function buildSummarySceneHtml(percent, justTicked, rangeLabel) {
    const pct = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)));
    const stateCls = pct >= 100
      ? 'is-state-full'
      : (pct >= 50 ? 'is-state-mid' : (pct > 0 ? 'is-state-low' : 'is-state-idle'));
    const shootCls = justTicked && !prefersReducedMotion() ? ' is-shooting' : '';
    const sky = getSkyPeriod();

    // Large 140px completion ring as "sun" at upper-left
    const size = 140;
    const stroke = 10;
    const r = (size - stroke) / 2;
    const circ = 2 * Math.PI * r;
    const offset = circ * (1 - pct / 100);

    // Ground line at 85% height (y = 118 in viewBox 0 0 260 138)
    const drawHandX = pct >= 50 ? 40 : (pct > 0 ? 48 : 56);
    const showQuiver = pct >= 50;
    const isFull = pct >= 100;

    // Critter sitting ON ground line y=118 (feet exactly at y=118, between archer x=60 and target x=216)
    const critterMoodCls = isFull ? 'is-happy' : (pct > 0 ? 'is-perky' : 'is-sleepy');
    const critterEyes = isFull
      ? '<path d="M132 109 Q134 107 136 109"/><path d="M140 109 Q142 107 144 109"/>'
      : (pct > 0
        ? '<circle cx="134" cy="109" r="1.2" fill="currentColor" stroke="none"/><circle cx="142" cy="109" r="1.2" fill="currentColor" stroke="none"/>'
        : '<path d="M132 109 Q134 110.5 136 109"/><path d="M140 109 Q142 110.5 144 109"/>');

    return `
      <div class="dg-scene-card is-sky-${sky} ${stateCls}${shootCls}">
        <div class="dg-scene-ring-wrap dg-scene-sun" aria-label="${pct}% ${rangeLabel || 'of today'}">
          <svg class="dg-ring-svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
            <circle class="dg-ring-track" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}"></circle>
            <circle class="dg-ring-prog dg-sum-ring-prog" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"></circle>
          </svg>
          <div class="dg-sum-ring-center">
            <span class="dg-sum-pct" data-dg-stat="percent">${pct}%</span>
            <span class="dg-sum-pct-lbl">${rangeLabel || 'of today'}</span>
          </div>
        </div>

        <svg class="dg-scene-svg" viewBox="0 0 260 138" fill="none" stroke="var(--dg-accent)" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <!-- Full-width dashed ground line at ~85% height -->
          <line x1="8" y1="118" x2="252" y2="118" stroke-dasharray="4 5" opacity="0.35"/>

          <!-- Target stand at lower-right on ground line y=118 -->
          <line x1="222" y1="90" x2="222" y2="118"/>
          <line x1="212" y1="118" x2="232" y2="118"/>
          <circle cx="222" cy="70" r="19" opacity="0.4"/>
          <circle cx="222" cy="70" r="10.5" opacity="0.72"/>
          <circle class="dg-scene-bull" cx="222" cy="70" r="3.2" fill="var(--dg-accent)" stroke="none"/>
          ${isFull ? '<circle class="dg-scene-ripple" cx="222" cy="70" r="19" opacity="0.5"/>' : ''}
          ${isFull
            ? '<g class="dg-scene-bubble"><rect x="174" y="23" width="80" height="20" rx="10" fill="var(--dg-accent-soft)" stroke="var(--dg-accent)" stroke-width="1.35"/><text x="214" y="36" text-anchor="middle" font-size="8.5" font-family="inherit" font-weight="600" fill="var(--dg-accent)" stroke="none">goal achieved!</text></g>'
            : '<g class="dg-scene-bubble dg-scene-hit-bubble"><rect x="174" y="23" width="80" height="20" rx="10" fill="var(--dg-accent-soft)" stroke="var(--dg-accent)" stroke-width="1.35"/><text x="214" y="36" text-anchor="middle" font-size="8.5" font-family="inherit" font-weight="600" fill="var(--dg-accent)" stroke="none">goal achieved!</text></g>'}

          <!-- Quiver (50-99% & 100%) -->
          ${showQuiver ? '<line x1="36" y1="60" x2="30" y2="80" stroke-width="2.6" opacity="0.65"/><line x1="34" y1="57" x2="33" y2="61" stroke-width="1.4"/><line x1="37" y1="58" x2="36" y2="62" stroke-width="1.4"/>' : ''}

          <!-- Stickman archer at lower-left on ground line y=118 -->
          <path d="M39.5 40.5 L40 34.5 L43.5 37.5 L46 33 L48.5 37.5 L52 34.5 L52.5 40.5 Z" fill="var(--dg-accent-soft)" stroke-width="1.5"/>
          <circle cx="46" cy="48" r="7.5"/>
          <line x1="46" y1="55.5" x2="46" y2="92"/>
          <polyline points="46,92 37,118"/>
          <polyline points="46,92 55,118"/>

          <!-- Bow arm & Draw arm -->
          <line x1="46" y1="64" x2="76" y2="70"/>
          <polyline points="46,64 34,70 ${drawHandX},70"/>

          <!-- Bow & String -->
          <path d="M76 52 Q88 70 76 88" stroke-width="2.1"/>
          <polyline points="76,52 ${drawHandX},70 76,88" stroke-width="1.25" opacity="0.7"/>

          <!-- Arrow -->
          ${isFull
            ? '<g class="dg-scene-planted"><line x1="190" y1="70" x2="219" y2="70" stroke-width="1.75"/><polygon points="221,70 215,67.5 215,72.5" fill="var(--dg-accent)" stroke="none"/></g>'
            : `<g class="dg-scene-arrow"><line x1="${drawHandX}" y1="70" x2="100" y2="70" stroke-width="1.75"/><polygon points="102,70 96,67.5 96,72.5" fill="var(--dg-accent)" stroke="none"/></g>`
          }

          <!-- Critter sitting with feet on y=118 (no overlap) -->
          <g class="dg-scene-critter ${critterMoodCls}">
            <path d="M128 106 L129 99 L133 102 C136 101 140 101 143 102 L147 99 L148 106 C150 110 148 117 144 118 L132 118 C128 117 126 110 128 106 Z" fill="var(--dg-accent-soft)" stroke-width="1.5"/>
            ${critterEyes}
            <path d="M136 113 Q138 115 140 113" stroke-width="1.3"/>
            <path d="M148 115 C153 115 154 110 151 109" stroke-width="1.4"/>
          </g>
        </svg>
      </div>
    `;
  }

  function buildHeroIllustrationHtml(percent, justTicked) {
    const pct = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)));
    const stateCls = pct >= 100
      ? 'is-state-full'
      : (pct >= 50 ? 'is-state-mid' : (pct > 0 ? 'is-state-low' : 'is-state-idle'));
    const animEnabled = !prefersReducedMotion() && isCrittersEnabled();
    const shootCls = justTicked && animEnabled ? ' is-shooting' : '';
    const loopCls = animEnabled ? ' is-animating' : '';
    const drawHandX = pct >= 50 ? 40 : (pct > 0 ? 48 : 56);
    const showQuiver = pct >= 50;
    const isFull = pct >= 100;

    return `
      <div class="dg-hero-art-inner ${stateCls}${loopCls}${shootCls}">
        <svg class="dg-hero-svg" viewBox="0 0 260 138" fill="none" stroke="var(--dg-accent)" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line x1="8" y1="118" x2="252" y2="118" stroke-dasharray="4 5" opacity="0.35"/>

          <line x1="222" y1="90" x2="222" y2="118"/>
          <line x1="212" y1="118" x2="232" y2="118"/>
          <circle cx="222" cy="70" r="19" opacity="0.4"/>
          <circle cx="222" cy="70" r="10.5" opacity="0.72"/>
          <circle class="dg-scene-bull" cx="222" cy="70" r="3.2" fill="var(--dg-accent)" stroke="none"/>
          ${isFull ? '<circle class="dg-scene-ripple" cx="222" cy="70" r="19" opacity="0.5"/>' : ''}
          ${isFull
            ? '<g class="dg-scene-bubble"><rect x="174" y="23" width="80" height="20" rx="10" fill="var(--dg-accent-soft)" stroke="var(--dg-accent)" stroke-width="1.35"/><text x="214" y="36" text-anchor="middle" font-size="8.5" font-family="inherit" font-weight="600" fill="var(--dg-accent)" stroke="none">goal achieved!</text></g>'
            : '<g class="dg-scene-bubble dg-scene-hit-bubble"><rect x="174" y="23" width="80" height="20" rx="10" fill="var(--dg-accent-soft)" stroke="var(--dg-accent)" stroke-width="1.35"/><text x="214" y="36" text-anchor="middle" font-size="8.5" font-family="inherit" font-weight="600" fill="var(--dg-accent)" stroke="none">goal achieved!</text></g>'}

          ${showQuiver ? '<line x1="36" y1="60" x2="30" y2="80" stroke-width="2.6" opacity="0.65"/><line x1="34" y1="57" x2="33" y2="61" stroke-width="1.4"/><line x1="37" y1="58" x2="36" y2="62" stroke-width="1.4"/>' : ''}

          <path d="M39.5 40.5 L40 34.5 L43.5 37.5 L46 33 L48.5 37.5 L52 34.5 L52.5 40.5 Z" fill="var(--dg-accent-soft)" stroke-width="1.5"/>
          <circle cx="46" cy="48" r="7.5"/>
          <line x1="46" y1="55.5" x2="46" y2="92"/>
          <polyline points="46,92 37,118"/>
          <polyline points="46,92 55,118"/>

          <line x1="46" y1="64" x2="76" y2="70"/>
          <polyline points="46,64 34,70 ${drawHandX},70"/>

          <path d="M76 52 Q88 70 76 88" stroke-width="2.1"/>
          <polyline points="76,52 ${drawHandX},70 76,88" stroke-width="1.25" opacity="0.7"/>

          ${isFull
            ? '<g class="dg-scene-planted"><line x1="190" y1="70" x2="219" y2="70" stroke-width="1.75"/><polygon points="221,70 215,67.5 215,72.5" fill="var(--dg-accent)" stroke="none"/></g>'
            : `<g class="dg-hero-arrow-fly"><line x1="${drawHandX}" y1="70" x2="100" y2="70" stroke-width="1.75"/><polygon points="102,70 96,67.5 96,72.5" fill="var(--dg-accent)" stroke="none"/></g>`
          }
        </svg>
      </div>
    `;
  }

  function celebrateSummaryMilestone(cardEl) {
    if (!cardEl || prefersReducedMotion() || !isCrittersEnabled() || typeof document === 'undefined') return;
    const prev = cardEl.querySelector('.dg-sum-confetti');
    if (prev) prev.remove();

    const wrap = document.createElement('div');
    wrap.className = 'dg-sum-confetti';
    wrap.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 22; i++) {
      const dot = document.createElement('span');
      dot.className = 'dg-confetti-piece';
      dot.style.left = `${6 + ((i * 4.3) % 88)}%`;
      dot.style.setProperty('--cx', `${((i % 5) - 2) * 16}px`);
      dot.style.setProperty('--crot', `${(i * 53) % 360}deg`);
      dot.style.animationDelay = `${(i % 5) * 50}ms`;
      wrap.appendChild(dot);
    }
    cardEl.appendChild(wrap);
    setTimeout(() => {
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
    }, 1800);
  }

  Object.assign(DailyGoals, {
    critters: {
      mountMascot: mountMascot,
      onTick: onTick,
      getDayCritterSvg: getDayCritterSvg,
      initAmbient: initAmbient,
      destroyAmbient: destroyAmbient,
      triggerBigMoment: triggerBigMoment,
      buildSummarySceneHtml: buildSummarySceneHtml,
      buildHeroIllustrationHtml: buildHeroIllustrationHtml,
      celebrateSummaryMilestone: celebrateSummaryMilestone
    },
    onTick: onTick
  });
})(typeof window !== 'undefined' ? window : globalThis);
