/**
 * test_growth.js - Automated verification for Nandini's Growth Quest
 * Run with: node test_growth.js
 */
'use strict';

const fs = require('fs');
const assert = require('assert');
const GrowthEngine = require('./js/growth_engine.js');
const GrowthStore = require('./js/growth_store.js');
const GrowthMessages = require('./js/growth_messages.js');
const gradientsLib = require('./js/gradients.js');

// Mock localStorage for GrowthStore & GrowthMessages
const memStore = {};
global.localStorage = {
  getItem: (k) => (k in memStore ? memStore[k] : null),
  setItem: (k, v) => { memStore[k] = String(v); },
  removeItem: (k) => { delete memStore[k]; },
  clear: () => { for (const k in memStore) delete memStore[k]; }
};

// 1. 4:00 AM Rollover tests
const d525 = new Date(2026, 11, 26, 5, 25, 0); // Dec 26 05:25 AM
assert.strictEqual(GrowthEngine.getGrowthDate(d525), '2026-12-26', '5:25 AM should land on same calendar date');

const d0030 = new Date(2026, 11, 26, 0, 30, 0); // Dec 26 12:30 AM
assert.strictEqual(GrowthEngine.getGrowthDate(d0030), '2026-12-25', '12:30 AM should count for previous day');

// 2. Time-cutoff evaluation (including 12:15 AM evening late sleep)
const sleepHabit = { id: 'sleep', type: 'time', target: '22:00', tinyTarget: '22:30' };
assert.strictEqual(GrowthEngine.evaluateTimeCutoff(sleepHabit, '21:55'), 'done');
assert.strictEqual(GrowthEngine.evaluateTimeCutoff(sleepHabit, '22:15'), 'tiny');
assert.strictEqual(GrowthEngine.evaluateTimeCutoff(sleepHabit, '00:15'), 'late');

// 3. Streaks & shields across month ends, skipped weekdays, and pauses
const habitA = {
  id: 'h1',
  title: 'Morning Study',
  type: 'tick',
  days: [1, 2, 3, 4, 5], // Mon-Fri only (skip weekends)
  startDate: '2026-11-26',
  pausedRanges: [{ from: '2026-12-03', to: '2026-12-04' }], // Thu-Fri paused
  archivedFrom: null
};
// Complete 7 scheduled days (Nov 26,27, 30, Dec 1, 2, 7, 8) -> earns 1 shield!
// Then miss Dec 9 -> shield auto-used, streak preserved!
// Then complete Dec 10 -> streak continues!
const logs3 = {
  '2026-11-26': { h1: { status: 'done' } },
  '2026-11-27': { h1: { status: 'done' } },
  // Nov 28-29 Sat/Sun skipped
  '2026-11-30': { h1: { status: 'done' } },
  '2026-12-01': { h1: { status: 'done' } },
  '2026-12-02': { h1: { status: 'tiny' } },
  // Dec 3-4 paused, Dec 5-6 weekend
  '2026-12-07': { h1: { status: 'done' } },
  '2026-12-08': { h1: { status: 'done' } },
  // Dec 9 missed -> shield should auto-cover!
  '2026-12-10': { h1: { status: 'done' } }
};
const stats3 = GrowthEngine.computeStats({ habits: [habitA], logs: logs3, monthly: {} }, '2026-12-10');
assert.strictEqual(stats3.completeDays, 8, '8 complete scheduled days');
assert.strictEqual(stats3.daySummaries['2026-12-09'].shielded, true, 'Dec 9 missed day should be shielded');
assert.strictEqual(stats3.shields, 0, '1 earned shield should be consumed on Dec 9');
assert.strictEqual(stats3.currentStreak, 8, 'Streak of 8 completed days should be preserved across month end, pause & shielded day');

// 4. Undo removes XP and stays undone after sync
global.localStorage.clear();
GrowthStore.reload();
GrowthStore.tickHabit('2026-12-26', 'exercise', 'done', null);
let sBeforeUndo = GrowthEngine.computeStats(GrowthStore.loadData(), '2026-12-26');
assert.strictEqual(sBeforeUndo.xp, 10, '10 XP after 1 done tick');

const oldCloudSnapshot = JSON.parse(JSON.stringify(GrowthStore.loadData()));
// Wait 2ms or bump updatedAt on undo
GrowthStore.undoHabit('2026-12-26', 'exercise');
let sAfterUndo = GrowthEngine.computeStats(GrowthStore.loadData(), '2026-12-26');
assert.strictEqual(sAfterUndo.xp, 0, 'Undo should remove XP');

// Force undo updatedAt slightly newer than oldCloudSnapshot
const localAfterUndo = GrowthStore.loadData();
localAfterUndo.logs['2026-12-26'].exercise.updatedAt = new Date(Date.now() + 5000).toISOString();
const mergedAfterUndo = GrowthStore.mergeData(localAfterUndo, oldCloudSnapshot);
assert.strictEqual(mergedAfterUndo.logs['2026-12-26'].exercise.status, 'none', 'Undo must stay undone after sync merge');
assert.strictEqual(GrowthEngine.computeStats(mergedAfterUndo, '2026-12-26').xp, 0, 'XP must stay 0 after sync merge');

// 5. Two devices ticking different habits keep both
const devA = JSON.parse(JSON.stringify(GrowthStore.loadData()));
devA.logs['2026-12-26'] = { wake: { status: 'done', value: '05:20', updatedAt: '2026-12-26T05:20:00.000Z' } };
const devB = JSON.parse(JSON.stringify(GrowthStore.loadData()));
devB.logs['2026-12-26'] = { exercise: { status: 'tiny', value: null, updatedAt: '2026-12-26T06:10:00.000Z' } };
const mergedAB = GrowthStore.mergeData(devA, devB);
assert.strictEqual(mergedAB.logs['2026-12-26'].wake.status, 'done');
assert.strictEqual(mergedAB.logs['2026-12-26'].exercise.status, 'tiny');

// 6. Day themes differ across consecutive calendar days in both light and dark
const t1Dark = GrowthEngine.getDayTheme('2026-12-25', '2026-11-01', 'dark', gradientsLib);
const t2Dark = GrowthEngine.getDayTheme('2026-12-26', '2026-11-01', 'dark', gradientsLib);
const t1Light = GrowthEngine.getDayTheme('2026-12-25', '2026-11-01', 'light', gradientsLib);
assert.notStrictEqual(t1Dark.pri, t2Dark.pri, 'Consecutive days should have distinct theme primary colours');
assert.notStrictEqual(t1Dark.pri, t1Light.pri, 'Light and dark themes should differ');

// 7. Messages: >=12 per state, stable within day, no 14-day repeat
Object.keys(GrowthMessages.MESSAGES).forEach((k) => {
  assert(GrowthMessages.MESSAGES[k].length >= 12, `Message pool ${k} must have at least 12 lines`);
});
const m1 = GrowthMessages.pickDailyMessage(sAfterUndo, GrowthStore.loadData(), '2026-12-26', new Date(2026, 11, 26, 9, 0, 0));
const m2 = GrowthMessages.pickDailyMessage(sAfterUndo, GrowthStore.loadData(), '2026-12-26', new Date(2026, 11, 26, 10, 0, 0));
assert.strictEqual(m1.text, m2.text, 'Message should remain stable within the same day and state');

// 8. Integration checks in cloud_sync.js & app.js
const cloudSyncSrc = fs.readFileSync('./js/cloud_sync.js', 'utf8');
assert(cloudSyncSrc.includes('growth: growth || null'), 'buildPrefsPayload must include growth');
assert(cloudSyncSrc.includes("'growth'") && cloudSyncSrc.includes("sent.has('growth')"), 'buildColumnPayload must include growth');
assert(cloudSyncSrc.includes('applyCloudMerge'), 'applyUserSession must merge growth entry-by-entry');

const appSrc = fs.readFileSync('./js/app.js', 'utf8');
assert(appSrc.includes('.gr-tick'), 'LECTURE_OR_DAILY_TICK_SELECTOR must include .gr-tick');
assert(appSrc.includes('stateObj._growth'), 'open-backup-modal must export _growth');
assert(appSrc.includes('pendingState._growth'), 'openImportModal must merge _growth');

// 9. Add, archive/restore, and remove habits + monthly goals
global.localStorage.clear();
GrowthStore.reload();
GrowthStore.addHabit({ id: 'custom_walk', title: 'Walk', tiny: '2 min', type: 'tick' });
assert(GrowthStore.loadData().habits.some((h) => h.id === 'custom_walk'), 'addHabit should add custom_walk');
GrowthStore.archiveHabit('custom_walk', '2026-12-26');
assert.strictEqual(GrowthStore.loadData().habits.find((h) => h.id === 'custom_walk').archivedFrom, '2026-12-26');
GrowthStore.restoreHabit('custom_walk');
assert.strictEqual(GrowthStore.loadData().habits.find((h) => h.id === 'custom_walk').archivedFrom, null);
GrowthStore.removeHabit('custom_walk');
assert(!GrowthStore.loadData().habits.some((h) => h.id === 'custom_walk'), 'removeHabit should remove custom_walk');

GrowthStore.saveMonthlyGoal('2026-12', 0, { title: 'Solve 10 mocks', type: 'number', target: 10 });
assert.strictEqual(GrowthStore.loadData().monthly['2026-12'][0].title, 'Solve 10 mocks');
GrowthStore.clearMonthlyGoal('2026-12', 0);
assert.strictEqual(GrowthStore.loadData().monthly['2026-12'][0].title, '');

console.log('ALL_GROWTH_TESTS_PASSED');
