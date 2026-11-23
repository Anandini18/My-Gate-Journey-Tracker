const assert = require('assert');
const fs = require('fs');
const { Store, getLocalDateString } = require('./js/state.js');
const AppRender = require('./js/render.js');

async function testAutoDateFunctionality() {
  console.log('Testing Automatic Date Setting & Custom Themed Date Features...\n');

  const raw = JSON.parse(fs.readFileSync('courses_data.json', 'utf8'));
  const store = new Store();
  store.initData(raw);

  const today = getLocalDateString();
  console.log(`Current Local Date (IST): ${today}`);

  // Test 1: Auto date on last lecture completion of chapter
  console.log('\n1. Testing auto chapter completion date on finishing all lectures...');
  const dm = store.courses.find(c => c.id === '5');
  const logicCh = dm.chapters.find(ch => ch.name === 'Logic');
  assert(logicCh, 'Logic chapter must exist');
  console.log(`  Logic chapter has ${logicCh.videos.length} videos.`);

  // Mark all except the last video
  for (let i = 0; i < logicCh.videos.length - 1; i++) {
    store.toggleLecture(logicCh.videos[i].id);
  }
  let chData = store.getChapterData('5', 'Logic');
  assert(!chData.completed_date, 'completed_date must NOT be set before all lectures are done');

  // Now mark the very last video
  const lastVideo = logicCh.videos[logicCh.videos.length - 1];
  store.toggleLecture(lastVideo.id);

  chData = store.getChapterData('5', 'Logic');
  console.log(`  After marking last video (${lastVideo.id}), completed_date is: "${chData.completed_date}"`);
  assert.strictEqual(chData.completed_date, today, `completed_date must automatically be set to today's date (${today})`);
  console.log('  PASS: Last lecture automatically set chapter completed_date!');

  // Untick last video: completed_date should be cleared
  store.toggleLecture(lastVideo.id);
  chData = store.getChapterData('5', 'Logic');
  assert.strictEqual(chData.completed_date, null, 'completed_date must be cleared when chapter is no longer 100% complete');
  console.log('  PASS: Unticking a lecture clears completed_date.');

  // Finish it again
  store.toggleLecture(lastVideo.id);
  chData = store.getChapterData('5', 'Logic');
  assert.strictEqual(chData.completed_date, today, 're-completing chapter re-sets completed_date');

  // Test 2: Auto date on marking revisions & PYQs
  console.log('\n2. Testing auto date setting for revisions (R1-R4) and PYQ (1-2)...');
  const revKeys = ['r1', 'r2', 'r3', 'r4', 'pyq1', 'pyq2'];
  for (const k of revKeys) {
    store.setRevision('5', 'Logic', k, true);
    chData = store.getChapterData('5', 'Logic');
    assert.strictEqual(chData[k], true, `${k} must be true`);
    assert.strictEqual(chData[`${k}_date`], today, `${k}_date must automatically be set to ${today}`);
    console.log(`  - Marked ${k}: status = ${chData[k]}, date = "${chData[`${k}_date`]}"`);
  }
  console.log('  PASS: All R1-R4 and PYQ1-2 automatically set date on mark!');

  // Test 3: Setting custom date via setRevisionDate
  console.log('\n3. Testing setting custom date via setRevisionDate...');
  store.setRevisionDate('5', 'Logic', 'r1', '2026-11-20');
  chData = store.getChapterData('5', 'Logic');
  assert.strictEqual(chData.r1_date, '2026-11-20', 'r1_date should be updated to custom date');
  console.log(`  - Custom date set for R1: "${chData.r1_date}"`);

  // Clear date
  store.setRevisionDate('5', 'Logic', 'r1', null);
  chData = store.getChapterData('5', 'Logic');
  assert.strictEqual(chData.r1, false, 'Clearing date should unmark revision');
  assert.strictEqual(chData.r1_date, undefined, 'r1_date should be deleted');
  console.log('  PASS: Custom date setting and clearing verified.');

  // Test 4: Format date helper
  console.log('\n4. Testing formatShortDate helper...');
  assert.strictEqual(AppRender.formatShortDate('2026-11-23'), '23 Nov');
  assert.strictEqual(AppRender.formatShortDate('2026-01-05'), '5 Jan');
  assert.strictEqual(AppRender.formatShortDate(''), '');
  console.log('  PASS: formatShortDate correctly formats dates.');

  console.log('\nALL DATE AUTOMATION & THEMED PICKER TESTS PASSED (100%)');
}

testAutoDateFunctionality().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
