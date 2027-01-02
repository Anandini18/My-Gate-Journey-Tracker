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
    sunrise: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v6m0 0l-2-2m2 2l2-2M4.93 10.93l1.41 1.41M19.07 10.93l-1.41 1.41M2 18h20M7 18a5 5 0 0 1 10 0"/></svg>',
    sunset: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 10V4m0 6l-2-2m2 2l2-2M4.93 10.93l1.41 1.41M19.07 10.93l-1.41 1.41M2 18h20M7 18a5 5 0 0 1 10 0"/></svg>',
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
    building: '<svg class="icon-svg" viewBox="0 0 24 24"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect><line x1="9" y1="22" x2="9" y2="12"></line><line x1="15" y1="22" x2="15" y2="12"></line><line x1="9" y1="12" x2="15" y2="12"></line><line x1="8" y1="6" x2="10" y2="6"></line><line x1="14" y1="6" x2="16" y2="6"></line><line x1="8" y1="9" x2="10" y2="9"></line><line x1="14" y1="9" x2="16" y2="9"></line></svg>',
    copy: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>',
    search: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>',
    target: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg>',
    trending: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>',
    clock: '<svg class="icon-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>',
    help: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>',
    alert: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>',
    trophy: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path><path d="M4 22h16"></path><path d="M10 14.66V17c0 .55-.45 1-1 1H8c-.55 0-1 .45-1 1v1h10v-1c0-.55-.45-1-1-1h-1c-.55 0-1-.45-1-1v-2.34"></path><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"></path></svg>',
    star: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>',
    rotate: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>',
    bell: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>',
    bellOff: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><path d="M13.73 21a2 2 0 0 1-3.46 0"></path><path d="M18.63 13A17.89 17.89 0 0 1 18 8"></path><path d="M6.26 6.26A5.86 5.86 0 0 0 6 8c0 7-3 9-3 9h14"></path><path d="M18 8a6 6 0 0 0-9.33-5"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>',
    shield: '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>',
    listCalendar: '<svg class="icon-svg icon-list-calendar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="3" ry="3"></rect><line x1="16" y1="2" x2="16" y2="5"></line><line x1="8" y1="2" x2="8" y2="5"></line><line x1="3" y1="9" x2="21" y2="9"></line><circle cx="7" cy="13" r="0.8" fill="currentColor"></circle><line x1="10" y1="13" x2="17" y2="13"></line><circle cx="7" cy="17" r="0.8" fill="currentColor"></circle><line x1="10" y1="17" x2="17" y2="17"></line></svg>'
  };

  // Pure outlined Lucide-style 1.75px stroke subject icons (ZERO fill, themed by subject)
  const SUBJECT_ICONS = {
    '5': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="2.5"></circle><circle cx="18" cy="6" r="2.5"></circle><circle cx="18" cy="18" r="2.5"></circle><circle cx="6" cy="18" r="2.5"></circle><line x1="8.5" y1="6" x2="15.5" y2="6"></line><line x1="18" y1="8.5" x2="18" y2="15.5"></line><line x1="15.5" y1="18" x2="8.5" y2="18"></line><line x1="6" y1="15.5" x2="6" y2="8.5"></line><line x1="7.8" y1="7.8" x2="16.2" y2="16.2"></line></svg>',
    '45': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="2.5"></circle><circle cx="6" cy="14" r="2.5"></circle><circle cx="18" cy="14" r="2.5"></circle><line x1="10.2" y1="7.1" x2="7.8" y2="11.9"></line><line x1="13.8" y1="7.1" x2="16.2" y2="11.9"></line><line x1="4.5" y1="16.5" x2="3" y2="19.5"></line><line x1="7.5" y1="16.5" x2="9" y2="19.5"></line><line x1="16.5" y1="16.5" x2="15" y2="19.5"></line><line x1="19.5" y1="16.5" x2="21" y2="19.5"></line></svg>',
    '35': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12h4"></path><polyline points="4.5 10 6.5 12 4.5 14"></polyline><circle cx="9" cy="12" r="3"></circle><circle cx="18" cy="12" r="3.5"></circle><circle cx="18" cy="12" r="2"></circle><path d="M9.8 9.2 C12 6.5, 15 6.5, 17.2 8.8"></path><polyline points="15.5 7.5 17.2 8.8 15.5 9.5"></polyline><path d="M17.2 15.2 C15 17.5, 12 17.5, 9.8 15.2"></path><polyline points="11.5 16.5 9.8 15.2 11.5 14.5"></polyline></svg>',
    '74': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="4" r="1.75"></circle><path d="M10.7 5.5L4 20"></path><path d="M13.3 5.5L20 20"></path><path d="M7 14.5 A7 7 0 0 1 17 14.5"></path><line x1="12" y1="12.5" x2="12" y2="14.5"></line></svg>',
    '36': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="16" rx="2"></rect><line x1="9" y1="9" x2="9" y2="15"></line><line x1="15" y1="9" x2="15" y2="15"></line><line x1="9" y1="12" x2="15" y2="12"></line><line x1="1" y1="8" x2="5" y2="8"></line><line x1="1" y1="12" x2="5" y2="12"></line><line x1="1" y1="16" x2="5" y2="16"></line><line x1="19" y1="8" x2="23" y2="8"></line><line x1="19" y1="12" x2="23" y2="12"></line><line x1="19" y1="16" x2="23" y2="16"></line></svg>',
    '37': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="6" rx="1.5"></rect><rect x="2" y="16" width="6" height="6" rx="1.5"></rect><rect x="16" y="16" width="6" height="6" rx="1.5"></rect><line x1="12" y1="8" x2="12" y2="12"></line><line x1="5" y1="16" x2="5" y2="12"></line><line x1="19" y1="16" x2="19" y2="12"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>',
    '38': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"></rect><polyline points="7 8 11 12 7 16"></polyline><line x1="13" y1="16" x2="17" y2="16"></line></svg>',
    '67': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>',
    '86': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline><line x1="14" y1="4" x2="10" y2="20"></line></svg>',
    '118': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"></rect><rect x="9" y="9" width="6" height="6" rx="1"></rect><line x1="9" y1="1" x2="9" y2="4"></line><line x1="15" y1="1" x2="15" y2="4"></line><line x1="9" y1="20" x2="9" y2="23"></line><line x1="15" y1="20" x2="15" y2="23"></line><line x1="20" y1="9" x2="23" y2="9"></line><line x1="20" y1="15" x2="23" y2="15"></line><line x1="1" y1="9" x2="4" y2="9"></line><line x1="1" y1="15" x2="4" y2="15"></line></svg>',
    '141': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 4H5v2l7 6-7 6v2h14"></path><line x1="15" y1="10" x2="19" y2="10"></line></svg>',
    'default': '<svg class="subject-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path><line x1="8" y1="6" x2="16" y2="6"></line><line x1="8" y1="10" x2="14" y2="10"></line></svg>'
  };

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
    if (dateStr === 'retroactive') return 'Already earned';
    const parts = String(dateStr).slice(0, 10).split('-');
    if (parts.length < 3) return dateStr;
    const monthIdx = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    return `${day} ${MONTH_SHORT[monthIdx] || ''}`.trim();
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function getEffectiveStudyDate(now) {
    const appState = (typeof window !== 'undefined' && window.AppState) || (typeof root !== 'undefined' && root.AppState) || null;
    const d = now ? new Date(now) : (appState && typeof appState.getNowDate === 'function' ? appState.getNowDate() : new Date());
    if (d.getHours() < 5) {
      d.setDate(d.getDate() - 1);
    }
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function getTodayDateStr(dateInput) {
    const appState = (typeof window !== 'undefined' && window.AppState) || (typeof root !== 'undefined' && root.AppState) || null;
    if (appState && typeof appState.getLocalDateString === 'function') {
      return appState.getLocalDateString(dateInput);
    }
    if (dateInput === undefined) {
      return getEffectiveStudyDate();
    }
    const d = new Date(dateInput);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function getAppDayDateStr(dateInput) {
    const appState = (typeof window !== 'undefined' && window.AppState) || (typeof root !== 'undefined' && root.AppState) || null;
    if (appState && typeof appState.getAppDayDateString === 'function') {
      return appState.getAppDayDateString(dateInput);
    }
    const d = dateInput !== undefined
      ? new Date(dateInput)
      : (appState && typeof appState.getNowDate === 'function' ? appState.getNowDate() : new Date());
    if (dateInput === undefined && d.getHours() < 6) {
      d.setDate(d.getDate() - 1);
    }
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // -------------------------------------------------------------------------
  // Time-Based Greeting Buckets & Rotating Secondary Phrases
  // -------------------------------------------------------------------------
  const GREETING_CONFIG = {
    buckets: [
      {
        id: 'morning',
        startHour: 5,
        endHour: 12,
        title: 'Good morning',
        atmClass: 'time-dawn',
        phrases: [
          'Start with your highest focus subject.',
          'A fresh day to make every concept count.',
          'Early momentum carries the entire day.',
          'Set the pace with a solid morning block.'
        ]
      },
      {
        id: 'afternoon',
        startHour: 12,
        endHour: 17,
        title: 'Good afternoon',
        atmClass: 'time-day',
        phrases: [
          'Power through the midday session.',
          'Consistent problem solving builds mastery.',
          'Stay sharp; precision beats haste.',
          'Keep your rhythm steady this afternoon.'
        ]
      },
      {
        id: 'evening',
        startHour: 17,
        endHour: 21,
        title: 'Good evening',
        atmClass: 'time-dusk',
        phrases: [
          'Review what you learned today.',
          'Close the loops on today\'s chapters.',
          'Consolidate your notes and revision formulas.',
          'Even forty focused minutes make a difference.'
        ]
      },
      {
        id: 'night',
        startHour: 21,
        endHour: 5,
        title: 'Good night',
        atmClass: 'time-night',
        phrases: [
          'Quiet hours bring deep, undisturbed focus.',
          'One clean concept before winding down.',
          'Rest well to cement today\'s learning.',
          'Late hours reward patient, methodical study.'
        ]
      }
    ]
  };

  function getGreetingData(dateInput) {
    let d = dateInput ? new Date(dateInput) : new Date();
    if (typeof window !== 'undefined' && window.location && window.location.search) {
      const match = window.location.search.match(/[?&]now=([^&]+)/);
      if (match && match[1]) {
        const pd = new Date(decodeURIComponent(match[1]));
        if (!isNaN(pd.getTime())) d = pd;
      }
    }
    const hour = d.getHours();
    let bucket;
    if (hour >= 5 && hour < 12) {
      bucket = GREETING_CONFIG.buckets[0];
    } else if (hour >= 12 && hour < 17) {
      bucket = GREETING_CONFIG.buckets[1];
    } else if (hour >= 17 && hour < 21) {
      bucket = GREETING_CONFIG.buckets[2];
    } else {
      bucket = GREETING_CONFIG.buckets[3];
    }

    const effectiveDateStr = getEffectiveStudyDate(d);
    let dayNum = 0;
    try {
      dayNum = Math.floor(new Date(effectiveDateStr + 'T00:00:00').getTime() / 86400000);
    } catch (e) {
      dayNum = Math.floor(d.getTime() / 86400000);
    }
    const phraseIndex = Math.abs(dayNum) % bucket.phrases.length;

    return {
      bucketId: bucket.id,
      title: bucket.title,
      atmClass: bucket.atmClass,
      phrase: bucket.phrases[phraseIndex]
    };
  }

  function getDailyQuote(daysLeftToGate, activeSubjectId, activeChapterName, activeLectureTitle) {
    const topicResolver = (typeof window !== 'undefined' && typeof window.getSubjectTopicQuote === 'function')
      ? window.getSubjectTopicQuote
      : (typeof root.getSubjectTopicQuote === 'function' ? root.getSubjectTopicQuote : null);
    const subjKey = activeSubjectId != null ? String(activeSubjectId) : '';
    if (subjKey && topicResolver) {
      const resolved = topicResolver(subjKey, activeChapterName, activeLectureTitle, daysLeftToGate);
      if (resolved && resolved.text) return resolved;
    }

    const subjectQuotesMap = (typeof window !== 'undefined' && window.GATE_SUBJECT_QUOTES)
      ? window.GATE_SUBJECT_QUOTES
      : (root.GATE_SUBJECT_QUOTES || null);
    if (subjKey && subjectQuotesMap && subjectQuotesMap[subjKey] && Array.isArray(subjectQuotesMap[subjKey].quotes) && subjectQuotesMap[subjKey].quotes.length > 0) {
      const subjQuotes = subjectQuotesMap[subjKey].quotes;
      const daySeed = Math.max(0, 436 - (parseInt(daysLeftToGate, 10) || 0));
      const idx = daySeed % subjQuotes.length;
      return subjQuotes[idx] || subjQuotes[0];
    }

    const quotes = (typeof window !== 'undefined' && window.GATE_QUOTES) ? window.GATE_QUOTES : (root.GATE_QUOTES || []);
    if (!quotes || quotes.length === 0) {
      return {
        id: 0,
        text: 'Consistency beats intensity. Show up, even for an hour.',
        author: '',
        tag: 'habit'
      };
    }
    const totalQuotes = quotes.length;
    const quoteIndex = Math.max(0, Math.min(totalQuotes - 1, totalQuotes - daysLeftToGate));
    return quotes[quoteIndex] || quotes[0];
  }

  function getHeroQuote(daysLeftToGate) {
    const heroQuotes = (typeof window !== 'undefined' && window.GATE_HERO_QUOTES) ? window.GATE_HERO_QUOTES : (root.GATE_HERO_QUOTES || []);
    if (!heroQuotes || heroQuotes.length === 0) {
      return getDailyQuote(daysLeftToGate);
    }
    const dayIndex = Math.max(0, 436 - (parseInt(daysLeftToGate, 10) || 0));
    const idx = dayIndex % heroQuotes.length;
    return heroQuotes[idx] || heroQuotes[0];
  }

  /**
   * Returns current Indian Standard Time (IST) time and formatted date
   */
  function getISTDateTime() {
    const now = new Date();
    try {
      const timeFormatter = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
      const dateFormatter = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
      const parts = timeFormatter.formatToParts ? timeFormatter.formatToParts(now) : null;
      let hours = '00', minutes = '00', seconds = '00';
      if (parts) {
        parts.forEach(p => {
          if (p.type === 'hour') hours = p.value;
          if (p.type === 'minute') minutes = p.value;
          if (p.type === 'second') seconds = p.value;
        });
      } else {
        const timeStr = timeFormatter.format(now);
        const [h, m, s] = timeStr.split(':');
        hours = h || '00'; minutes = m || '00'; seconds = s || '00';
      }
      return {
        hours,
        minutes,
        seconds,
        time: `${hours}:${minutes}:${seconds}`,
        date: dateFormatter.format(now).replace(/,/g, '')
      };
    } catch (e) {
      const pad = n => String(n).padStart(2, '0');
      const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
      const ist = new Date(utc + (3600000 * 5.5));
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const hours = pad(ist.getHours());
      const minutes = pad(ist.getMinutes());
      const seconds = pad(ist.getSeconds());
      return {
        hours,
        minutes,
        seconds,
        time: `${hours}:${minutes}:${seconds}`,
        date: `${days[ist.getDay()]} ${pad(ist.getDate())} ${months[ist.getMonth()]} ${ist.getFullYear()}`
      };
    }
  }

  /**
   * 500 Unique Daily Gradients Engine for Home Page (Golden-Angle Non-Repeating)
   * Strictly for the Home page. All other pages remain unchanged.
   * Advances daily at 12:00 AM (midnight).
   */
  function getDailyGradientInfo(store, dateStrOverride) {
    const gradientsLib = (typeof window !== 'undefined' && window.GATE_GRADIENTS) ? window.GATE_GRADIENTS : (root.GATE_GRADIENTS || null);
    if (!gradientsLib || !gradientsLib.getDailyGradient) {
      return null;
    }
    const prepStartStr = (store && store.state && store.state.prep_start_date) || '2026-11-01';
    const startDate = new Date(prepStartStr + 'T00:00:00');
    const todayStr = (typeof dateStrOverride === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateStrOverride))
      ? dateStrOverride
      : getAppDayDateStr();
    const todayDate = new Date(todayStr + 'T00:00:00');
    const dayN = Math.max(1, Math.round((todayDate - startDate) / (1000 * 60 * 60 * 24)) + 1);

    const themeIdx = Math.max(0, dayN - 1);
    const gradTheme = gradientsLib.getDailyGradient(themeIdx);
    if (!gradTheme) return null;

    const isDark = (store && store.theme === 'dark') || (typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'dark');
    const altTheme = (typeof gradientsLib.getAlternateGradient === 'function'
      ? gradientsLib.getAlternateGradient(themeIdx)
      : gradientsLib.getDailyGradient(themeIdx + 1)) || gradTheme;
    const altPri = isDark ? altTheme.priDark : altTheme.priLight;
    return {
      theme: gradTheme,
      dayN,
      index: themeIdx,
      gradient: isDark ? gradTheme.gradientDark : gradTheme.gradientLight,
      pri: isDark ? gradTheme.priDark : gradTheme.priLight,
      on: isDark ? gradTheme.onDark : gradTheme.onLight,
      ink: isDark ? gradTheme.inkDark : gradTheme.inkLight,
      tint: isDark ? gradTheme.tintDark : gradTheme.tintLight,
      line: isDark ? gradTheme.lineDark : gradTheme.lineLight,
      imp: altPri
    };
  }

  function getEffectiveLevelInfo(store) {
    const winsEngine = (typeof window !== 'undefined' && (window.GATE_WINS_ENGINE || window.WinsEngine)) || null;
    if (winsEngine && store) {
      const winsMap = (store.getWins ? store.getWins() : (store.state && store.state.wins)) || {};
      const xp = winsEngine.computeTotalXp(winsMap);
      const lvl = winsEngine.getLevel(xp);
      if (lvl) return lvl;
    }
    return { level: 1, title: 'Novice Aspirant' };
  }

  function updateGreetingOnly(store, container) {
    if (!container) return;
    const greetingData = getGreetingData();
    const userName = (store && typeof store.getUserName === 'function') ? store.getUserName() : '';
    const displayName = (userName && userName !== 'Nandini') ? escapeHtml(userName) : 'Nandini :)';
    const heroLvl = getEffectiveLevelInfo(store);
    const heroLevelLabel = `Lv ${heroLvl.level} · ${heroLvl.title}`;

    const todIconMap = {
      morning: ICONS.sunrise || ICONS.sun,
      afternoon: ICONS.sun,
      evening: ICONS.sunset || ICONS.sun,
      night: ICONS.moon
    };
    const todIcon = todIconMap[greetingData.bucketId] || ICONS.sun;

    container.innerHTML = `
      <div class="hero-greeting-line1">
        <span class="greeting-tod-icon-wrap" aria-hidden="true">${todIcon}</span>
        <span class="hero-greeting-word">${greetingData.title}, <span class="hero-greeting-name">${displayName}</span></span>
        <span class="greeting-title-badge" title="Level ${heroLvl.level}: ${escapeHtml(heroLvl.title)}">
          <span class="title-glyph" aria-hidden="true">★</span>
          <span>${escapeHtml(heroLevelLabel)}</span>
        </span>
        <button class="btn-icon-ghost btn-edit-name" data-action="open-name-modal" title="Edit your name" aria-label="Edit name">
          ${ICONS.pencil}
        </button>
      </div>
      <div class="hero-greeting-line2">
        <span class="hero-greeting-sub">${greetingData.phrase}</span>
      </div>
    `;

    const heroHeader = container.closest('.home-hero-header');
    if (heroHeader) {
      ['time-dawn', 'time-day', 'time-dusk', 'time-night'].forEach(c => heroHeader.classList.remove(c));
      heroHeader.classList.add(greetingData.atmClass);
    }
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
        const uid = window.GATE_ACTIVE_USER_ID ? String(window.GATE_ACTIVE_USER_ID) : '';
        const goalKey = uid ? `gate_goal_v1::${uid}` : 'gate_goal_v1';
        const raw = window.localStorage.getItem(goalKey);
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
      // Fallback safely
    }
    return DEFAULT_GOAL;
  }

  function applyDailyThemeVars(gradInfo, extraTargets) {
    if (!gradInfo) return;
    const targets = [];
    if (typeof document !== 'undefined') {
      if (document.documentElement) targets.push(document.documentElement);
      const paneHome = document.getElementById('pane-home');
      if (paneHome) targets.push(paneHome);
      const paneFocus = document.getElementById('pane-focus');
      if (paneFocus) targets.push(paneFocus);
      const paneApt = document.getElementById('pane-aptitude');
      if (paneApt) targets.push(paneApt);
      const paneDaily = document.getElementById('pane-daily');
      if (paneDaily) targets.push(paneDaily);
      const paneGrowth = document.getElementById('pane-growth');
      if (paneGrowth) targets.push(paneGrowth);
    }
    if (Array.isArray(extraTargets)) {
      extraTargets.forEach(el => {
        if (el && !targets.includes(el)) targets.push(el);
      });
    }
    targets.forEach(el => {
      el.style.setProperty('--home-pri', gradInfo.pri);
      el.style.setProperty('--home-on', gradInfo.on);
      el.style.setProperty('--home-ink', gradInfo.ink);
      el.style.setProperty('--home-tint', gradInfo.tint);
      el.style.setProperty('--home-line', gradInfo.line);
      el.style.setProperty('--home-grad', gradInfo.gradient);
      if (gradInfo.imp) {
        el.style.setProperty('--home-imp', gradInfo.imp);
        el.style.setProperty('--home-alt', gradInfo.imp);
      }
    });
  }

  let _sbSummitInitDone = false;
  let _sbSummitLastPct = null;

  function formatCleanDisplayName(store) {
    const raw = (store && typeof store.getUserName === 'function') ? String(store.getUserName() || '') : '';
    const cleaned = raw.replace(/:\)/g, '').replace(/\s+/g, ' ').trim();
    return cleaned || 'Nandini';
  }

  function getSummitNextCampText(done, total, name) {
    if (!total || total <= 0) return 'Add lectures to begin the climb';
    const ratio = done / total;
    if (ratio >= 1 || done >= total) return `Summit reached, ${name}`;
    const camps = [25, 50, 75, 100];
    let nextCamp = 100;
    for (let i = 0; i < camps.length; i++) {
      if (ratio < camps[i] / 100) { nextCamp = camps[i]; break; }
    }
    const needed = Math.max(1, Math.ceil((total * nextCamp) / 100) - done);
    const unit = needed === 1 ? 'lecture' : 'lectures';
    if (nextCamp === 100) return `${needed} ${unit} to the summit`;
    return `${needed} ${unit} to the ${nextCamp}% camp`;
  }

  function hydrateSummitTrail(container, done, total, pct, isFirstMount, prevPct) {
    const svg = container.querySelector('.sb-summit-trail-svg');
    if (!svg) return;
    const basePath = svg.querySelector('.sb-summit-path-base');
    const progPath = svg.querySelector('.sb-summit-path-prog');
    const markerG = svg.querySelector('.sb-summit-marker');
    if (!basePath || !progPath || !markerG || typeof basePath.getTotalLength !== 'function') return;

    const totalLen = basePath.getTotalLength();
    if (!Number.isFinite(totalLen) || totalLen <= 0) return;

    // Place 25%, 50%, 75% tent camps accurately on the trail using getPointAtLength()
    const ratio = total > 0 ? done / total : 0;
    const campNodes = [25, 50, 75].map((camp) => {
      const tent = svg.querySelector(`.sb-summit-camp[data-camp="${camp}"]`);
      if (!tent) return null;
      const pt = basePath.getPointAtLength(totalLen * (camp / 100));
      tent.setAttribute('transform', `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)})`);
      tent.classList.toggle('is-reached', total > 0 && ratio >= camp / 100);
      return { camp, tent };
    }).filter(Boolean);

    const setAtPct = (p) => {
      const clamped = Math.max(0, Math.min(100, Number(p) || 0));
      progPath.setAttribute('stroke-dasharray', `${clamped.toFixed(2)} 100`);
      const pt = basePath.getPointAtLength(totalLen * (clamped / 100));
      markerG.setAttribute('transform', `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)})`);
      // Hide a camp's tent while the marker is within 6 points so they never overlap
      campNodes.forEach(({ camp, tent }) => {
        tent.classList.toggle('is-hidden', Math.abs(clamped - camp) <= 6);
      });
    };

    const reduceMotion = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fromPct = isFirstMount ? 0 : (typeof prevPct === 'number' ? prevPct : pct);
    const shouldAnimate = !reduceMotion && (isFirstMount || fromPct !== pct);

    if (!shouldAnimate) {
      setAtPct(pct);
      return;
    }

    setAtPct(fromPct);
    const duration = isFirstMount ? 800 : 520;
    const startTs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    const tick = (nowTs) => {
      const elapsed = nowTs - startTs;
      const t = Math.min(1, Math.max(0, elapsed / duration));
      const eased = 1 - Math.pow(1 - t, 3);
      setAtPct(fromPct + (pct - fromPct) * eased);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /**
   * Render Sidebar (240px default / 68px collapsed)
   */
  function renderSidebar(store, container) {
    const gradInfo = getDailyGradientInfo(store);
    applyDailyThemeVars(gradInfo, [container]);

    const overall = (store && typeof store.overallStats === 'function' ? store.overallStats() : null) || {};
    const totalLecs = Number(overall.totalLectures) || 0;
    const doneLecs = Math.min(totalLecs || 0, Number(overall.completedLectures) || 0);
    const totalCh = Number(overall.totalChapters) || 0;
    const doneCh = Number(overall.completedChapters) || 0;
    const safePct = totalLecs > 0
      ? Math.max(0, Math.min(100, Number.isFinite(Number(overall.percent)) ? Math.round(Number(overall.percent)) : Math.round((doneLecs / totalLecs) * 100)))
      : 0;
    const journeyDay = (gradInfo && Number(gradInfo.dayN) > 0) ? Number(gradInfo.dayN) : 1;
    const cleanName = formatCleanDisplayName(store);
    const isFirstMount = !_sbSummitInitDone;
    const prevPct = _sbSummitLastPct;
    const daysLeft = store.getDaysRemainingToExam();
    const consistency = store.getOverallConsistencyStats();

    const winsMap = (store.getWins ? store.getWins() : store.state.wins) || {};
    let totalXp = 0;
    let levelInfo = { level: 1, name: 'Starter', title: 'Novice Aspirant' };
    let unseenCount = 0;
    if (typeof window !== 'undefined' && window.GATE_WINS_ENGINE) {
      totalXp = window.GATE_WINS_ENGINE.computeTotalXp(winsMap);
      levelInfo = window.GATE_WINS_ENGINE.getLevel(totalXp);
    }
    Object.values(winsMap).forEach(w => {
      if (w && !w.seen) unseenCount++;
    });

    const SIDEBAR_SUBJECT_ORDER = ['5', '35', '36', '37', '38', '45', '67', '74', '86', '118', '141'];
    const orderedCourses = [...store.courses].sort((a, b) => {
      const ia = SIDEBAR_SUBJECT_ORDER.indexOf(String(a.id));
      const ib = SIDEBAR_SUBJECT_ORDER.indexOf(String(b.id));
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    });

    const coursesHtml = orderedCourses.map(c => {
      const cStats = store.courseStats(c.id);
      const isActive = (store.activeCourseId === c.id);
      const cleanName = c.cleanName || c.displayName || c.name.split('(')[0].trim();
      const subjectIcon = SUBJECT_ICONS[c.id] || SUBJECT_ICONS['default'];

      return `
        <button class="nav-item ${isActive ? 'active' : ''}" data-action="select-course" data-course-id="${c.id}" data-subject="${c.id}" aria-label="${cleanName}" title="${c.name} (${cStats.percent}% done)">
          <span class="nav-item-left">
            <span class="course-subject-icon">${subjectIcon}</span>
            <span class="course-title-text">${cleanName}</span>
          </span>
          <span class="course-pct-pill" data-subject="${c.id}">
            <span class="course-mini-track"><span class="course-mini-fill" style="width: ${cStats.percent}%;"></span></span>
            <span class="course-pct">${cStats.percent}%</span>
          </span>
        </button>
      `;
    }).join('');

    const themeIcon = store.theme === 'dark' ? ICONS.sun : ICONS.moon;
    const themeLabel = store.theme === 'dark' ? 'Light mode' : 'Dark mode';

    const trailAria = `${safePct}% of lectures done`;
    const isSummit = totalLecs > 0 && doneLecs >= totalLecs;

    container.innerHTML = `
      <div class="sb-summit-top">
        <div class="sidebar-brand sb-summit-brand">
          <div class="brand-icon-wrap sb-summit-icon" aria-hidden="true">
            <svg class="sb-summit-logo-svg" viewBox="0 0 40 40" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M7 29L15.5 14.5L21 23L25.5 17L33 29Z"/>
              <path d="M12.8 20L15.5 22L18.2 19.5" stroke-width="1.6"/>
              <path class="sb-summit-logo-flag" d="M27 7.5L28.1 10.6L31.2 11.7L28.1 12.8L27 15.9L25.9 12.8L22.8 11.7L25.9 10.6Z" stroke-width="1.6"/>
            </svg>
          </div>
          <div class="brand-text-col sb-summit-text-col">
            <span class="sb-summit-eyebrow" id="sb-summit-eyebrow"></span>
            <span class="sb-summit-title">GATE Journey</span>
            <span class="sb-summit-sub">CSE 2028 · IIT Bombay</span>
          </div>
        </div>

        <div class="sidebar-overall sb-summit-card ${isSummit ? 'is-summit' : ''}">
          <div class="sb-summit-card-top">
            <span class="sb-summit-pct">${safePct}%</span>
            <span class="sb-summit-day-pill">Day ${journeyDay}</span>
          </div>

          <div class="sb-summit-trail-wrap">
            <svg class="sb-summit-trail-svg" viewBox="0 -6 260 86" width="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${trailAria}">
              <defs>
                <linearGradient id="sb-mtn-fade-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#fff" stop-opacity="1"/>
                  <stop offset="68%" stop-color="#fff" stop-opacity="0.85"/>
                  <stop offset="100%" stop-color="#fff" stop-opacity="0"/>
                </linearGradient>
                <mask id="sb-mtn-fade-mask">
                  <rect x="0" y="-6" width="260" height="86" fill="url(#sb-mtn-fade-grad)"/>
                </mask>
              </defs>
              <g mask="url(#sb-mtn-fade-mask)">
                <path class="sb-summit-mtn-far" d="M0 70L52 34L84 54L140 18L190 52L222 36L260 58V80H0Z" fill="currentColor" opacity=".08"/>
                <path class="sb-summit-mtn-main" d="M0 78L40 62L62 66L105 42L128 50L172 26L192 34L232 10L260 36V80H0Z" fill="currentColor" opacity=".14"/>
              </g>
              <path class="sb-summit-path-base" d="M10 72C30 70 42 66 58 66S90 52 106 48S134 52 150 44S178 32 194 34S220 18 232 10" fill="none" stroke-width="2" stroke-dasharray="0.1 6" stroke-linecap="round"/>
              <path class="sb-summit-path-prog" d="M10 72C30 70 42 66 58 66S90 52 106 48S134 52 150 44S178 32 194 34S220 18 232 10" fill="none" stroke-width="3.5" stroke-linecap="round" pathLength="100" stroke-dasharray="${safePct} 100"/>
              <g class="sb-summit-camp" data-camp="25" transform="translate(72 58)">
                <path d="M-4 0L0 -7.5L4 0Z" stroke-width="1.35" stroke-linejoin="round"/>
              </g>
              <g class="sb-summit-camp" data-camp="50" transform="translate(128 48)">
                <path d="M-4 0L0 -7.5L4 0Z" stroke-width="1.35" stroke-linejoin="round"/>
              </g>
              <g class="sb-summit-camp" data-camp="75" transform="translate(184 32)">
                <path d="M-4 0L0 -7.5L4 0Z" stroke-width="1.35" stroke-linejoin="round"/>
              </g>
              <g class="sb-summit-flag ${isSummit ? 'is-reached' : ''}">
                <title>IIT Bombay</title>
                <path d="M232 10V-2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                <path d="M233 -2l11 4-11 4z" fill="currentColor"/>
              </g>
              <g class="sb-summit-marker" transform="translate(10 72)">
                <circle class="sb-summit-halo" cx="0" cy="0" r="10"/>
                <circle class="sb-summit-you" cx="0" cy="0" r="5"/>
              </g>
            </svg>
          </div>

          <div class="sb-summit-short-bar" role="progressbar" aria-valuenow="${safePct}" aria-valuemin="0" aria-valuemax="100">
            <div class="sb-summit-short-fill" style="width:${safePct}%;"></div>
          </div>

          <div class="sb-summit-stats">
            <div class="sb-summit-stat-row">
              <span class="sb-summit-stat-lbl">Lectures</span>
              <strong class="sb-summit-stat-val">${doneLecs}<span class="sb-summit-stat-tot">/${totalLecs}</span></strong>
            </div>
            <div class="sb-summit-stat-row">
              <span class="sb-summit-stat-lbl is-alt">Chapters</span>
              <strong class="sb-summit-stat-val">${doneCh}<span class="sb-summit-stat-tot">/${totalCh}</span></strong>
            </div>
          </div>
          <div class="sb-summit-next" id="sb-summit-next"></div>
        </div>
      </div>

      <nav class="sidebar-nav" id="sidebar-course-list" aria-label="Course navigation">
        <button class="nav-item ${store.activeCourseId === 'home' ? 'active' : ''}" data-action="select-course" data-course-id="home" aria-label="Home" title="Home dashboard">
          <span class="nav-item-left">
            ${ICONS.home}
            <span class="course-title-text">Home</span>
          </span>
        </button>

        <button class="nav-item ${store.activeCourseId === 'focus' ? 'active' : ''}" data-action="select-course" data-course-id="focus" aria-label="Study timer" title="Study timer and analytics">
          <span class="nav-item-left">
            <svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"></circle><path d="M12 9v4l2.5 2.5"></path><path d="M9 2h6"></path><path d="M12 2v3"></path></svg>
            <span class="course-title-text">Study timer</span>
          </span>
          ${(typeof window !== 'undefined' && window.AppFocus && typeof window.AppFocus.sidebarBadgeHtml === 'function') ? window.AppFocus.sidebarBadgeHtml(store) : ''}
        </button>

        <button class="nav-item ${store.activeCourseId === 'aptitude-practice' ? 'active' : ''}" data-action="select-course" data-course-id="aptitude-practice" aria-label="Maths Practice" title="Maths & Aptitude daily practice calendar">
          <span class="nav-item-left">
            <svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="2.5"></rect><line x1="8" y1="2" x2="8" y2="6"></line><line x1="16" y1="2" x2="16" y2="6"></line><line x1="3" y1="9.5" x2="21" y2="9.5"></line><path d="M8.5 14h2.5m-1.25-1.25v2.5M14 14h2.5M14 17h2.5"></path></svg>
            <span class="course-title-text">Maths Practice</span>
          </span>
          ${(() => {
        const aptStats = (store && typeof store.getAptitudePracticeStats === 'function') ? store.getAptitudePracticeStats(getAppDayDateStr()) : null;
        return (aptStats && aptStats.totalSolved > 0)
          ? `<span class="course-item-right"><span class="course-pct tabular" style="white-space:nowrap;">${aptStats.todaySolved > 0 ? `${aptStats.todaySolved} Q` : `${aptStats.totalSolved} Q`}</span></span>`
          : '';
      })()}
        </button>

        <button class="nav-item dg-nav-daily ${store.activeCourseId === 'daily' ? 'active' : ''}" data-action="select-course" data-course-id="daily" aria-label="Daily Log" title="Daily study calendar &amp; tasks">
          <span class="nav-item-left">
            <svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="4"></rect><path d="m8.5 12.5 2.5 2.5 5-5"></path></svg>
            <span class="course-title-text">Daily Log</span>
          </span>
        </button>

        <button class="nav-item ${store.activeCourseId === 'growth' ? 'active' : ''}" data-action="select-course" data-course-id="growth" aria-label="Habits" title="Habits">
          <span class="nav-item-left">
            <svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20v-9"></path><path d="M12 14c-4.5 0-7-2.5-7-6.5 4 0 7 2 7 6.5z"></path><path d="M12 11c0-4.5 3-6.5 7-6.5 0 4-2.5 6.5-7 6.5z"></path></svg>
            <span class="course-title-text">Habits</span>
          </span>
          ${(() => {
        const grBadge = (typeof window !== 'undefined' && window.Growth && typeof window.Growth.getTodayBadgeText === 'function')
          ? window.Growth.getTodayBadgeText(store)
          : '';
        return grBadge ? `<span class="course-item-right"><span class="course-pct tabular" style="white-space:nowrap;">${grBadge}</span></span>` : '';
      })()}
        </button>

        <span class="nav-section-title">Courses</span>
        ${coursesHtml}
      </nav>

      <div class="sidebar-footer">
        ${(typeof window !== 'undefined' && window.AppCloudSync && typeof window.AppCloudSync.renderAccountCardHtml === 'function') ? window.AppCloudSync.renderAccountCardHtml() : ''}
        <div class="sidebar-footer-stack">
          <button class="btn btn-sm btn-sidebar-stacked" data-action="toggle-theme" title="Toggle light/dark theme" aria-label="Toggle theme">
            ${themeIcon}
            <span class="btn-text-hide-collapse">${themeLabel}</span>
          </button>
          <button class="btn btn-sm btn-sidebar-stacked" data-action="toggle-critters" title="Toggle cute subject critters" aria-label="Toggle cute critters">
            <svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><circle cx="12" cy="13" r="6"/><path d="M9 9 L7 5 L10.5 7.5 M15 9 L17 5 L13.5 7.5"/></svg>
            <span class="btn-text-hide-collapse">Cute critters: ${(typeof window !== 'undefined' && window.PageCritters && !window.PageCritters.isEnabled()) ? 'Off' : 'On'}</span>
          </button>
          <button class="btn btn-sm btn-sidebar-stacked ltr-nav-letters ${store.activeCourseId === 'letters' ? 'active' : ''}" data-action="select-course" data-course-id="letters" title="Letters" aria-label="Letters">
            <svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"></rect><path d="M3.5 7l8.5 6 8.5-6"></path></svg>
            <span class="btn-text-hide-collapse">Letters</span>
            ${(() => {
        const ltrBadge = (typeof window !== 'undefined' && window.LettersUI && typeof window.LettersUI.getUnreadBadgeText === 'function')
          ? window.LettersUI.getUnreadBadgeText()
          : '';
        return ltrBadge ? `<span class="sidebar-badge-new" title="${ltrBadge} unread letters">${ltrBadge}</span>` : '';
      })()}
          </button>
          <button class="btn btn-sm btn-sidebar-stacked" data-action="open-motivations-drawer" title="Open unlocked Motivation Cards" aria-label="Milestones">
            <svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><path d="M12 3l2.1 4.9L19 10l-4.9 2.1L12 17l-2.1-4.9L5 10l4.9-2.1L12 3z"></path></svg>
            <span class="btn-text-hide-collapse">Milestones</span>
          </button>
          <button class="btn btn-sm btn-sidebar-stacked" data-action="open-wins-gallery" title="Achievements & Wins · Level ${levelInfo.level} (${levelInfo.name}) · ${totalXp} XP" aria-label="Open Wins gallery">
            <svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path><path d="M4 22h16"></path><path d="M10 14.66V17c0 .55-.45 1-1 1H8c-.55 0-1 .45-1 1v1h10v-1c0-.55-.45-1-1-1h-1c-.55 0-1-.45-1-1v-2.34"></path><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"></path></svg>
            <span class="btn-text-hide-collapse">Level ${levelInfo.level} · Wins</span>
            ${unseenCount > 0 ? `<span class="sidebar-badge-new" title="${unseenCount} new unlocked wins!">${unseenCount}</span>` : ''}
          </button>
          <button class="btn btn-sm btn-sidebar-stacked" data-action="open-backup-modal" title="Download JSON progress backup">
            ${ICONS.download}
            <span class="btn-text-hide-collapse">Backup JSON</span>
          </button>
          <button class="btn btn-sm btn-sidebar-stacked" data-action="open-import-modal" title="Import JSON or Excel progress">
            ${ICONS.upload}
            <span class="btn-text-hide-collapse">Import</span>
          </button>
          <button class="btn btn-sm btn-sidebar-stacked" data-action="toggle-sidebar-collapse" title="Collapse sidebar to icon rail" aria-label="Toggle collapsed sidebar">
            <svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24"><line x1="4" y1="6" x2="20" y2="6"></line><line x1="4" y1="12" x2="14" y2="12"></line><line x1="4" y1="18" x2="18" y2="18"></line></svg>
            <span class="btn-text-hide-collapse">Collapse</span>
          </button>
        </div>
      </div>
    `;

    // Populate user-supplied name safely via textContent (never innerHTML)
    const eyebrowEl = container.querySelector('#sb-summit-eyebrow');
    if (eyebrowEl) eyebrowEl.textContent = `${cleanName}’s`;
    const nextEl = container.querySelector('#sb-summit-next');
    if (nextEl) nextEl.textContent = getSummitNextCampText(doneLecs, totalLecs, cleanName);

    hydrateSummitTrail(container, doneLecs, totalLecs, safePct, isFirstMount, prevPct);
    _sbSummitInitDone = true;
    _sbSummitLastPct = safePct;
  }

  /**
   * Render Page Header
   * Home: Adaptive Hero with Time Greeting, Daily Quote & 120px Ring
   * Subject: Clean Subject Header
   */

  function renderHeader(store, container) {
    if (store.activeCourseId === 'home') {
      if (typeof window !== 'undefined' && window.PageCritters && typeof window.PageCritters.destroyPageCritters === 'function') {
        window.PageCritters.destroyPageCritters();
      }
      const overall = store.overallStats();
      const daysLeft = store.getDaysRemainingToExam();
      const chaptersLeft = store.getChaptersRemaining();
      const todayStr = getAppDayDateStr();
      const goal = getStoredGoal();
      const greetingData = getGreetingData();
      const quote = getHeroQuote(daysLeft);
      const gradInfo = getDailyGradientInfo(store);
      const istDateTime = getISTDateTime();

      if (gradInfo) {
        applyDailyThemeVars(gradInfo, [container]);
      }

      const userName = (store && typeof store.getUserName === 'function') ? store.getUserName() : '';
      const displayName = (userName && userName !== 'Nandini') ? escapeHtml(userName) : 'Nandini :)';

      // Journey Day N calculation
      const prepStartStr = (store.state && store.state.prep_start_date) || '2026-11-01';
      const startDate = new Date(prepStartStr + 'T00:00:00');
      const todayDate = new Date(todayStr + 'T00:00:00');
      const examDate = new Date('2028-02-02T00:00:00');

      const dayN = Math.max(1, Math.round((todayDate - startDate) / (1000 * 60 * 60 * 24)) + 1);
      const totalJourneyDays = Math.max(1, Math.round((examDate - startDate) / (1000 * 60 * 60 * 24)));
      const elapsedDays = Math.max(0, Math.min(totalJourneyDays, Math.round((todayDate - startDate) / (1000 * 60 * 60 * 24))));
      const elapsedPct = Math.min(100, Math.max(0, Math.round((elapsedDays / totalJourneyDays) * 100)));

      // 152px Precision Ring: center (76,76), radius 60, circumference = 2 * PI * 60 = 376.99
      const circ152 = 376.99;
      const offset152 = (circ152 * (1 - elapsedPct / 100)).toFixed(2);

      // Arc end dot coordinates on 152px circle (r=60, center 76,76, rotated -90deg)
      const dotAngleRad = (-90 + (elapsedPct * 3.6)) * (Math.PI / 180);
      const dotX = (76 + 60 * Math.cos(dotAngleRad)).toFixed(2);
      const dotY = (76 + 60 * Math.sin(dotAngleRad)).toFixed(2);

      // 12 Bezel tick lines around instrument gauge
      let bezelTicksHtml = '';
      for (let i = 0; i < 12; i++) {
        bezelTicksHtml += `<line class="bezel-tick" x1="76" y1="5" x2="76" y2="10" transform="rotate(${i * 30} 76 76)"></line>`;
      }

      const underOneYear = daysLeft < 365;
      const eyebrowText = `GATE CSE 2028 · Day ${dayN} of your journey${underOneYear ? ' · Under a year to go' : ''}`;
      const targetAccent = goal.campus ? escapeHtml(goal.campus) : 'IIT Bombay';

      const todIconMap = {
        morning: ICONS.sunrise || ICONS.sun,
        afternoon: ICONS.sun,
        evening: ICONS.sunset || ICONS.sun,
        night: ICONS.moon
      };
      const todIcon = todIconMap[greetingData.bucketId] || ICONS.sun;
      const heroLvl = getEffectiveLevelInfo(store);
      const heroLevelLabel = `Lv ${heroLvl.level} · ${heroLvl.title}`;

      // Derived syllabus, pace gap, phases, and resume lecture for Mission Briefing Hero
      const watchedLecs = overall.completedLectures || 0;
      const totalLecs = Math.max(1, overall.totalLectures || 657);
      const syllabusPct = ((watchedLecs / totalLecs) * 100).toFixed(1);
      const elapsedPctExact = ((dayN / Math.max(1, totalJourneyDays)) * 100).toFixed(1);
      const dailyLecTarget = (store && typeof store.getDailyLectureTarget === 'function') ? store.getDailyLectureTarget() : 2.5;
      const expectedWatched = Math.min(totalLecs, Math.round(dayN * dailyLecTarget));
      const lectureGap = expectedWatched - watchedLecs;
      const ahead = lectureGap <= 0;
      const youFrac = Math.min(1, Math.max(0, watchedLecs / totalLecs));
      const targetFrac = Math.min(1, Math.max(0, expectedWatched / totalLecs));
      const doneBlocks = Math.round(youFrac * 64);

      const heroPhases = [
        { name: 'Foundation', startISO: '2026-11-26' },
        { name: 'Core coverage', startISO: '2027-02-01' },
        { name: 'Revision cycles', startISO: '2027-06-01' },
        { name: 'PYQs & mocks', startISO: '2027-09-01' },
        { name: 'Final sprint', startISO: '2027-12-01' }
      ];
      const nextPhase = heroPhases.find(ph => new Date(ph.startISO + 'T00:00:00') > todayDate) || null;
      const daysToNextPhase = nextPhase ? Math.max(0, Math.ceil((new Date(nextPhase.startISO + 'T00:00:00') - todayDate) / 86400000)) : 0;

      // Find next lecture to resume
      let resumeCourseId = 'aptitude';
      let resumeLabel = 'Resume studying';
      if (store && Array.isArray(store.courses)) {
        let fallbackCourse = null;
        let fallbackLec = null;
        for (const c of store.courses) {
          for (const ch of (c.chapters || [])) {
            const lecs = ch.lectures || [];
            const doneCount = lecs.filter(l => store.isLectureDone && store.isLectureDone(c.id, l.id)).length;
            const nextLec = lecs.find(l => !(store.isLectureDone && store.isLectureDone(c.id, l.id)));
            if (nextLec && !fallbackLec) {
              fallbackCourse = c;
              fallbackLec = nextLec;
            }
            if (doneCount > 0 && doneCount < lecs.length && nextLec) {
              resumeCourseId = c.id;
              resumeLabel = `Resume: ${nextLec.title}`;
              fallbackCourse = null;
              break;
            }
          }
          if (resumeLabel !== 'Resume studying') break;
        }
        if (fallbackCourse && fallbackLec && resumeLabel === 'Resume studying') {
          resumeCourseId = fallbackCourse.id;
          resumeLabel = `Resume: ${fallbackLec.title}`;
        }
      }

      // Dual concentric rings (viewBox 0 0 220 220)
      const outerCirc = 2 * Math.PI * 96;
      const innerCirc = 2 * Math.PI * 76;
      const outerOff = (outerCirc * (1 - Math.min(1, Math.max(0, dayN / Math.max(1, totalJourneyDays))))).toFixed(2);
      const innerOff = (innerCirc * (1 - youFrac)).toFixed(2);
      const mhTicks = Array.from({ length: 12 }, (_, i) =>
        `<line x1="110" y1="6" x2="110" y2="12" stroke="rgba(255,255,255,0.22)" stroke-width="1.5" stroke-linecap="round" transform="rotate(${i * 30} 110 110)" />`
      ).join('');
      // Build subject-weighted 64-block road from actual course progress
      const subjRoadBlocks = [];
      let totalCompletedFromSubjects = 0;
      let totalLecturesFromSubjects = 0;
      if (store && Array.isArray(store.courses)) {
        store.courses.forEach(c => {
          const cs = store.courseStats(c.id);
          totalCompletedFromSubjects += (cs.completedLectures || 0);
          totalLecturesFromSubjects += (cs.totalLectures || 0);
          if (cs.completedLectures > 0) {
            subjRoadBlocks.push({
              id: c.id,
              abbr: SUBJECT_ABBR[c.id] || c.cleanName || c.name,
              done: cs.completedLectures,
              total: cs.totalLectures,
              pct: cs.percent
            });
          }
        });
      }
      const roadTotalLecs = Math.max(1, totalLecturesFromSubjects || totalLecs);
      const roadWatchedLecs = totalLecturesFromSubjects > 0 ? totalCompletedFromSubjects : watchedLecs;
      const roadPctStr = ((roadWatchedLecs / roadTotalLecs) * 100).toFixed(1);
      const roadYouFrac = Math.min(1, Math.max(0, roadWatchedLecs / roadTotalLecs));
      const roadDoneBlocks = Math.round(roadYouFrac * 64);

      const blockSubjects = [];
      if (roadDoneBlocks > 0 && subjRoadBlocks.length > 0) {
        let allocated = 0;
        subjRoadBlocks.forEach((sb, idx) => {
          const share = idx === subjRoadBlocks.length - 1
            ? Math.max(0, roadDoneBlocks - allocated)
            : Math.round((sb.done / Math.max(1, roadWatchedLecs)) * roadDoneBlocks);
          for (let k = 0; k < share && blockSubjects.length < roadDoneBlocks; k++) {
            blockSubjects.push(sb);
          }
          allocated += share;
        });
      }

      const blocksHtml = Array.from({ length: 64 }, (_, i) => {
        const sb = i < roadDoneBlocks ? blockSubjects[i] : null;
        if (sb) {
          return `<span class="mh-road-block is-done" data-subject="${sb.id}" style="background: var(--sub-pri);" title="${escapeHtml(sb.abbr)}: ${sb.done}/${sb.total} lectures (${sb.pct}%)"></span>`;
        }
        return '<span class="mh-road-block"></span>';
      }).join('');

      const rawQuote = String(quote.text || '');
      const highlightPhrase = 'Make that one idea your life';
      let quoteHtml = escapeHtml(rawQuote);
      if (rawQuote.includes(highlightPhrase)) {
        const idxQ = rawQuote.indexOf(highlightPhrase);
        quoteHtml = `${escapeHtml(rawQuote.slice(0, idxQ))}<mark>${escapeHtml(highlightPhrase)}</mark>${escapeHtml(rawQuote.slice(idxQ + highlightPhrase.length))}`;
      }

      const mhIcons = {
        pin: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
        play: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg>',
        arrowRight: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
        chevDown: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>',
        alert: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
        check: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
        book: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
        layers: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/></svg>',
        building: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/></svg>',
        copy: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>'
      };

      container.innerHTML = `
        <section class="mh-hero ${greetingData.atmClass} anim-fade-up" id="mission-hero" style="${gradInfo ? `--home-pri: ${gradInfo.pri}; --home-on: ${gradInfo.on}; --home-ink: ${gradInfo.ink}; --home-tint: ${gradInfo.tint}; --home-line: ${gradInfo.line};` : ''}" aria-label="GATE CSE Mission Briefing">
          <div class="mh-photo" aria-hidden="true"></div>
          <div class="mh-scrim" aria-hidden="true"></div>
          <div class="mh-grain" aria-hidden="true"></div>

          <div class="mh-top-grid">
            <!-- LEFT: Briefing (7 cols) -->
            <div class="mh-left">
              <div class="mh-pill" role="status">
                <span class="mh-live-dot" aria-hidden="true"></span>
                <span>${eyebrowText}</span>
              </div>

              <div class="mh-greet-block" id="hero-greeting-container">
                <div class="mh-greet-row">
                  <span class="mh-greet-ico" aria-hidden="true">${todIcon}</span>
                  <h2 class="mh-greet-text">${greetingData.title}, <span class="mh-name-grad">${displayName}</span></h2>
                  <span class="mh-lvl-chip" title="Level ${heroLvl.level}: ${escapeHtml(heroLvl.title)}">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m12 7 1.5 3 3.3.5-2.4 2.3.6 3.2-3-1.6-3 1.6.6-3.2-2.4-2.3 3.3-.5z"/></svg>
                    <span>${escapeHtml(heroLevelLabel)}</span>
                  </span>
                </div>
                <p class="mh-focus-line">${greetingData.phrase}</p>
              </div>

              <div>
                <div class="mh-dest-label">YOUR ROAD TO</div>
                <div class="mh-dest-row">
                  <h1 class="mh-dest-title">${targetAccent}</h1>
                  <span class="mh-pin-ico" aria-hidden="true">${mhIcons.pin}</span>
                </div>
              </div>

              <!-- ONE Syllabus Road (64 blocks colored by subject progress) -->
              <div class="mh-road-wrap" aria-label="Syllabus progress ${roadPctStr}% (${roadWatchedLecs} of ${roadTotalLecs} lectures)">
                <div class="mh-road-markers">
                  <span class="mh-road-tag is-you" style="--x:${roadYouFrac.toFixed(4)}">You: ${roadPctStr}%</span>
                </div>
                <div class="mh-road-track">
                  ${blocksHtml}
                  <span class="mh-road-dot is-you" style="--x:${roadYouFrac.toFixed(4)}" title="You: ${roadWatchedLecs} / ${roadTotalLecs} (${roadPctStr}%)"></span>
                </div>
                <div class="mh-road-ticks">
                  <span class="mh-road-tick is-start" style="--x:0">0%</span>
                  <span class="mh-road-tick" style="--x:0.25">25%</span>
                  <span class="mh-road-tick" style="--x:0.5">50%</span>
                  <span class="mh-road-tick" style="--x:0.75">75%</span>
                  <span class="mh-road-dest">${mhIcons.building}<span>${targetAccent}</span></span>
                </div>
              </div>

              <!-- 3 Equal Stat Tiles -->
              <div class="mh-stats-row">
                <div class="mh-stat-tile">
                  <div class="mh-stat-top">${mhIcons.book}<span class="mh-eyebrow">LECTURES</span></div>
                  <div class="mh-stat-val tabular">${watchedLecs} / ${totalLecs}</div>
                  <div class="mh-stat-sub">${syllabusPct}% watched</div>
                </div>
                <div class="mh-stat-tile">
                  <div class="mh-stat-top">${mhIcons.layers}<span class="mh-eyebrow">CHAPTERS LEFT</span></div>
                  <div class="mh-stat-val tabular">${chaptersLeft}</div>
                  <div class="mh-stat-sub">to complete syllabus</div>
                </div>
                <div class="mh-stat-tile ${ahead ? 'is-ahead' : 'is-behind'}">
                  <div class="mh-stat-top">${ahead ? mhIcons.check : mhIcons.alert}<span class="mh-eyebrow">PACE GAP</span></div>
                  <div class="mh-stat-val tabular">${ahead ? `+${Math.abs(lectureGap)} ahead` : `${lectureGap} behind`}</div>
                  <div class="mh-stat-sub">${ahead ? 'On or ahead of target' : 'To catch target pace'}</div>
                </div>
              </div>

              <!-- Actions (Export Excel & Download Syllabus in one line) -->
              <div class="mh-actions">
                <button type="button" class="mh-cta-primary" data-action="export-overall-excel" title="Download overall progress of all subjects in different Excel sheets">
                  ${ICONS.fileText}
                  <span class="mh-cta-txt">Export Excel (.xlsx)</span>
                  <span class="mh-cta-arrow">${mhIcons.arrowRight}</span>
                </button>
                <button type="button" class="mh-export-btn" data-action="download-full-syllabus-txt" title="Download complete syllabus in compact text format">
                  ${ICONS.download}
                  <span>Download syllabus (.txt)</span>
                </button>
              </div>
            </div>

            <!-- RIGHT: Mission Clock (5 cols) -->
            <div class="mh-right">
              <div class="mh-clock-card" id="hero-clock-panel" role="region" aria-label="Mission Clock: Exam countdown and live IST timer">
                <span class="mh-eyebrow">MISSION CLOCK</span>

                <div class="mh-ring-wrap" role="img" aria-label="${daysLeft} days to GATE, ${elapsedPctExact}% time elapsed, ${syllabusPct}% syllabus watched">
                  <svg class="mh-ring-svg" viewBox="0 0 220 220" aria-hidden="true">
                    <defs>
                      <linearGradient id="mhOuterGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stop-color="var(--home-pri)" />
                        <stop offset="100%" stop-color="var(--home-ink)" />
                      </linearGradient>
                    </defs>
                    ${mhTicks}
                    <circle cx="110" cy="110" r="96" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="10" />
                    <circle cx="110" cy="110" r="96" fill="none" stroke="url(#mhOuterGrad)" stroke-width="10" stroke-linecap="round"
                      stroke-dasharray="${outerCirc.toFixed(2)}" stroke-dashoffset="${outerOff}" transform="rotate(-90 110 110)" />
                    <circle cx="110" cy="110" r="76" fill="none" stroke="rgba(255,255,255,0.07)" stroke-width="6" />
                    <circle cx="110" cy="110" r="76" fill="none" stroke="var(--home-pri, #5eead4)" stroke-opacity="0.72" stroke-width="6" stroke-linecap="round"
                      stroke-dasharray="${innerCirc.toFixed(2)}" stroke-dashoffset="${innerOff}" transform="rotate(-90 110 110)" />
                  </svg>
                  <div class="mh-ring-center">
                    <span class="mh-ring-days tabular">${daysLeft}</span>
                    <span class="mh-ring-lbl">days to GATE</span>
                    <span class="mh-ring-pct tabular">${elapsedPctExact}% time<br>${roadPctStr}% syl</span>
                  </div>
                </div>

                <div class="mh-flip-wrap" role="timer" aria-live="off" aria-label="Current Indian Standard Time">
                  <div class="mh-flip-row">
                    <div class="mh-flip-card"><span class="mh-flip-num tabular" id="hero-timer-hours">${istDateTime.hours}</span><span class="mh-flip-unit">HRS</span></div>
                    <span class="mh-flip-sep">:</span>
                    <div class="mh-flip-card"><span class="mh-flip-num tabular" id="hero-timer-minutes">${istDateTime.minutes}</span><span class="mh-flip-unit">MIN</span></div>
                    <span class="mh-flip-sep">:</span>
                    <div class="mh-flip-card"><span class="mh-flip-num tabular" id="hero-timer-seconds">${istDateTime.seconds}</span><span class="mh-flip-unit">SEC</span></div>
                  </div>
                </div>

                <div class="mh-next-milestone">
                  ${nextPhase ? `Next phase: <strong>${escapeHtml(nextPhase.name)}</strong> in ${daysToNextPhase}d` : 'Final sprint active'}
                </div>

                <div class="mh-date-pill" title="Current Date: Indian Standard Time (IST)">
                  <span class="mh-today-chip">TODAY</span>
                  <span id="hero-ist-date">${istDateTime.date}</span>
                  <span class="mh-eyebrow">IST</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Row 2: Quote Strip -->
          <div class="mh-quote-strip" id="hero-quote-container" role="region" aria-label="Quote of the day">
            <div class="mh-quote-left">
              <svg class="mh-quote-glyph" width="20" height="20" viewBox="0 0 24 24" fill="var(--home-pri)" fill-opacity="0.55" aria-hidden="true">
                <path d="M10 7H5a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h3v2a3 3 0 0 1-3 3H4v2h1a5 5 0 0 0 5-5V7Zm11 0h-5a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h3v2a3 3 0 0 1-3 3h-1v2h1a5 5 0 0 0 5-5V7Z"/>
              </svg>
              <div>
                <blockquote class="mh-quote-body" id="hero-quote-text" data-quote-raw="${escapeHtml(rawQuote)}">${quoteHtml}</blockquote>
                ${quote.author ? `<p class="mh-quote-author">— ${escapeHtml(quote.author)}</p>` : ''}
              </div>
            </div>
            <div class="mh-quote-actions">
              <div class="mh-quote-art" aria-hidden="true">
                ${(() => {
          const hFocusSecs = (typeof window !== 'undefined' && window.AppFocusEngine && typeof window.AppFocusEngine.getTodaySecs === 'function')
            ? window.AppFocusEngine.getTodaySecs() : 0;
          const hMins = Math.round(hFocusSecs / 60);
          const hPct = Math.min(100, (hMins / 120) * 100);
          const hBubbleTxt = hMins === 0
            ? 'Your first step starts the streak.'
            : hPct >= 100
              ? 'Goal met! Great job!'
              : 'Keep going!';
          const hBubbleW = Math.max(76, hBubbleTxt.length * 5.2);
          return `<svg class="dm-walker-svg" viewBox="0 0 320 76" fill="none">
                    <line class="dm-trail-dash" x1="20" y1="62" x2="298" y2="62" stroke="var(--home-pri)" stroke-opacity="0.78" stroke-width="1.8" stroke-dasharray="5 6" stroke-linecap="round" />
                    <path class="dm-twinkle" style="animation-delay:0s" d="M84 16 L85.5 19.5 L89 21 L85.5 22.5 L84 26 L82.5 22.5 L79 21 L82.5 19.5 Z" stroke="var(--home-pri)" stroke-width="1.2" />
                    <path class="dm-twinkle" style="animation-delay:0.8s" d="M148 21 L149 23.5 L151.5 24.5 L149 25.5 L148 28 L147 25.5 L144.5 24.5 L147 23.5 Z" stroke="var(--home-pri)" stroke-width="1.1" />
                    <path class="dm-twinkle" style="animation-delay:1.5s" d="M214 13 L215 16 L218 17 L215 18 L214 21 L213 18 L210 17 L213 16 Z" stroke="var(--home-pri)" stroke-width="1.2" />
                    <g transform="translate(286, 26)">
                      <circle class="dm-beacon" cx="0" cy="36" r="4" fill="var(--home-pri)" fill-opacity="0.28" />
                      <line x1="0" y1="36" x2="0" y2="0" stroke="var(--home-pri)" stroke-width="1.8" stroke-linecap="round" />
                      <path class="dm-flag-wave" d="M0 1 L16 6 L0 12 Z" fill="var(--home-tint)" stroke="var(--home-pri)" stroke-width="1.4" stroke-linejoin="round" />
                    </g>
                    <g class="dm-walker-patrol">
                      <g class="dm-walker-body">
                        <g transform="translate(${-hBubbleW / 2}, -47)">
                          <rect class="dm-bubble-bg" width="${hBubbleW}" height="16" rx="8" />
                          <text class="dm-bubble-txt" x="${hBubbleW / 2}" y="11" text-anchor="middle">${escapeHtml(hBubbleTxt)}</text>
                        </g>
                        <!-- Neat backpack behind torso -->
                        <path d="M-6.5 -16 V-17.5 Q-5 -19 -3.5 -17.5 V-16" stroke="var(--home-pri)" stroke-width="1.2" stroke-linecap="round" opacity="0.85" />
                        <rect x="-8.5" y="-16" width="6.5" height="11" rx="2.4" fill="var(--home-tint)" stroke="var(--home-pri)" stroke-width="1.4" />
                        <path d="M-8.5 -12 Q-5.2 -10.4 -2 -12" stroke="var(--home-pri)" stroke-width="1.1" opacity="0.75" />
                        <!-- Head + hair + eye + smile -->
                        <circle cx="0.5" cy="-22.5" r="5.5" fill="var(--surface)" stroke="var(--home-pri)" stroke-width="1.7" />
                        <path d="M-3.5 -26.5 C-2 -30 3.5 -30 5.5 -26" stroke="var(--home-pri)" stroke-width="1.6" stroke-linecap="round" />
                        <circle cx="2.6" cy="-23" r="0.9" fill="var(--home-pri)" />
                        <path d="M1.2 -20 Q3 -18.8 4.4 -20" stroke="var(--home-pri)" stroke-width="1.2" stroke-linecap="round" />
                        <!-- Torso -->
                        <line x1="0" y1="-17" x2="0" y2="-4.5" stroke="var(--home-pri)" stroke-width="1.9" stroke-linecap="round" />
                        <!-- Arms with natural elbow bend + hands -->
                        <g class="dm-arm-l">
                          <path d="M0 -14 L-4 -9 L-1.5 -5" stroke="var(--home-pri)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
                          <circle cx="-1.5" cy="-5" r="1.1" fill="var(--home-pri)" />
                        </g>
                        <g class="dm-arm-r">
                          <path d="M0 -14 L4.5 -9.5 L6.5 -6" stroke="var(--home-pri)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
                          <circle cx="6.5" cy="-6" r="1.1" fill="var(--home-pri)" />
                        </g>
                        <!-- Legs with knee bend + shoes -->
                        <g class="dm-leg-l">
                          <path d="M0 -4.5 L-3.5 4.5 L-4.5 13 L-1.5 13" stroke="var(--home-pri)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                        </g>
                        <g class="dm-leg-r">
                          <path d="M0 -4.5 L3.8 4 L4.5 13 L7.5 13" stroke="var(--home-pri)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                        </g>
                      </g>
                    </g>
                  </svg>`;
        })()}
              </div>
            </div>
            <div class="mh-quote-hairline" aria-hidden="true"></div>
          </div>
        </section>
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
            <div class="subject-title-row">
              <h1>${cleanCourseName}</h1>
              <button type="button" class="critter-title-btn" id="critter-title-btn" data-subject="${cStats.course.id}" aria-label="Play ${escapeHtml(cleanCourseName)} animation" title="Click to play critter animation"></button>
            </div>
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

    if (typeof window !== 'undefined' && window.PageCritters) {
      const titleBtn = container.querySelector('#critter-title-btn');
      if (titleBtn && typeof window.PageCritters.mountTitleMascot === 'function') {
        window.PageCritters.mountTitleMascot(cStats.course.id, titleBtn);
      }
      if (typeof window.PageCritters.initPageCritters === 'function') {
        window.PageCritters.initPageCritters(cStats.course.id);
      }
    }

    if (typeof window !== 'undefined' && window.DailyGoals && typeof window.DailyGoals.mountSubjectButton === 'function') {
      window.DailyGoals.mountSubjectButton(container, cStats.course);
    }
  }

  /**
   * Render Home View: Structured Dashboard
   */
  function homeHeadingAnim(kind) {
    const svgs = {
      revisions: `<svg class="home-hdr-svg is-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-15.5-6.3L3 8"/><polyline points="3 3 3 8 8 8"/><path d="M3 12a9 9 0 0 0 15.5 6.3L21 16"/><polyline points="21 21 21 16 16 16"/></svg>`,
      week: `<svg class="home-hdr-svg is-pulse" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>`,
      journey: `<svg class="home-hdr-svg is-float" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20 L10 9 L14 14 L18 7 L22 20 Z"/><path d="M18 7 V3 L22 4.5 L18 6"/></svg>`,
      pace: `<svg class="home-hdr-svg is-draw" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 17 9 11 13 15 21 7"/><polyline points="16 7 21 7 21 12"/></svg>`,
      trajectory: `<svg class="home-hdr-svg is-pulse" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="16 8 14 14 8 16 10 10 16 8"/></svg>`,
      subjects: `<svg class="home-hdr-svg is-float" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6 Q7 4 12 7 Q17 4 22 6 V19 Q17 17 12 20 Q7 17 2 19 Z"/><line x1="12" y1="7" x2="12" y2="20"/></svg>`
    };
    return `<span class="home-hdr-anim" aria-hidden="true">${svgs[kind] || ''}</span>`;
  }

  function renderDancingCrabSvg(isIdle = false) {
    return `
      <div class="prep-subj-art${isIdle ? ' prep-subj-art--idle' : ''}" aria-hidden="true">
        <svg viewBox="0 0 240 76" fill="none" stroke="var(--home-pri, #5eead4)" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
          <line x1="38" y1="64" x2="202" y2="64" stroke-dasharray="3 5" opacity="0.35"/>
          <g class="prep-crab-body">
            <g class="prep-crab-legs-l">
              <path d="M103 48 L91 52 L87 60"/>
              <path d="M106 51 L95 57 L93 63"/>
              <path d="M111 53 L103 59 L102 64"/>
            </g>
            <g class="prep-crab-legs-r">
              <path d="M137 48 L149 52 L153 60"/>
              <path d="M134 51 L145 57 L147 63"/>
              <path d="M129 53 L137 59 L138 64"/>
            </g>
            <g class="prep-crab-claw-l">
              <path d="M101 42 L91 34 L88 26"/>
              <path class="prep-claw-pinch-l" d="M88 26 C81 24, 80 15, 86 14 L88 20 L92 14 C97 16, 95 24, 88 26 Z" fill="var(--home-tint, rgba(94,234,212,0.14))"/>
            </g>
            <g class="prep-crab-claw-r">
              <path d="M139 42 L149 34 L152 26"/>
              <path class="prep-claw-pinch-r" d="M152 26 C145 24, 143 16, 148 14 L152 20 L154 14 C160 15, 159 24, 152 26 Z" fill="var(--home-tint, rgba(94,234,212,0.14))"/>
            </g>
            <line x1="112" y1="36" x2="110" y2="28"/>
            <line x1="128" y1="36" x2="130" y2="28"/>
            <circle cx="110" cy="25" r="3" fill="var(--surface, #0f172a)"/>
            <circle cx="130" cy="25" r="3" fill="var(--surface, #0f172a)"/>
            <circle class="prep-crab-eye" cx="110" cy="25" r="1.2" fill="var(--home-pri, #5eead4)" stroke="none"/>
            <circle class="prep-crab-eye" cx="130" cy="25" r="1.2" fill="var(--home-pri, #5eead4)" stroke="none"/>
            <path d="M99 47 C97 34, 143 34, 141 47 C140 56, 100 56, 99 47 Z" fill="var(--home-tint, rgba(94,234,212,0.16))"/>
            <path d="M111 40 Q120 38 129 40" stroke-width="1.2" opacity="0.55"/>
            <path d="M115 47 Q120 51 125 47" stroke-width="1.45"/>
          </g>
          ${isIdle
        ? `<circle class="prep-beacon-ring" cx="62" cy="54" r="9" opacity="0.45"/><circle cx="62" cy="54" r="2.8" fill="var(--home-pri, #5eead4)" stroke="none"/>`
        : `<path class="prep-crab-note n1" d="M68 29 V19 L74 17 V26 M68 29 A2.2 2.2 0 1 1 64 29 A2.2 2.2 0 1 1 68 29"/>`}
          <path class="prep-subj-star" d="M174 20 L175.6 23.2 L179 24.8 L175.6 26.4 L174 29.6 L172.4 26.4 L169 24.8 L172.4 23.2 Z" fill="var(--home-pri, #5eead4)" stroke="none"/>
        </svg>
      </div>
    `;
  }

  function renderHomeView(store, container) {
    if (typeof document !== 'undefined' && document.body && document.body.style.overflow === 'hidden') {
      const mc = document.getElementById('modal-container');
      if (!mc || !mc.innerHTML.trim()) document.body.style.overflow = '';
    }
    if (typeof window !== 'undefined' && window.PageCritters && typeof window.PageCritters.destroyPageCritters === 'function') {
      window.PageCritters.destroyPageCritters();
    }
    const gradInfo = getDailyGradientInfo(store);
    if (typeof document !== 'undefined' && document.body) {
      if (document.body.removeAttribute) document.body.removeAttribute('data-subject');
      if (gradInfo) applyDailyThemeVars(gradInfo, [container, document.body]);
    }
    if (gradInfo && container) {
      container.style.setProperty('--home-pri', gradInfo.pri);
      container.style.setProperty('--home-on', gradInfo.on);
      container.style.setProperty('--home-ink', gradInfo.ink);
      container.style.setProperty('--home-tint', gradInfo.tint);
      container.style.setProperty('--home-line', gradInfo.line);
      container.style.setProperty('--home-grad', gradInfo.gradient);
    }
    const overall = store.overallStats();
    const daysLeft = store.getDaysRemainingToExam();
    const chaptersLeft = store.getChaptersRemaining();
    const consistency = store.getOverallConsistencyStats();
    const curYear = store.calendarYear || 2026;
    const curMonth = (typeof store.calendarMonth === 'number') ? store.calendarMonth : (new Date()).getMonth();
    const goal = getStoredGoal();
    const todayStr = getTodayDateStr(); // 5 AM rollover for Today's Summary & Today's Tasks
    const appDayStr = getAppDayDateStr(); // 6 AM rollover for Calendar & all other next-day UI

    // -----------------------------------------------------------------
    // 1. Consistency Calendar Data Preparation
    // -----------------------------------------------------------------
    const dayHeaders = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const totalDaysInMonth = new Date(curYear, curMonth + 1, 0).getDate();
    const firstDayIdx = (new Date(curYear, curMonth, 1).getDay() + 6) % 7;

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
      } else if (status === 'rest') {
        cellClass += ' cal-day-rest';
        title = `${dateStr}: Sunday (planned day off)`;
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

    // 12 Mini Months Grid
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
        else if (st === 'rest') cls += ' cal-day-rest';
        else if (st === 'missed') cls += ' cal-day-missed';
        else if (st === 'today' || st === 'pending') { }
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
    // 2. Revision Command Center (Revisions & PYQs)
    // -----------------------------------------------------------------
    const revStats = store.getRevisionGridStats();
    const revConfigs = [
      { key: 'r1', label: 'Rev 1', title: 'Revision Pass 1', kind: 'rev' },
      { key: 'r2', label: 'Rev 2', title: 'Revision Pass 2', kind: 'rev' },
      { key: 'r3', label: 'Rev 3', title: 'Revision Pass 3', kind: 'rev' },
      { key: 'r4', label: 'Rev 4', title: 'Revision Pass 4', kind: 'rev' },
      { key: 'pyq1', label: 'PYQ 1', title: 'PYQ Pass 1', kind: 'pyq' },
      { key: 'pyq2', label: 'PYQ 2', title: 'PYQ Pass 2', kind: 'pyq' }
    ];

    if (typeof store.activeRevIdx !== 'number') {
      const firstIncomplete = revConfigs.findIndex(cfg => (revStats[cfg.key]?.percent || 0) < 100);
      store.activeRevIdx = firstIncomplete !== -1 ? firstIncomplete : 0;
    }

    const revCardHtml = `
      <section class="rcc-card" id="rcc-root" aria-label="Revision Command Center">
        <div class="rcc-card-header">
          <div class="home-hdr-with-anim">
            ${homeHeadingAnim('revisions')}
            <span class="section-heading">Revision Command Center</span>
            <span class="text-sm text-muted tabular">Across all ${revStats.totalChapters} syllabus chapters</span>
          </div>
        </div>
        <div class="rcc-stepper-wrap" id="rcc-stepper" role="tablist" aria-label="Select revision or PYQ pass"></div>
        <div class="rcc-hero-grid" id="rcc-hero"></div>
        <div class="rcc-heatmap-section" id="rcc-heatmap"></div>
        <div class="rcc-upnext-section" id="rcc-upnext"></div>
      </section>
    `;

    // -----------------------------------------------------------------
    // 3. Preparation Journey, Weekly Focus, Subject Progress & Wins Bento
    // -----------------------------------------------------------------
    const DAY_MS = 864e5;
    const todayDate = new Date(todayStr + 'T00:00:00');
    const examIso = '2028-02-02';
    const targetDt = new Date(examIso + 'T00:00:00');
    const prepStartStr = (store.state && store.state.prep_start_date) || '2026-09-01';
    const journeyStartDt = new Date(prepStartStr + 'T00:00:00');

    const totalJourneyDays = 519;
    const prepDaysLeft = Math.max(0, Math.ceil((targetDt.getTime() - todayDate.getTime()) / DAY_MS));
    const dayN = Math.max(1, Math.round((todayDate.getTime() - journeyStartDt.getTime()) / DAY_MS) + 1);
    const journeyPctExact = ((dayN / totalJourneyDays) * 100).toFixed(1);

    const phases = [
      { id: 'foundation', name: 'Foundation', startISO: '2026-11-26', endISO: '2027-01-31', startMon: 'Nov', startYr: '’26', endMon: 'Jan', endYr: '’27' },
      { id: 'core', name: 'Core coverage', startISO: '2027-02-01', endISO: '2027-05-31', startMon: 'Feb', startYr: '’27', endMon: 'May', endYr: '’27' },
      { id: 'revision', name: 'Revision cycles', startISO: '2027-06-01', endISO: '2027-08-31', startMon: 'Jun', startYr: '’27', endMon: 'Aug', endYr: '’27' },
      { id: 'pyqs', name: 'PYQs & mocks', startISO: '2027-09-01', endISO: '2027-11-30', startMon: 'Sep', startYr: '’27', endMon: 'Nov', endYr: '’27' },
      { id: 'final', name: 'Final sprint', startISO: '2027-12-01', endISO: '2028-02-02', startMon: 'Dec', startYr: '’27', endMon: 'Feb', endYr: '’28' }
    ].map((ph, idx) => ({
      ...ph,
      idx,
      phStart: new Date(ph.startISO + 'T00:00:00'),
      phEnd: new Date(ph.endISO + 'T00:00:00')
    }));

    const stops = [
      { id: 'start', date: journeyStartDt },
      ...phases.map(ph => ({ id: ph.id, date: ph.phStart })),
      { id: 'gate', date: targetDt }
    ];
    const xs = stops.map((_, i) => i / (stops.length - 1));
    const xAt = (dt) => {
      const t = +dt;
      for (let i = 0; i < stops.length - 1; i++) {
        const a = +stops[i].date, b = +stops[i + 1].date;
        if (t >= a && t <= b) return xs[i] + (xs[i + 1] - xs[i]) * ((t - a) / Math.max(1, b - a));
      }
      return t < +stops[0].date ? 0 : 1;
    };
    const prepP = xAt(todayDate);
    const activeStopIdx = stops.reduce((k, s, i) => (i > 0 && i < stops.length - 1 && s.date <= todayDate) ? i : k, 1);
    const mergeBubbleWithActive = Math.abs(prepP - xs[activeStopIdx]) * 1000 < 28;

    const startFlagSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>';
    const phaseIcons = [
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>'
    ];
    const lockSvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';

    const roadmapStationsHtml = phases.map((ph, i) => {
      const stopIdx = i + 1;
      const state = stopIdx < activeStopIdx ? 'completed' : stopIdx === activeStopIdx ? 'active' : 'future';
      const cls = state === 'completed' ? 'is-done' : state === 'active' ? 'is-active' : 'is-future';
      const ico = state === 'future' ? lockSvg : phaseIcons[ph.idx % phaseIcons.length];
      const days = Math.max(1, Math.round((ph.phEnd - ph.phStart) / DAY_MS) + 1);
      const startsIn = Math.max(0, Math.ceil((ph.phStart - todayDate) / DAY_MS));
      const leftInPhase = Math.max(0, Math.ceil((ph.phEnd - todayDate) / DAY_MS));
      const tip = state === 'completed'
        ? `${ph.name} · ${days} days · completed`
        : state === 'active'
          ? `${ph.name} · ${days} days · ${leftInPhase} days left`
          : `${ph.name} · ${days} days · starts in ${startsIn} days`;
      const bubble = (state === 'active' && mergeBubbleWithActive)
        ? `<span class="prep-roadmap__bubble">You are here · Day ${dayN}</span>`
        : '';
      return `<button type="button" class="prep-station ${cls}" style="--x:${xs[stopIdx]};" title="${escapeHtml(tip)}" aria-label="${escapeHtml(tip)}">
        ${bubble}
        <span class="prep-station__node">${ico}</span>
        <span class="prep-station__label">
          <span class="prep-station__name">${escapeHtml(ph.name)}</span>
          <span class="prep-station__dates">${ph.startMon}<span class="prep-station__year"> ${ph.startYr}</span> – ${ph.endMon}<span class="prep-station__year"> ${ph.endYr}</span></span>
        </span>
      </button>`;
    }).join('');

    // Weekly Focus
    const weekProgress = (typeof store.getWeekProgress === 'function')
      ? store.getWeekProgress()
      : (root.AppState && root.AppState.getWeekProgress ? root.AppState.getWeekProgress(store) : {
        completedThisWeek: 0,
        target: 18,
        defaultTarget: 18,
        isCustomTarget: false,
        remainingThisWeek: 18,
        percent: 0,
        isTargetReached: false,
        surplus: 0,
        pacePerDay: 2.5,
        daysRemaining: 7,
        status: 'on_track',
        statusLabel: 'On track',
        mathTooltip: ''
      });

    // Compute Mon..Sun lecture counts for the current week
    const dow = todayDate.getDay(); // 0=Sun..6=Sat
    const mondayOffset = dow === 0 ? -6 : 1 - dow;
    const todayWeekIdx = dow === 0 ? 6 : dow - 1;
    const weekDayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weekStripHtml = weekDayNames.map((dName, idx) => {
      const dObj = new Date(todayDate);
      dObj.setDate(todayDate.getDate() + mondayOffset + idx);
      const y = dObj.getFullYear();
      const m = String(dObj.getMonth() + 1).padStart(2, '0');
      const dayNum = String(dObj.getDate()).padStart(2, '0');
      const dIso = `${y}-${m}-${dayNum}`;
      const act = (store && typeof store.getTodayActivity === 'function') ? store.getTodayActivity(dIso) : null;
      const cnt = act && Array.isArray(act.lectures) ? act.lectures.length : 0;
      const isToday = idx === todayWeekIdx;
      const isFuture = idx > todayWeekIdx;
      const lvlCls = cnt >= 3 ? 'lvl-2' : cnt >= 1 ? 'lvl-1' : isFuture ? 'is-future' : '';
      const tip = `${dName} · ${cnt} ${cnt === 1 ? 'lecture' : 'lectures'}`;
      return `<button type="button" class="prep-week-cell ${lvlCls} ${isToday ? 'is-today' : ''}" title="${tip}" aria-label="${tip}">
        <span class="prep-week-day">${dName[0]}</span>
        <span class="prep-week-cnt tabular">${cnt}</span>
      </button>`;
    }).join('');

    const wfRingR = 68;
    const wfRingCirc = +(2 * Math.PI * wfRingR).toFixed(2);
    const wfRingOff = +(wfRingCirc * (1 - Math.min(100, weekProgress.percent) / 100)).toFixed(2);
    const wfRingStroke = weekProgress.status === 'behind'
      ? 'var(--home-pri, #5eead4)'
      : (weekProgress.status === 'critical' ? '#f87171' : 'var(--home-pri, #5eead4)');

    let statusChipIcon = ICONS.checkCircle;
    if (weekProgress.status === 'ahead') statusChipIcon = ICONS.trending;
    else if (weekProgress.status === 'behind') statusChipIcon = `<span class="prep-alert-pulse">${ICONS.alert}</span>`;
    else if (weekProgress.status === 'target_reached') statusChipIcon = ICONS.checkCircle;

    // Subject Progress Card (Active In-Progress Subject)
    const prepStartDateForPace = new Date(((store.state && store.state.prep_start_date) || '2026-09-01') + 'T00:00:00');
    const calendarDaysElapsed = Math.max(1, Math.round((todayDate.getTime() - prepStartDateForPace.getTime()) / DAY_MS) + 1);
    const overallCompletedHours = parseFloat(overall.completedHours) || 0;
    const overallEverydayHoursPace = overallCompletedHours > 0 ? (overallCompletedHours / calendarDaysElapsed) : 0;

    const inProgressSubjects = (store.courses || [])
      .map(c => ({ c, cStats: store.courseStats(c.id) }))
      .filter(item => item.cStats && item.cStats.completedLectures > 0 && item.cStats.percent < 100);

    inProgressSubjects.sort((a, b) => {
      const da = a.cStats.latestDate || '';
      const db = b.cStats.latestDate || '';
      if (db !== da) return db.localeCompare(da);
      return b.cStats.percent - a.cStats.percent;
    });

    const activeSubjectItem = inProgressSubjects[0] || null;
    const allSubjectsDone = (store.courses || []).length > 0 && (store.courses || []).every(c => {
      const cs = store.courseStats(c.id);
      return cs && cs.percent >= 100;
    });
    const firstUnstartedCourse = (store.courses || []).find(c => {
      const cs = store.courseStats(c.id);
      return cs && cs.completedLectures === 0 && cs.percent < 100;
    }) || null;

    let subjectBentoHtml = '';
    if (activeSubjectItem) {
      const activeCourse = activeSubjectItem.c;
      const cs = activeSubjectItem.cStats;
      const cleanSubName = activeCourse.cleanName || activeCourse.displayName || activeCourse.name;
      const totalUnits = Math.max(1, cs.totalLectures || 1);
      const doneUnits = cs.completedLectures || 0;
      const remUnits = Math.max(0, totalUnits - doneUnits);
      const subjTotalHours = parseFloat(cs.totalHours) || 0;
      const subjDoneHours = parseFloat(cs.completedHours) || 0;
      const subjRemHours = Math.max(0, subjTotalHours - subjDoneHours);
      const segCount = Math.min(48, totalUnits);
      const filledSegs = Math.round((cs.percent / 100) * segCount);
      const segBlocks = Array.from({ length: segCount }, (_, i) =>
        `<span class="prep-seg-block ${i < filledSegs ? 'is-filled' : ''}"></span>`
      ).join('');
      const hoursRateUsed = overallEverydayHoursPace > 0 ? overallEverydayHoursPace : 2.5;
      const projSubjDays = subjRemHours > 0
        ? Math.max(1, Math.ceil(subjRemHours / hoursRateUsed))
        : (remUnits > 0 ? 1 : 0);
      const projSubjDt = new Date(todayDate.getTime() + projSubjDays * DAY_MS);
      const projShort = overallEverydayHoursPace > 0 ? formatShortDate(getTodayDateStr(projSubjDt)) : 'TBD';
      const isLate = projSubjDt > targetDt;

      subjectBentoHtml = `
        <div class="prep-card" data-subject="${activeCourse.id}">
          <div class="prep-card__header">
            <div>
              <div class="prep-card__label">Subject progress · In progress</div>
              <h3 class="prep-card__title">${escapeHtml(cleanSubName)}</h3>
            </div>
          </div>
          <div class="prep-card__body">
            <div class="prep-subj-pct-row">
              <div class="prep-subj-pct tabular">${cs.percent}%</div>
              <span class="prep-pill tabular"><span>${remUnits} ${remUnits === 1 ? 'lecture' : 'lectures'} (${subjRemHours.toFixed(1)}h) to go</span></span>
            </div>
            <div class="prep-seg-bar" style="--n:${segCount};" role="progressbar" aria-valuenow="${cs.percent}" aria-valuemin="0" aria-valuemax="100" aria-label="${escapeHtml(cleanSubName)}: ${cs.percent}%">${segBlocks}</div>
            <div class="prep-subj-stats tabular">${doneUnits}/${totalUnits} lectures · ${subjDoneHours.toFixed(1)}/${subjTotalHours.toFixed(1)}h · ${hoursRateUsed.toFixed(1)}h/day</div>
            ${renderDancingCrabSvg(false)}
          </div>
          <div class="prep-card__footer">
            <div class="prep-tl ${isLate ? 'is-amber' : ''}">
              <div class="prep-tl__pt"><i class="dot"></i><small>Today</small><b>${formatShortDate(todayStr)}</b></div>
              <div class="prep-tl__line"><span class="tabular">ETA</span></div>
              <div class="prep-tl__pt prep-tl__pt--end">${isLate ? ICONS.alert : ICONS.checkCircle}<small>Est. subject end</small><b>${escapeHtml(projShort)}</b></div>
            </div>
            <p class="prep-tl__caption">${inProgressSubjects.length > 1 ? `Active subject (${inProgressSubjects.length} in progress)` : 'Based on your daily study hours rate'}</p>
          </div>
        </div>
      `;
    } else if (allSubjectsDone) {
      subjectBentoHtml = `
        <div class="prep-card">
          <div class="prep-card__header">
            <div>
              <div class="prep-card__label">Subject progress</div>
              <h3 class="prep-card__title">All subjects complete</h3>
            </div>
          </div>
          <div class="prep-card__body"><div class="prep-subj-pct tabular">100%</div></div>
          <div class="prep-card__footer">
            <div class="prep-tl"><div class="prep-tl__pt"><b>${ICONS.checkCircle} Ready for GATE 2028</b></div></div>
          </div>
        </div>
      `;
    } else {
      const starterName = firstUnstartedCourse
        ? (firstUnstartedCourse.cleanName || firstUnstartedCourse.displayName || firstUnstartedCourse.name)
        : 'a subject';
      const starterCta = firstUnstartedCourse
        ? `<button type="button" class="btn btn-sm btn-primary" data-action="select-course" data-course-id="${firstUnstartedCourse.id}" style="width:100%;justify-content:center;">Start ${escapeHtml(starterName)}</button>`
        : '<p class="prep-tl__caption">Open any course from the sidebar to begin.</p>';
      subjectBentoHtml = `
        <div class="prep-card">
          <div class="prep-card__header">
            <div>
              <div class="prep-card__label">Subject progress</div>
              <h3 class="prep-card__title">No subject in progress</h3>
            </div>
          </div>
          <div class="prep-card__body">
            <div class="prep-subj-pct-row">
              <div class="prep-subj-pct tabular">0%</div>
              <span class="prep-pill"><span>Not started</span></span>
            </div>
            <p class="prep-subj-stats">Start a subject to track live lectures, chapters, and completion ETA here.</p>
            ${renderDancingCrabSvg(true)}
          </div>
          <div class="prep-card__footer">
            ${starterCta}
          </div>
        </div>
      `;
    }

    // -----------------------------------------------------------------
    // Wins Achievement System (100 Secret Achievements)
    // -----------------------------------------------------------------
    const winsMap = (store.getWins ? store.getWins() : store.state.wins) || {};
    const winsList = (typeof window !== 'undefined' && Array.isArray(window.GATE_WINS)) ? window.GATE_WINS : [];
    const winsEngine = (typeof window !== 'undefined' && window.GATE_WINS_ENGINE) ? window.GATE_WINS_ENGINE : null;

    const unlockedIds = Object.keys(winsMap);
    const unlockedCount = unlockedIds.length;
    const totalXp = winsEngine ? winsEngine.computeTotalXp(winsMap) : 0;
    const levelInfo = winsEngine ? winsEngine.getLevel(totalXp) : { level: 1, name: 'Starter', title: 'Novice Aspirant', percent: 0, xpIntoLevel: 0, xpNeededForLevel: 100, xpToNext: 100 };

    const unlockedWinsObjects = [];
    unlockedIds.forEach(id => {
      const winDef = winsList.find(w => w.id === id);
      if (winDef) {
        unlockedWinsObjects.push({
          ...winDef,
          unlockedAt: winsMap[id].unlockedAt,
          seen: winsMap[id].seen
        });
      }
    });
    const toWinTs = (u) => {
      if (!u || u === 'retroactive') return 0;
      const t = new Date(u).getTime();
      return Number.isFinite(t) ? t : 0;
    };
    unlockedWinsObjects.sort((a, b) => toWinTs(b.unlockedAt) - toWinTs(a.unlockedAt));
    const lockedWinsObjects = winsList.filter(w => w && !winsMap[w.id]);
    const unlockedWinsChrono = unlockedWinsObjects.slice().reverse();
    const orderedWins = [...unlockedWinsChrono, ...lockedWinsObjects];
    const recentThreeWins = unlockedWinsObjects.slice(0, 2);

    const totalWinsCount = Math.max(orderedWins.length, winsList.length || 455);
    const batchSize = 50;
    const batchCount = Math.ceil(totalWinsCount / batchSize);
    const batchPagesHtml = Array.from({ length: batchCount }, (_, bIdx) => {
      const start = bIdx * batchSize;
      const countInBatch = Math.min(batchSize, totalWinsCount - start);
      return `
        <div class="prep-wins-batch-page" data-batch-idx="${bIdx}">
          <div class="prep-wins-10x5">
            ${Array.from({ length: countInBatch }, (__, j) => {
        const globalIdx = start + j;
        const w = orderedWins[globalIdx] || null;
        const on = w ? Boolean(winsMap[w.id]) : globalIdx < unlockedCount;
        const wTitle = w ? w.title : `Win #${globalIdx + 1}`;
        const wIdAttr = w ? ` data-win-id="${escapeHtml(w.id)}"` : '';
        return `<button type="button" class="prep-win-dot ${on ? 'is-on' : ''}" data-action="inspect-home-win"${wIdAttr} data-win-idx="${globalIdx}" title="${escapeHtml(`${wTitle} (${on ? 'Unlocked' : 'Locked'})`)}" aria-label="${escapeHtml(wTitle)}">${on ? '★' : '•'}</button>`;
      }).join('')}
          </div>
        </div>
      `;
    }).join('');

    const defaultBatchIdx = Math.min(Math.max(0, batchCount - 1), Math.floor(unlockedCount / batchSize));
    const winsMiniGridHtml = `
      <div>
        <div class="prep-wins-grid-wrap">
          <div class="prep-wins-batches-scroll" id="home-wins-batches-scroll" data-default-batch="${defaultBatchIdx}">
            ${batchPagesHtml}
          </div>
        </div>
        <div class="prep-wins-batch-footer">
          <p class="prep-wins-caption tabular">Scroll batches (${totalWinsCount} wins · ${batchCount} pages)</p>
          <div class="prep-wins-batch-nav">
            <button type="button" class="prep-wins-batch-btn" data-action="scroll-home-wins-batch" data-dir="-1" aria-label="Previous wins batch">‹</button>
            <button type="button" class="prep-wins-batch-btn" data-action="scroll-home-wins-batch" data-dir="1" aria-label="Next wins batch">›</button>
          </div>
        </div>
      </div>
    `;

    const levelBentoHtml = `
      <div class="prep-card">
        <div class="prep-card__header">
          <div class="prep-level-row">
            <div class="prep-hex-shield" aria-label="Level ${levelInfo.level}">
              <div class="prep-hex-inner tabular">${levelInfo.level}</div>
            </div>
            <div>
              <div class="prep-card__label">Level ${levelInfo.level}</div>
              <div class="prep-card__title">${escapeHtml(levelInfo.title)}</div>
            </div>
          </div>
        </div>

        <div class="prep-card__body">
          <div class="prep-xp-block">
            <div class="prep-xp-meta tabular">
              <span>${levelInfo.xpIntoLevel} / ${levelInfo.xpNeededForLevel} XP</span>
              <span class="prep-xp-next">Next: Level ${levelInfo.level + 1}</span>
            </div>
            <div class="prep-xp" style="--xp:${levelInfo.percent};" role="progressbar" aria-valuenow="${levelInfo.percent}" aria-valuemin="0" aria-valuemax="100" aria-label="Level ${levelInfo.level} XP progress">
              <div class="prep-xp__fill"></div>
            </div>
          </div>

          ${unlockedCount === 0 ? `
            <div class="prep-wins-empty">
              <span class="prep-float-trophy">${ICONS.trophy}</span>
              <span>${winsList.length || 400} achievements ready to unlock ✨</span>
            </div>
          ` : ''}

          ${winsMiniGridHtml}

          <div class="prep-win-detail" id="home-win-detail" hidden></div>

          ${recentThreeWins.length > 0 ? `
            <div class="wins-recent-list">
              ${recentThreeWins.map(w => {
      const wDate = (!w.unlockedAt || w.unlockedAt === 'retroactive') ? 'Earned' : formatShortDate(w.unlockedAt);
      return `
                <div class="win-recent-badge tier-${w.tier}" data-action="${w.tier === 'legendary' ? 'open-legendary-win' : 'open-wins-gallery'}" data-win-id="${w.id}" role="button" tabindex="0" title="${escapeHtml(w.desc)} · ${wDate}">
                  <span class="win-tier-dot tier-dot-${w.tier}"></span>
                  <span class="win-recent-title">${escapeHtml(w.title)}</span>
                  <span class="win-recent-xp">+${w.xp} XP</span>
                  <span class="win-recent-date">${escapeHtml(wDate)}</span>
                </div>
              `;
    }).join('')}
            </div>
          ` : ''}
        </div>

        <div class="prep-card__footer">
          <div class="prep-btn-wins">
            <button class="btn btn-sm btn-sub-outline btn-open-wins" data-action="open-wins-gallery" title="Open Achievements & Wins Gallery">
              ${ICONS.trophy}
              <span>View all wins (${unlockedCount}/${winsList.length || 400})</span>
            </button>
          </div>
        </div>
      </div>
    `;

    const journeyCardHtml = `
      <section class="prep-bento-shell anim-fade-up anim-stagger-2" aria-label="Preparation Dashboard">
        <div class="prep-bento-grid">
          <!-- Row 1: Preparation Journey Roadmap -->
          <div class="prep-card prep-journey-card">
            <div class="prep-journey-hdr">
              <div class="prep-card__label" style="margin:0;">Roadmap</div>
              <div class="prep-journey-center tabular">${journeyPctExact}% of journey complete · ${prepDaysLeft} days left · Phase ${activeStopIdx} of ${phases.length}</div>
              <span class="prep-pill prep-pill-mint tabular">
                <span class="prep-pulse-dot"></span>
                <span>${prepDaysLeft} days to go</span>
              </span>
            </div>

            <div class="prep-roadmap" style="--p:${prepP};">
              <div class="prep-roadmap__line" aria-hidden="true">
                <div class="prep-roadmap__rail"></div>
                <div class="prep-roadmap__fill"></div>
              </div>
              ${mergeBubbleWithActive ? '' : `
                <div class="prep-roadmap__marker" style="--x:${prepP};">
                  <span class="prep-roadmap__bubble">You are here · Day ${dayN}</span>
                  <span class="prep-you-dot"></span>
                </div>
              `}
              <div class="prep-station is-start" style="--x:0;" title="Journey start · Day 1">
                <span class="prep-station__node">${startFlagSvg}</span>
                <span class="prep-station__label"><span class="prep-station__name">Day 1</span><span class="prep-station__dates">Start</span></span>
              </div>
              ${roadmapStationsHtml}
              <div class="prep-station is-gate" style="--x:1;" title="GATE Exam · 02 Feb 2028">
                <span class="prep-station__node">${ICONS.trophy}</span>
                <span class="prep-station__label">
                  <span class="prep-station__name">GATE</span>
                  <span class="prep-station__dates">02 Feb 2028</span>
                </span>
              </div>
            </div>
          </div>

          <!-- Row 2: Weekly Focus (1.15fr) | Subject Progress (1fr) | Level & Wins (0.85fr) -->
          <div class="prep-bottom-row">
            <div class="prep-card" id="week-focus-widget">
              <div class="prep-card__header">
                <div>
                  <div class="prep-card__label">Weekly pace</div>
                  <div class="prep-card__title prep-card__title--nowrap">This Week's Focus</div>
                </div>
                <div class="prep-card-actions">
                  <button type="button" class="btn-icon-touch" data-action="toggle-prep-info" title="Weekly schedule rules" aria-label="Weekly focus rules" aria-expanded="false">
                    ${ICONS.help}
                  </button>
                  <button type="button" class="btn-icon-touch" data-action="edit-weekly-target" title="Set custom weekly target (current: ${weekProgress.target} lectures)" aria-label="Edit weekly target">
                    ${ICONS.pencil}
                  </button>
                  <div class="prep-popover" id="prep-wf-popover" hidden>
                    Mon–Sun · 5 AM day rollover · Everyday pace target: <strong>2.5 lectures/day</strong> (18/week).
                    ${weekProgress.mathTooltip ? `<div style="margin-top:4px;opacity:0.85;">${escapeHtml(weekProgress.mathTooltip)}</div>` : ''}
                  </div>
                </div>
              </div>

              <div class="prep-card__body">
                <div class="prep-ring-wrap">
                  <svg class="prep-ring-svg" viewBox="0 0 160 160" role="img" aria-label="${weekProgress.completedThisWeek} of ${weekProgress.target} lectures">
                    <circle cx="80" cy="80" r="${wfRingR}" fill="none" stroke="rgba(148,163,184,0.18)" stroke-width="12" />
                    <circle class="prep-ring-prog" cx="80" cy="80" r="${wfRingR}" fill="none" stroke="${wfRingStroke}" stroke-width="12" stroke-linecap="round"
                      stroke-dasharray="${wfRingCirc}" stroke-dashoffset="${wfRingOff}" />
                  </svg>
                  <div class="prep-ring-center tabular">
                    <span class="prep-ring-val">${weekProgress.completedThisWeek}<small>/${weekProgress.target}</small></span>
                    <span class="prep-ring-lbl">lectures</span>
                  </div>
                </div>

                <div class="prep-wf-status-center">
                  <span class="week-status-chip ${weekProgress.status}">
                    ${statusChipIcon}
                    <span>${weekProgress.statusLabel}</span>
                  </span>
                </div>

                <div class="prep-week-strip">${weekStripHtml}</div>
              </div>

              <div class="prep-card__footer">
                <div class="prep-insight-chip tabular">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                  <span>${weekProgress.isTargetReached
        ? `Target reached! <strong>+${weekProgress.surplus}</strong> surplus lectures`
        : `Need <strong>${weekProgress.pacePerDay}</strong> lectures/day for the next ${weekProgress.daysRemaining} days`}</span>
                </div>
              </div>
            </div>

            ${subjectBentoHtml}
            ${levelBentoHtml}
          </div>
        </div>
      </section>
    `;

    // -----------------------------------------------------------------
    // 4. Upcoming Lectures from In-Progress Chapters / Subjects
    // -----------------------------------------------------------------
    const upcomingInProgressChapters = [];
    const upcomingInProgressSubjects = [];
    const fallbackItems = [];

    for (const c of store.courses) {
      const cStats = store.courseStats(c.id);
      if (cStats.percent >= 100) continue;

      const isSubjectInProgress = cStats.completedLectures > 0 && cStats.percent < 100;
      let foundChapterInProgressForCourse = false;
      let firstUnfinishedForCourse = null;

      for (const ch of c.chapters) {
        if (ch.isSyllabus) continue;
        const lecs = ch.videos || ch.lectures || [];
        if (lecs.length === 0) continue;

        let chDone = 0;
        let nextLec = null;
        for (const lec of lecs) {
          if (store.isLectureCompleted(lec.id)) {
            chDone++;
          } else if (!nextLec) {
            nextLec = lec;
          }
        }

        if (!nextLec) continue;

        if (!firstUnfinishedForCourse) {
          firstUnfinishedForCourse = {
            lecture: nextLec,
            course: c,
            chapter: ch,
            chDone,
            chTotal: lecs.length,
            coursePercent: cStats.percent,
            kind: isSubjectInProgress ? 'subject-in-progress' : 'not-started'
          };
        }

        if (chDone > 0 && chDone < lecs.length) {
          foundChapterInProgressForCourse = true;
          upcomingInProgressChapters.push({
            lecture: nextLec,
            course: c,
            chapter: ch,
            chDone,
            chTotal: lecs.length,
            coursePercent: cStats.percent,
            kind: 'chapter-in-progress'
          });
        }
      }

      if (isSubjectInProgress && !foundChapterInProgressForCourse && firstUnfinishedForCourse) {
        upcomingInProgressSubjects.push(firstUnfinishedForCourse);
      } else if (!isSubjectInProgress && firstUnfinishedForCourse && fallbackItems.length === 0) {
        fallbackItems.push(firstUnfinishedForCourse);
      }
    }

    const upcomingItems = upcomingInProgressChapters.length > 0 || upcomingInProgressSubjects.length > 0
      ? [...upcomingInProgressChapters, ...upcomingInProgressSubjects]
      : fallbackItems;

    const primaryMission = upcomingItems[0] || null;
    const missionLecture = primaryMission ? primaryMission.lecture : null;
    const missionCourse = primaryMission ? primaryMission.course : null;
    const missionChapter = primaryMission ? primaryMission.chapter : null;

    const activeDaysCount = Math.max(1, consistency.totalActive || 1);
    const completedLecturesCount = overall.completedLectures || 0;
    const remainingLecturesCount = Math.max(0, overall.totalLectures - completedLecturesCount);
    const lecturesPerActiveDay = (completedLecturesCount / activeDaysCount).toFixed(2);
    const dailyLecGoal = (store && typeof store.getDailyLectureTarget === 'function') ? store.getDailyLectureTarget() : 1.8;
    const lectureTargetIso = (store && typeof store.getLectureTargetDateStr === 'function') ? store.getLectureTargetDateStr() : '2027-09-30';
    const lectureDaysLeft = (store && typeof store.getDaysRemainingToLectureTarget === 'function')
      ? store.getDaysRemainingToLectureTarget()
      : (remainingLecturesCount > 0 && dailyLecGoal > 0 ? Math.ceil(remainingLecturesCount / dailyLecGoal) : 0);
    const requiredLecturesPerDay = remainingLecturesCount > 0 ? dailyLecGoal.toFixed(2) : '0.00';

    const NPF_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const fmtNpfDate = (d) => `${d.getDate()} ${NPF_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
    const fmtNpfMonYr = (d) => `${NPF_MONTHS[d.getMonth()]} ${d.getFullYear()}`;

    let missionCardHtml = '';
    if (primaryMission && missionLecture && missionCourse) {
      const cleanSubName = missionCourse.cleanName || missionCourse.displayName || missionCourse.name;
      const chDone = primaryMission.kind === 'chapter-in-progress' ? primaryMission.chDone : 0;
      const chTotal = Math.max(1, primaryMission.kind === 'chapter-in-progress' ? primaryMission.chTotal : 5);
      const curIdx = Math.min(chTotal - 1, chDone);
      const pathP = chTotal > 1 ? chDone / (chTotal - 1) : 1;
      const curLecBadge = String(curIdx + 1);
      const pathNodesHtml = Array.from({ length: chTotal }, (_, i) => {
        if (i < chDone) return '<span class="npf-path__node is-done" title="Completed"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span>';
        if (i === curIdx) return `<span class="npf-path__node is-current tabular" title="Current lecture">${curLecBadge}</span>`;
        return '<span class="npf-path__node" title="Upcoming"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></span>';
      }).join('');

      const upNextList = upcomingItems.slice(1, 4);
      const upNextHtml = upNextList.length > 0 ? `
        <div class="npf-upnext-wrap">
          <div class="npf-eyebrow">Up next</div>
          ${upNextList.map(nextItem => {
        const upSub = nextItem.course.cleanName || nextItem.course.displayName || nextItem.course.name;
        const upDone = nextItem.kind === 'chapter-in-progress' ? nextItem.chDone : 0;
        const upTot = Math.max(1, nextItem.kind === 'chapter-in-progress' ? nextItem.chTotal : 5);
        const upSegs = Array.from({ length: Math.min(5, upTot) }, (_, i) => `<span class="npf-mini-seg ${i < upDone ? 'is-on' : ''}"></span>`).join('');
        const m = String(nextItem.lecture.title || '').match(/lecture\s*(\d+)/i);
        const badgeNum = m ? m[1] : String(upDone + 1);
        return `
              <button type="button" class="npf-upnext-btn" data-action="select-course" data-course-id="${nextItem.course.id}" data-subject="${nextItem.course.id}">
                <div class="npf-upnext-left">
                  <span class="npf-num-badge tabular">${badgeNum}</span>
                  <div style="min-width:0;">
                    <div class="npf-upnext-title">${escapeHtml(nextItem.lecture.title || 'Next lecture')}</div>
                    <div class="npf-upnext-sub">${escapeHtml(upSub)}${nextItem.chapter ? ` · ${escapeHtml(nextItem.chapter.name)}` : ''}</div>
                  </div>
                </div>
                <div class="npf-upnext-right">
                  <div class="npf-mini-segs" aria-hidden="true">${upSegs}</div>
                  <span class="npf-pill tabular"><span>${upDone}/${upTot}</span></span>
                  <span class="npf-upnext-chev">${ICONS.chevronRight}</span>
                </div>
              </button>
            `;
      }).join('')}
        </div>
      ` : '';

      missionCardHtml = `
        <article class="npf-card">
          <header class="npf-card__header">
            <span class="npf-pill npf-pill-amber" data-subject="${missionCourse.id}">
              <span class="npf-eq" aria-hidden="true"><span></span><span></span><span></span></span>
              <span>In progress · ${escapeHtml(cleanSubName)}</span>
            </span>
            <span class="npf-eyebrow">${missionChapter ? escapeHtml(missionChapter.name) : ''}</span>
          </header>

          <div class="npf-card__body">
            <div class="npf-player-row">
              <button type="button" class="npf-play-btn" data-action="select-course" data-course-id="${missionCourse.id}" aria-label="Resume ${escapeHtml(missionLecture.title || 'study')}">
                <svg class="npf-play-ring" viewBox="0 0 72 72" aria-hidden="true">
                  <circle cx="36" cy="36" r="32" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4" stroke-dasharray="4 4" />
                </svg>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>
              </button>
              <div class="npf-player-info">
                <div class="npf-eyebrow">Active lecture</div>
                <h3 class="npf-lec-title" title="${escapeHtml(missionLecture.title || 'Next lecture')}">${escapeHtml(missionLecture.title || 'Next lecture')}</h3>
                <div class="npf-lec-meta tabular">${ICONS.clock} <span>${missionLecture.duration ? escapeHtml(missionLecture.duration) : '~1h study block'}</span> · <span>Not started</span></div>
              </div>
            </div>

            <div class="npf-path-wrap">
              <div class="npf-path-scroll">
                <div class="npf-path" style="--nodes:${chTotal}; --p:${pathP};" role="img" aria-label="${chDone} of ${chTotal} lectures done">
                  <div class="npf-path__fill"></div>
                  ${pathNodesHtml}
                </div>
              </div>
              <div class="npf-path__caption tabular">${chDone} of ${chTotal} lectures done${missionChapter ? ` in ${escapeHtml(missionChapter.name)}` : ''}</div>
            </div>

            <button type="button" class="npf-cta-btn" data-action="select-course" data-course-id="${missionCourse.id}">
              ${ICONS.playCircle}
              <span>Resume study</span>
              <span class="npf-cta-arrow">${ICONS.chevronRight}</span>
            </button>
          </div>

          <div class="npf-card__footer">${upNextHtml}</div>
        </article>
      `;
    } else {
      missionCardHtml = `
        <article class="npf-card">
          <header class="npf-card__header"><span class="npf-pill npf-pill-green"><span>All core syllabus lectures finished!</span></span></header>
          <p class="npf-lec-meta">All ${overall.totalLectures} lectures watched. Continue through revision passes.</p>
        </article>
      `;
    }

    // Card B: Study Pace & Forecast (Rolling 7-day lecture hours pace vs goal hours pace)
    const rollingStats = getRollingPaceStats(store, 7);
    const fDaysSince = rollingStats.daysSinceStart;
    const fTodayMs = rollingStats.todayMs;
    const remainingHours = rollingStats.remainingHours || 0;
    const paceActual = rollingStats.rollingHoursPace || 0;
    const allTimePace = rollingStats.allTimeHoursPace || 0;
    const paceReq = remainingHours > 0 ? (remainingHours / Math.max(1, lectureDaysLeft)) : 0;
    const paceReqGauge = Math.max(0.01, paceReq);
    const paceGapVal = paceActual - paceReq;
    const paceStatus = remainingHours <= 0 || paceActual >= paceReqGauge * 1.05 ? 'ahead'
      : paceActual >= paceReqGauge * 0.95 ? 'onTrack'
        : paceActual >= paceReqGauge * 0.60 ? 'behind'
          : 'critical';
    const paceStatusMap = {
      ahead: { cls: 'npf-pill-green', txt: 'Ahead', ico: ICONS.trending },
      onTrack: { cls: 'npf-pill-green', txt: 'On track', ico: ICONS.checkCircle },
      behind: { cls: 'npf-pill-amber', txt: 'Behind', ico: ICONS.alert },
      critical: { cls: 'npf-pill-red', txt: 'Critical', ico: ICONS.alert }
    };
    const paceCfg = paceStatusMap[paceStatus];

    const gCx = 110, gCy = 112, gR = 88;
    const gMax = Math.max(2 * paceReqGauge, 4);
    const gAng = (v) => Math.PI * (1 - Math.min(v, gMax) / gMax);
    const gPt = (v, rad = gR) => [gCx + rad * Math.cos(gAng(v)), gCy - rad * Math.sin(gAng(v))];
    const [gsx, gsy] = gPt(0), [gex, gey] = gPt(gMax), [gpx, gpy] = gPt(paceActual);
    const gTrackD = `M ${gsx.toFixed(1)} ${gsy.toFixed(1)} A ${gR} ${gR} 0 0 1 ${gex.toFixed(1)} ${gey.toFixed(1)}`;
    const gFillD = `M ${gsx.toFixed(1)} ${gsy.toFixed(1)} A ${gR} ${gR} 0 0 1 ${gpx.toFixed(1)} ${gpy.toFixed(1)}`;
    const [gnx, gny] = gPt(paceActual, gR - 16);
    const [rx1, gry1] = gPt(paceReqGauge, gR - 5), [grx2, gry2] = gPt(paceReqGauge, gR + 5), [grlx, grly] = gPt(paceReqGauge, gR + 14);
    const gReqAnchor = grlx < gCx - 12 ? 'end' : grlx > gCx + 12 ? 'start' : 'middle';
    const gCol = (paceStatus === 'ahead' || paceStatus === 'onTrack') ? '#4ade80' : paceStatus === 'behind' ? 'var(--home-pri, #5eead4)' : '#f87171';

    const fDeadDate = remainingHours > 0 ? new Date(lectureTargetIso + 'T00:00:00') : new Date(fTodayMs);
    const targetFinishStr = remainingHours > 0 ? fmtNpfDate(fDeadDate) : 'Done';
    const fProjDays = remainingHours <= 0 ? 0 : (paceActual > 0 ? Math.ceil(remainingHours / paceActual) : 9999);
    const fProjDate = new Date(fTodayMs + fProjDays * DAY_MS);
    const fProjStr = remainingHours <= 0 ? 'Done' : (paceActual > 0 ? fmtNpfDate(fProjDate) : '—');
    const activeRatioPct = Math.min(100, Math.round((activeDaysCount / fDaysSince) * 100));

    const paceForecastCardHtml = `
      <article class="npf-card">
        <header class="npf-card__header">
          <div class="npf-hdr-left">
            <span class="npf-icon-chip">${homeHeadingAnim('pace')}</span>
            <h3 class="npf-card-title">Study pace &amp; forecast</h3>
          </div>
          <span class="npf-pill ${paceCfg.cls}">${paceCfg.ico}<span>${paceCfg.txt}</span></span>
        </header>

        <div class="npf-card__body">
          <div class="npf-gauge-row">
            <div class="npf-gauge-col">
              <svg class="npf-gauge-svg" viewBox="0 0 220 140" role="img" aria-label="7-day pace ${paceActual.toFixed(2)} hours per day, target ${paceReq.toFixed(2)}, ${paceCfg.txt}">
                <path d="${gTrackD}" fill="none" stroke="rgba(148,163,184,0.18)" stroke-width="10" stroke-linecap="round" />
                <path d="${gFillD}" fill="none" stroke="${gCol}" stroke-width="10" stroke-linecap="round" />
                <line x1="${rx1.toFixed(1)}" y1="${gry1.toFixed(1)}" x2="${grx2.toFixed(1)}" y2="${gry2.toFixed(1)}" stroke="var(--text)" stroke-width="2" />
                <text class="npf-need-lbl" x="${grlx.toFixed(1)}" y="${grly.toFixed(1)}" text-anchor="${gReqAnchor}" fill="var(--text-muted)" font-size="11" font-weight="600">need ${paceReq.toFixed(2)}h</text>
                <line x1="${gCx}" y1="${gCy}" x2="${gnx.toFixed(1)}" y2="${gny.toFixed(1)}" stroke="var(--text)" stroke-width="3" stroke-linecap="round" />
                <circle cx="${gCx}" cy="${gCy}" r="6" fill="var(--text)" />
              </svg>
              <div class="npf-gauge-readout tabular">
                <div class="npf-gauge-val">${paceActual.toFixed(2)}h</div>
                <div class="npf-gauge-lbl">hrs / day (7d avg)</div>
              </div>
            </div>

            <div class="npf-tiles-col tabular">
              <div class="npf-stat-tile">
                <small>Target / day</small>
                <b>${paceReq.toFixed(2)}h</b>
                <span>goal ${escapeHtml(targetFinishStr)}</span>
              </div>
              <div class="npf-stat-tile ${paceGapVal >= 0 ? 'is-pos' : 'is-neg'}">
                <small>Gap · Forecast</small>
                <b>${paceGapVal >= 0 ? '+' : '−'}${Math.abs(paceGapVal).toFixed(2)}h/d</b>
                <span>est. ${escapeHtml(fProjStr)}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="npf-card__footer">
          <div class="npf-footer-line tabular">
            ${(() => {
        const todayActNpf = (store && typeof store.getTodayActivity === 'function') ? store.getTodayActivity(todayStr) : null;
        const todayLecs = (todayActNpf && todayActNpf.lectures) ? todayActNpf.lectures.length : 0;
        const todayHrs = ((todayActNpf && todayActNpf.totalDurationSecs ? todayActNpf.totalDurationSecs : 0) / 3600);
        return `<span><span style="color:var(--home-pri);font-weight:600;">Today: ${todayHrs.toFixed(2)}h (${todayLecs} ${todayLecs === 1 ? 'lec' : 'lecs'})</span> · ${rollingStats.recentHours.toFixed(1)}h (${rollingStats.recentCount} lecs) in last ${rollingStats.windowLen}d · All-time ${allTimePace.toFixed(2)}h/d (${rollingStats.completedHours.toFixed(1)}h in ${fDaysSince}d) · ${remainingHours.toFixed(1)}h left</span>`;
      })()}
            <button type="button" class="npf-icon-btn" data-action="toggle-npf-info" aria-label="Deadline details" aria-expanded="false">${ICONS.help}</button>
            <div class="npf-popover" id="npf-live-info-pop" hidden>
              ${(() => {
        const todayActNpf = (store && typeof store.getTodayActivity === 'function') ? store.getTodayActivity(todayStr) : null;
        const todayLecs = (todayActNpf && todayActNpf.lectures) ? todayActNpf.lectures.length : 0;
        const todayHrs = ((todayActNpf && todayActNpf.totalDurationSecs ? todayActNpf.totalDurationSecs : 0) / 3600);
        return `Today: <strong>${todayHrs.toFixed(2)}h</strong> (${todayLecs} ${todayLecs === 1 ? 'lecture' : 'lectures'}). `;
      })()}Your rolling 7-day pace is <strong>${paceActual.toFixed(2)}/day</strong> (${rollingStats.recentCount} lectures in ${rollingStats.windowLen} days), projecting finish on <strong>${escapeHtml(fProjStr)}</strong>. All-time avg: <strong>${allTimePace.toFixed(2)}/day</strong> (${activeRatioPct}% active days). Watch <strong>${paceReq.toFixed(2)}/day</strong> everyday to hit <strong>${escapeHtml(targetFinishStr)}</strong>.
            </div>
          </div>
        </div>
      </article>
    `;

    // -----------------------------------------------------------------
    // 5. Journey Map (Overall Syllabus Trajectory) — mounted via DOM helpers
    // -----------------------------------------------------------------
    const jmForecast = projectFinishDate(store);

    // -----------------------------------------------------------------
    // 6. Your Subjects Grid (2x2 Grid)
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

    // -----------------------------------------------------------------
    // 5. Goal Compass Card (Replaces the 3-column static strip)
    // -----------------------------------------------------------------
    const readiness = (typeof store.getReadiness === 'function')
      ? store.getReadiness()
      : (root.AppState && root.AppState.getReadiness ? root.AppState.getReadiness(store) : null);

    const weakestArea = (typeof store.getWeakestArea === 'function')
      ? store.getWeakestArea()
      : (root.AppState && root.AppState.getWeakestArea ? root.AppState.getWeakestArea(store) : null);

    const mockTrend = (typeof store.getMockTrend === 'function')
      ? store.getMockTrend()
      : (root.AppState && root.AppState.getMockTrend ? root.AppState.getMockTrend(store) : null);

    const reasonsList = (Array.isArray(goal.perks) && goal.perks.length > 0)
      ? goal.perks
      : DEFAULT_GOAL.perks;

    const rod = (typeof store.getReasonOfDay === 'function')
      ? store.getReasonOfDay(reasonsList)
      : (root.AppState && root.AppState.getReasonOfDay ? root.AppState.getReasonOfDay(reasonsList) : { reason: reasonsList[0], index: 0, total: reasonsList.length });

    const activeSubjId = activeSubjectItem && activeSubjectItem.c
      ? String(activeSubjectItem.c.id)
      : (primaryMission && primaryMission.course ? String(primaryMission.course.id) : '');
    const activeMissionForSubj = (activeSubjId && Array.isArray(upcomingItems)
      ? upcomingItems.find(u => u && u.course && String(u.course.id) === activeSubjId)
      : null) || primaryMission || null;
    const activeChapterName = activeMissionForSubj && activeMissionForSubj.chapter
      ? (activeMissionForSubj.chapter.name || '')
      : '';
    const activeLectureTitle = activeMissionForSubj && activeMissionForSubj.lecture
      ? (activeMissionForSubj.lecture.title || '')
      : '';
    const dailyTopicQuote = getDailyQuote(daysLeft, activeSubjId, activeChapterName, activeLectureTitle);

    const currentReasonText = (typeof store.currentWhyReasonIndex === 'number' && store.currentWhyReasonIndex >= 0 && store.currentWhyReasonIndex < reasonsList.length)
      ? reasonsList[store.currentWhyReasonIndex]
      : (dailyTopicQuote && dailyTopicQuote.lead
        ? dailyTopicQuote.lead
        : (rod.reason || reasonsList[0] || 'Proof to myself that consistency works'));

    // -----------------------------------------------------------------
    // Section: Today's Tasks (Bullets of Lectures/Rev/PYQ Done + Little Summary)
    // -----------------------------------------------------------------
    const todayActivity = (store && typeof store.getTodayActivity === 'function')
      ? store.getTodayActivity(todayStr)
      : { lectures: [], revisions: [], pyqs: [], chaptersCompleted: [], mocks: [], hours: 0, totalItems: 0 };
    const latestActiveDate = (store && typeof store.getLatestActivityDate === 'function')
      ? store.getLatestActivityDate()
      : null;

    const focusSecsToday = (typeof window !== 'undefined' && window.AppFocusEngine && typeof window.AppFocusEngine.getTodaySecs === 'function')
      ? window.AppFocusEngine.getTodaySecs()
      : 0;
    const studyTimerLabel = (() => {
      if (focusSecsToday >= 60) {
        const totalMins = Math.round(focusSecsToday / 60);
        const h = Math.floor(totalMins / 60);
        const m = totalMins % 60;
        return h > 0 ? (m > 0 ? `${h}h ${m}m` : `${h}h`) : `${m}m`;
      }
      return '0h';
    })();
    const studyTimerHours = focusSecsToday >= 60
      ? `${(focusSecsToday / 3600).toFixed(1).replace(/\.0$/, '')} hrs`
      : '0 hrs';
    const lectureHoursLabel = todayActivity.hours > 0
      ? `${Number(todayActivity.hours).toFixed(1).replace(/\.0$/, '')} hrs`
      : '0 hrs';

    const formatBulletSubjAbbr = (courseId, fallbackName) => {
      if (typeof window !== 'undefined' && window.AppState && typeof window.AppState.getSubjectAbbreviation === 'function') {
        const ab = window.AppState.getSubjectAbbreviation(courseId, fallbackName || '');
        if (ab) return ab;
      }
      const c = store && Array.isArray(store.courses) ? store.courses.find(x => String(x.id) === String(courseId)) : null;
      if (c && c.abbr) return c.abbr;
      return fallbackName || 'Subject';
    };

    let todayBulletsHtml = '';
    if (todayActivity.totalItems > 0) {
      const bullets = [];
      todayActivity.lectures.forEach(lec => {
        const subjAbbr = formatBulletSubjAbbr(lec.courseId, lec.courseName);
        bullets.push(`
          <li class="today-bullet-item">
            <span class="today-bullet-icon bullet-icon-lec" aria-label="Lecture completed" title="Lecture completed">
              <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="5,3 13,8 5,13"></polygon></svg>
            </span>
            <span class="today-bullet-text">
              <strong class="bullet-subj" data-subject="${lec.courseId}" title="${escapeHtml(lec.courseName || subjAbbr)}">[${escapeHtml(subjAbbr)}]</strong>
              <span>${escapeHtml(lec.title)}</span>
              ${lec.duration ? `<span class="bullet-meta">(${escapeHtml(lec.duration)})</span>` : ''}
            </span>
          </li>
        `);
      });

      todayActivity.revisions.forEach(rev => {
        const subjAbbr = formatBulletSubjAbbr(rev.courseId, rev.courseName);
        bullets.push(`
          <li class="today-bullet-item">
            <span class="today-bullet-icon bullet-icon-rev" aria-label="Revision pass completed" title="Revision pass completed">
              <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 8a5.5 5.5 0 0 1 9.4-3.9L13.5 5.5m0-3.5v3.5h-3.5M13.5 8a5.5 5.5 0 0 1-9.4 3.9L2.5 10.5m0 3.5v-3.5h3.5"/></svg>
            </span>
            <span class="today-bullet-text">
              <strong class="bullet-subj" data-subject="${rev.courseId}" title="${escapeHtml(rev.courseName || subjAbbr)}">[${escapeHtml(subjAbbr)}]</strong>
              <span>${escapeHtml(rev.chapterName)} · Revision Pass ${escapeHtml(rev.pass)}</span>
            </span>
          </li>
        `);
      });

      todayActivity.pyqs.forEach(p => {
        const subjAbbr = formatBulletSubjAbbr(p.courseId, p.courseName);
        bullets.push(`
          <li class="today-bullet-item">
            <span class="today-bullet-icon bullet-icon-pyq" aria-label="PYQ completed" title="PYQ completed">
              <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="2"/></svg>
            </span>
            <span class="today-bullet-text">
              <strong class="bullet-subj" data-subject="${p.courseId}" title="${escapeHtml(p.courseName || subjAbbr)}">[${escapeHtml(subjAbbr)}]</strong>
              <span>${escapeHtml(p.chapterName)} · PYQ ${escapeHtml(p.pass)}</span>
            </span>
          </li>
        `);
      });

      todayActivity.chaptersCompleted.forEach(ch => {
        const subjAbbr = formatBulletSubjAbbr(ch.courseId, ch.courseName);
        bullets.push(`
          <li class="today-bullet-item">
            <span class="today-bullet-icon bullet-icon-ch" aria-label="Chapter completed" title="Chapter completed">
              <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 8.5 6.5 12 13 4.5"/></svg>
            </span>
            <span class="today-bullet-text">
              <strong class="bullet-subj" data-subject="${ch.courseId}" title="${escapeHtml(ch.courseName || subjAbbr)}">[${escapeHtml(subjAbbr)}]</strong>
              <span>Completed chapter: ${escapeHtml(ch.chapterName)}</span>
            </span>
          </li>
        `);
      });

      todayBulletsHtml = `
        <ul class="today-bullets-list">
          ${bullets.join('')}
        </ul>
      `;
    } else {
      const emptyTodayMsg = focusSecsToday >= 60
        ? `${studyTimerLabel} (${studyTimerHours}) studied on Study timer today. Mark lectures or revisions in your subjects to log syllabus progress.`
        : 'No tasks completed yet today. Mark lectures or revisions in your subjects to log today\'s progress.';
      todayBulletsHtml = `
        <ul class="today-bullets-list empty">
          <li class="today-bullet-item text-muted">
            <span class="today-bullet-icon bullet-icon-empty" aria-hidden="true">
              <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="5.5"/><polyline points="8 5.2 8 8 10 9.5"/></svg>
            </span>
            <span class="today-bullet-text">${escapeHtml(emptyTodayMsg)}</span>
          </li>
        </ul>
        ${missionCourse ? `
          <div class="today-bullet-resume-wrap">
            <button class="btn btn-xs btn-sub-tint today-quick-resume-btn" data-action="select-course" data-course-id="${missionCourse.id}">
              <span>Start session: ${escapeHtml(missionCourse.cleanName || missionCourse.name)}</span>
              ${ICONS.chevronRight}
            </button>
          </div>
        ` : ''}
      `;
    }

    const todaySummaryText = `Lecture hrs: ${lectureHoursLabel} · Studied: ${studyTimerLabel} · ${todayActivity.lectures.length} lectures / ${todayActivity.pyqs.length} pyq / ${todayActivity.revisions.length} revisions`;

    // -----------------------------------------------------------------
    // Section 1.5: Daily Mission Panel (Today's Summary + Heatmap Calendar + Reminders)
    // -----------------------------------------------------------------
    const dailyGoalMin = 120;
    const focusMinsToday = Math.round(focusSecsToday / 60);
    const dailyGoalPct = Math.min(100, (focusMinsToday / dailyGoalMin) * 100);
    const remainingGoalMin = Math.max(0, dailyGoalMin - focusMinsToday);
    const dmRingR = 20;
    const dmRingCirc = +(2 * Math.PI * dmRingR).toFixed(2);
    const dmRingOff = +(dmRingCirc * (1 - dailyGoalPct / 100)).toFixed(2);
    const dmRingStroke = dailyGoalPct >= 100 ? '#4ade80' : 'var(--home-pri, #5eead4)';

    const dmWalkerProg = focusMinsToday === 0 ? 0 : Math.max(0.05, Math.min(1, dailyGoalPct / 100));
    const dmWalkX = Math.round(26 + dmWalkerProg * 246);
    const dmBubbleTxt = focusMinsToday === 0
      ? 'Your first step starts the streak.'
      : dailyGoalPct >= 100
        ? 'Goal met! Great job!'
        : 'Keep going!';
    const dmBubbleW = Math.max(72, dmBubbleTxt.length * 5.2);

    const dmTiles = [
      { label: 'Studied', val: studyTimerLabel, isZero: focusMinsToday === 0, pct: dailyGoalPct, highlight: true, ico: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>' },
      { label: 'Lecture hrs', val: lectureHoursLabel, isZero: (todayActivity.totalDurationSecs || 0) < 60, pct: Math.min(100, ((todayActivity.totalDurationSecs || 0) / 14400) * 100), highlight: false, ico: '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg>' },
      { label: 'Lectures', val: String(todayActivity.lectures.length), isZero: todayActivity.lectures.length === 0, pct: Math.min(100, (todayActivity.lectures.length / Math.max(0.5, store.getDailyLectureTarget ? store.getDailyLectureTarget() : 1.8)) * 100), highlight: false, ico: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>' },
      { label: 'PYQ / Rev', val: `${todayActivity.pyqs.length} / ${todayActivity.revisions.length}`, isZero: (todayActivity.pyqs.length + todayActivity.revisions.length) === 0, pct: Math.min(100, ((todayActivity.pyqs.length + todayActivity.revisions.length) / 4) * 100), highlight: false, ico: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/></svg>' }
    ];

    const dmTilesHtml = dmTiles.map(t => `
      <div class="dm-tile ${t.highlight ? 'is-highlight' : ''} ${t.isZero ? 'is-zero' : ''}">
        <div class="dm-tile-top">
          <span class="dm-tile-lbl-wrap">${t.ico}<span class="dm-eyebrow">${t.label}</span></span>
        </div>
        <div class="dm-tile-val tabular">${t.val}</div>
        <div class="dm-tile-bar"><div class="dm-tile-fill" style="width:${t.pct}%"></div></div>
      </div>
    `).join('');

    // Build GitHub-style heatmap cells & month stats for curYear/curMonth
    let dmOnGoal = 0;
    let dmMissed = 0;
    let dmCurRun = 0;
    let dmBestStreak = 0;
    const dmCalCells = [];
    for (let pad = 0; pad < firstDayIdx; pad++) {
      dmCalCells.push('<span class="dm-day-cell is-empty" aria-hidden="true"></span>');
    }
    for (let d = 1; d <= totalDaysInMonth; d++) {
      const dateStr = `${curYear}-${String(curMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const status = store.getDateStatus(dateStr);
      const isToday = (dateStr === appDayStr);
      let cls = '';
      let statusDesc = 'Upcoming';
      if (status === 'exam') { cls = 'is-exam'; statusDesc = 'Target GATE 2028 Exam Day'; }
      else if (status === 'active') { cls = 'is-met-3'; statusDesc = 'Active study day (goal met)'; dmOnGoal++; dmCurRun++; dmBestStreak = Math.max(dmBestStreak, dmCurRun); }
      else if (status === 'rest') { cls = 'is-partial'; statusDesc = 'Sunday (planned rest)'; dmCurRun = 0; }
      else if (status === 'missed') { cls = 'is-missed'; statusDesc = 'Missed day'; dmMissed++; dmCurRun = 0; }
      else if (isToday || status === 'today' || status === 'pending') { cls = 'is-today'; statusDesc = 'Today (active until 6 AM)'; }
      else { cls = 'is-future'; }
      if (isToday && !cls.includes('is-today')) cls += ' is-today';
      const tip = `${dateStr} · ${statusDesc} · Click to change color`;
      dmCalCells.push(`
        <button type="button" role="gridcell" class="dm-day-cell ${cls}" data-action="open-date-color-picker" data-date="${dateStr}" title="${escapeHtml(tip)}" aria-label="${escapeHtml(tip)}">
          ${d}
          ${isToday ? '<span class="dm-today-dot" aria-hidden="true"></span>' : ''}
          ${status === 'exam' ? '<span class="dm-exam-tri" aria-hidden="true"></span>' : ''}
        </button>
      `);
    }

    const dmYears = [2026, 2027, 2028];
    const dmActiveYrIdx = Math.max(0, dmYears.indexOf(curYear));
    const dmInsightTxt = remainingGoalMin > 0
      ? `${studyTimerLabel} (${studyTimerHours}) studied today · ${remainingGoalMin}m to hit your 2h goal`
      : `${studyTimerLabel} (${studyTimerHours}) studied today · Daily goal complete!`;
    const dmCtaCourseId = missionCourse ? missionCourse.id : 'focus';
    const dmCtaLabel = missionCourse ? `Start session: ${escapeHtml(missionCourse.cleanName || missionCourse.name)}` : 'Start study timer';

    const todayReadinessCardHtml = `
      <section class="dm-live-shell anim-fade-up anim-stagger-1" id="goal-compass-widget" aria-label="Daily Mission Panel">
        <div class="dm-layout">
          <!-- Left: Today's Summary -->
          <article class="dm-card">
            <header class="dm-summary-hdr">
              <div class="dm-hdr-left">
                <span class="dm-icon-chip">${ICONS.listCalendar}</span>
                <h2 class="dm-title">Today's Summary</h2>
                <time class="dm-pill tabular" datetime="${todayStr}">${formatShortDate(todayStr)}</time>
              </div>
              <div class="dm-hdr-right">
                <button type="button" class="dm-pill dm-pill-mint tabular" data-action="select-course" data-course-id="focus" title="Open Study timer">${studyTimerLabel} studied</button>
                <span class="dm-pill dm-pill-streak tabular">
                  <svg class="dm-flame" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>
                  ${consistency.currentStreak}-day streak
                </span>
              </div>
            </header>

            <div class="dm-hero-row">
              <div class="dm-tiles-grid">${dmTilesHtml}</div>
            </div>

            ${(todayActivity.lectures.length + todayActivity.revisions.length + todayActivity.pyqs.length + todayActivity.chaptersCompleted.length) > 0 ? `<div class="dm-today-bullets-wrap">${todayBulletsHtml}</div>` : ''}

            <div class="dm-insight-row">
              <span class="dm-insight-text tabular">${ICONS.clock} ${escapeHtml(dmInsightTxt)}</span>
              <button type="button" class="dm-icon-btn" data-action="toggle-dm-info" aria-label="How to log progress" aria-expanded="false">${ICONS.help}</button>
              <div class="dm-popover" id="dm-live-info-pop" hidden>
                Mark lectures or revisions in your subjects to log syllabus progress automatically.
              </div>
            </div>

            <div class="dm-cta-row">
              <button type="button" class="dm-cta-btn" data-action="select-course" data-course-id="${dmCtaCourseId}">
                ${ICONS.playCircle}
                <span>${dmCtaLabel}</span>
                <span class="dm-cta-arrow">${ICONS.chevronRight}</span>
              </button>
            </div>

            <div class="dm-walker-scene dm-tick-scene" aria-hidden="true">
              <svg class="dm-walker-svg dm-tick-svg" viewBox="0 0 320 78" fill="none" stroke="var(--home-pri)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <!-- Baseline floor -->
                <line x1="20" y1="68" x2="300" y2="68" stroke-opacity="0.34" stroke-dasharray="4 5" />

                <!-- Twinkling sparkles -->
                <path class="dm-twinkle" style="animation-delay:0s" d="M36 20 L37.3 23 L40.3 24.3 L37.3 25.6 L36 28.6 L34.7 25.6 L31.7 24.3 L34.7 23 Z" stroke-width="1.2" />
                <path class="dm-twinkle" style="animation-delay:1.1s" d="M290 18 L291.5 21.5 L295 23 L291.5 24.5 L290 28 L288.5 24.5 L285 23 L288.5 21.5 Z" stroke-width="1.2" />

                <!-- Standing Clipboard / Task Board -->
                <g class="dm-tick-board">
                  <rect x="134" y="11" width="128" height="57" rx="7" fill="var(--home-tint)" />
                  <rect x="180" y="7" width="36" height="7" rx="3" fill="var(--surface)" />

                  <!-- Task Row 1 -->
                  <rect x="146" y="21" width="9" height="9" rx="2.2" fill="var(--surface)" stroke-width="1.4" />
                  <polyline class="dm-tick-chk c1" points="148.2,25.6 150.3,27.8 154,22.8" stroke-width="1.8" />
                  <line class="dm-tick-txt t1" x1="161" y1="25.5" x2="236" y2="25.5" stroke-width="2" />
                  <circle class="dm-tick-pop p1" cx="247" cy="25.5" r="2.2" fill="var(--home-pri)" stroke="none" />

                  <!-- Task Row 2 -->
                  <rect x="146" y="36" width="9" height="9" rx="2.2" fill="var(--surface)" stroke-width="1.4" />
                  <polyline class="dm-tick-chk c2" points="148.2,40.6 150.3,42.8 154,37.8" stroke-width="1.8" />
                  <line class="dm-tick-txt t2" x1="161" y1="40.5" x2="226" y2="40.5" stroke-width="2" />
                  <circle class="dm-tick-pop p2" cx="237" cy="40.5" r="2.2" fill="var(--home-pri)" stroke="none" />

                  <!-- Task Row 3 -->
                  <rect x="146" y="51" width="9" height="9" rx="2.2" fill="var(--surface)" stroke-width="1.4" />
                  <polyline class="dm-tick-chk c3" points="148.2,55.6 150.3,57.8 154,52.8" stroke-width="1.8" />
                  <line class="dm-tick-txt t3" x1="161" y1="55.5" x2="242" y2="55.5" stroke-width="2" />
                  <circle class="dm-tick-pop p3" cx="252" cy="55.5" r="2.2" fill="var(--home-pri)" stroke="none" />
                </g>

                <!-- Celebration Trophy Badge on right when tasks complete -->
                <g class="dm-tick-badge" transform="translate(274, 34)">
                  <circle cx="10" cy="10" r="10" fill="var(--home-tint)" stroke-width="1.4" />
                  <polyline points="6,10.2 8.8,13 14.5,7.2" stroke-width="1.8" />
                </g>

                <!-- Person standing close to the board & ticking tasks with their hand -->
                <g class="dm-tick-person">
                  <!-- Neat backpack behind torso (completely clear of arms) -->
                  <path d="M104 32 V30.5 Q105.5 29 107 30.5 V32" stroke-width="1.2" opacity="0.85" />
                  <rect x="101" y="32" width="8" height="14.5" rx="2.8" fill="var(--home-tint)" stroke-width="1.4" />
                  <path d="M101 37 Q105 38.8 109 37" stroke-width="1.15" opacity="0.8" />
                  <!-- Head + hair + blinking eye + smile -->
                  <circle cx="111" cy="22" r="7.2" fill="var(--surface)" />
                  <path d="M106 16 C109 11.5 115 11.5 117 16.5" stroke-width="1.5" />
                  <circle class="dm-tick-eye" cx="113.5" cy="21.5" r="1.1" fill="var(--home-pri)" stroke="none" />
                  <path d="M112 25 Q114.5 26.5 116.5 25" stroke-width="1.3" />
                  <!-- Torso & Legs -->
                  <path d="M111 29.5 L111 49" stroke-width="2" />
                  <path d="M111 49 L105 68 M111 49 L117 68" stroke-width="1.85" />
                  <!-- Front-side resting arm (clear of backpack) -->
                  <path d="M111 34 Q117 40 115 47" stroke-width="1.6" />
                  <circle cx="115" cy="48" r="1.7" fill="var(--home-tint)" stroke-width="1.3" />
                  <!-- Right Ticking Arm + Hand directly tapping checkboxes (no pen) -->
                  <g class="dm-tick-arm">
                    <path d="M111 33 Q127 32 144 26" stroke-width="1.8" />
                    <circle cx="146" cy="25.5" r="2.5" fill="var(--home-tint)" stroke-width="1.5" />
                  </g>
                </g>
              </svg>
            </div>
          </article>

          <!-- Right: Heatmap Calendar -->
          <article class="dm-card">
            <header class="dm-cal-top">
              <div class="dm-year-seg" role="tablist" aria-label="Select calendar year">
                <span class="dm-year-slider" style="transform: translateX(${dmActiveYrIdx * 100}%);"></span>
                ${dmYears.map(yr => `<button type="button" role="tab" aria-selected="${yr === curYear}" class="dm-year-btn ${yr === curYear ? 'is-active' : ''}" data-action="select-calendar-year" data-year="${yr}">${yr}</button>`).join('')}
              </div>
              <div class="dm-month-nav">
                <button type="button" class="dm-icon-btn" data-action="prev-calendar-month" aria-label="Previous month">${ICONS.chevronLeft}</button>
                <h3 class="dm-month-title">${MONTH_NAMES[curMonth]} ${curYear}</h3>
                <button type="button" class="dm-icon-btn" data-action="next-calendar-month" aria-label="Next month">${ICONS.chevronRight}</button>
              </div>
            </header>

            <div class="dm-cal-grid-wrap">
              <div class="dm-cal-weekdays" aria-hidden="true">
                <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span class="is-wknd">Sat</span><span class="is-wknd">Sun</span>
              </div>
              <div class="dm-cal-grid" role="grid" aria-label="${MONTH_NAMES[curMonth]} ${curYear} study calendar">
                ${dmCalCells.join('')}
              </div>
            </div>

            <div class="dm-month-stats tabular">
              <div class="dm-mstat"><strong>${dmOnGoal}</strong><span>days on goal</span></div>
              <div class="dm-mstat"><strong>${dmMissed}</strong><span>missed</span></div>
              <div class="dm-mstat"><strong>${dmBestStreak}d</strong><span>best streak</span></div>
            </div>

            <div class="dm-cal-footer">
              <button type="button" class="dm-ghost-btn" data-action="toggle-full-year-calendar" aria-expanded="${!!store.calendarFullYearOpen}">
                ${store.calendarFullYearOpen ? 'Hide full year' : 'Show full year'}
              </button>
            </div>

            <div class="full-year-months-grid ${store.calendarFullYearOpen ? 'expanded' : ''}" style="margin-top:10px;">
              ${miniMonthsHtml}
            </div>
          </article>

          <!-- Bottom: Daily Reminder + Always Remember Quote -->
          <section class="dm-reminders" aria-label="Daily reminders">
            <article class="dm-quote-card is-daily">
              <header class="dm-quote-hdr">
                <span class="dm-quote-label dm-eyebrow">
                  <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
                  Daily reminder
                </span>
              </header>
              <blockquote class="dm-quote-body" id="goal-why-text">“${escapeHtml(currentReasonText)}”</blockquote>
              <p class="dm-quote-sub" id="goal-daily-quote-text">${(() => {
        const raw = String(dailyTopicQuote && dailyTopicQuote.text || '');
        const m = raw.match(/^(.*?)\s+(Tip(?:\s+to\s+master\s+it)?:)\s*([\s\S]*)$/i);
        if (!m) return escapeHtml(raw);
        const rest = m[3] ? (m[3].charAt(0).toUpperCase() + m[3].slice(1)) : '';
        return `${escapeHtml(m[1])}<span class="dm-quote-tip"><span class="dm-quote-tip-label">${escapeHtml(m[2])}</span> ${escapeHtml(rest)}</span>`;
      })()}</p>
            </article>
          </section>
        </div>
      </section>
    `;

    // Assembly of Home Dashboard
    container.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: var(--space-24);">

        <!-- Section 1: Stats Strip (4 Cells: Chapters, Lectures, Hours, Active Days) -->
        <div class="stats-strip anim-fade-up anim-stagger-1">
          <!-- 1. Chapters -->
          <div class="stats-cell">
            <div class="stats-cell-icon">
              ${ICONS.book}
            </div>
            <div class="stats-cell-text">
              <span class="stats-cell-tag">Chapters</span>
              <span class="stats-cell-num">${chaptersLeft} left of ${overall.totalChapters}</span>
              <span class="stats-cell-lbl">${overall.completedChapters} done (${overall.totalChapters > 0 ? Math.round((overall.completedChapters / overall.totalChapters) * 100) : 0}%)</span>
              <div class="stats-mini-bar">
                <div class="stats-mini-bar-fill" style="width: ${overall.totalChapters > 0 ? Math.round((overall.completedChapters / overall.totalChapters) * 100) : 0}%;"></div>
              </div>
            </div>
          </div>

          <!-- 2. Lectures -->
          <div class="stats-cell">
            <div class="stats-cell-icon">
              ${ICONS.playCircle}
            </div>
            <div class="stats-cell-text">
              <span class="stats-cell-tag">Lectures</span>
              <span class="stats-cell-num">${overall.totalLectures - overall.completedLectures} left of ${overall.totalLectures}</span>
              <span class="stats-cell-lbl">${overall.completedLectures} done (${overall.percent}%)</span>
              <div class="stats-mini-bar">
                <div class="stats-mini-bar-fill" style="width: ${overall.percent}%;"></div>
              </div>
            </div>
          </div>

          <!-- 3. Hours -->
          <div class="stats-cell">
            <div class="stats-cell-icon">
              ${ICONS.clock}
            </div>
            <div class="stats-cell-text">
              <span class="stats-cell-tag">Hours</span>
              <span class="stats-cell-num">${(overall.totalHours - overall.completedHours).toFixed(1)}h / ${overall.totalHours}h left</span>
              <span class="stats-cell-lbl">${overall.completedHours}h watched (${overall.percent}%)</span>
              <div class="stats-mini-bar">
                <div class="stats-mini-bar-fill" style="width: ${overall.percent}%;"></div>
              </div>
            </div>
          </div>

          <!-- 4. Active Days -->
          <div class="stats-cell">
            <div class="stats-cell-icon">
              ${ICONS.flame}
            </div>
            <div class="stats-cell-text">
              <span class="stats-cell-tag">Active Days</span>
              <span class="stats-cell-num">${consistency.totalActive} active days</span>
              <span class="stats-cell-lbl">Longest streak ${consistency.longestStreak} days · Current ${consistency.currentStreak}</span>
            </div>
          </div>
        </div>

        <!-- Section 1.5: Today's Tasks & Readiness (50/50 Horizontal Split Card) -->
        ${todayReadinessCardHtml}

        <!-- Section 2: Preparation Journey & This Week's Focus -->
        ${journeyCardHtml}

        <!-- Section 3: Today's Mission & Study Pace Forecast -->
        <div class="home-mission-pace-row anim-fade-up anim-stagger-2">
          ${missionCardHtml}
          ${paceForecastCardHtml}
        </div>

        <!-- Section 4: Revisions & PYQs -->
        <div class="home-parallel-grid single-col anim-fade-up anim-stagger-3">
          <!-- Re-engineered Revisions & PYQs Card -->
          ${revCardHtml}
        </div>

        <!-- Section 5: Journey Map (Overall Syllabus Trajectory) -->
        ${(() => {
          const jmMetric = getJourneyMetric();
          const compH = Number(overall.completedHours || 0);
          const totH = Number(overall.totalHours || 0);
          const hrsPct = totH > 0 ? Math.round((compH / totH) * 100) : 0;
          const subTxt = jmMetric === 'hours'
            ? `${compH.toFixed(1)} of ${totH.toFixed(1)} hrs watched`
            : `${overall.completedLectures} of ${overall.totalLectures} lectures watched`;
          const pctTxt = jmMetric === 'hours' ? `${hrsPct}%` : `${overall.percent}%`;
          return `
        <section class="jm-card anim-fade-up anim-stagger-4" id="jm-root" aria-label="Journey Map">
          <div class="jm-header">
            <div class="jm-title-wrap">
              <span class="home-hdr-with-anim">${homeHeadingAnim('trajectory')}<span class="section-heading">Journey Map</span></span>
              <span class="text-sm text-muted tabular" id="jm-header-sub">${subTxt}</span>
            </div>
            <div class="jm-header-right">
              <div class="jm-seg-ctrl" role="tablist" aria-label="Journey Map metric">
                <button type="button" role="tab" aria-selected="${jmMetric === 'lectures'}" class="jm-seg-btn${jmMetric === 'lectures' ? ' is-active' : ''}" data-action="jm-metric-mode" data-metric="lectures">Lectures</button>
                <button type="button" role="tab" aria-selected="${jmMetric === 'hours'}" class="jm-seg-btn${jmMetric === 'hours' ? ' is-active' : ''}" data-action="jm-metric-mode" data-metric="hours">Hours</button>
              </div>
              <span class="jm-hero-pct tabular" id="jm-hero-pct">${pctTxt}</span>
              <span class="jm-status-chip ${jmForecast.onTrack ? 'is-ahead' : 'is-behind'}">${jmForecast.onTrack ? 'On track' : 'Behind pace'}</span>
            </div>
          </div>
          <div id="jm-bar"></div>
          <div id="jm-subjects"></div>
          <div id="jm-forecast"></div>
        </section>`;
        })()}

        <!-- Section 7: Your Subjects (2x2 Grid) -->
        <div style="display: flex; flex-direction: column; gap: var(--space-12);" class="anim-fade-up anim-stagger-5">
          <div class="section-header-row">
            <span class="home-hdr-with-anim">${homeHeadingAnim('subjects')}<span class="section-heading">Your subjects</span></span>
            <span class="text-sm text-muted">${store.courses.length} GATE CSE subjects</span>
          </div>
          <div class="subjects-2x2-grid">
            ${subjectCardsHtml}
          </div>
        </div>

      </div>
    `;

    mountRevisionCommandCenter(store);
    mountJourneyMap(store);

    requestAnimationFrame(() => {
      const scroller = document.getElementById('home-wins-batches-scroll');
      if (scroller) {
        const defIdx = parseInt(scroller.getAttribute('data-default-batch'), 10) || 0;
        if (defIdx > 0 && scroller.clientWidth > 0) {
          scroller.scrollLeft = defIdx * scroller.clientWidth;
        }
      }
    });
  }

  /**
   * Render Subject Page: Section 10 (Strictly UNCHANGED)
   */
  function renderChaptersView(store, container) {
    const course = store.courses.find(c => c.id === store.activeCourseId);
    if (!course) return;
    if (typeof document !== 'undefined' && document.body && document.body.setAttribute) {
      document.body.setAttribute('data-subject', course.id);
    }

    const cStats = store.courseStats(course.id);
    const hoursPct = cStats.totalHours > 0 ? Math.round((cStats.completedHours / cStats.totalHours) * 100) : 0;
    const hoursRemaining = Math.max(0, (cStats.totalHours - cStats.completedHours)).toFixed(1);
    const lecturesRemaining = Math.max(0, cStats.totalLectures - cStats.completedLectures);

    const r80 = 33;
    const circ80 = +(2 * Math.PI * r80).toFixed(2);
    const lectureOffset = +(circ80 * (1 - (cStats.percent / 100))).toFixed(2);

    let rowsHtml = '';
    let subjectLectureOffset = 0;

    course.chapters.forEach(ch => {
      const st = store.chapterStats(course.id, ch.originalName || ch.name);
      const isExpanded = store.expandedChapters.has(`${course.id}:::${ch.originalName || ch.name}`);
      const chData = st.chData;

      const r1Checked = !!chData.r1;
      const r2Checked = !!chData.r2;
      const r3Checked = !!chData.r3;
      const r4Checked = !!chData.r4;
      const pyq1Checked = !!chData.pyq1;
      const pyq2Checked = !!chData.pyq2;

      const pct = st.totalVideos > 0 ? Math.round((st.completedVideos / st.totalVideos) * 100) : 0;
      const rowClass = ch.isSyllabus ? 'chapter-row syllabus-row' : (st.status === 'mastered' ? 'chapter-row mastered' : 'chapter-row');
      const syllabusBadge = ch.isSyllabus ? '<span class="badge-optional" style="margin-left: 6px;">Optional</span>' : '';

      rowsHtml += `
        <tr class="${rowClass}" data-chapter-key="${course.id}:::${ch.originalName || ch.name}">
          <!-- 1. Chapter -->
          <td class="chapter-col-name">
            <div class="chapter-name-cell">
              <button class="accordion-chevron-btn ${isExpanded ? 'expanded' : ''}" data-action="toggle-accordion" data-chapter-key="${course.id}:::${ch.originalName || ch.name}" aria-label="Toggle lecture details">
                ${ICONS.chevronRight}
              </button>
              <span class="chapter-title-text font-medium">${ch.name}</span>
              ${syllabusBadge}
            </div>
          </td>

          <!-- 2. Lectures watched + progress bar + duration -->
          <td class="chapter-col-lectures">
            <div class="chapter-lectures-cell">
              <div class="lectures-cell-top">
                <span class="lectures-cell-fraction">${st.completedVideos} of ${st.totalVideos}</span>
                <span class="lectures-cell-percent">${pct}%</span>
              </div>
              <div class="lectures-cell-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
                <div class="lectures-cell-fill" style="width: ${pct}%;"></div>
              </div>
              <div class="lectures-cell-hours">
                ${st.completedHours} of ${st.totalHours} hrs
              </div>
            </div>
          </td>

          <!-- 3. Completed on -->
          <td class="chapter-col-date chapter-date-cell">
            <button class="btn-date-pill ${chData.completed_date ? 'has-date' : ''}" data-action="open-date-picker" data-chapter-key="${course.id}:::${ch.originalName || ch.name}" data-stage="completed_date" title="${chData.completed_date ? `Completed on ${chData.completed_date}` : 'Set completion date'}">
              ${ICONS.calendar}
              <span>${chData.completed_date ? formatShortDate(chData.completed_date) : '—'}</span>
            </button>
          </td>

          <!-- 4. Revisions (R1..R4) -->
          <td class="chapter-col-revisions chapter-chips-cell">
            <div class="chips-group">
              <div class="chip-unit">
                <button class="chip-sq-btn ${r1Checked ? 'checked' : ''}" data-action="toggle-revision" data-chapter-key="${course.id}:::${ch.originalName || ch.name}" data-rev="r1" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" aria-label="Toggle Revision 1" title="Toggle Revision 1">R1</button>
                <span class="chip-date-caption ${chData.r1_date ? '' : 'empty'}" data-action="open-date-picker" data-chapter-key="${course.id}:::${ch.originalName || ch.name}" data-stage="r1_date" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" role="button" tabindex="0" title="${chData.r1_date ? `R1 completed on ${chData.r1_date} (click to change)` : 'Set R1 date'}">${chData.r1_date ? formatShortDate(chData.r1_date) : '—'}</span>
              </div>
              <div class="chip-unit">
                <button class="chip-sq-btn ${r2Checked ? 'checked' : ''}" data-action="toggle-revision" data-chapter-key="${course.id}:::${ch.originalName || ch.name}" data-rev="r2" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" aria-label="Toggle Revision 2" title="Toggle Revision 2">R2</button>
                <span class="chip-date-caption ${chData.r2_date ? '' : 'empty'}" data-action="open-date-picker" data-chapter-key="${course.id}:::${ch.originalName || ch.name}" data-stage="r2_date" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" role="button" tabindex="0" title="${chData.r2_date ? `R2 completed on ${chData.r2_date} (click to change)` : 'Set R2 date'}">${chData.r2_date ? formatShortDate(chData.r2_date) : '—'}</span>
              </div>
              <div class="chip-unit">
                <button class="chip-sq-btn ${r3Checked ? 'checked' : ''}" data-action="toggle-revision" data-chapter-key="${course.id}:::${ch.originalName || ch.name}" data-rev="r3" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" aria-label="Toggle Revision 3" title="Toggle Revision 3">R3</button>
                <span class="chip-date-caption ${chData.r3_date ? '' : 'empty'}" data-action="open-date-picker" data-chapter-key="${course.id}:::${ch.originalName || ch.name}" data-stage="r3_date" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" role="button" tabindex="0" title="${chData.r3_date ? `R3 completed on ${chData.r3_date} (click to change)` : 'Set R3 date'}">${chData.r3_date ? formatShortDate(chData.r3_date) : '—'}</span>
              </div>
              <div class="chip-unit">
                <button class="chip-sq-btn ${r4Checked ? 'checked' : ''}" data-action="toggle-revision" data-chapter-key="${course.id}:::${ch.originalName || ch.name}" data-rev="r4" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" aria-label="Toggle Revision 4" title="Toggle Revision 4">R4</button>
                <span class="chip-date-caption ${chData.r4_date ? '' : 'empty'}" data-action="open-date-picker" data-chapter-key="${course.id}:::${ch.originalName || ch.name}" data-stage="r4_date" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" role="button" tabindex="0" title="${chData.r4_date ? `R4 completed on ${chData.r4_date} (click to change)` : 'Set R4 date'}">${chData.r4_date ? formatShortDate(chData.r4_date) : '—'}</span>
              </div>
            </div>
          </td>

          <!-- 5. PYQs (P1..P2) -->
          <td class="chapter-col-pyqs chapter-chips-cell pyq-divider-cell">
            <div class="chips-group">
              <div class="chip-unit">
                <button class="chip-sq-btn ${pyq1Checked ? 'checked' : ''}" data-action="toggle-revision" data-chapter-key="${course.id}:::${ch.originalName || ch.name}" data-rev="pyq1" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" aria-label="Toggle PYQ 1" title="Toggle PYQ 1">P1</button>
                <span class="chip-date-caption ${chData.pyq1_date ? '' : 'empty'}" data-action="open-date-picker" data-chapter-key="${course.id}:::${ch.originalName || ch.name}" data-stage="pyq1_date" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" role="button" tabindex="0" title="${chData.pyq1_date ? `PYQ 1 completed on ${chData.pyq1_date} (click to change)` : 'Set PYQ 1 date'}">${chData.pyq1_date ? formatShortDate(chData.pyq1_date) : '—'}</span>
              </div>
              <div class="chip-unit">
                <button class="chip-sq-btn ${pyq2Checked ? 'checked' : ''}" data-action="toggle-revision" data-chapter-key="${course.id}:::${ch.originalName || ch.name}" data-rev="pyq2" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" aria-label="Toggle PYQ 2" title="Toggle PYQ 2">P2</button>
                <span class="chip-date-caption ${chData.pyq2_date ? '' : 'empty'}" data-action="open-date-picker" data-chapter-key="${course.id}:::${ch.originalName || ch.name}" data-stage="pyq2_date" data-course-id="${course.id}" data-chapter-name="${ch.originalName || ch.name}" role="button" tabindex="0" title="${chData.pyq2_date ? `PYQ 2 completed on ${chData.pyq2_date} (click to change)` : 'Set PYQ 2 date'}">${chData.pyq2_date ? formatShortDate(chData.pyq2_date) : '—'}</span>
              </div>
            </div>
          </td>

          <!-- 6. Status Pill -->
          <td class="chapter-col-status chapter-status-cell">
            <span class="status-pill status-${st.status}">
              ${st.statusLabel || (st.status === 'mastered' ? 'Mastered' : (st.status === 'revising' ? 'Revision' : (st.status === 'lectures-done' ? 'Lectures Done' : (st.status === 'started' || st.status === 'in-progress' ? 'Started' : 'Not started'))))}
            </span>
          </td>
        </tr>
      `;

      // Accordion expanded row (exclude syllabus videos from lecture serial numbering)
      const chLectures = ch.videos || ch.lectures || [];
      const isSylLecture = (lec) => Boolean(ch.isSyllabus || (lec && lec.isSyllabus) || /\bsyllabus\b/i.test(String((lec && lec.title) || '')));
      const chSerials = chLectures.map((lec) => {
        if (isSylLecture(lec)) return null;
        subjectLectureOffset += 1;
        return subjectLectureOffset;
      });
      if (isExpanded) {
        let lecturesListHtml = chLectures.map((lec, lecIdx) => {
          const serialNum = chSerials[lecIdx];
          const isDone = store.isLectureCompleted(lec.id);
          const watchedDate = store.state.lecture_dates ? store.state.lecture_dates[lec.id] : null;
          const badgeHtml = serialNum != null
            ? `<span class="lecture-serial-badge tabular" aria-label="Lecture ${serialNum}">${serialNum}</span>`
            : `<span class="lecture-serial-badge is-syllabus" aria-label="Syllabus" title="Syllabus (not counted in lecture serial numbers)">—</span>`;

          return `
            <div class="lecture-row-item ${isDone ? 'completed' : ''}">
              <div class="lecture-row-left">
                <input type="checkbox" class="lecture-check-input" data-action="toggle-lecture" data-video-id="${lec.id}" ${isDone ? 'checked' : ''} aria-label="Mark ${escapeHtml(lec.title || `Lecture ${lec.id}`)} as completed">
                ${badgeHtml}
                <span class="lecture-num-title" title="${escapeHtml(lec.title || `Lecture ${lec.id}`)}">${escapeHtml(lec.title || `Lecture ${lec.id}`)}</span>
              </div>

              <div class="lecture-row-right">
                <span class="lecture-duration-tag">${escapeHtml(lec.duration || '')}</span>
                <button class="lecture-date-btn ${watchedDate ? 'has-date' : ''}" data-action="open-lecture-date-picker" data-video-id="${lec.id}" title="${watchedDate ? `Watched on ${watchedDate}` : 'Set watch date'}">
                  ${ICONS.calendar}
                  <span>${watchedDate ? formatShortDate(watchedDate) : '—'}</span>
                </button>
              </div>
            </div>
          `;
        }).join('');

        rowsHtml += `
          <tr class="accordion-expanded-row">
            <td colspan="6" class="accordion-panel-td">
              <div class="accordion-inner-panel">
                <div class="accordion-panel-header">
                  <span class="accordion-panel-title">LECTURES IN THIS CHAPTER (${st.completedVideos}/${st.totalVideos} WATCHED)</span>
                  <button class="btn-chapter-mark-all" data-action="mark-chapter-done" data-course-id="${course.id}" data-chapter-name="${escapeHtml(ch.originalName || ch.name)}">
                    ${st.completedVideos === st.totalVideos ? 'Uncheck all' : 'Mark all watched'}
                  </button>
                </div>
                <div class="lectures-compact-list">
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
          <div class="progress-strip-cell cell-lectures-kpi">
            <div class="circular-wrap-80" title="${cStats.percent}% lectures completed">
              <svg class="circular-svg-80" viewBox="0 0 80 80">
                <circle class="circle-track-80" cx="40" cy="40" r="33"></circle>
                <circle class="circle-meter-80" cx="40" cy="40" r="33" style="stroke-dasharray: ${circ80}; stroke-dashoffset: ${lectureOffset};"></circle>
              </svg>
              <div class="circular-val-80">${cStats.percent}%</div>
            </div>
            <div class="strip-text-box">
              <span class="strip-label">Lectures watched</span>
              <div class="strip-val-row">
                <span class="strip-big-num">${cStats.completedLectures}</span>
                <span class="strip-total-num">/ ${cStats.totalLectures}</span>
              </div>
              <span class="strip-caption">${lecturesRemaining} lectures remaining</span>
            </div>
          </div>

          <div class="progress-strip-cell cell-duration-kpi">
            <div class="strip-text-box">
              <span class="strip-label">Study duration</span>
              <div class="strip-val-row">
                <span class="strip-big-num font-mono">${cStats.completedHours}</span>
                <span class="strip-total-num">/ ${cStats.totalHours} hrs</span>
              </div>
              <span class="strip-caption">${cStats.completedHours} hrs watched · ${hoursRemaining} hrs left</span>
            </div>
          </div>

          <div class="progress-strip-cell cell-mastery-kpi">
            <div class="strip-text-box">
              <span class="strip-label">Syllabus mastery</span>
              <div class="strip-val-row">
                <span class="strip-big-num">${cStats.completedChapters}</span>
                <span class="strip-total-num">/ ${cStats.totalChapters} chapters</span>
              </div>
              <span class="strip-caption">Revisions: <strong>${cStats.revisionPasses !== undefined ? cStats.revisionPasses : (cStats.totalRevisionsDone || 0)}</strong> passes</span>
            </div>
            ${cStats.latestDate ? `<span class="date-pill-themed cell-corner-badge">${cStats.percent === 100 ? 'Completed:' : 'Latest:'} ${cStats.latestDate}</span>` : ''}
          </div>
        </div>

        <!-- Chapters Table Card -->
        <div class="chapters-table-card">
          <div class="table-responsive-box">
            <table class="chapters-matrix-table" aria-label="Chapter progress matrix">
              <thead>
                <tr>
                  <th scope="col" style="width: 26%;">Chapter</th>
                  <th scope="col" style="width: 20%;">Lectures</th>
                  <th scope="col" style="width: 13%;">Completed on</th>
                  <th scope="col" style="width: 16%;">Revisions</th>
                  <th scope="col" style="width: 10%;">PYQs</th>
                  <th scope="col" style="width: 15%;">Status</th>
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
  function renderGoalModal(storeOrGoal, container) {
    if (!container) return;
    const currentGoal = getStoredGoal();
    const perksText = (currentGoal.perks || []).join('\n');
    const store = (storeOrGoal && typeof storeOrGoal.getTargetMockScore === 'function') ? storeOrGoal : null;
    const targetMockScore = store ? store.getTargetMockScore() : 70;

    container.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-header">
            <span class="modal-title">Edit goal & compass</span>
            <button class="modal-close-btn" data-action="close-modal" aria-label="Close dialog">
              ${ICONS.close}
            </button>
          </div>
          <div class="modal-body" style="display: flex; flex-direction: column; gap: var(--space-16);">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-12);">
              <div>
                <label for="goal-air-input" class="text-sm font-semibold" style="display: block; margin-bottom: 6px;">Target AIR (1 to 9999)</label>
                <input type="number" id="goal-air-input" min="1" max="9999" value="${currentGoal.air}" class="input-text" style="font-variant-numeric: tabular-nums;">
              </div>
              <div>
                <label for="goal-target-mock-input" class="text-sm font-semibold" style="display: block; margin-bottom: 6px;">Target mock score (%)</label>
                <input type="number" id="goal-target-mock-input" min="10" max="100" value="${targetMockScore}" class="input-text" style="font-variant-numeric: tabular-nums;">
              </div>
            </div>
            <div>
              <label for="goal-campus-input" class="text-sm font-semibold" style="display: block; margin-bottom: 6px;">Dream campus</label>
              <input type="text" id="goal-campus-input" maxlength="60" value="${escapeHtml(currentGoal.campus)}" class="input-text" placeholder="e.g. IIT Bombay">
            </div>
            <div>
              <label for="goal-course-input" class="text-sm font-semibold" style="display: block; margin-bottom: 6px;">Target programme</label>
              <input type="text" id="goal-course-input" maxlength="60" value="${escapeHtml(currentGoal.course)}" class="input-text" placeholder="e.g. M.Tech in CSE">
            </div>
            <div>
              <label for="goal-perks-input" class="text-sm font-semibold" style="display: block; margin-bottom: 6px;">
                Your why / reasons to keep going (up to 6, one per line, max 80 chars each)
              </label>
              <textarea id="goal-perks-input" rows="5" class="input-text" placeholder="Enter one reason per line (max 6 lines)...">${escapeHtml(perksText)}</textarea>
              <span class="text-xs text-muted" style="display: block; margin-top: 4px;">Rotates daily on your Goal compass card at the 5 AM study rollover.</span>
            </div>
          </div>
          <div class="modal-footer" style="display: flex; justify-content: flex-end; gap: var(--space-8); border-top: 1px solid var(--border); padding-top: var(--space-12);">
            <button class="btn" data-action="close-modal">Cancel</button>
            <button class="btn btn-primary" data-action="save-goal">Save goal</button>
          </div>
        </div>
      </div>
    `;


    if (typeof window !== 'undefined' && window.PageCritters) {
      const titleBtn = container.querySelector('#critter-title-btn');
      if (titleBtn && typeof window.PageCritters.mountTitleMascot === 'function') {
        window.PageCritters.mountTitleMascot(cStats.course.id, titleBtn);
      }
      if (typeof window.PageCritters.initPageCritters === 'function') {
        window.PageCritters.initPageCritters(cStats.course.id);
      }
    }
  }

  /**
   * Render Log Mock Exam Modal Dialog
   */
  function renderMockModal(store, container) {
    if (!container) return;
    const todayStr = getAppDayDateStr();

    container.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-header">
            <span class="modal-title">Log a mock test</span>
            <button class="modal-close-btn" data-action="close-modal" aria-label="Close dialog">
              ${ICONS.close}
            </button>
          </div>
          <div class="modal-body" style="display: flex; flex-direction: column; gap: var(--space-16);">
            <div>
              <label for="mock-date-input" class="text-sm font-semibold" style="display: block; margin-bottom: 6px;">Test date</label>
              <input type="date" id="mock-date-input" value="${todayStr}" class="input-text">
            </div>
            <div>
              <label for="mock-name-input" class="text-sm font-semibold" style="display: block; margin-bottom: 6px;">Test name (optional)</label>
              <input type="text" id="mock-name-input" maxlength="60" placeholder="e.g. Made Easy CBT 1, Ace Test 3" class="input-text">
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-12);">
              <div>
                <label for="mock-score-input" class="text-sm font-semibold" style="display: block; margin-bottom: 6px;">Your score</label>
                <input type="number" id="mock-score-input" step="0.25" min="0" max="1000" placeholder="e.g. 58" class="input-text" style="font-variant-numeric: tabular-nums;">
              </div>
              <div>
                <label for="mock-total-input" class="text-sm font-semibold" style="display: block; margin-bottom: 6px;">Total marks</label>
                <input type="number" id="mock-total-input" min="1" max="1000" value="100" class="input-text" style="font-variant-numeric: tabular-nums;">
              </div>
            </div>
          </div>
          <div class="modal-footer" style="display: flex; justify-content: flex-end; gap: var(--space-8); border-top: 1px solid var(--border); padding-top: var(--space-12);">
            <button class="btn" data-action="close-modal">Cancel</button>
            <button class="btn btn-primary" data-action="save-mock">Save mock</button>
          </div>
        </div>
      </div>
    `;
    setTimeout(() => {
      const inp = document.getElementById('mock-score-input');
      if (inp) inp.focus();
    }, 50);
  }

  /**
   * Render User Name Editor Modal Dialog
   */
  function renderUserNameModal(storeOrName, container) {
    if (!container) return;
    const currentName = (storeOrName && typeof storeOrName.getUserName === 'function')
      ? storeOrName.getUserName()
      : (typeof storeOrName === 'string' && storeOrName !== 'Nandini' ? storeOrName : 'Nandini :)');

    container.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-header">
            <span class="modal-title">Set your name</span>
            <button class="modal-close-btn" data-action="close-modal" aria-label="Close dialog">
              ${ICONS.close}
            </button>
          </div>
          <div class="modal-body" style="display: flex; flex-direction: column; gap: var(--space-16);">
            <div>
              <label for="user-name-input" class="text-sm font-semibold" style="display: block; margin-bottom: 6px;">Your name</label>
              <input type="text" id="user-name-input" maxlength="40" value="${escapeHtml(currentName)}" class="input-text" placeholder="e.g. Nandini :)">
              <span class="text-xs text-muted" style="display: block; margin-top: 6px;">Shown in your daily study desk greeting.</span>
            </div>
          </div>
          <div class="modal-footer" style="display: flex; justify-content: flex-end; gap: var(--space-8); border-top: 1px solid var(--border); padding-top: var(--space-12);">
            <button class="btn" data-action="close-modal">Cancel</button>
            <button class="btn btn-primary" data-action="save-user-name">Save name</button>
          </div>
        </div>
      </div>
    `;


    if (typeof window !== 'undefined' && window.PageCritters) {
      const titleBtn = container.querySelector('#critter-title-btn');
      if (titleBtn && typeof window.PageCritters.mountTitleMascot === 'function') {
        window.PageCritters.mountTitleMascot(cStats.course.id, titleBtn);
      }
      if (typeof window.PageCritters.initPageCritters === 'function') {
        window.PageCritters.initPageCritters(cStats.course.id);
      }
    }
  }

  /**
   * Render Weekly Target Editor Modal Dialog
   */
  function renderWeeklyTargetModal(store, container) {
    if (!container) return;
    const weekProgress = (store && typeof store.getWeekProgress === 'function')
      ? store.getWeekProgress()
      : (root.AppState && root.AppState.getWeekProgress ? root.AppState.getWeekProgress(store) : { target: 18, defaultTarget: 18, isCustomTarget: false, daysRemaining: 7 });

    const currentVal = weekProgress.target;
    const defaultVal = weekProgress.defaultTarget;
    const isCustom = weekProgress.isCustomTarget;

    container.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-header">
            <span class="modal-title">Edit weekly target</span>
            <button class="modal-close-btn" data-action="close-modal" aria-label="Close dialog">
              ${ICONS.close}
            </button>
          </div>
          <div class="modal-body" style="display: flex; flex-direction: column; gap: var(--space-16);">
            <div>
              <label for="weekly-target-input" class="text-sm font-semibold" style="display: block; margin-bottom: 6px;">
                Target lectures per week
              </label>
              <input type="number" id="weekly-target-input" min="1" max="500" value="${currentVal}" class="input-text" style="font-variant-numeric: tabular-nums;">
              <span class="text-xs text-muted" style="display: block; margin-top: 6px;">
                Default pace at <strong>${(store.getDailyLectureTarget ? store.getDailyLectureTarget() : 1.8).toFixed(2)} lectures/day</strong> everyday is <strong>${defaultVal} lectures/week</strong> (${weekProgress.daysRemaining} days left in this Mon–Sun cycle).
              </span>
            </div>
          </div>
          <div class="modal-footer" style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border); padding-top: var(--space-12);">
            <div>
              ${isCustom ? `
                <button class="btn btn-sm btn-sub-outline" data-action="reset-weekly-target">
                  Reset to default (${defaultVal}/wk)
                </button>
              ` : ''}
            </div>
            <div style="display: flex; gap: var(--space-8);">
              <button class="btn" data-action="close-modal">Cancel</button>
              <button class="btn btn-primary" data-action="save-weekly-target">Save target</button>
            </div>
          </div>
        </div>
      </div>
    `;
    setTimeout(() => {
      const inp = document.getElementById('weekly-target-input');
      if (inp) {
        inp.focus();
        inp.select();
      }
    }, 50);
  }

  /**
   * Render Title Selector Modal Dialog
   */
  function renderTitleSelectorModal(store, container) {
    if (!container) return;
    const winsMap = (store && store.getWins ? store.getWins() : {}) || {};
    const winsEngine = (typeof window !== 'undefined' && window.GATE_WINS_ENGINE) ? window.GATE_WINS_ENGINE : null;
    const totalXp = winsEngine ? winsEngine.computeTotalXp(winsMap) : 0;
    const levelInfo = winsEngine ? winsEngine.getLevel(totalXp) : { level: 1, name: 'Starter', title: 'Novice Aspirant' };
    const currentTitle = store && store.getSelectedTitle ? store.getSelectedTitle() : 'Novice Aspirant';

    const titleOptions = winsEngine ? winsEngine.getTitleOptions(winsMap, levelInfo.level) : [
      { id: 'lvl_1', title: 'Novice Aspirant', source: 'Default' }
    ];

    container.innerHTML = `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="title-modal-heading">
        <div class="modal-card modal-card-sm">
          <div class="modal-header">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span class="modal-title" id="title-modal-heading">Aspirant Titles</span>
            </div>
            <button class="modal-close-btn" data-action="close-modal" aria-label="Close dialog">
              ${ICONS.close}
            </button>
          </div>
          <div class="modal-body" style="display: flex; flex-direction: column; gap: var(--space-12);">
            <p class="text-xs text-muted" style="margin: 0;">
              Earn new titles by leveling up and unlocking legendary achievements. Choose which title appears next to your name.
            </p>
            <div class="titles-selection-list">
              ${titleOptions.map(t => {
      const isSelected = (t.title.toLowerCase() === currentTitle.toLowerCase());
      return `
                  <button class="title-option-card ${isSelected ? 'selected' : ''}" data-action="select-title" data-title="${escapeHtml(t.title)}" role="radio" aria-checked="${isSelected}">
                    <div class="title-option-left">
                      <span class="title-radio-circle"></span>
                      <div class="title-text-wrap">
                        <span class="title-option-name">${escapeHtml(t.title)}</span>
                        <span class="title-option-source">Unlocked via ${escapeHtml(t.source)}</span>
                      </div>
                    </div>
                    ${isSelected ? `<span class="title-active-badge">Active</span>` : ''}
                  </button>
                `;
    }).join('')}
            </div>
          </div>
          <div class="modal-footer" style="display: flex; justify-content: flex-end; border-top: 1px solid var(--border); padding-top: var(--space-12);">
            <button class="btn btn-primary" data-action="close-modal">Done</button>
          </div>
        </div>
      </div>
    `;


    if (typeof window !== 'undefined' && window.PageCritters) {
      const titleBtn = container.querySelector('#critter-title-btn');
      if (titleBtn && typeof window.PageCritters.mountTitleMascot === 'function') {
        window.PageCritters.mountTitleMascot(cStats.course.id, titleBtn);
      }
      if (typeof window.PageCritters.initPageCritters === 'function') {
        window.PageCritters.initPageCritters(cStats.course.id);
      }
    }
  }

  /**
   * Render Legendary Win Modal Dialog with Brag Text Copy
   */
  function renderLegendaryWinModal(win, store, container) {
    if (!container || !win) return;
    const celebrationBonus = (typeof window !== 'undefined' && window.GATE_WINS_ENGINE)
      ? window.GATE_WINS_ENGINE.getCelebrationLine(win.id)
      : 'History remembers those who endure.';

    const bragText = `🏆 Unlocked Legendary Achievement in GATE CSE Tracker: "${win.title}" — ${win.desc}! Earned +${win.xp} XP.`;

    container.innerHTML = `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="legendary-modal-title">
        <div class="modal-card modal-card-legendary">
          <div class="legendary-crown-glow">
            <svg class="legendary-crown-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path>
              <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path>
              <path d="M4 22h16"></path>
              <path d="M10 14.66V17c0 .55-.45 1-1 1H8c-.55 0-1 .45-1 1v1h10v-1c0-.55-.45-1-1-1h-1c-.55 0-1-.45-1-1v-2.34"></path>
              <path d="M18 2H6v7a6 6 0 0 0 12 0V2z"></path>
            </svg>
          </div>
          <div class="legendary-card-header">
            <span class="legendary-eyebrow">LEGENDARY ACHIEVEMENT UNLOCKED</span>
            <h2 class="legendary-title" id="legendary-modal-title">${escapeHtml(win.title)}</h2>
            <span class="legendary-xp-pill">+${win.xp} XP</span>
          </div>
          <div class="legendary-card-body">
            <p class="legendary-desc">${escapeHtml(win.desc)}</p>
            <div class="legendary-quote-box">
              <span class="legendary-quote-text">“${escapeHtml(celebrationBonus)}”</span>
            </div>
          </div>
          <div class="legendary-card-footer">
            <button class="btn btn-primary btn-copy-brag" data-action="copy-brag-text" data-brag="${escapeHtml(bragText)}">
              ${ICONS.copy}
              <span>Copy brag text</span>
            </button>
            <button class="btn" data-action="close-modal">Close</button>
          </div>
        </div>
      </div>
    `;


    if (typeof window !== 'undefined' && window.PageCritters) {
      const titleBtn = container.querySelector('#critter-title-btn');
      if (titleBtn && typeof window.PageCritters.mountTitleMascot === 'function') {
        window.PageCritters.mountTitleMascot(cStats.course.id, titleBtn);
      }
      if (typeof window.PageCritters.initPageCritters === 'function') {
        window.PageCritters.initPageCritters(cStats.course.id);
      }
    }
  }

  /**
   * Render 400 Wins Gallery Modal Dialog (Outlined Game HUD)
   */
  function renderWinsGalleryModal(store, container, activeTab = 'all', categoryFilter = 'all', sortBy = 'default', searchQuery = '') {
    if (!container) return;

    const winsMap = (store && store.getWins ? store.getWins() : {}) || {};
    const winsList = (typeof window !== 'undefined' && Array.isArray(window.GATE_WINS)) ? window.GATE_WINS : [];
    const winsEngine = (typeof window !== 'undefined' && (window.GATE_WINS_ENGINE || window.WinsEngine))
      ? (window.GATE_WINS_ENGINE || window.WinsEngine)
      : null;

    const unlockedIds = Object.keys(winsMap);
    const unlockedCount = unlockedIds.length;
    const totalCount = winsList.length || 400;
    const lockedCount = Math.max(0, totalCount - unlockedCount);
    const overallPct = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

    const totalXp = winsEngine ? winsEngine.computeTotalXp(winsMap) : 0;
    const levelInfo = winsEngine
      ? winsEngine.getLevel(totalXp)
      : { level: 1, name: 'Starter', title: 'Novice Aspirant', percent: 0, xpIntoLevel: 0, xpNeededForLevel: 75, xpToNext: 75 };

    const stats = (winsEngine && store) ? winsEngine.getStats(store, store.getNow ? store.getNow() : new Date()) : null;

    const theme = (typeof window !== 'undefined' && window.GateCelebrations && typeof window.GateCelebrations.getTodayTheme === 'function')
      ? window.GateCelebrations.getTodayTheme(store && store.getNow ? store.getNow() : new Date())
      : { emoji: '🏆', name: 'Today', accent: '#14B8A6', accent2: '#38BDF8', dayPri: '#14B8A6' };

    const svgIcon = (key, cls = 'ach-svg-icon') => {
      if (typeof window !== 'undefined' && typeof window.getWinIconSvg === 'function') {
        return window.getWinIconSvg(key, cls);
      }
      return ICONS.trophy;
    };
    const iconKeyFor = (w) => {
      if (typeof window !== 'undefined' && typeof window.getWinIconKey === 'function') {
        return window.getWinIconKey(w);
      }
      return 'star';
    };

    const CAT_META = {
      lectures: { label: 'Lectures', icon: 'play-circle', unit: 'lectures' },
      hours: { label: 'Hours', icon: 'clock', unit: 'hrs' },
      chapters: { label: 'Chapters', icon: 'book-open', unit: 'chapters' },
      subjects: { label: 'Subjects', icon: 'brain', unit: '%' },
      streaks: { label: 'Streaks', icon: 'flame', unit: 'days' },
      active_days: { label: 'Active days', icon: 'calendar-check', unit: 'days' },
      single_day: { label: 'Single-day', icon: 'bolt', unit: '' },
      weekly_monthly: { label: 'Weekly & Monthly', icon: 'chart-up', unit: '' },
      pace: { label: 'Pace & Target', icon: 'gauge', unit: '' },
      revisions: { label: 'Revision & PYQ', icon: 'repeat', unit: 'chapters' },
      mocks: { label: 'Mocks', icon: 'target', unit: '' },
      aptitude: { label: 'Aptitude', icon: 'sigma', unit: '' },
      habits: { label: 'Habits', icon: 'checklist', unit: '' },
      meta: { label: 'Meta', icon: 'gem', unit: '' },
      journey: { label: 'Journey', icon: 'compass', unit: 'days' }
    };

    const catStats = {};
    const rarityStats = {
      common: { unlocked: 0, total: 0 },
      uncommon: { unlocked: 0, total: 0 },
      rare: { unlocked: 0, total: 0 },
      epic: { unlocked: 0, total: 0 },
      legendary: { unlocked: 0, total: 0 }
    };

    winsList.forEach(w => {
      const unl = Boolean(winsMap[w.id]);
      if (!catStats[w.category]) catStats[w.category] = { unlocked: 0, total: 0 };
      catStats[w.category].total++;
      if (unl) catStats[w.category].unlocked++;
      if (rarityStats[w.tier]) {
        rarityStats[w.tier].total++;
        if (unl) rarityStats[w.tier].unlocked++;
      }
    });

    const CATEGORIES = [
      { id: 'all', label: 'All', icon: 'trophy', unlocked: unlockedCount, total: totalCount },
      ...Object.keys(CAT_META)
        .filter(id => catStats[id] && catStats[id].total > 0)
        .map(id => ({
          id,
          label: CAT_META[id].label,
          icon: CAT_META[id].icon,
          unlocked: catStats[id].unlocked,
          total: catStats[id].total
        }))
    ];

    const getProgInfo = (w) => {
      if (winsMap[w.id]) return { value: 1, target: 1, pct: 100, ratio: 1 };
      if (!stats || typeof w.progress !== 'function') return { value: 0, target: 0, pct: 0, ratio: 0 };
      try {
        const p = w.progress(stats);
        if (p && p.target > 0) {
          const val = Math.min(p.target, Math.max(0, Number(p.value) || 0));
          const ratio = Math.min(1, val / p.target);
          return { value: val, target: p.target, pct: Math.round(ratio * 100), ratio };
        }
      } catch (e) { }
      return { value: 0, target: 0, pct: 0, ratio: 0 };
    };

    // Next Up strip: top 6 closest-to-unlocking locked wins
    const nextUpWins = winsList
      .filter(w => !winsMap[w.id] && w.category !== 'meta')
      .map(w => ({ w, prog: getProgInfo(w) }))
      .filter(x => x.prog.target > 0 && x.prog.ratio > 0 && x.prog.ratio < 1)
      .sort((a, b) => b.prog.ratio - a.prog.ratio || (a.prog.target - a.prog.value) - (b.prog.target - b.prog.value))
      .slice(0, 6);

    const todayStudyStr = getTodayDateStr();
    const isWinUnlockedToday = (wData) => {
      if (!wData || !wData.unlockedAt || wData.unlockedAt === 'retroactive') return false;
      try {
        return getEffectiveStudyDate(new Date(wData.unlockedAt)) === todayStudyStr;
      } catch (e) {
        return false;
      }
    };
    const todayWinsCount = winsList.filter(w => isWinUnlockedToday(winsMap[w.id])).length;

    const q = (searchQuery || '').trim().toLowerCase();
    const TIER_RANK = { legendary: 5, epic: 4, rare: 3, uncommon: 2, common: 1 };

    let filteredWins = winsList.filter(w => {
      const wData = winsMap[w.id];
      const isUnlocked = Boolean(wData);
      if (categoryFilter !== 'all' && w.category !== categoryFilter) return false;
      if (activeTab === 'unlocked' && !isUnlocked) return false;
      if (activeTab === 'today' && !isWinUnlockedToday(wData)) return false;
      if (activeTab === 'locked' && isUnlocked) return false;
      if (q) {
        const hay = `${w.title || ''} ${w.desc || ''} ${w.category || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'closest') {
      filteredWins = [...filteredWins].sort((a, b) => {
        const aUnl = Boolean(winsMap[a.id]);
        const bUnl = Boolean(winsMap[b.id]);
        if (aUnl !== bUnl) return aUnl ? 1 : -1;
        return getProgInfo(b).ratio - getProgInfo(a).ratio;
      });
    } else if (sortBy === 'rarity') {
      filteredWins = [...filteredWins].sort((a, b) => (TIER_RANK[b.tier] || 0) - (TIER_RANK[a.tier] || 0));
    } else if (sortBy === 'xp') {
      filteredWins = [...filteredWins].sort((a, b) => (b.xp || 0) - (a.xp || 0));
    } else if (sortBy === 'recent') {
      filteredWins = [...filteredWins].sort((a, b) => {
        const ta = winsMap[a.id] && winsMap[a.id].unlockedAt && winsMap[a.id].unlockedAt !== 'retroactive'
          ? new Date(winsMap[a.id].unlockedAt).getTime() : 0;
        const tb = winsMap[b.id] && winsMap[b.id].unlockedAt && winsMap[b.id].unlockedAt !== 'retroactive'
          ? new Date(winsMap[b.id].unlockedAt).getTime() : 0;
        return tb - ta;
      });
    }

    const isSoundOn = store && store.isWinsSoundEnabled ? store.isWinsSoundEnabled() : false;
    const activeTabIdx = activeTab === 'unlocked' ? 1 : (activeTab === 'today' ? 2 : (activeTab === 'locked' ? 3 : 0));
    const ringCirc = 2 * Math.PI * 16; // r=16
    const cardRingCirc = 2 * Math.PI * 19; // r=19

    const renderCard = (w, idx) => {
      const isUnlocked = Boolean(winsMap[w.id]);
      const wData = winsMap[w.id];
      const meta = CAT_META[w.category] || { label: w.category, icon: 'award', unit: '' };
      const prog = getProgInfo(w);
      const isAlmost = !isUnlocked && prog.target > 0 && prog.ratio >= 0.8;
      const staggerMs = Math.min(480, idx * 14);
      const dashOff = isUnlocked ? 0 : (cardRingCirc * (1 - prog.ratio));

      let dateLabel = '';
      if (isUnlocked) {
        if (!wData.unlockedAt || wData.isRetroactive || wData.unlockedAt === 'retroactive') {
          dateLabel = 'Already earned';
        } else {
          dateLabel = `Unlocked ${formatShortDate(wData.unlockedAt)}`;
        }
      }

      const valFmt = Number.isInteger(prog.value) ? prog.value : prog.value.toFixed(1);
      const unitStr = meta.unit ? ` ${meta.unit}` : '';
      const progText = (!isUnlocked && prog.target > 0)
        ? `${valFmt} / ${prog.target}${unitStr} · ${prog.pct}%`
        : '';

      return `
        <article id="ach-card-${escapeHtml(w.id)}" class="ach-card ${isUnlocked ? 'is-unlocked' : 'is-locked'} ${isAlmost ? 'is-almost' : ''} tier-${escapeHtml(w.tier)}" style="animation-delay:${staggerMs}ms" aria-label="${escapeHtml(w.title)}, ${isUnlocked ? 'unlocked' : 'locked'}, ${escapeHtml(w.tier)}, ${w.xp} XP">
          <div>
            <div class="ach-card-top">
              <div class="ach-icon-ring-box">
                ${isUnlocked && w.tier === 'legendary' ? `<span class="ach-crown-above">${svgIcon('crown', 'ach-svg-icon')}</span>` : ''}
                <svg class="ach-icon-ring-svg" viewBox="0 0 44 44" aria-hidden="true">
                  <circle class="ach-ring-track" cx="22" cy="22" r="19"></circle>
                  <circle class="ach-ring-prog" cx="22" cy="22" r="19" stroke-dasharray="${cardRingCirc.toFixed(1)}" stroke-dashoffset="${dashOff.toFixed(1)}" style="stroke:${isUnlocked ? 'var(--rc)' : 'var(--theme-accent)'};"></circle>
                </svg>
                ${svgIcon(iconKeyFor(w))}
                ${!isUnlocked ? `<span class="ach-lock-mini">${svgIcon('lock', 'ach-svg-icon')}</span>` : ''}
              </div>
              <div class="ach-badges-col">
                <span class="ach-pill">${escapeHtml(w.tier.toUpperCase())}</span>
                <span class="ach-pill ach-pill-xp">+${w.xp} XP</span>
                ${isAlmost ? `<span class="ach-pill ach-pill-almost">Almost there!</span>` : ''}
              </div>
            </div>
            <h3 class="ach-card-title" style="margin-top:10px;">${escapeHtml(w.title)}</h3>
            <p class="ach-card-desc">${escapeHtml(w.desc)}</p>
            ${progText ? `<div class="ach-prog-line">${escapeHtml(progText)}</div>` : ''}
          </div>
          <div class="ach-card-footer">
            <span class="ach-cat-pill">${svgIcon(meta.icon)}<span>${escapeHtml(meta.label)}</span></span>
            ${isUnlocked
          ? `<span class="ach-unlocked-date" title="${escapeHtml(dateLabel)}">${svgIcon('check', 'ach-svg-icon')}<span>${escapeHtml(dateLabel)}</span></span>
                 <button type="button" class="ach-preview-icon-btn" data-action="preview-win-celebration" data-win-id="${escapeHtml(w.id)}" title="Preview celebration" aria-label="Preview celebration for ${escapeHtml(w.title)}">${svgIcon('sparkles')}</button>`
          : `<span>+${w.xp} XP</span>`
        }
          </div>
        </article>
      `;
    };

    // Group by category for collapsible sections when viewing All categories & default sort
    const useGroupedSections = (categoryFilter === 'all' && sortBy === 'default' && !q);
    let cardsAreaHtml = '';
    if (filteredWins.length === 0) {
      cardsAreaHtml = `<div style="text-align:center; padding:32px; color:#94A3B8;">No achievements match your current filters.</div>`;
    } else if (useGroupedSections) {
      const grouped = {};
      filteredWins.forEach(w => {
        if (!grouped[w.category]) grouped[w.category] = [];
        grouped[w.category].push(w);
      });
      cardsAreaHtml = `<div class="ach-sections-list">` + Object.keys(grouped).map(catKey => {
        const list = grouped[catKey];
        const meta = CAT_META[catKey] || { label: catKey, icon: 'award' };
        const cs = catStats[catKey] || { unlocked: 0, total: list.length };
        return `
          <section class="ach-cat-section" data-cat-section="${escapeHtml(catKey)}">
            <button type="button" class="ach-cat-section-head" data-action="toggle-ach-section" aria-expanded="true">
              <span class="ach-cat-section-left">
                ${svgIcon(meta.icon)}
                <span>${escapeHtml(meta.label)}</span>
              </span>
              <span class="ach-cat-section-right">
                <span>${cs.unlocked} / ${cs.total} unlocked</span>
                <span class="ach-cat-chevron">▾</span>
              </span>
            </button>
            <div class="ach-grid">
              ${list.map((w, i) => renderCard(w, i)).join('')}
            </div>
          </section>
        `;
      }).join('') + `</div>`;
    } else {
      cardsAreaHtml = `<div class="ach-grid">${filteredWins.map((w, i) => renderCard(w, i)).join('')}</div>`;
    }

    const modalAccent = (theme && theme.dayPri) ? theme.dayPri : (theme.accent || '#14B8A6');
    const modalAccent2 = (theme && theme.accent2) ? theme.accent2 : modalAccent;

    container.innerHTML = `
      <div class="ach-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="wins-gallery-title" style="--theme-accent:${escapeHtml(modalAccent)};--theme-accent-2:${escapeHtml(modalAccent2)};--theme-glow:${escapeHtml(modalAccent)};">
        <div class="ach-modal-card">
          <div class="ach-modal-header">
            <div class="ach-header-top">
              <div class="ach-header-left">
                <div class="ach-trophy-ring" aria-hidden="true">${svgIcon('trophy')}</div>
                <div class="ach-header-title-block">
                  <div class="ach-title-row">
                    <h2 class="ach-modal-title" id="wins-gallery-title">Achievements &amp; Wins</h2>
                    <span class="ach-frog-runway" aria-hidden="true">
                      <svg class="ach-frog-svg" viewBox="0 0 30 28" width="42" height="36" fill="none" stroke="var(--theme-accent)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                        <ellipse class="ach-frog-pad" cx="15" cy="25" rx="10" ry="2" opacity="0.35"/>
                        <g class="ach-frog-body">
                          <path d="M7 18 Q4 21 7 23 M23 18 Q26 21 23 23"/>
                          <ellipse cx="15" cy="14" rx="8.5" ry="6.2"/>
                          <circle cx="10.5" cy="7.5" r="2.6"/>
                          <circle cx="19.5" cy="7.5" r="2.6"/>
                          <circle cx="10.5" cy="7.5" r="0.8" fill="var(--theme-accent)" stroke="none"/>
                          <circle cx="19.5" cy="7.5" r="0.8" fill="var(--theme-accent)" stroke="none"/>
                          <path d="M11.8 14 Q15 16.5 18.2 14"/>
                        </g>
                      </svg>
                    </span>
                  </div>
                  <div class="ach-badges-subrow">
                    <span class="ach-theme-ribbon">${escapeHtml(theme.emoji)} ${escapeHtml(theme.name)}</span>
                    <span class="ach-level-pill">Lv ${levelInfo.level} · ${escapeHtml(levelInfo.title)}</span>
                    <span class="ach-xp-meta-inline">${totalXp} XP · ${levelInfo.xpToNext > 0 ? `${levelInfo.xpIntoLevel} / ${levelInfo.xpNeededForLevel} XP to Lv ${levelInfo.level + 1}` : 'Max Level'} · ${unlockedCount}/${totalCount} unlocked</span>
                  </div>
                </div>
              </div>
              <div class="ach-header-actions">
                <button type="button" class="win-sound-switch ${isSoundOn ? 'is-on' : ''}" data-action="toggle-wins-sound" role="switch" aria-checked="${isSoundOn}" aria-label="Toggle celebration sound">
                  <span>${isSoundOn ? '🔊' : '🔇'}</span>
                  <span>Sound ${isSoundOn ? 'On' : 'Off'}</span>
                  <span class="win-switch-track" aria-hidden="true"><span class="win-switch-thumb"></span></span>
                </button>
                <button type="button" class="win-close-btn" data-action="close-modal" aria-label="Close achievements dialog">
                  ${ICONS.close}
                </button>
              </div>
            </div>

            <div class="ach-xp-bar-track" role="progressbar" aria-valuenow="${levelInfo.percent}" aria-valuemin="0" aria-valuemax="100" aria-label="XP progress toward next level">
              <div class="ach-xp-bar-fill" style="width:${levelInfo.percent}%"></div>
            </div>

            <div class="ach-stats-strip">
              <div class="ach-stat-tile">
                <span class="ach-stat-icon">${svgIcon('unlock')}</span>
                <div><div class="ach-stat-val">${unlockedCount} / ${totalCount}</div><div class="ach-stat-lbl">Unlocked</div></div>
              </div>
              <div class="ach-stat-tile">
                <span class="ach-stat-icon">${svgIcon('lock')}</span>
                <div><div class="ach-stat-val">${lockedCount}</div><div class="ach-stat-lbl">Locked</div></div>
              </div>
              <div class="ach-stat-tile">
                <span class="ach-stat-icon">${svgIcon('sparkles')}</span>
                <div><div class="ach-stat-val">${totalXp} XP</div><div class="ach-stat-lbl">Total XP</div></div>
              </div>
              <div class="ach-stat-tile">
                <span class="ach-stat-icon">${svgIcon('trending-up')}</span>
                <div><div class="ach-stat-val">${levelInfo.xpToNext > 0 ? `${levelInfo.xpToNext} XP` : 'Max'}</div><div class="ach-stat-lbl">${levelInfo.xpToNext > 0 ? `To Level ${levelInfo.level + 1}` : 'Level Cap'}</div></div>
              </div>
              <div class="ach-completion-ring-tile" title="${overallPct}% of all achievements unlocked">
                <div class="ach-ring-wrap">
                  <svg class="ach-ring-svg" viewBox="0 0 42 42" aria-hidden="true">
                    <circle class="ach-ring-track" cx="21" cy="21" r="16"></circle>
                    <circle class="ach-ring-prog" cx="21" cy="21" r="16" stroke-dasharray="${ringCirc.toFixed(1)}" stroke-dashoffset="${(ringCirc * (1 - overallPct / 100)).toFixed(1)}"></circle>
                  </svg>
                  <span class="ach-ring-label">${overallPct}%</span>
                </div>
              </div>
            </div>
          </div>

          <div class="ach-modal-body">
            <!-- Rarity Collection Row -->
            <div class="ach-rarity-strip" aria-label="Rarity collection">
              ${['common', 'uncommon', 'rare', 'epic', 'legendary'].map(r => `
                <span class="ach-rarity-gem tier-${r}">
                  ${svgIcon('gem')}
                  <span>${r.charAt(0).toUpperCase() + r.slice(1)} ${rarityStats[r].unlocked}/${rarityStats[r].total}</span>
                </span>
              `).join('')}
            </div>

            <!-- All Levels & Titles Strip -->
            ${winsEngine && Array.isArray(winsEngine.LEVEL_CONFIG) ? `
              <div class="ach-levels-section">
                <span class="ach-section-kicker">All Levels &amp; Titles (1–${winsEngine.LEVEL_CONFIG.length})</span>
                <div class="ach-levels-scroll" role="list" aria-label="All levels and titles">
                  ${winsEngine.LEVEL_CONFIG.map(lvl => {
      const isCurrent = lvl.level === levelInfo.level;
      const isReached = lvl.level < levelInfo.level;
      const cls = isCurrent ? 'is-current' : (isReached ? 'is-reached' : 'is-locked');
      return `
                      <div class="ach-level-node ${cls}" role="listitem" title="Level ${lvl.level}: ${escapeHtml(lvl.title)} (${lvl.minXp} XP)">
                        <div class="ach-level-node-top">
                          <span class="ach-level-num">Lv ${lvl.level}</span>
                          <span class="ach-level-xp">${lvl.minXp} XP</span>
                        </div>
                        <div class="ach-level-node-title">${escapeHtml(lvl.title)}</div>
                      </div>
                    `;
    }).join('')}
                </div>
              </div>
            ` : ''}

            <!-- Toolbar -->
            <div class="ach-toolbar">
              <div class="ach-toolbar-top">
                <div class="ach-tabs" role="tablist" data-active-idx="${activeTabIdx}">
                  <button type="button" class="ach-tab-btn ${activeTab === 'all' ? 'active' : ''}" data-action="filter-wins-tab" data-tab="all" role="tab" aria-selected="${activeTab === 'all'}">All (${totalCount})</button>
                  <button type="button" class="ach-tab-btn ${activeTab === 'unlocked' ? 'active' : ''}" data-action="filter-wins-tab" data-tab="unlocked" role="tab" aria-selected="${activeTab === 'unlocked'}">Unlocked (${unlockedCount})</button>
                  <button type="button" class="ach-tab-btn ${activeTab === 'today' ? 'active' : ''}" data-action="filter-wins-tab" data-tab="today" role="tab" aria-selected="${activeTab === 'today'}">Today's (${todayWinsCount})</button>
                  <button type="button" class="ach-tab-btn ${activeTab === 'locked' ? 'active' : ''}" data-action="filter-wins-tab" data-tab="locked" role="tab" aria-selected="${activeTab === 'locked'}">Locked (${lockedCount})</button>
                  <div class="ach-tab-underline" aria-hidden="true"></div>
                </div>

                <div class="ach-controls-right">
                  <input type="search" id="wins-search-input" class="ach-search-input" placeholder="Search achievements..." value="${escapeHtml(searchQuery)}" aria-label="Search achievements">
                  <select id="wins-sort-select" class="ach-sort-select" aria-label="Sort achievements">
                    <option value="default" ${sortBy === 'default' ? 'selected' : ''}>Default (Grouped)</option>
                    <option value="closest" ${sortBy === 'closest' ? 'selected' : ''}>Closest to unlocking</option>
                    <option value="rarity" ${sortBy === 'rarity' ? 'selected' : ''}>Rarity (High → Low)</option>
                    <option value="xp" ${sortBy === 'xp' ? 'selected' : ''}>XP Reward</option>
                    <option value="recent" ${sortBy === 'recent' ? 'selected' : ''}>Recently unlocked</option>
                  </select>
                </div>
              </div>

              <div class="ach-cat-bar">
                <button type="button" class="ach-cat-arrow" data-action="scroll-ach-cats" data-dir="-1" aria-label="Scroll categories left">‹</button>
                <div class="ach-cat-scroll" role="radiogroup" aria-label="Filter by category">
                  ${CATEGORIES.map(cat => `
                    <button type="button" class="ach-cat-chip ${categoryFilter === cat.id ? 'active' : ''}" data-action="filter-wins-category" data-cat="${escapeHtml(cat.id)}">
                      ${svgIcon(cat.icon)}
                      <span>${escapeHtml(cat.label)}</span>
                      <span class="ach-chip-ratio">${cat.unlocked}/${cat.total}</span>
                    </button>
                  `).join('')}
                </div>
                <button type="button" class="ach-cat-arrow" data-action="scroll-ach-cats" data-dir="1" aria-label="Scroll categories right">›</button>
              </div>
            </div>

            <!-- Next Up Closest Wins Strip (shown below tabs, only in All tab) -->
            ${activeTab === 'all' && nextUpWins.length > 0 ? `
              <div class="ach-next-section">
                <span class="ach-section-kicker">Next Up · Closest to Unlocking</span>
                <div class="ach-next-scroll">
                  ${nextUpWins.map(({ w, prog }) => {
      const rem = Math.max(0, prog.target - prog.value);
      const remFmt = Number.isInteger(rem) ? rem : rem.toFixed(1);
      return `
                      <button type="button" class="ach-next-card" data-action="scroll-to-win" data-win-id="${escapeHtml(w.id)}">
                        ${svgIcon(iconKeyFor(w))}
                        <div class="ach-next-info">
                          <div class="ach-next-title">${escapeHtml(w.title)}</div>
                          <div class="ach-next-sub">${remFmt} more to go · ${prog.pct}%</div>
                        </div>
                      </button>
                    `;
    }).join('')}
                </div>
              </div>
            ` : ''}

            ${cardsAreaHtml}
          </div>
        </div>
      </div>
    `;

    document.body.style.overflow = 'hidden';

    // IntersectionObserver for draw-on icon animation & pausing offscreen infinite animations
    const modalBackdrop = container.querySelector('.ach-modal-backdrop');
    if (modalBackdrop) {
      const closeBtn = modalBackdrop.querySelector('.win-close-btn');
      if (closeBtn) setTimeout(() => closeBtn.focus(), 40);

      modalBackdrop.addEventListener('keydown', (e) => {
        if (e.key !== 'Tab') return;
        const focusables = modalBackdrop.querySelectorAll('button, select, input, [href], [tabindex]:not([tabindex="-1"])');
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      });

      const scrollRoot = modalBackdrop.querySelector('.ach-modal-body');
      const cards = modalBackdrop.querySelectorAll('.ach-card');
      if (typeof IntersectionObserver === 'function' && scrollRoot) {
        const io = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-drawn');
              entry.target.classList.remove('is-paused');
            } else {
              entry.target.classList.add('is-paused');
            }
          });
        }, { root: scrollRoot, rootMargin: '80px 0px' });
        cards.forEach(c => io.observe(c));
      } else {
        cards.forEach(c => c.classList.add('is-drawn'));
      }
    }

    if (store && store.markAllWinsSeen) {
      store.markAllWinsSeen();
    }
  }

  /**
   * Targeted element updates to preserve scroll position and focus
   */
  function updateTargetedState(store) {
    const overall = store.overallStats();
    const overallPct = document.querySelector('.overall-percent');
    if (overallPct) overallPct.textContent = `${overall.percent}%`;

    const overallFill = document.querySelector('.sidebar-overall .progress-fill');
    if (overallFill) overallFill.style.width = `${overall.percent}%`;

    const overallSub = document.querySelector('.overall-stats-sub');
    if (overallSub) {
      overallSub.textContent = `${overall.completedLectures} of ${overall.totalLectures} lectures · ${overall.completedChapters} of ${overall.totalChapters} chapters`;
    }

    store.courses.forEach(c => {
      const item = document.querySelector(`[data-subject="${c.id}"] .course-pct`) ||
        document.querySelector(`[data-course-id="${c.id}"] .course-pct`);
      if (item) {
        const s = store.courseStats(c.id);
        item.textContent = `${s.percent}%`;
      }
    });

    if (store.activeCourseId !== 'home') {
      const cStats = store.courseStats(store.activeCourseId);
      if (cStats) {
        const r80 = 33;
        const circ80 = +(2 * Math.PI * r80).toFixed(2);
        const offset80 = +(circ80 * (1 - (cStats.percent / 100))).toFixed(2);
        const circleMeter = document.querySelector('.circle-meter-80') || document.querySelector('.circle-meter-64');
        if (circleMeter) circleMeter.style.strokeDashoffset = `${offset80}`;
        const circVal = document.querySelector('.circular-val-80') || document.querySelector('.circular-val-64');
        if (circVal) circVal.textContent = `${cStats.percent}%`;

        const metaPill = document.querySelector('.subject-meta-pill-large');
        if (metaPill) {
          metaPill.textContent = `${cStats.totalChapters} chapters · ${cStats.totalLectures} lectures · ${cStats.totalHours} total hours · ${cStats.percent}% done`;
        }
      }
    }
  }

  if (typeof document !== 'undefined' && !document.__prepBentoBound) {
    document.__prepBentoBound = true;
    document.addEventListener('click', (e) => {
      const infoBtn = e.target.closest('[data-action="toggle-prep-info"]');
      const pop = document.getElementById('prep-wf-popover');
      if (infoBtn && pop) {
        e.stopPropagation();
        const next = !pop.hidden;
        pop.hidden = next;
        infoBtn.setAttribute('aria-expanded', String(!next));
        return;
      }
      if (pop && !pop.hidden && !pop.contains(e.target)) {
        pop.hidden = true;
        const btn = document.querySelector('[data-action="toggle-prep-info"]');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      }

      const dmInfoBtn = e.target.closest('[data-action="toggle-dm-info"]');
      const dmPop = document.getElementById('dm-live-info-pop');
      if (dmInfoBtn && dmPop) {
        e.stopPropagation();
        const next = !dmPop.hidden;
        dmPop.hidden = next;
        dmInfoBtn.setAttribute('aria-expanded', String(!next));
        return;
      }
      if (dmPop && !dmPop.hidden && !dmPop.contains(e.target)) {
        dmPop.hidden = true;
        const btn = document.querySelector('[data-action="toggle-dm-info"]');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      }

      const copyBtn = e.target.closest('[data-action="copy-dm-quote"]');
      if (copyBtn && navigator.clipboard) {
        navigator.clipboard.writeText(copyBtn.getAttribute('data-quote-text') || '').catch(() => { });
      }

      const npfInfoBtn = e.target.closest('[data-action="toggle-npf-info"]');
      const npfPop = document.getElementById('npf-live-info-pop');
      if (npfInfoBtn && npfPop) {
        e.stopPropagation();
        const next = !npfPop.hidden;
        npfPop.hidden = next;
        npfInfoBtn.setAttribute('aria-expanded', String(!next));
        return;
      }
      if (npfPop && !npfPop.hidden && !npfPop.contains(e.target)) {
        npfPop.hidden = true;
        const btn = document.querySelector('[data-action="toggle-npf-info"]');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      }

      const mhExpBtn = e.target.closest('[data-action="toggle-mh-export"]');
      const mhExpPop = document.getElementById('mh-export-popover');
      if (mhExpBtn && mhExpPop) {
        e.stopPropagation();
        const next = !mhExpPop.hidden;
        mhExpPop.hidden = next;
        mhExpBtn.setAttribute('aria-expanded', String(!next));
        return;
      }
      if (mhExpPop && !mhExpPop.hidden && !mhExpPop.contains(e.target)) {
        mhExpPop.hidden = true;
        const btn = document.querySelector('[data-action="toggle-mh-export"]');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      }

      const mhCopyBtn = e.target.closest('[data-action="copy-hero-quote"]');
      if (mhCopyBtn && navigator.clipboard) {
        const qEl = document.getElementById('hero-quote-text');
        const txt = qEl ? (qEl.getAttribute('data-quote-raw') || qEl.textContent || '') : '';
        navigator.clipboard.writeText(txt).catch(() => { });
      }

      const resetBtn = e.target.closest('[data-action="reset-live-whatif"]');
      if (resetBtn) {
        const box = resetBtn.closest('.npf-scenario');
        const slider = document.getElementById('npf-live-slider');
        if (box && slider) {
          slider.value = box.getAttribute('data-real-pace') || '1.3';
          slider.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }
    });
    document.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'npf-live-slider') {
        const slider = e.target;
        const box = slider.closest('.npf-scenario');
        if (!box) return;
        const paceVal = Number(slider.value);
        const realPace = Number(box.getAttribute('data-real-pace') || paceVal);
        const startMs = Number(box.getAttribute('data-start'));
        const examMs = Number(box.getAttribute('data-exam'));
        const deadMs = Number(box.getAttribute('data-dead'));
        const todayMs = Number(box.getAttribute('data-today'));
        const done = Number(box.getAttribute('data-done'));
        const rem = Number(box.getAttribute('data-rem'));
        const ratio = Number(box.getAttribute('data-ratio'));
        const projDays = paceVal > 0 ? rem / (paceVal * ratio) : 9999;
        const projDate = new Date(todayMs + projDays * 864e5);
        const gapDays = Math.round((projDate.getTime() - deadMs) / 864e5);
        const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const projStr = `${projDate.getDate()} ${M[projDate.getMonth()]} ${projDate.getFullYear()}`;
        const valEl = document.getElementById('npf-live-slider-val');
        const outEl = document.getElementById('npf-live-whatif-out');
        if (valEl) valEl.textContent = paceVal.toFixed(1);
        if (outEl) {
          outEl.textContent = gapDays <= 0
            ? `Scenario: finish by ${projStr} · ${Math.abs(gapDays)} days early`
            : `Scenario: finish by ${projStr} · ${gapDays} days after deadline`;
        }
        const fW = 600, fH = 190, fPadL = 40, fPadR = 16, fPadT = 20, fPadB = 34;
        const total = Math.max(1, done + rem);
        const fxScale = (ms) => fPadL + ((ms - startMs) / Math.max(1, examMs - startMs)) * (fW - fPadL - fPadR);
        const fyScale = (v) => fH - fPadB - (v / total) * (fH - fPadT - fPadB);
        const fxT = fxScale(todayMs), fyT = fyScale(done);
        const fxE = fxScale(examMs), fxP = fxScale(projDate.getTime()), fyFull = fyScale(total);
        const fyClip = projDate.getTime() > examMs ? fyT + (fyFull - fyT) * ((fxE - fxT) / Math.max(1, fxP - fxT)) : fyFull;
        const fxDraw = Math.min(fxE, fxP);
        const whatifLine = document.getElementById('npf-live-whatif-line');
        if (whatifLine) {
          if (Math.abs(paceVal - realPace) <= 0.05) {
            whatifLine.setAttribute('hidden', '');
          } else {
            whatifLine.removeAttribute('hidden');
            whatifLine.setAttribute('d', `M ${fxT.toFixed(1)} ${fyT.toFixed(1)} L ${fxDraw.toFixed(1)} ${fyClip.toFixed(1)}`);
          }
        }
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const pop = document.getElementById('prep-wf-popover');
        if (pop && !pop.hidden) {
          pop.hidden = true;
          const btn = document.querySelector('[data-action="toggle-prep-info"]');
          if (btn) btn.setAttribute('aria-expanded', 'false');
        }
        const dmPop = document.getElementById('dm-live-info-pop');
        if (dmPop && !dmPop.hidden) {
          dmPop.hidden = true;
          const btn = document.querySelector('[data-action="toggle-dm-info"]');
          if (btn) btn.setAttribute('aria-expanded', 'false');
        }
        const npfPop = document.getElementById('npf-live-info-pop');
        if (npfPop && !npfPop.hidden) {
          npfPop.hidden = true;
          const btn = document.querySelector('[data-action="toggle-npf-info"]');
          if (btn) btn.setAttribute('aria-expanded', 'false');
        }
      }
    });
    document.addEventListener('mousemove', (e) => {
      const hero = document.getElementById('mission-hero');
      if (hero && hero.contains(e.target) && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
        const hr = hero.getBoundingClientRect();
        const px = (((e.clientX - hr.left) / Math.max(1, hr.width)) - 0.5) * -12;
        const py = (((e.clientY - hr.top) / Math.max(1, hr.height)) - 0.5) * -8;
        hero.style.setProperty('--px', `${px.toFixed(1)}px`);
        hero.style.setProperty('--py', `${py.toFixed(1)}px`);
      }
      const card = e.target.closest && e.target.closest('.prep-card, .dm-card, .npf-card, .mh-stat-tile, .subject-progress-strip, .chapters-table-card, .apt-kpi-card, .apt-cal-card, .apt-panel, .apt-cal-cell, .apt-log-row');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  }

  /* =========================================================================
     Revision Command Center & Journey Map — Pure Helpers + Modular Renderers
     ========================================================================= */
  const GATE_DATE = '2028-02-02';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const RCC_PASSES = [
    { id: 'r1', label: 'Rev 1', title: 'Revision Pass 1', kind: 'rev' },
    { id: 'r2', label: 'Rev 2', title: 'Revision Pass 2', kind: 'rev' },
    { id: 'r3', label: 'Rev 3', title: 'Revision Pass 3', kind: 'rev' },
    { id: 'r4', label: 'Rev 4', title: 'Revision Pass 4', kind: 'rev' },
    { id: 'pyq1', label: 'PYQ 1', title: 'PYQ Pass 1', kind: 'pyq' },
    { id: 'pyq2', label: 'PYQ 2', title: 'PYQ Pass 2', kind: 'pyq' }
  ];

  const rccUiState = {
    filterStatus: 'all', // 'all' | 'done' | 'pending'
    filterSubjectId: null,
    lastStore: null
  };

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs).forEach(k => {
      if (attrs[k] !== undefined && attrs[k] !== null) el.setAttribute(k, String(attrs[k]));
    });
    return el;
  }

  function getPassProgress(store, passId) {
    const stats = store.getRevisionGridStats();
    const cfg = RCC_PASSES.find(p => p.id === passId) || RCC_PASSES[0];
    const st = stats[cfg.id] || { count: 0, percent: 0 };
    const total = stats.totalChapters || 65;
    const remaining = Math.max(0, total - st.count);
    const today = new Date();
    const gate = new Date(GATE_DATE + 'T00:00:00');
    const daysToGate = Math.max(1, Math.ceil((gate - today) / 86400000));
    const weeksLeft = Math.max(1, daysToGate / 7);
    const chaptersPerWeek = remaining > 0 ? (remaining / weeksLeft) : 0;
    const estDaysLeft = remaining === 0 ? 0 : daysToGate;
    const status = st.count === 0 ? 'Not started' : (st.count >= total ? 'Done' : 'In progress');
    return {
      id: cfg.id,
      label: cfg.label,
      title: cfg.title,
      kind: cfg.kind,
      count: st.count,
      total,
      percent: st.percent,
      remaining,
      chaptersPerWeek: Number(chaptersPerWeek.toFixed(1)),
      estDaysLeft,
      status
    };
  }

  function getSubjectStats(store) {
    return (store.courses || []).map(c => {
      const cStats = store.courseStats(c.id);
      const name = c.cleanName || c.displayName || c.name.split('(')[0].trim();
      const abbr = c.abbr || SUBJECT_ABBR[c.id] || name;
      return {
        id: c.id,
        abbr,
        name,
        totalLectures: cStats.totalLectures || 0,
        completedLectures: cStats.completedLectures || 0,
        percent: cStats.percent || 0,
        totalHours: Number(cStats.totalHours || 0),
        completedHours: Number(cStats.completedHours || 0),
        chaptersDone: cStats.completedChapters || 0,
        chaptersTotal: cStats.totalChapters || 0
      };
    });
  }

  function getRollingPaceStats(store, windowDays = 7) {
    const overall = store.overallStats();
    const completedLectures = overall.completedLectures || 0;
    const totalLectures = overall.totalLectures || 0;
    const todayStr = getAppDayDateStr();
    const today = new Date(todayStr + 'T00:00:00');
    const prepStart = new Date(((store.state && store.state.prep_start_date) || '2026-09-01') + 'T00:00:00');
    const daysSinceStart = Math.max(1, Math.round((today - prepStart) / 86400000) + 1);
    const windowLen = Math.min(Math.max(1, windowDays), daysSinceStart);
    const winStartDate = new Date(today.getTime() - (windowLen - 1) * 86400000);
    const winStartStr = getTodayDateStr(winStartDate);

    const lectureDates = (store.state && store.state.lecture_dates) || {};
    const completedIds = (store.state && store.state.completed_ids) || {};
    const hasLectureDates = Object.keys(lectureDates).length > 0;

    const vidSecsMap = Object.create(null);
    (store.courses || []).forEach(c => {
      (c.videos || []).forEach(v => {
        if (v && !v.isSyllabus && v.id != null) {
          vidSecsMap[String(v.id)] = v.duration_in_secs || 0;
        }
      });
    });

    const totalHours = parseFloat(overall.totalHours) || 0;
    const completedHours = parseFloat(overall.completedHours) || 0;
    const remainingHours = Math.max(0, totalHours - completedHours);

    let recentCount = 0;
    let recentSecs = 0;
    if (hasLectureDates) {
      for (const vid in lectureDates) {
        if (Object.keys(completedIds).length > 0 && !completedIds[vid]) continue;
        const dStr = lectureDates[vid];
        if (dStr && dStr >= winStartStr && dStr <= todayStr) {
          recentCount++;
          recentSecs += (vidSecsMap[String(vid)] || 0);
        }
      }
    } else if (completedLectures > 0 && daysSinceStart === 1) {
      recentCount = completedLectures;
      recentSecs = completedHours * 3600;
    }

    const recentHours = recentSecs / 3600;
    const allTimePace = completedLectures > 0 ? (completedLectures / daysSinceStart) : 0;
    const rollingPace = hasLectureDates || daysSinceStart === 1
      ? (recentCount / windowLen)
      : allTimePace;
    const allTimeHoursPace = completedHours > 0 ? (completedHours / daysSinceStart) : 0;
    const rollingHoursPace = hasLectureDates || daysSinceStart === 1
      ? (recentHours / windowLen)
      : allTimeHoursPace;

    return {
      completedLectures,
      totalLectures,
      totalHours,
      completedHours,
      remainingHours,
      recentHours,
      todayStr,
      todayMs: today.getTime(),
      daysSinceStart,
      windowLen,
      recentCount,
      rollingPace,
      allTimePace,
      rollingHoursPace,
      allTimeHoursPace
    };
  }

  function projectFinishDate(store) {
    const overall = store.overallStats();
    const consistency = store.getOverallConsistencyStats();
    const rolling = getRollingPaceStats(store, 7);
    const completedLectures = rolling.completedLectures;
    const totalLectures = rolling.totalLectures;
    const remainingLectures = Math.max(0, totalLectures - completedLectures);
    const completedHours = Number(overall.completedHours || 0);
    const totalHours = Number(overall.totalHours || 0);
    const remainingHours = Number(Math.max(0, totalHours - completedHours).toFixed(1));
    const activeDays = Math.max(1, consistency.totalActive || 1);
    const today = new Date(rolling.todayMs);
    const activePace = rolling.rollingPace;
    const avgPerActiveDay = completedLectures / activeDays;
    const projDays = remainingLectures === 0 ? 0 : (activePace > 0 ? Math.ceil(remainingLectures / activePace) : 9999);
    const projectedDate = new Date(today.getTime() + projDays * 86400000);
    const gate = new Date(GATE_DATE + 'T00:00:00');
    const onTrack = projectedDate <= gate;
    const daysDelta = Math.round((gate - projectedDate) / 86400000);
    const projectedDateStr = remainingLectures === 0
      ? `${today.getDate()} ${MONTH_SHORT[today.getMonth()]} ${today.getFullYear()}`
      : (activePace > 0
        ? `${projectedDate.getDate()} ${MONTH_SHORT[projectedDate.getMonth()]} ${projectedDate.getFullYear()}`
        : '—');

    return {
      completedLectures,
      totalLectures,
      remainingLectures,
      completedHours,
      remainingHours,
      rollingPace: Number(activePace.toFixed(2)),
      allTimePace: Number(rolling.allTimePace.toFixed(2)),
      avgPerActiveDay: Number(avgPerActiveDay.toFixed(2)),
      projectedDate,
      projectedDateStr,
      onTrack,
      daysDelta,
      percent: overall.percent || 0
    };
  }

  function ensureRccTooltip() {
    let tip = document.getElementById('rcc-jm-tooltip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'rcc-jm-tooltip';
      tip.className = 'rcc-tooltip';
      tip.setAttribute('role', 'tooltip');
      tip.setAttribute('aria-live', 'polite');
      tip.hidden = true;
      document.body.appendChild(tip);
    }
    return tip;
  }

  function showRccTooltip(target, html) {
    const tip = ensureRccTooltip();
    tip.innerHTML = html;
    tip.hidden = false;
    const r = target.getBoundingClientRect();
    const tw = tip.offsetWidth || 180;
    const left = Math.max(12 + tw / 2, Math.min(window.innerWidth - 12 - tw / 2, r.left + r.width / 2));
    const top = Math.max(12, r.top - 10);
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  }

  function hideRccTooltip() {
    const tip = document.getElementById('rcc-jm-tooltip');
    if (tip) tip.hidden = true;
  }

  function createPassIconSvg(kind) {
    const svg = svgEl('svg', { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.1, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' });
    if (kind === 'rev') {
      svg.appendChild(svgEl('polyline', { points: '23 4 23 10 17 10' }));
      svg.appendChild(svgEl('path', { d: 'M20.49 15a9 9 0 1 1-2.12-9.36L23 10' }));
    } else {
      svg.appendChild(svgEl('circle', { cx: 12, cy: 12, r: 9 }));
      svg.appendChild(svgEl('line', { x1: 12, y1: 3, x2: 12, y2: 7 }));
      svg.appendChild(svgEl('line', { x1: 12, y1: 17, x2: 12, y2: 21 }));
      svg.appendChild(svgEl('line', { x1: 3, y1: 12, x2: 7, y2: 12 }));
      svg.appendChild(svgEl('line', { x1: 17, y1: 12, x2: 21, y2: 12 }));
    }
    return svg;
  }

  function renderPassStepper(store, container) {
    if (!container) return;
    container.innerHTML = '';
    const activeIdx = Math.max(0, Math.min(RCC_PASSES.length - 1, store.activeRevIdx || 0));
    const track = document.createElement('div');
    track.className = 'rcc-stepper';

    RCC_PASSES.forEach((cfg, idx) => {
      const p = getPassProgress(store, cfg.id);
      if (idx > 0) {
        const prev = getPassProgress(store, RCC_PASSES[idx - 1].id);
        const conn = document.createElement('div');
        conn.className = `rcc-conn is-${cfg.kind}`;
        const fill = document.createElement('div');
        fill.className = 'rcc-conn-fill';
        fill.style.width = `${prev.percent}%`;
        conn.appendChild(fill);
        track.appendChild(conn);
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      const isActive = idx === activeIdx;
      btn.className = `rcc-step-node is-${cfg.kind}${isActive ? ' is-active' : ''}${p.percent === 0 ? ' is-zero' : ''}${p.percent === 100 ? ' is-complete' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(isActive));
      btn.setAttribute('data-action', 'select-rev-tile');
      btn.setAttribute('data-rev-idx', String(idx));

      const circle = document.createElement('span');
      circle.className = 'rcc-node-circle';
      circle.appendChild(createPassIconSvg(cfg.kind));
      if (p.percent === 100) {
        const badge = document.createElement('span');
        badge.className = 'rcc-node-check';
        badge.textContent = '✓';
        circle.appendChild(badge);
      }

      const lbl = document.createElement('span');
      lbl.className = 'rcc-node-lbl';
      lbl.textContent = cfg.label;

      const pct = document.createElement('span');
      pct.className = 'rcc-node-pct tabular';
      pct.textContent = `${p.percent}%`;

      btn.append(circle, lbl, pct);
      track.appendChild(btn);
    });

    container.appendChild(track);
  }

  function animateCountUp(el, target) {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || target === 0) {
      el.textContent = String(target);
      return;
    }
    const start = performance.now();
    const dur = 650;
    function step(now) {
      const t = Math.min(1, (now - start) / dur);
      const ease = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(target * ease));
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function renderRings(store, container) {
    if (!container) return;
    container.innerHTML = '';
    const activeIdx = Math.max(0, Math.min(RCC_PASSES.length - 1, store.activeRevIdx || 0));
    const activeCfg = RCC_PASSES[activeIdx];
    const activeP = getPassProgress(store, activeCfg.id);
    const ordered = [activeCfg, ...RCC_PASSES.filter((_, i) => i !== activeIdx)];

    const left = document.createElement('div');
    left.className = 'rcc-rings-box';
    const svg = svgEl('svg', {
      class: 'rcc-rings-svg',
      viewBox: '0 0 180 180',
      role: 'progressbar',
      'aria-valuenow': activeP.percent,
      'aria-valuemin': 0,
      'aria-valuemax': 100,
      'aria-label': `${activeP.title}: ${activeP.percent}% complete (${activeP.count} of ${activeP.total} chapters)`
    });

    const ringOpacities = [1, 0.78, 0.62, 0.48, 0.36, 0.26];
    ordered.forEach((cfg, i) => {
      const p = getPassProgress(store, cfg.id);
      const r = 78 - i * 11;
      const circ = 2 * Math.PI * r;
      const targetOff = circ * (1 - p.percent / 100);
      const col = i === 0 ? 'var(--home-pri)' : 'var(--home-ink)';
      const sw = i === 0 ? 8 : 5;

      svg.appendChild(svgEl('circle', {
        cx: 90, cy: 90, r,
        fill: 'none',
        stroke: 'rgba(148,163,184,0.14)',
        'stroke-width': sw
      }));

      const prog = svgEl('circle', {
        class: 'rcc-ring-prog',
        cx: 90, cy: 90, r,
        fill: 'none',
        stroke: col,
        'stroke-width': sw,
        'stroke-linecap': 'round',
        'stroke-dasharray': circ.toFixed(2),
        'stroke-dashoffset': circ.toFixed(2),
        'stroke-opacity': String(ringOpacities[i] || 0.3),
        transform: 'rotate(-90 90 90)'
      });
      svg.appendChild(prog);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => { prog.style.strokeDashoffset = targetOff.toFixed(2); });
      });
    });

    const center = document.createElement('div');
    center.className = 'rcc-rings-center';
    center.innerHTML = `<span class="rcc-rings-pct tabular">${activeP.percent}%</span><span class="rcc-rings-sub">chapters</span>`;
    left.append(svg, center);

    const right = document.createElement('div');
    right.className = 'rcc-hero-meta';
    const statusCls = activeP.status === 'Done' ? 'is-done' : (activeP.status === 'In progress' ? 'is-prog' : 'is-idle');
    const gateFmt = '02 Feb 2028';
    right.innerHTML = `
      <div class="rcc-meta-top">
        <div>
          <div class="rcc-meta-title-row">
            <h3 class="rcc-meta-title">${escapeHtml(activeP.title)}</h3>
            <span class="rcc-status-pill ${statusCls}">${activeP.status}</span>
          </div>
          <p class="rcc-meta-frac tabular">${activeP.count} / ${activeP.total} chapters</p>
          <p class="rcc-meta-pace tabular">~${activeP.chaptersPerWeek} chapters/week to finish by ${gateFmt}</p>
        </div>
        <div class="rcc-meta-actions">
          <button type="button" class="rcc-ghost-btn is-primary" data-action="rcc-continue" ${activeP.remaining === 0 ? 'disabled' : ''}>Continue</button>
          <button type="button" class="rcc-ghost-btn is-danger" data-action="rcc-reset-pass" ${activeP.count === 0 ? 'disabled' : ''}>Reset pass</button>
        </div>
      </div>
      <div class="rcc-stat-tiles">
        <div class="rcc-stat-tile"><small>Completed</small><b class="tabular" data-count="${activeP.count}">0</b></div>
        <div class="rcc-stat-tile"><small>Remaining</small><b class="tabular" data-count="${activeP.remaining}">0</b></div>
        <div class="rcc-stat-tile"><small>Est. days left</small><b class="tabular" data-count="${activeP.estDaysLeft}">0</b></div>
      </div>
    `;

    container.append(left, right);
    right.querySelectorAll('[data-count]').forEach(b => animateCountUp(b, Number(b.getAttribute('data-count') || 0)));
  }

  function renderHeatmap(store, container) {
    if (!container) return;
    container.innerHTML = '';
    const activeIdx = Math.max(0, Math.min(RCC_PASSES.length - 1, store.activeRevIdx || 0));
    const activeCfg = RCC_PASSES[activeIdx];

    const topbar = document.createElement('div');
    topbar.className = 'rcc-hm-topbar';
    topbar.innerHTML = `
      <div class="rcc-hm-legend">
        <span>Less</span>
        <span class="rcc-leg-sq is-off" aria-hidden="true"></span>
        <span class="rcc-leg-sq is-next" aria-hidden="true"></span>
        <span class="rcc-leg-sq is-on" aria-hidden="true"></span>
        <span>More</span>
      </div>
      <div class="rcc-hm-filters" role="group" aria-label="Filter chapters">
        ${['all', 'done', 'pending'].map(f => `
          <button type="button" class="rcc-filter-btn${rccUiState.filterStatus === f ? ' is-active' : ''}" data-action="rcc-filter-status" data-filter="${f}">
            ${f === 'all' ? 'All' : f === 'done' ? 'Done' : 'Pending'}
          </button>
        `).join('')}
      </div>
    `;
    container.appendChild(topbar);

    const grid = document.createElement('div');
    grid.className = 'rcc-clusters-grid';
    let firstPendingAssigned = false;
    let cellIdx = 0;

    (store.courses || []).forEach(c => {
      const coreChapters = (c.chapters || []).filter(ch => !ch.isSyllabus);
      if (coreChapters.length === 0) return;

      const doneCount = coreChapters.filter(ch => !!store.getChapterData(c.id, ch.originalName || ch.name)[activeCfg.id]).length;
      const pct = Math.round((doneCount / coreChapters.length) * 100);
      const abbr = SUBJECT_ABBR[c.id] || c.cleanName || c.name;
      const cleanName = c.cleanName || c.displayName || c.name;
      const isDimmed = rccUiState.filterSubjectId && rccUiState.filterSubjectId !== c.id;

      const cluster = document.createElement('div');
      cluster.className = `rcc-cluster${isDimmed ? ' is-dimmed' : ''}`;
      cluster.setAttribute('data-subject', c.id);
      cluster.style.setProperty('--c', 'var(--sub-pri)');
      cluster.style.setProperty('--c-soft', 'color-mix(in srgb, var(--sub-pri) 14%, transparent)');
      cluster.style.setProperty('--c-glow', 'color-mix(in srgb, var(--sub-pri) 35%, transparent)');

      const hdrBtn = document.createElement('button');
      hdrBtn.type = 'button';
      hdrBtn.className = `rcc-cluster-hdr${rccUiState.filterSubjectId === c.id ? ' is-selected' : ''}`;
      hdrBtn.setAttribute('data-action', 'rcc-filter-subject');
      hdrBtn.setAttribute('data-course-id', c.id);
      hdrBtn.innerHTML = `
        <span class="rcc-cluster-title">
          <span class="rcc-subj-dot"></span>
          <span>${escapeHtml(abbr)}</span>
        </span>
        <span class="rcc-cluster-frac tabular">${doneCount}/${coreChapters.length}</span>
        <span class="rcc-cluster-bar" aria-hidden="true"><span style="width:${pct}%"></span></span>
      `;
      cluster.appendChild(hdrBtn);

      const cellsWrap = document.createElement('div');
      cellsWrap.className = 'rcc-cells-wrap';

      coreChapters.forEach(ch => {
        const chOrig = ch.originalName || ch.name;
        const d = store.getChapterData(c.id, chOrig);
        const isDone = !!d[activeCfg.id];
        const isNext = !isDone && !firstPendingAssigned;
        if (isNext) firstPendingAssigned = true;

        const hiddenByFilter =
          (rccUiState.filterStatus === 'done' && !isDone) ||
          (rccUiState.filterStatus === 'pending' && isDone);

        const sq = document.createElement('button');
        sq.type = 'button';
        sq.className = `rcc-sq${isDone ? ' is-done' : ''}${isNext ? ' is-next' : ''}${hiddenByFilter ? ' is-filtered-out' : ''}`;
        sq.style.setProperty('--stagger', `${Math.min(cellIdx * 15, 450)}ms`);
        sq.setAttribute('data-action', 'rcc-toggle-ch');
        sq.setAttribute('data-course-id', c.id);
        sq.setAttribute('data-chapter-name', chOrig);
        sq.setAttribute('data-rev-key', activeCfg.id);
        sq.setAttribute('aria-pressed', String(isDone));
        const lecCount = (ch.lectures || []).length;
        const statusTxt = isDone ? 'Completed' : (isNext ? 'Next up' : 'Pending');
        sq.setAttribute('aria-label', `${ch.name} (${cleanName}) · ${lecCount} lectures · ${statusTxt}`);
        sq.setAttribute('data-tip', `<strong>${escapeHtml(ch.name)}</strong><br>${escapeHtml(cleanName)} · ${lecCount} lectures<br><span>${statusTxt}</span>`);
        cellsWrap.appendChild(sq);
        cellIdx++;
      });

      cluster.appendChild(cellsWrap);
      grid.appendChild(cluster);
    });

    container.appendChild(grid);
  }

  function renderUpNext(store, container) {
    if (!container) return;
    container.innerHTML = '';
    const activeIdx = Math.max(0, Math.min(RCC_PASSES.length - 1, store.activeRevIdx || 0));
    const activeCfg = RCC_PASSES[activeIdx];

    const queue = [];
    (store.courses || []).forEach(c => {
      (c.chapters || []).filter(ch => !ch.isSyllabus).forEach(ch => {
        if (queue.length >= 3) return;
        const d = store.getChapterData(c.id, ch.originalName || ch.name);
        if (!d[activeCfg.id]) {
          queue.push({
            courseId: c.id,
            abbr: SUBJECT_ABBR[c.id] || c.cleanName || c.name,
            chapterName: ch.name,
            lectures: (ch.lectures || []).length
          });
        }
      });
    });

    if (queue.length === 0) {
      const doneBox = document.createElement('div');
      doneBox.className = 'rev-complete-banner';
      doneBox.innerHTML = `${ICONS.checkCircle}<span>${escapeHtml(activeCfg.title)} is 100% complete across all syllabus chapters!</span>`;
      container.appendChild(doneBox);
      return;
    }

    const hdr = document.createElement('div');
    hdr.className = 'rcc-upnext-hdr';
    hdr.textContent = `Up next in ${activeCfg.label}`;
    container.appendChild(hdr);

    const list = document.createElement('div');
    list.className = 'rcc-upnext-list';
    queue.forEach((item, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `rcc-upnext-card${idx === 0 ? ' is-first' : ''}`;
      card.style.animationDelay = `${idx * 70}ms`;
      card.setAttribute('data-subject', item.courseId);
      card.setAttribute('data-action', 'select-course');
      card.setAttribute('data-course-id', item.courseId);
      card.style.setProperty('--c', 'var(--sub-pri)');
      card.style.setProperty('--c-soft', 'color-mix(in srgb, var(--sub-pri) 14%, transparent)');
      card.innerHTML = `
        <span class="rcc-un-num tabular">0${idx + 1}</span>
        <span class="rcc-un-tag">${escapeHtml(item.abbr)}</span>
        <span class="rcc-un-body">
          <span class="rcc-un-title">${escapeHtml(item.chapterName)}</span>
          <span class="rcc-un-meta tabular">${item.lectures} lectures</span>
        </span>
        ${idx === 0 ? '<span class="rcc-start-badge">Start here</span>' : ''}
        <span class="rcc-un-arrow">${ICONS.chevronRight}</span>
      `;
      list.appendChild(card);
    });

    container.appendChild(list);
  }

  function getJourneyMetric() {
    try {
      const m = localStorage.getItem('gate_journeyMetric');
      return m === 'hours' ? 'hours' : 'lectures';
    } catch (_) {
      return 'lectures';
    }
  }

  function getMetricValues(s, metric) {
    if (metric === 'hours') {
      const done = Number(s.completedHours || 0);
      const total = Number(s.totalHours || 0);
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      const doneLbl = `${done.toFixed(1)}h`;
      const totalLbl = `${total.toFixed(1)}h`;
      return { done, total, pct, doneLbl, totalLbl, unit: 'hrs' };
    }
    const done = s.completedLectures || 0;
    const total = s.totalLectures || 0;
    const pct = s.percent || 0;
    return { done, total, pct, doneLbl: String(done), totalLbl: String(total), unit: 'lectures' };
  }

  function renderJourneyBar(store, container, metricOverride) {
    if (!container) return;
    container.innerHTML = '';
    const metric = metricOverride || getJourneyMetric();
    const subjects = getSubjectStats(store);
    const forecast = projectFinishDate(store);
    const overall = store.overallStats();
    const doneAll = metric === 'hours' ? Number(overall.completedHours || 0) : forecast.completedLectures;
    const totalAll = metric === 'hours' ? Number(overall.totalHours || 0) : forecast.totalLectures;
    const denom = Math.max(1, totalAll);
    const overallPct = Math.min(100, Math.max(0, (doneAll / denom) * 100));
    const overallPctInt = metric === 'hours' ? Math.round(overallPct) : forecast.percent;

    const wrap = document.createElement('div');
    wrap.className = 'jm-bar-wrap';

    const pinRow = document.createElement('div');
    pinRow.className = 'jm-pin-row';
    const pin = document.createElement('div');
    pin.className = 'jm-you-pin tabular';
    pin.style.left = `${overallPct.toFixed(2)}%`;
    pin.textContent = metric === 'hours'
      ? `${doneAll.toFixed(1)} / ${totalAll.toFixed(1)}h`
      : `${forecast.completedLectures} / ${forecast.totalLectures}`;
    pinRow.appendChild(pin);
    wrap.appendChild(pinRow);

    const track = document.createElement('div');
    track.className = 'jm-seg-track';
    track.setAttribute('role', 'progressbar');
    track.setAttribute('aria-valuenow', String(overallPctInt));
    track.setAttribute('aria-valuemin', '0');
    track.setAttribute('aria-valuemax', '100');
    track.setAttribute('aria-label', `Overall syllabus progress ${overallPctInt}% (${metric === 'hours' ? `${doneAll.toFixed(1)} of ${totalAll.toFixed(1)} hours` : `${forecast.completedLectures} of ${forecast.totalLectures} lectures`})`);

    const totalAllNum = Math.max(1, totalAll);
    subjects.forEach(s => {
      const mv = getMetricValues(s, metric);
      const wtPct = ((mv.total / totalAllNum) * 100).toFixed(1);
      const seg = document.createElement('div');
      seg.className = `jm-seg${mv.pct > 0 && mv.pct < 100 ? ' is-active' : ''}`;
      seg.setAttribute('data-subject', s.id);
      seg.setAttribute('tabindex', '0');
      seg.style.flexGrow = String(Math.max(1, mv.total));
      seg.style.setProperty('--c', 'var(--sub-pri)');
      seg.style.setProperty('--c-soft', 'color-mix(in srgb, var(--sub-pri) 15%, transparent)');
      seg.setAttribute('data-tip', `<strong>${escapeHtml(s.name)} (${escapeHtml(s.abbr)})</strong><br>${wtPct}% of overall syllabus (${metric})<br>${s.completedLectures}/${s.totalLectures} lectures · ${s.completedHours.toFixed(1)}/${s.totalHours.toFixed(1)} hrs<br><span>${mv.pct}% completed</span>`);

      const fill = document.createElement('div');
      fill.className = 'jm-seg-fill';
      fill.style.width = `${mv.pct}%`;
      seg.appendChild(fill);
      track.appendChild(seg);
    });

    const projMarker = document.createElement('div');
    projMarker.className = 'jm-proj-marker';
    const projLeft = forecast.onTrack ? Math.min(98, overallPct + 12) : 96;
    projMarker.style.left = `${projLeft}%`;
    projMarker.title = `Projected finish: ${forecast.projectedDateStr}`;
    track.appendChild(projMarker);
    wrap.appendChild(track);

    const ticks = document.createElement('div');
    ticks.className = 'jm-ticks-row';
    [25, 50, 75, 100].forEach(pct => {
      const t = document.createElement('span');
      t.className = 'jm-tick tabular';
      t.style.left = `${pct}%`;
      const flag = svgEl('svg', { width: 10, height: 10, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'aria-hidden': 'true' });
      flag.appendChild(svgEl('path', { d: 'M3 14V2m0 1h9l-2 3.5 2 3.5H3' }));
      t.appendChild(flag);
      t.appendChild(document.createTextNode(` ${pct}%`));
      ticks.appendChild(t);
    });
    wrap.appendChild(ticks);
    container.appendChild(wrap);
  }

  function layoutTreemap(items, x, y, w, h) {
    if (items.length === 0) return [];
    if (items.length === 1) return [{ item: items[0], x, y, w, h }];
    const total = items.reduce((s, it) => s + it.val, 0);
    let acc = 0;
    let split = 1;
    for (let i = 0; i < items.length - 1; i++) {
      acc += items[i].val;
      if (acc >= total / 2) { split = i + 1; break; }
    }
    const left = items.slice(0, split);
    const right = items.slice(split);
    const ratio = left.reduce((s, it) => s + it.val, 0) / Math.max(1, total);
    if (w >= h) {
      const lw = w * ratio;
      return [...layoutTreemap(left, x, y, lw, h), ...layoutTreemap(right, x + lw, y, w - lw, h)];
    }
    const lh = h * ratio;
    return [...layoutTreemap(left, x, y, w, lh), ...layoutTreemap(right, x, y + lh, w, h - lh)];
  }

  function renderSubjectView(store, container, modeOverride, metricOverride) {
    if (!container) return;
    container.innerHTML = '';
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
    let mode = modeOverride || localStorage.getItem('gate_trajectoryView') || 'treemap';
    if (isMobile && mode === 'radar') mode = 'cards';
    const metric = metricOverride || getJourneyMetric();

    const rawSubjects = getSubjectStats(store);
    const grandTotal = Math.max(1, rawSubjects.reduce((acc, s) => acc + getMetricValues(s, metric).total, 0));
    const subjects = rawSubjects.map(s => {
      const mv = getMetricValues(s, metric);
      const weightPct = (mv.total / grandTotal) * 100;
      return Object.assign({}, s, {
        mDone: mv.done,
        mTotal: mv.total,
        mPct: mv.pct,
        mWeightPct: weightPct,
        mWeightStr: `${weightPct.toFixed(1)}%`,
        mDoneLbl: mv.doneLbl,
        mTotalLbl: mv.totalLbl,
        mUnit: mv.unit
      });
    });

    const hdr = document.createElement('div');
    hdr.className = 'jm-sub-hdr';
    hdr.innerHTML = `
      <span class="jm-sub-title">Subject breakdown</span>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <div class="jm-seg-ctrl" role="tablist" aria-label="Subject breakdown metric">
          <button type="button" role="tab" aria-selected="${metric === 'lectures'}" class="jm-seg-btn${metric === 'lectures' ? ' is-active' : ''}" data-action="jm-metric-mode" data-metric="lectures">Lectures</button>
          <button type="button" role="tab" aria-selected="${metric === 'hours'}" class="jm-seg-btn${metric === 'hours' ? ' is-active' : ''}" data-action="jm-metric-mode" data-metric="hours">Hours</button>
        </div>
        <div class="jm-seg-ctrl" role="tablist" aria-label="Subject breakdown view">
          <button type="button" role="tab" aria-selected="${mode === 'treemap'}" class="jm-seg-btn${mode === 'treemap' ? ' is-active' : ''}" data-action="jm-view-mode" data-mode="treemap">Treemap</button>
          <button type="button" role="tab" aria-selected="${mode === 'radar'}" class="jm-seg-btn jm-radar-opt${mode === 'radar' ? ' is-active' : ''}" data-action="jm-view-mode" data-mode="radar">Radar</button>
          <button type="button" role="tab" aria-selected="${mode === 'cards'}" class="jm-seg-btn${mode === 'cards' ? ' is-active' : ''}" data-action="jm-view-mode" data-mode="cards">Cards</button>
        </div>
      </div>
    `;
    container.appendChild(hdr);

    if (mode === 'treemap') {
      const box = document.createElement('div');
      box.className = 'jm-treemap';
      const sorted = [...subjects].sort((a, b) => b.mTotal - a.mTotal).map(s => ({ ...s, val: Math.max(1, s.mTotal) }));
      const rects = layoutTreemap(sorted, 0, 0, 100, 100);
      rects.forEach(({ item, x, y, w, h }) => {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'jm-tm-cell';
        cell.setAttribute('data-subject', item.id);
        cell.setAttribute('data-action', 'select-course');
        cell.setAttribute('data-course-id', item.id);
        cell.style.left = `${x.toFixed(2)}%`;
        cell.style.top = `${y.toFixed(2)}%`;
        cell.style.width = `${w.toFixed(2)}%`;
        cell.style.height = `${h.toFixed(2)}%`;
        cell.style.setProperty('--c', 'var(--sub-pri)');
        cell.style.setProperty('--fill-op', (0.55 + (item.mPct / 100) * 0.40).toFixed(2));
        cell.setAttribute('data-tip', `<strong>${escapeHtml(item.name)}</strong><br>${item.mWeightStr} of overall syllabus<br>${item.completedLectures}/${item.totalLectures} lectures · ${item.completedHours.toFixed(1)}/${item.totalHours.toFixed(1)} hrs<br>${item.mPct}% completed`);
        const showWeight = w >= 12 && h >= 18;
        cell.innerHTML = `
          <span class="jm-tm-bg"></span>
          <span class="jm-tm-content">
            <strong class="jm-tm-abbr">${escapeHtml(item.abbr)}</strong>
            <span class="jm-tm-pct tabular">${item.mPct}% done</span>
            <span class="jm-tm-cnt tabular">(${item.mDoneLbl}/${item.mTotalLbl})</span>
            ${showWeight ? `<span class="jm-tm-wt tabular">${item.mWeightStr} of syllabus</span>` : ''}
          </span>
        `;
        box.appendChild(cell);
      });
      container.appendChild(box);
    } else if (mode === 'radar') {
      const wrap = document.createElement('div');
      wrap.className = 'jm-radar-wrap';
      const svg = svgEl('svg', { class: 'jm-radar-svg', viewBox: '0 0 360 300', role: 'img', 'aria-label': '11-subject completion radar chart' });
      const cx = 180, cy = 150, maxR = 104, n = subjects.length;
      const pt = (i, frac) => {
        const ang = (-Math.PI / 2) + (i / n) * Math.PI * 2;
        return [cx + maxR * frac * Math.cos(ang), cy + maxR * frac * Math.sin(ang)];
      };

      const defs = svgEl('defs');
      const grad = svgEl('linearGradient', { id: 'jmRadarFill', x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
      grad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': 'var(--home-pri)', 'stop-opacity': '0.42' }));
      grad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': 'var(--home-ink)', 'stop-opacity': '0.16' }));
      defs.appendChild(grad);
      svg.appendChild(defs);

      [0.25, 0.5, 0.75, 1].forEach(lvl => {
        const pts = subjects.map((_, i) => pt(i, lvl).map(v => v.toFixed(1)).join(',')).join(' ');
        svg.appendChild(svgEl('polygon', { points: pts, fill: 'none', stroke: 'rgba(148,163,184,0.2)', 'stroke-width': 1 }));
      });

      subjects.forEach((s, i) => {
        const [ex, ey] = pt(i, 1);
        svg.appendChild(svgEl('line', { x1: cx, y1: cy, x2: ex.toFixed(1), y2: ey.toFixed(1), stroke: 'rgba(148,163,184,0.16)', 'stroke-width': 1 }));
        const [lx, ly] = pt(i, 1.2);
        const txt = svgEl('text', { x: lx.toFixed(1), y: ly.toFixed(1), 'text-anchor': 'middle', 'dominant-baseline': 'middle', fill: 'var(--text-muted)', 'font-size': 11, 'font-weight': 600 });
        txt.textContent = s.abbr;
        svg.appendChild(txt);
      });

      const dataPts = subjects.map((s, i) => pt(i, Math.max(0.06, s.mPct / 100)).map(v => v.toFixed(1)).join(',')).join(' ');
      svg.appendChild(svgEl('polygon', { class: 'jm-radar-poly', points: dataPts, fill: 'url(#jmRadarFill)', stroke: 'var(--home-pri, #5eead4)', 'stroke-width': 2 }));

      subjects.forEach((s, i) => {
        const [vx, vy] = pt(i, Math.max(0.06, s.mPct / 100));
        const dot = svgEl('circle', {
          class: 'jm-radar-dot',
          cx: vx.toFixed(1), cy: vy.toFixed(1), r: 5,
          fill: 'var(--sub-pri)', stroke: '#0f172a', 'stroke-width': 1.5,
          'data-subject': s.id,
          'data-tip': `<strong>${escapeHtml(s.name)}</strong><br>${s.mWeightStr} of overall syllabus<br>${s.completedLectures}/${s.totalLectures} lectures · ${s.completedHours.toFixed(1)}/${s.totalHours.toFixed(1)} hrs · ${s.mPct}% done`
        });
        svg.appendChild(dot);
      });

      wrap.appendChild(svg);
      container.appendChild(wrap);
    } else {
      const grid = document.createElement('div');
      grid.className = 'jm-cards-grid';
      const sorted = [...subjects].sort((a, b) => a.mPct - b.mPct);
      sorted.forEach((s, idx) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'jm-mini-card';
        card.setAttribute('data-subject', s.id);
        card.setAttribute('data-action', 'select-course');
        card.setAttribute('data-course-id', s.id);
        card.style.setProperty('--c', 'var(--sub-pri)');
        card.style.setProperty('--c-soft', 'color-mix(in srgb, var(--sub-pri) 14%, transparent)');

        const circ = 2 * Math.PI * 16;
        const off = circ * (1 - s.mPct / 100);
        card.innerHTML = `
          <div class="jm-mc-top">
            <svg class="jm-mc-donut" viewBox="0 0 40 40" aria-hidden="true">
              <circle cx="20" cy="20" r="16" fill="none" stroke="rgba(148,163,184,0.18)" stroke-width="4" />
              <circle cx="20" cy="20" r="16" fill="none" stroke="var(--sub-pri)" stroke-width="4" stroke-linecap="round"
                stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 20 20)" />
            </svg>
            <div class="jm-mc-info">
              <div class="jm-mc-name">${escapeHtml(s.abbr)} <span class="jm-mc-wt tabular">${s.mWeightStr} wt</span></div>
              <div class="jm-mc-sub tabular">${s.mDoneLbl}/${s.mTotalLbl} · ${s.mWeightStr} of syllabus</div>
            </div>
            <span class="jm-mc-pct tabular">${s.mPct}%</span>
          </div>
          ${idx < 3 && s.mPct < 100 ? '<span class="jm-attn-badge">Needs attention</span>' : ''}
        `;
        grid.appendChild(card);
      });
      container.appendChild(grid);
    }
  }

  function renderForecast(store, container) {
    if (!container) return;
    container.innerHTML = '';
    const f = projectFinishDate(store);

    const tiles = document.createElement('div');
    tiles.className = 'jm-forecast-tiles';
    const items = [
      { lbl: 'Completed hrs', val: f.completedHours.toFixed(1), ico: ICONS.checkCircle },
      { lbl: 'Remaining hrs', val: f.remainingHours.toFixed(1), ico: ICONS.clock },
      { lbl: 'Lectures left', val: String(f.remainingLectures), ico: ICONS.playCircle },
      { lbl: 'Projected finish', val: f.projectedDateStr, ico: ICONS.calendar }
    ];
    items.forEach(it => {
      const tile = document.createElement('div');
      tile.className = 'jm-f-tile';
      tile.innerHTML = `
        <span class="jm-f-ico" aria-hidden="true">${it.ico}</span>
        <div>
          <div class="jm-f-lbl">${it.lbl}</div>
          <div class="jm-f-val tabular">${escapeHtml(it.val)}</div>
        </div>
      `;
      tiles.appendChild(tile);
    });
    container.appendChild(tiles);

    const lecDates = store.state && store.state.lecture_dates ? Object.values(store.state.lecture_dates) : [];
    if (lecDates.length > 0) {
      const today = new Date();
      const counts = [];
      for (let d = 29; d >= 0; d--) {
        const dt = new Date(today.getTime() - d * 86400000);
        const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
        counts.push(lecDates.filter(v => v <= iso).length);
      }
      const minV = Math.min(...counts);
      const maxV = Math.max(minV + 1, ...counts);
      const sparkWrap = document.createElement('div');
      sparkWrap.className = 'jm-spark-wrap';
      sparkWrap.innerHTML = '<span class="jm-spark-lbl">30-day cumulative lectures</span>';

      const svg = svgEl('svg', { class: 'jm-spark-svg', viewBox: '0 0 240 44', 'aria-label': 'Cumulative lectures over last 30 days' });
      const defs = svgEl('defs');
      const g = svgEl('linearGradient', { id: 'jmSparkGrad', x1: '0%', y1: '0%', x2: '0%', y2: '100%' });
      g.appendChild(svgEl('stop', { offset: '0%', 'stop-color': 'var(--home-pri)', 'stop-opacity': '0.35' }));
      g.appendChild(svgEl('stop', { offset: '100%', 'stop-color': 'var(--home-pri)', 'stop-opacity': '0' }));
      defs.appendChild(g);
      svg.appendChild(defs);

      const pts = counts.map((v, i) => {
        const x = (i / 29) * 240;
        const y = 38 - ((v - minV) / (maxV - minV)) * 32;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      });
      svg.appendChild(svgEl('polygon', { points: `0,44 ${pts.join(' ')} 240,44`, fill: 'url(#jmSparkGrad)' }));
      svg.appendChild(svgEl('polyline', { points: pts.join(' '), fill: 'none', stroke: 'var(--home-pri, #5eead4)', 'stroke-width': 2, 'stroke-linecap': 'round' }));
      sparkWrap.appendChild(svg);
      container.appendChild(sparkWrap);
    }
  }

  function mountRevisionCommandCenter(store) {
    rccUiState.lastStore = store;
    renderPassStepper(store, document.getElementById('rcc-stepper'));
    renderRings(store, document.getElementById('rcc-hero'));
    renderHeatmap(store, document.getElementById('rcc-heatmap'));
    renderUpNext(store, document.getElementById('rcc-upnext'));
  }

  function mountJourneyMap(store) {
    rccUiState.lastStore = store;
    renderJourneyBar(store, document.getElementById('jm-bar'));
    renderSubjectView(store, document.getElementById('jm-subjects'));
    renderForecast(store, document.getElementById('jm-forecast'));
  }

  if (typeof document !== 'undefined' && !document.__rccJmBound) {
    document.__rccJmBound = true;
    document.addEventListener('click', (e) => {
      const store = rccUiState.lastStore;
      if (!store) return;

      const sq = e.target.closest('[data-action="rcc-toggle-ch"]');
      if (sq) {
        const cid = sq.getAttribute('data-course-id');
        const chName = sq.getAttribute('data-chapter-name');
        const revKey = sq.getAttribute('data-rev-key');
        if (cid && chName && revKey) {
          const cur = !!store.getChapterData(cid, chName)[revKey];
          store.setRevision(cid, chName, revKey, !cur);
          mountRevisionCommandCenter(store);
          updateTargetedState(store);
        }
        return;
      }

      const fBtn = e.target.closest('[data-action="rcc-filter-status"]');
      if (fBtn) {
        rccUiState.filterStatus = fBtn.getAttribute('data-filter') || 'all';
        renderHeatmap(store, document.getElementById('rcc-heatmap'));
        return;
      }

      const sBtn = e.target.closest('[data-action="rcc-filter-subject"]');
      if (sBtn) {
        const cid = sBtn.getAttribute('data-course-id');
        rccUiState.filterSubjectId = (rccUiState.filterSubjectId === cid) ? null : cid;
        renderHeatmap(store, document.getElementById('rcc-heatmap'));
        return;
      }

      const contBtn = e.target.closest('[data-action="rcc-continue"]');
      if (contBtn) {
        const nextSq = document.querySelector('#rcc-heatmap .rcc-sq.is-next');
        if (nextSq) {
          nextSq.scrollIntoView({ behavior: 'smooth', block: 'center' });
          nextSq.focus();
        }
        return;
      }

      const resetBtn = e.target.closest('[data-action="rcc-reset-pass"]');
      if (resetBtn) {
        const activeIdx = Math.max(0, Math.min(RCC_PASSES.length - 1, store.activeRevIdx || 0));
        const cfg = RCC_PASSES[activeIdx];
        const doResetPass = () => {
          (store.courses || []).forEach(c => {
            (c.chapters || []).filter(ch => !ch.isSyllabus).forEach(ch => {
              const chOrig = ch.originalName || ch.name;
              if (store.getChapterData(c.id, chOrig)[cfg.id]) {
                store.setRevision(c.id, chOrig, cfg.id, false);
              }
            });
          });
          mountRevisionCommandCenter(store);
          updateTargetedState(store);
        };
        if (window.GateDialog && typeof window.GateDialog.confirm === 'function') {
          window.GateDialog.confirm(`Reset all completed chapters in ${cfg.title}?`, { title: 'Reset Revision Pass', confirmText: 'Reset', danger: true }).then((ok) => { if (ok) doResetPass(); });
        } else {
          doResetPass();
        }
        return;
      }

      const metricBtn = e.target.closest('[data-action="jm-metric-mode"]');
      if (metricBtn) {
        const metric = metricBtn.getAttribute('data-metric') === 'hours' ? 'hours' : 'lectures';
        try { localStorage.setItem('gate_journeyMetric', metric); } catch (_) { }
        const overall = store.overallStats();
        const subEl = document.getElementById('jm-header-sub');
        const pctEl = document.getElementById('jm-hero-pct');
        const compH = Number(overall.completedHours || 0);
        const totH = Number(overall.totalHours || 0);
        const hrsPct = totH > 0 ? Math.round((compH / totH) * 100) : 0;
        if (subEl) {
          subEl.textContent = metric === 'hours'
            ? `${compH.toFixed(1)} of ${totH.toFixed(1)} hrs watched`
            : `${overall.completedLectures} of ${overall.totalLectures} lectures watched`;
        }
        if (pctEl) pctEl.textContent = metric === 'hours' ? `${hrsPct}%` : `${overall.percent}%`;
        document.querySelectorAll('[data-action="jm-metric-mode"]').forEach(b => {
          const active = b.getAttribute('data-metric') === metric;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        renderJourneyBar(store, document.getElementById('jm-bar'), metric);
        renderSubjectView(store, document.getElementById('jm-subjects'), null, metric);
        return;
      }

      const modeBtn = e.target.closest('[data-action="jm-view-mode"]');
      if (modeBtn) {
        const mode = modeBtn.getAttribute('data-mode') || 'treemap';
        try { localStorage.setItem('gate_trajectoryView', mode); } catch (_) { }
        renderSubjectView(store, document.getElementById('jm-subjects'), mode);
      }
    });

    const handleTipEnter = (e) => {
      const target = e.target.closest && e.target.closest('[data-tip]');
      if (target) showRccTooltip(target, target.getAttribute('data-tip'));
    };
    const handleTipLeave = (e) => {
      if (e.target.closest && e.target.closest('[data-tip]')) hideRccTooltip();
    };
    document.addEventListener('mouseover', handleTipEnter);
    document.addEventListener('focusin', handleTipEnter);
    document.addEventListener('mouseout', handleTipLeave);
    document.addEventListener('focusout', handleTipLeave);
  }

  // -------------------------------------------------------------------------
  // Aptitude Practice Page (Maths Question Practice Calendar & Summary)
  // -------------------------------------------------------------------------
  const APTITUDE_TOPICS = [
    'Quant',
    'Probability',
    'P&C',
    'Number System',
    'Data Interpretation',
    'Time & Work',
    'Speed & Distance',
    'Logical Reasoning',
    'Geometry',
    'Verbal'
  ];

  const APT_DAY_MOTIFS = [
    '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2 L9.3 6.2 L13.5 7.5 L9.3 8.8 L8 13 L6.7 8.8 L2.5 7.5 L6.7 6.2 Z"/></svg>',
    '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M2.5 9.5 Q5.2 5.5 8 9.5 T13.5 9.5"/></svg>',
    '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="8" r="4.2"/><circle cx="8" cy="8" r="1.4" fill="currentColor" stroke="none"/></svg>',
    '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><polygon points="8,2.5 13,8 8,13.5 3,8"/></svg>',
    '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><line x1="8" y1="3.5" x2="8" y2="12.5"/><line x1="3.5" y1="8" x2="12.5" y2="8"/><circle cx="12" cy="4" r="1" fill="currentColor" stroke="none"/></svg>'
  ];

  function renderAptitudePracticeView(store, container) {
    if (!container) return;
    if (typeof window !== 'undefined' && window.PageCritters && typeof window.PageCritters.destroyPageCritters === 'function') {
      window.PageCritters.destroyPageCritters();
    }

    const todayStr = getAppDayDateStr();
    const gradInfo = getDailyGradientInfo(store);
    if (typeof document !== 'undefined' && document.body) {
      if (document.body.removeAttribute) document.body.removeAttribute('data-subject');
      if (gradInfo) applyDailyThemeVars(gradInfo, [container, document.body]);
    }
    if (gradInfo) {
      applyDailyThemeVars(gradInfo, [container]);
    }

    const apt = store.getAptitudePractice();
    const stats = store.getAptitudePracticeStats(todayStr);
    const logs = apt.logs || {};

    const todayDt = new Date(todayStr + 'T00:00:00');
    const viewYear = (typeof store.aptCalendarYear === 'number') ? store.aptCalendarYear : todayDt.getFullYear();
    const viewMonth = (typeof store.aptCalendarMonth === 'number') ? store.aptCalendarMonth : todayDt.getMonth();
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;

    const firstDayDt = new Date(viewYear, viewMonth, 1);
    const totalDaysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const firstDayOffset = (firstDayDt.getDay() + 6) % 7; // Mon=0..Sun=6

    let viewedMonthQuestions = 0;
    let viewedMonthDays = 0;
    const calCells = [];
    for (let pad = 0; pad < firstDayOffset; pad++) {
      calCells.push('<div class="apt-cal-cell is-empty" aria-hidden="true"></div>');
    }
    for (let d = 1; d <= totalDaysInMonth; d++) {
      const dStr = `${monthPrefix}-${String(d).padStart(2, '0')}`;
      const entry = logs[dStr] || null;
      const cnt = entry && entry.count ? entry.count : 0;
      const topic = entry && entry.topic ? entry.topic : '';
      if (cnt > 0) {
        viewedMonthQuestions += cnt;
        viewedMonthDays++;
      }

      const isToday = dStr === todayStr;
      const isFuture = dStr > todayStr;
      const goalRatio = stats.dailyTarget > 0 ? (cnt / stats.dailyTarget) : 0;
      const level = cnt === 0 ? 0 : goalRatio >= 1.5 ? 4 : goalRatio >= 1.0 ? 3 : goalRatio >= 0.45 ? 2 : 1;
      const isGoalMet = cnt >= stats.dailyTarget;
      const tipText = cnt > 0
        ? `${formatShortDate(dStr)}: ${cnt} question${cnt === 1 ? '' : 's'}${topic ? ` (${topic})` : ''} — click to edit`
        : `${formatShortDate(dStr)}: No questions logged yet — click to add`;

      const topics = topic ? topic.split(/[,;|]+/).map(s => s.trim()).filter(Boolean) : [];
      const topicMidHtml = (cnt > 0 && topics.length > 0)
        ? `<div class="apt-cal-topic-mid" title="${escapeHtml(topic)}">${escapeHtml(topics[0])}${topics.length > 1 ? ` +${topics.length - 1}` : ''}</div>`
        : '';

      calCells.push(`
        <button type="button"
                class="apt-cal-cell l${level}${isToday ? ' is-today' : ''}${isFuture ? ' is-future' : ''}${isGoalMet ? ' is-goal' : ''}${cnt > 0 ? ' has-log' : ''}"
                style="--cell-i:${d};"
                data-action="apt-open-day-modal"
                data-date="${dStr}"
                title="${escapeHtml(tipText)}"
                aria-label="${escapeHtml(tipText)}">
          <div class="apt-cal-cell-head">
            <span class="apt-cal-day tabular">${d}</span>
            <span class="apt-cal-cell-status" aria-hidden="true">
              ${isGoalMet ? `<span class="apt-cal-goal-star">✦</span>` : ''}
              ${cnt > 0 ? `<span class="apt-cal-topic-dot"></span>` : ''}
            </span>
          </div>
          ${topicMidHtml}
          <div class="apt-cal-cell-foot">
            ${cnt > 0
          ? `<span class="apt-cal-q-badge tabular">${cnt} Q</span>`
          : `<span class="apt-cal-add-hint" aria-hidden="true">+</span>`}
          </div>
        </button>
      `);
    }

    const topicRowsHtml = stats.topicBreakdown.length > 0
      ? stats.topicBreakdown.map((t, idx) => `
          <div class="apt-topic-row" style="--apt-i:${idx};">
            <div class="apt-topic-top">
              <span class="apt-topic-name">${escapeHtml(t.topic)}</span>
              <span class="apt-topic-val tabular">${t.count} Q (${t.percent}%)</span>
            </div>
            <div class="apt-topic-track">
              <div class="apt-topic-fill" style="width:${t.percent}%;"></div>
            </div>
          </div>
        `).join('')
      : `<div class="apt-empty-box">Log a day on the calendar with a topic tag (e.g. Probability, Quant, P&amp;C) to see your breakdown.</div>`;

    const recentRowsHtml = stats.recentLogs.length > 0
      ? stats.recentLogs.map((item, idx) => `
          <button type="button" class="apt-log-row" style="--apt-i:${idx};" data-action="apt-open-day-modal" data-date="${item.date}">
            <div class="apt-log-left">
              <span class="apt-log-date tabular">${escapeHtml(formatShortDate(item.date))}</span>
              <span class="apt-log-topic">${escapeHtml(item.topic || 'General Maths Practice')}</span>
            </div>
            <span class="apt-log-pill tabular">${item.count} Q</span>
          </button>
        `).join('')
      : `<div class="apt-empty-box">No practice logged yet. Click today or any calendar cell to add solved maths questions!</div>`;

    const isViewingCurrentMonth = viewYear === todayDt.getFullYear() && viewMonth === todayDt.getMonth();

    container.innerHTML = `
      <div class="apt-page-stack">
        <section class="apt-hero" aria-label="Aptitude Practice Hero">
          <div class="apt-hero-bg-symbols" aria-hidden="true">
            <span class="apt-sym s1">∑</span>
            <span class="apt-sym s2">π</span>
            <span class="apt-sym s3">%</span>
            <span class="apt-sym s4">÷</span>
          </div>

          <div class="apt-hero-grid">
            <div class="apt-hero-copy">
              <div class="apt-eyebrow-row">
                <span class="apt-eyebrow-dot" aria-hidden="true"></span>
                <span>Aptitude &amp; Maths Practice · Daily Problem Log</span>
              </div>
              <h1 class="apt-hero-title">Quantitative &amp; Maths Arena</h1>
              <p class="apt-hero-sub">
                ${stats.todaySolved > 0
        ? `You have solved <strong>${stats.todaySolved} question${stats.todaySolved === 1 ? '' : 's'}</strong> today (${stats.todayPct}%).<br>Daily goal: <strong>${stats.dailyTarget} Q/day</strong>.`
        : `Click any day below to log how many maths questions you solved.<br>Daily goal: <strong>${stats.dailyTarget} Q/day</strong>.`}
              </p>

              <div class="apt-quick-bar">
                <button type="button" class="apt-btn apt-btn-primary" data-action="apt-open-day-modal" data-date="${todayStr}">
                  ${ICONS.pencil}
                  <span>${stats.todaySolved > 0 ? `Edit today (${stats.todaySolved} Q)` : 'Log today'}</span>
                </button>
                <button type="button" class="apt-btn apt-btn-ghost tabular" data-action="apt-quick-add" data-date="${todayStr}" data-delta="5">+5 Q</button>
                <button type="button" class="apt-btn apt-btn-ghost tabular" data-action="apt-quick-add" data-date="${todayStr}" data-delta="10">+10 Q</button>
                <button type="button" class="apt-btn apt-btn-ghost tabular" data-action="apt-open-goal-modal" title="Set daily question target">
                  ${ICONS.target}
                  <span>Goal: ${stats.dailyTarget}/day</span>
                </button>
              </div>
            </div>

            <div class="apt-hero-mascot" aria-hidden="true">
              <svg class="apt-mascot-svg" viewBox="0 0 250 152" fill="none" stroke="var(--home-pri, currentColor)" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">
                <!-- Floor ring canvas line -->
                <line x1="16" y1="134" x2="234" y2="134" stroke-dasharray="3 5" opacity="0.35"/>

                <!-- Hanging Heavy Maths Punching Bag -->
                <line x1="190" y1="8" x2="190" y2="24" opacity="0.7"/>
                <circle cx="190" cy="24" r="2.2" fill="var(--home-pri, currentColor)" stroke="none"/>
                <g class="apt-punchbag">
                  <path d="M180 26 L190 22 L200 26" stroke-width="1.4" opacity="0.75"/>
                  <rect x="167" y="28" width="46" height="80" rx="18" fill="var(--home-tint, rgba(94,234,212,0.14))"/>
                  <line x1="167" y1="44" x2="213" y2="44" stroke-width="1.3" opacity="0.5"/>
                  <line x1="167" y1="92" x2="213" y2="92" stroke-width="1.3" opacity="0.5"/>
                  <text x="190" y="65" text-anchor="middle" fill="var(--home-ink, currentColor)" stroke="none" font-size="11" font-weight="700">∑x = ?</text>
                  <text x="190" y="81" text-anchor="middle" fill="var(--home-ink, currentColor)" stroke="none" font-size="10.5" font-weight="700" opacity="0.85">πr² + dy</text>
                </g>

                <!-- Impact Shockwaves & Comic Burst -->
                <g class="apt-impact-sparks">
                  <line x1="154" y1="54" x2="146" y2="46"/>
                  <line x1="158" y1="67" x2="147" y2="67"/>
                  <line x1="154" y1="80" x2="146" y2="88"/>
                  <path d="M161 44 L162.6 48.2 L166.8 49.8 L162.6 51.4 L161 55.6 L159.4 51.4 L155.2 49.8 L159.4 48.2 Z" fill="var(--home-pri, currentColor)" stroke="none"/>
                </g>

                <!-- Outlined Boxer Conquering Math -->
                <g class="apt-boxer">
                  <!-- Bouncing legs in boxing stance -->
                  <g class="apt-boxer-legs">
                    <path d="M68 96 L56 115 L52 133 L62 133"/>
                    <path d="M84 96 L96 114 L102 133 L113 133"/>
                  </g>
                  <!-- Boxer torso & shorts -->
                  <path d="M64 62 Q77 56 90 62 L87 96 L65 96 Z" fill="var(--home-tint, rgba(94,234,212,0.12))"/>
                  <line x1="66" y1="83" x2="88" y2="83" stroke-width="1.3" opacity="0.7"/>
                  <!-- Boxer head + headband -->
                  <g class="apt-boxer-head">
                    <circle cx="79" cy="43" r="13" fill="var(--surface, #0f172a)"/>
                    <path d="M67 39 Q79 35 91 39" stroke-width="2.2"/>
                    <path class="apt-band-tail" d="M67 39 L57 35 M67 41 L58 43" stroke-width="1.4"/>
                    <circle cx="84" cy="43" r="1.4" fill="var(--home-pri, currentColor)" stroke="none"/>
                    <path d="M81 49 Q85 51 89 48" stroke-width="1.4"/>
                  </g>
                  <!-- Rear guard glove -->
                  <g class="apt-arm-guard">
                    <path d="M70 67 L62 76 L72 74"/>
                    <circle cx="77" cy="72" r="6.5" fill="var(--home-tint, rgba(94,234,212,0.22))"/>
                  </g>
                  <!-- Front fast punching arm + glove -->
                  <g class="apt-arm-punch">
                    <path d="M87 68 L138 67"/>
                    <path d="M138 61 C146 59, 154 62, 154 67 C154 73, 146 75, 138 73 Z" fill="var(--home-tint, rgba(94,234,212,0.28))"/>
                    <line x1="138" y1="62" x2="138" y2="72" stroke-width="1.4"/>
                  </g>
                </g>
              </svg>
            </div>
          </div>
        </section>

        <section class="apt-kpi-grid tabular" aria-label="Practice summary metrics">
          <article class="apt-kpi-card" style="--apt-i:0;">
            <div class="apt-kpi-top">
              <span class="apt-kpi-lbl">Total solved</span>
              <span class="apt-kpi-ico">${ICONS.checkCircle}</span>
            </div>
            <div class="apt-kpi-val">${stats.totalSolved}</div>
            <div class="apt-kpi-sub">${stats.activeDays} active practice ${stats.activeDays === 1 ? 'day' : 'days'}</div>
          </article>

          <article class="apt-kpi-card" style="--apt-i:1;">
            <div class="apt-kpi-top">
              <span class="apt-kpi-lbl">Today's progress</span>
              <span class="apt-kpi-ico">${ICONS.target}</span>
            </div>
            <div class="apt-kpi-val">${stats.todaySolved}<small>/${stats.dailyTarget}</small></div>
            <div class="apt-kpi-bar"><span style="width:${stats.todayPct}%;"></span></div>
          </article>

          <article class="apt-kpi-card" style="--apt-i:2;">
            <div class="apt-kpi-top">
              <span class="apt-kpi-lbl">Practice streak</span>
              <span class="apt-kpi-ico">${ICONS.flame}</span>
            </div>
            <div class="apt-kpi-val">${stats.currentStreak}<small>d</small></div>
            <div class="apt-kpi-sub">Best ${stats.bestStreak}d${stats.bestDay ? ` · Peak ${stats.bestDay.count} Q (${formatShortDate(stats.bestDay.date)})` : ''}</div>
          </article>

          <article class="apt-kpi-card" style="--apt-i:3;">
            <div class="apt-kpi-top">
              <span class="apt-kpi-lbl">This week &amp; avg</span>
              <span class="apt-kpi-ico">${ICONS.trending}</span>
            </div>
            <div class="apt-kpi-val">${stats.weekSolved}</div>
            <div class="apt-kpi-sub">${stats.avgPerActiveDay} Q/active day · ${stats.monthSolved} this month</div>
          </article>
        </section>

        <section class="apt-cal-card" aria-label="Aptitude Practice Calendar">
          <div class="apt-cal-header">
            <div class="apt-cal-title-group">
              <span class="apt-cal-icon-chip">${ICONS.calendar}</span>
              <div>
                <div class="apt-cal-heading-row">
                  <h2 class="apt-cal-title">${monthNames[viewMonth]} ${viewYear}</h2>
                  <svg class="apt-cal-deco" viewBox="0 0 42 18" width="42" height="18" fill="none" aria-hidden="true">
                    <path class="apt-cal-spark s1" d="M8 3 L9.4 6.6 L13 8 L9.4 9.4 L8 13 L6.6 9.4 L3 8 L6.6 6.6 Z" fill="var(--home-pri, #5eead4)"/>
                    <circle class="apt-cal-spark s2" cx="22" cy="11" r="2.2" fill="var(--home-pri, #5eead4)" opacity="0.75"/>
                    <path class="apt-cal-spark s3" d="M34 2 L35 4.8 L37.8 5.8 L35 6.8 L34 9.6 L33 6.8 L30.2 5.8 L33 4.8 Z" fill="var(--home-pri, #5eead4)" opacity="0.9"/>
                  </svg>
                </div>
                <p class="apt-cal-sub tabular">${viewedMonthQuestions} question${viewedMonthQuestions === 1 ? '' : 's'} solved across ${viewedMonthDays} ${viewedMonthDays === 1 ? 'day' : 'days'} this month · Click any date to log</p>
              </div>
            </div>

            <div class="apt-cal-controls">
              <div class="apt-cal-legend" aria-hidden="true">
                <span>Less</span>
                <span class="apt-leg-dot l0"></span>
                <span class="apt-leg-dot l1"></span>
                <span class="apt-leg-dot l2"></span>
                <span class="apt-leg-dot l3"></span>
                <span class="apt-leg-dot l4"></span>
                <span>More</span>
              </div>
              <div class="apt-cal-nav">
                <button type="button" class="btn btn-sm" data-action="apt-prev-month" aria-label="Previous month">${ICONS.chevronLeft}</button>
                <button type="button" class="btn btn-sm${isViewingCurrentMonth ? ' is-current' : ''}" data-action="apt-today-month">Today</button>
                <button type="button" class="btn btn-sm" data-action="apt-next-month" aria-label="Next month">${ICONS.chevronRight}</button>
              </div>
            </div>
          </div>

          <div class="apt-cal-weekdays">
            <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
          </div>

          <div class="apt-cal-grid">
            ${calCells.join('')}
          </div>
        </section>
      </div>
    `;
  }

  function renderAptitudeLogModalHtml(store, dateStr) {
    const apt = store.getAptitudePractice();
    const entry = (apt.logs && apt.logs[dateStr]) || { count: 0, topic: '' };
    const topicChips = APTITUDE_TOPICS.map(t =>
      `<button type="button" class="apt-topic-chip${entry.topic === t ? ' is-selected' : ''}" data-action="apt-pick-topic" data-topic="${escapeHtml(t)}">${escapeHtml(t)}</button>`
    ).join('');

    return `
      <div class="modal-backdrop">
        <div class="modal-card apt-modal-card">
          <div class="modal-header">
            <span class="modal-title">Log maths practice · ${escapeHtml(formatShortDate(dateStr))}</span>
            <button class="modal-close-btn" data-action="close-modal" aria-label="Close dialog">${ICONS.close}</button>
          </div>
          <div class="modal-body" style="display:flex;flex-direction:column;gap:14px;">
            <div>
              <label for="apt-q-count-input" class="text-sm font-semibold" style="display:block;margin-bottom:6px;">
                Questions solved on ${escapeHtml(dateStr)}
              </label>
              <div style="display:flex;gap:8px;align-items:center;">
                <input type="number" id="apt-q-count-input" min="0" max="500" value="${entry.count || 0}" class="input-text" style="font-variant-numeric:tabular-nums;font-size:16px;font-weight:600;">
                <button type="button" class="btn btn-sm" data-action="apt-bump-input" data-delta="2">+2</button>
                <button type="button" class="btn btn-sm" data-action="apt-bump-input" data-delta="5">+5</button>
                <button type="button" class="btn btn-sm" data-action="apt-bump-input" data-delta="10">+10</button>
                <button type="button" class="btn btn-sm" data-action="apt-bump-input" data-delta="20">+20</button>
              </div>
              <span class="text-xs text-muted" style="display:block;margin-top:6px;">Daily target: ${apt.dailyTarget} questions/day. Enter 0 to clear this day's entry.</span>
            </div>

            <div>
              <label for="apt-q-topic-input" class="text-sm font-semibold" style="display:block;margin-bottom:6px;">
                Topic (optional)
              </label>
              <input type="text" id="apt-q-topic-input" maxlength="80" placeholder="e.g., Probability, Number System, DI" value="${escapeHtml(entry.topic || '')}" class="input-text">
              <div class="apt-topic-chips">${topicChips}</div>
            </div>
          </div>
          <div class="modal-footer" style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--border);padding-top:12px;">
            <div>
              ${entry.count > 0 ? `<button type="button" class="btn btn-sm btn-sub-outline" data-action="apt-clear-day" data-date="${escapeHtml(dateStr)}">Clear day</button>` : ''}
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn" data-action="close-modal">Cancel</button>
              <button type="button" class="btn btn-primary" data-action="apt-save-day" data-date="${escapeHtml(dateStr)}">Save practice</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderAptitudeGoalModalHtml(store) {
    const apt = store.getAptitudePractice();
    return `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-header">
            <span class="modal-title">Set daily question goal</span>
            <button class="modal-close-btn" data-action="close-modal" aria-label="Close dialog">${ICONS.close}</button>
          </div>
          <div class="modal-body" style="display:flex;flex-direction:column;gap:12px;">
            <div>
              <label for="apt-daily-goal-input" class="text-sm font-semibold" style="display:block;margin-bottom:6px;">
                Daily maths questions target
              </label>
              <input type="number" id="apt-daily-goal-input" min="1" max="500" value="${apt.dailyTarget}" class="input-text" style="font-variant-numeric:tabular-nums;">
              <span class="text-xs text-muted" style="display:block;margin-top:6px;">Used for calendar intensity highlights and your daily progress ring.</span>
            </div>
          </div>
          <div class="modal-footer" style="display:flex;justify-content:flex-end;gap:8px;border-top:1px solid var(--border);padding-top:12px;">
            <button type="button" class="btn" data-action="close-modal">Cancel</button>
            <button type="button" class="btn btn-primary" data-action="apt-save-goal">Save goal</button>
          </div>
        </div>
      </div>
    `;
  }

  return {
    ICONS,
    formatShortDate,
    getStoredGoal,
    DEFAULT_GOAL,
    getGreetingData,
    getDailyQuote,
    getISTDateTime,
    getDailyGradientInfo,
    applyDailyThemeVars,
    updateGreetingOnly,
    renderSidebar,
    renderHeader,
    renderHomeView,
    renderChaptersView,
    renderGoalModal,
    renderUserNameModal,
    renderWeeklyTargetModal,
    renderMockModal,
    renderWinsGalleryModal,
    renderLegendaryWinModal,
    renderTitleSelectorModal,
    updateTargetedState,
    getPassProgress,
    getSubjectStats,
    projectFinishDate,
    renderPassStepper,
    renderRings,
    renderHeatmap,
    renderUpNext,
    renderJourneyBar,
    renderSubjectView,
    renderForecast,
    getRollingPaceStats,
    renderAptitudePracticeView,
    renderAptitudeLogModalHtml,
    renderAptitudeGoalModalHtml
  };
}));
