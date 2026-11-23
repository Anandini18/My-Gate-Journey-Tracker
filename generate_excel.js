const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

const dataFile = path.join(__dirname, 'courses_data.json');
const raw = JSON.parse(fs.readFileSync(dataFile, 'utf8'));

const wb = XLSX.utils.book_new();

// 1. Summary Sheet
const summaryRows = [
  ['Amit Khurana GATE CSE - Purchased Courses Curriculum Summary', '', '', '', ''],
  ['Generated At:', raw.crawled_at, '', '', ''],
  [],
  ['Course ID', 'Course Name', 'Total Lectures', 'Total Duration', 'Duration in Secs', 'Duration (Hours)']
];

let grandTotalVideos = 0;
let grandTotalSecs = 0;

raw.courses.forEach(c => {
  grandTotalVideos += c.total_videos;
  grandTotalSecs += c.total_duration_secs;
  const hours = (c.total_duration_secs / 3600).toFixed(2);
  summaryRows.push([
    c.id,
    c.name,
    c.total_videos,
    c.total_duration_formatted,
    c.total_duration_secs,
    parseFloat(hours)
  ]);
});

summaryRows.push([]);
summaryRows.push([
  'TOTAL',
  'All 4 Courses Combined',
  grandTotalVideos,
  `${Math.floor(grandTotalSecs / 3600)}h ${Math.floor((grandTotalSecs % 3600) / 60)}m ${grandTotalSecs % 60}s`,
  grandTotalSecs,
  parseFloat((grandTotalSecs / 3600).toFixed(2))
]);

const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
wsSummary['!cols'] = [{ wch: 12 }, { wch: 45 }, { wch: 15 }, { wch: 25 }, { wch: 18 }, { wch: 18 }];
XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');

// 2. Master Sheet (All Lectures)
const masterHeaders = [
  'Index',
  'Course ID',
  'Course Name',
  'Folder / Module',
  'Lecture Title',
  'Duration',
  'Duration (Seconds)',
  'Duration (Minutes)',
  'Status (Done/Pending)'
];

const masterRows = [masterHeaders];
let globalIdx = 1;

raw.courses.forEach(c => {
  c.videos.forEach((v, vIdx) => {
    const mins = (v.duration_in_secs / 60).toFixed(1);
    masterRows.push([
      globalIdx++,
      c.id,
      c.name,
      v.folder_path_str || 'Root',
      v.title,
      v.duration,
      v.duration_in_secs,
      parseFloat(mins),
      'Pending'
    ]);
  });
});

const wsMaster = XLSX.utils.aoa_to_sheet(masterRows);
wsMaster['!cols'] = [
  { wch: 8 },
  { wch: 10 },
  { wch: 40 },
  { wch: 35 },
  { wch: 60 },
  { wch: 22 },
  { wch: 18 },
  { wch: 18 },
  { wch: 22 }
];
XLSX.utils.book_append_sheet(wb, wsMaster, 'All Lectures');

// 3. Per-Course Sheets
const shortNames = {
  '5': 'Discrete Maths',
  '45': 'C, DS & Algo',
  '35': 'TOC',
  '74': 'Aptitude'
};

raw.courses.forEach(c => {
  const sheetHeaders = [
    '#',
    'Module / Folder',
    'Lecture Title',
    'Duration',
    'Duration (Seconds)',
    'Duration (Minutes)',
    'Completed'
  ];
  const sheetRows = [sheetHeaders];
  
  c.videos.forEach((v, idx) => {
    sheetRows.push([
      idx + 1,
      v.folder_path_str || 'Root',
      v.title,
      v.duration,
      v.duration_in_secs,
      parseFloat((v.duration_in_secs / 60).toFixed(1)),
      '[ ]'
    ]);
  });

  const ws = XLSX.utils.aoa_to_sheet(sheetRows);
  ws['!cols'] = [
    { wch: 6 },
    { wch: 35 },
    { wch: 65 },
    { wch: 22 },
    { wch: 18 },
    { wch: 18 },
    { wch: 12 }
  ];
  const tabName = shortNames[c.id] || `Course ${c.id}`;
  XLSX.utils.book_append_sheet(wb, ws, tabName);
});

// Save Excel file
const excelPath = path.join(__dirname, 'Amit_Khurana_GATE_Lectures.xlsx');
XLSX.writeFile(wb, excelPath);
console.log(`Excel file generated successfully: ${excelPath}`);

// Also export CSV for convenient text-level access
const csvRows = masterRows.map(row => 
  row.map(val => {
    const str = String(val ?? '');
    return str.includes(',') || str.includes('"') || str.includes('\n') 
      ? `"${str.replace(/"/g, '""')}"` 
      : str;
  }).join(',')
);
const csvPath = path.join(__dirname, 'Amit_Khurana_GATE_Lectures.csv');
fs.writeFileSync(csvPath, '\ufeff' + csvRows.join('\r\n'), 'utf8');
console.log(`CSV file generated successfully: ${csvPath}`);
