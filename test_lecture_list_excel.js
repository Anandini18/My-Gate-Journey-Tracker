const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { Store } = require('./js/state.js');
const ExcelHelper = require('./js/excel.js');

async function testSubjectLectureLists() {
  console.log('Testing subject lecture list Excel generation for each subject...\n');
  const raw = JSON.parse(fs.readFileSync('courses_data.json', 'utf8'));
  const store = new Store();
  store.initData(raw);

  for (const course of store.courses) {
    console.log(`Processing course [${course.id}]: ${course.name}`);
    const wb = await ExcelHelper.createCourseLectureListWorkbook(course);
    assert(wb, 'Workbook should be created');

    const sheet = wb.worksheets[0];
    assert(sheet, 'Worksheet should exist');

    const totalLectures = course.videos.length;
    console.log(`  - Worksheet name: "${sheet.name}"`);
    console.log(`  - Total videos in course: ${totalLectures}`);

    // Check title row (Clean subject name as requested)
    const expectedName = course.cleanName || course.name.split('(')[0].trim();
    assert(sheet.getCell('A1').value.includes(expectedName), 'Title banner should include clean course name');
    
    // Check column headers in row 4
    assert.strictEqual(sheet.getCell('A4').value, '#');
    assert.strictEqual(sheet.getCell('B4').value, 'Chapter');
    assert.strictEqual(sheet.getCell('C4').value, 'Lecture Title');
    assert.strictEqual(sheet.getCell('D4').value, 'Lecture Length');
    assert.strictEqual(sheet.getCell('E4').value, 'Duration (HH:MM:SS)');

    // The total row is at 5 + totalLectures
    const totalRowIndex = 5 + totalLectures;
    const totalRow = sheet.getRow(totalRowIndex);
    assert.strictEqual(totalRow.getCell(2).value, 'Total', 'Total row label should be Total');
    assert.strictEqual(totalRow.getCell(3).value, `${totalLectures} lectures`, 'Total row should state lecture count');
    assert(totalRow.getCell(4).value.includes('hrs') || totalRow.getCell(4).value.includes('mins'), 'Total row should contain duration');
    console.log(`  - Total row (${totalRowIndex}):`, totalRow.getCell(2).value, totalRow.getCell(3).value, totalRow.getCell(4).value, totalRow.getCell(5).value);

    // Write out a test file to verify file creation
    const outPath = path.join(__dirname, `test_${course.id}_lectures.xlsx`);
    await wb.xlsx.writeFile(outPath);
    console.log(`  - Written to ${outPath} successfully.`);
    fs.unlinkSync(outPath); // Clean up test file
  }

  console.log('\nAll 4 subject lecture list Excel workbooks verified successfully!');
}

testSubjectLectureLists().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
