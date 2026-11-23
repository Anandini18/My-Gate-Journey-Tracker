/**
 * render.js - Clean, Compact & Restyled View Rendering
 * Strictly adheres to design tokens, 8pt spacing grid, and 12/14/16/20/28 font scale.
 * ZERO EMOJIS. Tabular numbers. Sentence case everywhere.
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AppRender = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {

  // Clean Lucide-style 1.5px - 1.75px stroke SVGs (ZERO EMOJIS)
  const ICONS = {
    home: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>',
    check: '<svg class="icon-svg" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>',
    checkSm: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>',
    chevronLeft: '<svg class="icon-svg" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"></polyline></svg>',
    chevronRight: '<svg class="icon-svg" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"></polyline></svg>',
    chevronDown: '<svg class="icon-svg" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"></polyline></svg>',
    calendar: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>',
    download: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>',
    upload: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>',
    sun: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>',
    moon: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>',
    fileText: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>',
    close: '<svg class="icon-svg" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>'
  };

  // Pure outlined Lucide-style 1.75px stroke subject icons (ZERO fill, themed by subject)
  const SUBJECT_ICONS = {
    // Discrete Maths: 4-node connected planar graph
    '5': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="2.5"></circle><circle cx="18" cy="6" r="2.5"></circle><circle cx="18" cy="18" r="2.5"></circle><circle cx="6" cy="18" r="2.5"></circle><line x1="8.5" y1="6" x2="15.5" y2="6"></line><line x1="18" y1="8.5" x2="18" y2="15.5"></line><line x1="15.5" y1="18" x2="8.5" y2="18"></line><line x1="6" y1="15.5" x2="6" y2="8.5"></line><line x1="7.8" y1="7.8" x2="16.2" y2="16.2"></line></svg>',

    // C, DS & Algo: Binary search tree
    '45': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="2.5"></circle><circle cx="6" cy="14" r="2.5"></circle><circle cx="18" cy="14" r="2.5"></circle><line x1="10.2" y1="7.1" x2="7.8" y2="11.9"></line><line x1="13.8" y1="7.1" x2="16.2" y2="11.9"></line><line x1="4.5" y1="16.5" x2="3" y2="19.5"></line><line x1="7.5" y1="16.5" x2="9" y2="19.5"></line><line x1="16.5" y1="16.5" x2="15" y2="19.5"></line><line x1="19.5" y1="16.5" x2="21" y2="19.5"></line></svg>',

    // Theory of Computation: Finite Automaton state diagram
    '35': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12h4"></path><polyline points="4.5 10 6.5 12 4.5 14"></polyline><circle cx="9" cy="12" r="3"></circle><circle cx="18" cy="12" r="3.5"></circle><circle cx="18" cy="12" r="2"></circle><path d="M9.8 9.2 C12 6.5, 15 6.5, 17.2 8.8"></path><polyline points="15.5 7.5 17.2 8.8 15.5 9.5"></polyline><path d="M17.2 15.2 C15 17.5, 12 17.5, 9.8 15.2"></path><polyline points="11.5 16.5 9.8 15.2 11.5 14.5"></polyline></svg>',

    // Aptitude: Drafting compass & measuring arc
    '74': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="4" r="1.75"></circle><path d="M10.7 5.5L4 20"></path><path d="M13.3 5.5L20 20"></path><path d="M7 14.5 A7 7 0 0 1 17 14.5"></path><line x1="12" y1="12.5" x2="12" y2="14.5"></line></svg>',

    // Digital Logic: Logic Gate / Integrated Circuit with pins
    '36': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="16" rx="2"></rect><line x1="9" y1="9" x2="9" y2="15"></line><line x1="15" y1="9" x2="15" y2="15"></line><line x1="9" y1="12" x2="15" y2="12"></line><line x1="1" y1="8" x2="5" y2="8"></line><line x1="1" y1="12" x2="5" y2="12"></line><line x1="1" y1="16" x2="5" y2="16"></line><line x1="19" y1="8" x2="23" y2="8"></line><line x1="19" y1="12" x2="23" y2="12"></line><line x1="19" y1="16" x2="23" y2="16"></line></svg>',

    // Computer Networks: Distributed Nodes & Gateway topology
    '37': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="6" rx="1.5"></rect><rect x="2" y="16" width="6" height="6" rx="1.5"></rect><rect x="16" y="16" width="6" height="6" rx="1.5"></rect><line x1="12" y1="8" x2="12" y2="12"></line><line x1="5" y1="16" x2="5" y2="12"></line><line x1="19" y1="16" x2="19" y2="12"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>',

    // Operating Systems: Terminal shell & prompt
    '38': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"></rect><polyline points="7 8 11 12 7 16"></polyline><line x1="13" y1="16" x2="17" y2="16"></line></svg>',

    // Databases (DBMS): Multi-tier relational database cylinder
    '67': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>',

    // Compiler Design: AST / Syntax tree & parsing code branch
    '86': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline><line x1="14" y1="4" x2="10" y2="20"></line></svg>',

    // Computer Architecture (CAO): Central Processing Unit & Bus
    '118': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"></rect><rect x="9" y="9" width="6" height="6" rx="1"></rect><line x1="9" y1="1" x2="9" y2="4"></line><line x1="15" y1="1" x2="15" y2="4"></line><line x1="9" y1="20" x2="9" y2="23"></line><line x1="15" y1="20" x2="15" y2="23"></line><line x1="20" y1="9" x2="23" y2="9"></line><line x1="20" y1="15" x2="23" y2="15"></line><line x1="1" y1="9" x2="4" y2="9"></line><line x1="1" y1="15" x2="4" y2="15"></line></svg>',

    // Engineering Mathematics: Summation Sigma & function calculus
    '141': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 4H5v2l7 6-7 6v2h14"></path><line x1="15" y1="10" x2="19" y2="10"></line></svg>',

    // Fallback
    'default': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path><line x1="8" y1="6" x2="16" y2="6"></line><line x1="8" y1="10" x2="14" y2="10"></line></svg>'
  };

  // Subject abbreviations for compact trajectory legend and tags
  const SUBJECT_ABBR = {
    '5': 'DM',
    '45': 'C-DSA',
    '35': 'TOC',
    '74': 'Apt',
    '36': 'DL',
    '37': 'CN',
    '38': 'OS',
    '67': 'DBMS',
    '86': 'CD',
    '118': 'CAO',
    '141': 'EM'
  };

  const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const MONTH_SHORT = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];

  function formatShortDate(dateStr) {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length < 3) return dateStr;
    const monthIdx = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    return `${day} ${MONTH_SHORT[monthIdx] || ''}`.trim();
  }

  function getTodayDateStr() {
    if (typeof root !== 'undefined' && root.AppState && typeof root.AppState.getLocalDateString === 'function') {
      return root.AppState.getLocalDateString();
    }
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Render Sidebar (240px, --surface)
   */
  function renderSidebar(store, container) {
    const overall = store.overallStats();

    let coursesHtml = store.courses.map(c => {
      const cStats = store.courseStats(c.id);
      const isActive = c.id === store.activeCourseId;
      const cleanName = c.cleanName || c.displayName || c.name.split('(')[0].trim();
      const subjectIcon = SUBJECT_ICONS[c.id] || SUBJECT_ICONS['default'];

      return `
        <button class="nav-item ${isActive ? 'active' : ''}" data-subject="${c.id}" data-action="select-course" data-course-id="${c.id}" aria-label="${cleanName}">
          <span class="nav-item-left">
            <span class="course-subject-icon">${subjectIcon}</span>
            <span class="course-title-text">${cleanName}</span>
          </span>
          <span class="course-pct">${cStats.percent}%</span>
        </button>
      `;
    }).join('');

    const themeIcon = store.theme === 'dark' ? ICONS.sun : ICONS.moon;
    const themeLabel = store.theme === 'dark' ? 'Light mode' : 'Dark mode';

    container.innerHTML = `
      <div class="sidebar-brand">
        <span class="brand-title">GATE CSE Tracker</span>
        <span class="brand-subtitle">Amit Khurana Courses</span>
      </div>

      <div class="sidebar-overall">
        <div class="overall-label-row">
          <span class="overall-label">Overall progress</span>
          <span class="overall-percent">${overall.percent}%</span>
        </div>
        <div class="progress-track" role="progressbar" aria-valuenow="${overall.percent}" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-fill" style="width: ${overall.percent}%;"></div>
        </div>
        <div class="overall-stats-sub">
          ${overall.completedLectures} of ${overall.totalLectures} lectures · ${overall.completedChapters} of ${overall.totalChapters} chapters
        </div>
      </div>

      <nav class="sidebar-nav" aria-label="Course navigation">
        <button class="nav-item ${store.activeCourseId === 'home' ? 'active' : ''}" data-action="select-course" data-course-id="home" aria-label="Home">
          <span class="nav-item-left">
            ${ICONS.home}
            <span class="course-title-text">Home</span>
          </span>
        </button>

        <span class="nav-section-title">Courses</span>
        ${coursesHtml}
      </nav>

      <div class="sidebar-footer">
        <div class="sidebar-status" id="sidebar-saved-status">
          <span class="status-dot-saved"></span>
          <span>Saved</span>
        </div>
        <button class="btn btn-sm" data-action="open-backup-modal">
          ${ICONS.download}
          <span>Backup JSON</span>
        </button>
        <button class="btn btn-sm" data-action="open-import-modal">
          ${ICONS.upload}
          <span>Import progress</span>
        </button>
        <button class="btn btn-sm" data-action="toggle-theme">
          ${themeIcon}
          <span>${themeLabel}</span>
        </button>
      </div>
    `;
  }

  /**
   * Render Page Header
   * Home: Section 5.1
   * Subject: Section 6.1
   */
  function renderHeader(store, container) {
    if (store.activeCourseId === 'home') {
      container.innerHTML = `
        <div class="page-title-row home-hero-header">
          <div class="home-hero-text">
            <div class="home-eyebrow-tag">
              <span class="eyebrow-dot"></span>
              <span>GATE CSE · Target 02 Feb 2028</span>
            </div>
            <h1 class="home-hero-title">Preparation overview</h1>
            <p class="home-hero-sub text-muted text-sm">
              Syllabus trajectory, revision cadence, and daily consistency across all ${store.courses.length} subjects
            </p>
          </div>
          <div class="header-actions">
            <button class="btn btn-secondary-hero" data-action="download-full-syllabus-txt" title="Download complete syllabus in compact text format">
              ${ICONS.download}
              <span>Download syllabus (.txt)</span>
            </button>
            <button class="btn btn-primary btn-primary-hero" data-action="export-overall-excel" title="Download overall progress of all subjects in different Excel sheets">
              ${ICONS.fileText}
              <span>Export Excel (.xlsx)</span>
            </button>
          </div>
        </div>
      `;
      return;
    }

    const cStats = store.courseStats(store.activeCourseId);
    if (!cStats) return;

    const cleanCourseName = cStats.course.cleanName || cStats.course.displayName || cStats.course.name;
    const subjectIcon = SUBJECT_ICONS[cStats.course.id] || SUBJECT_ICONS['default'];

    container.innerHTML = `
      <div class="subject-page-header" data-subject="${cStats.course.id}">
        <div class="subject-header-identity">
          <div class="subject-icon-tile-48" title="${cleanCourseName}">
            ${subjectIcon}
          </div>
          <div class="subject-page-title-box">
            <h1>${cleanCourseName}</h1>
            <div>
              <span class="subject-meta-pill-large">
                ${cStats.totalChapters} chapters · ${cStats.totalLectures} lectures · ${cStats.totalHours} total hours · ${cStats.percent}% done
              </span>
            </div>
          </div>
        </div>
        <div class="header-actions">
          <button class="btn btn-sub-tint" data-action="download-course-lectures" data-course-id="${cStats.course.id}" title="Download lecture list for ${cleanCourseName}">
            ${ICONS.fileText}
            <span>Download lecture list</span>
          </button>
          <button class="btn btn-sub-primary" data-action="export-overall-excel" title="Download overall progress of all subjects in different Excel sheets">
            ${ICONS.download}
            <span>Export overall Excel</span>
          </button>
        </div>
      </div>
    `;
  }

  /**
   * Render Home View: Section 5
   * 5.2 Single stats strip (1 card, 4 cells)
   * 5.3 Consistency calendar (Collapsible, month-first view)
   * 5.4 Overall syllabus trajectory (8px multi-segment bar)
   * 5.5 Revision and PYQ progress (6 small tiles in 1 row)
   * 5.6 Your subjects (2x2 grid)
   */
  function renderHomeView(store, container) {
    const overall = store.overallStats();
    const daysLeft = store.getDaysRemainingToExam();
    const chaptersLeft = store.getChaptersRemaining();
    const consistency = store.getOverallConsistencyStats();
    const curYear = store.calendarYear || 2026;
    const curMonth = (typeof store.calendarMonth === 'number') ? store.calendarMonth : (new Date()).getMonth();

    // -----------------------------------------------------------------
    // 5.3 Consistency Calendar Data Preparation
    // -----------------------------------------------------------------
    const dayHeaders = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const monthStats = store.getMonthStats(curYear, curMonth);

    // Active Month Table Cells
    const totalDaysInMonth = new Date(curYear, curMonth + 1, 0).getDate();
    const firstDayIdx = (new Date(curYear, curMonth, 1).getDay() + 6) % 7; // Monday = 0
    const todayStr = getTodayDateStr();

    let monthTableCells = '';
    for (let pad = 0; pad < firstDayIdx; pad++) {
      monthTableCells += '<td></td>';
    }

    let col = firstDayIdx;
    for (let d = 1; d <= totalDaysInMonth; d++) {
      if (col === 7) {
        monthTableCells += '</tr><tr>';
        col = 0;
      }
      const dateStr = `${curYear}-${String(curMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const status = store.getDateStatus(dateStr);
      const isToday = (dateStr === todayStr);

      let cellClass = 'cal-day-cell';
      let title = dateStr;
      if (status === 'exam') {
        cellClass += ' cal-day-exam';
        title = `${dateStr}: Target GATE 2028 Exam Day`;
      } else if (status === 'active') {
        cellClass += ' cal-day-active';
        title = `${dateStr}: Active study day (completed)`;
      } else if (status === 'missed') {
        cellClass += ' cal-day-missed';
        title = `${dateStr}: Missed day (no activity before 6 AM cutoff)`;
      } else if (status === 'today' || status === 'pending') {
        title = `${dateStr}: Today (active until 6 AM tomorrow)`;
      } else {
        cellClass += ' cal-day-future';
      }

      if (isToday) {
        cellClass += ' cal-day-today';
      }

      monthTableCells += `<td><div class="${cellClass}" data-action="open-date-color-picker" data-date="${dateStr}" title="${title} · Click to change color">${d}</div></td>`;
      col++;
    }

    while (col > 0 && col < 7) {
      monthTableCells += '<td></td>';
      col++;
    }

    // 12 Mini Months Grid (Expandable)
    let miniMonthsHtml = '';
    for (let m = 0; m < 12; m++) {
      const daysInM = new Date(curYear, m + 1, 0).getDate();
      const firstD = (new Date(curYear, m, 1).getDay() + 6) % 7;

      let miniCells = '';
      for (let pad = 0; pad < firstD; pad++) {
        miniCells += '<td></td>';
      }
      let cCol = firstD;
      for (let d = 1; d <= daysInM; d++) {
        if (cCol === 7) {
          miniCells += '</tr><tr>';
          cCol = 0;
        }
        const dStr = `${curYear}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const st = store.getDateStatus(dStr);
        const isTodayMini = (dStr === todayStr);

        let cls = 'cal-day-cell';
        if (st === 'exam') cls += ' cal-day-exam';
        else if (st === 'active') cls += ' cal-day-active';
        else if (st === 'missed') cls += ' cal-day-missed';
        else if (st === 'today' || st === 'pending') {}
        else cls += ' cal-day-future';

        if (isTodayMini) cls += ' cal-day-today';

        miniCells += `<td><div class="${cls}" data-action="open-date-color-picker" data-date="${dStr}" title="${dStr} · Click to change color">${d}</div></td>`;
        cCol++;
      }
      while (cCol > 0 && cCol < 7) {
        miniCells += '<td></td>';
        cCol++;
      }

      miniMonthsHtml += `
        <div class="mini-month-card">
          <div class="mini-month-title">${MONTH_NAMES[m]} ${curYear}</div>
          <table class="mini-cal-table">
            <thead>
              <tr>${dayHeaders.map(dh => `<th>${dh}</th>`).join('')}</tr>
            </thead>
            <tbody>
              <tr>${miniCells}</tr>
            </tbody>
          </table>
        </div>
      `;
    }

    // -----------------------------------------------------------------
    // 5.4 Overall Syllabus Trajectory Segments & Legend
    // -----------------------------------------------------------------
    let trajectorySegmentsHtml = '';
    let trajectoryLegendHtml = '';

    store.courses.forEach(c => {
      const cStats = store.courseStats(c.id);
      const cleanName = c.cleanName || c.displayName || c.name.split('(')[0].trim();
      const abbr = c.abbr || SUBJECT_ABBR[c.id] || cleanName;
      const weightPct = overall.totalLectures > 0 ? ((cStats.completedLectures / overall.totalLectures) * 100).toFixed(1) : 0;

      if (weightPct > 0) {
        trajectorySegmentsHtml += `
          <div class="bar-segment" data-subject="${c.id}" style="width: ${weightPct}%; background-color: var(--sub-pri);" title="${abbr} (${cleanName}): ${cStats.completedLectures} of ${cStats.totalLectures} lectures (${cStats.percent}%)"></div>
        `;
      }

      trajectoryLegendHtml += `
        <div class="trajectory-legend-item" data-subject="${c.id}" data-action="select-course" data-course-id="${c.id}" title="${cleanName} · ${cStats.completedLectures} of ${cStats.totalLectures} lectures (${cStats.percent}%) · Click to view">
          <div class="traj-item-left">
            <span class="traj-chip-dot" style="background-color: var(--sub-pri);"></span>
            <span class="traj-chip-abbr">${abbr}</span>
          </div>
          <div class="traj-item-right">
            <strong class="traj-chip-pct" style="color: var(--sub-pri);">${cStats.percent}%</strong>
            <span class="traj-chip-count">(${cStats.completedLectures}/${cStats.totalLectures})</span>
          </div>
        </div>
      `;
    });

    // -----------------------------------------------------------------
    // 5.5 Revision and PYQ Progress (Carousel: 1 Visible at a time with Side Buttons)
    // -----------------------------------------------------------------
    const revStats = store.getRevisionGridStats();
    const revConfigs = [
      { key: 'r1', label: 'Rev 1', title: 'Revision Pass 1' },
      { key: 'r2', label: 'Rev 2', title: 'Revision Pass 2' },
      { key: 'r3', label: 'Rev 3', title: 'Revision Pass 3' },
      { key: 'r4', label: 'Rev 4', title: 'Revision Pass 4' },
      { key: 'pyq1', label: 'PYQ 1', title: 'Previous Year Questions 1' },
      { key: 'pyq2', label: 'PYQ 2', title: 'Previous Year Questions 2' }
    ];

    const activeRevIdx = (typeof store.activeRevIdx === 'number') 
      ? Math.max(0, Math.min(revConfigs.length - 1, store.activeRevIdx)) 
      : 0;

    const activeCfg = revConfigs[activeRevIdx];
    const activeSt = revStats[activeCfg.key] || { count: 0, percent: 0 };
    const circ88 = 226.19; // 2 * PI * 36
    const offset88 = (circ88 * (1 - activeSt.percent / 100)).toFixed(2);

    const revTabsHtml = revConfigs.map((cfg, idx) => `
      <button class="rev-tab-chip ${idx === activeRevIdx ? 'active' : ''}" data-action="select-rev-tile" data-rev-idx="${idx}">
        ${cfg.label}
      </button>
    `).join('');

    const revCarouselHtml = `
      <div class="rev-carousel-card">
        <div class="rev-carousel-top">
          <div>
            <span class="section-heading">Revisions & PYQs</span>
            <span class="text-sm text-muted" style="margin-left: 8px;">Across all ${revStats.totalChapters} syllabus chapters</span>
          </div>
          <div class="rev-tabs-bar" role="tablist" aria-label="Select revision pass">
            ${revTabsHtml}
          </div>
        </div>

        <div class="rev-carousel-body">
          <button class="rev-side-nav-btn" data-action="prev-rev-tile" aria-label="Previous revision pass">
            ${ICONS.chevronLeft}
          </button>

          <div class="rev-active-content">
            <div class="circular-wrap-88">
              <svg class="circular-svg-88" viewBox="0 0 88 88">
                <circle class="circle-track" cx="44" cy="44" r="36"></circle>
                <circle class="circle-meter" cx="44" cy="44" r="36" style="stroke-dasharray: ${circ88}; stroke-dashoffset: ${offset88};"></circle>
              </svg>
              <div class="circular-val-88">${activeSt.percent}%</div>
            </div>

            <div class="rev-active-info">
              <div class="rev-active-title-row">
                <span class="rev-active-name">${activeCfg.title}</span>
                <span class="rev-tile-badge">${activeSt.count} of ${revStats.totalChapters} chapters</span>
              </div>
              <div class="rev-active-sub">
                <strong>${activeSt.count}</strong> chapters completed · <strong>${revStats.totalChapters - activeSt.count}</strong> chapters remaining
              </div>
              <div class="rev-active-stepper-label">
                Pass ${activeRevIdx + 1} of 6 · Click side buttons to cycle
              </div>
            </div>
          </div>

          <button class="rev-side-nav-btn" data-action="next-rev-tile" aria-label="Next revision pass">
            ${ICONS.chevronRight}
          </button>
        </div>
      </div>
    `;

    // -----------------------------------------------------------------
    // 5.6 Your Subjects (2x2 Grid)
    // -----------------------------------------------------------------
    const subjectCardsHtml = store.courses.map(c => {
      const cStats = store.courseStats(c.id);
      const cleanName = c.cleanName || c.displayName || c.name.split('(')[0].trim();
      const subjectIcon = SUBJECT_ICONS[c.id] || SUBJECT_ICONS['default'];

      return `
        <div class="subject-home-card" data-subject="${c.id}">
          <div class="subject-card-top-row">
            <div class="subject-card-left">
              <div class="subject-icon-tile-40" title="${cleanName}">
                ${subjectIcon}
              </div>
              <span class="subject-card-name">${cleanName}</span>
            </div>
            <span class="subject-pct-pill">
              ${cStats.percent}%
            </span>
          </div>

          <div class="subject-bar-8" role="progressbar" aria-valuenow="${cStats.percent}" aria-valuemin="0" aria-valuemax="100">
            <div class="subject-bar-fill-8" style="width: ${cStats.percent}%;"></div>
          </div>

          <div class="subject-card-stats-3col">
            <div class="stat-item-compact">
              <span class="stat-lbl-compact">Chapters</span>
              <span class="stat-val-compact">${cStats.completedChapters} of ${cStats.totalChapters}</span>
            </div>
            <div class="stat-item-compact">
              <span class="stat-lbl-compact">Lectures</span>
              <span class="stat-val-compact">${cStats.completedLectures} of ${cStats.totalLectures}</span>
            </div>
            <div class="stat-item-compact">
              <span class="stat-lbl-compact">Hours</span>
              <span class="stat-val-compact">${cStats.completedHours} of ${cStats.totalHours} hrs</span>
            </div>
          </div>

          <div class="subject-card-date-row">
            <span class="text-muted" style="font-size: 12px;">${cStats.percent === 100 ? 'Completed on:' : 'Latest activity:'}</span>
            <span class="date-pill-themed">
              ${cStats.latestDate ? `${cStats.latestDate}` : 'Not started yet'}
            </span>
          </div>

          <div class="subject-card-actions-row">
            <button class="btn btn-sm btn-sub-tint" data-action="select-course" data-course-id="${c.id}">
              <span>Open subject</span>
              ${ICONS.chevronRight}
            </button>
            <button class="btn btn-sm btn-sub-outline" data-action="download-course-lectures" data-course-id="${c.id}" title="Download lecture list spreadsheet for ${cleanName}">
              ${ICONS.fileText}
              <span>Lecture list (.xlsx)</span>
            </button>
          </div>
        </div>
      `;
    }).join('');

    // Assembly of Home Dashboard
    container.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: var(--space-24);">

        <!-- 5.2 Single Stats Strip (1 Card, 4 Cells) -->
        <div class="stats-strip">
          <div class="stats-cell cell-countdown">
            <span class="stats-cell-num">${daysLeft} days left</span>
            <span class="stats-cell-lbl">Target: 02 Feb 2028</span>
          </div>
          <div class="stats-cell">
            <span class="stats-cell-num">${chaptersLeft} left of ${overall.totalChapters}</span>
            <span class="stats-cell-lbl">${overall.completedChapters} done (${overall.totalChapters > 0 ? Math.round((overall.completedChapters / overall.totalChapters) * 100) : 0}%)</span>
          </div>
          <div class="stats-cell">
            <span class="stats-cell-num">${overall.totalLectures - overall.completedLectures} left of ${overall.totalLectures}</span>
            <span class="stats-cell-lbl">${overall.completedLectures} done (${overall.percent}%) · ${overall.completedHours}h of ${overall.totalHours}h</span>
          </div>
          <div class="stats-cell">
            <span class="stats-cell-num">${consistency.totalActive} active days</span>
            <span class="stats-cell-lbl">Longest streak ${consistency.longestStreak} days · Current ${consistency.currentStreak}</span>
          </div>
        </div>

        <!-- Parallel Widgets: 5.3 Calendar + 5.5 Revisions & PYQs -->
        <div class="home-parallel-grid">

          <!-- 5.3 Consistency Calendar Card -->
          <div class="calendar-card">
            <div class="calendar-header">
              <div class="year-switcher">
                <button class="year-arrow-btn" data-action="prev-calendar-year" title="Previous year" ${curYear <= 2026 ? 'disabled style="opacity:0.35;cursor:default;"' : ''}>
                  ${ICONS.chevronLeft}
                </button>
                <button class="year-tab-btn ${curYear === 2026 ? 'active' : ''}" data-action="select-calendar-year" data-year="2026">2026</button>
                <button class="year-tab-btn ${curYear === 2027 ? 'active' : ''}" data-action="select-calendar-year" data-year="2027">2027</button>
                <button class="year-tab-btn ${curYear === 2028 ? 'active' : ''}" data-action="select-calendar-year" data-year="2028">2028</button>
                <button class="year-arrow-btn" data-action="next-calendar-year" title="Next year" ${curYear >= 2028 ? 'disabled style="opacity:0.35;cursor:default;"' : ''}>
                  ${ICONS.chevronRight}
                </button>
              </div>
            </div>

            <div class="month-calendar-view">
              <div class="month-view-header">
                <span class="month-view-title">${MONTH_NAMES[curMonth]} ${curYear}</span>
                <div class="month-nav-btns">
                  <button class="month-nav-btn" data-action="prev-calendar-month" aria-label="Previous month">${ICONS.chevronLeft}</button>
                  <button class="month-nav-btn" data-action="next-calendar-month" aria-label="Next month">${ICONS.chevronRight}</button>
                </div>
              </div>

              <table class="month-table">
                <thead>
                  <tr>${dayHeaders.map(dh => `<th>${dh}</th>`).join('')}</tr>
                </thead>
                <tbody>
                  <tr>${monthTableCells}</tr>
                </tbody>
              </table>
            </div>

            <div class="full-year-toggle-wrap">
              <button class="btn-toggle-year" data-action="toggle-full-year-calendar">
                <span>${store.calendarFullYearOpen ? 'Hide full year' : 'Show full year'}</span>
                <span class="icon-toggle">${store.calendarFullYearOpen ? ICONS.chevronDown : ICONS.chevronRight}</span>
              </button>
            </div>

            <div class="full-year-months-grid ${store.calendarFullYearOpen ? 'expanded' : ''}">
              ${miniMonthsHtml}
            </div>
          </div>

          <!-- 5.5 Revision & PYQ Progress Card -->
          ${revCarouselHtml}

        </div>

        <!-- 5.4 Overall Syllabus Trajectory Card -->
        <div class="trajectory-card">
          <div class="trajectory-header">
            <div class="trajectory-title-wrap">
              <span class="trajectory-title">Overall syllabus trajectory</span>
              <span class="trajectory-sub">${overall.completedLectures} of ${overall.totalLectures} lectures watched</span>
            </div>
            <span class="percent-pill">${overall.percent}% done</span>
          </div>

          <div class="segmented-bar" role="progressbar" aria-valuenow="${overall.percent}" aria-valuemin="0" aria-valuemax="100">
            ${trajectorySegmentsHtml || `<div class="bar-segment" style="width: 0%;"></div>`}
          </div>

          <div class="trajectory-legend">
            ${trajectoryLegendHtml}
          </div>

          <div class="trajectory-footer-line">
            ${overall.completedLectures} lectures completed (${overall.completedHours} hrs) · ${overall.totalLectures - overall.completedLectures} lectures remaining (${(overall.totalHours - overall.completedHours).toFixed(1)} hrs left)
          </div>
        </div>

        <!-- 5.6 Your Subjects (2x2 Grid) -->
        <div style="display: flex; flex-direction: column; gap: var(--space-12);">
          <div class="section-header-row">
            <span class="section-heading">Your subjects</span>
            <span class="text-sm text-muted">${store.courses.length} GATE CSE subjects</span>
          </div>
          <div class="subjects-2x2-grid">
            ${subjectCardsHtml}
          </div>
        </div>

      </div>
    `;
  }

  /**
   * Render Subject Page: Section 6
   * 6.2 Subject progress strip (1 card, 3 cells)
   * 6.3 Chapters table (~64px rows, 16px padding, chips R1..R4, P1..P2 with date captions, accordion with watched date pills)
   */
  function renderChaptersView(store, container) {
    const course = store.courses.find(c => c.id === store.activeCourseId);
    if (!course) return;

    const cStats = store.courseStats(course.id);
    const hoursPct = cStats.totalHours > 0 ? Math.round((cStats.completedHours / cStats.totalHours) * 100) : 0;
    const hoursRemaining = Math.max(0, (cStats.totalHours - cStats.completedHours)).toFixed(1);
    const lecturesRemaining = Math.max(0, cStats.totalLectures - cStats.completedLectures);

    // 80px Circular progress meter calculation for lectures
    const r80 = 33;
    const circ80 = +(2 * Math.PI * r80).toFixed(2);
    const lectureOffset = +(circ80 * (1 - (cStats.percent / 100))).toFixed(2);

    let rowsHtml = '';

    course.chapters.forEach(ch => {
      const st = store.chapterStats(course.id, ch.originalName || ch.name);
      const isExpanded = store.expandedChapters.has(`${course.id}:::${ch.originalName || ch.name}`);
      const chData = st.chData;

      // Soft enforcement for revisions (R2 after R1, R3 after R2, R4 after R3, P2 after P1)
      const r1Checked = !!chData.r1;
      const r2Checked = !!chData.r2;
      const r3Checked = !!chData.r3;
      const r4Checked = !!chData.r4;
      const pyq1Checked = !!chData.pyq1;
      const pyq2Checked = !!chData.pyq2;

      // Lecture progress bar percent
      const pct = st.totalVideos > 0 ? Math.round((st.completedVideos / st.totalVideos) * 100) : 0;
      const rowClass = ch.isSyllabus ? 'chapter-row syllabus-row' : (st.status === 'mastered' ? 'chapter-row mastered' : 'chapter-row');
      const syllabusBadge = ch.isSyllabus ? '<span class="badge-optional" style="margin-left: 6px;">Optional</span>' : '';

      rowsHtml += `
        <tr class="${rowClass}" data-chapter-key="${course.id}:::${ch.originalName || ch.name}">
          <!-- 1. Chapter -->
          <td>
            <div class="chapter-name-cell">
              <button class="accordion-chevron-btn ${isExpanded ? 'expanded' : ''}" data-action="toggle-accordion" data-chapter-key="${course.id}:::${ch.originalName || ch.name}" aria-label="Toggle ${ch.name} lectures">
                ${ICONS.chevronRight}
              </button>
              <div>
                <span style="font-weight: 500;">${ch.name}</span>
                ${syllabusBadge}
              </div>
            </div>
          </td>

          <!-- 2. Lectures Progress -->
          <td>
            <div class="chapter-lectures-cell">
              <div class="lectures-cell-top">
                <span class="lecture-progress-text">${st.completedVideos} of ${st.totalVideos}</span>
                <span style="font-weight: 600; color: var(--sub-pri);">${pct}%</span>
              </div>
              <div class="lectures-cell-bar">
                <div class="lectures-cell-fill" style="width: ${pct}%;"></div>
              </div>
              <span class="lectures-cell-hours">${st.completedHours} of ${st.totalHours} hrs</span>
            </div>
          </td>

          <!-- 3. Completed on Date -->
          <td>
            <button class="btn-date-pill ${chData.completed_date ? '' : 'unset'}" data-action="pick-chapter-date" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" title="Click to set or change completion date">
              ${chData.completed_date ? `${ICONS.calendar}<span>${formatShortDate(chData.completed_date)}</span>` : '<span>—</span>'}
            </button>
          </td>

          <!-- 4. Revisions R1 - R4 with date captions -->
          <td>
            <div class="chips-group" role="group" aria-label="Revisions R1 to R4">
              <div class="chip-unit">
                <button class="chip-sq-btn ${r1Checked ? 'checked' : ''}" data-action="toggle-revision" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" data-rev-key="r1" title="${chData.r1_date ? 'R1 completed: ' + chData.r1_date : 'Mark Revision 1'}" aria-label="Revision 1">
                  ${r1Checked ? ICONS.checkSm : 'R1'}
                </button>
                <button class="chip-date-caption ${chData.r1_date ? 'has-date' : 'empty'}" data-action="pick-revision-date" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" data-rev-key="r1" title="${chData.r1_date ? 'R1 date: ' + chData.r1_date : 'Set R1 date'}">
                  ${formatShortDate(chData.r1_date) || '—'}
                </button>
              </div>

              <div class="chip-unit">
                <button class="chip-sq-btn ${r2Checked ? 'checked' : ''}" ${!r1Checked && !r2Checked ? 'disabled' : ''} data-action="toggle-revision" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" data-rev-key="r2" title="${chData.r2_date ? 'R2 completed: ' + chData.r2_date : 'Mark Revision 2'}" aria-label="Revision 2">
                  ${r2Checked ? ICONS.checkSm : 'R2'}
                </button>
                <button class="chip-date-caption ${chData.r2_date ? 'has-date' : 'empty'}" data-action="pick-revision-date" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" data-rev-key="r2" title="${chData.r2_date ? 'R2 date: ' + chData.r2_date : 'Set R2 date'}">
                  ${formatShortDate(chData.r2_date) || '—'}
                </button>
              </div>

              <div class="chip-unit">
                <button class="chip-sq-btn ${r3Checked ? 'checked' : ''}" ${!r2Checked && !r3Checked ? 'disabled' : ''} data-action="toggle-revision" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" data-rev-key="r3" title="${chData.r3_date ? 'R3 completed: ' + chData.r3_date : 'Mark Revision 3'}" aria-label="Revision 3">
                  ${r3Checked ? ICONS.checkSm : 'R3'}
                </button>
                <button class="chip-date-caption ${chData.r3_date ? 'has-date' : 'empty'}" data-action="pick-revision-date" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" data-rev-key="r3" title="${chData.r3_date ? 'R3 date: ' + chData.r3_date : 'Set R3 date'}">
                  ${formatShortDate(chData.r3_date) || '—'}
                </button>
              </div>

              <div class="chip-unit">
                <button class="chip-sq-btn ${r4Checked ? 'checked' : ''}" ${!r3Checked && !r4Checked ? 'disabled' : ''} data-action="toggle-revision" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" data-rev-key="r4" title="${chData.r4_date ? 'R4 completed: ' + chData.r4_date : 'Mark Revision 4'}" aria-label="Revision 4">
                  ${r4Checked ? ICONS.checkSm : 'R4'}
                </button>
                <button class="chip-date-caption ${chData.r4_date ? 'has-date' : 'empty'}" data-action="pick-revision-date" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" data-rev-key="r4" title="${chData.r4_date ? 'R4 date: ' + chData.r4_date : 'Set R4 date'}">
                  ${formatShortDate(chData.r4_date) || '—'}
                </button>
              </div>
            </div>
          </td>

          <!-- 5. PYQ Passes with date captions -->
          <td class="pyq-divider-cell">
            <div class="chips-group" role="group" aria-label="PYQ passes">
              <div class="chip-unit">
                <button class="chip-sq-btn ${pyq1Checked ? 'checked' : ''}" data-action="toggle-revision" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" data-rev-key="pyq1" title="${chData.pyq1_date ? 'PYQ 1 completed: ' + chData.pyq1_date : 'Mark PYQ Pass 1'}" aria-label="PYQ 1">
                  ${pyq1Checked ? ICONS.checkSm : 'P1'}
                </button>
                <button class="chip-date-caption ${chData.pyq1_date ? 'has-date' : 'empty'}" data-action="pick-revision-date" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" data-rev-key="pyq1" title="${chData.pyq1_date ? 'PYQ 1 date: ' + chData.pyq1_date : 'Set PYQ 1 date'}">
                  ${formatShortDate(chData.pyq1_date) || '—'}
                </button>
              </div>

              <div class="chip-unit">
                <button class="chip-sq-btn ${pyq2Checked ? 'checked' : ''}" ${!pyq1Checked && !pyq2Checked ? 'disabled' : ''} data-action="toggle-revision" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" data-rev-key="pyq2" title="${chData.pyq2_date ? 'PYQ 2 completed: ' + chData.pyq2_date : 'Mark PYQ Pass 2'}" aria-label="PYQ 2">
                  ${pyq2Checked ? ICONS.checkSm : 'P2'}
                </button>
                <button class="chip-date-caption ${chData.pyq2_date ? 'has-date' : 'empty'}" data-action="pick-revision-date" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" data-rev-key="pyq2" title="${chData.pyq2_date ? 'PYQ 2 date: ' + chData.pyq2_date : 'Set PYQ 2 date'}">
                  ${formatShortDate(chData.pyq2_date) || '—'}
                </button>
              </div>
            </div>
          </td>

          <!-- 6. Status Pill -->
          <td>
            <span class="status-pill status-${st.status}">${st.statusLabel}</span>
          </td>
        </tr>
      `;

      // Accordion expanded row
      if (isExpanded) {
        let lecturesListHtml = ch.videos.map(v => {
          const isDone = store.isDone(v.id);
          const watchedDate = isDone && store.state.lecture_dates ? store.state.lecture_dates[v.id] : null;

          return `
            <div class="lecture-row-item">
              <input type="checkbox" class="lecture-check-input" id="chk-inline-${v.id}" data-action="toggle-lecture" data-video-id="${v.id}" ${isDone ? 'checked' : ''} aria-label="${v.title}">
              <label for="chk-inline-${v.id}" class="lecture-item-title ${isDone ? 'done' : ''}">${v.title}</label>
              ${watchedDate ? `<span class="lecture-item-date">Watched ${formatShortDate(watchedDate)}</span>` : ''}
              <span class="lecture-item-duration">${v.duration}</span>
            </div>
          `;
        }).join('');

        rowsHtml += `
          <tr class="accordion-tr" data-accordion-for="${course.id}:::${ch.originalName || ch.name}">
            <td colspan="6">
              <div class="accordion-inner-panel">
                <div class="lectures-accordion-list" style="display: flex; flex-direction: column; gap: 6px;">
                  ${lecturesListHtml}
                </div>
              </div>
            </td>
          </tr>
        `;
      }
    });

    container.innerHTML = `
      <div class="subject-page-container" data-subject="${course.id}">

        <!-- 6.2 Progress Strip (1 Card, 3 Cells with Dividers) -->
        <div class="subject-progress-strip">
          <!-- 1. Lectures Progress (Circular Progress on Left, Text on Right) -->
          <div class="progress-strip-cell cell-lectures-kpi">
            <div class="circular-wrap-80">
              <svg class="circular-svg-80" viewBox="0 0 80 80">
                <circle class="circle-track-80" cx="40" cy="40" r="${r80}"></circle>
                <circle class="circle-meter-80" cx="40" cy="40" r="${r80}"
                  style="stroke-dasharray: ${circ80}; stroke-dashoffset: ${lectureOffset};"></circle>
              </svg>
              <div class="circular-val-80">${cStats.percent}%</div>
            </div>
            <div class="cell-info-col">
              <span class="cell-sub-text">Lectures watched</span>
              <div class="cell-main-num">
                <strong>${cStats.completedLectures}</strong> <span class="cell-sub-text">/ ${cStats.totalLectures}</span>
              </div>
              <span class="cell-sub-text">${lecturesRemaining} lectures remaining</span>
            </div>
          </div>

          <!-- 2. Study Time Progress -->
          <div class="progress-strip-cell">
            <div class="cell-info-col">
              <span class="cell-sub-text">Study duration</span>
              <div class="cell-main-num">
                <strong>${cStats.completedHours}</strong> <span class="cell-sub-text">/ ${cStats.totalHours} hrs</span>
              </div>
              <div class="capsule-track">
                <div class="capsule-fill" style="width: ${hoursPct}%;"></div>
              </div>
              <div style="display: flex; justify-content: space-between; margin-top: 4px;" class="cell-sub-text">
                <span>${cStats.completedHours} hrs watched</span>
                <span>${hoursRemaining} hrs left</span>
              </div>
            </div>
          </div>

          <!-- 3. Syllabus Mastery -->
          <div class="progress-strip-cell">
            <div class="cell-info-col">
              <span class="cell-sub-text">Syllabus mastery</span>
              <div class="cell-main-num">
                <strong>${cStats.completedChapters}</strong> <span class="cell-sub-text">/ ${cStats.totalChapters} chapters</span>
              </div>
              <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 6px;">
                <span class="cell-sub-text">Revisions: <strong>${cStats.totalRevisionsDone}</strong> passes</span>
                <span class="date-pill-themed" title="${cStats.percent === 100 ? 'Subject completion date' : 'Latest activity date'}">${cStats.latestDate ? (cStats.percent === 100 ? `Completed: ${cStats.latestDate}` : cStats.latestDate) : 'Not started'}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 6.3 Chapters Table Card -->
        <div class="chapters-table-card">
          <div class="table-responsive-box">
            <table class="chapters-matrix-table" aria-label="Chapter progress matrix">
              <thead>
                <tr>
                  <th scope="col" style="width: 28%;">Chapter</th>
                  <th scope="col" style="width: 22%;">Lectures</th>
                  <th scope="col" style="width: 14%;">Completed on</th>
                  <th scope="col" style="width: 16%;">Revisions</th>
                  <th scope="col" style="width: 10%;">PYQs</th>
                  <th scope="col" style="width: 10%;">Status</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHtml}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    `;
  }

  /**
   * Targeted element updates to preserve scroll position and focus
   */
  function updateTargetedState(store) {
    // 1. Update Sidebar overall bar & course %
    const overall = store.overallStats();
    const overallPct = document.querySelector('.overall-percent');
    if (overallPct) overallPct.textContent = `${overall.percent}%`;

    const overallFill = document.querySelector('.sidebar-overall .progress-fill');
    if (overallFill) overallFill.style.width = `${overall.percent}%`;

    const overallSub = document.querySelector('.overall-stats-sub');
    if (overallSub) {
      overallSub.textContent = `${overall.completedLectures} of ${overall.totalLectures} lectures · ${overall.completedChapters} of ${overall.totalChapters} chapters`;
    }

    // Update individual course nav percentages
    store.courses.forEach(c => {
      const item = document.querySelector(`[data-subject="${c.id}"] .course-pct`) ||
                   document.querySelector(`[data-course-id="${c.id}"] .course-pct`);
      if (item) {
        const s = store.courseStats(c.id);
        item.textContent = `${s.percent}%`;
      }
    });

    // 2. If on Subject Page, update top 3 progress strip metrics targetedly
    if (store.activeCourseId !== 'home') {
      const cStats = store.courseStats(store.activeCourseId);
      if (cStats) {
        // Update circular ring (80px or 64px)
        const r80 = 33;
        const circ80 = +(2 * Math.PI * r80).toFixed(2);
        const offset80 = +(circ80 * (1 - (cStats.percent / 100))).toFixed(2);
        const circleMeter = document.querySelector('.circle-meter-80') || document.querySelector('.circle-meter-64');
        if (circleMeter) circleMeter.style.strokeDashoffset = `${offset80}`;
        const circVal = document.querySelector('.circular-val-80') || document.querySelector('.circular-val-64');
        if (circVal) circVal.textContent = `${cStats.percent}%`;

        // Update header pill
        const metaPill = document.querySelector('.subject-meta-pill-large');
        if (metaPill) {
          metaPill.textContent = `${cStats.totalChapters} chapters · ${cStats.totalLectures} lectures · ${cStats.totalHours} total hours · ${cStats.percent}% done`;
        }
      }
    }
  }

  return {
    ICONS,
    formatShortDate,
    renderSidebar,
    renderHeader,
    renderHomeView,
    renderChaptersView,
    updateTargetedState
  };
}));
