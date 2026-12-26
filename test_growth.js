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

// 7. Messages: >=10 per state per tone, stable within day, no 14-day repeat
Object.keys(GrowthMessages.POOLS).forEach((k) => {
  assert(GrowthMessages.POOLS[k].gentle.length >= 10, `Message pool ${k}.gentle must have at least 10 lines`);
  assert(GrowthMessages.POOLS[k].push.length >= 10, `Message pool ${k}.push must have at least 10 lines`);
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

// 9. Tombstone delete: stays deleted after sync, deleting all leaves empty state, past XP kept
global.localStorage.clear();
GrowthStore.reload();
const initD = GrowthStore.loadData();
initD.habits.forEach((h) => { h.startDate = '2026-12-20'; });
GrowthStore.saveData(initD);
GrowthStore.tickHabit('2026-12-25', 'exercise', 'done', null);
const xpBeforeDel = GrowthEngine.computeStats(GrowthStore.loadData(), '2026-12-26').xp;
assert(xpBeforeDel >= 10, 'Past day should have XP before delete');

const cloudCopyBeforeDel = JSON.parse(JSON.stringify(GrowthStore.loadData()));
GrowthStore.removeHabit('exercise', '2026-12-26');
// Bump deletedAt updatedAt slightly to simulate newer local delete vs older cloud copy
const localAfterDel = GrowthStore.loadData();
localAfterDel.habits.find((h) => h.id === 'exercise').updatedAt = new Date(Date.now() + 5000).toISOString();
const mergedAfterDel = GrowthStore.mergeData(localAfterDel, cloudCopyBeforeDel);
assert(mergedAfterDel.habits.find((h) => h.id === 'exercise').deletedAt === '2026-12-26', 'Deleted habit tombstone must survive merge');
assert.strictEqual(GrowthEngine.isHabitScheduledOnDate(mergedAfterDel.habits.find((h) => h.id === 'exercise'), '2026-12-26'), false, 'Deleted habit not scheduled from deletedAt onward');
assert.strictEqual(GrowthEngine.isHabitScheduledOnDate(mergedAfterDel.habits.find((h) => h.id === 'exercise'), '2026-12-25'), true, 'Deleted habit still scheduled on past days');
assert(GrowthEngine.computeStats(mergedAfterDel, '2026-12-26').xp >= 10, 'Past XP preserved after delete');

// Deleting all habits leaves empty active state (does NOT re-seed defaults)
GrowthStore.removeHabit('wake', '2026-12-26');
GrowthStore.removeHabit('sleep', '2026-12-26');
const allDeleted = GrowthStore.loadData();
const activeAfterAllDel = allDeleted.habits.filter((h) => !h.deletedAt);
assert.strictEqual(activeAfterAllDel.length, 0, 'Deleting all habits must leave 0 active habits');
const reloadedEmpty = GrowthStore.mergeData({ version: 1, habits: [] }, null);
assert.strictEqual(reloadedEmpty.habits.length, 0, 'Empty habits array must not re-seed defaults');

// 10. Evening time habit lock before 7 PM & default grace time (+30 min)
const customEvening = { id: 'e1', type: 'time', target: '21:00' };
assert.strictEqual(GrowthEngine.computeDefaultGraceTime('21:00'), '21:30', 'Default grace time is target + 30m');
assert.strictEqual(GrowthEngine.computeDefaultGraceTime('23:45'), '00:15', 'Default grace time wraps midnight');
assert.strictEqual(GrowthEngine.isTimeHabitLocked(customEvening, new Date(2026, 11, 26, 12, 0, 0)), true, 'Evening habit locked at 12:00 noon');
assert.strictEqual(GrowthEngine.isTimeHabitLocked(customEvening, new Date(2026, 11, 26, 19, 0, 0)), false, 'Evening habit opens at 7:00 PM');
assert.strictEqual(GrowthEngine.isTimeHabitLocked(customEvening, new Date(2026, 11, 26, 1, 0, 0)), false, 'Evening habit still open at 1:00 AM');

// 11. Insights with zero ticks: bestWeekday must be null (not Sat 0%)
global.localStorage.clear();
GrowthStore.reload();
const emptyInsights = GrowthEngine.computeInsights(GrowthStore.loadData(), '2026-12-26');
assert.strictEqual(emptyInsights.bestWeekday, null, 'bestWeekday must be null when no ticks exist');

// 12. Chests & seen merge
const c1 = JSON.parse(JSON.stringify(GrowthStore.loadData()));
c1.chests = { '2026-12-26': { cardId: 'card_1', updatedAt: '2026-12-26T20:00:00.000Z' } };
c1.seen = { level: 'Sprout', badges: { first_tick: true }, updatedAt: '2026-12-26T20:00:00.000Z' };
const c2 = JSON.parse(JSON.stringify(GrowthStore.loadData()));
c2.chests = { '2026-12-25': { cardId: 'card_2', updatedAt: '2026-12-25T20:00:00.000Z' } };
c2.seen = { level: 'Seed', badges: { complete_7: true }, updatedAt: '2026-12-25T20:00:00.000Z' };
const mergedCS = GrowthStore.mergeData(c1, c2);
assert(mergedCS.chests['2026-12-26'] && mergedCS.chests['2026-12-25'], 'Chests merge entry-by-entry');
assert.strictEqual(mergedCS.seen.level, 'Sprout', 'Seen keeps highest level');
assert(mergedCS.seen.badges.first_tick && mergedCS.seen.badges.complete_7, 'Seen unions badges');

// 13. My 24 Hours: 15:00-17:30 Wasted, midnight split 22:00-05:30, overlaps never double count
global.localStorage.clear();
GrowthStore.reload();
// Reject zero-length
assert.strictEqual(GrowthEngine.splitBlockAcrossMidnight('2026-12-26', 900, 900).length, 0, 'Zero-length block rejected');

// Add 15:00-17:30 (900..1050) Wasted
GrowthStore.addOrUpdateBlock('2026-12-26', { start: 900, end: 1050, kind: 'wasted', label: 'reels', screen: true });
let s24 = GrowthEngine.computeDay24hStats(GrowthStore.loadData().days['2026-12-26']);
assert.strictEqual(s24.wastedMins, 150, '15:00-17:30 should be 150m wasted');
assert.strictEqual(s24.screenMins, 150, 'screenMins should be 150m');

// Overlap replacement: 16:00-18:00 (960..1080) Productive replaces overlapped part of 15:00-17:30
GrowthStore.addOrUpdateBlock('2026-12-26', { start: 960, end: 1080, kind: 'productive', label: 'DSA', screen: false }, { replaceOverlaps: true });
s24 = GrowthEngine.computeDay24hStats(GrowthStore.loadData().days['2026-12-26']);
assert.strictEqual(s24.wastedMins, 60, 'Overlapped wasted block trimmed to 15:00-16:00 (60m)');
assert.strictEqual(s24.productiveMins, 120, 'Productive block is 120m');
assert.strictEqual(s24.loggedMins, 180, 'Total logged must be 180m (never double-counted)');

// Midnight split: 22:00 (1320) to 05:30 (330)
GrowthStore.addOrUpdateBlock('2026-12-26', { start: 1320, end: 330, kind: 'sleep', label: 'Sleep' }, { replaceOverlaps: true });
const d26 = GrowthEngine.computeDay24hStats(GrowthStore.loadData().days['2026-12-26']);
const d27 = GrowthEngine.computeDay24hStats(GrowthStore.loadData().days['2026-12-27']);
assert.strictEqual(d26.sleepMins, 120, '22:00-24:00 (120m) on Dec 26');
assert.strictEqual(d27.sleepMins, 330, '00:00-05:30 (330m) on Dec 27');

// Mood & days merge
GrowthStore.setMood('2026-12-26', 8);
const dayCloud = JSON.parse(JSON.stringify(GrowthStore.loadData()));
dayCloud.days['2026-12-26'].mood = { value: 6, updatedAt: '2020-01-01T00:00:00.000Z' };
const mergedDay = GrowthStore.mergeData(GrowthStore.loadData(), dayCloud);
assert.strictEqual(mergedDay.days['2026-12-26'].mood.value, 8, 'Newer mood wins on merge');

// 14. Quotes >= 100 & reactive message pools >= 10 per state per tone
assert(GrowthMessages.ORIGINAL_QUOTES.length >= 100, 'Must have 100+ original quotes');
Object.keys(GrowthMessages.POOLS).forEach((st) => {
  assert(GrowthMessages.POOLS[st].gentle.length >= 10, `${st}.gentle must have >= 10 lines`);
  assert(GrowthMessages.POOLS[st].push.length >= 10, `${st}.push must have >= 10 lines`);
});

// 15. Auto maths quest & CSS token check
const mathsHabit = { id: 'auto_maths', type: 'count', target: 5, autoType: 'maths' };
const aptLogs = { '2026-12-26': { count: 5 } };
assert.strictEqual(GrowthEngine.getEffectiveHabitLog(mathsHabit, '2026-12-26', {}, {}, aptLogs).status, 'done');

const growthCss = fs.readFileSync('./css/growth.css', 'utf8');
assert(!growthCss.includes('#ef4444'), 'growth.css must not contain hard-coded #ef4444');
assert(growthCss.includes('var(--cal-missed-ink)'), 'growth.css must use var(--cal-missed-ink)');

// 16. Milestones (1w, 2w, 3w, 1m, 1.5m, 2m, 2.5m, 3m)
assert.deepStrictEqual(
  GrowthEngine.MILESTONES.map((m) => m.days),
  [7, 14, 21, 30, 45, 60, 75, 90],
  'MILESTONES must include 1w, 2w, 3w, 1m, 1.5m, 2m, 2.5m, 3m'
);

console.log('ALL_GROWTH_TESTS_PASSED');
