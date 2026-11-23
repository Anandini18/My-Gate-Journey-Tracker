/**
 * test_roundtrip.js - Automated Test: export -> import -> state deep-equals
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { Store } = require('./js/state.js');
const ExcelHelper = require('./js/excel.js');

async function runTest() {
  console.log('--- RUNNING ROUND-TRIP TESTS ---');

  const rawCourses = JSON.parse(fs.readFileSync(path.join(__dirname, 'courses_data.json'), 'utf8'));
  const store = new Store();
  store.initData(rawCourses);

  // 1. Set realistic mock progress
  // Discrete Maths: complete 3 lectures in Logic
  store.toggleLecture('241');
  store.toggleLecture('242');
  store.toggleLecture('243');

  // C, DS & Algo: complete 2 lectures
  store.toggleLecture('1988');
  store.toggleLecture('1991');

  // Chapter progress for Logic
  store.setChapterDate('5', 'Logic', '2026-11-19');
  store.setRevision('5', 'Logic', 'r1', true);
  store.setRevision('5', 'Logic', 'r2', true);
  store.setRevision('5', 'Logic', 'pyq1', true);

  // Chapter progress for C Programming
  store.setChapterDate('45', 'C Programming', '2026-11-18');
  store.setRevision('45', 'C Programming', 'r1', true);

  const originalState = store.exportState();
  console.log('Original state to test:');
  console.log('  Completed video IDs count:', Object.keys(originalState.completed_ids).length);
  console.log('  Chapter progress keys count:', Object.keys(originalState.chapter_progress).length);

  // 2. Test JSON round-trip
  console.log('\nTesting JSON Export -> Import...');
  const jsonExportStr = JSON.stringify(originalState);
  const jsonParsed = JSON.parse(jsonExportStr);
  const newStoreJSON = new Store();
  newStoreJSON.initData(rawCourses);
  newStoreJSON.importState(jsonParsed);
  
  assert.deepStrictEqual(newStoreJSON.state.completed_ids, originalState.completed_ids, 'JSON completed_ids mismatch');
  assert.deepStrictEqual(newStoreJSON.state.chapter_progress, originalState.chapter_progress, 'JSON chapter_progress mismatch');
  console.log('PASS: JSON export -> import round-trips losslessly!');

  // 3. Test Excel Export -> Import round-trip
  console.log('\nTesting Excel Export -> Import...');
  const wb = await ExcelHelper.createWorkbook(store.courses, originalState);
  const buffer = await wb.xlsx.writeBuffer();

  const importedState = await ExcelHelper.parseWorkbook(buffer, store.courses);
  console.log('Imported state from Excel:');
  console.log('  Completed video IDs count:', Object.keys(importedState.completed_ids).length);
  console.log('  Chapter progress keys count:', Object.keys(importedState.chapter_progress).length);

  // Verify completed IDs deep equality
  assert.deepStrictEqual(importedState.completed_ids, originalState.completed_ids, 'Excel round-trip completed_ids mismatch');

  // Verify chapter progress deep equality
  assert.deepStrictEqual(importedState.chapter_progress, originalState.chapter_progress, 'Excel round-trip chapter_progress mismatch');
  console.log('PASS: Excel export -> import round-trips losslessly!');

  // 4. Test Excel Fallback parser without metadata sheet
  console.log('\nTesting Excel sheet parsing fallback (simulating Excel edited by user)...');
  // Remove metadata sheet to force worksheet cell parsing
  wb.removeWorksheet('_STATE_METADATA_');
  const bufferNoMeta = await wb.xlsx.writeBuffer();
  const importedFallback = await ExcelHelper.parseWorkbook(bufferNoMeta, store.courses);

  assert.deepStrictEqual(importedFallback.completed_ids, originalState.completed_ids, 'Fallback completed_ids mismatch');
  // Verify key fields in chapter progress
  assert.strictEqual(importedFallback.chapter_progress['5:::Logic'].r1, true);
  assert.strictEqual(importedFallback.chapter_progress['5:::Logic'].r2, true);
  assert.strictEqual(importedFallback.chapter_progress['5:::Logic'].r3, false);
  assert.strictEqual(importedFallback.chapter_progress['5:::Logic'].pyq1, true);
  assert.strictEqual(importedFallback.chapter_progress['5:::Logic'].completed_date, '2026-11-19');
  console.log('PASS: Excel worksheet fallback parser works correctly!');

  console.log('\nALL ROUND-TRIP TESTS PASSED SUCCESSFULLY (100% Lossless).');
}

runTest().catch(err => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
