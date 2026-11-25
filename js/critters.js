/**
 * PageCritters - Cute outlined subject mascots & roaming viewport critters.
 * Plain ES6+ vanilla JS + inline SVG (stroke line-art) + CSS/WAAPI/rAF.
 */
(function (root, factory) {
  const mod = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else root.PageCritters = mod;
}(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const STORAGE_KEY = 'critters:enabled';
  const CRITTERS_ENABLED = true;

  function isEnabled() {
    if (!CRITTERS_ENABLED) return false;
    try {
      const v = root.localStorage && root.localStorage.getItem(STORAGE_KEY);
      return v === null ? true : v !== 'false';
    } catch (_) {
      return true;
    }
  }

  function setEnabled(flag) {
    try {
      if (root.localStorage) root.localStorage.setItem(STORAGE_KEY, flag ? 'true' : 'false');
    } catch (_) { }
    if (!flag) destroyPageCritters();
  }

  function prefersReducedMotion() {
    return typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const k of Object.keys(attrs)) {
      if (attrs[k] !== undefined && attrs[k] !== null) el.setAttribute(k, String(attrs[k]));
    }
    return el;
  }

  function createSvgRoot(vb = '0 0 64 48') {
    return svgEl('svg', {
      viewBox: vb,
      fill: 'none',
      stroke: 'var(--critter)',
      'stroke-width': '2.1',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      class: 'critter-svg',
      'aria-hidden': 'true'
    });
  }

  /* ---------- Individual Critter SVG Builders (11 Subjects) ---------- */

  // 1. Discrete Maths (5): Paper Plane Pilot
  function buildPaperPlaneSVG(mini) {
    const svg = createSvgRoot('0 0 64 48');
    const g = svgEl('g', { class: 'critter-body critter-plane-body' });
    g.appendChild(svgEl('path', { d: 'M8 26 L56 14 L26 38 L22 29 Z', fill: 'var(--critter-soft)' }));
    g.appendChild(svgEl('path', { d: 'M56 14 L22 29 L26 38' }));
    g.appendChild(svgEl('path', { d: 'M24 27 L32 24', 'stroke-width': '1.6' }));
    if (!mini) {
      g.appendChild(svgEl('circle', { class: 'critter-eye', cx: '34', cy: '22', r: '1.3', fill: 'var(--critter)', stroke: 'none' }));
      g.appendChild(svgEl('circle', { class: 'critter-eye', cx: '39', cy: '20.5', r: '1.3', fill: 'var(--critter)', stroke: 'none' }));
      g.appendChild(svgEl('path', { d: 'M35.5 24 Q37.5 25.8 39 23.8', 'stroke-width': '1.5' }));
    } else {
      g.appendChild(svgEl('circle', { class: 'critter-eye', cx: '35', cy: '22', r: '1.3', fill: 'var(--critter)', stroke: 'none' }));
      g.appendChild(svgEl('path', { d: 'M34 25 Q37 26.5 39 24.2', 'stroke-width': '1.4' }));
    }
    svg.appendChild(g);
    return svg;
  }

  // 2. C-DSA (45): Array Caterpillar
  function buildArrayCaterpillarSVG(mini) {
    const svg = createSvgRoot('0 0 72 48');
    const g = svgEl('g', { class: 'critter-body critter-catp-body' });
    const segCount = mini ? 3 : 5;
    const startX = mini ? 14 : 8;
    const segGroup = svgEl('g', { class: 'critter-array-segs' });
    for (let i = 0; i < segCount; i++) {
      const cx = startX + i * 11;
      const seg = svgEl('g', { class: `critter-seg critter-seg-${i}`, style: `transform-origin:${cx + 5}px 30px` });
      seg.appendChild(svgEl('rect', { x: cx, y: '23', width: '10', height: '12', rx: '4', fill: 'var(--critter-soft)' }));
      const txt = svgEl('text', {
        class: 'critter-mono-txt',
        x: cx + 5, y: '31.5',
        'text-anchor': 'middle',
        fill: 'var(--critter)', stroke: 'none',
        'font-size': '6.5', 'font-weight': '700'
      });
      txt.textContent = `[${i}]`;
      seg.appendChild(txt);
      seg.appendChild(svgEl('line', { class: 'critter-leg', x1: cx + 3, y1: '35', x2: cx + 2, y2: '39' }));
      seg.appendChild(svgEl('line', { class: 'critter-leg is-alt', x1: cx + 7, y1: '35', x2: cx + 8, y2: '39' }));
      segGroup.appendChild(seg);
    }
    const hx = startX + segCount * 11 + 5;
    const head = svgEl('g', { class: 'critter-head' });
    head.appendChild(svgEl('circle', { cx: hx, cy: '26', r: '7.5', fill: 'var(--critter-soft)' }));
    head.appendChild(svgEl('path', { class: 'critter-antenna', d: `M${hx - 2} 19 Q${hx - 5} 12 ${hx - 8} 13` }));
    head.appendChild(svgEl('path', { class: 'critter-antenna', d: `M${hx + 2} 19 Q${hx + 5} 12 ${hx + 8} 13` }));
    head.appendChild(svgEl('circle', { class: 'critter-eye', cx: hx + 2.2, cy: '24.5', r: '1.3', fill: 'var(--critter)', stroke: 'none' }));
    head.appendChild(svgEl('path', { d: `M${hx + 1.5} 28 Q${hx + 3} 29.5 ${hx + 4.5} 28`, 'stroke-width': '1.4' }));
    g.append(segGroup, head);
    svg.appendChild(g);
    return svg;
  }

  // 3. TOC (35): Maze Mouse
  function buildMazeMouseSVG() {
    const svg = createSvgRoot('0 0 68 48');
    const g = svgEl('g', { class: 'critter-body critter-mouse-body' });
    g.appendChild(svgEl('path', { class: 'critter-tail', d: 'M18 33 C10 33 7 25 13 22 C16 20 14 16 10 17' }));
    g.appendChild(svgEl('path', { d: 'M18 35 C18 24 30 20 40 24 C46 26 48 31 45 35 Z', fill: 'var(--critter-soft)' }));
    g.appendChild(svgEl('circle', { cx: '42', cy: '23', r: '6.5', fill: 'var(--critter-soft)' }));
    g.appendChild(svgEl('circle', { cx: '36', cy: '17', r: '4.2', fill: 'var(--critter-soft)' }));
    g.appendChild(svgEl('circle', { class: 'critter-eye', cx: '44', cy: '22.5', r: '1.3', fill: 'var(--critter)', stroke: 'none' }));
    g.appendChild(svgEl('circle', { cx: '48.5', cy: '24.5', r: '1.2', fill: 'var(--critter)', stroke: 'none' }));
    g.appendChild(svgEl('path', { class: 'critter-whisker', d: 'M48 25 L55 23 M48 26.5 L55 27.5', 'stroke-width': '1.3' }));
    g.appendChild(svgEl('line', { class: 'critter-leg', x1: '25', y1: '35', x2: '23', y2: '40' }));
    g.appendChild(svgEl('line', { class: 'critter-leg is-alt', x1: '38', y1: '35', x2: '40', y2: '40' }));
    svg.appendChild(g);
    return svg;
  }

  // 4. Aptitude (74): Quick Fox
  function buildQuickFoxSVG() {
    const svg = createSvgRoot('0 0 68 48');
    const g = svgEl('g', { class: 'critter-body critter-fox-body' });
    g.appendChild(svgEl('path', { class: 'critter-tail', d: 'M18 31 C9 30 7 21 14 18 C19 21 20 27 18 31 Z', fill: 'var(--critter-soft)' }));
    g.appendChild(svgEl('rect', { x: '20', y: '25', width: '19', height: '10', rx: '5', fill: 'var(--critter-soft)' }));
    const head = svgEl('g', { class: 'critter-head' });
    head.appendChild(svgEl('path', { d: 'M36 21 L35 12 L41 16 H46 L50 12 L50 21 C51 25 47 28 43 28 C39 28 36 25 36 21 Z', fill: 'var(--critter-soft)' }));
    head.appendChild(svgEl('circle', { class: 'critter-eye', cx: '41', cy: '20.5', r: '1.2', fill: 'var(--critter)', stroke: 'none' }));
    head.appendChild(svgEl('circle', { class: 'critter-eye', cx: '46', cy: '20.5', r: '1.2', fill: 'var(--critter)', stroke: 'none' }));
    head.appendChild(svgEl('circle', { cx: '43.5', cy: '24', r: '1.3', fill: 'var(--critter)', stroke: 'none' }));
    g.appendChild(head);
    g.appendChild(svgEl('line', { class: 'critter-leg', x1: '24', y1: '35', x2: '22', y2: '41' }));
    g.appendChild(svgEl('line', { class: 'critter-leg is-alt', x1: '28', y1: '35', x2: '30', y2: '41' }));
    g.appendChild(svgEl('line', { class: 'critter-leg is-alt', x1: '33', y1: '35', x2: '31', y2: '41' }));
    g.appendChild(svgEl('line', { class: 'critter-leg', x1: '37', y1: '35', x2: '39', y2: '41' }));
    svg.appendChild(g);
    return svg;
  }

  // 5. Digital Logic (36): Square-Wave Bird
  function buildSquareWaveBirdSVG() {
    const svg = createSvgRoot('0 0 64 48');
    const g = svgEl('g', { class: 'critter-body' });
    g.appendChild(svgEl('path', { d: 'M16 26 C18 16 29 14 37 16 C43 18 44 27 37 31 C29 34 19 32 16 26 Z', fill: 'var(--critter-soft)' }));
    g.appendChild(svgEl('path', { d: 'M16 26 L9 21 L12 28 Z' }));
    g.appendChild(svgEl('path', { d: 'M43 20 L51 22 L43 25' }));
    g.appendChild(svgEl('circle', { class: 'critter-eye', cx: '38', cy: '20', r: '1.5', fill: 'var(--critter)', stroke: 'none' }));
    g.appendChild(svgEl('path', { d: 'M36 23.5 Q38.5 25 40 23.5', 'stroke-width': '1.3' }));
    g.appendChild(svgEl('path', { class: 'critter-wing', d: 'M24 23 C25 14 33 14 33 23 C29 25 26 25 24 23 Z', fill: 'var(--critter-soft)' }));
    g.appendChild(svgEl('line', { x1: '27', y1: '32', x2: '27', y2: '38' }));
    g.appendChild(svgEl('line', { x1: '32', y1: '32', x2: '32', y2: '38' }));
    svg.appendChild(g);
    return svg;
  }

  // 6. Computer Networks (37): Packet Duck
  function buildPacketDuckSVG() {
    const svg = createSvgRoot('0 0 64 48');
    const g = svgEl('g', { class: 'critter-body critter-duck-body' });
    g.appendChild(svgEl('path', { d: 'M14 29 C13 21 21 20 29 22 C30 16 32 10 38 10 C43 10 45 15 44 19 C46 23 44 33 31 33 C20 33 14 32 14 29 Z', fill: 'var(--critter-soft)' }));
    g.appendChild(svgEl('path', { d: 'M44 15 L52 17 L44 20' }));
    g.appendChild(svgEl('circle', { class: 'critter-eye', cx: '39', cy: '14.5', r: '1.4', fill: 'var(--critter)', stroke: 'none' }));
    g.appendChild(svgEl('path', { d: 'M36 18 Q39 19.5 41 18', 'stroke-width': '1.2' }));
    g.appendChild(svgEl('path', { class: 'critter-wing', d: 'M23 25 C27 23 33 24 31 28 C27 29 24 28 23 25 Z' }));
    g.appendChild(svgEl('line', { class: 'critter-leg', x1: '25', y1: '33', x2: '22', y2: '39' }));
    g.appendChild(svgEl('line', { class: 'critter-leg is-alt', x1: '33', y1: '33', x2: '36', y2: '39' }));
    svg.appendChild(g);
    return svg;
  }

  // 7. Operating Systems (38): Context-Switch Frog
  function buildContextFrogSVG() {
    const svg = createSvgRoot('0 0 64 48');
    const g = svgEl('g', { class: 'critter-body critter-frog-body' });
    g.appendChild(svgEl('circle', { cx: '24', cy: '16', r: '4.5', fill: 'var(--critter-soft)' }));
    g.appendChild(svgEl('circle', { cx: '40', cy: '16', r: '4.5', fill: 'var(--critter-soft)' }));
    g.appendChild(svgEl('circle', { class: 'critter-eye', cx: '24', cy: '16', r: '1.4', fill: 'var(--critter)', stroke: 'none' }));
    g.appendChild(svgEl('circle', { class: 'critter-eye', cx: '40', cy: '16', r: '1.4', fill: 'var(--critter)', stroke: 'none' }));
    g.appendChild(svgEl('path', { d: 'M18 22 C16 32 22 36 32 36 C42 36 48 32 46 22 C43 20 21 20 18 22 Z', fill: 'var(--critter-soft)' }));
    g.appendChild(svgEl('path', { d: 'M27 27 Q32 30 37 27', 'stroke-width': '1.6' }));
    g.appendChild(svgEl('path', { class: 'critter-leg', d: 'M19 32 C13 33 13 38 19 38' }));
    g.appendChild(svgEl('path', { class: 'critter-leg is-alt', d: 'M45 32 C51 33 51 38 45 38' }));
    svg.appendChild(g);
    return svg;
  }

  // 8. DBMS (67): Data Whale
  function buildDataWhaleSVG() {
    const svg = createSvgRoot('0 0 68 48');
    const g = svgEl('g', { class: 'critter-body critter-whale-body' });
    g.appendChild(svgEl('path', { d: 'M16 28 C16 16 30 13 42 15 C51 17 55 24 52 31 C47 36 25 36 18 32 Z', fill: 'var(--critter-soft)' }));
    g.appendChild(svgEl('path', { class: 'critter-tail', d: 'M16 28 L8 22 L11 28 L7 34 Z', fill: 'var(--critter-soft)' }));
    g.appendChild(svgEl('circle', { class: 'critter-eye', cx: '44', cy: '24', r: '1.5', fill: 'var(--critter)', stroke: 'none' }));
    g.appendChild(svgEl('path', { d: 'M42 29 Q47 30 50 28', 'stroke-width': '1.5' }));
    g.appendChild(svgEl('path', { class: 'critter-spout', d: 'M36 14 Q33 7 29 9 M36 14 Q39 7 43 9', 'stroke-width': '1.5' }));
    svg.appendChild(g);
    return svg;
  }

  // 9. Compiler Design (86): Debug Ladybug
  function buildDebugLadybugSVG() {
    const svg = createSvgRoot('0 0 64 48');
    const g = svgEl('g', { class: 'critter-body critter-bug-body' });
    g.appendChild(svgEl('circle', { cx: '32', cy: '25', r: '12', fill: 'var(--critter-soft)' }));
    g.appendChild(svgEl('path', { d: 'M24 16 C25 11 39 11 40 16' }));
    g.appendChild(svgEl('path', { d: 'M28 11 L25 6 M36 11 L39 6', 'stroke-width': '1.5' }));
    g.appendChild(svgEl('circle', { class: 'critter-eye', cx: '29.5', cy: '14', r: '1.1', fill: 'var(--critter)', stroke: 'none' }));
    g.appendChild(svgEl('circle', { class: 'critter-eye', cx: '34.5', cy: '14', r: '1.1', fill: 'var(--critter)', stroke: 'none' }));
    g.appendChild(svgEl('line', { x1: '32', y1: '16', x2: '32', y2: '37' }));
    const spots = svgEl('g', { class: 'critter-bug-spots' });
    [[26, 23], [27, 30], [38, 23], [37, 30]].forEach(([x, y]) => {
      spots.appendChild(svgEl('circle', { cx: x, cy: y, r: '1.8', fill: 'var(--critter)', stroke: 'none' }));
    });
    g.appendChild(spots);
    [20, 25, 30].forEach((y, idx) => {
      const cls = idx % 2 === 0 ? 'critter-leg' : 'critter-leg is-alt';
      g.appendChild(svgEl('line', { class: cls, x1: '20', y1: y, x2: '14', y2: y + 2 }));
      g.appendChild(svgEl('line', { class: cls, x1: '44', y1: y, x2: '50', y2: y + 2 }));
    });
    svg.appendChild(g);
    return svg;
  }

  // 10. Computer Architecture (118): Clock-Cycle Bee
  function buildClockBeeSVG() {
    const svg = createSvgRoot('0 0 64 48');
    const g = svgEl('g', { class: 'critter-body critter-bee-body' });
    g.appendChild(svgEl('ellipse', { class: 'critter-wing critter-wing-fast', cx: '27', cy: '16', rx: '6', ry: '4.5', fill: 'var(--critter-soft)' }));
    g.appendChild(svgEl('ellipse', { class: 'critter-wing critter-wing-fast', cx: '35', cy: '16', rx: '6', ry: '4.5', fill: 'var(--critter-soft)' }));
    g.appendChild(svgEl('ellipse', { cx: '32', cy: '27', rx: '13', ry: '9', fill: 'var(--critter-soft)' }));
    g.appendChild(svgEl('line', { x1: '26', y1: '19', x2: '26', y2: '35' }));
    g.appendChild(svgEl('line', { x1: '32', y1: '18', x2: '32', y2: '36' }));
    g.appendChild(svgEl('circle', { class: 'critter-eye', cx: '40', cy: '25', r: '1.4', fill: 'var(--critter)', stroke: 'none' }));
    g.appendChild(svgEl('path', { d: 'M39 29 Q41 30.5 42.5 29', 'stroke-width': '1.3' }));
    g.appendChild(svgEl('path', { d: 'M19 27 L14 27', 'stroke-width': '1.6' }));
    svg.appendChild(g);
    return svg;
  }

  // 11. Engineering Maths (141): Sine-Wave Butterfly
  function buildSineButterflySVG() {
    const svg = createSvgRoot('0 0 64 48');
    const g = svgEl('g', { class: 'critter-body' });
    const wings = svgEl('g', { class: 'critter-butterfly-wings' });
    wings.appendChild(svgEl('path', { d: 'M32 22 C21 10 11 16 17 25 C12 31 19 38 32 30', fill: 'var(--critter-soft)' }));
    wings.appendChild(svgEl('path', { d: 'M32 22 C43 10 53 16 47 25 C52 31 45 38 32 30', fill: 'var(--critter-soft)' }));
    g.appendChild(wings);
    g.appendChild(svgEl('line', { x1: '32', y1: '15', x2: '32', y2: '35', 'stroke-width': '2.4' }));
    g.appendChild(svgEl('path', { d: 'M32 16 Q28 10 25 11 M32 16 Q36 10 39 11', 'stroke-width': '1.4' }));
    g.appendChild(svgEl('circle', { class: 'critter-eye', cx: '30.5', cy: '17', r: '1', fill: 'var(--critter)', stroke: 'none' }));
    g.appendChild(svgEl('circle', { class: 'critter-eye', cx: '33.5', cy: '17', r: '1', fill: 'var(--critter)', stroke: 'none' }));
    svg.appendChild(g);
    return svg;
  }

  const CRITTERS = {
    '5': { key: 'dm', name: 'Paper Plane Pilot', lane: [10, 28], dur: [8000, 11000], buildSVG: buildPaperPlaneSVG },
    '45': { key: 'cdsa', name: 'Array Caterpillar', lane: [78, 91], dur: [9500, 13000], buildSVG: buildArrayCaterpillarSVG },
    '35': { key: 'toc', name: 'Maze Mouse', lane: [78, 91], dur: [8500, 11500], buildSVG: buildMazeMouseSVG },
    '74': { key: 'apt', name: 'Quick Fox', lane: [74, 89], dur: [8000, 11000], buildSVG: buildQuickFoxSVG },
    '36': { key: 'dl', name: 'Square-Wave Bird', lane: [12, 28], dur: [8500, 11500], buildSVG: buildSquareWaveBirdSVG },
    '37': { key: 'cn', name: 'Packet Duck', lane: [74, 88], dur: [9000, 12000], buildSVG: buildPacketDuckSVG },
    '38': { key: 'os', name: 'Context-Switch Frog', lane: [78, 91], dur: [9000, 12000], buildSVG: buildContextFrogSVG },
    '67': { key: 'dbms', name: 'Data Whale', lane: [58, 80], dur: [12000, 14000], buildSVG: buildDataWhaleSVG },
    '86': { key: 'cd', name: 'Debug Ladybug', lane: [8, 90], dur: [9000, 12000], buildSVG: buildDebugLadybugSVG },
    '118': { key: 'cao', name: 'Clock-Cycle Bee', lane: [12, 32], dur: [8500, 11500], buildSVG: buildClockBeeSVG },
    '141': { key: 'em', name: 'Sine-Wave Butterfly', lane: [12, 34], dur: [10000, 14000], buildSVG: buildSineButterflySVG }
  };

  /* ---------- Runtime State & Scheduler ---------- */
  const state = {
    subjectKey: null,
    layer: null,
    trailSvg: null,
    roamer: null,
    timerId: null,
    rafId: null,
    activeAnim: null,
    subTimers: [],
    paused: false,
    passStart: 0,
    pauseAt: 0,
    listenersBound: false
  };

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function applyCritterVars(el, subjectKey) {
    if (!el) return;
    el.setAttribute('data-subject', String(subjectKey));
    el.style.setProperty('--critter', 'var(--sub-pri)');
    el.style.setProperty('--critter-soft', 'color-mix(in srgb, var(--sub-pri) 12%, transparent)');
    el.style.setProperty('--critter-glow', 'color-mix(in srgb, var(--sub-pri) 35%, transparent)');
  }

  function clearPassTimers() {
    if (state.timerId) { clearTimeout(state.timerId); state.timerId = null; }
    state.subTimers.forEach(id => clearTimeout(id));
    state.subTimers = [];
    if (state.rafId) { cancelAnimationFrame(state.rafId); state.rafId = null; }
    if (state.activeAnim) {
      try { state.activeAnim.cancel(); } catch (_) { }
      state.activeAnim = null;
    }
    if (state.trailSvg) state.trailSvg.innerHTML = '';
    if (state.roamer) {
      state.roamer.innerHTML = '';
      state.roamer.hidden = true;
      state.roamer.style.willChange = 'auto';
    }
  }

  function ensureLayer() {
    let layer = document.getElementById('critter-layer');
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'critter-layer';
      layer.setAttribute('aria-hidden', 'true');
      document.body.appendChild(layer);
    }
    if (!layer.querySelector('.critter-trail-canvas')) {
      const trailSvg = svgEl('svg', {
        class: 'critter-trail-canvas',
        preserveAspectRatio: 'none',
        fill: 'none',
        stroke: 'var(--critter)'
      });
      const roamer = document.createElement('div');
      roamer.className = 'critter-roamer';
      roamer.hidden = true;
      layer.append(trailSvg, roamer);
    }
    state.layer = layer;
    state.trailSvg = layer.querySelector('.critter-trail-canvas');
    state.roamer = layer.querySelector('.critter-roamer');
    return layer;
  }

  function spawnPropText(x, y, text, lifeMs = 1300) {
    if (!state.layer) return;
    const p = document.createElement('span');
    p.className = 'critter-pop-prop';
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    p.textContent = text;
    state.layer.appendChild(p);
    const t = setTimeout(() => { if (p.parentNode) p.parentNode.removeChild(p); }, lifeMs);
    state.subTimers.push(t);
  }

  function spawnPropShape(x, y, type, lifeMs = 1500) {
    if (!state.trailSvg) return;
    const g = svgEl('g', { class: 'critter-fade-prop', transform: `translate(${x.toFixed(1)}, ${y.toFixed(1)})` });
    if (type === 'node') {
      g.appendChild(svgEl('circle', { cx: 0, cy: 0, r: 4, fill: 'var(--critter-soft)' }));
      g.appendChild(svgEl('line', { x1: 4, y1: 0, x2: 14, y2: -6, 'stroke-opacity': '0.5' }));
    } else if (type === 'hex') {
      g.appendChild(svgEl('polygon', { points: '0,-6 5,-3 5,3 0,6 -5,3 -5,-3', fill: 'var(--critter-soft)' }));
    } else if (type === 'db') {
      g.appendChild(svgEl('ellipse', { cx: 0, cy: -4, rx: 5, ry: 2 }));
      g.appendChild(svgEl('path', { d: 'M-5 -4 V4 C-5 6 5 6 5 4 V-4' }));
    } else if (type === 'packet') {
      g.appendChild(svgEl('rect', { x: -5, y: -4, width: 10, height: 8, rx: 1.5, fill: 'var(--critter-soft)' }));
      g.appendChild(svgEl('path', { d: 'M-5 -3 L0 1 L5 -3', 'stroke-width': '1.2' }));
    } else if (type === 'ripple') {
      g.appendChild(svgEl('ellipse', { cx: 0, cy: 0, rx: 10, ry: 3, 'stroke-opacity': '0.55' }));
    } else if (type === 'lily') {
      g.appendChild(svgEl('path', { d: 'M-12 0 A12 4 0 1 0 10 -1 L0 0 Z', fill: 'var(--critter-soft)', 'stroke-opacity': '0.5' }));
    } else if (type === 'cheese') {
      g.appendChild(svgEl('circle', { cx: 0, cy: 0, r: 12, 'stroke-opacity': '0.4' }));
      g.appendChild(svgEl('circle', { cx: 0, cy: 0, r: 9, 'stroke-opacity': '0.4' }));
      g.appendChild(svgEl('path', { d: 'M-5 3 L5 3 L3 -4 Z', fill: 'var(--critter-soft)' }));
    }
    state.trailSvg.appendChild(g);
    const t = setTimeout(() => { if (g.parentNode) g.parentNode.removeChild(g); }, lifeMs);
    state.subTimers.push(t);
  }

  function runPass(directionOverride) {
    if (!state.subjectKey || !isEnabled() || prefersReducedMotion() || state.paused) return;
    const spec = CRITTERS[state.subjectKey];
    if (!spec) return;

    ensureLayer();
    clearPassTimers();
    applyCritterVars(state.layer, state.subjectKey);

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 720;
    const isMobile = vw < 640;
    const dir = directionOverride || (Math.random() < 0.5 ? 1 : -1); // 1: L->R, -1: R->L
    const size = vw >= 1200 ? 82 : (vw >= 640 ? 66 : 52);
    const dur = rand(spec.dur[0], spec.dur[1]);

    // Lane Y
    let lanePct = rand(spec.lane[0], spec.lane[1]);
    if (state.subjectKey === '86') {
      lanePct = Math.random() < 0.5 ? rand(4, 10) : rand(84, 92);
    }
    const baseY = Math.round((lanePct / 100) * (vh - size - 16) + 8);
    const startX = dir === 1 ? -size - 24 : vw + 24;
    const endX = dir === 1 ? vw + 24 : -size - 24;

    const roamer = state.roamer;
    roamer.innerHTML = '';
    const flipWrap = document.createElement('div');
    flipWrap.className = `critter-flip${dir === -1 ? ' is-rtl' : ''}`;
    flipWrap.appendChild(spec.buildSVG(false));
    roamer.appendChild(flipWrap);
    roamer.style.width = `${size}px`;
    roamer.style.willChange = 'transform';
    roamer.hidden = false;

    const trailSvg = state.trailSvg;
    trailSvg.setAttribute('viewBox', `0 0 ${vw} ${vh}`);
    const trailPts = [];
    const trailPath = svgEl('path', {
      class: 'critter-trail',
      d: '',
      'stroke-dasharray': '5 6',
      'stroke-opacity': '0.5'
    });
    trailSvg.appendChild(trailPath);

    // Pre-place props for specific critters
    if (state.subjectKey === '35') {
      spawnPropShape(vw * 0.5, baseY + size * 0.65, 'cheese', dur * 0.55);
    }
    if (state.subjectKey === '38') {
      for (let i = 1; i <= 5; i++) spawnPropShape(vw * (i / 6), baseY + size * 0.85, 'lily', dur);
    }

    let lastPropTime = 0;
    let midTriggered = false;
    const startTs = performance.now();
    state.passStart = startTs;

    function tick(now) {
      if (!state.subjectKey || state.paused) {
        if (state.paused) state.rafId = requestAnimationFrame(tick);
        return;
      }
      const p = Math.min(1, (now - startTs) / dur);
      let x = startX + (endX - startX) * p;
      let y = baseY;
      let rot = 0;
      let sx = 1, sy = 1;

      // Per-critter organic path & mid-pass behavior
      switch (state.subjectKey) {
        case '5': { // Paper Plane Pilot: gentle wave + loop-the-loop mid
          if (p > 0.42 && p < 0.60) {
            const lp = (p - 0.42) / 0.18;
            const ang = lp * Math.PI * 2;
            x += Math.sin(ang) * 28 * dir;
            y += (Math.cos(ang) - 1) * 26;
            rot = -lp * 360 * dir;
          } else {
            y += Math.sin(p * Math.PI * 3) * 18;
            rot = Math.cos(p * Math.PI * 3) * 10 * dir;
          }
          if (now - lastPropTime > (isMobile ? 950 : 650)) {
            lastPropTime = now;
            spawnPropShape(x + size * 0.3, y + size * 0.5, 'node', 1600);
          }
          break;
        }
        case '45': { // Array Caterpillar: pauses mid-way for swap
          if (p > 0.46 && p < 0.58) {
            x = startX + (endX - startX) * 0.46;
            if (!midTriggered) {
              midTriggered = true;
              roamer.classList.add('is-sorting');
              spawnPropText(x + size * 0.4, baseY - 10, 'swap()', 1100);
            }
          } else {
            roamer.classList.remove('is-sorting');
          }
          break;
        }
        case '35': { // Maze Mouse: brief mid sniff
          if (p > 0.44 && p < 0.54) {
            x = startX + (endX - startX) * 0.44;
            y = baseY - 3;
            if (!midTriggered) {
              midTriggered = true;
              spawnPropText(x + size * 0.35, baseY - 12, 'accept!', 1000);
            }
          }
          break;
        }
        case '74': { // Quick Fox: hurdle leap near middle
          if (p > 0.40 && p < 0.56) {
            const lp = (p - 0.40) / 0.16;
            y -= Math.sin(lp * Math.PI) * 44;
            sx = 1.08; sy = 0.94;
            if (!midTriggered && lp > 0.35) {
              midTriggered = true;
              spawnPropText(x + size * 0.45, y - 14, '!', 900);
            }
          } else {
            y -= Math.abs(Math.sin(p * Math.PI * 14)) * 5;
          }
          break;
        }
        case '36': { // Square-Wave Bird: step wave + 0/1
          const step = Math.floor(p * 8);
          y += (step % 2 === 0 ? -18 : 18);
          if (now - lastPropTime > (isMobile ? 900 : 550)) {
            lastPropTime = now;
            spawnPropText(x + size * 0.2, y + size * 0.5, Math.random() < 0.5 ? '0' : '1', 1200);
          }
          break;
        }
        case '37': { // Packet Duck: wave bob + quack + packets
          y += Math.sin(p * Math.PI * 6) * 8;
          if (!midTriggered && p > 0.45) {
            midTriggered = true;
            spawnPropText(x + size * 0.45, y - 10, 'quack!', 1200);
            spawnPropShape(x + size * 0.5, y + size * 0.85, 'ripple', 1200);
          }
          if (now - lastPropTime > (isMobile ? 1100 : 700)) {
            lastPropTime = now;
            spawnPropShape(x + size * 0.25, y + size * 0.4, 'packet', 1300);
          }
          break;
        }
        case '38': { // Context-Switch Frog: 6 discrete hops
          const hp = (p * 6) % 1;
          const arc = Math.sin(hp * Math.PI);
          y -= arc * 28;
          if (hp < 0.12) { sx = 1.15; sy = 0.85; }
          else if (arc > 0.5) { sx = 0.92; sy = 1.12; }
          if (!midTriggered && p > 0.48) {
            midTriggered = true;
            spawnPropText(x + size * 0.5, y - 12, 'zzz', 1000);
          }
          break;
        }
        case '67': { // Data Whale: calm glide + DB cylinder spout
          y += Math.sin(p * Math.PI * 3) * 14;
          if (now - lastPropTime > (isMobile ? 1200 : 850)) {
            lastPropTime = now;
            spawnPropShape(x + size * 0.5, y - 6, 'db', 1500);
          }
          break;
        }
        case '86': { // Debug Ladybug: midway { } pause
          if (p > 0.45 && p < 0.56) {
            x = startX + (endX - startX) * 0.45;
            if (!midTriggered) {
              midTriggered = true;
              spawnPropText(x + size * 0.4, y - 10, '{ }', 1100);
            }
          }
          break;
        }
        case '118': { // Clock-Cycle Bee: figure-eight + tick-tock pulse + hexes
          y += Math.sin(p * Math.PI * 4) * 26;
          const beat = Math.sin(p * Math.PI * 16) > 0.7 ? 1.06 : 1;
          sx = beat; sy = beat;
          if (now - lastPropTime > (isMobile ? 950 : 600)) {
            lastPropTime = now;
            spawnPropShape(x + size * 0.3, y + size * 0.5, 'hex', 1400);
          }
          break;
        }
        case '141': { // Sine-Wave Butterfly: smooth sine + pi/integral
          y += Math.sin(p * Math.PI * 4) * 28;
          if (now - lastPropTime > (isMobile ? 1000 : 650)) {
            lastPropTime = now;
            spawnPropText(x + size * 0.35, y + size * 0.3, Math.random() < 0.5 ? 'π' : '∫', 1300);
          }
          break;
        }
      }

      roamer.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) scale(${sx}, ${sy})`;

      if (trailPts.length === 0 || Math.hypot(x - trailPts[trailPts.length - 1][0], y - trailPts[trailPts.length - 1][1]) > 14) {
        trailPts.push([x + size * 0.5, y + size * 0.55]);
        if (trailPts.length > (isMobile ? 16 : 34)) trailPts.shift();
        if (trailPts.length > 1) {
          trailPath.setAttribute('d', 'M' + trailPts.map(pt => `${pt[0].toFixed(0)} ${pt[1].toFixed(0)}`).join(' L'));
        }
      }

      if (p < 1) {
        state.rafId = requestAnimationFrame(tick);
      } else {
        clearPassTimers();
        scheduleNextPass(false);
      }
    }

    state.rafId = requestAnimationFrame(tick);
  }

  function scheduleNextPass(initial) {
    if (!state.subjectKey || !isEnabled() || prefersReducedMotion()) return;
    if (state.timerId) clearTimeout(state.timerId);
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const delay = initial ? 1500 : (vw < 640 ? 20000 : rand(10000, 22000));
    state.timerId = setTimeout(() => {
      state.timerId = null;
      runPass();
    }, delay);
  }

  function bindGlobalListeners() {
    if (state.listenersBound || typeof document === 'undefined') return;
    state.listenersBound = true;
    document.addEventListener('visibilitychange', () => {
      state.paused = document.hidden;
    });
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('blur', () => { state.paused = true; });
      window.addEventListener('focus', () => { state.paused = false; });
    }
  }

  function destroyPageCritters() {
    clearPassTimers();
    state.subjectKey = null;
    if (state.layer && state.layer.parentNode) {
      state.layer.parentNode.removeChild(state.layer);
    }
    state.layer = null;
    state.trailSvg = null;
    state.roamer = null;
  }

  function initPageCritters(subjectKey) {
    destroyPageCritters();
    const key = String(subjectKey || '');
    if (!CRITTERS[key] || !isEnabled()) return;
    state.subjectKey = key;
    bindGlobalListeners();
    ensureLayer();
    applyCritterVars(state.layer, key);
    if (!prefersReducedMotion()) {
      scheduleNextPass(true);
    }
  }

  function mountTitleMascot(subjectKey, containerEl) {
    if (!containerEl) return;
    containerEl.innerHTML = '';
    const key = String(subjectKey || '');
    const spec = CRITTERS[key];
    if (!spec) return;
    applyCritterVars(containerEl, key);
    const svg = spec.buildSVG(true);
    containerEl.appendChild(svg);

    containerEl.onclick = () => {
      containerEl.classList.remove('is-trick');
      void containerEl.offsetWidth;
      containerEl.classList.add('is-trick');
      setTimeout(() => containerEl.classList.remove('is-trick'), 650);
      if (isEnabled() && !prefersReducedMotion()) {
        if (!state.subjectKey || state.subjectKey !== key) initPageCritters(key);
        runPass();
      }
    };
  }

  return {
    CRITTERS,
    CRITTERS_ENABLED,
    isEnabled,
    setEnabled,
    initPageCritters,
    destroyPageCritters,
    scheduleNextPass,
    runPass,
    mountTitleMascot
  };
}));
