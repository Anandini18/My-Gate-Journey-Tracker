/**
 * excel.js - Calm Pastel Excel Export & Lossless Round-Trip Import
 * Supports both Browser (window.ExcelJS) and Node.js (require('exceljs')).
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const ExcelJS = require('exceljs');
    module.exports = factory(ExcelJS);
  } else {
    root.ExcelHelper = factory(root.ExcelJS);
  }
}(typeof self !== 'undefined' ? self : this, function (ExcelJS) {

  // Design Tokens (ARGB format for ExcelJS) - Calm Paper Notebook System
  const TOKENS = {
    headerFill: 'FFECE6F8', // Lavender Fill
    headerText: 'FF5B4B8A', // Lavender Ink
    surfaceAlt: 'FFF6F2EE',
    border:     'FFEAE4DE',
    textMain:   'FF3B3A45',
    textMuted:  'FF7A7785',
    mintFill:   'FFDFF3EA',
    mintText:   'FF2F7A5C',
    peachFill:  'FFFDE8DA',
    peachText:  'FFA5582E',
    skyFill:    'FFE0EEF9',
    skyText:    'FF2F6A9A',
    lemonFill:  'FFFAF3D0',
    lemonText:  'FF7A6419',
    roseFill:   'FFFBE3E7',
    roseText:   'FF9A3A4D',
    white:      'FFFFFFFF'
  };

  const thinBorder = {
    top:    { style: 'thin', color: { argb: TOKENS.border } },
    left:   { style: 'thin', color: { argb: TOKENS.border } },
    bottom: { style: 'thin', color: { argb: TOKENS.border } },
    right:  { style: 'thin', color: { argb: TOKENS.border } }
  };

  /**
   * Normalizes subject name to only the core subject title.
   * Strips "(DM)", "(TOC)", "(Pack of 3)", "for GATE 2027", "- GATE 2028", etc.
   * Works dynamically for all current and upcoming subjects.
   */
  function getCleanSubjectName(name) {
    if (!name || typeof name !== 'string') return '';
    let clean = name;
    clean = clean.replace(/\s*\([^)]*\)/g, '');
    clean = clean.replace(/\s*([:\-–—|]\s*)?(for\s+)?gate(\s+\d{4})?.*$/i, '');
    clean = clean.replace(/[:\-–—\s]+$/, '').trim();
    return clean || name;
  }

  /**
   * Build the Excel workbook from courses and state
   */
  async function createWorkbook(courses, state) {
    if (!ExcelJS) {
      throw new Error('ExcelJS library is not available.');
    }

    const wb = new ExcelJS.Workbook();
    wb.creator = 'GATE CSE Tracker';
    wb.created = new Date();

    // Compute stats
    let totalLectures = 0;
    let completedLectures = 0;
    let totalSecs = 0;
    let completedSecs = 0;
    let totalChapters = 0;
    let completedChapters = 0;
    let totalRevisions = 0;
    let totalPYQs = 0;

    courses.forEach(c => {
      c.videos.forEach(v => {
        if (v.isSyllabus) return;
        totalLectures++;
        totalSecs += (v.duration_in_secs || 0);
        if (state.completed_ids && state.completed_ids[v.id]) {
          completedLectures++;
          completedSecs += (v.duration_in_secs || 0);
        }
      });

      c.chapters.forEach(ch => {
        if (ch.isSyllabus) return;
        totalChapters++;
        const chKey = `${c.id}:::${ch.originalName || ch.name}`;
        const chData = (state.chapter_progress && state.chapter_progress[chKey]) || {};
        
        const chVids = ch.videos || [];
        const chDoneCount = chVids.filter(v => state.completed_ids && state.completed_ids[v.id]).length;
        if (chVids.length > 0 && chDoneCount === chVids.length) {
          completedChapters++;
        }

        if (chData.r1) totalRevisions++;
        if (chData.r2) totalRevisions++;
        if (chData.r3) totalRevisions++;
        if (chData.r4) totalRevisions++;
        if (chData.pyq1) totalPYQs++;
        if (chData.pyq2) totalPYQs++;
      });
    });

    // ----------------------------------------------------
    // Sheet 1: Progress Dashboard
    // ----------------------------------------------------
    const wsDashboard = wb.addWorksheet('Progress Dashboard', { views: [{ showGridLines: true }] });
    
    // Header Banner
    wsDashboard.mergeCells('A1:G1');
    const h1 = wsDashboard.getCell('A1');
    h1.value = 'GATE CSE Course and Revision Tracker';
    h1.font = { name: 'Segoe UI', size: 14, bold: true, color: { argb: TOKENS.textMain } };
    h1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TOKENS.headerFill } };
    h1.alignment = { vertical: 'middle', horizontal: 'center' };
    wsDashboard.getRow(1).height = 36;

    wsDashboard.mergeCells('A2:G2');
    const h2 = wsDashboard.getCell('A2');
    h2.value = `4 courses, ${totalChapters} chapters, ${totalLectures} lectures, ${(totalSecs / 3600).toFixed(1)} total hours`;
    h2.font = { name: 'Segoe UI', size: 10, color: { argb: TOKENS.textMuted } };
    h2.alignment = { vertical: 'middle', horizontal: 'center' };
    wsDashboard.getRow(2).height = 22;

    // Stat Summary Cards
    const summaryCards = [
      { col1: 'A', col2: 'B', title: 'Lectures Watched', val: `${completedLectures} of ${totalLectures}`, bg: TOKENS.skyFill, text: TOKENS.skyText },
      { col1: 'C', col2: 'C', title: 'Hours Completed', val: `${(completedSecs / 3600).toFixed(1)} of ${(totalSecs / 3600).toFixed(1)} hrs`, bg: TOKENS.peachFill, text: TOKENS.peachText },
      { col1: 'D', col2: 'D', title: 'Chapters Done', val: `${completedChapters} of ${totalChapters}`, bg: TOKENS.lemonFill, text: TOKENS.lemonText },
      { col1: 'E', col2: 'E', title: 'Revisions (R1-R4)', val: `${totalRevisions} completed`, bg: TOKENS.headerFill, text: TOKENS.headerText },
      { col1: 'F', col2: 'G', title: 'PYQ (1 & 2)', val: `${totalPYQs} completed`, bg: TOKENS.mintFill, text: TOKENS.mintText }
    ];

    summaryCards.forEach(c => {
      wsDashboard.mergeCells(`${c.col1}4:${c.col2}4`);
      const tc = wsDashboard.getCell(`${c.col1}4`);
      tc.value = c.title;
      tc.font = { name: 'Segoe UI', size: 9, bold: true, color: { argb: c.text } };
      tc.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: c.bg } };
      tc.alignment = { vertical: 'middle', horizontal: 'center' };

      wsDashboard.mergeCells(`${c.col1}5:${c.col2}5`);
      const vc = wsDashboard.getCell(`${c.col1}5`);
      vc.value = c.val;
      vc.font = { name: 'Segoe UI', size: 12, bold: true, color: { argb: c.text } };
      vc.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: c.bg } };
      vc.alignment = { vertical: 'middle', horizontal: 'center' };
    });
    wsDashboard.getRow(4).height = 20;
    wsDashboard.getRow(5).height = 28;

    // Course Summary Table
    wsDashboard.getCell('A7').value = 'Course Breakdown';
    wsDashboard.getCell('A7').font = { name: 'Segoe UI', size: 11, bold: true, color: { argb: TOKENS.textMain } };

    const courseTableHeaders = ['Course', 'Chapters', 'Lectures Done', 'Hours Done', 'Revisions', 'Progress %'];
    const r8 = wsDashboard.getRow(8);
    courseTableHeaders.forEach((th, idx) => {
      const cell = r8.getCell(idx + 1);
      cell.value = th;
      cell.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: TOKENS.textMuted } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TOKENS.surfaceAlt } };
      cell.border = thinBorder;
      cell.alignment = { vertical: 'middle', horizontal: idx === 0 ? 'left' : 'center' };
    });
    r8.height = 24;

    let crRowIdx = 9;
    courses.forEach(c => {
      let cTotalLec = 0, cDoneLec = 0, cTotalSecs = 0, cDoneSecs = 0, cChapters = 0, cRevs = 0;
      c.chapters.forEach(ch => {
        if (ch.isSyllabus) return;
        cChapters++;
        const chKey = `${c.id}:::${ch.originalName || ch.name}`;
        const chData = (state.chapter_progress && state.chapter_progress[chKey]) || {};
        if (chData.r1) cRevs++;
        if (chData.r2) cRevs++;
        if (chData.r3) cRevs++;
        if (chData.r4) cRevs++;
      });
      c.videos.forEach(v => {
        if (v.isSyllabus) return;
        cTotalLec++;
        cTotalSecs += (v.duration_in_secs || 0);
        if (state.completed_ids && state.completed_ids[v.id]) {
          cDoneLec++;
          cDoneSecs += (v.duration_in_secs || 0);
        }
      });
      const pct = cTotalLec > 0 ? Math.round((cDoneLec / cTotalLec) * 100) : 0;

      const row = wsDashboard.getRow(crRowIdx++);
      row.values = [
        c.cleanName || getCleanSubjectName(c.name),
        cChapters,
        `${cDoneLec} of ${cTotalLec}`,
        `${(cDoneSecs / 3600).toFixed(1)} of ${(cTotalSecs / 3600).toFixed(1)} hrs`,
        cRevs,
        `${pct}%`
      ];
      for (let i = 1; i <= 6; i++) {
        const cell = row.getCell(i);
        cell.font = { name: 'Segoe UI', size: 10, color: { argb: TOKENS.textMain } };
        cell.border = thinBorder;
        cell.alignment = { vertical: 'middle', horizontal: i === 1 ? 'left' : 'center' };
      }
      row.height = 22;
    });

    wsDashboard.columns = [
      { width: 38 },
      { width: 14 },
      { width: 18 },
      { width: 22 },
      { width: 14 },
      { width: 14 },
      { width: 14 }
    ];

    // ----------------------------------------------------
    // Sheet 2: Chapters & Revisions
    // ----------------------------------------------------
    const wsChapters = wb.addWorksheet('Chapters & Revisions', { views: [{ showGridLines: true }] });
    const chHeaders = ['Course ID', 'Course Name', 'Chapter Name', 'Lectures Done', 'Status', 'Completed Date', 'R1', 'R2', 'R3', 'R4', 'PYQ 1', 'PYQ 2'];
    const chHeadRow = wsChapters.getRow(1);
    chHeadRow.values = chHeaders;
    chHeadRow.height = 26;
    for (let i = 1; i <= chHeaders.length; i++) {
      const cell = chHeadRow.getCell(i);
      cell.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: TOKENS.headerText } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TOKENS.headerFill } };
      cell.border = thinBorder;
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
    }

    let chRowIdx = 2;
    courses.forEach(c => {
      c.chapters.forEach(ch => {
        const chKey = `${c.id}:::${ch.originalName || ch.name}`;
        const chData = (state.chapter_progress && state.chapter_progress[chKey]) || {};
        const chVids = ch.videos || [];
        const chDoneCount = chVids.filter(v => state.completed_ids && state.completed_ids[v.id]).length;
        
        let status = 'Not started';
        if (chDoneCount > 0 && chDoneCount < chVids.length) status = 'In progress';
        else if (chVids.length > 0 && chDoneCount === chVids.length) {
          if (chData.r1 && chData.r2 && chData.r3 && chData.r4 && chData.pyq1 && chData.pyq2) status = 'Mastered';
          else if (chData.r1 || chData.r2 || chData.r3 || chData.r4 || chData.pyq1 || chData.pyq2) status = 'Revision';
          else status = 'Lectures done';
        }

        const row = wsChapters.getRow(chRowIdx++);
        row.values = [
          c.id,
          c.cleanName || getCleanSubjectName(c.name),
          ch.originalName || ch.name,
          `${chDoneCount} of ${chVids.length}`,
          status,
          chData.completed_date || '', // NEVER fabricate date
          chData.r1 ? 'Done' : '',
          chData.r2 ? 'Done' : '',
          chData.r3 ? 'Done' : '',
          chData.r4 ? 'Done' : '',
          chData.pyq1 ? 'Done' : '',
          chData.pyq2 ? 'Done' : ''
        ];
        for (let i = 1; i <= chHeaders.length; i++) {
          const cell = row.getCell(i);
          cell.font = { name: 'Segoe UI', size: 10, color: { argb: TOKENS.textMain } };
          cell.border = thinBorder;
          cell.alignment = { vertical: 'middle', horizontal: (i === 2 || i === 3) ? 'left' : 'center' };
          
          // Style completed checkmarks
          if (i >= 7 && i <= 12 && cell.value === 'Done') {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TOKENS.mintFill } };
            cell.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: TOKENS.mintText } };
          }
        }
        row.height = 20;
      });
    });

    wsChapters.columns = [
      { width: 12 },
      { width: 34 },
      { width: 36 },
      { width: 16 },
      { width: 16 },
      { width: 16 },
      { width: 10 },
      { width: 10 },
      { width: 10 },
      { width: 10 },
      { width: 10 },
      { width: 10 }
    ];

    // ----------------------------------------------------
    // Sheets 3 to N: Dedicated Subject Progress Sheets
    // ----------------------------------------------------
    courses.forEach(c => {
      const cleanSubject = (c.cleanName || getCleanSubjectName(c.name)).slice(0, 31);
      const wsCourse = wb.addWorksheet(cleanSubject, { views: [{ showGridLines: true }] });

      // Compute stats for this course
      let cTotalLec = 0, cDoneLec = 0, cTotalSecs = 0, cDoneSecs = 0, cTotalCh = 0, cDoneCh = 0, cRevs = 0;
      c.chapters.forEach(ch => {
        if (!ch.isSyllabus) cTotalCh++;
        const chKey = `${c.id}:::${ch.originalName || ch.name}`;
        const chData = (state.chapter_progress && state.chapter_progress[chKey]) || {};
        const chVids = ch.videos || [];
        const chDoneVids = chVids.filter(v => state.completed_ids && state.completed_ids[v.id]).length;
        if (chVids.length > 0 && chDoneVids === chVids.length && !ch.isSyllabus) cDoneCh++;
        if (chData.r1) cRevs++;
        if (chData.r2) cRevs++;
        if (chData.r3) cRevs++;
        if (chData.r4) cRevs++;
      });
      c.videos.forEach(v => {
        if (!v.isSyllabus) {
          cTotalLec++;
          cTotalSecs += (v.duration_in_secs || 0);
          if (state.completed_ids && state.completed_ids[v.id]) {
            cDoneLec++;
            cDoneSecs += (v.duration_in_secs || 0);
          }
        }
      });
      const cPct = cTotalLec > 0 ? Math.round((cDoneLec / cTotalLec) * 100) : 0;

      // Banner Row 1: Title
      wsCourse.mergeCells('A1:J1');
      const bTitle = wsCourse.getCell('A1');
      bTitle.value = `${cleanSubject} - Progress Tracker`;
      bTitle.font = { name: 'Segoe UI', size: 13, bold: true, color: { argb: TOKENS.textMain } };
      bTitle.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TOKENS.headerFill } };
      bTitle.alignment = { vertical: 'middle', horizontal: 'center' };
      wsCourse.getRow(1).height = 32;

      // Banner Row 2: Subtitle metrics
      wsCourse.mergeCells('A2:J2');
      const bSub = wsCourse.getCell('A2');
      bSub.value = `${cDoneLec} of ${cTotalLec} lectures watched (${cPct}%)  |  ${(cDoneSecs / 3600).toFixed(1)} of ${(cTotalSecs / 3600).toFixed(1)} hrs  |  ${cDoneCh} of ${cTotalCh} chapters complete  |  ${cRevs} revisions`;
      bSub.font = { name: 'Segoe UI', size: 9, color: { argb: TOKENS.textMuted } };
      bSub.alignment = { vertical: 'middle', horizontal: 'center' };
      wsCourse.getRow(2).height = 22;

      // Section A: Chapter Progress & Revisions
      wsCourse.getCell('A4').value = 'Chapter Progress & Revisions';
      wsCourse.getCell('A4').font = { name: 'Segoe UI', size: 11, bold: true, color: { argb: TOKENS.textMain } };

      const chHeaders = ['Chapter Name', 'Lectures Done', 'Status', 'Completion Date', 'R1', 'R2', 'R3', 'R4', 'PYQ 1', 'PYQ 2'];
      const r5 = wsCourse.getRow(5);
      r5.values = chHeaders;
      r5.height = 24;
      for (let i = 1; i <= chHeaders.length; i++) {
        const cell = r5.getCell(i);
        cell.font = { name: 'Segoe UI', size: 9, bold: true, color: { argb: TOKENS.headerText } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TOKENS.headerFill } };
        cell.border = thinBorder;
        cell.alignment = { vertical: 'middle', horizontal: i === 1 ? 'left' : 'center' };
      }

      let curRow = 6;
      c.chapters.forEach(ch => {
        const chKey = `${c.id}:::${ch.originalName || ch.name}`;
        const chData = (state.chapter_progress && state.chapter_progress[chKey]) || {};
        const chVids = ch.videos || [];
        const chDoneCount = chVids.filter(v => state.completed_ids && state.completed_ids[v.id]).length;

        let status = 'Not started';
        if (chDoneCount > 0 && chDoneCount < chVids.length) status = 'In progress';
        else if (chVids.length > 0 && chDoneCount === chVids.length) {
          if (chData.r1 && chData.r2 && chData.r3 && chData.r4 && chData.pyq1 && chData.pyq2) status = 'Mastered';
          else if (chData.r1 || chData.r2 || chData.r3 || chData.r4 || chData.pyq1 || chData.pyq2) status = 'Revision';
          else status = 'Lectures done';
        }

        const row = wsCourse.getRow(curRow++);
        row.values = [
          ch.originalName || ch.name,
          `${chDoneCount} of ${chVids.length}`,
          status,
          chData.completed_date || '',
          chData.r1 ? 'Done' : '',
          chData.r2 ? 'Done' : '',
          chData.r3 ? 'Done' : '',
          chData.r4 ? 'Done' : '',
          chData.pyq1 ? 'Done' : '',
          chData.pyq2 ? 'Done' : ''
        ];
        for (let i = 1; i <= chHeaders.length; i++) {
          const cell = row.getCell(i);
          cell.font = { name: 'Segoe UI', size: 9, color: { argb: TOKENS.textMain } };
          cell.border = thinBorder;
          cell.alignment = { vertical: 'middle', horizontal: i === 1 ? 'left' : 'center' };
          if (i >= 5 && i <= 10 && cell.value === 'Done') {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TOKENS.mintFill } };
            cell.font = { name: 'Segoe UI', size: 9, bold: true, color: { argb: TOKENS.mintText } };
          }
        }
        row.height = 20;
      });

      // Section B: Lecture Breakdown
      curRow++; // empty row spacing
      wsCourse.getCell(`A${curRow}`).value = 'Lecture-by-Lecture Breakdown';
      wsCourse.getCell(`A${curRow}`).font = { name: 'Segoe UI', size: 11, bold: true, color: { argb: TOKENS.textMain } };
      curRow++;

      const lHeaders = ['Video ID', 'Lecture #', 'Chapter', 'Lecture Title', 'Duration', 'Status', 'Completed Date'];
      const rLecHead = wsCourse.getRow(curRow++);
      rLecHead.values = lHeaders;
      rLecHead.height = 24;
      for (let i = 1; i <= lHeaders.length; i++) {
        const cell = rLecHead.getCell(i);
        cell.font = { name: 'Segoe UI', size: 9, bold: true, color: { argb: TOKENS.textMain } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TOKENS.surfaceAlt } };
        cell.border = thinBorder;
        cell.alignment = { vertical: 'middle', horizontal: (i === 3 || i === 4) ? 'left' : 'center' };
      }

      let lecIdx = 1;
      let subjectTotalSecs = 0;
      c.chapters.forEach(ch => {
        ch.videos.forEach(v => {
          const isDone = !!(state.completed_ids && state.completed_ids[v.id]);
          subjectTotalSecs += (v.duration_in_secs || 0);
          const row = wsCourse.getRow(curRow++);
          row.values = [
            v.id,
            lecIdx++,
            ch.name,
            v.title,
            v.duration || '',
            isDone ? 'Completed' : 'Pending',
            isDone ? (state.last_updated ? state.last_updated.slice(0, 10) : '') : ''
          ];

          for (let i = 1; i <= lHeaders.length; i++) {
            const cell = row.getCell(i);
            cell.font = { name: 'Segoe UI', size: 9, color: { argb: TOKENS.textMain } };
            cell.border = thinBorder;
            cell.alignment = { vertical: 'middle', horizontal: (i === 3 || i === 4) ? 'left' : 'center' };

            if (i === 6 && isDone) {
              cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TOKENS.mintFill } };
              cell.font = { name: 'Segoe UI', size: 9, bold: true, color: { argb: TOKENS.mintText } };
            }
          }
          row.height = 20;
        });
      });

      // Total Row for lectures
      const rLecTotal = wsCourse.getRow(curRow++);
      rLecTotal.values = [
        '',
        'Total',
        '',
        `${c.videos.length} lectures`,
        formatDuration(subjectTotalSecs),
        `${cDoneLec} completed`,
        ''
      ];
      for (let i = 1; i <= lHeaders.length; i++) {
        const cell = rLecTotal.getCell(i);
        cell.font = { name: 'Segoe UI', size: 9, bold: true, color: { argb: TOKENS.textMain } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TOKENS.surfaceAlt } };
        cell.border = thinBorder;
        cell.alignment = { vertical: 'middle', horizontal: (i === 3 || i === 4) ? 'left' : 'center' };
      }
      rLecTotal.height = 22;

      wsCourse.columns = [
        { width: 10 },
        { width: 10 },
        { width: 26 },
        { width: 48 },
        { width: 18 },
        { width: 14 },
        { width: 16 },
        { width: 8 },
        { width: 8 },
        { width: 8 }
      ];
    });

    // ----------------------------------------------------
    // Hidden Metadata Sheet for 100% Lossless Round-Trip
    // ----------------------------------------------------
    const wsMeta = wb.addWorksheet('_STATE_METADATA_', { state: 'veryHidden' });
    wsMeta.getCell('A1').value = 'STATE_JSON';
    wsMeta.getCell('A2').value = JSON.stringify(state);

    return wb;
  }

  /**
   * Losslessly parse an imported Excel workbook buffer or ArrayBuffer
   */
  async function parseWorkbook(buffer, courses = []) {
    if (!ExcelJS) {
      throw new Error('ExcelJS library is not available.');
    }

    const wb = new ExcelJS.Workbook();
    if (buffer instanceof ArrayBuffer) {
      await wb.xlsx.load(buffer);
    } else {
      await wb.xlsx.load(buffer);
    }

    // 1. Try reading the lossless embedded metadata first
    const wsMeta = wb.getWorksheet('_STATE_METADATA_');
    if (wsMeta) {
      const rawJson = wsMeta.getCell('A2').value;
      if (rawJson && typeof rawJson === 'string') {
        try {
          const parsed = JSON.parse(rawJson);
          if (parsed && (parsed.completed_ids || parsed.chapter_progress)) {
            return parsed;
          }
        } catch (e) {
          console.warn('Metadata parsing failed, falling back to sheet parsing:', e);
        }
      }
    }

    // 2. Fallback: Parse worksheet cells directly (user-edited Excel sheet)
    const completed_ids = {};
    const chapter_progress = {};

    // Parse Chapters & Revisions sheet
    const wsChapters = wb.getWorksheet('Chapters & Revisions');
    if (wsChapters) {
      wsChapters.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return; // Header
        const courseId = String(row.getCell(1).value || '').trim();
        const chapterName = String(row.getCell(3).value || '').trim();
        if (!courseId || !chapterName) return;

        const chKey = `${courseId}:::${chapterName}`;
        const completedDate = String(row.getCell(6).value || '').trim();
        const r1 = String(row.getCell(7).value || '').toLowerCase() === 'done';
        const r2 = String(row.getCell(8).value || '').toLowerCase() === 'done';
        const r3 = String(row.getCell(9).value || '').toLowerCase() === 'done';
        const r4 = String(row.getCell(10).value || '').toLowerCase() === 'done';
        const pyq1 = String(row.getCell(11).value || '').toLowerCase() === 'done';
        const pyq2 = String(row.getCell(12).value || '').toLowerCase() === 'done';

        chapter_progress[chKey] = {
          completed_date: completedDate || null,
          r1, r2, r3, r4, pyq1, pyq2
        };
      });
    }

    // Parse Course Sheets for lecture completions
    wb.eachSheet(sheet => {
      if (sheet.name === 'Progress Dashboard' || sheet.name === 'Chapters & Revisions' || sheet.name === '_STATE_METADATA_') {
        return;
      }
      sheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return;
        const videoId = String(row.getCell(1).value || '').trim();
        const status = (String(row.getCell(5).value || '') + ' ' + String(row.getCell(6).value || '')).trim().toLowerCase();
        if (videoId && /^\d+$/.test(videoId) && (status.includes('completed') || status.includes('done') || status.includes('yes'))) {
          completed_ids[videoId] = true;
        }
      });
    });

    return {
      completed_ids,
      completed_keys: {},
      chapter_progress,
      last_updated: new Date().toISOString()
    };
  }

  function formatDuration(totalSecs) {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    if (hrs > 0) {
      return `${hrs} hrs ${mins} mins ${secs} secs`;
    }
    return `${mins} mins ${secs} secs`;
  }

  function formatDigital(totalSecs) {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  const COURSE_ACCENTS = {
    '5': { fill: TOKENS.headerFill, text: TOKENS.headerText },
    '45': { fill: TOKENS.skyFill, text: TOKENS.skyText },
    '35': { fill: TOKENS.lemonFill, text: TOKENS.lemonText },
    '74': { fill: TOKENS.peachFill, text: TOKENS.peachText }
  };

  /**
   * Build an individual subject lecture list workbook
   * with all lectures, chapters, titles, lengths, and totals at the end.
   */
  async function createCourseLectureListWorkbook(course) {
    if (!ExcelJS) {
      throw new Error('ExcelJS library is not available.');
    }

    const wb = new ExcelJS.Workbook();
    wb.creator = 'GATE CSE Tracker';
    wb.created = new Date();

    const accent = COURSE_ACCENTS[course.id] || { fill: TOKENS.headerFill, text: TOKENS.headerText };
    const cleanSheetName = (course.cleanName || getCleanSubjectName(course.name)).slice(0, 31);
    const ws = wb.addWorksheet(cleanSheetName, { views: [{ showGridLines: true }] });

    // Collect all lectures across chapters in order
    const allLectures = [];
    let totalSecs = 0;
    (course.chapters || []).forEach(ch => {
      (ch.videos || []).forEach(v => {
        const durSecs = v.duration_in_secs || 0;
        allLectures.push({
          chapter: ch.name,
          title: v.title,
          duration: v.duration || '',
          durationSecs: durSecs
        });
        totalSecs += durSecs;
      });
    });

    const totalLectures = allLectures.length;

    // Row 1: Course Title Banner
    ws.mergeCells('A1:E1');
    const titleCell = ws.getCell('A1');
    titleCell.value = `${course.cleanName || getCleanSubjectName(course.name)} - Complete Lecture List`;
    titleCell.font = { name: 'Segoe UI', size: 14, bold: true, color: { argb: TOKENS.textMain } };
    titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: accent.fill } };
    titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
    ws.getRow(1).height = 36;

    // Row 2: Subtitle info with summary
    ws.mergeCells('A2:E2');
    const subCell = ws.getCell('A2');
    subCell.value = `Total Lectures: ${totalLectures}  |  Total Duration: ${formatDuration(totalSecs)} (${(totalSecs / 3600).toFixed(1)} hrs)`;
    subCell.font = { name: 'Segoe UI', size: 10, color: { argb: TOKENS.textMuted } };
    subCell.alignment = { vertical: 'middle', horizontal: 'center' };
    ws.getRow(2).height = 22;

    // Row 4: Column Headers
    const headers = ['#', 'Chapter', 'Lecture Title', 'Lecture Length', 'Duration (HH:MM:SS)'];
    const r4 = ws.getRow(4);
    r4.values = headers;
    r4.height = 24;
    for (let i = 1; i <= headers.length; i++) {
      const cell = r4.getCell(i);
      cell.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: TOKENS.textMain } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TOKENS.surfaceAlt } };
      cell.border = thinBorder;
      cell.alignment = { vertical: 'middle', horizontal: (i === 1 || i === 4 || i === 5) ? 'center' : 'left' };
    }

    // Rows 5..: Lecture items
    let rowIdx = 5;
    allLectures.forEach((lec, idx) => {
      const row = ws.getRow(rowIdx++);
      row.values = [
        idx + 1,
        lec.chapter,
        lec.title,
        lec.duration,
        formatDigital(lec.durationSecs)
      ];
      for (let i = 1; i <= headers.length; i++) {
        const cell = row.getCell(i);
        cell.font = { name: 'Segoe UI', size: 10, color: { argb: TOKENS.textMain } };
        cell.border = thinBorder;
        cell.alignment = { vertical: 'middle', horizontal: (i === 1 || i === 4 || i === 5) ? 'center' : 'left' };
      }
      row.height = 20;
    });

    // Total Row at the end
    const totalRow = ws.getRow(rowIdx++);
    totalRow.values = [
      '',
      'Total',
      `${totalLectures} lectures`,
      formatDuration(totalSecs),
      formatDigital(totalSecs)
    ];
    for (let i = 1; i <= headers.length; i++) {
      const cell = totalRow.getCell(i);
      cell.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: TOKENS.textMain } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TOKENS.surfaceAlt } };
      cell.border = {
        top: { style: 'thin', color: { argb: TOKENS.border } },
        bottom: { style: 'double', color: { argb: TOKENS.border } },
        left: { style: 'thin', color: { argb: TOKENS.border } },
        right: { style: 'thin', color: { argb: TOKENS.border } }
      };
      cell.alignment = { vertical: 'middle', horizontal: (i === 1 || i === 4 || i === 5) ? 'center' : 'left' };
    }
    totalRow.height = 24;

    // Column widths
    ws.columns = [
      { width: 8 },
      { width: 32 },
      { width: 55 },
      { width: 26 },
      { width: 22 }
    ];

    return wb;
  }

  return {
    createWorkbook,
    createCourseLectureListWorkbook,
    parseWorkbook,
    formatDuration,
    formatDigital,
    TOKENS
  };
}));
