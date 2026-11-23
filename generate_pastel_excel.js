/**
 * generate_pastel_excel.js - Node CLI generator sharing js/excel.js
 */

const fs = require('fs');
const path = require('path');
const { Store } = require('./js/state.js');
const ExcelHelper = require('./js/excel.js');

async function main() {
  const dataFile = path.join(__dirname, 'courses_data.json');
  const progressFile = path.join(__dirname, 'progress.json');
  const outFile = path.join(__dirname, 'Amit_Khurana_GATE_Lectures.xlsx');

  const rawCourses = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  let savedProgress = { completed_ids: {}, completed_keys: {}, chapter_progress: {} };
  if (fs.existsSync(progressFile)) {
    try {
      savedProgress = JSON.parse(fs.readFileSync(progressFile, 'utf8'));
    } catch (e) {
      console.warn('Could not parse progress.json:', e);
    }
  }

  const store = new Store();
  store.initData(rawCourses);
  store.migrateAndSetState(savedProgress, false);

  console.log('Generating workbook with shared ExcelHelper...');
  const wb = await ExcelHelper.createWorkbook(store.courses, store.state);
  await wb.xlsx.writeFile(outFile);
  console.log(`Saved workbook to ${outFile}`);
}

if (require.main === module) {
  main().catch(console.error);
}
