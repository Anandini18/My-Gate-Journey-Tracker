/**
 * render.js - View Rendering & Targeted DOM Updates
 * Lucide-style 1.5px stroke inline SVGs. ZERO EMOJIS.
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AppRender = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {

  // Clean Lucide-style 1.5px stroke SVGs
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
    rotateCcw: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>',
    sun: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>',
    moon: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>',
    fileText: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>',
    play: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>',
    close: '<svg class="icon-svg" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>'
  };

  // Pure outlined Lucide-style 1.75px stroke subject icons (ZERO fill, themed by subject)
  const SUBJECT_ICONS = {
    // Discrete Maths: 4-node connected planar graph with diagonal bridge
    '5': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="2.5"></circle><circle cx="18" cy="6" r="2.5"></circle><circle cx="18" cy="18" r="2.5"></circle><circle cx="6" cy="18" r="2.5"></circle><line x1="8.5" y1="6" x2="15.5" y2="6"></line><line x1="18" y1="8.5" x2="18" y2="15.5"></line><line x1="15.5" y1="18" x2="8.5" y2="18"></line><line x1="6" y1="15.5" x2="6" y2="8.5"></line><line x1="7.8" y1="7.8" x2="16.2" y2="16.2"></line></svg>',

    // C, DS & ALGO: Binary Search Tree data structure
    '45': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="2.5"></circle><circle cx="6" cy="14" r="2.5"></circle><circle cx="18" cy="14" r="2.5"></circle><line x1="10.2" y1="7.1" x2="7.8" y2="11.9"></line><line x1="13.8" y1="7.1" x2="16.2" y2="11.9"></line><line x1="4.5" y1="16.5" x2="3" y2="19.5"></line><line x1="7.5" y1="16.5" x2="9" y2="19.5"></line><line x1="16.5" y1="16.5" x2="15" y2="19.5"></line><line x1="19.5" y1="16.5" x2="21" y2="19.5"></line></svg>',

    // Theory of Computation: Finite Automaton state diagram with start arrow, state circles & accepting double circle
    '35': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12h4"></path><polyline points="4.5 10 6.5 12 4.5 14"></polyline><circle cx="9" cy="12" r="3"></circle><circle cx="18" cy="12" r="3.5"></circle><circle cx="18" cy="12" r="2"></circle><path d="M9.8 9.2 C12 6.5, 15 6.5, 17.2 8.8"></path><polyline points="15.5 7.5 17.2 8.8 15.5 9.5"></polyline><path d="M17.2 15.2 C15 17.5, 12 17.5, 9.8 15.2"></path><polyline points="11.5 16.5 9.8 15.2 11.5 14.5"></polyline></svg>',

    // Aptitude: Drafting compass & measuring arc for quantitative & spatial reasoning
    '74': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="4" r="1.75"></circle><path d="M10.7 5.5L4 20"></path><path d="M13.3 5.5L20 20"></path><path d="M7 14.5 A7 7 0 0 1 17 14.5"></path><line x1="12" y1="12.5" x2="12" y2="14.5"></line></svg>',

    // Generic fallback for any additional subject
    'default': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path><line x1="8" y1="6" x2="16" y2="6"></line><line x1="8" y1="10" x2="14" y2="10"></line></svg>'
  };

  const COURSE_DOT_COLORS = {
    '5': 'var(--course-5-ink)',
    '45': 'var(--course-45-ink)',
    '35': 'var(--course-35-ink)',
    '74': 'var(--course-74-ink)'
  };

  const PALETTE = [
    '#4F46E5', '#059669', '#D97706', '#E11D48',
    '#2563EB', '#7C3AED', '#0D9488', '#EA580C', '#0284C7'
  ];

  function getCourseColor(courseId, index = 0) {
    return COURSE_DOT_COLORS[courseId] || PALETTE[index % PALETTE.length];
  }

  function formatShortDate(dateStr) {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length < 3) return dateStr;
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthIdx = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    return `${day} ${monthNames[monthIdx] || ''}`.trim();
  }

  /**
   * Render Sidebar
   */
  function renderSidebar(store, container) {
    const overall = store.overallStats();
    
    let coursesHtml = store.courses.map((c, idx) => {
      const cStats = store.courseStats(c.id);
      const isActive = c.id === store.activeCourseId;
      const dotColor = getCourseColor(c.id, idx);
      const cleanName = c.cleanName || c.displayName || c.name.split('(')[0].trim();
      const subjectIcon = SUBJECT_ICONS[c.id] || SUBJECT_ICONS['default'];
      return `
        <button class="course-nav-item ${isActive ? 'active' : ''}" data-action="select-course" data-course-id="${c.id}" aria-label="${cleanName}">
          <span class="course-item-left">
            <span class="course-subject-icon" style="color: var(--subject-${c.id}-primary, ${dotColor});">
              ${subjectIcon}
            </span>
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
          <span class="overall-label">Overall Progress</span>
          <span class="overall-percent">${overall.percent}%</span>
        </div>
        <div class="progress-track" role="progressbar" aria-valuenow="${overall.percent}" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-fill" style="width: ${overall.percent}%;"></div>
        </div>
        <div class="overall-stats-sub">
          ${overall.completedLectures} of ${overall.totalLectures} lectures (${overall.completedChapters} of ${overall.totalChapters} chapters)
        </div>
      </div>

      <nav class="sidebar-nav" aria-label="Course navigation">
        <button class="course-nav-item ${store.activeCourseId === 'home' ? 'active' : ''}" data-action="select-course" data-course-id="home" aria-label="Home">
          <span class="course-item-left">
            ${ICONS.home}
            <span class="course-title-text" style="font-weight: 600;">Home</span>
          </span>
        </button>

        <span class="nav-section-title" style="margin-top: var(--space-8);">Courses</span>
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
          <span>Import Data</span>
        </button>
        <button class="btn btn-sm" data-action="toggle-theme">
          ${themeIcon}
          <span>${themeLabel}</span>
        </button>
      </div>
    `;
  }

  /**
   * Render Page Header & 4-number Summary Row
   */
  function renderHeader(store, container) {
    if (store.activeCourseId === 'home') {
      container.innerHTML = `
        <div class="page-title-row">
          <div>
            <h1>Preparation Overview</h1>
            <p class="text-muted text-sm" style="margin-top: 2px;">
              Overall status, progress analytics, and preparation trajectory across 4 GATE CSE subjects
            </p>
          </div>
          <div class="header-actions">
            <button class="btn btn-primary" data-action="download-full-syllabus-txt" title="Download complete syllabus in compact text format">
              ${ICONS.download}
              <span>Download Full Syllabus (.txt)</span>
            </button>
            <button class="btn" data-action="export-overall-excel" title="Download overall progress of all subjects in different Excel sheets">
              ${ICONS.fileText}
              <span>Export Overall Excel (.xlsx)</span>
            </button>
          </div>
        </div>
      `;
      return;
    }

    const cStats = store.courseStats(store.activeCourseId);
    if (!cStats) return;

    const cleanCourseName = cStats.course.cleanName || cStats.course.displayName || cStats.course.name;
    const subPri = `var(--subject-${cStats.course.id}-primary, #4F46E5)`;
    const subBg = `var(--subject-${cStats.course.id}-bg, #EEF2FF)`;
    const subBorder = `var(--subject-${cStats.course.id}-border, #C7D2FE)`;
    const subjectIcon = SUBJECT_ICONS[cStats.course.id] || SUBJECT_ICONS['default'];

    container.innerHTML = `
      <div class="page-title-row" style="--sub-pri: ${subPri}; --sub-bg: ${subBg}; --sub-border: ${subBorder};">
        <div class="subject-header-left">
          <div class="subject-header-icon-badge" title="${cleanCourseName}">
            ${subjectIcon}
          </div>
          <div class="subject-title-wrap">
            <h1>${cleanCourseName}</h1>
            <div style="margin-top: 4px;">
              <span class="subject-meta-pill">
                ${cStats.totalChapters} chapters · ${cStats.totalLectures} lectures · ${cStats.totalHours} total hours
              </span>
            </div>
          </div>
        </div>
        <div class="header-actions">
          <button class="btn btn-subject-outline" data-action="download-course-lectures" data-course-id="${cStats.course.id}" title="Download lecture list for ${cleanCourseName}">
            ${ICONS.fileText}
            <span>Download Lecture List</span>
          </button>
          <button class="btn btn-subject-primary" data-action="export-overall-excel" title="Download overall progress of all subjects in different Excel sheets">
            ${ICONS.download}
            <span>Export Overall Excel</span>
          </button>
        </div>
      </div>
    `;
  }

  /**
   * Render Home View:
   * 1. Top Mission Countdown & Vital Metrics Hero
   * 2. 3-Year Interactive Calendar Tracker (2026, 2027, 2028) with 6 AM cutoff logic
   * 3. Overall Syllabus Trajectory (Segmented pictorial progress bar)
   * 4. 6 Revision & PYQ Grids (Rev 1, 2, 3, 4, PYQ 1, 2) with Circular Progress Rings
   * 5. Subjects & Modules Progress Cards
   */
  function renderHomeView(store, container) {
    const overall = store.overallStats();
    const daysLeft = store.getDaysRemainingToExam();
    const chaptersLeft = store.getChaptersRemaining();
    const activityMap = store.getActivityMap();
    const activeDaysCount = Object.keys(activityMap).length;
    const curYear = store.calendarYear || 2026;

    // 1. Calculate Multi-Segment Pictorial Total Progress Bar & Legend
    let segmentsHtml = '';
    let legendItemsHtml = '';

    store.courses.forEach((c, idx) => {
      const cStats = store.courseStats(c.id);
      const dotColor = getCourseColor(c.id, idx);
      const cleanName = c.cleanName || c.displayName || (window.AppState && window.AppState.getCleanSubjectName ? window.AppState.getCleanSubjectName(c.name) : c.name.split('(')[0].trim());
      const weightPct = overall.totalLectures > 0 ? ((cStats.completedLectures / overall.totalLectures) * 100).toFixed(1) : 0;

      if (weightPct > 0) {
        segmentsHtml += `<div class="overall-bar-segment" style="width: ${weightPct}%; background-color: var(--subject-${c.id}-primary, ${dotColor});" title="${cleanName}: ${cStats.completedLectures} of ${cStats.totalLectures} lectures (${cStats.percent}%)"></div>`;
      }

      legendItemsHtml += `
        <div class="overall-legend-item">
          <span class="course-dot" style="background-color: var(--subject-${c.id}-primary, ${dotColor});"></span>
          <span>${cleanName}: <strong style="color: var(--subject-${c.id}-primary, ${dotColor});">${cStats.percent}%</strong> (${cStats.completedLectures}/${cStats.totalLectures})</span>
        </div>
      `;
    });

    // 2. The 6 Revision & PYQ Grids with Circular Progress Rings
    const revStats = store.getRevisionGridStats();
    const revConfigs = [
      { key: 'r1', title: 'Revision 1', label: 'Rev 1', color: '#4F46E5', bg: '#EEF2FF', border: '#C7D2FE' },
      { key: 'r2', title: 'Revision 2', label: 'Rev 2', color: '#059669', bg: '#ECFDF5', border: '#A7F3D0' },
      { key: 'r3', title: 'Revision 3', label: 'Rev 3', color: '#D97706', bg: '#FFFBEB', border: '#FDE68A' },
      { key: 'r4', title: 'Revision 4', label: 'Rev 4', color: '#E11D48', bg: '#FFF1F2', border: '#FECDD3' },
      { key: 'pyq1', title: 'PYQ 1', label: 'PYQ 1', color: '#0284C7', bg: '#F0F9FF', border: '#BAE6FD' },
      { key: 'pyq2', title: 'PYQ 2', label: 'PYQ 2', color: '#7C3AED', bg: '#F5F3FF', border: '#DDD6FE' }
    ];

    const revGridCardsHtml = revConfigs.map(cfg => {
      const st = revStats[cfg.key] || { count: 0, percent: 0 };
      const r = 30;
      const circ = +(2 * Math.PI * r).toFixed(2);
      const offset = +(circ * (1 - st.percent / 100)).toFixed(2);

      return `
        <div class="rev-grid-card">
          <div class="rev-grid-header">
            <span>${cfg.label}</span>
            <span class="rev-grid-badge" style="color: ${cfg.color}; background: ${cfg.bg}; border: 1px solid ${cfg.border};">
              ${st.count}/29
            </span>
          </div>

          <div class="circular-progress-wrap">
            <svg class="circular-progress-svg" viewBox="0 0 72 72">
              <circle class="circle-bg" cx="36" cy="36" r="30" />
              <circle class="circle-progress" cx="36" cy="36" r="30" style="stroke: ${cfg.color}; stroke-dasharray: ${circ}; stroke-dashoffset: ${offset};" />
            </svg>
            <div class="circular-progress-label">${st.percent}%</div>
          </div>

          <div class="rev-grid-stat-main">${st.count} of 29 chapters</div>
          <div class="rev-grid-stat-sub">${29 - st.count} remaining</div>
        </div>
      `;
    }).join('');

    // 3. 3-Year Interactive Calendar Grid for curYear
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const dayNames = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

    let monthsGridHtml = '';
    for (let m = 0; m < 12; m++) {
      const totalDays = new Date(curYear, m + 1, 0).getDate();
      const firstDayIdx = (new Date(curYear, m, 1).getDay() + 6) % 7; // Monday = 0

      let cellsHtml = '';
      for (let pad = 0; pad < firstDayIdx; pad++) {
        cellsHtml += '<td></td>';
      }

      let col = firstDayIdx;
      for (let d = 1; d <= totalDays; d++) {
        if (col === 7) {
          cellsHtml += '</tr><tr>';
          col = 0;
        }
        const dateStr = `${curYear}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const status = store.getDateStatus(dateStr);

        let cellClass = 'cal-day-cell';
        let title = dateStr;
        if (status === 'exam') {
          cellClass += ' cal-day-exam';
          title = `${dateStr}: TARGET GATE 2028 EXAM DAY`;
        } else if (status === 'active') {
          cellClass += ' cal-day-active';
          title = `${dateStr}: Active study day (completed)`;
        } else if (status === 'missed') {
          cellClass += ' cal-day-missed';
          title = `${dateStr}: Missed day (no activity before 6 AM cutoff)`;
        } else if (status === 'today') {
          cellClass += ' cal-day-today';
          title = `${dateStr}: Today (active until 6 AM tomorrow)`;
        } else if (status === 'pending') {
          cellClass += ' cal-day-today';
          title = `${dateStr}: In progress (6 AM deadline)`;
        } else {
          cellClass += ' cal-day-future';
        }

        cellsHtml += `<td><div class="${cellClass}" title="${title}">${d}</div></td>`;
        col++;
      }

      while (col > 0 && col < 7) {
        cellsHtml += '<td></td>';
        col++;
      }

      monthsGridHtml += `
        <div class="mini-month-card">
          <div class="mini-month-title">${monthNames[m]} ${curYear}</div>
          <table class="mini-cal-table">
            <thead>
              <tr>${dayNames.map(dn => `<th>${dn}</th>`).join('')}</tr>
            </thead>
            <tbody>
              <tr>${cellsHtml}</tr>
            </tbody>
          </table>
        </div>
      `;
    }

    // 4. Subject Cards with individual progress bars, themed badges and dates
    let subjectCardsHtml = store.courses.map((c, idx) => {
      const cStats = store.courseStats(c.id);
      const dotColor = getCourseColor(c.id, idx);
      const cleanName = c.cleanName || c.displayName || (window.AppState && window.AppState.getCleanSubjectName ? window.AppState.getCleanSubjectName(c.name) : c.name.split('(')[0].trim());

      const dateHtml = cStats.latestDate
        ? `<div style="display: flex; align-items: center; justify-content: space-between; font-size: 11px; margin-top: 6px; padding-top: 6px; border-top: 1px dashed var(--border);">
             <span class="text-muted">Latest Completed Date:</span>
             <span class="subject-date-badge" style="color: var(--subject-${c.id}-primary, ${dotColor}); background: var(--subject-${c.id}-bg); border: 1px solid var(--subject-${c.id}-border);">${cStats.latestDate}</span>
           </div>`
        : `<div style="display: flex; align-items: center; justify-content: space-between; font-size: 11px; margin-top: 6px; padding-top: 6px; border-top: 1px dashed var(--border);">
             <span class="text-muted">Status:</span>
             <span class="text-muted" style="font-size: 11px;">${cStats.completedLectures > 0 ? 'In progress' : 'Not started'}</span>
           </div>`;

      return `
        <div class="subject-card">
          <div class="subject-card-top">
            <div class="subject-card-title">
              <span class="subject-card-icon" style="color: var(--subject-${c.id}-primary, ${dotColor});">
                ${SUBJECT_ICONS[c.id] || SUBJECT_ICONS['default']}
              </span>
              <span>${cleanName}</span>
            </div>
            <span class="subject-pill" style="color: var(--subject-${c.id}-primary, ${dotColor}); background: var(--subject-${c.id}-bg); border: 1px solid var(--subject-${c.id}-border);">
              ${cStats.percent}%
            </span>
          </div>

          <div class="subject-bar" role="progressbar" aria-valuenow="${cStats.percent}" aria-valuemin="0" aria-valuemax="100">
            <div class="subject-bar-fill" style="width: ${cStats.percent}%; background-color: var(--subject-${c.id}-primary, ${dotColor});"></div>
          </div>

          <div class="subject-stats-grid">
            <div class="subject-stat-item">
              <span class="subject-stat-lbl">Lectures Watched</span>
              <span class="subject-stat-val">${cStats.completedLectures} of ${cStats.totalLectures}</span>
            </div>
            <div class="subject-stat-item">
              <span class="subject-stat-lbl">Hours Watched</span>
              <span class="subject-stat-val">${cStats.completedHours} of ${cStats.totalHours} hrs</span>
            </div>
            <div class="subject-stat-item">
              <span class="subject-stat-lbl">Chapters Complete</span>
              <span class="subject-stat-val">${cStats.completedChapters} of ${cStats.totalChapters}</span>
            </div>
            <div class="subject-stat-item">
              <span class="subject-stat-lbl">Revisions Logged</span>
              <span class="subject-stat-val">${cStats.totalRevisionsDone}</span>
            </div>
          </div>

          ${dateHtml}

          <div class="subject-card-actions">
            <button class="btn btn-sm btn-primary" data-action="select-course" data-course-id="${c.id}">
              <span>Open Subject</span>
              ${ICONS.chevronRight}
            </button>
            <button class="btn btn-sm" data-action="download-course-lectures" data-course-id="${c.id}" title="Download lecture list spreadsheet for ${cleanName}">
              ${ICONS.fileText}
              <span>Lecture List (.xlsx)</span>
            </button>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="home-dashboard">
        <!-- 1. Top Mission Countdown & Vital Metrics Hero Cards -->
        <div class="mission-hero-grid">
          <div class="mission-card target-card">
            <span class="mission-label">GATE 2028 Countdown</span>
            <span class="mission-value">${daysLeft} days</span>
            <span class="mission-sub">Exam Date: 2 February 2028</span>
          </div>

          <div class="mission-card">
            <span class="mission-label">Overall Chapters</span>
            <span class="mission-value">${chaptersLeft} left</span>
            <span class="mission-sub">of ${overall.totalChapters} total core chapters</span>
          </div>

          <div class="mission-card">
            <span class="mission-label">Core Lectures</span>
            <span class="mission-value">${overall.completedLectures}/${overall.totalLectures}</span>
            <span class="mission-sub">${overall.completedHours} of ${overall.totalHours} hrs completed</span>
          </div>

          <div class="mission-card">
            <span class="mission-label">Study Consistency</span>
            <span class="mission-value">${activeDaysCount} active</span>
            <span class="mission-sub">Daily cutoff: 6:00 AM next morning</span>
          </div>
        </div>

        <!-- 2. 3-Year Interactive Calendar Roadmap (2026, 2027, 2028) -->
        <div class="calendar-tracker-card">
          <div class="calendar-top-bar">
            <div>
              <h2 style="font-size: 16px; font-weight: 600;">3-Year Preparation & Daily Consistency Calendar</h2>
              <p class="text-muted text-sm" style="margin-top: 2px;">
                Study tracked daily until 6:00 AM cutoff next morning · Highlighted Exam Day: 2 Feb 2028
              </p>
            </div>

            <div class="year-slider-controls">
              <button class="year-nav-btn" data-action="prev-calendar-year" title="Previous Year" ${curYear <= 2026 ? 'disabled style="opacity:0.35;cursor:default;"' : ''}>
                ${ICONS.chevronLeft || '‹'}
              </button>
              <button class="year-tab-btn ${curYear === 2026 ? 'active' : ''}" data-action="select-calendar-year" data-year="2026">2026</button>
              <button class="year-tab-btn ${curYear === 2027 ? 'active' : ''}" data-action="select-calendar-year" data-year="2027">2027</button>
              <button class="year-tab-btn ${curYear === 2028 ? 'active' : ''}" data-action="select-calendar-year" data-year="2028">2028 (Exam)</button>
              <button class="year-nav-btn" data-action="next-calendar-year" title="Next Year" ${curYear >= 2028 ? 'disabled style="opacity:0.35;cursor:default;"' : ''}>
                ${ICONS.chevronRight || '›'}
              </button>
            </div>
          </div>

          <div class="calendar-legend">
            <span><span class="cal-legend-dot" style="background: var(--cal-active-bg); border: 1px solid var(--cal-active-border);"></span> Active (Study Done)</span>
            <span><span class="cal-legend-dot" style="background: var(--cal-missed-bg); border: 1px solid var(--cal-missed-border);"></span> Missed (>6 AM cutoff)</span>
            <span><span class="cal-legend-dot" style="border: 2px solid var(--cal-today-ring); background: transparent;"></span> Today</span>
            <span><span class="cal-legend-dot" style="background: var(--cal-exam-bg); border: 1.5px solid var(--cal-exam-border);"></span> 2 Feb 2028 Exam</span>
          </div>

          <div class="calendar-months-grid">
            ${monthsGridHtml}
          </div>
        </div>

        <!-- 3. Overall Syllabus Trajectory Card -->
        <div class="overall-progress-card">
          <div class="overall-progress-top">
            <div>
              <h2 style="font-size: 16px; font-weight: 600;">Overall Syllabus Trajectory</h2>
              <p class="text-muted text-sm" style="margin-top: 2px;">
                ${overall.completedLectures} of ${overall.totalLectures} lectures watched (${overall.percent}% syllabus coverage)
              </p>
            </div>
            <span class="status-pill status-${overall.percent === 100 ? 'mastered' : (overall.percent > 0 ? 'in-progress' : 'not-started')}" style="font-size: 13px; padding: 4px 12px;">
              ${overall.percent}% Completed
            </span>
          </div>

          <div class="overall-bar-multi" role="progressbar" aria-valuenow="${overall.percent}" aria-valuemin="0" aria-valuemax="100">
            ${segmentsHtml || `<div class="overall-bar-segment" style="width: 0%;"></div>`}
          </div>

          <div class="overall-legend-row" style="margin-top: var(--space-8);">
            ${legendItemsHtml}
          </div>

          <div style="display: flex; justify-content: space-between; font-size: 12px; color: var(--text-muted); flex-wrap: wrap; gap: 8px; margin-top: var(--space-4); padding-top: var(--space-8); border-top: 1px solid var(--border);">
            <span>Completed: ${overall.completedHours} hrs (${overall.completedChapters} chapters)</span>
            <span>Remaining: ${(overall.totalHours - overall.completedHours).toFixed(1)} hrs (${overall.totalLectures - overall.completedLectures} lectures)</span>
          </div>
        </div>

        <!-- 4. 6 Revision & PYQ Grids (Rev 1, 2, 3, 4, PYQ 1, 2) -->
        <div class="home-section">
          <div class="home-section-header">
            <span class="home-section-title">Revisions & PYQs Mastery Grids</span>
            <span class="text-sm text-muted">Across all 29 syllabus chapters</span>
          </div>
          <div class="revision-grids-container">
            ${revGridCardsHtml}
          </div>
        </div>

        <!-- 5. Subjects List with Individual Progress Bars -->
        <div class="home-section">
          <div class="home-section-header">
            <span class="home-section-title">Subjects & Modules Progress</span>
            <span class="text-sm text-muted">${store.courses.length} GATE CSE Subjects</span>
          </div>
          <div class="subject-cards-grid">
            ${subjectCardsHtml}
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Render View 1: Chapters Table
   */
  function renderChaptersView(store, container) {
    const course = store.courses.find(c => c.id === store.activeCourseId);
    if (!course) return;

    const cStats = store.courseStats(course.id);
    const subPri = `var(--subject-${course.id}-primary, #4F46E5)`;
    const subBg = `var(--subject-${course.id}-bg, #EEF2FF)`;
    const subBorder = `var(--subject-${course.id}-border, #C7D2FE)`;

    const hoursPct = cStats.totalHours > 0 ? Math.round((cStats.completedHours / cStats.totalHours) * 100) : 0;
    const hoursRemaining = Math.max(0, (cStats.totalHours - cStats.completedHours)).toFixed(1);
    const lecturesRemaining = Math.max(0, cStats.totalLectures - cStats.completedLectures);

    // Circular progress meter calculation for lectures
    const r = 28;
    const circ = 2 * Math.PI * r;
    const lectureOffset = circ * (1 - (cStats.percent / 100));

    let rowsHtml = '';

    course.chapters.forEach(ch => {
      const st = store.chapterStats(course.id, ch.originalName || ch.name);
      const isExpanded = store.expandedChapters.has(`${course.id}:::${ch.originalName || ch.name}`);
      const chData = st.chData;

      // Soft enforcement for revisions
      const r1Checked = !!chData.r1;
      const r2Checked = !!chData.r2;
      const r3Checked = !!chData.r3;
      const r4Checked = !!chData.r4;
      const pyq1Checked = !!chData.pyq1;
      const pyq2Checked = !!chData.pyq2;

      // Completed On Date display
      const dateDisplay = chData.completed_date 
        ? `${ICONS.calendar} <span>${chData.completed_date}</span>` 
        : '<span>Set date</span>';

      // Syllabus row styling
      const rowClass = ch.isSyllabus ? 'chapter-row syllabus-row' : 'chapter-row';
      const syllabusBadge = ch.isSyllabus ? '<span class="status-pill status-not-started" style="margin-left: 6px; font-size: 10px;">Optional</span>' : '';

      // Lecture progress bar percent
      const pct = st.totalVideos > 0 ? Math.round((st.completedVideos / st.totalVideos) * 100) : 0;

      rowsHtml += `
        <tr class="${rowClass}" data-chapter-key="${course.id}:::${ch.originalName || ch.name}">
          <td>
            <div class="chapter-cell">
              <button class="accordion-toggle-btn ${isExpanded ? 'expanded' : ''}" data-action="toggle-accordion" data-chapter-key="${course.id}:::${ch.originalName || ch.name}" aria-label="Toggle ${ch.name} lectures">
                ${ICONS.chevronRight}
              </button>
              <span>${ch.name}</span>
              ${syllabusBadge}
            </div>
          </td>
          <td>
            <div class="lecture-cell-progress">
              <div style="display: flex; justify-content: space-between; align-items: baseline; font-size: 11px;">
                <span class="lecture-progress-text">${st.completedVideos} of ${st.totalVideos} lectures</span>
                <span style="font-size: 11px; font-weight: 700; color: var(--sub-pri);">${pct}%</span>
              </div>
              <div class="thin-progress-track">
                <div class="thin-progress-fill" style="width: ${pct}%;"></div>
              </div>
              <span class="text-muted" style="font-size: 10px; font-variant-numeric: tabular-nums;">${st.completedHours} of ${st.totalHours} hrs</span>
            </div>
          </td>
          <td>
            <button class="date-display-btn" data-action="pick-chapter-date" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" title="Click to change completion date">
              ${dateDisplay}
            </button>
          </td>
          <td>
            <div class="chips-row" role="group" aria-label="Revisions R1 to R4">
              <div class="chip-unit">
                <button class="chip-btn ${r1Checked ? 'checked' : ''}" data-action="toggle-revision" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" data-rev-key="r1" title="${chData.r1_date ? 'R1 done: ' + chData.r1_date : 'Mark Revision 1'}" aria-label="Revision 1">
                  ${r1Checked ? ICONS.checkSm : 'R1'}
                </button>
                <button class="chip-date-btn ${chData.r1_date ? 'has-date' : 'empty'}" data-action="pick-revision-date" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" data-rev-key="r1" title="${chData.r1_date ? 'R1 date: ' + chData.r1_date : 'Set R1 date'}">
                  ${formatShortDate(chData.r1_date) || '—'}
                </button>
              </div>

              <div class="chip-unit">
                <button class="chip-btn ${r2Checked ? 'checked' : ''}" ${!r1Checked && !r2Checked ? 'disabled' : ''} data-action="toggle-revision" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" data-rev-key="r2" title="${chData.r2_date ? 'R2 done: ' + chData.r2_date : 'Mark Revision 2'}" aria-label="Revision 2">
                  ${r2Checked ? ICONS.checkSm : 'R2'}
                </button>
                <button class="chip-date-btn ${chData.r2_date ? 'has-date' : 'empty'}" data-action="pick-revision-date" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" data-rev-key="r2" title="${chData.r2_date ? 'R2 date: ' + chData.r2_date : 'Set R2 date'}">
                  ${formatShortDate(chData.r2_date) || '—'}
                </button>
              </div>

              <div class="chip-unit">
                <button class="chip-btn ${r3Checked ? 'checked' : ''}" ${!r2Checked && !r3Checked ? 'disabled' : ''} data-action="toggle-revision" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" data-rev-key="r3" title="${chData.r3_date ? 'R3 done: ' + chData.r3_date : 'Mark Revision 3'}" aria-label="Revision 3">
                  ${r3Checked ? ICONS.checkSm : 'R3'}
                </button>
                <button class="chip-date-btn ${chData.r3_date ? 'has-date' : 'empty'}" data-action="pick-revision-date" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" data-rev-key="r3" title="${chData.r3_date ? 'R3 date: ' + chData.r3_date : 'Set R3 date'}">
                  ${formatShortDate(chData.r3_date) || '—'}
                </button>
              </div>

              <div class="chip-unit">
                <button class="chip-btn ${r4Checked ? 'checked' : ''}" ${!r3Checked && !r4Checked ? 'disabled' : ''} data-action="toggle-revision" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" data-rev-key="r4" title="${chData.r4_date ? 'R4 done: ' + chData.r4_date : 'Mark Revision 4'}" aria-label="Revision 4">
                  ${r4Checked ? ICONS.checkSm : 'R4'}
                </button>
                <button class="chip-date-btn ${chData.r4_date ? 'has-date' : 'empty'}" data-action="pick-revision-date" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" data-rev-key="r4" title="${chData.r4_date ? 'R4 date: ' + chData.r4_date : 'Set R4 date'}">
                  ${formatShortDate(chData.r4_date) || '—'}
                </button>
              </div>
            </div>
          </td>
          <td>
            <div class="chips-row" role="group" aria-label="PYQ passes">
              <div class="chip-unit">
                <button class="chip-btn ${pyq1Checked ? 'checked' : ''}" data-action="toggle-revision" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" data-rev-key="pyq1" title="${chData.pyq1_date ? 'PYQ 1 done: ' + chData.pyq1_date : 'Mark PYQ Pass 1'}" aria-label="PYQ 1">
                  ${pyq1Checked ? ICONS.checkSm : 'P1'}
                </button>
                <button class="chip-date-btn ${chData.pyq1_date ? 'has-date' : 'empty'}" data-action="pick-revision-date" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" data-rev-key="pyq1" title="${chData.pyq1_date ? 'PYQ 1 date: ' + chData.pyq1_date : 'Set PYQ 1 date'}">
                  ${formatShortDate(chData.pyq1_date) || '—'}
                </button>
              </div>

              <div class="chip-unit">
                <button class="chip-btn ${pyq2Checked ? 'checked' : ''}" ${!pyq1Checked && !pyq2Checked ? 'disabled' : ''} data-action="toggle-revision" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" data-rev-key="pyq2" title="${chData.pyq2_date ? 'PYQ 2 done: ' + chData.pyq2_date : 'Mark PYQ Pass 2'}" aria-label="PYQ 2">
                  ${pyq2Checked ? ICONS.checkSm : 'P2'}
                </button>
                <button class="chip-date-btn ${chData.pyq2_date ? 'has-date' : 'empty'}" data-action="pick-revision-date" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" data-rev-key="pyq2" title="${chData.pyq2_date ? 'PYQ 2 date: ' + chData.pyq2_date : 'Set PYQ 2 date'}">
                  ${formatShortDate(chData.pyq2_date) || '—'}
                </button>
              </div>
            </div>
          </td>
          <td>
            <span class="status-pill status-${st.status}">${st.statusLabel}</span>
          </td>
        </tr>
      `;

      // Accordion expanded row
      if (isExpanded) {
        let lecturesListHtml = ch.videos.map(v => {
          const isDone = store.isDone(v.id);
          return `
            <div class="inline-lecture-item">
              <input type="checkbox" class="lecture-checkbox" id="chk-inline-${v.id}" data-action="toggle-lecture" data-video-id="${v.id}" ${isDone ? 'checked' : ''} aria-label="${v.title}">
              <label for="chk-inline-${v.id}" class="lecture-title-text ${isDone ? 'done' : ''}">${v.title}</label>
              <span class="lecture-duration-text">${v.duration}</span>
            </div>
          `;
        }).join('');

        rowsHtml += `
          <tr class="accordion-row" data-accordion-for="${course.id}:::${ch.originalName || ch.name}">
            <td colspan="6">
              <div class="accordion-content">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                  <span class="text-sm text-muted">Lectures in ${ch.name}</span>
                  <button class="btn btn-sm btn-subject-outline" data-action="mark-chapter-done" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}">
                    ${st.isLecturesDone ? 'Unmark chapter' : 'Mark all watched'}
                  </button>
                </div>
                ${lecturesListHtml}
              </div>
            </td>
          </tr>
        `;
      }
    });

    container.innerHTML = `
      <div class="subject-page-wrap" style="--sub-pri: ${subPri}; --sub-bg: ${subBg}; --sub-border: ${subBorder};">
        <!-- 3-Card Subject Progress Overview with Distinct Progress Meters -->
        <div class="subject-overview-grid">
          <!-- 1. Lectures Progress (Circular SVG Gauge) -->
          <div class="subject-metric-card">
            <div class="circular-progress-wrap" style="width: 64px; height: 64px; flex-shrink: 0;">
              <svg class="circular-progress-svg" style="width: 64px; height: 64px;" viewBox="0 0 68 68">
                <circle class="circle-bg" cx="34" cy="34" r="${r}" style="stroke: var(--sub-bg); stroke-width: 5.5;"></circle>
                <circle class="circle-progress" cx="34" cy="34" r="${r}"
                  style="stroke: var(--sub-pri); stroke-width: 5.5; stroke-dasharray: ${circ.toFixed(2)}; stroke-dashoffset: ${lectureOffset.toFixed(2)};"></circle>
              </svg>
              <div class="circular-progress-label" style="font-size: 13px; font-weight: 700; color: var(--text);">
                ${cStats.percent}%
              </div>
            </div>
            <div class="subject-metric-info">
              <span class="subject-metric-label">Lectures Watched</span>
              <div class="subject-metric-val">
                <strong>${cStats.completedLectures}</strong> <span style="font-size: 14px; font-weight: 500; color: var(--text-muted);">/ ${cStats.totalLectures} lectures</span>
              </div>
              <span class="subject-metric-sub">${lecturesRemaining} lectures remaining</span>
            </div>
          </div>

          <!-- 2. Study Duration / Length Progress (Pill Capsule Progress Bar) -->
          <div class="subject-metric-card">
            <div class="subject-metric-info">
              <div style="display: flex; justify-content: space-between; align-items: baseline;">
                <span class="subject-metric-label">Study Duration</span>
                <span style="font-size: 12px; font-weight: 700; color: var(--sub-pri);">${hoursPct}%</span>
              </div>
              <div class="subject-metric-val">
                <strong>${cStats.completedHours}</strong> <span style="font-size: 14px; font-weight: 500; color: var(--text-muted);">/ ${cStats.totalHours} hrs</span>
              </div>
              <div class="capsule-progress-track">
                <div class="capsule-progress-fill" style="width: ${hoursPct}%;"></div>
              </div>
              <div class="subject-metric-sub" style="display: flex; justify-content: space-between; margin-top: 4px;">
                <span>Duration completed</span>
                <span>${hoursRemaining} hrs left</span>
              </div>
            </div>
          </div>

          <!-- 3. Syllabus & Revision Velocity -->
          <div class="subject-metric-card">
            <div class="subject-metric-info">
              <span class="subject-metric-label">Syllabus Mastery</span>
              <div class="subject-metric-val">
                <strong>${cStats.completedChapters}</strong> <span style="font-size: 14px; font-weight: 500; color: var(--text-muted);">/ ${cStats.totalChapters} chapters</span>
              </div>
              <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 6px;">
                <span class="subject-metric-sub">Revisions: <strong>${cStats.totalRevisionsDone}</strong> passes</span>
                <span class="subject-date-pill" title="Latest activity date">${cStats.latestDate || 'Not started'}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Chapter Progress Matrix Table -->
        <div class="table-card">
          <div class="table-responsive">
            <table class="data-table" aria-label="Chapter progress matrix">
              <thead>
                <tr>
                  <th scope="col" style="width: 30%;">Chapter</th>
                  <th scope="col" style="width: 24%;">Lectures</th>
                  <th scope="col" style="width: 14%;">Completed on</th>
                  <th scope="col" style="width: 14%;">Revisions</th>
                  <th scope="col" style="width: 10%;">PYQs</th>
                  <th scope="col" style="width: 8%;">Status</th>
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
   * Render View 2: Lectures List
   */
  function renderLecturesView(store, container) {
    const course = store.courses.find(c => c.id === store.activeCourseId);
    if (!course) return;

    // Next Up Highlighted Banner
    const nextUp = store.getNextUnwatchedLecture(course.id);
    let nextUpHtml = '';
    if (nextUp) {
      nextUpHtml = `
        <div class="next-up-banner">
          <div class="next-up-info">
            <span class="next-up-label">Next up</span>
            <span class="next-up-title">${nextUp.video.title}</span>
            <span class="next-up-sub">${nextUp.chapter.name} · ${nextUp.video.duration}</span>
          </div>
          <button class="btn btn-primary" data-action="toggle-lecture" data-video-id="${nextUp.video.id}">
            ${ICONS.checkSm}
            <span>Mark watched</span>
          </button>
        </div>
      `;
    }

    // Filtered Chapter Groups
    const query = store.searchQuery.trim().toLowerCase();
    const filter = store.lectureFilter;

    let chaptersHtml = '';
    course.chapters.forEach(ch => {
      let vids = ch.videos.filter(v => {
        const isDone = store.isDone(v.id);
        if (filter === 'pending' && isDone) return false;
        if (filter === 'done' && !isDone) return false;
        if (query && !v.title.toLowerCase().includes(query) && !ch.name.toLowerCase().includes(query)) return false;
        return true;
      });

      if (vids.length === 0 && (query || filter !== 'all')) return;

      const st = store.chapterStats(course.id, ch.originalName || ch.name);

      let itemsHtml = vids.map(v => {
        const isDone = store.isDone(v.id);
        const num = store.constructor.extractLectureNumber(v.title);
        const numLabel = num !== 9999 ? `#${num}` : '';
        return `
          <div class="lecture-row-item">
            <input type="checkbox" class="lecture-checkbox" id="chk-lec-${v.id}" data-action="toggle-lecture" data-video-id="${v.id}" ${isDone ? 'checked' : ''} aria-label="${v.title}">
            <span class="lecture-num">${numLabel}</span>
            <label for="chk-lec-${v.id}" class="lecture-title-text ${isDone ? 'done' : ''}">${v.title}</label>
            <span class="lecture-duration-text">${v.duration}</span>
          </div>
        `;
      }).join('');

      if (vids.length === 0) {
        itemsHtml = `<div class="empty-state-card text-muted">No lectures match the current filter.</div>`;
      }

      chaptersHtml += `
        <div class="chapter-group">
          <div class="chapter-group-header">
            <div class="chapter-group-title">
              <span>${ch.name}</span>
              <span class="text-sm text-muted font-normal">(${st.completedVideos} of ${st.totalVideos} watched)</span>
            </div>
            <button class="btn btn-sm" data-action="mark-chapter-done" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}">
              ${st.isLecturesDone ? 'Unmark chapter' : 'Mark chapter done'}
            </button>
          </div>
          <div class="lecture-items-list">
            ${itemsHtml}
          </div>
        </div>
      `;
    });

    if (!chaptersHtml) {
      chaptersHtml = `<div class="table-card empty-state-card">No matching lectures found for "${store.searchQuery}".</div>`;
    }

    container.innerHTML = `
      <div class="lectures-view">
        ${nextUpHtml}

        <div class="lectures-toolbar">
          <div class="segmented-group" role="tablist" aria-label="Filter lectures">
            <button class="segmented-btn ${filter === 'all' ? 'active' : ''}" data-action="filter-lectures" data-filter="all">All</button>
            <button class="segmented-btn ${filter === 'pending' ? 'active' : ''}" data-action="filter-lectures" data-filter="pending">Pending</button>
            <button class="segmented-btn ${filter === 'done' ? 'active' : ''}" data-action="filter-lectures" data-filter="done">Watched</button>
          </div>

          <div style="display: flex; gap: var(--space-8); align-items: center; flex-wrap: wrap;">
            <button class="btn btn-sm" data-action="download-course-lectures" data-course-id="${course.id}" title="Download lecture list for ${course.name}">
              ${ICONS.fileText}
              <span>Download Lecture List</span>
            </button>
            <div class="search-input-wrapper">
              <input type="text" class="input-text" id="lecture-search-input" placeholder="Search lectures (press '/' to focus)..." value="${store.searchQuery}" aria-label="Search lectures">
            </div>
          </div>
        </div>

        <div class="lectures-container">
          ${chaptersHtml}
        </div>
      </div>
    `;
  }

  /**
   * Render View 3: Revision Plan View
   */
  function renderRevisionView(store, container) {
    const schedule = store.getRevisionSchedule(store.activeCourseId);

    function renderGroup(title, items, badgeClass) {
      if (!items || items.length === 0) {
        return `
          <div class="revision-section">
            <div class="revision-section-title">
              <span>${title}</span>
              <span class="revision-badge ${badgeClass}">0</span>
            </div>
            <div class="revision-list">
              <div class="empty-state-card">None in this list.</div>
            </div>
          </div>
        `;
      }

      let itemsHtml = items.map(item => `
        <div class="revision-item">
          <div class="revision-item-info">
            <span class="revision-chapter-title">${item.chapterName}</span>
            <div class="revision-meta">
              <span>${item.label}</span>
              <span>Due: ${item.dueDate}</span>
            </div>
          </div>
          <button class="btn btn-sm btn-mint" data-action="toggle-revision" data-course-id="${item.courseId}" data-chapter-name="${item.originalChapterName || item.chapterName}" data-rev-key="${item.revisionKey}">
            ${ICONS.checkSm}
            <span>Mark revised</span>
          </button>
        </div>
      `).join('');

      return `
        <div class="revision-section">
          <div class="revision-section-title">
            <span>${title}</span>
            <span class="revision-badge ${badgeClass}">${items.length}</span>
          </div>
          <div class="revision-list">
            ${itemsHtml}
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="revision-view">
        ${renderGroup('Overdue Revisions', schedule.overdue, 'badge-overdue')}
        ${renderGroup('Due Today', schedule.dueToday, 'badge-due-today')}
        ${renderGroup('Upcoming Revisions', schedule.upcoming, 'badge-upcoming')}
      </div>
    `;
  }

  /**
   * Targeted element updates to preserve scroll position and focus
   */
  function updateTargetedState(store) {
    // 1. Update Header 4 numbers
    const cStats = store.courseStats(store.activeCourseId);
    if (cStats) {
      const elLec = document.getElementById('header-stat-lectures');
      if (elLec) elLec.textContent = `${cStats.completedLectures} of ${cStats.totalLectures}`;

      const elHrs = document.getElementById('header-stat-hours');
      if (elHrs) elHrs.textContent = `${cStats.completedHours} of ${cStats.totalHours} hrs`;

      const elChp = document.getElementById('header-stat-chapters');
      if (elChp) elChp.textContent = `${cStats.completedChapters} of ${cStats.totalChapters}`;

      const elRev = document.getElementById('header-stat-revisions');
      if (elRev) elRev.textContent = `${cStats.totalRevisionsDone}`;
    }

    // 2. Update Sidebar overall bar & course %
    const overall = store.overallStats();
    const overallPct = document.querySelector('.overall-percent');
    if (overallPct) overallPct.textContent = `${overall.percent}%`;

    const overallFill = document.querySelector('.progress-fill');
    if (overallFill) overallFill.style.width = `${overall.percent}%`;

    const overallSub = document.querySelector('.overall-stats-sub');
    if (overallSub) {
      overallSub.textContent = `${overall.completedLectures} of ${overall.totalLectures} lectures (${overall.completedChapters} of ${overall.totalChapters} chapters)`;
    }

    // Update individual course nav percentages
    store.courses.forEach(c => {
      const item = document.querySelector(`[data-course-id="${c.id}"] .course-pct`);
      if (item) {
        const s = store.courseStats(c.id);
        item.textContent = `${s.percent}%`;
      }
    });
  }

  return {
    ICONS,
    formatShortDate,
    renderSidebar,
    renderHeader,
    renderHomeView,
    renderChaptersView,
    renderLecturesView,
    renderRevisionView,
    updateTargetedState
  };
}));
