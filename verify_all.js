/**
 * verify_all.js - Complete Verification Suite for Course Crawler & Redesign Deliverables
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { Store, getLocalDateString } = require('./js/state.js');
const ExcelHelper = require('./js/excel.js');

async function verifyAll() {
  console.log('=== GATE CSE TRACKER REDESIGN AUDIT & VERIFICATION ===\n');

  const rawCourses = JSON.parse(fs.readFileSync(path.join(__dirname, 'courses_data.json'), 'utf8'));
  const store = new Store();
  store.initData(rawCourses);

  // 1. Lecture counts verification (652 total across all 11 GATE CSE subjects)
  console.log('1. Checking Lecture & Course Counts...');
  const expectedCounts = {
    '5': { name: 'Discrete Maths', total: 50, core: 49 },
    '45': { name: 'C, DS & ALGO', total: 134, core: 133 },
    '35': { name: 'Theory of Computation', total: 43, core: 42 },
    '74': { name: 'Aptitude', total: 43, core: 42 },
    '36': { name: 'Digital Logic', total: 46, core: 45 },
    '37': { name: 'Computer Networks', total: 67, core: 66 },
    '38': { name: 'Operating Systems', total: 81, core: 80 },
    '67': { name: 'Databases (DBMS)', total: 50, core: 49 },
    '86': { name: 'Compiler Design', total: 45, core: 44 },
    '118': { name: 'Computer Architecture (CAO)', total: 60, core: 59 },
    '141': { name: 'Engineering Mathematics', total: 33, core: 32 }
  };

  let totalAllVideos = 0;
  let totalCoreVideos = 0;

  store.courses.forEach(c => {
    const exp = expectedCounts[c.id];
    assert(exp, `Unexpected course id: ${c.id}`);
    
    const actualTotal = c.videos.length;
    const actualCore = c.videos.filter(v => !v.isSyllabus).length;
    const syllabusCount = c.videos.filter(v => v.isSyllabus).length;

    console.log(`  - [${c.id}] ${exp.name}: ${actualTotal} total (Expected: ${exp.total}) | Core: ${actualCore} (Expected: ${exp.core}) | Syllabus: ${syllabusCount}`);
    assert.strictEqual(actualTotal, exp.total, `Course ${c.id} total mismatch`);
    assert.strictEqual(actualCore, exp.core, `Course ${c.id} core mismatch`);
    assert.strictEqual(syllabusCount, 1, `Course ${c.id} should have exactly 1 syllabus item`);

    totalAllVideos += actualTotal;
    totalCoreVideos += actualCore;
  });

  console.log(`  Total Videos Across Courses: ${totalAllVideos} (Expected: 652)`);
  assert.strictEqual(totalAllVideos, 652, 'Grand total of videos must equal 652');
  console.log('  Total Core Study Lectures: ' + totalCoreVideos + ' (Excluding 11 optional syllabus videos)');
  assert.strictEqual(totalCoreVideos, 641, 'Grand total of core lectures must equal 641');
  console.log('  PASS: Counts match 100% (652 total across 11 subjects).\n');

  // 2. TOC Sorting Check (Lectures 14-16 order)
  console.log('2. Checking TOC Natural Lecture Ordering...');
  const toc = store.courses.find(c => c.id === '35');
  const regLangCh = toc.chapters.find(ch => ch.name.includes('Finite Automata'));
  const titles = regLangCh.videos.map(v => v.title);
  
  const idx13 = titles.findIndex(t => t.includes('lecture 13'));
  const idx14 = titles.findIndex(t => t.includes('lecture 14'));
  const idx15 = titles.findIndex(t => t.includes('lecture 15'));
  const idx16 = titles.findIndex(t => t.includes('lecture 16'));
  const idx17 = titles.findIndex(t => t.includes('lecture 17'));

  assert(idx13 < idx14, 'lecture 13 must precede lecture 14');
  assert(idx14 < idx15, 'lecture 14 must precede lecture 15');
  assert(idx15 < idx16, 'lecture 15 must precede lecture 16');
  assert(idx16 < idx17, 'lecture 16 must precede lecture 17');
  console.log('  TOC order verified: 13 -> 14 -> 15 -> 16 -> 17.');
  console.log('  PASS: TOC lectures 14-16 correctly sorted.\n');

  // 3. Aptitude Chapter Renaming Check
  console.log('3. Checking Aptitude Chapter Name...');
  const apt = store.courses.find(c => c.id === '74');
  const lrCh = apt.chapters.find(ch => ch.originalName.includes('Logical Reasoning'));
  assert.strictEqual(lrCh.name, 'Logical Reasoning', 'Display name should be cleaned to Logical Reasoning');
  assert(lrCh.originalName.includes('Clocks, Calendar, Cubes'), 'Original name must be preserved for backward compatibility');
  console.log(`  Clean display name: "${lrCh.name}" | Backward compatible key: "${lrCh.originalName}"`);
  console.log('  PASS: Aptitude chapter renamed cleanly.\n');

  // 4. Local Date Format Check (avoid UTC shift)
  console.log('4. Checking Local Date Handling...');
  const localDate = getLocalDateString();
  assert(/^\d{4}-\d{2}-\d{2}$/.test(localDate), 'Date must match YYYY-MM-DD');
  const now = new Date();
  const expLocal = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  assert.strictEqual(localDate, expLocal, 'getLocalDateString must match local time');
  console.log(`  Local date string generated: ${localDate}`);
  console.log('  PASS: Local date handling verified.\n');

  // 5. State Persistence & Round-Trip Lossless Check
  console.log('5. Checking State Persistence & Lossless Round-Trip...');
  store.toggleLecture('241');
  store.setChapterDate('5', 'Logic', '2026-11-19');
  store.setRevision('5', 'Logic', 'r1', true);
  
  const exported = store.exportState();
  const wb = await ExcelHelper.createWorkbook(store.courses, exported);
  const buf = await wb.xlsx.writeBuffer();
  const parsedBack = await ExcelHelper.parseWorkbook(buf, store.courses);

  assert.deepStrictEqual(parsedBack.completed_ids, exported.completed_ids, 'Lossless roundtrip completed_ids mismatch');
  assert.deepStrictEqual(parsedBack.chapter_progress, exported.chapter_progress, 'Lossless roundtrip chapter_progress mismatch');
  console.log('  PASS: State export -> import round-trips losslessly (state deep-equals).\n');

  console.log('=== ALL AUDIT & VERIFICATION CHECKS PASSED (5/5) ===');
}

verifyAll().catch(e => {
  console.error('Verification failed:', e);
  process.exit(1);
});
