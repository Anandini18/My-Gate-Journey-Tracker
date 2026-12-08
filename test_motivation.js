/**
 * test_motivation.js - Automated test suite for Motivation Bank, Shuffle-Bag,
 * Triggers/Debounce/Queueing, Determinism, and Theme Variable Consumption.
 */
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

// Minimal DOM & localStorage harness
function createEnv() {
  const lsStore = {};
  const listeners = {};
  const makeEl = (tag) => {
    const el = {
      tagName: String(tag || 'DIV').toUpperCase(),
      id: '',
      className: '',
      innerHTML: '',
      textContent: '',
      attrs: {},
      children: [],
      style: {},
      classList: {
        _set: new Set(),
        add(c) { this._set.add(c); },
        remove(c) { this._set.delete(c); },
        contains(c) { return this._set.has(c); }
      },
      setAttribute(k, v) { this.attrs[k] = String(v); },
      getAttribute(k) { return this.attrs[k] || null; },
      appendChild(c) { this.children.push(c); return c; },
      querySelector(sel) {
        if (sel === '.mtv-btn-primary') return { focus() {} };
        if (sel === '.mtv-actions') return { querySelector: () => null, appendChild() {} };
        return null;
      },
      querySelectorAll() { return []; },
      focus() {}
    };
    return el;
  };

  const doc = {
    body: makeEl('body'),
    documentElement: makeEl('html'),
    activeElement: null,
    getElementById(id) {
      return this._byId[id] || null;
    },
    _byId: {},
    createElement(tag) { return makeEl(tag); },
    addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); },
    dispatchEvent(ev) {
      (listeners[ev.type] || []).forEach(fn => fn(ev));
      return true;
    }
  };
  const origAppend = doc.body.appendChild.bind(doc.body);
  doc.body.appendChild = (el) => {
    if (el && el.id) doc._byId[el.id] = el;
    return origAppend(el);
  };

  function CustomEvent(type, init) {
    this.type = type;
    this.detail = (init && init.detail) || {};
  }

  const ctx = {
    window: {},
    document: doc,
    CustomEvent,
    requestAnimationFrame: (fn) => fn(),
    setTimeout,
    clearTimeout,
    console,
    localStorage: {
      getItem: (k) => (k in lsStore ? lsStore[k] : null),
      setItem: (k, v) => { lsStore[k] = String(v); },
      removeItem: (k) => { delete lsStore[k]; }
    }
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;

  vm.runInNewContext(fs.readFileSync('courses_data.js', 'utf8'), ctx);
  vm.runInNewContext(fs.readFileSync('js/motivation_bank.js', 'utf8'), ctx);
  vm.runInNewContext(fs.readFileSync('js/motivation_anim.js', 'utf8'), ctx);
  vm.runInNewContext(fs.readFileSync('js/motivation_ui.js', 'utf8'), ctx);
  return { ctx, doc, lsStore };
}

async function run() {
  const results = [];
  const { ctx, doc } = createEnv();

  // 1. Bank test
  const bank = ctx.MotivationBank.getBank();
  const seenTexts = new Set();
  let dupes = 0;
  let consec = 0;
  for (let i = 0; i < bank.entries.length; i++) {
    const e = bank.entries[i];
    if (seenTexts.has(e.text)) dupes++;
    seenTexts.add(e.text);
    if (i > 0 && bank.entries[i - 1].concept === e.concept) consec++;
  }
  for (const b of bank.bonus) {
    if (seenTexts.has(b.text)) dupes++;
    seenTexts.add(b.text);
  }
  assert.strictEqual(bank.total, bank.n + 50, 'Bank length must equal n + 50');
  assert.strictEqual(dupes, 0, 'Zero duplicate paragraphs');
  assert.strictEqual(consec, 0, 'Zero consecutive same concept');
  results.push({ test: '1. Bank (n+50, 0 dupes, 0 consec concept)', status: 'PASS' });

  // 2. Rotation test (220 draws)
  const draws = [];
  for (let i = 0; i < 220; i++) draws.push(ctx.MotivationAnim.drawNextAnimationId());
  for (let block = 0; block < 4; block++) {
    const slice = draws.slice(block * 50, (block + 1) * 50);
    assert.strictEqual(new Set(slice).size, 50, `Block ${block} must contain all 50 animations once`);
  }
  for (let i = 1; i < draws.length; i++) {
    assert.notStrictEqual(draws[i], draws[i - 1], 'No animation may repeat across boundary');
  }
  results.push({ test: '2. Rotation (220 draws, 4x50 unique, no boundary repeat)', status: 'PASS' });

  // 3. Trigger, untick, debounce & queue test
  const doneSet = new Set();
  const mockStore = {
    courses: ctx.COURSE_DATA.courses,
    isDone: (id) => doneSet.has(String(id)),
    overallStats: () => ({ totalLectures: bank.n, completedLectures: doneSet.size, percent: Math.round((doneSet.size / bank.n) * 100) }),
    courseStats: () => ({ percent: 10 }),
    getOverallConsistencyStats: () => ({ currentStreak: 4 })
  };
  ctx.Motivation.init(mockStore);

  const l1 = bank.entries[0].lectureId;
  const l2 = bank.entries[1].lectureId;
  const l3 = bank.entries[2].lectureId;

  // Double-click debounce: tick then untick within 50ms -> should NOT unlock or show
  doneSet.add(l1);
  doc.dispatchEvent(new ctx.CustomEvent('lecture:completed', { detail: { lectureId: l1, courseId: '5', title: 'L1' } }));
  doneSet.delete(l1);
  doc.dispatchEvent(new ctx.CustomEvent('lecture:uncompleted', { detail: { lectureId: l1 } }));
  await new Promise(r => setTimeout(r, 320));
  assert.strictEqual(Object.keys(ctx.Motivation.readState().lectures).length, 0, 'Debounced untick must not unlock');

  // Rapid 2 ticks -> queue 1 active + 1 queued
  doneSet.add(l2);
  doneSet.add(l3);
  doc.dispatchEvent(new ctx.CustomEvent('lecture:completed', { detail: { lectureId: l2, courseId: '5', title: 'L2' } }));
  doc.dispatchEvent(new ctx.CustomEvent('lecture:completed', { detail: { lectureId: l3, courseId: '5', title: 'L3' } }));
  await new Promise(r => setTimeout(r, 340));
  const stAfter = ctx.Motivation.readState();
  assert.strictEqual(Boolean(stAfter.lectures[l2] && stAfter.lectures[l3]), true, 'Both rapid ticks recorded');
  assert.ok(doc.getElementById('motivation-root').innerHTML.includes('mtv-card'), 'Card modal rendered');
  ctx.Motivation.closeCard(true);
  assert.strictEqual(doc.getElementById('motivation-root').innerHTML, '', 'Skip all clears modal');
  results.push({ test: '3. Trigger, Debounce & Queueing', status: 'PASS' });

  // 4. Determinism test
  const eA = ctx.MotivationBank.getEntryForLecture(l2);
  const { ctx: ctx2 } = createEnv();
  const eB = ctx2.MotivationBank.getEntryForLecture(l2);
  assert.strictEqual(eA.text, eB.text, 'Same lecture must map to identical paragraph across sessions');
  assert.strictEqual(eA.index, eB.index, 'Same lecture must have identical index');
  results.push({ test: '4. Determinism across fresh contexts', status: 'PASS' });

  // 5. Theme CSS test
  const cssSrc = fs.readFileSync('css/motivation.css', 'utf8');
  assert.ok(cssSrc.includes('--home-pri') && cssSrc.includes('--home-tint') && cssSrc.includes('radial-gradient'), 'CSS consumes daily theme variables & dotted background');
  results.push({ test: '5. Theme & Dotted Background CSS', status: 'PASS' });

  console.log('=== Motivation Test Results ===');
  results.forEach(r => console.log(`${r.status} | ${r.test}`));
}

run().catch(err => {
  console.error('FAIL:', err);
  process.exit(1);
});
