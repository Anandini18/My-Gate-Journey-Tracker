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

  // =========================================================================
  // Dancing Stickman Hero Animation (22-pose seamless loop + speech bubble)
  // =========================================================================
  const dancePhrases = [
    'Yeahhhh! Goal achieved!',
    'Yeahhhh!',
    'Goal achieved!',
    'Nailed it!',
    'Study mode: ON!',
    'Brain gains!',
    'Locked in!',
    'Ta-da!'
  ];

  // Each pose defines 2D joint coordinates in viewBox(0..260, 0..138) around center x=122, ground y=118.
  const dancePoses = [
    { name: 'Thinking scratch', dur: 960, comicMark: 'q', hx: 122, hy: 47, sx: 122, sy: 56, px: 122, py: 88, lelx: 106, lely: 46, lhx: 112, lhy: 34, relx: 136, rely: 72, rhx: 124, rhy: 86, lkx: 115, lky: 103, lfx: 110, lfy: 118, rkx: 129, rky: 103, rfx: 134, rfy: 118, tx: 0, ty: 0, rot: -3, scaleX: 1, shadow: 1 },
    { name: 'Hyped !!! cheer', dur: 920, comicMark: 'ex', hx: 122, hy: 46, sx: 122, sy: 55, px: 122, py: 87, lelx: 102, lely: 42, lhx: 90, lhy: 26, relx: 142, rely: 42, rhx: 154, rhy: 26, lkx: 112, lky: 103, lfx: 108, lfy: 118, rkx: 132, rky: 103, rfx: 136, rfy: 118, tx: 0, ty: 0, rot: 0, scaleX: 1, shadow: 1 },
    { name: 'Power squat', dur: 940, comicMark: 'pop', hx: 122, hy: 57, sx: 122, sy: 66, px: 122, py: 95, lelx: 102, lely: 68, lhx: 96, lhy: 82, relx: 142, rely: 68, rhx: 148, rhy: 82, lkx: 102, lky: 102, lfx: 108, lfy: 118, rkx: 142, rky: 102, rfx: 136, rfy: 118, tx: 0, ty: 3, rot: 0, scaleX: 1, shadow: 1.12 },
    { name: 'Disco point right', dur: 920, hx: 122, hy: 46, sx: 122, sy: 55, px: 120, py: 88, lelx: 108, lely: 72, lhx: 112, lhy: 85, relx: 140, rely: 44, rhx: 158, rhy: 28, lkx: 112, lky: 103, lfx: 108, lfy: 118, rkx: 132, rky: 102, rfx: 138, rfy: 118, tx: 0, ty: 0, rot: -6, scaleX: 1, shadow: 1 },
    { name: 'Disco point left', dur: 920, hx: 122, hy: 46, sx: 122, sy: 55, px: 124, py: 88, lelx: 104, lely: 44, lhx: 86, lhy: 28, relx: 136, rely: 72, rhx: 132, rhy: 85, lkx: 112, lky: 102, lfx: 106, lfy: 118, rkx: 132, rky: 103, rfx: 136, rfy: 118, tx: 0, ty: 0, rot: 6, scaleX: 1, shadow: 1 },
    { name: 'Boxing jab-cross', dur: 860, hx: 125, hy: 48, sx: 123, sy: 57, px: 120, py: 88, lelx: 116, lely: 63, lhx: 128, lhy: 55, relx: 142, rely: 56, rhx: 164, rhy: 52, lkx: 112, lky: 103, lfx: 106, lfy: 118, rkx: 132, rky: 103, rfx: 138, rfy: 118, tx: 4, ty: 0, rot: 8, scaleX: 1, shadow: 1 },
    { name: 'Boxing uppercut', dur: 860, hx: 119, hy: 49, sx: 120, sy: 58, px: 122, py: 89, lelx: 104, lely: 65, lhx: 116, lhy: 54, relx: 136, rely: 66, rhx: 132, rhy: 42, lkx: 110, lky: 104, lfx: 106, lfy: 118, rkx: 132, rky: 102, rfx: 136, rfy: 118, tx: -3, ty: 1, rot: -6, scaleX: 1, shadow: 1.02 },
    { name: 'Boxing speed-bag', dur: 960, isSpeedBag: true, triggerSweat: true, hx: 122, hy: 47, sx: 122, sy: 56, px: 122, py: 88, lelx: 110, lely: 62, lhx: 120, lhy: 52, relx: 134, rely: 62, rhx: 126, rhy: 52, lkx: 114, lky: 103, lfx: 110, lfy: 118, rkx: 130, rky: 103, rfx: 134, rfy: 118, tx: 0, ty: 0, rot: 0, scaleX: 1, shadow: 1 },
    { name: 'Robot arms', dur: 900, isRobot: true, hx: 122, hy: 47, sx: 122, sy: 56, px: 122, py: 88, lelx: 100, lely: 56, lhx: 100, lhy: 36, relx: 144, rely: 56, rhx: 144, rhy: 76, lkx: 114, lky: 103, lfx: 110, lfy: 118, rkx: 130, rky: 103, rfx: 134, rfy: 118, tx: 0, ty: 0, rot: 0, scaleX: 1, shadow: 1 },
    { name: 'Moonwalk slide', dur: 1100, hx: 125, hy: 48, sx: 123, sy: 57, px: 120, py: 88, lelx: 109, lely: 68, lhx: 98, lhy: 78, relx: 136, rely: 65, rhx: 145, rhy: 76, lkx: 110, lky: 102, lfx: 101, lfy: 118, rkx: 132, rky: 100, rfx: 140, rfy: 114, tx: -18, ty: 0, rot: 8, scaleX: 1, shadow: 0.94 },
    { name: 'Hip-sway side step', dur: 1040, isSlipRecover: true, hx: 119, hy: 48, sx: 121, sy: 57, px: 128, py: 88, lelx: 105, lely: 62, lhx: 92, lhy: 52, relx: 137, rely: 66, rhx: 150, rhy: 58, lkx: 114, lky: 103, lfx: 107, lfy: 118, rkx: 136, rky: 102, rfx: 142, rfy: 118, tx: 14, ty: 1, rot: -6, scaleX: 1, shadow: 1 },
    { name: 'Running man', dur: 900, comicMark: 'speed', hx: 124, hy: 47, sx: 122, sy: 56, px: 120, py: 87, lelx: 107, lely: 67, lhx: 118, lhy: 55, relx: 137, rely: 65, rhx: 128, rhy: 80, lkx: 136, lky: 95, lfx: 124, lfy: 111, rkx: 108, rky: 103, rfx: 100, rfy: 118, tx: 0, ty: -3, rot: 6, scaleX: 1, shadow: 0.85 },
    { name: 'Floss', dur: 880, isNoodle: true, hx: 122, hy: 47, sx: 122, sy: 56, px: 130, py: 88, lelx: 106, lely: 72, lhx: 94, lhy: 86, relx: 125, rely: 73, rhx: 106, rhy: 87, lkx: 116, lky: 103, lfx: 110, lfy: 118, rkx: 134, rky: 103, rfx: 137, rfy: 118, tx: 0, ty: 0, rot: -4, scaleX: 1, shadow: 1 },
    { name: 'Dab', dur: 920, hx: 116, hy: 49, sx: 120, sy: 57, px: 123, py: 88, lelx: 104, lely: 52, lhx: 120, lhy: 46, relx: 144, rely: 44, rhx: 164, rhy: 32, lkx: 112, lky: 103, lfx: 107, lfy: 118, rkx: 134, rky: 103, rfx: 140, rfy: 118, tx: 0, ty: 0, rot: -8, scaleX: 1, shadow: 1 },
    { name: 'Air guitar', dur: 980, isStrum: true, hx: 120, hy: 49, sx: 121, sy: 58, px: 124, py: 89, lelx: 104, lely: 63, lhx: 92, lhy: 56, relx: 136, rely: 72, rhx: 124, rhy: 78, lkx: 110, lky: 102, lfx: 104, lfy: 118, rkx: 136, rky: 104, rfx: 142, rfy: 118, tx: -3, ty: 1, rot: -7, scaleX: 1, shadow: 1.04 },
    { name: 'Hands-on-head squat', dur: 940, hx: 122, hy: 58, sx: 122, sy: 67, px: 122, py: 95, lelx: 100, lely: 56, lhx: 113, lhy: 48, relx: 144, rely: 56, rhx: 131, rhy: 48, lkx: 104, lky: 103, lfx: 110, lfy: 118, rkx: 140, rky: 103, rfx: 134, rfy: 118, tx: 0, ty: 3, rot: 0, scaleX: 1, shadow: 1.12 },
    { name: 'Wave arms', dur: 960, isNoodle: true, hx: 122, hy: 47, sx: 122, sy: 56, px: 122, py: 88, lelx: 102, lely: 45, lhx: 84, lhy: 59, relx: 142, rely: 66, rhx: 160, rhy: 49, lkx: 114, lky: 103, lfx: 110, lfy: 118, rkx: 130, rky: 103, rfx: 134, rfy: 118, tx: 0, ty: 0, rot: -4, scaleX: 1, shadow: 1 },
    { name: 'Charleston kick', dur: 920, hx: 124, hy: 47, sx: 123, sy: 56, px: 121, py: 87, lelx: 104, lely: 62, lhx: 90, lhy: 52, relx: 140, rely: 60, rhx: 154, rhy: 48, lkx: 102, lky: 88, lfx: 86, lfy: 82, rkx: 129, rky: 103, rfx: 133, rfy: 118, tx: 0, ty: 0, rot: 7, scaleX: 1, shadow: 0.9 },
    { name: 'Kick-and-clap', dur: 920, hx: 120, hy: 47, sx: 121, sy: 56, px: 121, py: 87, lelx: 112, lely: 63, lhx: 125, lhy: 57, relx: 130, rely: 63, rhx: 125, rhy: 57, lkx: 116, lky: 103, lfx: 113, lfy: 118, rkx: 140, rky: 82, rfx: 158, rfy: 74, tx: 0, ty: 0, rot: -8, scaleX: 1, shadow: 0.9 },
    { name: 'Twist', dur: 900, hx: 122, hy: 49, sx: 122, sy: 58, px: 125, py: 89, lelx: 106, lely: 65, lhx: 96, lhy: 72, relx: 138, rely: 65, rhx: 148, rhy: 72, lkx: 112, lky: 103, lfx: 116, lfy: 118, rkx: 136, rky: 103, rfx: 130, rfy: 118, tx: 0, ty: 1, rot: 5, scaleX: 1, shadow: 1.02 },
    { name: 'Karate crane', dur: 960, hx: 122, hy: 46, sx: 122, sy: 55, px: 122, py: 86, lelx: 100, lely: 44, lhx: 82, lhy: 36, relx: 144, rely: 44, rhx: 162, rhy: 36, lkx: 122, lky: 102, lfx: 122, lfy: 118, rkx: 140, rky: 88, rfx: 130, rfy: 98, tx: 0, ty: 0, rot: 0, scaleX: 1, shadow: 0.88 },
    { name: 'Victory fist pump', dur: 920, hx: 122, hy: 45, sx: 122, sy: 54, px: 122, py: 86, lelx: 107, lely: 68, lhx: 103, lhy: 79, relx: 138, rely: 40, rhx: 142, rhy: 24, lkx: 114, lky: 103, lfx: 111, lfy: 118, rkx: 136, rky: 95, rfx: 133, rfy: 112, tx: 0, ty: -3, rot: 4, scaleX: 1, shadow: 0.92 },
    { name: 'Bow & flourish', dur: 1000, hx: 126, hy: 50, sx: 124, sy: 58, px: 120, py: 88, lelx: 104, lely: 63, lhx: 88, lhy: 55, relx: 134, rely: 70, rhx: 118, rhy: 75, lkx: 114, lky: 103, lfx: 110, lfy: 118, rkx: 130, rky: 103, rfx: 135, rfy: 118, tx: 0, ty: 0, rot: 14, scaleX: 1, shadow: 1 }
  ];

  const danceRuntime = {
    rafId: null,
    stageEl: null,
    refs: null,
    poseIdx: 0,
    lastAppliedPoseIdx: -1,
    poseElapsed: 0,
    lastTs: 0,
    phraseIdx: 0,
    visBound: false,
    blinkTimer: null,
    lastLandedJump: false,
    dizzyUntil: 0,
    sweatUntil: 0,
    slipTaDaShown: false,
    percent: 0
  };

  function cacheDanceRefs(stageEl) {
    if (!stageEl) return null;
    return {
      rig: stageEl.querySelector('#dg-dance-rig'),
      head: stageEl.querySelector('#dg-dance-head'),
      neck: stageEl.querySelector('#dg-dance-neck'),
      torso: stageEl.querySelector('#dg-dance-torso'),
      armL: stageEl.querySelector('#dg-dance-arm-l'),
      armR: stageEl.querySelector('#dg-dance-arm-r'),
      legL: stageEl.querySelector('#dg-dance-leg-l'),
      legR: stageEl.querySelector('#dg-dance-leg-r'),
      handL: stageEl.querySelector('#dg-hand-l'),
      handR: stageEl.querySelector('#dg-hand-r'),
      faceG: stageEl.querySelector('#dg-dance-face'),
      eyeL: stageEl.querySelector('#dg-dance-eye-l'),
      eyeR: stageEl.querySelector('#dg-dance-eye-r'),
      arcL: stageEl.querySelector('#dg-dance-arc-l'),
      arcR: stageEl.querySelector('#dg-dance-arc-r'),
      eyesX: stageEl.querySelector('#dg-dance-eyes-x'),
      brows: stageEl.querySelector('#dg-dance-brows'),
      mouth: stageEl.querySelector('#dg-dance-mouth'),
      cap: stageEl.querySelector('#dg-dance-cap'),
      shoeL: stageEl.querySelector('#dg-shoe-l'),
      shoeR: stageEl.querySelector('#dg-shoe-r'),
      comicQ: stageEl.querySelector('#dg-comic-q'),
      comicEx: stageEl.querySelector('#dg-comic-ex'),
      comicPop: stageEl.querySelector('#dg-comic-pop'),
      comicSpeed: stageEl.querySelector('#dg-comic-speed'),
      sweatDrop: stageEl.querySelector('#dg-dance-sweat'),
      shadow: stageEl.querySelector('#dg-dance-shadow'),
      bubbleEl: stageEl.querySelector('.dg-dance-bubble'),
      bubbleTxt: stageEl.querySelector('#dg-dance-bubble-text'),
      confettiHost: stageEl.querySelector('#dg-dance-confetti')
    };
  }

  function danceLerp(a, b, t) {
    return a + (b - a) * t;
  }

  function danceEase(t) {
    return -(Math.cos(Math.PI * t) - 1) / 2;
  }

  function danceInterpolatePose(p1, p2, rawT, phaseSec) {
    const dur = p2.dur || 950;
    const holdFrac = Math.min(0.12, 100 / dur);
    const activeT = Math.max(0, Math.min(1, rawT / (1 - holdFrac)));
    let t = danceEase(activeT);

    // Stiff, snappy stepped easing for Robot arms
    if (p2.isRobot) {
      const steps = 4;
      const idx = Math.min(steps - 1, Math.floor(activeT * steps));
      const sub = (activeT * steps) - idx;
      t = (idx + Math.min(1, sub * 2.2)) / steps;
    }

    const out = {};
    const keys = [
      'hx', 'hy', 'sx', 'sy', 'px', 'py',
      'lelx', 'lely', 'lhx', 'lhy', 'relx', 'rely', 'rhx', 'rhy',
      'lkx', 'lky', 'lfx', 'lfy', 'rkx', 'rky', 'rfx', 'rfy',
      'tx', 'ty', 'rot', 'scaleX', 'shadow'
    ];
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      out[k] = danceLerp(p1[k], p2[k], t);
    }

    // Clean full-turn flips/cartwheel/windmill (0 -> +/-360 within the pose, never backwards)
    if (p2.spinDeg) {
      out.rot = p2.spinDeg * t;
    } else if (p2.invertPose) {
      if (activeT < 0.25) {
        out.rot = 180 * danceEase(activeT / 0.25);
      } else if (activeT <= 0.75) {
        out.rot = 180;
      } else {
        out.rot = 180 + 180 * danceEase((activeT - 0.75) / 0.25);
      }
    }

    // Pirouette spin: 3D-style horizontal scale spin
    if (p2.spinScaleX) {
      out.scaleX = Math.cos(t * Math.PI * 2);
      if (Math.abs(out.scaleX) < 0.08) out.scaleX = out.scaleX >= 0 ? 0.08 : -0.08;
    }

    // Anticipation crouch before jumps
    if (p2.isJump && rawT < 0.16) {
      const crouch = Math.sin((rawT / 0.16) * Math.PI);
      out.ty += crouch * 5.0;
      out.lkx -= crouch * 3;
      out.rkx += crouch * 3;
    }

    // Landing overshoot + tiny settle wobble right after jumps
    if (p1.isJump && !p2.isJump && rawT < 0.28) {
      const p = rawT / 0.28;
      const bounce = Math.sin(p * Math.PI);
      out.ty += bounce * 3.5;
      out.rot += Math.sin(p * Math.PI * 2) * 3.5 * (1 - p);
    }

    // Comic fail-and-recover wobble after Moonwalk slide
    if (p2.isSlipRecover && rawT < 0.56) {
      const p = rawT / 0.56;
      const decay = 1 - p;
      out.rot += Math.sin(p * Math.PI * 4) * 10 * decay;
      out.lhy -= Math.abs(Math.cos(p * Math.PI * 3)) * 10 * decay;
      out.rhy -= Math.abs(Math.sin(p * Math.PI * 3)) * 10 * decay;
    }

    // Noodle arms sine elbow wobble on Wave arms / Floss
    if (p2.isNoodle && typeof phaseSec === 'number') {
      const wob = Math.sin(phaseSec * 12) * 3.6;
      out.lely += wob;
      out.rely -= wob;
      out.lelx += Math.cos(phaseSec * 10) * 2.2;
      out.relx -= Math.cos(phaseSec * 10) * 2.2;
    }

    // Rapid alternating boxing speed-bag fists
    if (p2.isSpeedBag && typeof phaseSec === 'number') {
      const sp = phaseSec * 24;
      out.lhx += Math.cos(sp) * 3.5;
      out.lhy += Math.sin(sp) * 3.5;
      out.rhx -= Math.cos(sp) * 3.5;
      out.rhy -= Math.sin(sp) * 3.5;
    }

    // Air guitar strumming right hand
    if (p2.isStrum && typeof phaseSec === 'number') {
      out.rhy += Math.sin(phaseSec * 18) * 4.5;
    }

    // Subtle beat bounce (~2px) on standing poses
    if (!p2.isJump && !p2.spinDeg && !p2.invertPose && out.ty >= -3 && typeof phaseSec === 'number') {
      out.ty += Math.abs(Math.sin(phaseSec * 7.2)) * -2.0;
    }

    return out;
  }

  function applyTheme(stageEl) {
    if (!stageEl || typeof getComputedStyle !== 'function') return;
    const accent = getComputedStyle(stageEl).getPropertyValue('--dg-accent').trim();
    if (accent) {
      stageEl.style.color = accent;
    }
  }

  function buildFace(pose) {
    const hx = pose.hx;
    const chy = pose.sy - 19.0;
    return `
      <g id="dg-dance-face" transform="translate(${hx.toFixed(1)}, ${chy.toFixed(1)})" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <g id="dg-dance-brows" stroke-width="1.15" opacity="0" vector-effect="non-scaling-stroke">
          <path d="M-7.8 -6.2 Q-5.4 -8.2 -3.0 -6.2"/>
          <path d="M3.0 -6.2 Q5.4 -8.2 7.8 -6.2"/>
        </g>
        <circle id="dg-dance-eye-l" cx="-5.4" cy="-2.0" r="1.45" fill="var(--dg-accent, currentColor)" stroke="none" opacity="1"/>
        <circle id="dg-dance-eye-r" cx="5.4" cy="-2.0" r="1.45" fill="var(--dg-accent, currentColor)" stroke="none" opacity="1"/>
        <path id="dg-dance-arc-l" d="M-7.8 -1.6 Q-5.4 -4.8 -3.0 -1.6" stroke-width="1.2" opacity="0" vector-effect="non-scaling-stroke"/>
        <path id="dg-dance-arc-r" d="M3.0 -1.6 Q5.4 -4.8 7.8 -1.6" stroke-width="1.2" opacity="0" vector-effect="non-scaling-stroke"/>
        <g id="dg-dance-eyes-x" stroke-width="1.1" opacity="0" vector-effect="non-scaling-stroke">
          <path d="M-6.8 -3.4 L-3.8 -0.4 M-3.8 -3.4 L-6.8 -0.4"/>
          <path d="M3.8 -3.4 L6.8 -0.4 M6.8 -3.4 L3.8 -0.4"/>
        </g>
        <path id="dg-dance-mouth" d="M-5.4 5.0 Q0 10.2 5.4 5.0" stroke-width="1.25" vector-effect="non-scaling-stroke"/>
      </g>
    `;
  }

  function buildAccessories(pose) {
    const hx = pose.hx;
    const chy = pose.sy - 19.0;

    return `
      <g id="dg-dance-acc" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <!-- Classic baseball cap sitting cleanly above eyebrows -->
        <g id="dg-dance-cap" transform="translate(${hx.toFixed(1)}, ${chy.toFixed(1)})" stroke-width="1.35" opacity="1" vector-effect="non-scaling-stroke">
          <path d="M-11.2 -13.2 C-11.2 -23.6, 11.2 -23.6, 11.2 -13.2 Q0 -11.4 -11.2 -13.2 Z"/>
          <path d="M0 -21.0 Q-4.5 -17.2 -4.0 -12.3 M0 -21.0 Q4.5 -17.2 4.0 -12.3" stroke-width="0.9" opacity="0.65"/>
          <path d="M10.8 -13.2 Q18.5 -14.4 22.0 -11.6 Q17.8 -10.0 11.0 -12.2"/>
          <circle cx="0" cy="-21.6" r="1.1"/>
        </g>
        <!-- Cartoon sneakers (slightly larger, outward-facing) -->
        <g id="dg-dance-shoes" stroke-width="1.35" opacity="0.95" vector-effect="non-scaling-stroke">
          <g id="dg-shoe-l" transform="translate(${pose.lfx.toFixed(1)}, ${pose.lfy.toFixed(1)}) scale(-1, 1)">
            <path d="M-3.0 0.4 L6.4 0.4 Q8.2 0.4 7.4 -2.2 Q4.6 -3.8 1.6 -3.4 L-2.6 -4.2 Z"/>
            <line x1="-2.4" y1="-0.9" x2="7.0" y2="-0.9" stroke-width="0.85" opacity="0.65"/>
          </g>
          <g id="dg-shoe-r" transform="translate(${pose.rfx.toFixed(1)}, ${pose.rfy.toFixed(1)})">
            <path d="M-3.0 0.4 L6.4 0.4 Q8.2 0.4 7.4 -2.2 Q4.6 -3.8 1.6 -3.4 L-2.6 -4.2 Z"/>
            <line x1="-2.4" y1="-0.9" x2="7.0" y2="-0.9" stroke-width="0.85" opacity="0.65"/>
          </g>
        </g>
        <!-- Comic emoti-marks (?, !!!, pop, speed lines) -->
        <g id="dg-comic-q" transform="translate(${(hx + 19).toFixed(1)}, ${(chy - 17).toFixed(1)})" stroke-width="1.2" opacity="0" vector-effect="non-scaling-stroke">
          <path d="M-2 -5 Q0 -8 3 -6 Q5 -4 2 -1 L1.5 1.5"/>
          <circle cx="1.5" cy="4" r="0.8" fill="var(--dg-accent, currentColor)" stroke="none"/>
        </g>
        <g id="dg-comic-ex" transform="translate(${(hx + 17).toFixed(1)}, ${(chy - 17).toFixed(1)})" stroke-width="1.25" opacity="0" vector-effect="non-scaling-stroke">
          <line x1="-3" y1="-5" x2="-4" y2="2"/>
          <line x1="1" y1="-6" x2="1" y2="1"/>
          <line x1="5" y1="-5" x2="6" y2="2"/>
        </g>
        <g id="dg-comic-pop" transform="translate(${(hx + 18).toFixed(1)}, ${(chy - 17).toFixed(1)})" stroke-width="1.15" opacity="0" vector-effect="non-scaling-stroke">
          <path d="M-4 -1 Q-1 -1 -1 -4 M1 -4 Q1 -1 4 -1 M4 1 Q1 1 1 4 M-1 4 Q-1 1 -4 1"/>
        </g>
        <g id="dg-comic-speed" transform="translate(${(hx - 22).toFixed(1)}, ${chy.toFixed(1)})" stroke-width="1.15" opacity="0" vector-effect="non-scaling-stroke">
          <line x1="-12" y1="-4" x2="-2" y2="-4"/>
          <line x1="-15" y1="1" x2="-4" y2="1"/>
          <line x1="-10" y1="6" x2="-1" y2="6"/>
        </g>
        <path id="dg-dance-sweat" transform="translate(${(hx + 18.0).toFixed(1)}, ${(chy - 10.5).toFixed(1)})" d="M0 0 Q2.0 2.6 0 4.2 Q-2.0 2.6 0 0 Z" stroke-width="0.95" opacity="0" vector-effect="non-scaling-stroke"/>
      </g>
    `;
  }

  function buildDoodles(percent) {
    const pct = Math.max(0, Math.min(100, Number(percent) || 0));
    const r = 7;
    const circ = +(2 * Math.PI * r).toFixed(2);
    const dashOff = +(circ * (1 - pct / 100)).toFixed(2);
    return `
      <g class="dg-dance-doodles" fill="none" stroke="var(--dg-accent, currentColor)" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke">
        <!-- 1. Open book -->
        <g class="dg-doodle d-book" transform="translate(20, 46)" stroke-width="0.85" opacity="0.26">
          <path d="M0 3 Q5 0 10 3 L10 12 Q5 9 0 12 Z"/>
          <path d="M10 3 Q15 0 20 3 L20 12 Q15 9 10 12"/>
        </g>
        <!-- 2. Lightbulb -->
        <g class="dg-doodle d-bulb" transform="translate(46, 18)" stroke-width="0.85" opacity="0.26">
          <path d="M5 10 C2.5 8 2 4.5 4.2 2.4 C6.4 0.3 9.6 0.3 11.8 2.4 C14 4.5 13.5 8 11 10 L10.5 12.2 L5.5 12.2 Z"/>
          <line x1="6" y1="14.2" x2="10" y2="14.2"/>
        </g>
        <!-- 3. Circular progress ring -->
        <g class="dg-doodle d-prog" transform="translate(210, 88)" stroke-width="1.0" opacity="0.32">
          <circle cx="8" cy="8" r="${r}" opacity="0.25"/>
          <circle id="dg-dance-prog-ring" cx="8" cy="8" r="${r}" stroke-dasharray="${circ}" stroke-dashoffset="${dashOff}" transform="rotate(-90 8 8)"/>
        </g>
        <!-- Dynamic confetti burst container -->
        <g id="dg-dance-confetti" stroke-width="0.9"></g>
      </g>
    `;
  }

  function setExpression(stageEl, mode, lookX) {
    if (!stageEl) return;
    const refs = danceRuntime.refs || cacheDanceRefs(stageEl);
    if (!refs || !refs.mouth) return;

    const dx = Math.max(-1.1, Math.min(1.1, (lookX || 0) * 0.07));
    if (refs.eyeL) refs.eyeL.setAttribute('cx', (-5.4 + dx).toFixed(2));
    if (refs.eyeR) refs.eyeR.setAttribute('cx', (5.4 + dx).toFixed(2));

    if (mode === 'dizzy') {
      if (refs.eyeL) refs.eyeL.setAttribute('opacity', '0');
      if (refs.eyeR) refs.eyeR.setAttribute('opacity', '0');
      if (refs.arcL) refs.arcL.setAttribute('opacity', '0');
      if (refs.arcR) refs.arcR.setAttribute('opacity', '0');
      if (refs.eyesX) refs.eyesX.setAttribute('opacity', '1');
      if (refs.brows) refs.brows.setAttribute('opacity', '0.8');
    } else if (mode === 'happyArc') {
      if (refs.eyeL) refs.eyeL.setAttribute('opacity', '0');
      if (refs.eyeR) refs.eyeR.setAttribute('opacity', '0');
      if (refs.arcL) refs.arcL.setAttribute('opacity', '1');
      if (refs.arcR) refs.arcR.setAttribute('opacity', '1');
      if (refs.eyesX) refs.eyesX.setAttribute('opacity', '0');
      if (refs.brows) refs.brows.setAttribute('opacity', '0');
    } else if (mode === 'wink') {
      if (refs.eyeL) refs.eyeL.setAttribute('opacity', '1');
      if (refs.eyeR) refs.eyeR.setAttribute('opacity', '0');
      if (refs.arcL) refs.arcL.setAttribute('opacity', '0');
      if (refs.arcR) refs.arcR.setAttribute('opacity', '1');
      if (refs.eyesX) refs.eyesX.setAttribute('opacity', '0');
      if (refs.brows) refs.brows.setAttribute('opacity', '0.75');
    } else {
      if (refs.eyeL) refs.eyeL.setAttribute('opacity', '1');
      if (refs.eyeR) refs.eyeR.setAttribute('opacity', '1');
      if (refs.arcL) refs.arcL.setAttribute('opacity', '0');
      if (refs.arcR) refs.arcR.setAttribute('opacity', '0');
      if (refs.eyesX) refs.eyesX.setAttribute('opacity', '0');
      if (refs.brows) refs.brows.setAttribute('opacity', mode === 'wideO' || mode === 'smirk' ? '0.8' : '0');
    }

    if (mode === 'bigD') {
      refs.mouth.setAttribute('d', 'M-6.0 4.4 L6.0 4.4 Q0 12.2 -6.0 4.4 Z');
    } else if (mode === 'wideO') {
      refs.mouth.setAttribute('d', 'M-3.2 6.8 A3.2 4.0 0 1 0 3.2 6.8 A3.2 4.0 0 1 0 -3.2 6.8');
    } else if (mode === 'smirk') {
      refs.mouth.setAttribute('d', 'M-5.2 5.6 Q0.8 8.4 5.4 4.4 M1.4 6.8 Q3.0 10.2 4.6 6.2');
    } else if (mode === 'dizzy') {
      refs.mouth.setAttribute('d', 'M-4.8 6.4 Q-2.4 4.4 0 6.4 Q2.4 8.4 4.8 6.4');
    } else {
      refs.mouth.setAttribute('d', 'M-5.4 5.0 Q0 10.2 5.4 5.0');
    }
  }

  function burstConfetti(stageEl, count) {
    if (!stageEl || prefersReducedMotion() || typeof document === 'undefined') return;
    const refs = danceRuntime.refs || cacheDanceRefs(stageEl);
    const host = refs ? refs.confettiHost : stageEl.querySelector('#dg-dance-confetti');
    if (!host) return;
    const n = count || 8;
    const ns = 'http://www.w3.org/2000/svg';
    host.innerHTML = '';
    for (let i = 0; i < n; i++) {
      // Burst above & around the figure (y in 16..50, x around 122 +/- 42), never over torso
      const side = i % 2 === 0 ? -1 : 1;
      const spreadX = 18 + ((i * 11) % 30);
      const ex = 122 + side * spreadX;
      const ey = 16 + ((i * 9) % 30);
      const el = document.createElementNS(ns, i % 2 === 0 ? 'circle' : 'path');
      if (i % 2 === 0) {
        el.setAttribute('cx', ex.toFixed(1));
        el.setAttribute('cy', ey.toFixed(1));
        el.setAttribute('r', '1.6');
      } else {
        el.setAttribute('d', `M${(ex - 1.8).toFixed(1)} ${ey.toFixed(1)} L${(ex + 1.8).toFixed(1)} ${(ey - 1.8).toFixed(1)} L${(ex + 0.9).toFixed(1)} ${(ey + 1.8).toFixed(1)} Z`);
      }
      el.setAttribute('class', 'dg-burst-shape');
      el.setAttribute('opacity', '0.75');
      host.appendChild(el);
    }
    setTimeout(() => {
      if (host.isConnected) host.innerHTML = '';
    }, 480);
  }

  function buildStickman(p) {
    const pose = p || dancePoses[0];
    const chy = pose.sy - 19.0;
    const transformStr = `translate(${pose.tx.toFixed(2)}, ${pose.ty.toFixed(2)}) translate(122, 82) rotate(${pose.rot.toFixed(2)}) scale(${pose.scaleX.toFixed(3)}, 1) translate(-122, -82)`;

    return `
      <g id="dg-dance-rig" transform="${transformStr}" fill="none" stroke="var(--dg-accent, currentColor)" stroke-linecap="round" stroke-linejoin="round">
        <g stroke-width="1.9" opacity="1" vector-effect="non-scaling-stroke">
          <ellipse id="dg-dance-head" cx="${pose.hx.toFixed(1)}" cy="${chy.toFixed(1)}" rx="15.5" ry="19.0"/>
          <path id="dg-dance-torso" d="M${pose.sx.toFixed(1)} ${pose.sy.toFixed(1)} L${pose.px.toFixed(1)} ${pose.py.toFixed(1)}"/>
          <path id="dg-dance-arm-l" d="M${pose.sx.toFixed(1)} ${pose.sy.toFixed(1)} L${pose.lelx.toFixed(1)} ${pose.lely.toFixed(1)} L${pose.lhx.toFixed(1)} ${pose.lhy.toFixed(1)}"/>
          <path id="dg-dance-arm-r" d="M${pose.sx.toFixed(1)} ${pose.sy.toFixed(1)} L${pose.relx.toFixed(1)} ${pose.rely.toFixed(1)} L${pose.rhx.toFixed(1)} ${pose.rhy.toFixed(1)}"/>
          <path id="dg-dance-leg-l" d="M${pose.px.toFixed(1)} ${pose.py.toFixed(1)} L${pose.lkx.toFixed(1)} ${pose.lky.toFixed(1)} L${pose.lfx.toFixed(1)} ${pose.lfy.toFixed(1)}"/>
          <path id="dg-dance-leg-r" d="M${pose.px.toFixed(1)} ${pose.py.toFixed(1)} L${pose.rkx.toFixed(1)} ${pose.rky.toFixed(1)} L${pose.rfx.toFixed(1)} ${pose.rfy.toFixed(1)}"/>
        </g>
        <g id="dg-dance-hands" stroke-width="1.5" opacity="0.95" vector-effect="non-scaling-stroke">
          <circle id="dg-hand-l" cx="${pose.lhx.toFixed(1)}" cy="${pose.lhy.toFixed(1)}" r="2.6"/>
          <circle id="dg-hand-r" cx="${pose.rhx.toFixed(1)}" cy="${pose.rhy.toFixed(1)}" r="2.6"/>
        </g>
        ${buildFace(pose)}
        ${buildAccessories(pose)}
      </g>
    `;
  }

  function updateStickmanDom(stageEl, pose, poseName, phaseSec, nowTs) {
    if (!stageEl || !pose) return;
    const refs = danceRuntime.refs || cacheDanceRefs(stageEl);
    if (!refs || !refs.rig) return;

    // Exaggerated squash-and-stretch (0.85..1.15)
    let squashY = 1;
    if (pose.ty < -10) squashY = 1.14;
    else if (pose.ty < -4) squashY = 1.07;
    else if (pose.ty > 2) squashY = 0.87;
    else if (pose.ty > 0.8) squashY = 0.93;
    const squashX = 1 / squashY;

    const transformStr = `translate(${pose.tx.toFixed(2)}, ${pose.ty.toFixed(2)}) translate(122, 82) rotate(${pose.rot.toFixed(2)}) scale(${(pose.scaleX * squashX).toFixed(3)}, ${squashY.toFixed(3)}) translate(-122, -82)`;
    refs.rig.setAttribute('transform', transformStr);

    const chy = pose.sy - 19.0;
    if (refs.head) {
      refs.head.setAttribute('cx', pose.hx.toFixed(1));
      refs.head.setAttribute('cy', chy.toFixed(1));
    }
    if (refs.torso) refs.torso.setAttribute('d', `M${pose.sx.toFixed(1)} ${pose.sy.toFixed(1)} L${pose.px.toFixed(1)} ${pose.py.toFixed(1)}`);
    if (refs.armL) refs.armL.setAttribute('d', `M${pose.sx.toFixed(1)} ${pose.sy.toFixed(1)} L${pose.lelx.toFixed(1)} ${pose.lely.toFixed(1)} L${pose.lhx.toFixed(1)} ${pose.lhy.toFixed(1)}`);
    if (refs.armR) refs.armR.setAttribute('d', `M${pose.sx.toFixed(1)} ${pose.sy.toFixed(1)} L${pose.relx.toFixed(1)} ${pose.rely.toFixed(1)} L${pose.rhx.toFixed(1)} ${pose.rhy.toFixed(1)}`);
    if (refs.legL) refs.legL.setAttribute('d', `M${pose.px.toFixed(1)} ${pose.py.toFixed(1)} L${pose.lkx.toFixed(1)} ${pose.lky.toFixed(1)} L${pose.lfx.toFixed(1)} ${pose.lfy.toFixed(1)}`);
    if (refs.legR) refs.legR.setAttribute('d', `M${pose.px.toFixed(1)} ${pose.py.toFixed(1)} L${pose.rkx.toFixed(1)} ${pose.rky.toFixed(1)} L${pose.rfx.toFixed(1)} ${pose.rfy.toFixed(1)}`);
    if (refs.handL) {
      refs.handL.setAttribute('cx', pose.lhx.toFixed(1));
      refs.handL.setAttribute('cy', pose.lhy.toFixed(1));
    }
    if (refs.handR) {
      refs.handR.setAttribute('cx', pose.rhx.toFixed(1));
      refs.handR.setAttribute('cy', pose.rhy.toFixed(1));
    }

    // Check upside-down angle: fade face & secondary guest accessory when |rot % 360| > 90
    const normRot = ((pose.rot % 360) + 360) % 360;
    const isInverted = normRot > 90 && normRot < 270;

    if (refs.faceG) {
      refs.faceG.setAttribute('transform', `translate(${pose.hx.toFixed(1)}, ${chy.toFixed(1)})`);
      refs.faceG.setAttribute('opacity', isInverted ? '0.15' : '1');
    }

    // Accessories (max 3 visible: crown/gradcap + sneakers + 1 rotating guest accessory)
    const headTransform = `translate(${pose.hx.toFixed(1)}, ${chy.toFixed(1)})`;
    const bubbleText = refs.bubbleTxt ? (refs.bubbleTxt.textContent || '') : '';

    if (refs.cap) {
      refs.cap.setAttribute('transform', headTransform);
    }
    if (refs.shoeL) {
      refs.shoeL.setAttribute('transform', `translate(${pose.lfx.toFixed(1)}, ${pose.lfy.toFixed(1)}) scale(-1, 1)`);
    }
    if (refs.shoeR) {
      refs.shoeR.setAttribute('transform', `translate(${pose.rfx.toFixed(1)}, ${pose.rfy.toFixed(1)})`);
    }

    // Comic emoti-marks (?, !!!, pop, speed lines)
    if (refs.comicQ) {
      refs.comicQ.setAttribute('transform', `translate(${(pose.hx + 19).toFixed(1)}, ${(chy - 17).toFixed(1)})`);
      refs.comicQ.setAttribute('opacity', poseName === 'Thinking scratch' ? '0.9' : '0');
    }
    if (refs.comicEx) {
      refs.comicEx.setAttribute('transform', `translate(${(pose.hx + 17).toFixed(1)}, ${(chy - 17).toFixed(1)})`);
      refs.comicEx.setAttribute('opacity', poseName === 'Hyped !!! cheer' ? '0.9' : '0');
    }
    if (refs.comicPop) {
      refs.comicPop.setAttribute('transform', `translate(${(pose.hx + 18).toFixed(1)}, ${(chy - 17).toFixed(1)})`);
      refs.comicPop.setAttribute('opacity', poseName === 'Power squat' || poseName === 'Boxing uppercut' ? '0.85' : '0');
    }
    if (refs.comicSpeed) {
      refs.comicSpeed.setAttribute('transform', `translate(${(pose.hx - 22).toFixed(1)}, ${chy.toFixed(1)})`);
      refs.comicSpeed.setAttribute('opacity', poseName === 'Running man' ? '0.75' : '0');
    }

    const tsNow = typeof nowTs === 'number' ? nowTs : 0;
    const isSweaty = tsNow > 0 && tsNow < danceRuntime.sweatUntil;
    if (refs.sweatDrop) {
      const drip = ((phaseSec || 0) * 6) % 3;
      refs.sweatDrop.setAttribute('transform', `translate(${(pose.hx + 18.0).toFixed(1)}, ${(chy - 10.5 + drip).toFixed(1)})`);
      refs.sweatDrop.setAttribute('opacity', isSweaty && !isInverted ? '0.85' : '0');
    }

    // Expression selection
    let expr = 'smile';
    if (bubbleText === 'Yeahhhh!' || poseName === 'Hyped !!! cheer') expr = 'wideO';
    else if (pose.ty < -8 || isInverted) expr = 'bigD';
    else if (poseName === 'Disco point right' || poseName === 'Disco point left' || poseName === 'Victory fist pump') expr = 'wink';
    else if (poseName === 'Floss' || poseName === 'Thinking scratch') expr = 'smirk';
    else if (poseName === 'Air guitar' || poseName === 'Wave arms') expr = 'happyArc';
    setExpression(stageEl, expr, pose.tx);

    if (refs.shadow) {
      refs.shadow.setAttribute('cx', (122 + pose.tx).toFixed(1));
      refs.shadow.setAttribute('rx', (15 * pose.shadow).toFixed(1));
      refs.shadow.setAttribute('opacity', (0.26 * pose.shadow).toFixed(2));
    }
  }

  function cycleDanceBubble(stageEl, forceIdx, customText) {
    if (!stageEl) return;
    const refs = danceRuntime.refs || cacheDanceRefs(stageEl);
    const txtEl = refs ? refs.bubbleTxt : stageEl.querySelector('#dg-dance-bubble-text');
    const bubbleEl = refs ? refs.bubbleEl : stageEl.querySelector('.dg-dance-bubble');
    if (!txtEl || !bubbleEl) return;
    if (typeof customText === 'string' && customText) {
      txtEl.textContent = customText;
    } else {
      danceRuntime.phraseIdx = typeof forceIdx === 'number'
        ? (forceIdx % dancePhrases.length)
        : ((danceRuntime.phraseIdx + 1) % dancePhrases.length);
      txtEl.textContent = dancePhrases[danceRuntime.phraseIdx];
    }
    bubbleEl.classList.remove('is-popping');
    void bubbleEl.offsetWidth;
    bubbleEl.classList.add('is-popping');
  }

  function speakDancePhrase(stageEl) {
    try {
      if (typeof root === 'undefined' || !root.speechSynthesis || typeof root.SpeechSynthesisUtterance !== 'function') return;
      const refs = danceRuntime.refs || cacheDanceRefs(stageEl);
      const txtEl = refs ? refs.bubbleTxt : (stageEl ? stageEl.querySelector('#dg-dance-bubble-text') : null);
      const text = (txtEl && txtEl.textContent) || dancePhrases[0];
      root.speechSynthesis.cancel();
      const utter = new root.SpeechSynthesisUtterance(text);
      utter.rate = 1.05;
      utter.pitch = 1.1;
      root.speechSynthesis.speak(utter);
    } catch (_) {}
  }

  function stopDanceSequence() {
    if (danceRuntime.rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(danceRuntime.rafId);
      danceRuntime.rafId = null;
    }
    if (danceRuntime.blinkTimer) {
      clearInterval(danceRuntime.blinkTimer);
      danceRuntime.blinkTimer = null;
    }
    danceRuntime.lastTs = 0;
  }

  function triggerBlink(stageEl) {
    if (!stageEl || !stageEl.isConnected) return;
    const refs = danceRuntime.refs || cacheDanceRefs(stageEl);
    const eyeL = refs ? refs.eyeL : stageEl.querySelector('#dg-dance-eye-l');
    const eyeR = refs ? refs.eyeR : stageEl.querySelector('#dg-dance-eye-r');
    if (!eyeL || !eyeR) return;
    eyeL.setAttribute('transform', 'scale(1, 0.15)');
    eyeR.setAttribute('transform', 'scale(1, 0.15)');
    setTimeout(() => {
      if (eyeL.isConnected) eyeL.removeAttribute('transform');
      if (eyeR.isConnected) eyeR.removeAttribute('transform');
    }, 120);
  }

  function playSequence(stageEl) {
    stopDanceSequence();
    if (!stageEl || prefersReducedMotion() || !isCrittersEnabled() || typeof requestAnimationFrame !== 'function') {
      return;
    }
    danceRuntime.stageEl = stageEl;
    danceRuntime.refs = cacheDanceRefs(stageEl);
    danceRuntime.lastTs = 0;
    danceRuntime.blinkTimer = setInterval(() => {
      if (typeof document === 'undefined' || !document.hidden) triggerBlink(stageEl);
    }, 3400);

    function tick(ts) {
      if (!stageEl.isConnected) {
        stopDanceSequence();
        return;
      }
      if (typeof document !== 'undefined' && document.hidden) {
        danceRuntime.lastTs = 0;
        danceRuntime.rafId = requestAnimationFrame(tick);
        return;
      }
      if (!danceRuntime.lastTs) danceRuntime.lastTs = ts;
      const dt = Math.min(80, ts - danceRuntime.lastTs);
      danceRuntime.lastTs = ts;

      const curPose = dancePoses[danceRuntime.poseIdx];
      const nextIdx = (danceRuntime.poseIdx + 1) % dancePoses.length;
      danceRuntime.poseElapsed += dt;

      if (danceRuntime.poseElapsed >= curPose.dur) {
        if (curPose.triggerDizzy) danceRuntime.dizzyUntil = ts + 600;
        if (curPose.triggerSweat) danceRuntime.sweatUntil = ts + 800;
        danceRuntime.poseElapsed = 0;
        danceRuntime.poseIdx = nextIdx;
        danceRuntime.slipTaDaShown = false;
        if (nextIdx % 2 === 0) {
          cycleDanceBubble(stageEl);
        }
      }

      const activePoseObj = dancePoses[danceRuntime.poseIdx];
      const targetPoseObj = dancePoses[(danceRuntime.poseIdx + 1) % dancePoses.length];
      const progress = danceRuntime.poseElapsed / activePoseObj.dur;

      // Comic fail-and-recover "Ta-da!" bubble cue
      if (targetPoseObj.isSlipRecover && progress >= 0.56 && !danceRuntime.slipTaDaShown) {
        danceRuntime.slipTaDaShown = true;
        cycleDanceBubble(stageEl, null, 'Ta-da!');
      }

      const interp = danceInterpolatePose(activePoseObj, targetPoseObj, progress, ts / 1000);
      const isJump = interp.ty < -8;
      if (danceRuntime.lastLandedJump && !isJump) {
        burstConfetti(stageEl, 6);
      }
      danceRuntime.lastLandedJump = isJump;

      updateStickmanDom(stageEl, interp, targetPoseObj.name, ts / 1000, ts);
      danceRuntime.rafId = requestAnimationFrame(tick);
    }

    danceRuntime.rafId = requestAnimationFrame(tick);
  }

  function bindDanceGlobalListenersOnce() {
    if (danceRuntime.visBound || typeof document === 'undefined') return;
    danceRuntime.visBound = true;
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && danceRuntime.stageEl && danceRuntime.stageEl.isConnected && danceRuntime.rafId === null) {
        playSequence(danceRuntime.stageEl);
      }
    });
  }

  function mountHeroDance(containerEl) {
    if (!containerEl) return;
    const stageEl = containerEl.querySelector('.dg-dance-stage');
    if (!stageEl) return;
    applyTheme(stageEl);
    bindDanceGlobalListenersOnce();
    danceRuntime.refs = cacheDanceRefs(stageEl);

    if (!stageEl.dataset.dgDanceBound) {
      stageEl.dataset.dgDanceBound = '1';
      stageEl.addEventListener('click', () => {
        cycleDanceBubble(stageEl);
        burstConfetti(stageEl, 10);
        speakDancePhrase(stageEl);
      });
    }

    if (prefersReducedMotion() || !isCrittersEnabled()) {
      stopDanceSequence();
      updateStickmanDom(stageEl, dancePoses[2], dancePoses[2].name, 0, 0);
      return;
    }

    if (danceRuntime.stageEl !== stageEl || danceRuntime.rafId === null) {
      playSequence(stageEl);
    }
  }

  function onDanceTick(containerEl, justHit) {
    if (!containerEl) return;
    const stageEl = containerEl.querySelector('.dg-dance-stage');
    if (!stageEl) return;
    applyTheme(stageEl);
    burstConfetti(stageEl, justHit ? 10 : 6);
    if (justHit) {
      cycleDanceBubble(stageEl, 0);
    } else {
      cycleDanceBubble(stageEl);
    }
  }

  function buildHeroIllustrationHtml(percent, justTicked) {
    const pct = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)));
    danceRuntime.percent = pct;
    const stateCls = pct >= 100
      ? 'is-state-full'
      : (pct >= 50 ? 'is-state-mid' : (pct > 0 ? 'is-state-low' : 'is-state-idle'));
    const animEnabled = !prefersReducedMotion() && isCrittersEnabled();
    const loopCls = animEnabled ? ' is-animating' : '';
    const initialPose = animEnabled ? dancePoses[0] : dancePoses[2];

    return `
      <div class="dg-hero-art-inner dg-dance-stage ${stateCls}${loopCls}" title="Click for cheer">
        <svg class="dg-hero-svg dg-dance-svg" viewBox="0 0 260 138" fill="none" stroke="var(--dg-accent, currentColor)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line class="dg-dance-ground" x1="8" y1="118" x2="252" y2="118" stroke-width="0.7" stroke-dasharray="4 5" opacity="0.32" vector-effect="non-scaling-stroke"/>
          <ellipse id="dg-dance-shadow" cx="122" cy="119" rx="15" ry="2.6" fill="none" stroke="var(--dg-accent, currentColor)" stroke-width="0.7" opacity="0.26" vector-effect="non-scaling-stroke"/>

          ${buildDoodles(pct)}

          <g class="dg-scene-bubble dg-dance-bubble is-popping">
            <rect x="142" y="10" width="112" height="22" rx="11" fill="none" stroke="var(--dg-accent, currentColor)" stroke-width="1.0" vector-effect="non-scaling-stroke"/>
            <text id="dg-dance-bubble-text" x="198" y="24" text-anchor="middle" font-size="8.4" font-family="inherit" font-weight="700" fill="var(--dg-accent, currentColor)" stroke="none">Yeahhhh! Goal achieved!</text>
          </g>

          ${buildStickman(initialPose)}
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
      mountHeroDance: mountHeroDance,
      onDanceTick: onDanceTick,
      stopDanceSequence: stopDanceSequence,
      dancePoses: dancePoses,
      celebrateSummaryMilestone: celebrateSummaryMilestone
    },
    onTick: onTick
  });
})(typeof window !== 'undefined' ? window : globalThis);
