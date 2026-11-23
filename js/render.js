/**
 * render.js - Clean, Compact & Restyled View Rendering
 * Strictly follows consolidated design tokens, 8pt spacing, and 12/14/16/20/28/36 font scale.
 * ZERO emojis. Sentence case. High contrast.
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AppRender = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {

  // Global SVG Outline Icons (Lucide-style 1.75px stroke, ZERO emoji)
  const ICONS = {
    home: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>',
    chevronLeft: '<svg class="icon-svg" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"></polyline></svg>',
    chevronRight: '<svg class="icon-svg" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"></polyline></svg>',
    chevronDown: '<svg class="icon-svg" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"></polyline></svg>',
    calendar: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>',
    download: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>',
    upload: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>',
    sun: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>',
    moon: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>',
    fileText: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>',
    close: '<svg class="icon-svg" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
    checkSm: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>',
    book: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>',
    playCircle: '<svg class="icon-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polygon points="10 8 16 12 10 16 10 8" fill="currentColor" fill-opacity="0.25"></polygon></svg>',
    flame: '<svg class="icon-svg" viewBox="0 0 24 24"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 3.5z"></path></svg>',
    quote: '<svg class="icon-svg hero-quote-icon" viewBox="0 0 24 24"><path d="M3 21c3 0 7-1 7-8V5c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v6c0 1.1.9 2 2 2h4c0 3-2 5-5 5"></path><path d="M15 21c3 0 7-1 7-8V5c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v6c0 1.1.9 2 2 2h4c0 3-2 5-5 5"></path></svg>',
    checkCircle: '<svg class="icon-svg goal-perk-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="16 9 10 15 7 12"></polyline></svg>',
    pencil: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>',
    building: '<svg class="icon-svg" viewBox="0 0 24 24"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect><line x1="9" y1="22" x2="9" y2="12"></line><line x1="15" y1="22" x2="15" y2="12"></line><line x1="9" y1="12" x2="15" y2="12"></line><line x1="8" y1="6" x2="10" y2="6"></line><line x1="14" y1="6" x2="16" y2="6"></line><line x1="8" y1="9" x2="10" y2="9"></line><line x1="14" y1="9" x2="16" y2="9"></line></svg>'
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

  // -------------------------------------------------------------------------
  // Motivational Lines & Time Greetings (Deterministic by Day + Contextual Overrides)
  // -------------------------------------------------------------------------
  const MOTIVATIONAL_LINES = [
    "One lecture today is worth more than ten plans for tomorrow.",
    "Small ticks, every day. That is how ranks are built.",
    "You do not need a perfect day. You need a day that counts.",
    "Revise what you learned; the second pass is where marks come from.",
    "Consistency beats intensity. Show up, even for an hour.",
    "Your future rank is being decided by today's study session.",
    "Finish the chapter you started. Momentum is a habit.",
    "Quiet effort now, loud results later.",
    "Every revision makes the exam a little less scary.",
    "Boring days of practice build the confident day of the exam.",
    "A blank day is only a pause. Start again today.",
    "Study like the seat at IIT Bombay is already yours to lose.",
    "Do the next tick. Then the next.",
    "GATE rewards the student who keeps going, not the one who starts loudest."
  ];

  function getMotivationalLine(store, todayStr) {
    const consistency = store.getOverallConsistencyStats ? store.getOverallConsistencyStats() : { currentStreak: 0 };
    const hour = new Date().getHours();
    const todayStatus = store.getDateStatus ? store.getDateStatus(todayStr) : 'today';

    // Context override 1: A chapter was completed today
    if (store.state && store.state.chapter_progress) {
      const anyDoneToday = Object.values(store.state.chapter_progress).some(cp => cp && cp.completed_date === todayStr);
      if (anyDoneToday) {
        return "Chapter done today. Nice. Time for its first revision soon.";
      }
    }

    // Context override 2: Current streak is 3 or more
    if (consistency && consistency.currentStreak >= 3) {
      return `${consistency.currentStreak}-day streak. Do not break the chain.`;
    }

    // Context override 3: Today has no activity yet and the hour is 18:00 or later
    if ((todayStatus === 'today' || todayStatus === 'pending') && hour >= 18) {
      return "Your day is still open until 6 AM. One lecture keeps the streak alive.";
    }

    // Deterministic per calendar day rotation (no flicker across re-renders)
    let daysSinceEpoch = 0;
    try {
      daysSinceEpoch = Math.floor(new Date(todayStr + 'T00:00:00').getTime() / 86400000);
    } catch (e) {
      daysSinceEpoch = Math.floor(Date.now() / 86400000);
    }
    const idx = Math.abs(daysSinceEpoch) % MOTIVATIONAL_LINES.length;
    return MOTIVATIONAL_LINES[idx];
  }

  function getGreeting() {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return 'Good morning';
    if (hour >= 12 && hour < 17) return 'Good afternoon';
    if (hour >= 17 && hour < 21) return 'Good evening';
    return 'Late night grind';
  }

  // -------------------------------------------------------------------------
  // Stored Goal (gate_goal_v1 strictly in localStorage)
  // -------------------------------------------------------------------------
  const DEFAULT_GOAL = {
    air: 100,
    campus: 'IIT Bombay',
    course: 'M.Tech in CSE',
    perks: [
      'M.Tech or PhD at a top IIT',
      'Proof to myself that consistency works'
    ]
  };

  function getStoredGoal() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem('gate_goal_v1');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            const perksList = (Array.isArray(parsed.perks) && parsed.perks.length > 0)
              ? parsed.perks
                  .map(p => String(p).trim())
                  .filter(p => Boolean(p) && p !== 'PSU interviews with strong GATE score' && p !== 'Research and teaching career paths' && p !== 'Stipend during M.Tech')
                  .slice(0, 5)
              : DEFAULT_GOAL.perks;
            return {
              air: (typeof parsed.air === 'number' && parsed.air > 0) ? parsed.air : (parseInt(parsed.air, 10) || DEFAULT_GOAL.air),
              campus: (typeof parsed.campus === 'string' && parsed.campus.trim()) ? parsed.campus.trim() : DEFAULT_GOAL.campus,
              course: (typeof parsed.course === 'string' && parsed.course.trim()) ? parsed.course.trim() : DEFAULT_GOAL.course,
              perks: perksList.length > 0 ? perksList : DEFAULT_GOAL.perks
            };
          }
        }
      }
    } catch (e) {
      // Fallback safely on error
    }
    return DEFAULT_GOAL;
  }

  /**
   * Render Sidebar (240px, --surface)
   */
  function renderSidebar(store, container) {
    const overall = store.overallStats();

    const coursesHtml = store.courses.map(c => {
      const cStats = store.courseStats(c.id);
      const isActive = (store.activeCourseId === c.id);
      const cleanName = c.cleanName || c.displayName || c.name.split('(')[0].trim();
      const subjectIcon = SUBJECT_ICONS[c.id] || SUBJECT_ICONS['default'];

      return `
        <button class="nav-item ${isActive ? 'active' : ''}" data-action="select-course" data-course-id="${c.id}" data-subject="${c.id}" aria-label="${cleanName}">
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
        <span class="brand-subtitle">Amit Khurana Full Syllabus</span>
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
   * Home: Section 3 (Hero Card with IIT Bombay Decoration & Countdown Ring)
   * Subject: Section 6.1
   */
  function renderHeader(store, container) {
    if (store.activeCourseId === 'home') {
      const overall = store.overallStats();
      const daysLeft = store.getDaysRemainingToExam();
      const chaptersLeft = store.getChaptersRemaining();
      const todayStr = getTodayDateStr();
      const goal = getStoredGoal();
      const greeting = getGreeting();
      const motivationalLine = getMotivationalLine(store, todayStr);

      // Journey Day N calculation
      const prepStartStr = (store.state && store.state.prep_start_date) || '2026-11-01';
      const startDate = new Date(prepStartStr + 'T00:00:00');
      const todayDate = new Date(todayStr + 'T00:00:00');
      const examDate = new Date('2028-02-02T00:00:00');

      const dayN = Math.max(1, Math.round((todayDate - startDate) / (1000 * 60 * 60 * 24)) + 1);
      const totalJourneyDays = Math.max(1, Math.round((examDate - startDate) / (1000 * 60 * 60 * 24)));
      const elapsedDays = Math.max(0, Math.min(totalJourneyDays, Math.round((todayDate - startDate) / (1000 * 60 * 60 * 24))));
      const elapsedPct = Math.min(100, Math.max(0, Math.round((elapsedDays / totalJourneyDays) * 100)));

      // 120px Circular Ring: r=48, circumference = 2 * PI * 48 = 301.59
      const circ120 = 301.59;
      const offset120 = (circ120 * (1 - elapsedPct / 100)).toFixed(2);

      const underOneYear = daysLeft < 365;
      const eyebrowText = `GATE CSE 2028 · Day ${dayN} of your journey${underOneYear ? ' · Under a year to go.' : ''}`;
      const targetAccent = goal.campus ? goal.campus : 'your best rank';

      container.innerHTML = `
        <div class="home-hero-header anim-fade-up">
          <div class="home-hero-text">
            <div class="home-eyebrow-tag">
              <span class="eyebrow-dot"></span>
              <span>${eyebrowText}</span>
            </div>
            <div class="hero-greeting">${greeting}</div>
            <h1 class="home-hero-title">Your road to <span class="hero-accent">${targetAccent}</span></h1>
            <div class="hero-quote-row">
              ${ICONS.quote}
              <span class="hero-quote-text">${motivationalLine}</span>
            </div>
            <p class="hero-progress-line">
              You have watched ${overall.completedLectures} of ${overall.totalLectures} lectures. ${chaptersLeft} chapters to go.
            </p>
            <div class="hero-actions-row">
              <button class="btn btn-secondary-hero" data-action="download-full-syllabus-txt" title="Download complete syllabus in compact text format">
                ${ICONS.download}
                <span>Download syllabus (.txt)</span>
              </button>
              <button class="btn btn-primary-hero" data-action="export-overall-excel" title="Download overall progress of all subjects in different Excel sheets">
                ${ICONS.fileText}
                <span>Export Excel (.xlsx)</span>
              </button>
            </div>
          </div>

          <div class="hero-countdown-wrap">
            <div class="circular-wrap-120" title="${elapsedDays} days done, ${daysLeft} to go (${elapsedPct}% elapsed)">
              <svg class="circular-svg-120" viewBox="0 0 120 120">
                <circle class="circle-track" cx="60" cy="60" r="48"></circle>
                <circle class="circle-meter" cx="60" cy="60" r="48" style="stroke-dasharray: ${circ120}; stroke-dashoffset: ${offset120};"></circle>
              </svg>
              <div class="countdown-center">
                <span class="countdown-num">${daysLeft}</span>
                <span class="countdown-sub">days to GATE</span>
              </div>
            </div>
            <span class="countdown-date-caption">02 Feb 2028</span>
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
   * Render Home View: Sections 4, 5, 6, 7, 8, 9
   */
  function renderHomeView(store, container) {
    const overall = store.overallStats();
    const daysLeft = store.getDaysRemainingToExam();
    const chaptersLeft = store.getChaptersRemaining();
    const consistency = store.getOverallConsistencyStats();
    const curYear = store.calendarYear || 2026;
    const curMonth = (typeof store.calendarMonth === 'number') ? store.calendarMonth : (new Date()).getMonth();
    const goal = getStoredGoal();

    // -----------------------------------------------------------------
    // Consistency Calendar Data Preparation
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
    // Overall Syllabus Trajectory Segments & Legend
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
    // Revision and PYQ Progress Carousel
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
    // 96px Ring: r=40, circumference = 2 * PI * 40 = 251.33
    const circ96 = 251.33;
    const offset96 = (circ96 * (1 - activeSt.percent / 100)).toFixed(2);

    const revTabsHtml = revConfigs.map((cfg, idx) => `
      <button class="rev-tab-chip ${idx === activeRevIdx ? 'active' : ''}" data-action="select-rev-tile" data-rev-idx="${idx}">
        ${cfg.label}
      </button>
    `).join('');

    const revPagerDotsHtml = revConfigs.map((cfg, idx) => `
      <span class="rev-pager-dot ${idx === activeRevIdx ? 'active' : ''}"></span>
    `).join('');

    const revCarouselHtml = `
      <div class="rev-carousel-card">
        <div class="rev-carousel-top">
          <div>
            <span class="section-heading">Revisions & PYQs</span>
            <span class="text-sm text-muted" style="margin-left: 8px;">Across all ${revStats.totalChapters} syllabus chapters</span>
          </div>
          <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 2px;">
            <div class="rev-tabs-bar" role="tablist" aria-label="Select revision pass">
              ${revTabsHtml}
            </div>
            <div class="rev-pager-dots">
              ${revPagerDotsHtml}
            </div>
          </div>
        </div>

        <div class="rev-carousel-body">
          <button class="rev-side-nav-btn" data-action="prev-rev-tile" aria-label="Previous revision pass">
            ${ICONS.chevronLeft}
          </button>

          <div class="rev-active-content">
            <div class="circular-wrap-96">
              <svg class="circular-svg-96" viewBox="0 0 96 96">
                <circle class="circle-track-96" cx="48" cy="48" r="40"></circle>
                <circle class="circle-meter-96" cx="48" cy="48" r="40" style="stroke-dasharray: ${circ96}; stroke-dashoffset: ${offset96};"></circle>
              </svg>
              <div class="circular-val-96">${activeSt.percent}%</div>
            </div>

            <div class="rev-active-info">
              <div class="rev-active-title-row">
                <span class="rev-active-name">${activeCfg.title}</span>
                <span class="rev-tile-badge">${activeSt.count} of ${revStats.totalChapters} chapters</span>
              </div>
              <div class="rev-active-sub">
                <strong>${activeSt.count}</strong> chapters completed · <strong>${revStats.totalChapters - activeSt.count}</strong> to go
              </div>
              <div class="rev-active-stepper-label">
                Pass ${activeRevIdx + 1} of 6 · Click side buttons or tabs to cycle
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
    // Your Subjects (2x2 Grid)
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

    // Perks list HTML
    const perksHtml = (goal.perks || []).map(p => `
      <div class="goal-perk-item">
        ${ICONS.checkCircle}
        <span>${p}</span>
      </div>
    `).join('');

    // Assembly of Home Dashboard
    container.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: var(--space-24);">

        <!-- Section 4: Stats Strip (1 Card, 4 Cells with Leading Icon Tiles & Mini Bar) -->
        <div class="stats-strip anim-fade-up anim-stagger-1">
          <div class="stats-cell cell-countdown">
            <div class="stats-cell-icon">
              ${ICONS.calendar}
            </div>
            <div class="stats-cell-text">
              <span class="stats-cell-num">${daysLeft} days left</span>
              <span class="stats-cell-lbl">Target: 02 Feb 2028</span>
            </div>
          </div>
          <div class="stats-cell">
            <div class="stats-cell-icon">
              ${ICONS.book}
            </div>
            <div class="stats-cell-text">
              <span class="stats-cell-num">${chaptersLeft} left of ${overall.totalChapters}</span>
              <span class="stats-cell-lbl">${overall.completedChapters} done (${overall.totalChapters > 0 ? Math.round((overall.completedChapters / overall.totalChapters) * 100) : 0}%)</span>
            </div>
          </div>
          <div class="stats-cell">
            <div class="stats-cell-icon">
              ${ICONS.playCircle}
            </div>
            <div class="stats-cell-text">
              <span class="stats-cell-num">${overall.totalLectures - overall.completedLectures} left of ${overall.totalLectures}</span>
              <span class="stats-cell-lbl">${overall.completedLectures} done (${overall.percent}%) · ${overall.completedHours}h of ${overall.totalHours}h</span>
              <div class="stats-mini-bar">
                <div class="stats-mini-bar-fill" style="width: ${overall.percent}%;"></div>
              </div>
            </div>
          </div>
          <div class="stats-cell">
            <div class="stats-cell-icon">
              ${ICONS.flame}
            </div>
            <div class="stats-cell-text">
              <span class="stats-cell-num">${consistency.totalActive} active days</span>
              <span class="stats-cell-lbl">Longest streak ${consistency.longestStreak} days · Current ${consistency.currentStreak}</span>
            </div>
          </div>
        </div>

        <!-- Section 5: "My Goal" Card (Additive Block, 3 Columns on Desktop) -->
        <div class="goal-card anim-fade-up anim-stagger-2">
          <button class="goal-card-edit-btn" data-action="open-goal-editor" title="Edit your goal" aria-label="Edit goal">
            ${ICONS.pencil}
          </button>

          <!-- Col 1: Target Rank -->
          <div class="goal-col-rank">
            <span class="goal-label">Target rank</span>
            <span class="goal-rank-pill">AIR ${goal.air}</span>
            <span class="goal-caption">All India Rank goal</span>
          </div>

          <!-- Col 2: Dream Campus -->
          <div class="goal-col-campus">
            <img src="assets/hero-iitb.jpg" class="goal-campus-thumb" alt="" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';">
            <div class="goal-campus-fallback" style="display:none;" aria-hidden="true">
              ${ICONS.building}
            </div>
            <div class="goal-campus-info">
              <span class="goal-label">Dream campus</span>
              <span class="goal-campus-name">${goal.campus}</span>
              <span class="goal-caption">${goal.course}</span>
            </div>
          </div>

          <!-- Col 3: Why it is worth it -->
          <div class="goal-col-perks">
            <span class="goal-label">Why it is worth it</span>
            <div class="goal-perks-list">
              ${perksHtml}
            </div>
          </div>
        </div>

        <!-- Section 6: Parallel Grid (Calendar + Revisions Carousel) -->
        <div class="home-parallel-grid anim-fade-up anim-stagger-3">

          <!-- Consistency Calendar Card -->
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

            <div class="calendar-legend-row">
              <span class="cal-legend-item"><span class="cal-legend-dot dot-exam"></span>Exam</span>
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

          <!-- Revision & PYQ Progress Card -->
          ${revCarouselHtml}

        </div>

        <!-- Section 8: Overall Syllabus Trajectory Card -->
        <div class="trajectory-card anim-fade-up anim-stagger-4">
          <div class="trajectory-header">
            <div class="trajectory-title-wrap">
              <span class="section-heading">Overall syllabus trajectory</span>
              <span class="text-sm text-muted">${overall.completedLectures} of ${overall.totalLectures} lectures watched</span>
            </div>
            <span class="percent-pill">${overall.percent}% done</span>
          </div>

          <div class="segmented-bar" role="progressbar" aria-valuenow="${overall.percent}" aria-valuemin="0" aria-valuemax="100">
            ${trajectorySegmentsHtml || `<div class="bar-segment" style="width: 0%;"></div>`}
          </div>

          <div class="trajectory-ticks-row" aria-hidden="true">
            <span class="trajectory-tick" style="left: 25%;">25%</span>
            <span class="trajectory-tick" style="left: 50%;">50%</span>
            <span class="trajectory-tick" style="left: 75%;">75%</span>
          </div>

          <div class="trajectory-legend">
            ${trajectoryLegendHtml}
          </div>

          <div class="trajectory-footer-dual">
            <span>Completed <strong>${overall.completedHours} hrs</strong> · ${overall.completedLectures} lectures</span>
            <span>Remaining <strong>${(overall.totalHours - overall.completedHours).toFixed(1)} hrs</strong> · ${overall.totalLectures - overall.completedLectures} lectures</span>
          </div>
        </div>

        <!-- Section 9: Your Subjects (2x2 Grid) -->
        <div style="display: flex; flex-direction: column; gap: var(--space-12);" class="anim-fade-up anim-stagger-5">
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
   * Render Subject Page: Section 10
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

        <!-- Progress Strip (1 Card, 3 Cells with Dividers) -->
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

        <!-- Chapters Table Card -->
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
   * Render Goal Editor Modal Dialog
   */
  function renderGoalModal(goal, container) {
    if (!container) return;
    const currentGoal = goal || getStoredGoal();
    const perksText = (currentGoal.perks || []).join('\n');

    container.innerHTML = `
      <div class="modal-backdrop" data-action="close-modal">
        <div class="modal-card" onclick="event.stopPropagation()">
          <div class="modal-header">
            <span class="modal-title">Edit your goal</span>
            <button class="modal-close-btn" data-action="close-modal" aria-label="Close dialog">
              ${ICONS.close}
            </button>
          </div>
          <div class="modal-body" style="display: flex; flex-direction: column; gap: var(--space-16);">
            <div>
              <label for="goal-air-input" class="text-sm font-semibold" style="display: block; margin-bottom: 6px;">Target AIR (1 to 9999)</label>
              <input type="number" id="goal-air-input" min="1" max="9999" value="${currentGoal.air}" class="input-text">
            </div>
            <div>
              <label for="goal-campus-input" class="text-sm font-semibold" style="display: block; margin-bottom: 6px;">Dream campus</label>
              <input type="text" id="goal-campus-input" maxlength="60" value="${currentGoal.campus}" class="input-text" placeholder="e.g. IIT Bombay">
            </div>
            <div>
              <label for="goal-course-input" class="text-sm font-semibold" style="display: block; margin-bottom: 6px;">Target programme</label>
              <input type="text" id="goal-course-input" maxlength="60" value="${currentGoal.course}" class="input-text" placeholder="e.g. M.Tech in CSE">
            </div>
            <div>
              <label for="goal-perks-input" class="text-sm font-semibold" style="display: block; margin-bottom: 6px;">Why it is worth it (up to 5 perks, one per line)</label>
              <textarea id="goal-perks-input" rows="5" class="input-text" placeholder="Enter one perk per line (max 5 lines)...">${perksText}</textarea>
            </div>
          </div>
          <div class="modal-footer" style="display: flex; justify-content: flex-end; gap: var(--space-8); border-top: 1px solid var(--border); padding-top: var(--space-12);">
            <button class="btn" data-action="close-modal">Cancel</button>
            <button class="btn btn-primary" data-action="save-goal">Save goal</button>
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
    getStoredGoal,
    DEFAULT_GOAL,
    renderSidebar,
    renderHeader,
    renderHomeView,
    renderChaptersView,
    renderGoalModal,
    updateTargetedState
  };
}));
