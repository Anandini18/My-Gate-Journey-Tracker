// test_calendar_and_grids.js
const assert = require('assert');
const fs = require('fs');

const coursesData = JSON.parse(fs.readFileSync('./courses_data.json', 'utf8'));

// Mock localStorage
const mockStorage = {};
global.localStorage = {
  getItem: (k) => mockStorage[k] || null,
  setItem: (k, v) => { mockStorage[k] = v; },
  removeItem: (k) => { delete mockStorage[k]; }
};

const { Store, getLocalDateString } = require('./js/state.js');
const store = new Store();
store.initData(coursesData);

console.log('--- TESTING CALENDAR, EXAM COUNTDOWN, AND REVISION GRIDS ---');

// 1. Test Exam Countdown
const days = store.getDaysRemainingToExam();
console.log('Days remaining to 2 Feb 2028 from today (2026-11-23):', days);
assert.ok(days >= 430 && days <= 440, `Expected days until exam to be around 435-436, got ${days}`);
console.log(`PASS: Days remaining to exam verified (${days} days).`);

// 2. Test Chapters Remaining
const chaptersRem = store.getChaptersRemaining();
console.log('Chapters remaining initially:', chaptersRem);
assert.strictEqual(chaptersRem, 65, 'Total core chapters remaining should be 65 across all 11 subjects');
console.log('PASS: Total core chapters count verified (65 chapters).');

// 3. Test Revision Grid Stats
const revStats = store.getRevisionGridStats();
console.log('Revision Grid Stats:', revStats);
assert.strictEqual(revStats.totalChapters, 65);
assert.strictEqual(revStats.r1.count, 0);
assert.strictEqual(revStats.r1.percent, 0);
assert.strictEqual(revStats.pyq1.count, 0);
assert.strictEqual(revStats.pyq2.count, 0);
console.log('PASS: 6 Revision and PYQ grids initial stats verified.');

// 4. Test Calendar Date Status & 6 AM cutoff
// 2 Feb 2028 must always be 'exam'
assert.strictEqual(store.getDateStatus('2028-02-02'), 'exam', '2028-02-02 should be marked as exam');
console.log('PASS: 2 Feb 2028 correctly identified as exam day.');

// Today is 2026-11-23
const todayStr = getLocalDateString();
assert.strictEqual(store.getDateStatus(todayStr), 'today', 'Current day should be marked as today');
console.log('PASS: Current date correctly identified as today.');

// Past date before prep start date (e.g. 2026-10-15) should be past/neutral
assert.strictEqual(store.getDateStatus('2026-10-15'), 'past', 'Date before prep start should be past');

// Past date after prep start date with no activity (e.g. 2026-11-10) should be 'missed' (red)
assert.strictEqual(store.getDateStatus('2026-11-10'), 'missed', 'Past date with no activity after 6 AM cutoff should be missed');
console.log('PASS: Past date with zero activity evaluated to missed (red).');

// Now simulate activity on 2026-11-10
store.state.activity_log['2026-11-10'] = { count: 3, items: ['test'] };
assert.strictEqual(store.getDateStatus('2026-11-10'), 'active', 'Date with activity should evaluate to active (green)');
console.log('PASS: Date with activity evaluated to active (green).');

// 5. Test activity tracking on marking lecture
const dm = store.courses.find(c => c.id === '5');
store.toggleLecture(dm.chapters[0].videos[0].id); // marks a lecture
assert.ok(store.state.activity_log[todayStr], 'Activity should be logged for today');
assert.strictEqual(store.getDateStatus(todayStr), 'active', 'Today becomes active (green) when activity logged');
console.log('PASS: Today becomes active on checking lecture.');

// 6. Test calendar year switching
store.setCalendarYear(2027);
assert.strictEqual(store.calendarYear, 2027, 'Calendar year should update to 2027');
store.setCalendarYear(2028);
assert.strictEqual(store.calendarYear, 2028, 'Calendar year should update to 2028');
console.log('PASS: Calendar year slider updates state correctly.');

// 7. Test revision grid update when chapters are marked
store.setRevision('5', 'Logic', 'r1', true);
store.setRevision('5', 'Logic', 'pyq1', true);
const updatedRevStats = store.getRevisionGridStats();
assert.strictEqual(updatedRevStats.r1.count, 1);
assert.strictEqual(Math.round(updatedRevStats.r1.percent), 2); // 1/65 is 1.5% -> 2%
assert.strictEqual(updatedRevStats.pyq1.count, 1);
console.log('PASS: Revision grid stats increment dynamically on check.');

console.log('\n=== ALL CALENDAR & GRID LOGIC TESTS PASSED (100%) ===');
