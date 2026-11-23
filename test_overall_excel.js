const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { Store, getCleanSubjectName } = require('./js/state.js');
const ExcelHelper = require('./js/excel.js');

async function testOverallExcel() {
  console.log('--- TESTING OVERALL EXCEL EXPORT & SUBJECT SHEETS ---');

  const rawCourses = JSON.parse(fs.readFileSync(path.join(__dirname, 'courses_data.json'), 'utf8'));
  const store = new Store();
  store.initData(rawCourses);

  // Set some sample progress
  store.toggleLecture('241'); // Discrete Maths: Logic lecture 1
  store.toggleLecture('242'); // Discrete Maths: Logic lecture 2
  store.toggleLecture('1988'); // C, DS & ALGO: C Programming lecture 1
  store.setChapterDate('5', 'Logic', '2026-11-23');
  store.setRevision('5', 'Logic', 'r1', true);
  store.setRevision('5', 'Logic', 'r2', true);

  console.log('Generating overall Excel workbook...');
  const wb = await ExcelHelper.createWorkbook(store.courses, store.exportState());
  assert(wb, 'Workbook should be created');

  const sheetNames = wb.worksheets.map(w => w.name);
  console.log('Generated sheets in workbook:', sheetNames);

  // 1. Check Sheet 1: Dashboard
  assert(sheetNames.includes('Progress Dashboard'), 'Progress Dashboard sheet must exist');
  const wsDash = wb.getWorksheet('Progress Dashboard');
  assert(wsDash, 'Progress Dashboard worksheet must exist');

  // Check course breakdown table on dashboard uses clean subject names
  const expectedCleanNames = ['Discrete Maths', 'C, DS & ALGO', 'Theory of Computation', 'Aptitude'];
  expectedCleanNames.forEach((cleanName, idx) => {
    const row = wsDash.getRow(9 + idx);
    assert.strictEqual(row.getCell(1).value, cleanName, `Dashboard row ${9 + idx} should be clean name "${cleanName}"`);
  });
  console.log('PASS: Dashboard uses clean subject names for all courses.');

  // 2. Check Sheet 2: Chapters & Revisions
  assert(sheetNames.includes('Chapters & Revisions'), 'Chapters & Revisions sheet must exist');
  const wsCh = wb.getWorksheet('Chapters & Revisions');
  const chRow2 = wsCh.getRow(2);
  assert.strictEqual(chRow2.getCell(2).value, 'Discrete Maths', 'Chapters sheet should use clean subject name');
  console.log('PASS: Chapters & Revisions sheet uses clean subject name.');

  // 3. Check Dedicated Subject Progress Sheets
  expectedCleanNames.forEach(cleanName => {
    assert(sheetNames.includes(cleanName), `Dedicated sheet for "${cleanName}" must exist in overall Excel`);
    const ws = wb.getWorksheet(cleanName);
    assert(ws, `Sheet for "${cleanName}" must exist`);

    // Banner
    assert.strictEqual(ws.getCell('A1').value, `${cleanName} - Progress Tracker`, `Banner title should match cleanName Progress Tracker`);
    
    // Check Chapter section
    assert.strictEqual(ws.getCell('A4').value, 'Chapter Progress & Revisions');
    assert.strictEqual(ws.getCell('A5').value, 'Chapter Name');

    // Check Lecture breakdown section
    let foundLecSection = false;
    let foundTotalRow = false;
    ws.eachRow(r => {
      if (r.getCell(1).value === 'Lecture-by-Lecture Breakdown') foundLecSection = true;
      if (r.getCell(2).value === 'Total') foundTotalRow = true;
    });
    assert(foundLecSection, `Sheet "${cleanName}" must contain Lecture-by-Lecture Breakdown`);
    assert(foundTotalRow, `Sheet "${cleanName}" must contain Total row for lectures`);
    console.log(`PASS: Dedicated sheet for "${cleanName}" contains chapters, revisions, and full lecture breakdown.`);
  });

  // 4. Test Lossless Round-Trip Import
  console.log('Testing Round-Trip Lossless Import...');
  const buffer = await wb.xlsx.writeBuffer();
  const parsedState = await ExcelHelper.parseWorkbook(buffer, store.courses);
  assert(parsedState.completed_ids['241'], 'Lecture 241 should be completed');
  assert(parsedState.completed_ids['242'], 'Lecture 242 should be completed');
  assert(parsedState.completed_ids['1988'], 'Lecture 1988 should be completed');
  assert(parsedState.chapter_progress['5:::Logic'].r1, 'Logic R1 should be completed');
  assert(parsedState.chapter_progress['5:::Logic'].r2, 'Logic R2 should be completed');
  assert.strictEqual(parsedState.chapter_progress['5:::Logic'].completed_date, '2026-11-23');
  console.log('PASS: Overall Excel round-trip import is 100% lossless.');

  // 5. Test Fallback Sheet Parsing (Simulating manual Excel edits without hidden metadata)
  console.log('Testing Fallback Sheet Parsing without _STATE_METADATA_...');
  const wbWithoutMeta = new (require('exceljs')).Workbook();
  await wbWithoutMeta.xlsx.load(buffer);
  const metaSheet = wbWithoutMeta.getWorksheet('_STATE_METADATA_');
  if (metaSheet) wbWithoutMeta.removeWorksheet(metaSheet.id);
  const bufNoMeta = await wbWithoutMeta.xlsx.writeBuffer();

  const parsedFallback = await ExcelHelper.parseWorkbook(bufNoMeta, store.courses);
  assert(parsedFallback.completed_ids['241'], 'Fallback: Lecture 241 should be completed');
  assert(parsedFallback.completed_ids['242'], 'Fallback: Lecture 242 should be completed');
  assert(parsedFallback.completed_ids['1988'], 'Fallback: Lecture 1988 should be completed');
  assert(parsedFallback.chapter_progress['5:::Logic'].r1, 'Fallback: Logic R1 should be completed');
  assert(parsedFallback.chapter_progress['5:::Logic'].r2, 'Fallback: Logic R2 should be completed');
  assert.strictEqual(parsedFallback.chapter_progress['5:::Logic'].completed_date, '2026-11-23');
  console.log('PASS: Fallback sheet parsing successfully restored all progress from individual sheets.');

  // 6. Test Upcoming Course Dynamic Subject Name Normalization
  console.log('Testing upcoming subject clean name normalization...');
  const upcomingSubjects = [
    { in: 'Operating Systems (OS) for GATE 2028', exp: 'Operating Systems' },
    { in: 'Computer Networks (CN) for GATE 2029', exp: 'Computer Networks' },
    { in: 'Database Management Systems (DBMS) for GATE 2027', exp: 'Database Management Systems' },
    { in: 'Compiler Design - GATE 2028', exp: 'Compiler Design' }
  ];
  upcomingSubjects.forEach(t => {
    const actual = getCleanSubjectName(t.in);
    assert.strictEqual(actual, t.exp, `Normalized name mismatch for "${t.in}"`);
  });
  console.log('PASS: Dynamic subject name cleaner works for all current and upcoming subjects.');

  console.log('\nALL OVERALL EXCEL & CLEAN SUBJECT NAME TESTS PASSED (100%)');
}

testOverallExcel().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
