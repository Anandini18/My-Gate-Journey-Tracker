const ExcelJS = require('exceljs');
const fs = require('fs');
const path = require('path');

const raw = JSON.parse(fs.readFileSync(path.join(__dirname, 'courses_data.json'), 'utf8'));

async function testExport() {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Antigravity GATE CSE Tracker';
  wb.created = new Date();

  // Pastel Color Palette
  const PASTEL = {
    headerFill: 'FFE9D5FF', // Pastel Lavender
    headerText: 'FF374151',
    mintFill: 'FFD1FAE5',   // Pastel Mint
    mintText: 'FF065F46',
    peachFill: 'FFFFEDD5',  // Pastel Peach
    peachText: 'FF9A3412',
    skyFill: 'FFDBEAFE',    // Pastel Sky
    skyText: 'FF1E40AF',
    lemonFill: 'FFFEF9C3',  // Pastel Lemon
    lemonText: 'FF854D0E',
    border: 'FFE5E7EB',
    rowAlt: 'FFF9FAFB',
    rowWhite: 'FFFFFFFF'
  };

  const ws = wb.addWorksheet('Summary Dashboard', {
    views: [{ showGridLines: true }]
  });

  // Title Row
  ws.mergeCells('A1:G1');
  const titleCell = ws.getCell('A1');
  titleCell.value = '🌸 GATE CSE Amit Khurana — Course Progress Dashboard';
  titleCell.font = { name: 'Calibri', size: 16, bold: true, color: { argb: 'FF1F2937' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: PASTEL.headerFill } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
  ws.getRow(1).height = 40;

  // Save workbook
  const testPath = path.join(__dirname, 'test_pastel.xlsx');
  await wb.xlsx.writeFile(testPath);
  console.log('Saved test pastel excel file:', testPath);
}

testExport().catch(console.error);
