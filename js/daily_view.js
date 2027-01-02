/**
 * daily_view.js - Daily Goals Monthly Calendar Grid, Toolbar, Day Detail & Task Modals
 * Renders into #pane-daily and attaches view API onto window.DailyGoals.
 */
(function (root) {
  'use strict';

  const DailyGoals = root.DailyGoals = root.DailyGoals || {};

  const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const MONTH_SHORT = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];
  const WEEKDAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const WEEKDAY_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const RECENT_TITLES_KEY = 'gt_daily_recent_titles';
  const QUICK_TASK_PRESETS = [
    { label: 'Solve 2 aptitude questions', title: 'Solve 2 aptitude questions', icon: 'calculator', target: 2, minutes: 20 },
    { label: '1 mock test', title: '1 mock test', icon: 'file-text', target: null, minutes: 60 },
    { label: 'Revise formulas', title: 'Revise formulas', icon: 'repeat', target: null, minutes: 30 },
    { label: 'Previous year questions', title: 'Previous year questions', icon: 'zap', target: null, minutes: 45 }
  ];
  const SUMMARY_RANGE_KEY = 'gt_daily_summary_range';
  const SUMMARY_RANGES = [
    { key: 'today', label: 'Today' },
    { key: 'week', label: 'This week' },
    { key: 'month', label: 'This month' },
    { key: 'overall', label: 'Overall' }
  ];
  const MOTIVATIONAL_LINES = {
    zero: [
      'Fresh slate ahead — start light with just one block and let momentum follow.',
      'Every calm session counts. Pick one small task or lecture to begin.',
      'No rush today; a single finished checkbox sets the whole rhythm in motion.'
    ],
    under50: [
      'Great start — every quiet checkmark builds steady confidence.',
      'You are already moving forward. Keep your pace calm and kind.',
      'One lecture or problem at a time adds up faster than you think.'
    ],
    over50: [
      'Past the halfway mark — your consistency is really showing today.',
      'Smooth rhythm! You are in great shape to wrap this stretch up cleanly.',
      'Look how much ground you already covered — keep cruising calmly.'
    ],
    full: [
      '100% wrapped up — take a breather, you earned every bit of it.',
      'Clean sweep! Everything checked off with calm precision.',
      'All done for this stretch — rest easy and stay proud of the effort.'
    ]
  };

  const SVG_CHEVRON_LEFT = '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>';
  const SVG_CHEVRON_RIGHT = '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>';
  const SVG_PLUS = '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>';
  const SVG_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  const SVG_CLOSE = '<svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
  const SVG_TRASH = '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path></svg>';
  const SVG_PENCIL = '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>';
  const SVG_DOWNLOAD = '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>';
  const SVG_UPLOAD = '<svg class="icon-svg icon-svg-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>';

  function iconHtml(name, size) {
    if (typeof DailyGoals.icon === 'function') {
      return DailyGoals.icon(name, size);
    }
    return '';
  }

  /* ---- Simple Outlined Archer Hero SVG (matches Aptitude mascot style) ---- */
  function buildArcherSvgHtml() {
    return `<svg
      class="dg-archer-svg"
      viewBox="0 0 220 130"
      fill="none"
      stroke="var(--home-pri, var(--dg-accent))"
      stroke-width="1.85"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <!-- Dashed ground line -->
      <line x1="20" y1="116" x2="200" y2="116" stroke-dasharray="3 5" opacity="0.35"/>

      <!-- Target stand on right -->
      <line x1="178" y1="74" x2="178" y2="116"/>
      <line x1="170" y1="116" x2="186" y2="116"/>
      <circle cx="178" cy="54" r="20" opacity="0.45"/>
      <circle cx="178" cy="54" r="11" opacity="0.75"/>
      <circle class="dg-arch-bull" cx="178" cy="54" r="3.5" fill="var(--home-pri, var(--dg-accent))" stroke="none"/>
      <text x="178" y="25" text-anchor="middle" font-size="7" font-family="inherit" font-weight="600" fill="var(--home-pri, var(--dg-accent))" stroke="none" opacity="0.85">ACE GOALS</text>

      <!-- Simple stickman archer (clean connected joints) -->
      <circle cx="62" cy="30" r="8"/>
      <line x1="62" y1="38" x2="62" y2="80"/>
      <!-- Legs -->
      <polyline points="62,80 52,116"/>
      <polyline points="62,80 72,116"/>
      <!-- Bow arm (shoulder 62,48 -> hand 92,54) -->
      <line x1="62" y1="48" x2="92" y2="54"/>
      <!-- Draw arm (shoulder 62,48 -> elbow 48,56 -> hand 76,54) -->
      <polyline points="62,48 48,56 76,54"/>

      <!-- Bow & string -->
      <path d="M92 34 Q104 54 92 74" stroke-width="2.1"/>
      <polyline points="92,34 76,54 92,74" stroke-width="1.3" opacity="0.7"/>

      <!-- Simple gliding arrow -->
      <g class="dg-arch-arrow-group">
        <line x1="76" y1="54" x2="114" y2="54" stroke-width="1.75"/>
        <polygon points="116,54 110,51 110,57" fill="var(--home-pri, var(--dg-accent))" stroke="none"/>
      </g>
    </svg>`;
  }

  const uiState = {
    viewYear: null,
    viewMonth: null,
    slideDir: null,
    activeModalDate: null,
    activeModalMode: null,
    editingTaskId: null,
    returnToDetailDate: null,
    planningSubject: null,
    mountedSubjectHost: null,
    mountedSubject: null,
    summaryMode: null,
    displayedStats: { assigned: 0, done: 0, remaining: 0, percent: 0 },
    animFrames: {},
    suppressChangedRender: false,
    listenersBound: false,
    lastStore: null,
    lastContainer: null,
    // Unified dialog & inline composer state
    composerExpanded: false,
    composerIcon: 'check-circle',
    composerRange: 'day',
    composerRepeatMode: 'daily',
    composerIncludeSundays: true,
    composerCustomStart: null,
    composerCustomEnd: null,
    composerGoalMode: 'tick',
    composerTargetCount: 2,
    composerMinutes: null,
    composerSubjectId: null,
    composerInputText: '',
    composerFocused: false,
    iconPickerOpen: false,
    subjectMenuOpen: false,
    lecturePickerOpen: false,
    lecPickSubjectId: '',
    lecPickChapterIdx: 0,
    lecPickVideoId: '',
    smartParseDismissedText: '',
    composeError: '',
    returnFocusEl: null,
    lastUndoMove: null,
    weekAnchorDate: null,
    notesExpanded: false,
    examEditorOpen: false,
    settingsOpen: false,
    helpOpen: false,
    monthPickerOpen: false,
    hoverTipTimer: null,
    hoverTipEl: null,
    summaryJustTicked: false,
    expandedPlanIds: {},
    showAllPlans: false,
    tickerIdx: 0,
    tickerTimer: null,
    tickerPaused: false,
    prevSummaryDone: null,
    prevSummaryStreak: null,
    prevTodayPercent: null,
    goalAchievedShownKey: null,
    planModal: null,
    heatmapCollapsed: typeof window !== 'undefined' ? window.innerWidth < 700 : false
  };

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function parseLocalDate(dateStr) {
    if (typeof dateStr !== 'string') return null;
    const m = dateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return null;
    const dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    if (dt.getFullYear() !== Number(m[1]) || dt.getMonth() !== Number(m[2]) - 1 || dt.getDate() !== Number(m[3])) {
      return null;
    }
    return dt;
  }

  function formatLocalDate(dt) {
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getTodayISO() {
    try {
      if (root.AppState && typeof root.AppState.getAppDayDateString === 'function') {
        const s = root.AppState.getAppDayDateString();
        if (s && parseLocalDate(s)) return s;
      }
      if (root.AppState && typeof root.AppState.getLocalDateString === 'function') {
        const s = root.AppState.getLocalDateString();
        if (s && parseLocalDate(s)) return s;
      }
    } catch (_) {
      // Fallback
    }
    const d = new Date();
    if (d.getHours() < 6) d.setDate(d.getDate() - 1);
    return formatLocalDate(d);
  }

  function getDayState(date, todayOverride) {
    const dateStr = typeof date === 'string'
      ? date.slice(0, 10)
      : (date instanceof Date ? formatLocalDate(date) : '');
    const todayStr = todayOverride || getTodayISO();
    if (!dateStr) return 'future';
    if (dateStr < todayStr) return 'past';
    if (dateStr === todayStr) return 'today';
    return 'future';
  }

  function isDarkTheme(store) {
    if (store && store.theme === 'dark') return true;
    if (typeof document !== 'undefined' && document.documentElement) {
      return document.documentElement.getAttribute('data-theme') === 'dark';
    }
    return false;
  }

  function getWeekdayTheme(dow, dark) {
    const idx = ((Number(dow) || 0) % 7 + 7) % 7;
    if (root.GATE_GRADIENTS && typeof root.GATE_GRADIENTS.getDailyGradient === 'function') {
      const g = root.GATE_GRADIENTS.getDailyGradient(idx);
      if (g) {
        return {
          index: idx,
          hue: Number(g.hue) || 0,
          accent: dark ? g.priDark : g.priLight,
          soft: dark ? g.tintDark : g.tintLight,
          line: dark ? g.lineDark : g.lineLight,
          ink: dark ? g.inkDark : g.inkLight,
          on: dark ? g.onDark : g.onLight,
          grad: dark ? g.gradientDark : g.gradientLight
        };
      }
    }
    return {
      index: idx,
      hue: 0,
      accent: 'var(--home-pri, #14b8a6)',
      soft: 'var(--home-tint, rgba(20, 184, 166, 0.12))',
      line: 'var(--home-line, rgba(20, 184, 166, 0.34))',
      ink: 'var(--home-ink, var(--text))',
      on: 'var(--home-on, #ffffff)',
      grad: 'var(--home-grad, none)'
    };
  }

  function getTodayAppTheme(store, dark) {
    try {
      if (root.AppRender && typeof root.AppRender.getDailyGradientInfo === 'function') {
        const gi = root.AppRender.getDailyGradientInfo(store || uiState.lastStore);
        if (gi && gi.pri) {
          return {
            index: Number(gi.index) || 0,
            hue: gi.theme && typeof gi.theme.hue === 'number' ? gi.theme.hue : 0,
            accent: gi.pri,
            soft: gi.tint,
            line: gi.line,
            ink: gi.ink,
            on: gi.on,
            grad: gi.gradient
          };
        }
      }
    } catch (_) {
      // Fallback to weekday theme
    }
    const todayDt = parseLocalDate(getTodayISO()) || new Date();
    return getWeekdayTheme(todayDt.getDay(), dark);
  }

  function getContrastingDailyTheme(baseTheme, dark) {
    const baseIdx = baseTheme && typeof baseTheme.index === 'number' ? baseTheme.index : 0;
    const gradLib = root.GATE_GRADIENTS;
    if (gradLib && typeof gradLib.getDailyGradient === 'function') {
      // Single shared high-contrast alternate theme across ALL pages
      const g = typeof gradLib.getAlternateGradient === 'function'
        ? gradLib.getAlternateGradient(baseIdx)
        : gradLib.getDailyGradient(baseIdx + 1);
      if (g) {
        return {
          index: typeof g.index === 'number' ? g.index : baseIdx + 1,
          hue: Number(g.hue) || 0,
          accent: dark ? g.priDark : g.priLight,
          soft: dark ? g.tintDark : g.tintLight,
          line: dark ? g.lineDark : g.lineLight,
          ink: dark ? g.inkDark : g.inkLight,
          on: dark ? g.onDark : g.onLight,
          grad: dark ? g.gradientDark : g.gradientLight
        };
      }
    }
    return getWeekdayTheme((baseIdx + 1) % 7, dark);
  }

  function applyThemeVarsToEl(el, vars) {
    if (!el || !vars) return;
    el.style.setProperty('--dg-accent', vars.accent);
    el.style.setProperty('--dg-accent-soft', vars.soft);
    el.style.setProperty('--dg-accent-line', vars.line);
    el.style.setProperty('--dg-accent-ink', vars.ink);
    el.style.setProperty('--dg-accent-on', vars.on);
    if (vars.grad) {
      el.style.setProperty('--dg-accent-grad', vars.grad);
    }
  }

  function buildSubjectNameLookup(state) {
    const map = {};
    if (state && Array.isArray(state.plans)) {
      state.plans.forEach(p => {
        if (p && p.subjectId && p.subjectName) {
          map[String(p.subjectId)] = p.subjectName;
        }
      });
    }
    try {
      const courses = root.COURSE_DATA && Array.isArray(root.COURSE_DATA.courses)
        ? root.COURSE_DATA.courses
        : [];
      courses.forEach(c => {
        const id = String(c.id);
        if (!map[id]) {
          map[id] = c.cleanName
            || (root.AppState && typeof root.AppState.getCleanSubjectName === 'function'
              ? root.AppState.getCleanSubjectName(c.name)
              : c.name);
        }
      });
    } catch (_) {
      // Ignore
    }
    return map;
  }

  function renderProgressRingHtml(done, assigned, size, strokeWidth) {
    const r = (size - strokeWidth) / 2;
    const circ = 2 * Math.PI * r;
    const pct = assigned > 0 ? Math.min(1, Math.max(0, done / assigned)) : 0;
    const offset = circ * (1 - pct);
    const center = size / 2;
    return `
      <svg class="dg-ring-svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
        <circle class="dg-ring-track" cx="${center}" cy="${center}" r="${r}" stroke-width="${strokeWidth}"></circle>
        <circle class="dg-ring-prog" cx="${center}" cy="${center}" r="${r}" stroke-width="${strokeWidth}" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"></circle>
      </svg>
    `;
  }

  function isSkippedSundayRestDay(dateStr, dow, state, dayView) {
    if (dow !== 0) return false;
    const plans = state && Array.isArray(state.plans) ? state.plans : [];
    const hasSkippingPlanInRange = plans.some(p => {
      if (!p || !Array.isArray(p.skipWeekdays) || p.skipWeekdays.indexOf(0) === -1) return false;
      if (p.startDate && dateStr < p.startDate) return false;
      if (p.endDate && dateStr > p.endDate) return false;
      return true;
    });
    const hasAnyItems = Boolean(dayView && ((dayView.lectureItems && dayView.lectureItems.length > 0) || (dayView.taskItems && dayView.taskItems.length > 0)));
    if (hasSkippingPlanInRange && !hasAnyItems) {
      return true;
    }
    return false;
  }

  function isSkippedUrgentWorkDay(dateStr, dow, state, dayView) {
    const plans = state && Array.isArray(state.plans) ? state.plans : [];
    const hasAnyItems = Boolean(dayView && ((dayView.lectureItems && dayView.lectureItems.length > 0) || (dayView.taskItems && dayView.taskItems.length > 0)));
    if (hasAnyItems) return false;
    return plans.some(p => {
      if (!p) return false;
      if (p.startDate && dateStr < p.startDate) return false;
      if (p.endDate && dateStr > p.endDate) return false;
      const inSkipDates = Array.isArray(p.skipDates) && p.skipDates.indexOf(dateStr) !== -1;
      const inSkipWeekdays = dow !== 0 && Array.isArray(p.skipWeekdays) && p.skipWeekdays.indexOf(dow) !== -1;
      return inSkipDates || inSkipWeekdays;
    });
  }

  function renderCellInnerHtml(dateStr, dt, dayView, state, todayStr) {
    const dow = dt.getDay();
    const dayNum = dt.getDate();
    const isComplete = dayView.assigned > 0 && dayView.remaining === 0;
    const isRest = isSkippedSundayRestDay(dateStr, dow, state, dayView);
    const isUrgentSkip = !isRest && isSkippedUrgentWorkDay(dateStr, dow, state, dayView);
    const note = typeof DailyGoals.getNote === 'function' ? DailyGoals.getNote(dateStr) : { text: '', mood: null };

    const subjDots = [];
    const seenSubj = new Set();
    const previewItems = [];
    for (let i = 0; i < dayView.lectureItems.length; i++) {
      const it = dayView.lectureItems[i];
      if (it.subjectId && !seenSubj.has(String(it.subjectId)) && subjDots.length < 4) {
        seenSubj.add(String(it.subjectId));
        subjDots.push(String(it.subjectId));
      }
      previewItems.push({
        kind: 'lecture',
        id: it.id,
        icon: 'play-circle',
        title: it.title || `Lecture ${it.lectureNumber || ''}`,
        done: Boolean(it.done)
      });
    }
    for (let i = 0; i < dayView.taskItems.length; i++) {
      const t = dayView.taskItems[i];
      const suffix = t.target !== null && t.target !== undefined ? ` (${t.progress}/${t.target})` : '';
      previewItems.push({
        kind: 'task',
        id: t.id,
        icon: t.icon || 'check-circle',
        title: `${t.title}${suffix}`,
        done: Boolean(t.done)
      });
    }

    const totalMins = computeDayTotalMinutes(dayView);
    const isFullDay = dayView.assigned >= 5 || totalMins >= 240;
    const visibleItems = previewItems;
    const extraCount = 0;

    const statusHtml = dayView.assigned > 0
      ? `
        <span class="dg-cell-status">
          ${isComplete
            ? `<span class="dg-done-tick" title="All items completed">${SVG_CHECK}</span>`
            : renderProgressRingHtml(dayView.done, dayView.assigned, 20, 2.4)}
        </span>
      `
      : '';

    const dotsHtml = '';

    const itemsHtml = visibleItems.length > 0
      ? `
        <div class="dg-cell-list">
          ${visibleItems.map(item => `
            <div class="dg-cell-item${item.done ? ' is-done' : ''}" data-dg-dnd-kind="${item.kind}" data-dg-dnd-id="${escapeHtml(item.id)}" data-dg-date="${escapeHtml(dateStr)}" title="${escapeHtml(item.title)}">
              <span class="dg-cell-item-icon">${iconHtml(item.icon, 12)}</span>
              <span class="dg-cell-item-title">${renderSplitTitleHtml(item.title)}</span>
            </div>
          `).join('')}
          ${extraCount > 0 ? `<div class="dg-cell-more">+${extraCount} more</div>` : ''}
        </div>
      `
      : '';

    const restHtml = isRest ? `
      <div class="dg-rest-frog-wrap" aria-label="Fun day">
        <svg class="dg-rest-stickman-svg dg-snowman-svg" viewBox="0 0 80 82" width="74" height="74" fill="none" stroke="var(--day-c1, var(--dg-accent))" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <!-- Twinkling snowflakes -->
          <path class="dg-snow-flake" d="M13 15v5M10.5 17.5h5M66 13v5M63.5 15.5h5M68 46v4M66 48h4" stroke-width="1.2"/>
          <g class="dg-stickman-chill">
            <!-- Top hat -->
            <path d="M32 16h16v-8c0-1.5-1-2.5-2.5-2.5h-11C33 5.5 32 6.5 32 8v8z"/>
            <line x1="28" y1="16" x2="52" y2="16" stroke-width="1.8"/>
            <line x1="32" y1="13" x2="48" y2="13" stroke-width="1.1" opacity="0.7"/>
            <!-- Head, eyes, carrot nose, smile -->
            <circle cx="40" cy="25.5" r="9.5"/>
            <circle cx="36.8" cy="23.5" r="1" fill="var(--day-c1, var(--dg-accent))" stroke="none"/>
            <circle cx="43.2" cy="23.5" r="1" fill="var(--day-c1, var(--dg-accent))" stroke="none"/>
            <path d="M40 25.5l5 1.2l-5 1.2z"/>
            <path d="M36.5 29.8c1.5 1.8 5.5 1.8 7 0" stroke-width="1.3"/>
            <!-- Cozy scarf -->
            <path d="M31.5 34c4.5 2 12.5 2 17 0"/>
            <path class="dg-snow-scarf" d="M44 34.8c2 3.5 3 7.5 2.5 11l3.5-1.5c0-3.5-1-7-2.8-10"/>
            <!-- Plump body & buttons -->
            <circle cx="40" cy="51.5" r="15.5"/>
            <circle cx="40" cy="45.5" r="1.2" fill="var(--day-c1, var(--dg-accent))" stroke="none"/>
            <circle cx="40" cy="51.5" r="1.2" fill="var(--day-c1, var(--dg-accent))" stroke="none"/>
            <circle cx="40" cy="57.5" r="1.2" fill="var(--day-c1, var(--dg-accent))" stroke="none"/>
            <!-- Twig arms raised & waving -->
            <g class="dg-stickman-arm-l">
              <path d="M26 44L14 33L10 26"/>
              <path d="M14 33L9 32M14 33L14 27"/>
            </g>
            <g class="dg-stickman-wave-arm">
              <path d="M54 44L66 33L70 26"/>
              <path d="M66 33L71 32M66 33L66 27"/>
            </g>
          </g>
        </svg>
        <span class="dg-rest-label">fun day</span>
      </div>
    ` : '';
    const urgentSkipHtml = isUrgentSkip ? `
      <div class="dg-urgent-skip-wrap" aria-label="Skip day">
        <svg class="dg-rest-frog-svg dg-urgent-svg" viewBox="0 0 30 28" width="52" height="48" fill="none" stroke="var(--day-c1, var(--dg-accent))" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <ellipse class="dg-frog-pad" cx="15" cy="25" rx="10" ry="2" opacity="0.35"/>
          <g class="dg-frog-body">
            <path d="M7 18 Q4 21 7 23 M23 18 Q26 21 23 23"/>
            <ellipse cx="15" cy="14" rx="8.5" ry="6.2"/>
            <circle cx="10.5" cy="7.5" r="2.6"/>
            <circle cx="19.5" cy="7.5" r="2.6"/>
            <circle cx="10.5" cy="7.5" r="0.8" fill="var(--day-c1, var(--dg-accent))" stroke="none"/>
            <circle cx="19.5" cy="7.5" r="0.8" fill="var(--day-c1, var(--dg-accent))" stroke="none"/>
            <path d="M11.8 14 Q15 16.5 18.2 14"/>
          </g>
        </svg>
        <span class="dg-rest-label">skip day</span>
      </div>
    ` : '';
    const countHtml = dayView.assigned > 0
      ? `<div class="dg-cell-count">${dayView.done}/${dayView.assigned} done</div>`
      : '';
    const footHtml = countHtml
      ? `<div class="dg-cell-foot">${countHtml}</div>`
      : '';

    const dayState = getDayState(dateStr, todayStr);
    const isPast = dayState === 'past';
    const isToday = dayState === 'today';
    const dayTagHtml = isToday
      ? '<span class="dg-cell-tag is-today">TODAY</span>'
      : '';
    const todayGradId = `dg-today-grad-${escapeHtml(dateStr)}`;
    const dashRingHtml = isToday
      ? `<svg class="dg-cell-dash-ring" aria-hidden="true"><defs><linearGradient id="${todayGradId}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" style="stop-color: var(--day-c1)"/><stop offset="100%" style="stop-color: var(--day-c2)"/></linearGradient></defs><rect x="1" y="1" width="calc(100% - 2px)" height="calc(100% - 2px)" rx="15" ry="15" stroke="url(#${todayGradId})"/></svg>`
      : '';
    const quickAddHtml = !isPast
      ? `<span class="dg-cell-quick-add" data-dg-action="open-add-task" data-dg-date="${escapeHtml(dateStr)}" role="button" tabindex="-1" aria-label="Quick add task for ${escapeHtml(dateStr)}" title="Add task">${iconHtml('plus', 12)}</span>`
      : '';

    return `
      ${dashRingHtml}
      <div class="dg-cell-top">
        <div class="dg-cell-date-wrap">
          <span class="dg-cell-day">${dayNum}</span>
          <span class="dg-cell-dow">${WEEKDAY_SHORT[dow]}</span>
          ${dayTagHtml}
        </div>
        <div class="dg-cell-top-right">
          ${quickAddHtml}
          ${statusHtml}
        </div>
      </div>
      ${dotsHtml}
      ${restHtml}
      ${urgentSkipHtml}
      ${itemsHtml}
      ${footHtml}
    `;
  }

  function buildCellClasses(dateStr, dayView, todayStr) {
    const classes = ['dg-cell'];
    const isToday = dateStr === todayStr;
    const isPast = dateStr < todayStr;
    const isComplete = dayView.assigned > 0 && dayView.remaining === 0;
    const isMissed = isPast && dayView.remaining > 0;
    if (isToday) classes.push('is-today');
    else if (isPast) classes.push('is-past');
    else classes.push('is-future');
    if (isComplete) classes.push('is-complete');
    else if (isMissed) classes.push('is-missed');
    if (dayView.assigned === 0) classes.push('is-empty-day');
    return classes.join(' ');
  }

  function formatReadableDate(dateStr) {
    const dt = parseLocalDate(dateStr);
    if (!dt) return dateStr;
    return `${WEEKDAY_FULL[dt.getDay()]}, ${dt.getDate()} ${MONTH_SHORT[dt.getMonth()]} ${dt.getFullYear()}`;
  }

  function formatShortDayMonth(dateStr) {
    const dt = parseLocalDate(dateStr);
    if (!dt) return dateStr;
    return `${dt.getDate()} ${MONTH_SHORT[dt.getMonth()]}`;
  }

  function formatDurationMinutes(totalMins) {
    const m = Math.round(Number(totalMins) || 0);
    if (m <= 0) return '';
    const h = Math.floor(m / 60);
    const rem = m % 60;
    if (h > 0 && rem > 0) return `~${h}h ${rem}m`;
    if (h > 0) return `~${h}h`;
    return `~${rem}m`;
  }

  function computeDayTotalMinutes(dayView) {
    if (!dayView) return 0;
    let total = 0;
    (dayView.lectureItems || []).forEach(it => {
      const mins = Number(it.minutes || 0) || (it.durationSecs ? Math.round(it.durationSecs / 60) : 0);
      if (mins > 0) total += mins;
    });
    (dayView.taskItems || []).forEach(t => {
      const mins = Number(t.minutes || 0);
      if (mins > 0) total += mins;
    });
    return total;
  }

  function getSubjectOptionsList() {
    const list = [];
    const seen = new Set();
    try {
      const courses = (uiState.lastStore && Array.isArray(uiState.lastStore.courses))
        ? uiState.lastStore.courses
        : (root.COURSE_DATA && Array.isArray(root.COURSE_DATA.courses) ? root.COURSE_DATA.courses : []);
      courses.forEach(c => {
        if (!c || !c.id) return;
        const id = String(c.id);
        if (seen.has(id)) return;
        seen.add(id);
        list.push({ id: id, name: resolveSubjectCleanName(c) || c.name || `Subject ${id}`, isCourse: true });
      });
    } catch (_) {
      // Ignore missing course data
    }
    list.push({ id: 'aptitude', name: 'Aptitude', isCourse: false });
    list.push({ id: 'general', name: 'General', isCourse: false });
    return list;
  }

  function renderDialogCritterSvg() {
    return `<svg viewBox="0 0 48 34" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M10 26 L12 10 L20 16 C22.5 15 25.5 15 28 16 L36 10 L38 26 C40 29 39 33 36 33 L12 33 C9 33 8 29 10 26 Z" fill="var(--dg-accent-soft)"/>
      <circle cx="19" cy="23" r="1.4" fill="currentColor" stroke="none"/>
      <circle cx="29" cy="23" r="1.4" fill="currentColor" stroke="none"/>
      <path d="M22 27 Q24 29 26 27" stroke-width="1.5"/>
    </svg>`;
  }

  function renderEmptyDialogCritterSvg() {
    return `<svg width="34" height="30" viewBox="0 0 48 44" fill="none" stroke="var(--dg-accent)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 18 L12 8 L20 14 C22 13 26 13 28 14 L36 8 L36 18 C39 22 39 30 35 35 C31 39 17 39 13 35 C9 30 9 22 12 18 Z" fill="var(--dg-accent-soft)"/>
      <circle cx="20" cy="23" r="1.4" fill="var(--dg-accent)" stroke="none"/>
      <circle cx="28" cy="23" r="1.4" fill="var(--dg-accent)" stroke="none"/>
      <path d="M22 27 Q24 29 26 27" stroke-width="1.5"/>
    </svg>`;
  }

  function buildDialogHeaderHtml(dateStr, dayView) {
    const todayStr = getTodayISO();
    const isToday = dateStr === todayStr;
    const isPast = dateStr < todayStr;
    const pct = dayView.assigned > 0 ? Math.round((dayView.done / dayView.assigned) * 100) : 0;
    const minsStr = formatDurationMinutes(computeDayTotalMinutes(dayView));
    const subParts = [`${dayView.done} of ${dayView.assigned} done`];
    if (minsStr) subParts.push(minsStr);
    const dayTagHtml = isPast
      ? '<span class="dg-dialog-tag is-past">Past</span>'
      : (isToday
        ? '<span class="dg-dialog-tag is-today">Today</span>'
        : '<span class="dg-dialog-tag is-future">Upcoming</span>');

    return `
      <div class="dg-dialog-ring-wrap">
        ${renderProgressRingHtml(dayView.done, dayView.assigned, 44, 4)}
        <span class="dg-dialog-ring-pct">${pct}%</span>
      </div>
      <div class="dg-dialog-title-wrap">
        <div class="dg-dialog-title-row">
          <div class="dg-dialog-title" id="dg-dialog-title">${escapeHtml(formatReadableDate(dateStr))}</div>
          ${dayTagHtml}
        </div>
        <div class="dg-dialog-sub">${escapeHtml(subParts.join(' · '))}</div>
      </div>
      <div class="dg-dialog-nav">
        ${!isToday ? `<button type="button" class="dg-today-link" data-dg-action="dialog-today">Today</button>` : ''}
        <button type="button" class="dg-icon-btn" data-dg-action="dialog-prev-day" aria-label="Previous day" title="Previous day">${iconHtml('chevron-left', 18)}</button>
        <button type="button" class="dg-icon-btn" data-dg-action="dialog-next-day" aria-label="Next day" title="Next day">${iconHtml('chevron-right', 18)}</button>
        <button type="button" class="dg-icon-btn" data-action="close-modal" data-dg-action="close-modal" aria-label="Close dialog" title="Close">${iconHtml('x', 18)}</button>
      </div>
    `;
  }

  function formatHMSClock(secs) {
    const s = Math.max(0, Math.round(Number(secs) || 0));
    const hh = String(Math.floor(s / 3600)).padStart(2, '0');
    const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }

  function formatHumanDur(secs) {
    const mins = Math.max(1, Math.round((Number(secs) || 0) / 60));
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h > 0 && m > 0) return `${h} hr ${m} min`;
    if (h > 0) return `${h} hr`;
    return `${m} min`;
  }

  function resolveSplitMeta(item, state) {
    if (!item) return { splitPart: 0, startSecs: 0, endSecs: 0, durSecs: 0 };
    const durSecs = Number(item.durationSecs || 0) || (Number(item.minutes || 0) * 60);
    if (Number(item.splitPart || 0) > 0) {
      const startSecs = Math.max(0, Number(item.sliceStartSecs || 0));
      const endSecs = Math.max(startSecs, Number(item.sliceEndSecs || (startSecs + durSecs)));
      return { splitPart: Number(item.splitPart), startSecs, endSecs, durSecs };
    }
    try {
      const st = state || (typeof DailyGoals.getAll === 'function' ? DailyGoals.getAll() : null);
      const items = st && Array.isArray(st.items) ? st.items : [];
      if (item.planId && item.lectureId) {
        const siblings = items
          .filter(x => x && x.planId === item.planId && String(x.lectureId) === String(item.lectureId))
          .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')) || String(a.id || '').localeCompare(String(b.id || '')));
        if (siblings.length > 1) {
          const idx = siblings.findIndex(x => x.id === item.id);
          if (idx !== -1) {
            let startSecs = 0;
            for (let i = 0; i < idx; i++) {
              startSecs += Number(siblings[i].durationSecs || 0) || (Number(siblings[i].minutes || 0) * 60);
            }
            return { splitPart: idx + 1, startSecs, endSecs: startSecs + durSecs, durSecs };
          }
        }
      }
    } catch (_) {}
    return { splitPart: 0, startSecs: 0, endSecs: durSecs, durSecs };
  }

  function renderLectureDurationBadge(item, compact, state) {
    if (!item) return { html: '', isSplit: false };
    const meta = resolveSplitMeta(item, state);
    if (meta.splitPart > 0 && meta.durSecs > 0) {
      const durTxt = formatHumanDur(meta.durSecs);
      const dispStart = meta.startSecs > 0 ? meta.startSecs + 1 : 0;
      const dispEnd = Math.max(dispStart, meta.endSecs);
      const rangeTxt = `${formatHMSClock(dispStart)}–${formatHMSClock(dispEnd)}`;
      const cls = meta.splitPart > 1 ? 'is-cont' : 'is-part';
      const prefix = `Part ${meta.splitPart}`;
      const html = `<span class="dg-dur-badge ${cls}"><span class="dg-dur-part">${prefix}</span><span class="dg-dur-sep">·</span><span>${durTxt}</span>${compact ? '' : `<span class="dg-dur-range">${rangeTxt}</span>`}</span>`;
      return { html, isSplit: true };
    }
    return { html: '<span class="dg-dur-badge is-full">Full</span>', isSplit: false };
  }

  function renderSplitTitleHtml(rawTitle) {
    const str = String(rawTitle || '');
    const m = str.match(/^(.*?)\s*—\s*(\d+h?(?:\s*\d+m)?)\s*duration(?:\s*\(cont\.\))?$/i);
    if (!m) return escapeHtml(str);
    return escapeHtml(m[1].trim());
  }

  function buildLectureRowHtml(item, dateStr, subjectNames, isInserting, state) {
    const subjName = subjectNames[String(item.subjectId)] || `Subject ${item.subjectId || ''}`;
    const lecLabel = item.lectureNumber != null ? `Lecture ${item.lectureNumber}` : 'Lecture';
    const lineTitle = `${lecLabel} — ${item.title}`;
    const trackerDone = typeof DailyGoals.isLectureDoneInTracker === 'function'
      && DailyGoals.isLectureDoneInTracker(item.subjectId, item.lectureId);
    const durBadge = renderLectureDurationBadge(item, false, state);

    return `
      <div class="dg-row dg-detail-row${item.done ? ' is-done' : ''}${isInserting ? ' is-inserting' : ''}" data-dg-item-row="${escapeHtml(item.id)}"${item.subjectId ? ` data-subject="${escapeHtml(item.subjectId)}"` : ''}>
        <button
          type="button"
          role="checkbox"
          class="dg-row-check${item.done ? ' is-checked' : ''}"
          data-dg-action="toggle-item"
          data-dg-item-id="${escapeHtml(item.id)}"
          data-dg-date="${escapeHtml(dateStr)}"
          aria-checked="${item.done ? 'true' : 'false'}"
          aria-label="Mark ${escapeHtml(item.title)} as ${item.done ? 'incomplete' : 'done'}"
        >${SVG_CHECK}</button>
        <span class="dg-row-type-icon" aria-hidden="true">${iconHtml('play-circle', 16)}</span>
        <div class="dg-row-content">
          <div class="dg-row-title">${renderSplitTitleHtml(lineTitle)}${!durBadge.isSplit ? ` ${durBadge.html}` : ''}</div>
          ${durBadge.isSplit ? `<div class="dg-dur-row">${durBadge.html}</div>` : ''}
          <div class="dg-row-sub">
            <span class="dg-dot"${item.subjectId ? ` data-subject="${escapeHtml(item.subjectId)}"` : ''}></span>
            <span>${escapeHtml(subjName)}${item.moduleName ? ` · ${escapeHtml(item.moduleName)}` : ''}</span>
            ${item.isShiftCopy ? '<span class="dg-shifted-badge">shifted</span>' : ''}
            ${trackerDone ? '<span class="dg-tracker-badge">done in tracker</span>' : ''}
          </div>
        </div>
        <div class="dg-row-actions">
          <button
            type="button"
            class="dg-row-action-btn"
            data-dg-action="move-to-tomorrow"
            data-dg-kind="lecture"
            data-dg-item-id="${escapeHtml(item.id)}"
            data-dg-date="${escapeHtml(dateStr)}"
            title="Move to tomorrow"
            aria-label="Move ${escapeHtml(item.title)} to tomorrow"
          >${iconHtml('arrow-right', 15)}</button>
          <button
            type="button"
            class="dg-row-action-btn is-danger"
            data-dg-action="remove-item"
            data-dg-item-id="${escapeHtml(item.id)}"
            data-dg-date="${escapeHtml(dateStr)}"
            title="Delete lecture entry"
            aria-label="Delete ${escapeHtml(item.title)}"
          >${iconHtml('trash', 15)}</button>
        </div>
      </div>
    `;
  }

  function buildTaskRowHtml(task, dateStr, isInserting) {
    const hasTarget = task.target !== null && task.target !== undefined;
    const taskIcon = task.icon || 'check-circle';
    const minsTxt = task.minutes ? formatDurationMinutes(task.minutes) : '';
    const subParts = [];
    if (hasTarget) {
      subParts.push(`${task.target} per day · ${task.progress}/${task.target}`);
    } else {
      subParts.push(task.repeat === 'weekdays' ? 'Weekdays' : (task.repeat === 'daily' ? 'Every day' : 'Once'));
    }
    if (minsTxt) subParts.push(minsTxt);

    const leftControl = hasTarget
      ? `
        <div class="dg-stepper">
          <button type="button" class="dg-step-btn" data-dg-action="step-task" data-dg-task-id="${escapeHtml(task.id)}" data-dg-date="${escapeHtml(dateStr)}" data-dg-delta="-1" aria-label="Decrease progress">${iconHtml('minus', 12)}</button>
          <span class="dg-step-val">${task.progress}/${task.target}</span>
          <button type="button" class="dg-step-btn" data-dg-action="step-task" data-dg-task-id="${escapeHtml(task.id)}" data-dg-date="${escapeHtml(dateStr)}" data-dg-delta="1" aria-label="Increase progress">${iconHtml('plus', 12)}</button>
        </div>
      `
      : `
        <button
          type="button"
          role="checkbox"
          class="dg-row-check${task.done ? ' is-checked' : ''}"
          data-dg-action="toggle-task"
          data-dg-task-id="${escapeHtml(task.id)}"
          data-dg-date="${escapeHtml(dateStr)}"
          aria-checked="${task.done ? 'true' : 'false'}"
          aria-label="Mark ${escapeHtml(task.title)} as ${task.done ? 'incomplete' : 'done'}"
        >${SVG_CHECK}</button>
      `;

    return `
      <div class="dg-row dg-detail-row${task.done ? ' is-done' : ''}${isInserting ? ' is-inserting' : ''}" data-dg-task-row="${escapeHtml(task.id)}">
        ${!hasTarget ? leftControl : ''}
        <span class="dg-row-type-icon" aria-hidden="true">${iconHtml(taskIcon, 16)}</span>
        <div class="dg-row-content">
          <div class="dg-row-title">${escapeHtml(task.title)}</div>
          <div class="dg-row-sub">${escapeHtml(subParts.join(' · '))}</div>
        </div>
        ${hasTarget ? leftControl : ''}
        <div class="dg-row-actions">
          <button
            type="button"
            class="dg-row-action-btn"
            data-dg-action="move-to-tomorrow"
            data-dg-kind="task"
            data-dg-task-id="${escapeHtml(task.id)}"
            data-dg-date="${escapeHtml(dateStr)}"
            title="Move to tomorrow"
            aria-label="Move ${escapeHtml(task.title)} to tomorrow"
          >${iconHtml('arrow-right', 15)}</button>
          <button
            type="button"
            class="dg-row-action-btn"
            data-dg-action="edit-task-inline"
            data-dg-task-id="${escapeHtml(task.id)}"
            data-dg-date="${escapeHtml(dateStr)}"
            title="Edit task"
            aria-label="Edit ${escapeHtml(task.title)}"
          >${iconHtml('pencil', 15)}</button>
          <button
            type="button"
            class="dg-row-action-btn is-danger"
            data-dg-action="remove-task"
            data-dg-task-id="${escapeHtml(task.id)}"
            data-dg-date="${escapeHtml(dateStr)}"
            title="Delete task"
            aria-label="Delete ${escapeHtml(task.title)}"
          >${iconHtml('trash', 15)}</button>
        </div>
      </div>
    `;
  }

  function buildDialogBodyHtml(dateStr, dayView, state, insertingId) {
    const subjectNames = buildSubjectNameLookup(state);
    const todayStr = getTodayISO();
    const lectures = dayView.lectureItems || [];
    const tasks = dayView.taskItems || [];

    const note = typeof DailyGoals.getNote === 'function' ? DailyGoals.getNote(dateStr) : { text: '', mood: null };
    const moodLabels = { 1: 'Drained', 2: 'Low', 3: 'Steady', 4: 'Good', 5: 'Energized' };
    const noteSectionHtml = `
      <div class="dg-note-wrap">
        <div class="dg-note-bar">
          <button type="button" class="dg-note-toggle" data-dg-action="toggle-note-box" aria-expanded="${uiState.notesExpanded || note.text ? 'true' : 'false'}">
            ${iconHtml('sticky-note', 14)}<span>${note.text ? 'Day note' : 'Add note'}</span>
          </button>
          <div class="dg-mood-row" role="group" aria-label="Day mood">
            ${[1, 2, 3, 4, 5].map(m => `
              <button
                type="button"
                class="dg-mood-btn${note.mood === m ? ' is-selected' : ''}"
                data-dg-action="set-day-mood"
                data-dg-date="${escapeHtml(dateStr)}"
                data-dg-mood="${m}"
                title="${moodLabels[m]}"
                aria-label="Mood: ${moodLabels[m]}"
                aria-pressed="${note.mood === m ? 'true' : 'false'}"
              >${iconHtml(`mood-${m}`, 16)}</button>
            `).join('')}
          </div>
        </div>
        <div class="dg-note-editor"${uiState.notesExpanded || note.text ? '' : ' hidden'}>
          <textarea
            id="dg-day-note-input"
            class="dg-note-textarea"
            maxlength="280"
            rows="2"
            data-dg-date="${escapeHtml(dateStr)}"
            placeholder="Quick reflection or study note (280 chars)..."
            aria-label="Day note"
          >${escapeHtml(note.text)}</textarea>
        </div>
      </div>
    `;

    const hasAnyPlanData = (state && ((state.items && state.items.length > 0) || (state.tasks && state.tasks.length > 0)));
    const shiftLocks = typeof DailyGoals.getShiftLocks === 'function' ? DailyGoals.getShiftLocks() : {};
    const isBackLocked = shiftLocks[dateStr] === 'back';
    const isAheadLocked = shiftLocks[dateStr] === 'ahead';
    const prevPreview = typeof DailyGoals.getShiftPreview === 'function' ? DailyGoals.getShiftPreview(dateStr, -1) : null;
    const nextPreview = typeof DailyGoals.getShiftPreview === 'function' ? DailyGoals.getShiftPreview(dateStr, 1) : null;
    const backHint = isBackLocked
      ? 'Already shifted 1 day back from this day'
      : `Shift 1 study day back → ${prevPreview ? formatShortDayMonth(prevPreview.targetDate) : 'previous day'}${prevPreview && prevPreview.skipped.length ? ` (skips ${prevPreview.skipped.map(formatShortDayMonth).join(', ')})` : ''}`;
    const aheadHint = isAheadLocked
      ? 'Already shifted 1 day ahead from this day'
      : `Keep this day & shift future → ${nextPreview ? formatShortDayMonth(nextPreview.targetDate) : 'next day'}${nextPreview && nextPreview.skipped.length ? ` (skips ${nextPreview.skipped.map(formatShortDayMonth).join(', ')})` : ''}`;
    const shiftBarHtml = hasAnyPlanData ? `
      <div class="dg-shift-bar" role="group" aria-label="Shift entire plan from this day">
        <span class="dg-shift-lbl">${iconHtml('calendar', 14)}<span>Shift plan from ${escapeHtml(formatShortDayMonth(dateStr))}</span></span>
        <div class="dg-shift-btns">
          <button type="button" class="dg-shift-btn${isBackLocked ? ' is-locked' : ''}" data-dg-action="shift-plan-day" data-dg-dir="-1" data-dg-date="${escapeHtml(dateStr)}" ${isBackLocked ? 'disabled aria-disabled="true"' : ''} title="${escapeHtml(backHint)}">
            ${iconHtml('chevron-left', 14)}<span>1 day back</span>
          </button>
          <button type="button" class="dg-shift-btn${isAheadLocked ? ' is-locked' : ''}" data-dg-action="shift-plan-day" data-dg-dir="1" data-dg-date="${escapeHtml(dateStr)}" ${isAheadLocked ? 'disabled aria-disabled="true"' : ''} title="${escapeHtml(aheadHint)}">
            <span>1 day ahead</span>${iconHtml('chevron-right', 14)}
          </button>
          ${(isBackLocked || isAheadLocked) ? `<button type="button" class="dg-shift-reset-btn" data-dg-action="clear-shift-locks" title="Clear all shift locks so dates can be shifted again">Reset locks</button>` : ''}
        </div>
      </div>
    ` : '';

    if (dayView.assigned === 0) {
      return `
        ${shiftBarHtml}
        <div class="dg-row-empty">
          ${renderEmptyDialogCritterSvg()}
          <span>Nothing planned. Add a task below.</span>
        </div>
        ${noteSectionHtml}
      `;
    }

    const parts = [];
    if (shiftBarHtml) parts.push(shiftBarHtml);
    if (lectures.length > 0) {
      parts.push('<div class="dg-caption">Lectures</div>');
      lectures.forEach(it => {
        parts.push(buildLectureRowHtml(it, dateStr, subjectNames, insertingId && insertingId === it.id, state));
      });
    }
    if (tasks.length > 0) {
      parts.push('<div class="dg-caption">Tasks</div>');
      tasks.forEach(t => {
        parts.push(buildTaskRowHtml(t, dateStr, insertingId && insertingId === t.id));
      });
    }

    if (dayView.assigned > 0 && dayView.remaining === 0) {
      const doneText = dateStr === todayStr
        ? 'All done for today'
        : `All done for ${formatShortDayMonth(dateStr)}`;
      parts.push(`<div class="dg-all-done-line">${iconHtml('sparkles', 15)}<span>${escapeHtml(doneText)}</span></div>`);
    }

    parts.push(noteSectionHtml);
    return parts.join('');
  }

  function addLocalDaysISO(dateStr, days) {
    const dt = parseLocalDate(dateStr) || new Date();
    const copy = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + Number(days || 0));
    return formatLocalDate(copy);
  }

  function getRecentTitles() {
    try {
      if (!root.localStorage) return [];
      const raw = root.localStorage.getItem(RECENT_TITLES_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr.filter(x => typeof x === 'string' && x.trim()).slice(0, 5) : [];
    } catch (_) {
      return [];
    }
  }

  function saveRecentTitle(title) {
    const clean = String(title || '').trim();
    if (!clean) return;
    try {
      if (!root.localStorage) return;
      const existing = getRecentTitles().filter(t => t.toLowerCase() !== clean.toLowerCase());
      existing.unshift(clean);
      root.localStorage.setItem(RECENT_TITLES_KEY, JSON.stringify(existing.slice(0, 5)));
    } catch (_) {
      // Ignore storage failures
    }
  }

  function computeSmartParse(text, baseDate) {
    const raw = String(text || '').trim();
    if (!raw || raw === uiState.smartParseDismissedText) return null;

    const patch = {};
    const hints = [];

    const countMatch = raw.match(/\b(\d+)\s*(?:questions?|problems?|pyqs?|pages?|lectures?)\b/i);
    if (countMatch) {
      const n = Math.max(1, parseInt(countMatch[1], 10));
      patch.goalMode = 'count';
      patch.targetCount = n;
      hints.push(`count of ${n}`);
    }

    if (/\bweekdays\b/i.test(raw)) {
      patch.range = uiState.composerRange === 'custom' ? 'custom' : 'week';
      patch.repeatMode = 'weekdays';
      hints.push('weekdays');
    } else if (/\b(?:daily|every\s*day)\b/i.test(raw)) {
      patch.range = uiState.composerRange === 'custom' ? 'custom' : 'week';
      patch.repeatMode = 'daily';
      hints.push('every day');
    }

    const daysMatch = raw.match(/\bfor\s+(\d+)\s+days?\b/i);
    const weeksMatch = raw.match(/\bfor\s+(\d+)\s+weeks?\b/i);
    if (daysMatch) {
      const d = Math.max(1, parseInt(daysMatch[1], 10));
      patch.range = 'custom';
      patch.customStart = baseDate;
      patch.customEnd = addLocalDaysISO(baseDate, d - 1);
      hints.push(`${d} days`);
    } else if (weeksMatch) {
      const w = Math.max(1, parseInt(weeksMatch[1], 10));
      patch.range = 'custom';
      patch.customStart = baseDate;
      patch.customEnd = addLocalDaysISO(baseDate, w * 7 - 1);
      hints.push(`${w} week${w > 1 ? 's' : ''}`);
    } else if (/\btomorrow\b/i.test(raw)) {
      const tmr = addLocalDaysISO(baseDate, 1);
      patch.range = 'custom';
      patch.customStart = tmr;
      patch.customEnd = tmr;
      hints.push('tomorrow');
    }

    if (hints.length === 0) return null;
    return {
      label: `Looks like ${hints.join(', ')} — apply?`,
      patch: patch
    };
  }

  function getComposerDatesAndRepeat(baseDate) {
    const startDate = uiState.composerRange === 'custom'
      ? (uiState.composerCustomStart || baseDate)
      : baseDate;
    let endDate = startDate;
    if (uiState.composerRange === 'week') {
      endDate = addLocalDaysISO(startDate, 6);
    } else if (uiState.composerRange === 'custom') {
      endDate = uiState.composerCustomEnd || startDate;
    }

    const isMultiDay = endDate > startDate;
    const repeat = isMultiDay
      ? (uiState.composerRepeatMode === 'weekdays' ? 'weekdays' : 'daily')
      : 'once';

    let dayCount = 1;
    if (parseLocalDate(startDate) && parseLocalDate(endDate) && endDate >= startDate) {
      const skip = repeat === 'weekdays' ? [0, 6] : [];
      dayCount = typeof DailyGoals.listStudyDays === 'function'
        ? DailyGoals.listStudyDays(startDate, endDate, skip).length
        : Math.round((parseLocalDate(endDate) - parseLocalDate(startDate)) / 86400000) + 1;
    }

    return { startDate, endDate, isMultiDay, repeat, dayCount };
  }

  function buildComposerSummaryText(baseDate) {
    const title = (uiState.composerInputText || '').trim() || 'New task';
    const { startDate, endDate, isMultiDay, repeat, dayCount } = getComposerDatesAndRepeat(baseDate);
    const parts = [title];
    if (isMultiDay) {
      const repLbl = repeat === 'weekdays' ? 'weekdays' : 'every day';
      parts.push(`${repLbl} for ${dayCount} day${dayCount === 1 ? '' : 's'}`);
    } else {
      parts.push(formatShortDayMonth(startDate));
    }
    if (uiState.composerGoalMode === 'count') {
      const c = Math.max(1, Number(uiState.composerTargetCount) || 1);
      parts.push(`${c * dayCount} total`);
    }
    if (uiState.composerMinutes) {
      parts.push(`${formatDurationMinutes(uiState.composerMinutes)}/day`);
    }
    return parts.join(' · ');
  }

  function buildLecturePickerHtml(dateStr) {
    const order = ['5', '35', '36', '37', '38', '45', '67', '74', '86', '118', '141'];
    const rawCourses = (uiState.lastStore && Array.isArray(uiState.lastStore.courses) && uiState.lastStore.courses.length > 0)
      ? uiState.lastStore.courses
      : ((typeof window !== 'undefined' && window.COURSE_DATA && Array.isArray(window.COURSE_DATA.courses)) ? window.COURSE_DATA.courses : []);
    const courses = [...rawCourses].sort((a, b) => {
      const ia = order.indexOf(String(a.id));
      const ib = order.indexOf(String(b.id));
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    });
    if (courses.length === 0) return '<div class="dg-lecture-picker-tray"><span class="dg-dialog-sub">No courses loaded.</span></div>';
    const selCourse = courses.find(c => String(c.id) === String(uiState.lecPickSubjectId)) || courses[0];
    const chapters = selCourse.chapters || [];
    const chIdx = Math.min(Math.max(0, Number(uiState.lecPickChapterIdx) || 0), Math.max(0, chapters.length - 1));
    const selChap = chapters[chIdx] || null;
    const vidMap = new Map((selCourse.videos || []).map(v => [v.id, v]));
    const lectures = selChap
      ? (selChap.videos || selChap.lectures || (Array.isArray(selChap.video_ids) ? selChap.video_ids.map(id => vidMap.get(id)).filter(Boolean) : []))
      : [];
    const selLec = lectures.find(v => String(v.id) === String(uiState.lecPickVideoId)) || lectures[0] || null;
    const isPast = Boolean(dateStr && dateStr < getTodayISO());
    return `
      <div class="dg-lecture-picker-tray" role="region" aria-label="Add a lecture">
        <div class="dg-lec-pick-grid">
          <label class="dg-lec-field">
            <span class="dg-tray-lbl">Subject</span>
            <select id="dg-lec-subject" class="dg-lec-select">
              ${courses.map(c => `<option value="${escapeHtml(String(c.id))}" ${String(c.id) === String(selCourse.id) ? 'selected' : ''}>${escapeHtml(c.cleanName || c.displayName || c.name)}</option>`).join('')}
            </select>
          </label>
          <label class="dg-lec-field">
            <span class="dg-tray-lbl">Chapter</span>
            <select id="dg-lec-chapter" class="dg-lec-select">
              ${chapters.map((ch, idx) => `<option value="${idx}" ${idx === chIdx ? 'selected' : ''}>${escapeHtml(ch.name)}</option>`).join('')}
            </select>
          </label>
          <label class="dg-lec-field">
            <span class="dg-tray-lbl">Lecture</span>
            <select id="dg-lec-item" class="dg-lec-select">
              ${lectures.length > 0 ? lectures.map(v => {
                const mins = v.duration_in_secs ? Math.round(v.duration_in_secs / 60) : 0;
                const doneMark = (uiState.lastStore && uiState.lastStore.isLectureCompleted && uiState.lastStore.isLectureCompleted(v.id)) ? ' ✓' : '';
                return `<option value="${escapeHtml(String(v.id))}" ${selLec && String(v.id) === String(selLec.id) ? 'selected' : ''}>${escapeHtml(v.title)}${mins ? ` (${mins}m)` : ''}${doneMark}</option>`;
              }).join('') : '<option value="">No lectures in chapter</option>'}
            </select>
          </label>
        </div>
        <div class="dg-lec-pick-actions" style="justify-content:space-between;align-items:center;gap:8px;">
          ${isPast ? `<label style="display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--text-muted);cursor:pointer;"><input type="checkbox" id="dg-lec-mark-done" checked><span>Mark as completed</span></label>` : '<span></span>'}
          <button type="button" class="dg-compose-save-btn dg-lec-add-btn" data-dg-action="add-picked-lecture" data-dg-date="${escapeHtml(dateStr)}" ${selLec ? '' : 'disabled'}>Add lecture to ${escapeHtml(formatShortDayMonth(dateStr))}</button>
        </div>
      </div>
    `;
  }

  function buildComposerHtml(dateStr, state) {
    if (dateStr && dateStr < getTodayISO()) {
      return `
        <div class="dg-past-frozen-bar" style="justify-content:space-between;flex-wrap:wrap;gap:8px;">
          <span style="display:inline-flex;align-items:center;gap:6px;">
            ${iconHtml('lock', 14)}
            <span>Past day logs are frozen for edits.</span>
          </span>
          <button
            type="button"
            class="dg-pill-btn dg-compose-lec-btn${uiState.lecturePickerOpen ? ' is-active' : ''}"
            data-dg-action="toggle-lecture-picker"
            aria-expanded="${uiState.lecturePickerOpen ? 'true' : 'false'}"
            title="Add a syllabus lecture to this past day"
          >${iconHtml('play-circle', 14)}<span>+ Lecture</span></button>
        </div>
        ${uiState.lecturePickerOpen ? buildLecturePickerHtml(dateStr) : ''}
      `;
    }
    const showSuggestions = !uiState.editingTaskId && !(uiState.composerInputText || '').trim();
    const presetTitlesLower = new Set(QUICK_TASK_PRESETS.map(p => p.title.toLowerCase()));
    const recentTitles = getRecentTitles().filter(t => !presetTitlesLower.has(t.toLowerCase()));
    const smart = !uiState.editingTaskId ? computeSmartParse(uiState.composerInputText, dateStr) : null;

    const { startDate, endDate, isMultiDay, dayCount } = getComposerDatesAndRepeat(dateStr);
    const customInvalid = uiState.composerRange === 'custom' && endDate < startDate;
    const targetDayView = DailyGoals.getDayView(startDate, state);
    const targetDayMins = computeDayTotalMinutes(targetDayView);
    const showLoadHint = !uiState.editingTaskId && (targetDayView.assigned >= 5 || targetDayMins >= 240);

    const iconKeys = Array.isArray(DailyGoals.ICON_PICKER_KEYS) ? DailyGoals.ICON_PICKER_KEYS : ['check-circle'];
    const subjects = getSubjectOptionsList();
    const chosenSubject = subjects.find(s => s.id === uiState.composerSubjectId);
    const timeOptions = [15, 30, 60, 120];
    const timeLabels = { 15: '15m', 30: '30m', 60: '1h', 120: '2h' };

    return `
      ${showSuggestions ? `
        <div class="dg-suggestion-pills" role="list" aria-label="Task suggestions">
          ${QUICK_TASK_PRESETS.map(p => `
            <button
              type="button"
              class="dg-pill-btn"
              data-dg-action="apply-suggestion"
              data-dg-title="${escapeHtml(p.title)}"
              data-dg-icon="${escapeHtml(p.icon)}"
              data-dg-target="${p.target != null ? p.target : ''}"
              data-dg-minutes="${p.minutes != null ? p.minutes : ''}"
            >${iconHtml(p.icon, 13)}<span>${escapeHtml(p.label)}</span></button>
          `).join('')}
          ${recentTitles.map(rt => `
            <button
              type="button"
              class="dg-pill-btn"
              data-dg-action="apply-suggestion"
              data-dg-title="${escapeHtml(rt)}"
              data-dg-icon="repeat"
              data-dg-target=""
              data-dg-minutes=""
            >${iconHtml('repeat', 13)}<span>${escapeHtml(rt)}</span></button>
          `).join('')}
        </div>
      ` : ''}

      ${smart ? `
        <div class="dg-smart-chip">
          <button type="button" class="dg-smart-apply" data-dg-action="apply-smart-chip">${escapeHtml(smart.label)}</button>
          <button type="button" class="dg-smart-dismiss" data-dg-action="dismiss-smart-chip" aria-label="Dismiss suggestion">${iconHtml('x', 14)}</button>
        </div>
      ` : ''}

      <div class="dg-tray" id="dg-composer-tray"${uiState.composerExpanded ? '' : ' hidden'}>
        <div class="dg-tray-row">
          <span class="dg-tray-lbl">Icon</span>
          <div class="dg-icon-picker-wrap">
            <button type="button" class="dg-icon-trigger" data-dg-action="toggle-icon-picker" aria-label="Choose task icon" aria-expanded="${uiState.iconPickerOpen ? 'true' : 'false'}">
              ${iconHtml(uiState.composerIcon || 'check-circle', 18)}
            </button>
            ${uiState.iconPickerOpen ? `
              <div class="dg-icon-picker-popover" role="grid" aria-label="Icon picker">
                ${iconKeys.map(k => `
                  <button type="button" class="dg-icon-pick-cell${k === uiState.composerIcon ? ' is-selected' : ''}" data-dg-action="pick-icon" data-dg-icon="${escapeHtml(k)}" aria-label="${escapeHtml(k)}">
                    ${iconHtml(k, 17)}
                  </button>
                `).join('')}
              </div>
            ` : ''}
          </div>
        </div>

        <div class="dg-tray-row">
          <span class="dg-tray-lbl">Range</span>
          <div class="dg-seg" role="group" aria-label="Repeat range">
            <button type="button" class="dg-seg-btn${uiState.composerRange === 'day' ? ' is-active' : ''}" data-dg-action="compose-range" data-dg-val="day">This day</button>
            <button type="button" class="dg-seg-btn${uiState.composerRange === 'week' ? ' is-active' : ''}" data-dg-action="compose-range" data-dg-val="week">Next 7 days</button>
            <button type="button" class="dg-seg-btn${uiState.composerRange === 'custom' ? ' is-active' : ''}" data-dg-action="compose-range" data-dg-val="custom">Custom</button>
          </div>
          ${uiState.composerRange === 'custom' ? `
            <div class="dg-custom-dates">
              <input type="date" id="dg-compose-start" class="dg-date-mini" value="${escapeHtml(startDate)}" aria-label="Start date">
              <span>to</span>
              <input type="date" id="dg-compose-end" class="dg-date-mini" value="${escapeHtml(endDate)}" aria-label="End date">
              ${!customInvalid ? `<span class="dg-dialog-sub">${escapeHtml(formatShortDayMonth(startDate))} to ${escapeHtml(formatShortDayMonth(endDate))} · ${dayCount} day${dayCount === 1 ? '' : 's'}</span>` : ''}
            </div>
          ` : ''}
        </div>

        ${isMultiDay && !customInvalid ? `
          <div class="dg-tray-row">
            <span class="dg-tray-lbl">Repeat</span>
            <div class="dg-seg" role="group" aria-label="Repeat days">
              <button type="button" class="dg-seg-btn${uiState.composerRepeatMode === 'daily' ? ' is-active' : ''}" data-dg-action="compose-repeat" data-dg-val="daily">Every day</button>
              <button type="button" class="dg-seg-btn${uiState.composerRepeatMode === 'weekdays' ? ' is-active' : ''}" data-dg-action="compose-repeat" data-dg-val="weekdays">Weekdays</button>
            </div>
            <button
              type="button"
              class="dg-pill-btn${uiState.composerIncludeSundays ? ' is-active' : ''}"
              data-dg-action="compose-toggle-sundays"
              aria-pressed="${uiState.composerIncludeSundays ? 'true' : 'false'}"
              title="Include or skip Sundays"
            >${iconHtml(uiState.composerIncludeSundays ? 'check' : 'moon', 12)}<span>Add for Sundays</span></button>
          </div>
        ` : ''}

        <div class="dg-tray-row">
          <span class="dg-tray-lbl">Goal</span>
          <div class="dg-seg" role="group" aria-label="Goal type">
            <button type="button" class="dg-seg-btn${uiState.composerGoalMode === 'tick' ? ' is-active' : ''}" data-dg-action="compose-goal" data-dg-val="tick">Just tick</button>
            <button type="button" class="dg-seg-btn${uiState.composerGoalMode === 'count' ? ' is-active' : ''}" data-dg-action="compose-goal" data-dg-val="count">Count</button>
          </div>
          ${uiState.composerGoalMode === 'count' ? `
            <div class="dg-stepper">
              <button type="button" class="dg-step-btn" data-dg-action="compose-target-step" data-dg-delta="-1" aria-label="Decrease daily target">${iconHtml('minus', 12)}</button>
              <span class="dg-step-val">${Math.max(1, uiState.composerTargetCount)}</span>
              <button type="button" class="dg-step-btn" data-dg-action="compose-target-step" data-dg-delta="1" aria-label="Increase daily target">${iconHtml('plus', 12)}</button>
            </div>
            <span class="dg-dialog-sub">per day</span>
          ` : ''}
        </div>

        <div class="dg-tray-row">
          <span class="dg-tray-lbl">Time</span>
          ${timeOptions.map(m => `
            <button type="button" class="dg-time-chip${uiState.composerMinutes === m ? ' is-active' : ''}" data-dg-action="compose-time-chip" data-dg-minutes="${m}">${timeLabels[m]}</button>
          `).join('')}
        </div>

        <div class="dg-tray-row">
          <span class="dg-tray-lbl">Subject</span>
          <div class="dg-subject-menu-wrap">
            <button type="button" class="dg-pill-btn" data-dg-action="toggle-subject-menu" aria-expanded="${uiState.subjectMenuOpen ? 'true' : 'false'}">
              ${chosenSubject ? `<span class="dg-dot"${chosenSubject.isCourse ? ` data-subject="${escapeHtml(chosenSubject.id)}"` : ''}></span>` : iconHtml('book-open', 12)}
              <span>${escapeHtml(chosenSubject ? chosenSubject.name : 'Choose subject')}</span>
            </button>
            ${uiState.subjectMenuOpen ? `
              <div class="dg-subject-menu" role="listbox" aria-label="Subject picker">
                <button type="button" class="dg-subject-opt${!uiState.composerSubjectId ? ' is-selected' : ''}" data-dg-action="compose-subject-pick" data-dg-subject-id="">
                  <span>None</span>
                </button>
                ${subjects.map(s => `
                  <button type="button" class="dg-subject-opt${uiState.composerSubjectId === s.id ? ' is-selected' : ''}" data-dg-action="compose-subject-pick" data-dg-subject-id="${escapeHtml(s.id)}">
                    <span class="dg-dot"${s.isCourse ? ` data-subject="${escapeHtml(s.id)}"` : ''}></span>
                    <span>${escapeHtml(s.name)}</span>
                  </button>
                `).join('')}
              </div>
            ` : ''}
          </div>
        </div>

        ${showLoadHint ? `<div class="dg-load-hint">Pretty full day, maybe move it?</div>` : ''}
        ${uiState.composeError ? `<div class="dg-inline-err" role="alert">${escapeHtml(uiState.composeError)}</div>` : ''}

        ${uiState.editingTaskId ? (() => {
          const edTask = (state.tasks || []).find(t => t && t.id === uiState.editingTaskId);
          if (!edTask) return '';
          const multi = (edTask.repeat && edTask.repeat !== 'once') || (edTask.startDate && edTask.endDate && edTask.startDate !== edTask.endDate);
          return `
            <div class="dg-edit-extra-actions">
              ${multi ? `<button type="button" class="dg-pill-btn" data-dg-action="skip-task-day" data-dg-task-id="${escapeHtml(edTask.id)}" data-dg-date="${escapeHtml(dateStr)}">Skip this day</button>` : ''}
              <button type="button" class="dg-pill-btn is-danger" data-dg-action="remove-task-all" data-dg-task-id="${escapeHtml(edTask.id)}" data-dg-date="${escapeHtml(dateStr)}">${multi ? 'Remove from all days' : 'Delete task'}</button>
            </div>
          `;
        })() : ''}

        <div class="dg-compose-summary-row">
          <span class="dg-compose-summary-text">${escapeHtml(buildComposerSummaryText(dateStr))}</span>
          ${uiState.editingTaskId ? `<button type="button" class="dg-compose-cancel-link" data-dg-action="cancel-edit-inline">Cancel</button>` : ''}
          <button type="button" class="dg-compose-save-btn" data-dg-action="save-compose">${uiState.editingTaskId ? 'Save changes' : 'Add task'}</button>
        </div>
      </div>

      ${!uiState.composerExpanded && uiState.composeError ? `<div class="dg-inline-err" role="alert">${escapeHtml(uiState.composeError)}</div>` : ''}

      <div class="dg-composer-row">
        <span class="dg-composer-plus" aria-hidden="true">${iconHtml('plus', 17)}</span>
        <input
          id="dg-compose-input"
          class="dg-compose-input"
          type="text"
          value="${escapeHtml(uiState.composerInputText || '')}"
          placeholder="Add a task for this day"
          aria-label="Add a task for this day"
          autocomplete="off"
        >
        <button
          type="button"
          class="dg-pill-btn dg-compose-lec-btn${uiState.lecturePickerOpen ? ' is-active' : ''}"
          data-dg-action="toggle-lecture-picker"
          aria-expanded="${uiState.lecturePickerOpen ? 'true' : 'false'}"
          title="Add a syllabus lecture for this day"
        >${iconHtml('play-circle', 14)}<span>+ Lecture</span></button>
        <button
          type="button"
          class="dg-icon-btn dg-compose-options-btn${uiState.composerExpanded ? ' is-active' : ''}"
          data-dg-action="toggle-tray"
          aria-label="Task options"
          aria-expanded="${uiState.composerExpanded ? 'true' : 'false'}"
          title="Task options"
        >${iconHtml('sliders', 17)}</button>
      </div>

      ${uiState.lecturePickerOpen ? buildLecturePickerHtml(dateStr) : ''}
    `;
  }

  function buildUnifiedDayDialogHtml(dateStr) {
    const dt = parseLocalDate(dateStr) || new Date();
    const dark = isDarkTheme(uiState.lastStore);
    const themeA = getTodayAppTheme(uiState.lastStore, dark);
    const themeVars = dt.getDate() % 2 === 0 ? themeA : getContrastingDailyTheme(themeA, dark);
    const state = DailyGoals.getAll();
    const dayView = DailyGoals.getDayView(dateStr, state);
    const styleAttr = `--dg-accent:${themeVars.accent};--dg-accent-soft:${themeVars.soft};--dg-accent-line:${themeVars.line};--dg-accent-ink:${themeVars.ink};--dg-accent-on:${themeVars.on};`;

    const isPastDialog = dateStr < getTodayISO();
    return `
      <div class="modal-backdrop dg-modal-backdrop" style="${styleAttr}">
        <div class="dg-modal-card dg-unified-dialog${isPastDialog ? ' is-past-dialog' : ''}" role="dialog" aria-modal="true" aria-labelledby="dg-dialog-title">
          <div class="dg-dialog-header" id="dg-dialog-header">
            ${buildDialogHeaderHtml(dateStr, dayView)}
          </div>
          <div class="dg-dialog-body" id="dg-dialog-body">
            ${buildDialogBodyHtml(dateStr, dayView, state, null)}
          </div>
          <div class="dg-dialog-footer" id="dg-dialog-footer">
            ${buildComposerHtml(dateStr, state)}
          </div>
        </div>
      </div>
    `;
  }

  function resolveSubjectCleanName(subject) {
    if (!subject) return '';
    if (typeof subject.cleanName === 'string' && subject.cleanName.trim()) return subject.cleanName.trim();
    if (root.AppState && typeof root.AppState.getCleanSubjectName === 'function' && subject.name) {
      return root.AppState.getCleanSubjectName(subject.name);
    }
    return String(subject.displayName || subject.name || '');
  }

  function resolveSubjectObj(subjectOrId) {
    if (subjectOrId && typeof subjectOrId === 'object') return subjectOrId;
    const idStr = String(subjectOrId != null ? subjectOrId : '');
    if (!idStr) return null;
    if (uiState.lastStore && Array.isArray(uiState.lastStore.courses)) {
      const found = uiState.lastStore.courses.find(c => String(c.id) === idStr);
      if (found) return found;
    }
    try {
      const courses = root.COURSE_DATA && Array.isArray(root.COURSE_DATA.courses)
        ? root.COURSE_DATA.courses
        : [];
      return courses.find(c => String(c.id) === idStr) || null;
    } catch (_) {
      return null;
    }
  }

  function getPlanForSubject(subjectId) {
    const idStr = String(subjectId != null ? subjectId : '');
    if (!idStr) return null;
    const state = DailyGoals.getAll();
    return (state.plans || []).find(p => p && String(p.subjectId) === idStr) || null;
  }

  function formatHumanShortDate(dateStr, includeYear) {
    const dt = parseLocalDate(dateStr);
    if (!dt) return String(dateStr || '');
    const base = `${dt.getDate()} ${MONTH_SHORT[dt.getMonth()]}`;
    return includeYear ? `${base} ${dt.getFullYear()}` : base;
  }

  function formatWeekdayShortDate(dateStr) {
    const dt = parseLocalDate(dateStr);
    if (!dt) return String(dateStr || '');
    return `${WEEKDAY_SHORT[dt.getDay()]} ${dt.getDate()} ${MONTH_SHORT[dt.getMonth()]}`;
  }

  function diffCalendarDaysInclusive(startStr, endStr) {
    const s = parseLocalDate(startStr);
    const e = parseLocalDate(endStr);
    if (!s || !e || e.getTime() < s.getTime()) return 0;
    return Math.round((e.getTime() - s.getTime()) / 86400000) + 1;
  }

  function diffCalendarDays(fromStr, toStr) {
    const a = parseLocalDate(fromStr);
    const b = parseLocalDate(toStr);
    if (!a || !b) return 0;
    return Math.round((b.getTime() - a.getTime()) / 86400000);
  }

  function getNextMondayISO(fromStr) {
    const dt = parseLocalDate(fromStr) || new Date();
    const dow = dt.getDay();
    const delta = dow === 1 ? 7 : ((8 - dow) % 7 || 7);
    return addLocalDaysISO(formatLocalDate(dt), delta);
  }

  function collapseLectureRanges(items) {
    if (!Array.isArray(items) || items.length === 0) return '';
    const nums = [];
    for (let i = 0; i < items.length; i++) {
      const n = items[i] && items[i].lectureNumber;
      if (Number.isFinite(Number(n)) && Number(n) > 0) {
        nums.push(Number(n));
      } else {
        return items.map(it => (it.lectureNumber != null ? `L${it.lectureNumber}` : it.title)).join(', ');
      }
    }
    const ranges = [];
    let runStart = nums[0];
    let runPrev = nums[0];
    for (let i = 1; i < nums.length; i++) {
      if (nums[i] === runPrev + 1) {
        runPrev = nums[i];
      } else {
        ranges.push(runStart === runPrev ? `L${runStart}` : `L${runStart} to L${runPrev}`);
        runStart = nums[i];
        runPrev = nums[i];
      }
    }
    ranges.push(runStart === runPrev ? `L${runStart}` : `L${runStart} to L${runPrev}`);
    return ranges.join(', ');
  }

  function computePaceEndDateByHours(startDate, lectures, hoursPerDay, skipWeekdays, skipDates) {
    const startDt = parseLocalDate(startDate);
    if (!startDt || !Array.isArray(lectures) || lectures.length === 0) return startDate;
    const hrs = Math.max(0.5, Math.min(12, Number(hoursPerDay) || 4));
    let totalSecs = 0;
    lectures.forEach(it => {
      const secs = Number(it && (it.durationSecs || it.duration_in_secs) || 0) || (Number(it && it.minutes || 0) * 60) || 3600;
      totalSecs += secs;
    });
    const neededStudyDays = Math.max(1, Math.min(lectures.length, Math.round(totalSecs / (hrs * 3600)) || 1));
    const skipSet = new Set(Array.isArray(skipWeekdays) ? skipWeekdays.map(Number) : [0]);
    const skipDateSet = new Set(Array.isArray(skipDates) ? skipDates : []);
    if (skipSet.size >= 7) return startDate;

    let count = 0;
    let cur = startDate;
    for (let step = 0; step < 730; step++) {
      const dt = parseLocalDate(cur);
      if (!dt) break;
      if (!skipSet.has(dt.getDay()) && !skipDateSet.has(cur)) {
        count++;
        if (count >= neededStudyDays) return cur;
      }
      cur = addLocalDaysISO(cur, 1);
    }
    return cur;
  }

  function computePaceEndDate(startDate, lectureCount, perDay, skipWeekdays, skipDates) {
    const startDt = parseLocalDate(startDate);
    if (!startDt || lectureCount <= 0) return startDate;
    const pace = Math.max(1, Math.min(12, Number(perDay) || 3));
    const neededStudyDays = Math.ceil(lectureCount / pace);
    const skipSet = new Set(Array.isArray(skipWeekdays) ? skipWeekdays.map(Number) : [0]);
    const skipDateSet = new Set(Array.isArray(skipDates) ? skipDates : []);
    if (skipSet.size >= 7) return startDate;

    let count = 0;
    let cur = startDate;
    for (let step = 0; step < 730; step++) {
      const dt = parseLocalDate(cur);
      if (!dt) break;
      if (!skipSet.has(dt.getDay()) && !skipDateSet.has(cur)) {
        count++;
        if (count >= neededStudyDays) return cur;
      }
      cur = addLocalDaysISO(cur, 1);
    }
    return cur;
  }

  function getFutureExamDateISO() {
    const s = typeof DailyGoals.getSettings === 'function' ? DailyGoals.getSettings() : null;
    const examDate = s && typeof s.examDate === 'string' ? s.examDate : '';
    const todayStr = getTodayISO();
    return (examDate && parseLocalDate(examDate) && examDate > todayStr) ? examDate : '';
  }

  function computePlanPreviewData(subject, opts) {
    const o = opts && typeof opts === 'object' ? opts : {};
    const startDate = o.startDate || getTodayISO();
    const skipWeekdays = Array.isArray(o.skipWeekdays) ? o.skipWeekdays : [0];
    const skipDates = Array.isArray(o.skipDates) ? o.skipDates : [];
    const skipCompleted = o.skipCompleted !== false;
    const lighterWeekends = Boolean(o.lighterWeekends);
    const mode = o.mode === 'pace' ? 'pace' : 'dates';
    const distBy = o.distBy === 'lectures' ? 'lectures' : 'hours';
    const perDay = Math.max(1, Math.min(12, Number(o.perDay) || 3));
    const hoursPerDay = Math.max(1, Math.min(12, Number(o.hoursPerDay) || 4));
    const existingPlan = o.existingPlan || null;

    if (!subject) return { error: 'Subject not found.', items: [], days: [], candidateCount: 0, doneInTrackerCount: 0 };

    const allBaseLectures = DailyGoals.buildPlanItems(subject, startDate, startDate, []);
    const doneInTrackerCount = allBaseLectures.filter(it => DailyGoals.isLectureDoneInTracker(subject.id, it.lectureId)).length;
    const candidateLectures = skipCompleted
      ? allBaseLectures.filter(it => !DailyGoals.isLectureDoneInTracker(subject.id, it.lectureId))
      : allBaseLectures;

    const endDate = mode === 'pace'
      ? (distBy === 'hours'
        ? computePaceEndDateByHours(startDate, candidateLectures, hoursPerDay, skipWeekdays, skipDates)
        : computePaceEndDate(startDate, candidateLectures.length, perDay, skipWeekdays, skipDates))
      : (o.endDate || startDate);

    if (candidateLectures.length === 0) {
      return {
        error: allBaseLectures.length > 0
          ? 'All lectures are already done in the tracker. Turn off "Skip completed" for a revision pass.'
          : 'No video lectures found for this subject.',
        items: [],
        days: [],
        startDate,
        endDate,
        candidateCount: 0,
        totalBaseLectures: allBaseLectures.length,
        doneInTrackerCount
      };
    }

    const startDt = parseLocalDate(startDate);
    const endDt = parseLocalDate(endDate);
    if (!startDt || !endDt || endDate < startDate) {
      return {
        error: 'End date must be on or after start date.',
        items: [],
        days: [],
        startDate,
        endDate,
        candidateCount: candidateLectures.length,
        totalBaseLectures: allBaseLectures.length,
        doneInTrackerCount
      };
    }

    const days = DailyGoals.listStudyDays(startDate, endDate, skipWeekdays, skipDates);
    if (days.length === 0) {
      return {
        error: 'No study days in this range. Adjust rest days or dates.',
        items: [],
        days: [],
        startDate,
        endDate,
        candidateCount: candidateLectures.length,
        totalBaseLectures: allBaseLectures.length,
        doneInTrackerCount
      };
    }

    const weights = typeof DailyGoals.buildDayWeights === 'function'
      ? DailyGoals.buildDayWeights(days, lighterWeekends)
      : null;
    const distributed = DailyGoals.distributeLectures(candidateLectures, days, weights, { by: distBy });
    const items = distributed.map((pair, idx) => {
      const lec = pair.lecture;
      const effSecs = (pair.isSplit && pair.sliceSecs) ? pair.sliceSecs : (lec.durationSecs || 0);
      const effMins = (pair.isSplit && pair.sliceSecs)
        ? Math.max(1, Math.round(pair.sliceSecs / 60))
        : (lec.minutes != null ? lec.minutes : null);
      return Object.assign({}, lec, {
        id: `item_${subject.id}_${lec.lectureId}_${idx}`,
        title: typeof DailyGoals.applySplitMetadata === 'function' ? DailyGoals.applySplitMetadata(lec.title) : lec.title,
        durationSecs: effSecs,
        minutes: effMins,
        sliceStartSecs: pair.isSplit ? (pair.sliceStartSecs || 0) : 0,
        sliceEndSecs: pair.isSplit ? (pair.sliceEndSecs || effSecs) : effSecs,
        fullDurationSecs: pair.fullSecs || effSecs,
        splitPart: pair.isSplit ? (pair.splitPart || 1) : 0,
        date: pair.date,
        done: false,
        doneAt: null
      });
    });

    const byDate = {};
    days.forEach(d => { byDate[d] = []; });
    items.forEach(it => {
      if (!byDate[it.date]) byDate[it.date] = [];
      byDate[it.date].push(it);
    });

    const activeCounts = days.map(d => byDate[d].length);
    const activeHours = days.map(d => byDate[d].reduce((s, it) => s + ((Number(it.durationSecs || 0) || (Number(it.minutes || 0) * 60)) / 3600), 0));
    const minPerDay = Math.min(...activeCounts);
    const maxPerDay = Math.max(...activeCounts);
    const avgPerDay = items.length / days.length;
    const totalHoursAll = activeHours.reduce((a, b) => a + b, 0);
    const avgHoursPerDay = totalHoursAll / days.length;
    const minHoursPerDay = Math.min(...activeHours);
    const maxHoursPerDay = Math.max(...activeHours);
    const todayStr = getTodayISO();

    // Build calendar span (including rest days as faint gaps) for load strip, grouped into weeks if > 90 days
    const totalCalDays = diffCalendarDaysInclusive(startDate, endDate);
    const rawSlots = [];
    for (let i = 0; i < totalCalDays; i++) {
      const d = addLocalDaysISO(startDate, i);
      const dayItems = byDate[d] || null;
      rawSlots.push({
        date: d,
        isRest: !dayItems,
        count: dayItems ? dayItems.length : 0,
        rangeText: dayItems ? collapseLectureRanges(dayItems) : '',
        isToday: d === todayStr
      });
    }

    let bars = rawSlots;
    let groupedWeeks = false;
    if (rawSlots.length > 90) {
      groupedWeeks = true;
      bars = [];
      for (let i = 0; i < rawSlots.length; i += 7) {
        const chunk = rawSlots.slice(i, i + 7);
        const total = chunk.reduce((s, c) => s + c.count, 0);
        const firstDay = chunk[0].date;
        const lastDay = chunk[chunk.length - 1].date;
        const hasToday = chunk.some(c => c.isToday);
        bars.push({
          date: firstDay,
          isRest: total === 0,
          count: total,
          rangeText: `${formatHumanShortDate(firstDay)} to ${formatHumanShortDate(lastDay)}`,
          isToday: hasToday,
          tip: `Week of ${formatHumanShortDate(firstDay)} · ${total} ${total === 1 ? 'lecture' : 'lectures'}`
        });
      }
    } else {
      bars = rawSlots.map(slot => ({
        date: slot.date,
        isRest: slot.isRest,
        count: slot.count,
        isToday: slot.isToday,
        tip: slot.isRest
          ? `${formatWeekdayShortDate(slot.date)} · Rest day`
          : `${formatWeekdayShortDate(slot.date)} · ${slot.rangeText} · ${slot.count} ${slot.count === 1 ? 'lecture' : 'lectures'}`
      }));
    }

    const allDaysPreview = days
      .filter(d => byDate[d].length > 0)
      .map(d => {
        const dayMins = Math.round(byDate[d].reduce((s, it) => s + ((Number(it.durationSecs || 0) || (Number(it.minutes || 0) * 60)) / 60), 0));
        return {
          date: d,
          dateLbl: formatWeekdayShortDate(d),
          rangeText: collapseLectureRanges(byDate[d]),
          count: byDate[d].length,
          hoursText: dayMins > 0 ? formatDurationMinutes(dayMins) : ''
        };
      });

    const examDate = getFutureExamDateISO();
    const warnings = [];
    if (avgPerDay > 6 || maxPerDay > 6) {
      warnings.push('Some days have more than 6 lectures, consider more days');
    }
    if (examDate && endDate > examDate) {
      warnings.push('Plan ends after your exam date');
    }
    if (days.length < 7) {
      warnings.push('Fewer than 7 study days');
    }

    let examInsight = '';
    if (examDate && endDate < examDate) {
      const daysBefore = diffCalendarDays(endDate, examDate);
      if (daysBefore > 0) {
        examInsight = `Finishing ${daysBefore} ${daysBefore === 1 ? 'day' : 'days'} before your exam`;
      }
    }

    let replaceNote = '';
    if (existingPlan) {
      const allPrevItems = DailyGoals.getAll().items || [];
      const prevDoneCount = allPrevItems.filter(it => it && it.planId === existingPlan.id && it.done).length;
      if (prevDoneCount > 0) {
        replaceNote = `This replaces your current plan (${prevDoneCount} of ${allBaseLectures.length} done stay ticked)`;
      } else {
        replaceNote = 'This updates your existing plan for this subject';
      }
    }

    return {
      error: null,
      items,
      days,
      startDate,
      endDate,
      candidateCount: candidateLectures.length,
      lectureCount: items.length,
      totalBaseLectures: allBaseLectures.length,
      doneInTrackerCount,
      dayCount: days.length,
      distBy,
      candidateLectures,
      avgPerDay,
      minPerDay,
      maxPerDay,
      totalHoursAll,
      avgHoursPerDay,
      minHoursPerDay,
      maxHoursPerDay,
      bars,
      groupedWeeks,
      allDaysPreview,
      warnings,
      examInsight,
      replaceNote
    };
  }

  function renderLoadStripSvg(bars) {
    if (!Array.isArray(bars) || bars.length === 0) return '';
    const maxCount = Math.max(1, ...bars.map(b => b.count || 0));
    const width = 360;
    const height = 46;
    const n = bars.length;
    const slotW = width / n;
    const barW = Math.max(2, Math.min(8, slotW - 1.5));

    const rects = bars.map((b, idx) => {
      const x = +(idx * slotW + (slotW - barW) / 2).toFixed(2);
      if (b.isRest) {
        return `<rect class="dg-load-bar is-rest" x="${x}" y="${height - 4}" width="${barW}" height="3" rx="1.5" data-dg-plan-tip="${escapeHtml(b.tip)}" tabindex="0" aria-label="${escapeHtml(b.tip)}"/>`;
      }
      const barH = Math.max(5, Math.round((b.count / maxCount) * (height - 8)));
      const y = height - barH - 2;
      return `<rect class="dg-load-bar${b.isToday ? ' is-today' : ''}" x="${x}" y="${y}" width="${barW}" height="${barH}" rx="2" style="animation-delay:${Math.min(idx * 6, 150)}ms" data-dg-plan-tip="${escapeHtml(b.tip)}" tabindex="0" aria-label="${escapeHtml(b.tip)}"/>`;
    }).join('');

    return `
      <svg class="dg-plan-load-svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" role="img" aria-label="Daily lecture load across the plan">
        ${rects}
      </svg>
    `;
  }

  function renderPlanPreviewInner(preview, pm) {
    if (preview.error) {
      return `<div class="dg-plan-preview-error">${iconHtml('alert-triangle', 15)}<span>${escapeHtml(preview.error)}</span></div>`;
    }
    const isHours = preview.distBy !== 'lectures';
    const rangeStr = preview.minPerDay === preview.maxPerDay
      ? `${preview.minPerDay}`
      : `${preview.minPerDay} to ${preview.maxPerDay}`;
    const paceHeadline = isHours
      ? `about ${preview.avgHoursPerDay.toFixed(1)} hrs a day`
      : `about ${preview.avgPerDay.toFixed(1)} lectures a day`;
    const paceSubRange = isHours
      ? `(~${preview.avgPerDay.toFixed(1)} lecs/day · ${rangeStr})`
      : `(~${preview.avgHoursPerDay.toFixed(1)} hrs/day · ${rangeStr} lecs)`;
    const showAll = Boolean(pm && pm.showAllDays);
    const visibleDays = showAll ? preview.allDaysPreview : preview.allDaysPreview.slice(0, 3);
    const hasMore = preview.allDaysPreview.length > 3;

    return `
      <div class="dg-plan-prev-top">
        <span class="dg-plan-prev-pace">${escapeHtml(paceHeadline)}</span>
        <span class="dg-plan-prev-range">${escapeHtml(paceSubRange)}</span>
      </div>
      <div class="dg-plan-prev-cap">${preview.lectureCount} lectures (~${preview.totalHoursAll.toFixed(1)}h) over ${preview.dayCount} study days · ends ${escapeHtml(formatWeekdayShortDate(preview.endDate))}</div>
      ${preview.examInsight ? `<div class="dg-plan-insight-chip">${iconHtml('target', 13)}<span>${escapeHtml(preview.examInsight)}</span></div>` : ''}
      <div class="dg-plan-load-wrap">${renderLoadStripSvg(preview.bars)}</div>
      <div class="dg-plan-days-list${showAll ? ' is-expanded' : ''}" aria-label="Study days schedule preview">
        ${visibleDays.map(d => `
          <div class="dg-plan-day-row">
            <span class="dg-plan-day-date">${escapeHtml(d.dateLbl)}</span>
            <span class="dg-plan-day-range">${escapeHtml(d.rangeText)}</span>
            <span class="dg-plan-day-count">${d.hoursText ? `${escapeHtml(d.hoursText)} · ` : ''}${d.count} ${d.count === 1 ? 'lec' : 'lecs'}</span>
          </div>
        `).join('')}
      </div>
      ${hasMore ? `
        <button type="button" class="dg-plan-link-btn" data-dg-action="plan-toggle-see-all">
          ${showAll ? 'Show fewer days' : `See all ${preview.allDaysPreview.length} days`}
        </button>
      ` : ''}
      ${preview.warnings.length > 0 ? `
        <div class="dg-plan-warnings">
          ${preview.warnings.map(w => `<div class="dg-plan-warn-item">${iconHtml('alert-triangle', 14)}<span>${escapeHtml(w)}</span></div>`).join('')}
        </div>
      ` : ''}
      ${preview.replaceNote ? `<div class="dg-plan-replace-note">${escapeHtml(preview.replaceNote)}</div>` : ''}
    `;
  }

  function getStartPillLabel(pm) {
    const todayStr = getTodayISO();
    if (pm.startDate === todayStr) return 'Today';
    if (pm.startDate === addLocalDaysISO(todayStr, 1)) return 'Tomorrow';
    if (pm.startDate === getNextMondayISO(todayStr)) return 'Next Mon';
    return formatHumanShortDate(pm.startDate);
  }

  function renderPlanDurationOrPaceHtml(pm, preview) {
    const distBy = pm.distBy === 'lectures' ? 'lectures' : 'hours';
    const distToggleHtml = `
      <div class="dg-plan-dist-row">
        <span class="dg-plan-sec-label">Distribute by</span>
        <div class="dg-plan-dist-pills" role="group" aria-label="Distribution basis">
          <button type="button" class="dg-plan-dist-pill${distBy === 'hours' ? ' is-active' : ''}" data-dg-action="plan-set-dist-by" data-val="hours">Hours</button>
          <button type="button" class="dg-plan-dist-pill${distBy === 'lectures' ? ' is-active' : ''}" data-dg-action="plan-set-dist-by" data-val="lectures">Lectures</button>
        </div>
      </div>
    `;

    if (pm.mode === 'pace') {
      const isHours = distBy === 'hours';
      const paceVal = isHours ? pm.hoursPerDay : pm.perDay;
      const stepVal = isHours ? 0.5 : 1;
      const finishLbl = preview && preview.endDate && !preview.error
        ? `Finishes ${formatHumanShortDate(preview.endDate)}`
        : 'Adjust pace or rest days';
      return `
        ${distToggleHtml}
        <div class="dg-plan-pace-box">
          <div class="dg-plan-pace-top">
            <span class="dg-plan-sec-label">Daily pace</span>
            <button type="button" class="dg-plan-link-btn" data-dg-action="plan-toggle-pace">Use dates instead</button>
          </div>
          <div class="dg-plan-pace-row">
            <div class="dg-pace-stepper" role="group" aria-label="${isHours ? 'Hours per day' : 'Lectures per day'}">
              <button type="button" class="dg-pace-step-btn" data-dg-action="plan-pace-step" data-dg-step="-${stepVal}" aria-label="Decrease daily target"${paceVal <= 1 ? ' disabled' : ''}>${iconHtml('minus', 14)}</button>
              <input id="dg-plan-pace-input" class="dg-pace-num" type="number" min="1" max="12" step="${stepVal}" value="${paceVal}" aria-label="${isHours ? 'Hours per day' : 'Lectures per day'}">
              <button type="button" class="dg-pace-step-btn" data-dg-action="plan-pace-step" data-dg-step="${stepVal}" aria-label="Increase daily target"${paceVal >= 12 ? ' disabled' : ''}>${iconHtml('plus', 14)}</button>
            </div>
            <span class="dg-plan-pace-unit">${isHours ? 'hours per day' : 'lectures per day'}</span>
            <span class="dg-plan-pace-finish">${escapeHtml(finishLbl)}</span>
          </div>
        </div>
      `;
    }

    const examDate = getFutureExamDateISO();
    const options = [
      { id: '30', label: '30 days' },
      { id: '60', label: '60 days' },
      { id: '90', label: '90 days' }
    ];
    if (examDate) options.push({ id: 'exam', label: 'Until exam' });
    options.push({ id: 'custom', label: 'Custom' });

    const totalCal = diffCalendarDaysInclusive(pm.startDate, pm.endDate);
    const sameYear = pm.startDate.slice(0, 4) === pm.endDate.slice(0, 4);
    const summaryLine = totalCal > 0
      ? `${formatHumanShortDate(pm.startDate, !sameYear)} to ${formatHumanShortDate(pm.endDate, !sameYear)} · ${totalCal} ${totalCal === 1 ? 'day' : 'days'}`
      : 'Select a valid date range';

    return `
      ${distToggleHtml}
      <div class="dg-plan-sec">
        <div class="dg-plan-sec-head">
          <span class="dg-plan-sec-label">Duration</span>
          <div class="dg-plan-start-wrap">
            <button type="button" class="dg-plan-start-pill" data-dg-action="plan-toggle-start-menu" aria-expanded="${pm.startMenuOpen ? 'true' : 'false'}">
              <span>Starts ${escapeHtml(getStartPillLabel(pm))}</span>
              ${iconHtml('chevron-down', 13)}
            </button>
            ${pm.startMenuOpen ? `
              <div class="dg-plan-popover dg-plan-start-menu" role="menu">
                <button type="button" role="menuitem" class="dg-plan-menu-item" data-dg-action="plan-pick-start" data-dg-start-preset="today">Today</button>
                <button type="button" role="menuitem" class="dg-plan-menu-item" data-dg-action="plan-pick-start" data-dg-start-preset="tomorrow">Tomorrow</button>
                <button type="button" role="menuitem" class="dg-plan-menu-item" data-dg-action="plan-pick-start" data-dg-start-preset="next-mon">Next Monday</button>
                <button type="button" role="menuitem" class="dg-plan-menu-item" data-dg-action="plan-pick-start" data-dg-start-preset="custom">Pick a date</button>
              </div>
            ` : ''}
          </div>
        </div>

        ${pm.startCustomOpen && pm.durationPreset !== 'custom' ? `
          <div class="dg-plan-inline-start">
            <label class="dg-plan-inline-lbl" for="dg-plan-start-inline">Start date</label>
            <input id="dg-plan-start-inline" class="dg-input dg-plan-date-input" type="date" value="${escapeHtml(pm.startDate)}" required>
          </div>
        ` : ''}

        <div class="dg-seg dg-plan-seg" role="radiogroup" aria-label="Plan duration">
          <span class="dg-seg-thumb" aria-hidden="true"></span>
          ${options.map(opt => `
            <button
              type="button"
              role="radio"
              class="dg-seg-btn${pm.durationPreset === opt.id ? ' is-active' : ''}"
              data-dg-action="plan-duration"
              data-dg-dur="${opt.id}"
              aria-checked="${pm.durationPreset === opt.id ? 'true' : 'false'}"
            >${opt.label}</button>
          `).join('')}
        </div>

        <div class="dg-plan-custom-dates${pm.durationPreset === 'custom' ? ' is-open' : ''}">
          <div class="dg-plan-custom-inner">
            <input id="dg-plan-start" class="dg-input dg-plan-date-input" type="date" value="${escapeHtml(pm.startDate)}" aria-label="Start date" required>
            <span class="dg-plan-arrow" aria-hidden="true">${iconHtml('arrow-right', 14)}</span>
            <input id="dg-plan-end" class="dg-input dg-plan-date-input" type="date" value="${escapeHtml(pm.endDate)}" min="${escapeHtml(pm.startDate)}" aria-label="End date" required>
          </div>
        </div>

        <div class="dg-plan-dur-foot">
          <span class="dg-plan-muted-cap">${escapeHtml(summaryLine)}</span>
          <button type="button" class="dg-plan-link-btn" data-dg-action="plan-toggle-pace">Set a daily pace instead</button>
        </div>
      </div>
    `;
  }

  function renderSkipDatesMiniCalHtml(pm) {
    const ym = pm.skipCalMonth || pm.startDate.slice(0, 7);
    const parts = ym.split('-').map(Number);
    const y = parts[0] || new Date().getFullYear();
    const m = (parts[1] || 1) - 1;
    const first = new Date(y, m, 1);
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const startPad = (first.getDay() + 6) % 7; // Mon = 0
    const cells = [];
    for (let i = 0; i < startPad; i++) cells.push('');
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(`${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    }

    return `
      <div class="dg-plan-popover dg-plan-skip-cal" role="dialog" aria-label="Pick dates to skip">
        <div class="dg-skip-cal-head">
          <button type="button" class="dg-skip-cal-nav" data-dg-action="plan-skip-cal-prev" aria-label="Previous month">${SVG_CHEVRON_LEFT}</button>
          <span class="dg-skip-cal-title">${MONTH_NAMES[m]} ${y}</span>
          <button type="button" class="dg-skip-cal-nav" data-dg-action="plan-skip-cal-next" aria-label="Next month">${SVG_CHEVRON_RIGHT}</button>
        </div>
        <div class="dg-skip-cal-wdays" aria-hidden="true">
          <span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>
        </div>
        <div class="dg-skip-cal-grid">
          ${cells.map(iso => {
            if (!iso) return '<span class="dg-skip-cal-pad"></span>';
            const inRange = iso >= pm.startDate && iso <= pm.endDate;
            const isSkipped = pm.skipDates.has(iso);
            const dt = parseLocalDate(iso);
            return `
              <button
                type="button"
                class="dg-skip-cal-day${inRange ? ' is-in-range' : ''}${isSkipped ? ' is-skipped' : ''}"
                data-dg-action="plan-toggle-skip-date"
                data-dg-date="${iso}"
                aria-pressed="${isSkipped ? 'true' : 'false'}"
                aria-label="${formatWeekdayShortDate(iso)}${isSkipped ? ', skipped' : ''}"
              >${dt ? dt.getDate() : ''}</button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderPlanRestDaysHtml(pm) {
    const orderedWeekdays = [
      { dow: 1, letter: 'M', name: 'Monday' },
      { dow: 2, letter: 'T', name: 'Tuesday' },
      { dow: 3, letter: 'W', name: 'Wednesday' },
      { dow: 4, letter: 'T', name: 'Thursday' },
      { dow: 5, letter: 'F', name: 'Friday' },
      { dow: 6, letter: 'S', name: 'Saturday' },
      { dow: 0, letter: 'S', name: 'Sunday' }
    ];
    const hasRest = pm.skipWeekdays.size > 0;
    const sortedSkipDates = Array.from(pm.skipDates).sort();

    return `
      <div class="dg-plan-sec">
        <div class="dg-plan-sec-head">
          <span class="dg-plan-sec-label">
            <span>Rest days</span>
            ${hasRest ? `<span class="dg-plan-moon-ico" aria-hidden="true">${iconHtml('moon', 13)}</span>` : ''}
          </span>
          <div class="dg-plan-skip-wrap">
            <button type="button" class="dg-plan-link-btn" data-dg-action="plan-toggle-skip-cal" aria-expanded="${pm.skipCalOpen ? 'true' : 'false'}">
              ${iconHtml('plus', 13)}<span>Skip dates</span>
            </button>
            ${pm.skipCalOpen ? renderSkipDatesMiniCalHtml(pm) : ''}
          </div>
        </div>
        <div class="dg-plan-weekdays" role="group" aria-label="Rest days">
          ${orderedWeekdays.map(w => `
            <button
              type="button"
              class="dg-rest-chip${pm.skipWeekdays.has(w.dow) ? ' is-selected' : ''}"
              data-dg-action="toggle-skip-day"
              data-dg-weekday="${w.dow}"
              aria-pressed="${pm.skipWeekdays.has(w.dow) ? 'true' : 'false'}"
              aria-label="${w.name}"
              title="${w.name}"
            >${w.letter}</button>
          `).join('')}
        </div>
        ${sortedSkipDates.length > 0 ? `
          <div class="dg-plan-skip-chips">
            ${sortedSkipDates.map(d => `
              <button type="button" class="dg-skip-date-chip" data-dg-action="plan-remove-skip-date" data-dg-date="${escapeHtml(d)}" aria-label="Remove skipped date ${escapeHtml(formatHumanShortDate(d))}">
                <span>${escapeHtml(formatHumanShortDate(d))}</span>
                ${SVG_CLOSE}
              </button>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderPlanOptionsHtml(pm, preview) {
    const doneCount = preview ? Number(preview.doneInTrackerCount || 0) : 0;
    return `
      <div class="dg-plan-options">
        <div class="dg-plan-opt-row">
          <div class="dg-plan-opt-left">
            <span class="dg-plan-opt-lbl" id="dg-opt-skip-lbl">Skip lectures I've already completed</span>
            <span class="dg-plan-opt-meta">${doneCount} done in tracker</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked="${pm.skipCompleted ? 'true' : 'false'}"
            aria-labelledby="dg-opt-skip-lbl"
            class="dg-switch${pm.skipCompleted ? ' is-on' : ''}"
            data-dg-action="plan-toggle-switch"
            data-dg-opt="skipCompleted"
          ><span class="dg-switch-thumb"></span></button>
        </div>

        <div class="dg-plan-opt-row">
          <div class="dg-plan-opt-left">
            <span class="dg-plan-opt-lbl" id="dg-opt-wknd-lbl">Lighter weekends</span>
            <span class="dg-plan-opt-meta">Half load on Saturdays</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked="${pm.lighterWeekends ? 'true' : 'false'}"
            aria-labelledby="dg-opt-wknd-lbl"
            class="dg-switch${pm.lighterWeekends ? ' is-on' : ''}"
            data-dg-action="plan-toggle-switch"
            data-dg-opt="lighterWeekends"
          ><span class="dg-switch-thumb"></span></button>
        </div>
      </div>
    `;
  }

  function positionPlanSegThumb() {
    const seg = document.querySelector('#dg-plan-form .dg-plan-seg');
    if (!seg) return;
    const thumb = seg.querySelector('.dg-seg-thumb');
    const active = seg.querySelector('.dg-seg-btn.is-active');
    if (!thumb || !active) return;
    thumb.style.width = `${active.offsetWidth}px`;
    thumb.style.transform = `translateX(${active.offsetLeft - 3}px)`;
  }

  function getPlanPreviewFromState(pm) {
    return computePlanPreviewData(pm.subject, {
      startDate: pm.startDate,
      endDate: pm.endDate,
      skipWeekdays: Array.from(pm.skipWeekdays),
      skipDates: Array.from(pm.skipDates),
      skipCompleted: pm.skipCompleted,
      lighterWeekends: pm.lighterWeekends,
      mode: pm.mode,
      distBy: pm.distBy,
      perDay: pm.perDay,
      hoursPerDay: pm.hoursPerDay,
      existingPlan: pm.existingPlan
    });
  }

  function updatePlanModalSections(opts) {
    const pm = uiState.planModal;
    if (!pm) return;
    const o = opts && typeof opts === 'object' ? opts : {};
    const preview = getPlanPreviewFromState(pm);
    if (pm.mode === 'pace' && preview && preview.endDate) {
      pm.endDate = preview.endDate;
    }

    const subEl = document.getElementById('dg-plan-subline');
    if (subEl) {
      subEl.textContent = `${preview.candidateCount || 0} lectures to schedule`;
    }

    if (o.refreshDuration) {
      const durSlot = document.getElementById('dg-plan-dur-slot');
      if (durSlot) durSlot.innerHTML = renderPlanDurationOrPaceHtml(pm, preview);
      requestAnimationFrame(positionPlanSegThumb);
    } else if (pm.mode === 'pace') {
      const finishEl = document.querySelector('#dg-plan-dur-slot .dg-plan-pace-finish');
      if (finishEl) {
        finishEl.textContent = preview && preview.endDate && !preview.error
          ? `Finishes ${formatHumanShortDate(preview.endDate)}`
          : 'Adjust pace or rest days';
      }
    } else {
      const capEl = document.querySelector('#dg-plan-dur-slot .dg-plan-muted-cap');
      if (capEl) {
        const totalCal = diffCalendarDaysInclusive(pm.startDate, pm.endDate);
        const sameYear = pm.startDate.slice(0, 4) === pm.endDate.slice(0, 4);
        capEl.textContent = totalCal > 0
          ? `${formatHumanShortDate(pm.startDate, !sameYear)} to ${formatHumanShortDate(pm.endDate, !sameYear)} · ${totalCal} ${totalCal === 1 ? 'day' : 'days'}`
          : 'Select a valid date range';
      }
    }

    if (o.refreshRest) {
      const restSlot = document.getElementById('dg-plan-rest-slot');
      if (restSlot) restSlot.innerHTML = renderPlanRestDaysHtml(pm);
    }

    if (o.refreshOptions) {
      const optSlot = document.getElementById('dg-plan-opt-slot');
      if (optSlot) optSlot.innerHTML = renderPlanOptionsHtml(pm, preview);
    }

    const box = document.getElementById('dg-plan-preview');
    if (box) box.innerHTML = renderPlanPreviewInner(preview, pm);

    const confirmBtn = document.getElementById('dg-plan-confirm');
    if (confirmBtn) {
      confirmBtn.disabled = Boolean(preview.error);
      if (preview.error) {
        confirmBtn.setAttribute('title', preview.error);
      } else {
        confirmBtn.removeAttribute('title');
      }
    }
  }

  function schedulePlanPreviewUpdate(opts) {
    const pm = uiState.planModal;
    if (!pm) return;
    if (pm.previewDebounceTimer) clearTimeout(pm.previewDebounceTimer);
    pm.previewDebounceTimer = setTimeout(() => {
      pm.previewDebounceTimer = null;
      updatePlanModalSections(opts);
    }, 120);
  }

  function initPlanModalState(subject) {
    const existingPlan = getPlanForSubject(subject.id);
    const todayStr = getTodayISO();
    const startDate = existingPlan ? existingPlan.startDate : todayStr;
    const endDate = existingPlan ? existingPlan.endDate : addLocalDaysISO(startDate, 60);
    const defaultSkip = (typeof DailyGoals.getSettings === 'function' && Array.isArray(DailyGoals.getSettings().defaultSkipWeekdays))
      ? DailyGoals.getSettings().defaultSkipWeekdays
      : [0];
    const skipWeekdays = new Set(
      existingPlan && Array.isArray(existingPlan.skipWeekdays) ? existingPlan.skipWeekdays : defaultSkip
    );
    const skipDates = new Set(
      existingPlan && Array.isArray(existingPlan.skipDates) ? existingPlan.skipDates : []
    );
    const examDate = getFutureExamDateISO();

    let durationPreset = 'custom';
    if (!existingPlan) {
      durationPreset = '60';
    } else {
      const d = diffCalendarDays(startDate, endDate);
      if (d === 30) durationPreset = '30';
      else if (d === 60) durationPreset = '60';
      else if (d === 90) durationPreset = '90';
      else if (examDate && endDate === addLocalDaysISO(examDate, -1)) durationPreset = 'exam';
    }

    return {
      subject,
      existingPlan,
      startDate,
      endDate,
      durationPreset,
      mode: existingPlan && existingPlan.mode === 'pace' ? 'pace' : 'dates',
      distBy: existingPlan && existingPlan.distBy === 'lectures' ? 'lectures' : 'hours',
      perDay: existingPlan && existingPlan.perDay ? Math.max(1, Math.min(12, Number(existingPlan.perDay))) : 4,
      hoursPerDay: existingPlan && existingPlan.hoursPerDay ? Math.max(1, Math.min(12, Number(existingPlan.hoursPerDay))) : 4,
      skipWeekdays,
      skipDates,
      skipCompleted: true,
      lighterWeekends: Boolean(existingPlan && existingPlan.lighterWeekends),
      startMenuOpen: false,
      startCustomOpen: false,
      skipCalOpen: false,
      skipCalMonth: startDate.slice(0, 7),
      showAllDays: false,
      previewDebounceTimer: null
    };
  }

  function buildPlanModalHtml(subject) {
    const pm = uiState.planModal || initPlanModalState(subject);
    uiState.planModal = pm;
    const preview = getPlanPreviewFromState(pm);
    if (pm.mode === 'pace' && preview && preview.endDate) {
      pm.endDate = preview.endDate;
    }

    const subjectName = resolveSubjectCleanName(subject);
    const modalStyle = '--dg-accent:var(--sub-pri, var(--home-pri));--dg-accent-soft:var(--sub-tint, var(--home-tint));--dg-accent-line:var(--sub-line, var(--home-line));--dg-accent-ink:var(--sub-ink, var(--text));--dg-accent-on:var(--sub-on, #ffffff);';
    const titleText = pm.existingPlan ? `Edit plan · ${subjectName}` : `Plan ${subjectName}`;
    const peekCritter = `<svg viewBox="0 0 36 28" fill="none" stroke="var(--dg-accent)" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="15" r="9" fill="var(--dg-accent-soft)"/><path d="M18 6 L19.6 12.4 L26 14 L19.6 15.6 L18 22 L16.4 15.6 L10 14 L16.4 12.4 Z"/></svg>`;

    return `
      <div class="modal-backdrop dg-modal-backdrop" data-subject="${escapeHtml(subject.id)}" style="${modalStyle}">
        <div class="modal-card dg-modal-card dg-plan-modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(titleText)}">
          ${peekCritter ? `<div class="dg-plan-peek-critter" aria-hidden="true">${peekCritter}</div>` : ''}
          <div class="dg-plan-header">
            <div class="dg-plan-head-copy">
              <h2 class="dg-plan-title">${escapeHtml(titleText)}</h2>
              <div id="dg-plan-subline" class="dg-plan-subline">${preview.candidateCount || 0} lectures to schedule</div>
            </div>
            <button type="button" class="modal-close-btn dg-plan-close" data-action="close-modal" data-dg-action="close-modal" aria-label="Close dialog">${SVG_CLOSE}</button>
          </div>

          <form id="dg-plan-form" class="dg-plan-form">
            <div id="dg-plan-dur-slot">
              ${renderPlanDurationOrPaceHtml(pm, preview)}
            </div>

            <div id="dg-plan-rest-slot">
              ${renderPlanRestDaysHtml(pm)}
            </div>

            <div id="dg-plan-opt-slot">
              ${renderPlanOptionsHtml(pm, preview)}
            </div>

            <div id="dg-plan-preview" class="dg-plan-preview" aria-live="polite">
              ${renderPlanPreviewInner(preview, pm)}
            </div>

            <div class="dg-plan-footer">
              ${pm.existingPlan ? `
                <div class="dg-plan-foot-left">
                  <button type="button" class="dg-plan-link-btn" data-dg-action="plan-rebalance" data-dg-plan-id="${escapeHtml(pm.existingPlan.id)}">Rebalance remaining</button>
                  <button type="button" class="dg-plan-link-btn is-danger-hover" data-dg-action="plan-remove" data-dg-plan-id="${escapeHtml(pm.existingPlan.id)}">Remove plan</button>
                </div>
              ` : '<div></div>'}
              <div class="dg-plan-foot-right">
                <button type="button" class="dg-plan-cancel-btn" data-action="close-modal" data-dg-action="close-modal">Cancel</button>
                <button type="submit" id="dg-plan-confirm" class="dg-btn dg-btn-primary dg-plan-submit-btn"${preview.error ? ` disabled title="${escapeHtml(preview.error)}"` : ''}>${pm.existingPlan ? 'Save changes' : 'Create calendar'}</button>
              </div>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function openSubjectPickerModal() {
    bindGlobalEventsOnce();
    const modalContainer = document.getElementById('modal-container');
    if (!modalContainer) return;
    if (!uiState.activeModalMode) {
      uiState.returnFocusEl = document.activeElement || null;
    }

    const courses = (uiState.lastStore && Array.isArray(uiState.lastStore.courses) && uiState.lastStore.courses.length > 0)
      ? uiState.lastStore.courses
      : (root.COURSE_DATA && Array.isArray(root.COURSE_DATA.courses) ? root.COURSE_DATA.courses : []);

    uiState.activeModalMode = 'subject-picker';
    const modalStyle = '--dg-accent:var(--home-pri, #14b8a6);--dg-accent-soft:var(--home-tint, color-mix(in srgb, var(--dg-accent) 12%, transparent));--dg-accent-line:var(--home-line, color-mix(in srgb, var(--dg-accent) 34%, transparent));--dg-accent-ink:var(--home-ink, var(--text));--dg-accent-on:var(--home-on, #ffffff);';

    const rowsHtml = courses.map(c => {
      const name = resolveSubjectCleanName(c);
      const existing = getPlanForSubject(c.id);
      const lecs = typeof DailyGoals.buildPlanItems === 'function'
        ? DailyGoals.buildPlanItems(c, getTodayISO(), getTodayISO(), [])
        : [];
      const countTxt = `${lecs.length} ${lecs.length === 1 ? 'lecture' : 'lectures'}`;
      return `
        <button type="button" class="dg-subject-pick-row" data-dg-action="pick-subject-plan" data-dg-subject-id="${escapeHtml(c.id)}">
          <span class="dg-subject-pick-copy">
            <span class="dg-subject-pick-name">${escapeHtml(name)}</span>
            <span class="dg-subject-pick-meta">${escapeHtml(countTxt)}</span>
          </span>
          <span class="dg-subject-pick-right">
            ${existing ? '<span class="dg-subject-pick-badge">Planned</span>' : ''}
            ${iconHtml('arrow-right', 15)}
          </span>
        </button>
      `;
    }).join('');

    modalContainer.innerHTML = `
      <div class="modal-backdrop dg-modal-backdrop" style="${modalStyle}">
        <div class="modal-card dg-modal-card dg-subject-picker-modal" role="dialog" aria-modal="true" aria-label="Plan a subject">
          <div class="dg-plan-header">
            <div class="dg-plan-head-copy">
              <h2 class="dg-plan-title">Plan a subject</h2>
              <div class="dg-plan-subline">Choose a subject to schedule into your Daily Log</div>
            </div>
            <button type="button" class="modal-close-btn dg-plan-close" data-action="close-modal" data-dg-action="close-modal" aria-label="Close dialog">${SVG_CLOSE}</button>
          </div>
          <div class="dg-subject-pick-list">
            ${rowsHtml || '<div class="dg-plan-subline">No subjects found.</div>'}
          </div>
        </div>
      </div>
    `;
    requestAnimationFrame(() => {
      const firstBtn = modalContainer.querySelector('.dg-subject-pick-row, .dg-plan-close');
      if (firstBtn && typeof firstBtn.focus === 'function') firstBtn.focus({ preventScroll: true });
    });
  }

  function openPlanModal(subjectOrId) {
    bindGlobalEventsOnce();
    const subject = resolveSubjectObj(subjectOrId);
    const modalContainer = document.getElementById('modal-container');
    if (!subject || !modalContainer) return;
    if (!uiState.activeModalMode) {
      uiState.returnFocusEl = document.activeElement || null;
    }
    uiState.planningSubject = subject;
    uiState.activeModalMode = 'plan';
    uiState.planModal = initPlanModalState(subject);
    modalContainer.innerHTML = buildPlanModalHtml(subject);
    requestAnimationFrame(() => {
      positionPlanSegThumb();
      const firstFocus = modalContainer.querySelector('.dg-plan-seg .dg-seg-btn.is-active, #dg-plan-form input, #dg-plan-form button');
      if (firstFocus && typeof firstFocus.focus === 'function') {
        firstFocus.focus({ preventScroll: true });
      }
    });
  }

  function mountSubjectButton(containerEl, subject) {
    bindGlobalEventsOnce();
    if (!containerEl || !subject) return;
    const host = containerEl.querySelector('.header-actions') || containerEl;
    uiState.mountedSubjectHost = containerEl;
    uiState.mountedSubject = subject;

    const existingPlan = getPlanForSubject(subject.id);
    const labelText = existingPlan ? 'Edit calendar' : 'Add calendar for this subject';

    let btn = host.querySelector('.dg-subject-cal-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-sub-tint dg-subject-cal-btn';
      btn.setAttribute('data-dg-action', 'open-subject-plan');
      host.insertBefore(btn, host.firstChild);
    }
    btn.setAttribute('data-dg-subject-id', String(subject.id));
    btn.title = existingPlan ? 'Edit daily study calendar for this subject' : 'Plan daily lectures on your calendar';
    btn.innerHTML = `${iconHtml('calendar', 15)}<span>${escapeHtml(labelText)}</span>`;
  }

  function navigateToDailyCalendar(startDateStr, subjectId) {
    const startDt = parseLocalDate(startDateStr);
    if (startDt) {
      uiState.viewYear = startDt.getFullYear();
      uiState.viewMonth = startDt.getMonth();
    }
    const navBtn = typeof document !== 'undefined'
      ? document.querySelector('.nav-item[data-action="select-course"][data-course-id="daily"]')
      : null;
    if (navBtn) {
      navBtn.click();
    } else {
      const pane = document.getElementById('pane-daily');
      if (pane) {
        pane.classList.add('active');
        render(uiState.lastStore, pane);
      }
    }

    // Full-pane celebratory confetti + critter parade (< 2.5s)
    setTimeout(() => {
      if (DailyGoals.critters && typeof DailyGoals.critters.triggerBigMoment === 'function') {
        DailyGoals.critters.triggerBigMoment('plan', subjectId);
      }
    }, 90);
  }

  function showToastMessage(text, subjectId, undoInfo) {
    const toastContainer = document.getElementById('toast-container');
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    if (subjectId) {
      toast.setAttribute('data-subject', String(subjectId));
    }
    const span = document.createElement('span');
    span.textContent = text;
    toast.appendChild(span);

    if (undoInfo) {
      uiState.lastUndoMove = undoInfo;
      const undoBtn = document.createElement('button');
      undoBtn.type = 'button';
      undoBtn.className = 'dg-toast-undo';
      undoBtn.setAttribute('data-dg-action', 'undo-move');
      undoBtn.textContent = 'Undo';
      toast.appendChild(undoBtn);
    }

    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 160);
    }, 60000);
  }

  function resetComposerState(baseDate) {
    uiState.editingTaskId = null;
    uiState.composerExpanded = false;
    uiState.composerIcon = 'check-circle';
    uiState.composerRange = 'day';
    uiState.composerRepeatMode = 'daily';
    uiState.composerIncludeSundays = true;
    uiState.composerCustomStart = baseDate || getTodayISO();
    uiState.composerCustomEnd = baseDate || getTodayISO();
    uiState.composerGoalMode = 'tick';
    uiState.composerTargetCount = 2;
    uiState.composerMinutes = null;
    uiState.composerSubjectId = null;
    uiState.composerInputText = '';
    uiState.iconPickerOpen = false;
    uiState.subjectMenuOpen = false;
    uiState.smartParseDismissedText = '';
    uiState.composeError = '';
  }

  function triggerDialogCritterHop() {
    if (prefersReducedMotion()) return;
    const crit = document.querySelector('#modal-container .dg-dialog-critter');
    if (!crit) return;
    crit.classList.remove('is-hopping');
    void crit.offsetWidth;
    crit.classList.add('is-hopping');
    setTimeout(() => crit.classList.remove('is-hopping'), 460);
  }

  function closeDailyModal() {
    if (uiState.planModal && uiState.planModal.previewDebounceTimer) {
      clearTimeout(uiState.planModal.previewDebounceTimer);
      uiState.planModal.previewDebounceTimer = null;
    }
    const barTip = document.getElementById('dg-plan-bar-tip');
    if (barTip && barTip.parentNode) barTip.parentNode.removeChild(barTip);
    const modalContainer = document.getElementById('modal-container');
    if (modalContainer) modalContainer.innerHTML = '';
    const restoreEl = uiState.returnFocusEl;
    uiState.activeModalDate = null;
    uiState.activeModalMode = null;
    uiState.returnToDetailDate = null;
    uiState.planningSubject = null;
    uiState.planModal = null;
    uiState.returnFocusEl = null;
    resetComposerState(getTodayISO());
    if (restoreEl && typeof restoreEl.focus === 'function' && document.body.contains(restoreEl)) {
      restoreEl.focus({ preventScroll: true });
    }
  }

  function openDayDetail(dateStr, opts) {
    bindGlobalEventsOnce();
    const options = opts && typeof opts === 'object' ? opts : {};
    const validDate = parseLocalDate(dateStr) ? dateStr : getTodayISO();
    const modalContainer = document.getElementById('modal-container');
    if (!modalContainer) return;

    if (!uiState.activeModalMode) {
      uiState.returnFocusEl = options.returnFocusEl || document.activeElement || null;
    }
    resetComposerState(validDate);
    if (options.expandComposer) {
      uiState.composerExpanded = true;
    }
    uiState.activeModalDate = validDate;
    uiState.activeModalMode = 'detail';
    uiState.returnToDetailDate = null;
    modalContainer.innerHTML = buildUnifiedDayDialogHtml(validDate);

    if (options.expandComposer) {
      const inp = document.getElementById('dg-compose-input');
      if (inp) inp.focus();
    } else {
      const dialog = modalContainer.querySelector('.dg-unified-dialog');
      const firstFocus = dialog && (dialog.querySelector('.dg-row-check, .dg-step-btn, #dg-compose-input, .dg-icon-btn'));
      if (firstFocus) firstFocus.focus({ preventScroll: true });
    }
  }

  function openAddTaskModal(defaultDate, opts) {
    const chosenDate = parseLocalDate(defaultDate) ? defaultDate : (uiState.activeModalDate || getTodayISO());
    openDayDetail(chosenDate, Object.assign({}, opts || {}, { expandComposer: true }));
  }

  function loadTaskIntoComposer(taskId, dateStr) {
    const state = DailyGoals.getAll();
    const task = (state.tasks || []).find(t => t && t.id === taskId);
    if (!task) return;

    uiState.editingTaskId = task.id;
    uiState.composerExpanded = true;
    uiState.composerIcon = task.icon || 'check-circle';
    uiState.composerInputText = task.title || '';
    uiState.composerMinutes = task.minutes != null ? Number(task.minutes) : null;
    uiState.composerSubjectId = task.subjectId || null;
    uiState.composerGoalMode = (task.target !== null && task.target !== undefined) ? 'count' : 'tick';
    uiState.composerTargetCount = (task.target !== null && task.target !== undefined) ? Math.max(1, Number(task.target)) : 2;
    uiState.composerCustomStart = task.startDate || dateStr;
    uiState.composerCustomEnd = task.endDate || task.startDate || dateStr;
    if (task.repeat === 'once' || (!task.endDate && task.repeat !== 'daily' && task.repeat !== 'weekdays')) {
      uiState.composerRange = 'day';
      uiState.composerIncludeSundays = true;
    } else {
      uiState.composerRange = 'custom';
      uiState.composerRepeatMode = task.repeat === 'weekdays' ? 'weekdays' : 'daily';
      uiState.composerIncludeSundays = !task.skipSundays;
    }
    uiState.iconPickerOpen = false;
    uiState.subjectMenuOpen = false;
    uiState.composeError = '';
  }

  function openEditTaskModal(taskId, fromDate) {
    const chosenDate = parseLocalDate(fromDate) ? fromDate : (uiState.activeModalDate || getTodayISO());
    if (uiState.activeModalMode !== 'detail' || uiState.activeModalDate !== chosenDate) {
      openDayDetail(chosenDate);
    }
    loadTaskIntoComposer(taskId, chosenDate);
    patchComposerMount(chosenDate);
    const inp = document.getElementById('dg-compose-input');
    if (inp) inp.focus();
  }

  function patchComposerMount(dateStr) {
    const footer = document.getElementById('dg-dialog-footer');
    if (!footer) return;
    const activeId = document.activeElement && document.activeElement.id;
    const selStart = activeId === 'dg-compose-input' ? document.activeElement.selectionStart : null;
    footer.innerHTML = buildComposerHtml(dateStr, DailyGoals.getAll());
    if (activeId === 'dg-compose-input') {
      const inp = document.getElementById('dg-compose-input');
      if (inp) {
        inp.focus({ preventScroll: true });
        if (selStart != null && typeof inp.setSelectionRange === 'function') {
          inp.setSelectionRange(selStart, selStart);
        }
      }
    }
  }

  function patchDialogHeaderInPlace(dateStr) {
    const header = document.getElementById('dg-dialog-header');
    if (!header) return;
    const dayView = DailyGoals.getDayView(dateStr, DailyGoals.getAll());
    header.innerHTML = buildDialogHeaderHtml(dateStr, dayView);
    const dlg = document.querySelector('#modal-container .dg-unified-dialog');
    if (dlg) dlg.classList.toggle('is-past-dialog', dateStr < getTodayISO());
  }

  function navigateDialogToDate(nextDate, dir) {
    const valid = parseLocalDate(nextDate) ? nextDate : getTodayISO();
    const dt = parseLocalDate(valid) || new Date();
    const dark = isDarkTheme(uiState.lastStore);
    const themeA = getTodayAppTheme(uiState.lastStore, dark);
    const themeVars = dt.getDate() % 2 === 0 ? themeA : getContrastingDailyTheme(themeA, dark);
    const backdrop = document.querySelector('#modal-container .dg-modal-backdrop');
    if (backdrop) {
      backdrop.style.setProperty('--dg-accent', themeVars.accent);
      backdrop.style.setProperty('--dg-accent-soft', themeVars.soft);
      backdrop.style.setProperty('--dg-accent-line', themeVars.line);
      backdrop.style.setProperty('--dg-accent-ink', themeVars.ink);
      backdrop.style.setProperty('--dg-accent-on', themeVars.on);
    }
    uiState.activeModalDate = valid;
    uiState.composerCustomStart = valid;
    uiState.composerCustomEnd = valid;
    uiState.iconPickerOpen = false;
    uiState.subjectMenuOpen = false;
    uiState.composeError = '';

    const state = DailyGoals.getAll();
    const dayView = DailyGoals.getDayView(valid, state);
    patchDialogHeaderInPlace(valid);

    const body = document.getElementById('dg-dialog-body');
    if (body) {
      body.scrollTop = 0;
      body.classList.remove('dg-body-slide-left', 'dg-body-slide-right');
      body.innerHTML = buildDialogBodyHtml(valid, dayView, state, null);
      if (!prefersReducedMotion() && dir) {
        void body.offsetWidth;
        body.classList.add(dir > 0 ? 'dg-body-slide-left' : 'dg-body-slide-right');
      }
    }
    patchComposerMount(valid);
  }

  function patchDialogRowInPlace(kind, id, dateStr) {
    const state = DailyGoals.getAll();
    const dayView = DailyGoals.getDayView(dateStr, state);
    const body = document.getElementById('dg-dialog-body');
    if (!body) return;

    if (kind === 'lecture') {
      const row = body.querySelector(`[data-dg-item-row="${id}"]`);
      const item = dayView.lectureItems.find(x => x.id === id);
      if (row && item) {
        row.classList.toggle('is-done', Boolean(item.done));
        const chk = row.querySelector('.dg-row-check');
        if (chk) {
          chk.classList.toggle('is-checked', Boolean(item.done));
          chk.setAttribute('aria-checked', item.done ? 'true' : 'false');
        }
      }
    } else if (kind === 'task') {
      const row = body.querySelector(`[data-dg-task-row="${id}"]`);
      const task = dayView.taskItems.find(x => x.id === id);
      if (row && task) {
        row.classList.toggle('is-done', Boolean(task.done));
        const chk = row.querySelector('.dg-row-check');
        if (chk) {
          chk.classList.toggle('is-checked', Boolean(task.done));
          chk.setAttribute('aria-checked', task.done ? 'true' : 'false');
        }
        const stepVal = row.querySelector('.dg-step-val');
        if (stepVal && task.target != null) {
          stepVal.textContent = `${task.progress}/${task.target}`;
        }
        const sub = row.querySelector('.dg-row-sub');
        if (sub && task.target != null) {
          const minsTxt = task.minutes ? formatDurationMinutes(task.minutes) : '';
          const parts = [`${task.target} per day · ${task.progress}/${task.target}`];
          if (minsTxt) parts.push(minsTxt);
          sub.textContent = parts.join(' · ');
        }
      }
    }

    // Update "All done" line in-place
    const existingDoneLine = body.querySelector('.dg-all-done-line');
    const allDone = dayView.assigned > 0 && dayView.remaining === 0;
    if (allDone && !existingDoneLine) {
      const todayStr = getTodayISO();
      const doneText = dateStr === todayStr ? 'All done for today' : `All done for ${formatShortDayMonth(dateStr)}`;
      const div = document.createElement('div');
      div.className = 'dg-all-done-line';
      div.innerHTML = `${iconHtml('sparkles', 15)}<span>${escapeHtml(doneText)}</span>`;
      body.appendChild(div);
      triggerDialogCritterHop();
    } else if (!allDone && existingDoneLine) {
      existingDoneLine.remove();
    }

    patchDialogHeaderInPlace(dateStr);
  }

  function saveComposerTask(dateStr) {
    const title = (uiState.composerInputText || '').trim();
    if (!title) {
      uiState.composeError = 'Please enter a task title.';
      patchComposerMount(dateStr);
      const inp = document.getElementById('dg-compose-input');
      if (inp) inp.focus();
      return;
    }

    const { startDate, endDate, repeat, isMultiDay } = getComposerDatesAndRepeat(dateStr);
    if (uiState.composerRange === 'custom' && endDate < startDate) {
      uiState.composeError = 'End date must be on or after start date.';
      patchComposerMount(dateStr);
      return;
    }

    const target = uiState.composerGoalMode === 'count'
      ? Math.max(1, parseInt(uiState.composerTargetCount, 10) || 1)
      : null;
    if (uiState.composerGoalMode === 'count' && target < 1) {
      uiState.composeError = 'Count target must be at least 1.';
      patchComposerMount(dateStr);
      return;
    }

    saveRecentTitle(title);
    const payload = {
      title: title,
      icon: uiState.composerIcon || 'check-circle',
      repeat: repeat,
      target: target,
      startDate: startDate,
      endDate: repeat === 'once' ? startDate : endDate,
      minutes: uiState.composerMinutes != null ? Number(uiState.composerMinutes) : null,
      skipSundays: isMultiDay ? !uiState.composerIncludeSundays : false,
      subjectId: uiState.composerSubjectId || null
    };

    uiState.suppressChangedRender = true;
    let savedTask = null;
    if (uiState.editingTaskId) {
      savedTask = DailyGoals.updateTask(uiState.editingTaskId, payload);
      showToastMessage('Task updated.');
    } else {
      savedTask = DailyGoals.addTask(payload);
    }
    uiState.suppressChangedRender = false;

    const wasEditing = Boolean(uiState.editingTaskId);
    const wasExpanded = uiState.composerExpanded;
    resetComposerState(dateStr);
    uiState.composerExpanded = wasExpanded && !wasEditing;

    const state = DailyGoals.getAll();
    const dayView = DailyGoals.getDayView(dateStr, state);
    const body = document.getElementById('dg-dialog-body');
    if (body) {
      body.innerHTML = buildDialogBodyHtml(dateStr, dayView, state, savedTask ? savedTask.id : null);
    }
    patchDialogHeaderInPlace(dateStr);
    patchComposerMount(dateStr);
    patchDayCell(dateStr);
    if (repeat !== 'once' && typeof render === 'function' && uiState.lastContainer) {
      const pane = uiState.lastContainer;
      if (pane.classList.contains('active')) {
        const cells = pane.querySelector('.dg-grid');
        if (cells) {
          const dt = parseLocalDate(dateStr);
          if (dt) cells.innerHTML = buildMonthCellsHtml(uiState.viewYear, uiState.viewMonth, isDarkTheme(uiState.lastStore), state, getTodayISO());
        }
      }
    }
    patchSummaryMount();
    triggerDialogCritterHop();

    const inp = document.getElementById('dg-compose-input');
    if (inp) inp.focus();
  }

  function moveItemOrTaskToTomorrow(kind, id, fromDate) {
    const nextDate = addLocalDaysISO(fromDate, 1);
    uiState.suppressChangedRender = true;
    let undoInfo = null;
    if (kind === 'lecture') {
      const stateBefore = DailyGoals.getAll();
      const prev = (stateBefore.items || []).find(it => it && it.id === id);
      if (prev && typeof DailyGoals.addTask === 'function') {
        const lecLabel = prev.lectureNumber != null ? `Lecture ${prev.lectureNumber}` : 'Lecture';
        const created = DailyGoals.addTask({
          title: `${lecLabel} — ${prev.title}`,
          icon: 'play-circle',
          startDate: nextDate,
          endDate: nextDate,
          repeat: 'once',
          minutes: prev.minutes || null,
          subjectId: prev.subjectId || null,
          progressByDate: {}
        });
        undoInfo = { kind: 'copy-tomorrow', createdId: created ? created.id : null, prevDate: fromDate, nextDate: nextDate };
      }
    } else if (kind === 'task') {
      const stateBefore = DailyGoals.getAll();
      const task = (stateBefore.tasks || []).find(t => t && t.id === id);
      if (task && typeof DailyGoals.addTask === 'function') {
        // Keep original task on fromDate untouched (still shown in past day);
        // create an independent unticked copy on nextDate so ticking it next day never ticks fromDate.
        const created = DailyGoals.addTask({
          title: task.title,
          icon: task.icon || 'check-circle',
          startDate: nextDate,
          endDate: nextDate,
          repeat: 'once',
          target: task.target,
          minutes: task.minutes || null,
          subjectId: task.subjectId || null,
          progressByDate: {}
        });
        undoInfo = { kind: 'copy-tomorrow', createdId: created ? created.id : null, prevDate: fromDate, nextDate: nextDate };
      }
    }
    uiState.suppressChangedRender = false;

    if (!undoInfo) return;
    patchDayCell(fromDate);
    patchDayCell(nextDate);
    patchSummaryMount();
    if (uiState.activeModalMode === 'detail' && uiState.activeModalDate === fromDate) {
      const state = DailyGoals.getAll();
      const dayView = DailyGoals.getDayView(fromDate, state);
      const body = document.getElementById('dg-dialog-body');
      if (body) body.innerHTML = buildDialogBodyHtml(fromDate, dayView, state, null);
      patchDialogHeaderInPlace(fromDate);
    }
    showToastMessage('Copied to tomorrow (kept in this day too)', null, undoInfo);
  }

  function undoLastMove() {
    const info = uiState.lastUndoMove;
    if (!info) return;
    uiState.lastUndoMove = null;
    if (info.kind === 'create-plan' && info.planId && typeof DailyGoals.removePlan === 'function') {
      DailyGoals.removePlan(info.planId);
      showToastMessage('Calendar creation undone.', info.subjectId || null);
      return;
    }
    uiState.suppressChangedRender = true;
    if (info.kind === 'copy-tomorrow') {
      if (info.createdId) DailyGoals.removeTask(info.createdId);
    } else if (info.kind === 'lecture' && typeof DailyGoals.moveItem === 'function') {
      DailyGoals.moveItem(info.id, info.prevDate);
    } else if (info.kind === 'task-once') {
      DailyGoals.updateTask(info.id, { startDate: info.prevDate, endDate: info.prevDate });
    } else if (info.kind === 'shift-plan' && info.snapshot && typeof DailyGoals.restorePlanSnapshot === 'function') {
      const prevY = typeof window !== 'undefined' ? window.scrollY : 0;
      DailyGoals.restorePlanSnapshot(info.snapshot);
      if (uiState.lastContainer && uiState.lastStore) render(uiState.lastContainer, uiState.lastStore);
      if (typeof window !== 'undefined' && typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => window.scrollTo(0, prevY));
      }
      if (uiState.activeModalMode === 'detail' && uiState.activeModalDate) {
        const state = DailyGoals.getAll();
        const d = uiState.activeModalDate;
        const body = document.getElementById('dg-dialog-body');
        if (body) body.innerHTML = buildDialogBodyHtml(d, DailyGoals.getDayView(d, state), state, null);
        patchDialogHeaderInPlace(d);
      }
      showToastMessage('Plan shift undone.');
      return;
    } else if (info.kind === 'task-repeat') {
      DailyGoals.updateTask(info.id, { skippedDates: info.prevSkipped });
      if (info.createdId) DailyGoals.removeTask(info.createdId);
    }
    uiState.suppressChangedRender = false;
    patchDayCell(info.prevDate);
    patchDayCell(info.nextDate);
    patchSummaryMount();
    if (uiState.activeModalMode === 'detail' && uiState.activeModalDate) {
      const state = DailyGoals.getAll();
      const d = uiState.activeModalDate;
      const body = document.getElementById('dg-dialog-body');
      if (body) body.innerHTML = buildDialogBodyHtml(d, DailyGoals.getDayView(d, state), state, null);
      patchDialogHeaderInPlace(d);
    }
    showToastMessage('Move undone.');
  }

  function triggerTickHook(el, payload) {
    if (el) {
      el.classList.remove('is-pop');
      void el.offsetWidth;
      el.classList.add('is-pop');
      setTimeout(() => el.classList.remove('is-pop'), 280);
    }
    try {
      if (typeof DailyGoals.onTick === 'function') {
        DailyGoals.onTick(el, payload);
      }
      if (typeof CustomEvent === 'function' && typeof document !== 'undefined') {
        document.dispatchEvent(new CustomEvent('dailygoals:tick', {
          bubbles: true,
          detail: Object.assign({ el: el }, payload || {})
        }));
      }
    } catch (_) {
      // Non-critical hook
    }
  }

  function formatCellAriaLabel(dt, dayView, dayState) {
    const shortDate = `${MONTH_SHORT[dt.getMonth()]} ${dt.getDate()}`;
    const statePart = dayState ? `, ${dayState}` : '';
    return `${shortDate}${statePart}, ${dayView.done} of ${dayView.assigned} tasks done`;
  }

  function patchDayCell(dateStr) {
    const pane = uiState.lastContainer || document.getElementById('pane-daily');
    if (!pane) return;
    const cell = pane.querySelector(`.dg-cell[data-dg-date="${dateStr}"]`);
    if (!cell) return;
    const dt = parseLocalDate(dateStr);
    if (!dt) return;
    const state = DailyGoals.getAll();
    const todayStr = getTodayISO();
    const dayState = getDayState(dateStr, todayStr);
    const dayView = DailyGoals.getDayView(dateStr, state);

    cell.className = buildCellClasses(dateStr, dayView, todayStr);
    cell.setAttribute('data-state', dayState);
    cell.setAttribute('aria-label', formatCellAriaLabel(dt, dayView, dayState));
    cell.innerHTML = renderCellInnerHtml(dateStr, dt, dayView, state, todayStr);
  }

  function prefersReducedMotion() {
    try {
      return Boolean(
        typeof root !== 'undefined' &&
        root.matchMedia &&
        root.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    } catch (_) {
      return false;
    }
  }

  function getSummaryRange() {
    try {
      if (root.sessionStorage) {
        const val = root.sessionStorage.getItem(SUMMARY_RANGE_KEY);
        if (SUMMARY_RANGES.some(r => r.key === val)) return val;
      }
    } catch (_) {
      // Fallback to today
    }
    return 'today';
  }

  function setSummaryRange(rangeKey) {
    const clean = SUMMARY_RANGES.some(r => r.key === rangeKey) ? rangeKey : 'today';
    try {
      if (root.sessionStorage) {
        root.sessionStorage.setItem(SUMMARY_RANGE_KEY, clean);
      }
    } catch (_) {
      // Ignore storage errors
    }
    return clean;
  }

  function pickMotivationalLine(stats, todayStr) {
    let tier = 'zero';
    let offset = 0;
    if (stats.assigned > 0 && stats.percent >= 100) {
      tier = 'full';
      offset = 3;
    } else if (stats.percent >= 50) {
      tier = 'over50';
      offset = 2;
    } else if (stats.percent > 0 || stats.done > 0) {
      tier = 'under50';
      offset = 1;
    }
    const dayNum = Number((todayStr || '').slice(-2)) || 1;
    const pool = MOTIVATIONAL_LINES[tier];
    return pool[(dayNum + offset) % pool.length];
  }

  function buildEmptyCritterSvg() {
    return `
      <svg class="dg-empty-critter" viewBox="0 0 72 60" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M18 36 C18 22 54 22 54 36 C54 46 46 50 36 50 C26 50 18 46 18 36 Z" fill="var(--dg-accent-soft)"/>
        <path d="M24 26 L19 13 C23 14 27 18 29 23"/>
        <path d="M48 26 L53 13 C49 14 45 18 43 23"/>
        <circle cx="30" cy="34" r="1.8" fill="currentColor" stroke="none"/>
        <circle cx="42" cy="34" r="1.8" fill="currentColor" stroke="none"/>
        <path d="M33 39 Q36 42 39 39"/>
        <path d="M26 50 L23 55 M46 50 L49 55"/>
        <path d="M58 18 L60 14 L62 18 L66 20 L62 22 L60 26 L58 22 L54 20 Z" stroke-width="1.4"/>
      </svg>
    `;
  }

  function animateCountUp(el, key, targetVal, suffix) {
    if (!el) return;
    const target = Math.max(0, Math.round(Number(targetVal) || 0));
    const tail = suffix || '';
    if (uiState.animFrames[key]) {
      cancelAnimationFrame(uiState.animFrames[key]);
      uiState.animFrames[key] = null;
    }

    const from = Number(uiState.displayedStats[key] || 0);
    if (prefersReducedMotion() || from === target || typeof requestAnimationFrame !== 'function') {
      uiState.displayedStats[key] = target;
      el.textContent = `${target}${tail}`;
      return;
    }

    const startTs = performance.now();
    const duration = 340;
    function step(now) {
      const p = Math.min(1, (now - startTs) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const cur = Math.round(from + (target - from) * eased);
      el.textContent = `${cur}${tail}`;
      if (p < 1) {
        uiState.animFrames[key] = requestAnimationFrame(step);
      } else {
        uiState.displayedStats[key] = target;
        uiState.animFrames[key] = null;
        el.textContent = `${target}${tail}`;
      }
    }
    uiState.animFrames[key] = requestAnimationFrame(step);
  }

  function buildSegmentedBlocksHtml(stats) {
    const totalItems = Math.max(0, (stats.assigned || 0) + (stats.overdue || 0));
    if (totalItems === 0) {
      return '<div class="dg-block-bar is-empty" aria-hidden="true"><span class="dg-blk is-rem"></span></div>';
    }
    const maxBlocks = 24;
    const perBlock = totalItems > maxBlocks ? Math.ceil(totalItems / maxBlocks) : 1;
    const numBlocks = Math.min(maxBlocks, Math.ceil(totalItems / perBlock));
    const doneBlocks = Math.min(numBlocks, Math.round((stats.done || 0) / perBlock));
    const overBlocks = Math.min(numBlocks - doneBlocks, Math.round((stats.overdue || 0) / perBlock));
    const blocks = [];
    for (let i = 0; i < numBlocks; i++) {
      const cls = i < doneBlocks ? 'is-done' : (i >= numBlocks - overBlocks ? 'is-over' : 'is-rem');
      const delay = `${Math.min(20, i) * 40}ms`;
      blocks.push(`<span class="dg-blk ${cls}" style="animation-delay:${delay}"></span>`);
    }
    const scaleNote = perBlock > 1 ? `<span class="dg-blk-scale">1 block = ${perBlock} items</span>` : '';
    return `<div class="dg-block-bar" aria-hidden="true">${blocks.join('')}</div>${scaleNote}`;
  }

  function buildNextUpRowHtml(state, todayStr) {
    const dv = DailyGoals.getDayView(todayStr, state);
    const subjLookup = buildSubjectNameLookup(state);
    const nextLec = dv.lectureItems.find(it => !it.done);
    const nextTask = !nextLec ? dv.taskItems.find(t => !t.done) : null;

    if (nextLec) {
      const sName = subjLookup[String(nextLec.subjectId)] || '';
      return `
        <div class="dg-next-up-row">
          <button type="button" class="dg-next-tick" data-dg-action="toggle-item" data-dg-item-id="${escapeHtml(nextLec.id)}" data-dg-date="${escapeHtml(todayStr)}" aria-label="Tick ${escapeHtml(nextLec.title)}">${iconHtml('circle', 22)}</button>
          <div class="dg-next-copy">
            <span class="dg-next-title">${escapeHtml(nextLec.title)}</span>
            ${sName ? `<span class="dg-next-sub">${escapeHtml(sName)}</span>` : ''}
          </div>
        </div>
      `;
    }
    if (nextTask) {
      return `
        <div class="dg-next-up-row">
          <button type="button" class="dg-next-tick" data-dg-action="toggle-task" data-dg-task-id="${escapeHtml(nextTask.id)}" data-dg-date="${escapeHtml(todayStr)}" aria-label="Tick ${escapeHtml(nextTask.title)}">${iconHtml('circle', 22)}</button>
          <div class="dg-next-copy">
            <span class="dg-next-title">${escapeHtml(nextTask.title)}</span>
          </div>
        </div>
      `;
    }
    if (dv.assigned > 0 && dv.remaining === 0) {
      return `<div class="dg-next-up-rest">${iconHtml('moon', 16)}<span>Nothing left, enjoy the rest</span></div>`;
    }
    return '';
  }

  function computeSubjectBreakdowns(state, todayStr) {
    const plans = Array.isArray(state.plans) ? state.plans : [];
    const items = Array.isArray(state.items) ? state.items : [];
    const subjectNames = buildSubjectNameLookup(state);

    let mostBehindSubjectId = null;
    let maxBehindScore = -1;

    const rows = plans.map(plan => {
      const planItems = items.filter(it => it && it.planId === plan.id);
      const total = planItems.length;
      const done = planItems.filter(it => Boolean(it.done)).length;
      const expectedByToday = planItems.filter(it => it.date && it.date <= todayStr).length;
      const pastUndone = planItems.filter(it => it.date && it.date < todayStr && !it.done).length;
      const diff = done - expectedByToday;
      const behind = Math.max(0, -diff);
      const score = pastUndone * 1000 + behind;
      if (score > maxBehindScore) {
        maxBehindScore = score;
        mostBehindSubjectId = plan.subjectId;
      }

      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      const dtEnd = parseLocalDate(plan.endDate);
      const dtStart = parseLocalDate(plan.startDate);
      const dtToday = parseLocalDate(todayStr);
      const endLabel = dtEnd ? `${dtEnd.getDate()} ${MONTH_SHORT[dtEnd.getMonth()]} ${dtEnd.getFullYear()}` : (plan.endDate || '');

      const studyDaysCount = (plan.startDate && plan.endDate && typeof DailyGoals.listStudyDays === 'function')
        ? Math.max(1, DailyGoals.listStudyDays(plan.startDate, plan.endDate, plan.skipWeekdays || [0]).length)
        : 1;
      const perDay = total / studyDaysCount;

      let finishEstLabel = '';
      if (diff < 0 && dtStart && dtToday && done > 0 && done < total) {
        const elapsed = Math.max(1, Math.round((dtToday - dtStart) / 86400000) + 1);
        const rate = done / elapsed;
        if (rate > 0) {
          const estDate = addLocalDaysISO(todayStr, Math.ceil((total - done) / rate));
          finishEstLabel = formatShortDayMonth(estDate);
        }
      }

      let paceText = 'On track';
      let paceState = 'ok';
      let paceIcon = 'trending-up';
      if (diff < 0) {
        paceText = `Behind by ${behind}`;
        paceState = 'behind';
        paceIcon = 'trending-down';
      } else if (diff > 0) {
        paceText = `Ahead by ${diff}`;
        paceState = 'ahead';
        paceIcon = 'trending-up';
      }

      return {
        planId: plan.id,
        subjectId: String(plan.subjectId || ''),
        subjectName: subjectNames[String(plan.subjectId)] || plan.subjectName || `Subject ${plan.subjectId}`,
        done: done,
        total: total,
        pct: pct,
        perDay: perDay,
        endLabel: endLabel,
        finishEstLabel: finishEstLabel,
        paceText: paceText,
        paceState: paceState,
        paceIcon: paceIcon
      };
    });

    return {
      rows: rows,
      mostBehindSubjectId: mostBehindSubjectId
    };
  }

  function buildSummaryNuggets(stats, subjectRows, state, todayStr) {
    const nuggets = [];
    const wdCounts = [0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < 56; i++) {
      const d = addLocalDaysISO(todayStr, -i);
      const dv = DailyGoals.getDayView(d, state);
      const dt = parseLocalDate(d);
      if (dt) wdCounts[dt.getDay()] += dv.done;
    }
    const maxWd = Math.max(...wdCounts);
    if (maxWd > 0) {
      const bestIdx = wdCounts.indexOf(maxWd);
      nuggets.push(`Your best day is ${WEEKDAY_FULL[bestIdx]}`);
    }
    for (let i = 0; i < 90; i++) {
      const d = addLocalDaysISO(todayStr, -i);
      const dv = DailyGoals.getDayView(d, state);
      if (dv.assigned > 0 && dv.remaining === 0) {
        nuggets.push(i === 0 ? 'Today is a perfect day' : `${i} day${i === 1 ? '' : 's'} since your last perfect day`);
        break;
      }
    }
    if (stats.totalLecturesDone > 0) {
      nuggets.push(`You've completed ${stats.totalLecturesDone} lecture${stats.totalLecturesDone === 1 ? '' : 's'} through the planner`);
    }
    if (subjectRows && subjectRows.length > 0) {
      const first = subjectRows[0];
      const rem = Math.max(0, first.total - first.done);
      if (rem > 0) {
        nuggets.push(`At 4 lectures a day you'd finish ${first.subjectName} in ${Math.ceil(rem / 4)} days`);
      }
    }
    return nuggets;
  }

  function ensureSummaryTicker(nuggets) {
    if (uiState.tickerTimer) {
      clearInterval(uiState.tickerTimer);
      uiState.tickerTimer = null;
    }
    if (!nuggets || nuggets.length <= 1 || prefersReducedMotion()) return;
    uiState.tickerTimer = setInterval(() => {
      if (uiState.tickerPaused || (typeof document !== 'undefined' && document.hidden)) return;
      const el = document.querySelector('#dg-summary [data-dg-ticker-txt]');
      if (!el) return;
      uiState.tickerIdx = (uiState.tickerIdx + 1) % nuggets.length;
      el.textContent = nuggets[uiState.tickerIdx];
    }, 6000);
  }

  function buildSubjectPlansGridHtml(breakdownRows, stats, todayStr) {
    if (!breakdownRows || breakdownRows.length === 0) {
      return `
        <div class="dg-plans-section">
          <div class="dg-plans-head-row">
            <span class="dg-section-title">Subject plans</span>
            <button type="button" class="dg-ghost-link" data-dg-action="summary-add-plan">${iconHtml('plus', 15)}<span>Add plan</span></button>
          </div>
          <div class="dg-tile dg-plans-empty-tile">
            ${buildEmptyCritterSvg()}
            <div class="dg-plans-empty-copy">
              <div class="dg-plans-empty-title">No plans yet</div>
              <div class="dg-plans-empty-btns">
                <button type="button" class="dg-btn" data-dg-action="empty-go-subject">Plan a subject</button>
                <button type="button" class="dg-btn" data-dg-action="open-add-task" data-dg-date="${escapeHtml(todayStr)}">Add a task</button>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    const curves = (stats && stats.planCurve) || {};
    return `
      <div class="dg-plans-section">
        <div class="dg-plans-head-row">
          <span class="dg-section-title">Subject plans</span>
          <button type="button" class="dg-ghost-link" data-dg-action="summary-add-plan">${iconHtml('plus', 15)}<span>Add plan</span></button>
        </div>
        <div class="dg-plans-grid">
          ${breakdownRows.map(row => {
            const curve = curves[row.planId] || { points: [], todayIdx: -1, total: row.total };
            const burnHtml = (DailyGoals.charts && typeof DailyGoals.charts.buildBurnUpChartSvg === 'function')
              ? DailyGoals.charts.buildBurnUpChartSvg(curve, row.paceState === 'behind')
              : '';
            return `
              <div class="dg-tile dg-plan-tile" data-subject="${escapeHtml(row.subjectId)}" data-dg-plan-id="${escapeHtml(row.planId)}">
                <div class="dg-plan-r1">
                  <span class="dg-plan-subj">
                    <span class="dg-dot" data-subject="${escapeHtml(row.subjectId)}"></span>
                    <span class="dg-plan-name">${escapeHtml(row.subjectName)}</span>
                  </span>
                  <div class="dg-plan-r1-right">
                    <span class="dg-subj-pace is-${row.paceState}">${iconHtml(row.paceIcon, 14)}<span>${escapeHtml(row.paceText)}</span></span>
                    <div class="dg-plan-actions">
                      <button type="button" class="dg-row-action-btn" data-dg-action="open-subject-plan" data-dg-subject-id="${escapeHtml(row.subjectId)}" title="Edit plan" aria-label="Edit ${escapeHtml(row.subjectName)} plan">${iconHtml('calendar', 14)}</button>
                      <button type="button" class="dg-row-action-btn" data-dg-action="summary-rebalance-plan" data-dg-plan-id="${escapeHtml(row.planId)}" title="Rebalance remaining" aria-label="Rebalance ${escapeHtml(row.subjectName)}">${iconHtml('refresh-cw', 14)}</button>
                      <button type="button" class="dg-row-action-btn" data-dg-action="jump-to-subject" data-dg-subject-id="${escapeHtml(row.subjectId)}" title="Open subject page" aria-label="Open ${escapeHtml(row.subjectName)}">${iconHtml('chevron-right', 14)}</button>
                    </div>
                  </div>
                </div>
                <div class="dg-plan-r2">${burnHtml}</div>
                <div class="dg-plan-r3">
                  <span class="tabular">${row.done} / ${row.total} lectures</span>
                  <span>Ends ${escapeHtml(row.endLabel)}</span>
                </div>
                <div class="dg-plan-caption">About ${row.perDay.toFixed(1)} a day.${row.finishEstLabel ? ` At this pace you finish ${escapeHtml(row.finishEstLabel)}` : ''}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function buildHeadlineHtml(stats, range) {
    const unitMap = { today: 'today', week: 'this week', month: 'this month', overall: 'overall' };
    const unit = unitMap[range] || 'today';
    if (stats.assigned === 0) {
      return `<span class="dg-num" data-dg-stat="headline-num">0</span> planned ${unit}`;
    }
    if (stats.remaining === 0) {
      return `All <span class="dg-num" data-dg-stat="headline-num">${stats.done}</span> done`;
    }
    if (range === 'today') {
      return `<span class="dg-num" data-dg-stat="headline-num">${stats.remaining}</span> left today`;
    }
    return `<span class="dg-num" data-dg-stat="headline-num">${stats.done}</span> of ${stats.assigned} done ${unit}`;
  }

  function getHeadlineTargetNum(stats, range) {
    if (stats.assigned === 0) return 0;
    if (stats.remaining === 0) return stats.done;
    if (range === 'today') return stats.remaining;
    return stats.done;
  }

  function buildFourthStatTileData(range, stats, todayStr) {
    const past14 = (stats.byDay || []).filter(d => d && d.date <= todayStr).slice(-14);
    if (range === 'today') {
      if (stats.minutesTotal > 0) {
        return {
          icon: 'timer',
          val: formatDurationMinutes(stats.minutesDone || 0).replace('~', '') || '0m',
          label: `of ${formatDurationMinutes(stats.minutesTotal).replace('~', '')} focus`,
          spark: past14.map(d => d.minutesDone || 0),
          isNum: false
        };
      }
      return {
        icon: 'flame',
        val: stats.streak || 0,
        label: 'Day streak',
        spark: past14.map(d => d.done || 0),
        isNum: true
      };
    }
    if (range === 'week') {
      let best = null;
      (stats.byDay || []).filter(d => d && d.date <= todayStr).slice(-7).forEach(d => {
        if (!best || d.done > best.done) best = d;
      });
      const dt = best && parseLocalDate(best.date);
      return {
        icon: 'trophy',
        val: best && best.done > 0 && dt ? WEEKDAY_SHORT[dt.getDay()] : '—',
        label: best && best.done > 0 ? `Best day (${best.done})` : 'Best day',
        spark: past14.map(d => d.done || 0),
        isNum: false
      };
    }
    if (range === 'month') {
      return {
        icon: 'sparkles',
        val: stats.perfectDays || 0,
        label: 'Perfect days',
        spark: past14.map(d => (d.assigned > 0 && d.done >= d.assigned ? 1 : 0)),
        isNum: true
      };
    }
    return {
      icon: 'book-open',
      val: stats.totalLecturesDone || 0,
      label: 'Lectures done',
      spark: (stats.weeklyDone || []).map(w => w.done || 0),
      isNum: true
    };
  }

  function buildStatTilesRowHtml(range, stats, todayStr) {
    const past14 = (stats.byDay || []).filter(d => d && d.date <= todayStr).slice(-14);
    const assignedSpark = past14.map(d => d.assigned || 0);
    const doneSpark = past14.map(d => d.done || 0);
    const remSpark = past14.map(d => d.remaining || 0);
    const fourth = buildFourthStatTileData(range, stats, todayStr);
    const sparkFn = DailyGoals.charts && typeof DailyGoals.charts.buildSparklineSvg === 'function'
      ? DailyGoals.charts.buildSparklineSvg
      : () => '';

    return `
      <div class="dg-stat-tiles-row">
        <div class="dg-tile dg-stat-tile" title="Total items scheduled in this range">
          <div class="dg-stat-icon-circle">${iconHtml('list', 20)}</div>
          <div class="dg-stat-copy">
            <div class="dg-stat-num tabular" data-dg-stat="assigned">${stats.assigned}</div>
            <div class="dg-stat-lbl">Assigned</div>
          </div>
          ${sparkFn(assignedSpark, 'Assigned 14-day trend')}
        </div>
        <div class="dg-tile dg-stat-tile" title="Completed items in this range">
          <div class="dg-stat-icon-circle">${iconHtml('check-circle', 20)}</div>
          <div class="dg-stat-copy">
            <div class="dg-stat-num tabular" data-dg-stat="done">${stats.done}</div>
            <div class="dg-stat-lbl">Done</div>
          </div>
          ${sparkFn(doneSpark, 'Done 14-day trend')}
        </div>
        <div class="dg-tile dg-stat-tile" title="Remaining items in this range">
          <div class="dg-stat-icon-circle">${iconHtml('hourglass', 20)}</div>
          <div class="dg-stat-copy">
            <div class="dg-stat-num tabular" data-dg-stat="remaining">${stats.remaining}</div>
            <div class="dg-stat-lbl">Remaining</div>
          </div>
          ${sparkFn(remSpark, 'Remaining 14-day trend')}
        </div>
        <div class="dg-tile dg-stat-tile" title="${escapeHtml(fourth.label)}">
          <div class="dg-stat-icon-circle">${iconHtml(fourth.icon, 20)}</div>
          <div class="dg-stat-copy">
            <div class="dg-stat-num tabular">${escapeHtml(String(fourth.val))}</div>
            <div class="dg-stat-lbl">${escapeHtml(fourth.label)}</div>
          </div>
          ${sparkFn(fourth.spark, `${fourth.label} trend`)}
        </div>
      </div>
    `;
  }

  function buildHeroSubtitleLine1(stats) {
    if (!stats || stats.assigned === 0) {
      return 'Nothing planned today. Add a task or a subject calendar.';
    }
    if (stats.remaining === 0) {
      return `All ${stats.done} done today. Nicely finished.`;
    }
    if (stats.done === 0) {
      return `${stats.assigned} item${stats.assigned === 1 ? '' : 's'} planned for today. Tap any day below to see what's on.`;
    }
    return `${stats.done} of ${stats.assigned} done today. Keep the momentum going.`;
  }

  function showGoalAchievedPopup(stats, todayStr) {
    if (typeof document === 'undefined' || !stats || stats.assigned <= 0 || stats.percent < 100) return;
    const key = `${todayStr}:${stats.done}:${stats.assigned}`;
    if (uiState.goalAchievedShownKey === key) return;
    uiState.goalAchievedShownKey = key;

    const prev = document.getElementById('dg-goal-achieved-popup');
    if (prev && prev.parentNode) prev.parentNode.removeChild(prev);

    const wrap = document.createElement('div');
    wrap.id = 'dg-goal-achieved-popup';
    wrap.className = 'dg-goal-popup-backdrop';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'false');
    wrap.setAttribute('aria-label', 'Daily goal achieved');

    const streakPill = stats.streak > 0
      ? `<span class="dg-goal-popup-streak">${iconHtml('flame', 14)}<span>${stats.streak} day streak</span></span>`
      : '';

    wrap.innerHTML = `
      <div class="dg-goal-popup">
        <button type="button" class="dg-goal-popup-close" aria-label="Dismiss goal achieved popup">${SVG_CLOSE}</button>
        <div class="dg-goal-popup-art" aria-hidden="true">
          <svg viewBox="0 0 64 64" fill="none" stroke="var(--dg-accent, var(--home-pri, #0d9488))" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle class="dg-goal-ring-outer" cx="32" cy="32" r="24" opacity="0.28"/>
            <circle cx="32" cy="32" r="16" opacity="0.58"/>
            <circle cx="32" cy="32" r="8" opacity="0.88"/>
            <circle cx="32" cy="32" r="3" fill="var(--dg-accent, var(--home-pri, #0d9488))" stroke="none"/>
            <line x1="10" y1="32" x2="29" y2="32" stroke-width="2"/>
            <polygon points="31,32 25,29 25,35" fill="var(--dg-accent, var(--home-pri, #0d9488))" stroke="none"/>
          </svg>
        </div>
        <div class="dg-goal-popup-eyebrow">DAILY GOAL COMPLETE</div>
        <h3 class="dg-goal-popup-title">Goal Achieved!</h3>
        <p class="dg-goal-popup-sub">All ${stats.done} of ${stats.assigned} items completed today — target hit.</p>
        ${streakPill}
        <button type="button" class="dg-goal-popup-cta">Keep going</button>
      </div>
    `;

    let dismissTimer = null;
    const dismiss = () => {
      if (dismissTimer) clearTimeout(dismissTimer);
      wrap.classList.remove('is-visible');
      setTimeout(() => {
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      }, 200);
    };

    const closeBtn = wrap.querySelector('.dg-goal-popup-close');
    const ctaBtn = wrap.querySelector('.dg-goal-popup-cta');
    if (closeBtn) closeBtn.addEventListener('click', dismiss);
    if (ctaBtn) ctaBtn.addEventListener('click', dismiss);
    wrap.addEventListener('click', (e) => {
      if (e.target === wrap) dismiss();
    });

    const delay = prefersReducedMotion() ? 0 : 320;
    setTimeout(() => {
      document.body.appendChild(wrap);
      requestAnimationFrame(() => wrap.classList.add('is-visible'));
      dismissTimer = setTimeout(dismiss, 6000);
    }, delay);
  }

  function renderSummary(containerArg, store) {
    const container = containerArg || (typeof document !== 'undefined' ? document.getElementById('dg-summary') : null);
    if (!container) return;

    const todayStr = getTodayISO();
    const stats = DailyGoals.getStats('today', todayStr);
    if (typeof DailyGoals.getDayView === 'function') {
      DailyGoals.getDayView(todayStr);
    }

    const justTicked = Boolean(uiState.summaryJustTicked);
    const prevPct = uiState.prevTodayPercent;
    const hitGoalNow = stats.assigned > 0 && stats.percent >= 100 && (justTicked || (prevPct !== null && prevPct < 100));
    uiState.prevTodayPercent = stats.percent;

    const justTickedOrHit = justTicked || hitGoalNow;
    const line1Text = buildHeroSubtitleLine1(stats);
    const overdueCount = Number(stats.overdue || 0);
    const artHtml = (DailyGoals.critters && typeof DailyGoals.critters.buildHeroIllustrationHtml === 'function')
      ? DailyGoals.critters.buildHeroIllustrationHtml(stats.percent, justTickedOrHit)
      : '';
    uiState.summaryJustTicked = false;

    const existingCard = container.querySelector('.dg-hero-card');
    if (existingCard && uiState.summaryMode === 'hero') {
      const l1 = existingCard.querySelector('[data-dg-hero-line1]');
      if (l1) l1.textContent = line1Text;

      const progVal = existingCard.querySelector('[data-dg-hero-prog]');
      if (progVal) progVal.textContent = `${stats.done} / ${stats.assigned}`;

      const overSpan = existingCard.querySelector('[data-dg-hero-overdue]');
      if (overSpan) {
        overSpan.hidden = overdueCount <= 0;
        overSpan.textContent = overdueCount > 0 ? ` · ${overdueCount} overdue` : '';
      }

      const pctPill = existingCard.querySelector('[data-dg-hero-pct-pill]');
      if (pctPill) pctPill.textContent = `Progress: ${stats.percent}%`;

      const catchSlot = existingCard.querySelector('[data-dg-hero-catchup-slot]');
      if (catchSlot) {
        catchSlot.innerHTML = overdueCount > 0
          ? `<button type="button" class="dg-hero-btn dg-hero-btn-ghost" data-dg-action="summary-catchup">${iconHtml('alert-triangle', 15)}<span>Catch up</span></button>`
          : '';
      }

      const artSlot = existingCard.querySelector('[data-dg-hero-art]');
      if (artSlot) {
        if (artSlot.querySelector('.dg-dance-stage')) {
          if (DailyGoals.critters && typeof DailyGoals.critters.onDanceTick === 'function') {
            DailyGoals.critters.onDanceTick(artSlot, justTickedOrHit);
          }
        } else {
          artSlot.innerHTML = artHtml;
          if (DailyGoals.critters && typeof DailyGoals.critters.mountHeroDance === 'function') {
            DailyGoals.critters.mountHeroDance(artSlot);
          }
        }
      }
      if (hitGoalNow) {
        if (DailyGoals.critters && typeof DailyGoals.critters.celebrateSummaryMilestone === 'function') {
          DailyGoals.critters.celebrateSummaryMilestone(existingCard);
        }
        showGoalAchievedPopup(stats, todayStr);
      }
      return;
    }

    uiState.summaryMode = 'hero';
    container.innerHTML = `
      <section class="dg-hero-card" aria-label="Your Daily Study Plan">
        <div class="dg-hero-bg-symbols" aria-hidden="true">
          <span class="dg-bg-sym s1">${iconHtml('check-circle', 22)}</span>
          <span class="dg-bg-sym s2">${iconHtml('calendar', 20)}</span>
          <span class="dg-bg-sym s3">${iconHtml('flame', 20)}</span>
          <span class="dg-bg-sym s4">${iconHtml('target', 22)}</span>
          <span class="dg-bg-sym s5">${iconHtml('clock', 19)}</span>
          <span class="dg-bg-sym s6">${iconHtml('book-open', 20)}</span>
          <span class="dg-bg-sym s7">${iconHtml('sparkles', 19)}</span>
        </div>

        <div class="dg-hero-grid">
          <div class="dg-hero-copy">
            <div class="dg-hero-eyebrow">
              <span class="dg-eyebrow-dot" aria-hidden="true"></span>
              <span>DAILY GOALS · STUDY PLANNER</span>
            </div>
            <h1 class="dg-hero-title">Your Daily Study Plan</h1>
            <p class="dg-hero-sub">
              <span data-dg-hero-line1>${escapeHtml(line1Text)}</span><br>
              <span>Today's progress: <strong data-dg-hero-prog>${stats.done} / ${stats.assigned}</strong><span class="dg-hero-overdue" data-dg-hero-overdue${overdueCount > 0 ? '' : ' hidden'}>${overdueCount > 0 ? ` · ${overdueCount} overdue` : ''}</span></span>
            </p>

            <div class="dg-hero-actions">
              <button type="button" class="dg-hero-btn dg-hero-btn-primary" data-dg-action="open-add-task" data-dg-date="${escapeHtml(todayStr)}">
                ${iconHtml('plus', 15)}<span>Add task</span>
              </button>
              <button type="button" class="dg-hero-btn dg-hero-btn-ghost" data-dg-action="summary-jump-today">
                ${iconHtml('target', 15)}<span>Today</span>
              </button>
              <button type="button" class="dg-hero-btn dg-hero-btn-ghost" data-dg-action="empty-go-subject">
                ${iconHtml('calendar', 15)}<span>Plan a subject</span>
              </button>
              <button type="button" class="dg-hero-btn dg-hero-btn-ghost" data-dg-action="open-revision-plan">
                ${iconHtml('refresh-cw', 15)}<span>Plan revision</span>
              </button>
              <button type="button" class="dg-hero-btn dg-hero-btn-ghost" data-dg-action="open-today-progress" aria-live="polite" title="Open today's tasks &amp; progress">
                ${iconHtml('circle', 14)}<span data-dg-hero-pct-pill>Progress: ${stats.percent}%</span>
              </button>
              <span data-dg-hero-catchup-slot>
                ${overdueCount > 0 ? `<button type="button" class="dg-hero-btn dg-hero-btn-ghost" data-dg-action="summary-catchup">${iconHtml('alert-triangle', 15)}<span>Catch up</span></button>` : ''}
              </span>
            </div>
          </div>

          <div class="dg-hero-art" data-dg-hero-art aria-hidden="true">
            ${artHtml}
          </div>
        </div>
      </section>
    `;
    const newArtSlot = container.querySelector('[data-dg-hero-art]');
    if (newArtSlot && DailyGoals.critters && typeof DailyGoals.critters.mountHeroDance === 'function') {
      DailyGoals.critters.mountHeroDance(newArtSlot);
    }
    if (hitGoalNow) {
      const cardEl = container.querySelector('.dg-hero-card');
      if (cardEl && DailyGoals.critters && typeof DailyGoals.critters.celebrateSummaryMilestone === 'function') {
        DailyGoals.critters.celebrateSummaryMilestone(cardEl);
      }
      showGoalAchievedPopup(stats, todayStr);
    }
  }

  function patchSummaryMount() {
    const summaryEl = document.getElementById('dg-summary');
    if (summaryEl && typeof DailyGoals.renderSummary === 'function') {
      DailyGoals.renderSummary(summaryEl, uiState.lastStore);
    }
  }

  function patchDayModal(dateStr, focusedKey) {
    const modalContainer = document.getElementById('modal-container');
    if (!modalContainer || uiState.activeModalMode !== 'detail') return;
    const body = document.getElementById('dg-dialog-body');
    const prevScrollTop = body ? body.scrollTop : 0;

    modalContainer.innerHTML = buildUnifiedDayDialogHtml(dateStr);
    const nextBody = document.getElementById('dg-dialog-body');
    if (nextBody) nextBody.scrollTop = prevScrollTop;

    if (focusedKey) {
      const target = modalContainer.querySelector(focusedKey);
      if (target) target.focus({ preventScroll: true });
    }
  }

  function bindGlobalEventsOnce() {
    if (uiState.listenersBound || typeof document === 'undefined') return;
    uiState.listenersBound = true;

    // Cursor-tracking spotlight matching Home .prep-card glow
    document.addEventListener('mousemove', (e) => {
      const card = e.target && e.target.closest ? e.target.closest('#pane-daily .dg-cell, #pane-daily .dg-sum-card') : null;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = (((e.clientX - rect.left) / (rect.width || 1)) * 100).toFixed(1) + '%';
      const y = (((e.clientY - rect.top) / (rect.height || 1)) * 100).toFixed(1) + '%';
      card.style.setProperty('--mx', x);
      card.style.setProperty('--my', y);
    });

    // Delegated clicks for #pane-daily & Daily Goals modals
    document.addEventListener('click', (e) => {
      // Close icon picker / subject menu on outside click inside dialog
      if (uiState.activeModalMode === 'detail' && (uiState.iconPickerOpen || uiState.subjectMenuOpen)) {
        const inPicker = e.target && e.target.closest && e.target.closest('.dg-icon-picker-wrap');
        const inSubj = e.target && e.target.closest && e.target.closest('.dg-subject-menu-wrap');
        if (!inPicker && uiState.iconPickerOpen) {
          uiState.iconPickerOpen = false;
          patchComposerMount(uiState.activeModalDate);
        }
        if (!inSubj && uiState.subjectMenuOpen) {
          uiState.subjectMenuOpen = false;
          patchComposerMount(uiState.activeModalDate);
        }
      }

      // Clear modal tracking state when shared modal backdrop/close closes a modal
      if (e.target && e.target.classList && e.target.classList.contains('modal-backdrop')) {
        closeDailyModal();
        return;
      }

      const closeTrigger = e.target && e.target.closest ? e.target.closest('[data-action="close-modal"], [data-dg-action="close-modal"]') : null;
      if (closeTrigger) {
        closeDailyModal();
        return;
      }

      const actionEl = e.target && e.target.closest ? e.target.closest('[data-dg-action]') : null;
      if (actionEl) {
        const action = actionEl.getAttribute('data-dg-action');
        const curDate = uiState.activeModalDate || getTodayISO();

        if (action === 'prev-month') {
          uiState.viewMonth -= 1;
          if (uiState.viewMonth < 0) {
            uiState.viewMonth = 11;
            uiState.viewYear -= 1;
          }
          uiState.slideDir = 'prev';
          patchCalendarGridInPlace(uiState.lastStore, uiState.lastContainer || document.getElementById('pane-daily'));
          return;
        }

        if (action === 'next-month') {
          uiState.viewMonth += 1;
          if (uiState.viewMonth > 11) {
            uiState.viewMonth = 0;
            uiState.viewYear += 1;
          }
          uiState.slideDir = 'next';
          patchCalendarGridInPlace(uiState.lastStore, uiState.lastContainer || document.getElementById('pane-daily'));
          return;
        }

        if (action === 'go-today') {
          const todayDt = parseLocalDate(getTodayISO()) || new Date();
          uiState.viewYear = todayDt.getFullYear();
          uiState.viewMonth = todayDt.getMonth();
          uiState.slideDir = null;
          patchCalendarGridInPlace(uiState.lastStore, uiState.lastContainer || document.getElementById('pane-daily'));
          return;
        }

        if (action === 'export-json') {
          try {
            const dataStr = DailyGoals.exportJSON();
            const blob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `daily_goals_${getTodayISO()}.json`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            showToastMessage('Daily goals exported.');
          } catch (_) {
            showToastMessage('Could not export daily goals.');
          }
          return;
        }

        if (action === 'import-json') {
          const inp = document.getElementById('dg-import-file');
          if (inp) {
            inp.value = '';
            inp.click();
          }
          return;
        }

        if (action === 'set-summary-range') {
          const range = actionEl.getAttribute('data-dg-range');
          setSummaryRange(range);
          patchSummaryMount();
          return;
        }

        if (action === 'rebalance-most-behind') {
          const subjId = actionEl.getAttribute('data-dg-subject-id');
          if (subjId) openPlanModal(subjId);
          return;
        }

        if (action === 'empty-go-subject') {
          openSubjectPickerModal();
          return;
        }

        if (action === 'pick-subject-plan') {
          const subjectId = actionEl.getAttribute('data-dg-subject-id');
          if (subjectId) openPlanModal(subjectId);
          return;
        }

        if (action === 'open-subject-plan') {
          const subjectId = actionEl.getAttribute('data-dg-subject-id');
          if (subjectId) openPlanModal(subjectId);
          return;
        }

        if (action === 'toggle-skip-day') {
          const pm = uiState.planModal;
          if (!pm) return;
          const dow = Number(actionEl.getAttribute('data-dg-weekday'));
          if (pm.skipWeekdays.has(dow)) pm.skipWeekdays.delete(dow);
          else pm.skipWeekdays.add(dow);
          updatePlanModalSections({ refreshRest: true });
          return;
        }

        if (action === 'plan-duration') {
          const pm = uiState.planModal;
          if (!pm) return;
          const dur = actionEl.getAttribute('data-dg-dur') || '60';
          pm.durationPreset = dur;
          if (dur === '30' || dur === '60' || dur === '90') {
            pm.endDate = addLocalDaysISO(pm.startDate, Number(dur));
          } else if (dur === 'exam') {
            const examDate = getFutureExamDateISO();
            if (examDate) pm.endDate = addLocalDaysISO(examDate, -1);
          }
          pm.startMenuOpen = false;
          updatePlanModalSections({ refreshDuration: true });
          return;
        }

        if (action === 'plan-toggle-start-menu') {
          const pm = uiState.planModal;
          if (!pm) return;
          pm.startMenuOpen = !pm.startMenuOpen;
          pm.skipCalOpen = false;
          updatePlanModalSections({ refreshDuration: true, refreshRest: true });
          return;
        }

        if (action === 'plan-pick-start') {
          const pm = uiState.planModal;
          if (!pm) return;
          const preset = actionEl.getAttribute('data-dg-start-preset');
          const todayStr = getTodayISO();
          pm.startMenuOpen = false;
          if (preset === 'custom') {
            pm.startCustomOpen = true;
            updatePlanModalSections({ refreshDuration: true });
            const inp = document.getElementById('dg-plan-start-inline') || document.getElementById('dg-plan-start');
            if (inp) inp.focus();
            return;
          }
          pm.startCustomOpen = false;
          if (preset === 'today') pm.startDate = todayStr;
          else if (preset === 'tomorrow') pm.startDate = addLocalDaysISO(todayStr, 1);
          else if (preset === 'next-mon') pm.startDate = getNextMondayISO(todayStr);
          if (pm.durationPreset === '30' || pm.durationPreset === '60' || pm.durationPreset === '90') {
            pm.endDate = addLocalDaysISO(pm.startDate, Number(pm.durationPreset));
          }
          pm.skipCalMonth = pm.startDate.slice(0, 7);
          updatePlanModalSections({ refreshDuration: true });
          return;
        }

        if (action === 'plan-set-dist-by') {
          const pm = uiState.planModal;
          if (!pm) return;
          const val = actionEl.getAttribute('data-val');
          pm.distBy = val === 'lectures' ? 'lectures' : 'hours';
          updatePlanModalSections({ refreshDuration: true });
          return;
        }

        if (action === 'plan-toggle-pace') {
          const pm = uiState.planModal;
          if (!pm) return;
          pm.mode = pm.mode === 'pace' ? 'dates' : 'pace';
          pm.startMenuOpen = false;
          pm.skipCalOpen = false;
          updatePlanModalSections({ refreshDuration: true, refreshRest: true });
          return;
        }

        if (action === 'plan-pace-step') {
          const pm = uiState.planModal;
          if (!pm) return;
          const delta = Number(actionEl.getAttribute('data-dg-step')) || 0;
          if (pm.distBy === 'hours') {
            pm.hoursPerDay = Math.max(1, Math.min(12, Math.round((Number(pm.hoursPerDay || 4) + delta) * 2) / 2));
            const numEl = document.getElementById('dg-plan-pace-input');
            if (numEl) numEl.value = String(pm.hoursPerDay);
          } else {
            pm.perDay = Math.max(1, Math.min(12, Number(pm.perDay || 4) + delta));
            const numEl = document.getElementById('dg-plan-pace-input');
            if (numEl) numEl.value = String(pm.perDay);
          }
          updatePlanModalSections({ refreshDuration: true });
          return;
        }

        if (action === 'plan-toggle-skip-cal') {
          const pm = uiState.planModal;
          if (!pm) return;
          pm.skipCalOpen = !pm.skipCalOpen;
          pm.startMenuOpen = false;
          updatePlanModalSections({ refreshRest: true, refreshDuration: true });
          return;
        }

        if (action === 'plan-skip-cal-prev' || action === 'plan-skip-cal-next') {
          const pm = uiState.planModal;
          if (!pm) return;
          const parts = (pm.skipCalMonth || pm.startDate.slice(0, 7)).split('-').map(Number);
          const dt = new Date(parts[0], (parts[1] || 1) - 1 + (action === 'plan-skip-cal-next' ? 1 : -1), 1);
          pm.skipCalMonth = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
          updatePlanModalSections({ refreshRest: true });
          return;
        }

        if (action === 'plan-toggle-skip-date') {
          const pm = uiState.planModal;
          if (!pm) return;
          const d = actionEl.getAttribute('data-dg-date');
          if (!d) return;
          if (pm.skipDates.has(d)) pm.skipDates.delete(d);
          else pm.skipDates.add(d);
          updatePlanModalSections({ refreshRest: true });
          return;
        }

        if (action === 'plan-remove-skip-date') {
          const pm = uiState.planModal;
          if (!pm) return;
          const d = actionEl.getAttribute('data-dg-date');
          if (d) pm.skipDates.delete(d);
          updatePlanModalSections({ refreshRest: true });
          return;
        }

        if (action === 'plan-toggle-switch') {
          const pm = uiState.planModal;
          if (!pm) return;
          const opt = actionEl.getAttribute('data-dg-opt');
          if (opt === 'skipCompleted') pm.skipCompleted = !pm.skipCompleted;
          else if (opt === 'lighterWeekends') pm.lighterWeekends = !pm.lighterWeekends;
          updatePlanModalSections({ refreshOptions: true, refreshDuration: pm.mode === 'pace' });
          return;
        }

        if (action === 'plan-toggle-see-all') {
          const pm = uiState.planModal;
          if (!pm) return;
          pm.showAllDays = !pm.showAllDays;
          updatePlanModalSections({});
          return;
        }

        if (action === 'plan-rebalance') {
          const planId = actionEl.getAttribute('data-dg-plan-id');
          if (!planId) return;
          const subjName = resolveSubjectCleanName(uiState.planningSubject);
          DailyGoals.rebalancePlan(planId, getTodayISO());
          closeDailyModal();
          showToastMessage(`Remaining lectures rebalanced for ${subjName}.`, uiState.planningSubject?.id);
          return;
        }

        if (action === 'plan-remove') {
          const planId = actionEl.getAttribute('data-dg-plan-id');
          if (!planId) return;
          const subj = uiState.planningSubject;
          const subjName = resolveSubjectCleanName(subj);
          const doRemovePlan = () => {
            DailyGoals.removePlan(planId);
            closeDailyModal();
            showToastMessage(`Calendar removed for ${subjName}.`, subj?.id);
          };
          if (root.GateDialog && typeof root.GateDialog.confirm === 'function') {
            root.GateDialog.confirm(`Remove study calendar for ${subjName}? Main tracker progress will not be changed.`, { title: 'Remove Study Calendar', confirmText: 'Remove', danger: true, subjectId: subj?.id }).then((ok) => { if (ok) doRemovePlan(); });
          } else {
            doRemovePlan();
          }
          return;
        }

        if (action === 'open-revision-plan') {
          openRevisionPlanModal();
          return;
        }

        if (action === 'open-add-task') {
          openDayDetail(actionEl.getAttribute('data-dg-date') || getTodayISO(), {
            expandComposer: true,
            returnFocusEl: actionEl
          });
          return;
        }

        // Unified dialog navigation
        if (action === 'dialog-prev-day') {
          navigateDialogToDate(addLocalDaysISO(curDate, -1), -1);
          return;
        }
        if (action === 'dialog-next-day') {
          navigateDialogToDate(addLocalDaysISO(curDate, 1), 1);
          return;
        }
        if (action === 'dialog-today') {
          const t = getTodayISO();
          navigateDialogToDate(t, t > curDate ? 1 : -1);
          return;
        }

        // Unified dialog inline composer actions
        if (action === 'toggle-tray') {
          uiState.composerExpanded = !uiState.composerExpanded;
          uiState.iconPickerOpen = false;
          uiState.subjectMenuOpen = false;
          patchComposerMount(curDate);
          return;
        }

        if (action === 'toggle-icon-picker') {
          uiState.iconPickerOpen = !uiState.iconPickerOpen;
          uiState.subjectMenuOpen = false;
          patchComposerMount(curDate);
          return;
        }

        if (action === 'pick-icon') {
          uiState.composerIcon = actionEl.getAttribute('data-dg-icon') || 'check-circle';
          uiState.iconPickerOpen = false;
          patchComposerMount(curDate);
          return;
        }

        if (action === 'toggle-subject-menu') {
          uiState.subjectMenuOpen = !uiState.subjectMenuOpen;
          uiState.iconPickerOpen = false;
          patchComposerMount(curDate);
          return;
        }

        if (action === 'compose-subject-pick') {
          const val = actionEl.getAttribute('data-dg-subject-id') || null;
          uiState.composerSubjectId = val;
          uiState.subjectMenuOpen = false;
          patchComposerMount(curDate);
          return;
        }

        if (action === 'compose-range') {
          const val = actionEl.getAttribute('data-dg-val') || 'day';
          uiState.composerRange = val;
          if (val === 'custom') {
            uiState.composerCustomStart = uiState.composerCustomStart || curDate;
            uiState.composerCustomEnd = uiState.composerCustomEnd || addLocalDaysISO(curDate, 6);
          }
          uiState.composeError = '';
          patchComposerMount(curDate);
          return;
        }

        if (action === 'compose-repeat') {
          uiState.composerRepeatMode = actionEl.getAttribute('data-dg-val') || 'daily';
          patchComposerMount(curDate);
          return;
        }

        if (action === 'compose-goal') {
          uiState.composerGoalMode = actionEl.getAttribute('data-dg-val') || 'tick';
          patchComposerMount(curDate);
          return;
        }

        if (action === 'compose-target-step') {
          const delta = Number(actionEl.getAttribute('data-dg-delta') || 0);
          uiState.composerTargetCount = Math.max(1, (Number(uiState.composerTargetCount) || 2) + delta);
          patchComposerMount(curDate);
          return;
        }

        if (action === 'compose-time-chip') {
          const mins = Number(actionEl.getAttribute('data-dg-minutes') || 0);
          uiState.composerMinutes = uiState.composerMinutes === mins ? null : mins;
          patchComposerMount(curDate);
          return;
        }

        if (action === 'apply-suggestion') {
          uiState.composerInputText = actionEl.getAttribute('data-dg-title') || '';
          uiState.composerIcon = actionEl.getAttribute('data-dg-icon') || 'check-circle';
          const tgt = actionEl.getAttribute('data-dg-target');
          const mins = actionEl.getAttribute('data-dg-minutes');
          if (tgt) {
            uiState.composerGoalMode = 'count';
            uiState.composerTargetCount = Math.max(1, parseInt(tgt, 10));
          } else {
            uiState.composerGoalMode = 'tick';
          }
          uiState.composerMinutes = mins ? parseInt(mins, 10) : null;
          uiState.composerExpanded = true;
          uiState.composeError = '';
          patchComposerMount(curDate);
          const inp = document.getElementById('dg-compose-input');
          if (inp) inp.focus();
          return;
        }

        if (action === 'apply-smart-chip') {
          const smart = computeSmartParse(uiState.composerInputText, curDate);
          if (smart && smart.patch) {
            if (smart.patch.goalMode) uiState.composerGoalMode = smart.patch.goalMode;
            if (smart.patch.targetCount) uiState.composerTargetCount = smart.patch.targetCount;
            if (smart.patch.range) uiState.composerRange = smart.patch.range;
            if (smart.patch.repeatMode) uiState.composerRepeatMode = smart.patch.repeatMode;
            if (smart.patch.customStart) uiState.composerCustomStart = smart.patch.customStart;
            if (smart.patch.customEnd) uiState.composerCustomEnd = smart.patch.customEnd;
            uiState.composerExpanded = true;
            uiState.smartParseDismissedText = uiState.composerInputText.trim();
            patchComposerMount(curDate);
          }
          return;
        }

        if (action === 'dismiss-smart-chip') {
          uiState.smartParseDismissedText = (uiState.composerInputText || '').trim();
          patchComposerMount(curDate);
          return;
        }

        if (action === 'save-compose') {
          saveComposerTask(curDate);
          return;
        }

        if (action === 'cancel-edit-inline') {
          resetComposerState(curDate);
          patchComposerMount(curDate);
          const inp = document.getElementById('dg-compose-input');
          if (inp) inp.focus();
          return;
        }

        if (action === 'edit-task-inline' || action === 'edit-task') {
          const taskId = actionEl.getAttribute('data-dg-task-id');
          const dateStr = actionEl.getAttribute('data-dg-date') || curDate;
          if (taskId) openEditTaskModal(taskId, dateStr);
          return;
        }

        if (action === 'clear-shift-locks') {
          if (typeof DailyGoals.clearShiftLocks === 'function') {
            DailyGoals.clearShiftLocks();
            if (uiState.activeModalMode === 'detail' && uiState.activeModalDate) {
              const stNow = DailyGoals.getAll();
              const d = uiState.activeModalDate;
              const body = document.getElementById('dg-dialog-body');
              if (body) body.innerHTML = buildDialogBodyHtml(d, DailyGoals.getDayView(d, stNow), stNow, null);
              patchDialogHeaderInPlace(d);
            }
            showToastMessage('All shift locks cleared.');
          }
          return;
        }

        if (action === 'shift-plan-day') {
          const dir = Number(actionEl.getAttribute('data-dg-dir')) < 0 ? -1 : 1;
          const dateStr = actionEl.getAttribute('data-dg-date') || curDate;
          if (dateStr && typeof DailyGoals.shiftPlanFromDate === 'function') {
            const prevY = typeof window !== 'undefined' ? window.scrollY : 0;
            const res = DailyGoals.shiftPlanFromDate(dateStr, dir);
            if (res && res.blocked) {
              showToastMessage(`Already shifted 1 day ${dir > 0 ? 'ahead' : 'back'} from ${formatShortDayMonth(dateStr)}.`);
              return;
            }
            if (uiState.lastContainer && uiState.lastStore) render(uiState.lastContainer, uiState.lastStore);
            if (typeof window !== 'undefined' && typeof requestAnimationFrame === 'function') {
              requestAnimationFrame(() => window.scrollTo(0, prevY));
            }
            if (uiState.activeModalMode === 'detail' && uiState.activeModalDate) {
              const stNow = DailyGoals.getAll();
              const d = uiState.activeModalDate;
              const body = document.getElementById('dg-dialog-body');
              if (body) body.innerHTML = buildDialogBodyHtml(d, DailyGoals.getDayView(d, stNow), stNow, null);
              patchDialogHeaderInPlace(d);
            }
            const msg = dir > 0
              ? `Shifted plan 1 study day ahead from ${formatShortDayMonth(dateStr)} (kept ${formatShortDayMonth(dateStr)} as is).`
              : `Shifted plan 1 study day back from ${formatShortDayMonth(dateStr)}.`;
            showToastMessage(msg, null, { kind: 'shift-plan', snapshot: res && res.snapshot });
          }
          return;
        }

        if (action === 'move-to-tomorrow') {
          const kind = actionEl.getAttribute('data-dg-kind');
          const id = kind === 'lecture'
            ? actionEl.getAttribute('data-dg-item-id')
            : actionEl.getAttribute('data-dg-task-id');
          const dateStr = actionEl.getAttribute('data-dg-date') || curDate;
          if (kind && id) moveItemOrTaskToTomorrow(kind, id, dateStr);
          return;
        }

        if (action === 'undo-move') {
          const toast = actionEl.closest('.toast');
          if (toast) toast.remove();
          undoLastMove();
          return;
        }

        if (action === 'toggle-lecture-picker') {
          uiState.lecturePickerOpen = !uiState.lecturePickerOpen;
          if (uiState.lecturePickerOpen) uiState.composerExpanded = false;
          patchComposerMount(curDate);
          return;
        }

        if (action === 'add-picked-lecture') {
          const targetDate = actionEl.getAttribute('data-dg-date') || curDate;
          if (!targetDate) return;
          const subSel = document.getElementById('dg-lec-subject');
          const chapSel = document.getElementById('dg-lec-chapter');
          const lecSel = document.getElementById('dg-lec-item');
          const markDoneEl = document.getElementById('dg-lec-mark-done');
          const subId = subSel ? subSel.value : '';
          const chapIdx = chapSel ? Number(chapSel.value) : 0;
          const lecId = lecSel ? lecSel.value : '';
          const rawCourses = (uiState.lastStore && Array.isArray(uiState.lastStore.courses) && uiState.lastStore.courses.length > 0)
            ? uiState.lastStore.courses
            : ((typeof window !== 'undefined' && window.COURSE_DATA && Array.isArray(window.COURSE_DATA.courses)) ? window.COURSE_DATA.courses : []);
          const course = rawCourses.find(c => String(c.id) === String(subId));
          const chap = course && course.chapters ? course.chapters[chapIdx] : null;
          const vidMap = new Map(((course && course.videos) || []).map(v => [String(v.id), v]));
          const lec = vidMap.get(String(lecId)) || (chap && (chap.videos || chap.lectures || []).find(v => String(v.id) === String(lecId)));
          if (!lec || typeof DailyGoals.addTask !== 'function') return;
          const mins = lec.duration_in_secs ? Math.max(1, Math.round(lec.duration_in_secs / 60)) : null;
          const isDone = markDoneEl ? Boolean(markDoneEl.checked) : false;
          uiState.suppressChangedRender = true;
          DailyGoals.addTask({
            title: lec.title,
            icon: 'play-circle',
            subjectId: course ? String(course.id) : null,
            minutes: mins,
            repeat: 'once',
            startDate: targetDate,
            endDate: targetDate,
            progressByDate: isDone ? { [targetDate]: true } : {}
          });
          uiState.suppressChangedRender = false;
          uiState.lecturePickerOpen = false;
          patchDayCell(targetDate);
          patchSummaryMount();
          const st = DailyGoals.getAll();
          const body = document.getElementById('dg-dialog-body');
          if (body) body.innerHTML = buildDialogBodyHtml(targetDate, DailyGoals.getDayView(targetDate, st), st, null);
          patchDialogHeaderInPlace(targetDate);
          patchComposerMount(targetDate);
          showToastMessage(`Added "${lec.title}" to ${formatShortDayMonth(targetDate)}.`, course ? String(course.id) : null);
          return;
        }

        if (action === 'toggle-item') {
          const itemId = actionEl.getAttribute('data-dg-item-id');
          const dateStr = actionEl.getAttribute('data-dg-date') || curDate;
          const todayStr = getTodayISO();
          uiState.suppressChangedRender = true;
          const updated = DailyGoals.toggleItem(itemId);
          let copiedToday = false;
          if (updated && updated.done && dateStr !== todayStr && typeof DailyGoals.addTask === 'function') {
            const lecLabel = updated.lectureNumber != null ? `Lecture ${updated.lectureNumber}` : 'Lecture';
            const copyTitle = `${lecLabel} — ${updated.title}`;
            const existingToday = (DailyGoals.getAll().tasks || []).some(t =>
              t && t.startDate === todayStr && t.endDate === todayStr && t.title === copyTitle
              && t.progressByDate && t.progressByDate[todayStr] === true
            );
            if (!existingToday) {
              DailyGoals.addTask({
                title: copyTitle,
                icon: 'play-circle',
                subjectId: updated.subjectId || null,
                minutes: updated.minutes || null,
                repeat: 'once',
                startDate: todayStr,
                endDate: todayStr,
                progressByDate: { [todayStr]: true }
              });
              copiedToday = true;
            }
          }
          uiState.suppressChangedRender = false;
          if (updated && updated.done) uiState.summaryJustTicked = true;
          patchDayCell(dateStr);
          if (copiedToday) patchDayCell(todayStr);
          patchSummaryMount();
          patchDialogRowInPlace('lecture', itemId, dateStr);
          if (updated && updated.done) {
            triggerTickHook(actionEl, { type: 'lecture', item: updated, done: true, date: dateStr });
            if (copiedToday) showToastMessage('Marked done & copied to today.');
          }
          return;
        }

        if (action === 'toggle-task') {
          const taskId = actionEl.getAttribute('data-dg-task-id');
          const dateStr = actionEl.getAttribute('data-dg-date') || curDate;
          const todayStr = getTodayISO();
          const isChecked = actionEl.classList.contains('is-checked');
          const nextDone = !isChecked;
          uiState.suppressChangedRender = true;
          const updated = DailyGoals.setTaskProgress(taskId, dateStr, nextDone);
          let copiedToday = false;
          if (updated && nextDone && dateStr !== todayStr && typeof DailyGoals.addTask === 'function') {
            const existingToday = (DailyGoals.getAll().tasks || []).some(t =>
              t && t.startDate === todayStr && t.endDate === todayStr && t.title === updated.title
              && t.progressByDate && t.progressByDate[todayStr] === true
            );
            if (!existingToday) {
              DailyGoals.addTask({
                title: updated.title,
                icon: updated.icon || 'check-circle',
                subjectId: updated.subjectId || null,
                minutes: updated.minutes || null,
                repeat: 'once',
                startDate: todayStr,
                endDate: todayStr,
                progressByDate: { [todayStr]: true }
              });
              copiedToday = true;
            }
          }
          uiState.suppressChangedRender = false;
          if (nextDone) uiState.summaryJustTicked = true;
          patchDayCell(dateStr);
          if (copiedToday) patchDayCell(todayStr);
          patchSummaryMount();
          patchDialogRowInPlace('task', taskId, dateStr);
          if (nextDone) {
            triggerTickHook(actionEl, { type: 'task', item: updated, done: true, date: dateStr });
            if (copiedToday) showToastMessage('Marked done & copied to today.');
          }
          return;
        }

        if (action === 'step-task') {
          const taskId = actionEl.getAttribute('data-dg-task-id');
          const dateStr = actionEl.getAttribute('data-dg-date') || curDate;
          const delta = Number(actionEl.getAttribute('data-dg-delta') || 0);
          const dayView = DailyGoals.getDayView(dateStr);
          const task = dayView.taskItems.find(t => t.id === taskId);
          if (!task) return;
          const nextVal = Math.max(0, (Number(task.progress) || 0) + delta);
          uiState.suppressChangedRender = true;
          const updated = DailyGoals.setTaskProgress(taskId, dateStr, nextVal);
          uiState.suppressChangedRender = false;
          patchDayCell(dateStr);
          patchSummaryMount();
          patchDialogRowInPlace('task', taskId, dateStr);
          if (task.target && nextVal >= task.target && task.progress < task.target) {
            const row = document.querySelector(`#modal-container [data-dg-task-row="${taskId}"]`);
            triggerTickHook(row, { type: 'task', item: updated, done: true, date: dateStr });
          }
          return;
        }

        if (action === 'compose-toggle-sundays') {
          uiState.composerIncludeSundays = !uiState.composerIncludeSundays;
          patchComposerMount(curDate);
          return;
        }

        if (action === 'remove-item') {
          const itemId = actionEl.getAttribute('data-dg-item-id');
          const dateStr = actionEl.getAttribute('data-dg-date') || curDate;
          if (!itemId || typeof DailyGoals.removeItem !== 'function') return;
          uiState.suppressChangedRender = true;
          const removed = DailyGoals.removeItem(itemId);
          uiState.suppressChangedRender = false;
          if (removed) {
            const pane = uiState.lastContainer || document.getElementById('pane-daily');
            const nextState = DailyGoals.getAll();
            if (pane) renderActiveViewMount(pane, nextState, getTodayISO());
            patchSummaryMount();
            const body = document.getElementById('dg-dialog-body');
            if (body) body.innerHTML = buildDialogBodyHtml(dateStr, DailyGoals.getDayView(dateStr, nextState), nextState, null);
            patchDialogHeaderInPlace(dateStr);
            showToastMessage('Entry deleted.');
          }
          return;
        }

        if (action === 'skip-task-day' || action === 'remove-task') {
          const taskId = actionEl.getAttribute('data-dg-task-id');
          const dateStr = actionEl.getAttribute('data-dg-date') || curDate;
          const allTasks = (DailyGoals.getAll().tasks || []);
          const targetTask = allTasks.find(t => t && t.id === taskId);
          const isMulti = Boolean(
            targetTask &&
            ((targetTask.repeat && targetTask.repeat !== 'once') ||
              (targetTask.startDate && targetTask.endDate && targetTask.startDate !== targetTask.endDate))
          );

          if (action === 'skip-task-day') {
            if (!targetTask) return;
            const prevSkipped = Array.isArray(targetTask.skippedDates) ? targetTask.skippedDates.slice() : [];
            const nextSkipped = prevSkipped.includes(dateStr) ? prevSkipped : prevSkipped.concat([dateStr]);
            uiState.suppressChangedRender = true;
            DailyGoals.updateTask(taskId, { skippedDates: nextSkipped });
            uiState.suppressChangedRender = false;
            if (uiState.editingTaskId === taskId) {
              resetComposerState(dateStr);
              patchComposerMount(dateStr);
            }
            patchDayCell(dateStr);
            patchSummaryMount();
            const state = DailyGoals.getAll();
            const body = document.getElementById('dg-dialog-body');
            if (body) body.innerHTML = buildDialogBodyHtml(dateStr, DailyGoals.getDayView(dateStr, state), state, null);
            patchDialogHeaderInPlace(dateStr);
            showToastMessage(`Skipped for ${formatShortDayMonth(dateStr)}.`);
            return;
          }

          const taskTitle = targetTask ? targetTask.title : 'this task';
          const revGroupMatch = targetTask ? listExistingRevisionGroups().find(g => g.taskIds.indexOf(taskId) !== -1) : null;
          const isMultiRev = Boolean(revGroupMatch && revGroupMatch.taskIds.length > 1);
          const isRepeating = Boolean(targetTask && ((targetTask.repeat || 'once') !== 'once' || isMulti || isMultiRev));

          const applyDeleteRange = (fromDateVal, toDateVal, deleteAll) => {
            uiState.suppressChangedRender = true;
            let removed = false;
            if (isMultiRev) {
              const stNow = DailyGoals.getAll();
              const lo = fromDateVal <= toDateVal ? fromDateVal : toDateVal;
              const hi = fromDateVal <= toDateVal ? toDateVal : fromDateVal;
              const idsToDelete = deleteAll
                ? revGroupMatch.taskIds.slice()
                : (stNow.tasks || []).filter(t => t && revGroupMatch.taskIds.indexOf(t.id) !== -1 && t.startDate >= lo && t.startDate <= hi).map(t => t.id);
              let delCount = 0;
              idsToDelete.forEach(id => {
                if (DailyGoals.removeTask(id)) delCount++;
              });
              removed = delCount > 0;
            } else {
              removed = deleteAll
                ? DailyGoals.removeTask(taskId)
                : (typeof DailyGoals.removeTaskForDateRange === 'function'
                  ? DailyGoals.removeTaskForDateRange(taskId, fromDateVal, toDateVal)
                  : DailyGoals.removeTask(taskId));
            }
            uiState.suppressChangedRender = false;
            if (removed) {
              if (uiState.editingTaskId === taskId) {
                resetComposerState(dateStr);
                patchComposerMount(dateStr);
              }
              const pane = uiState.lastContainer || document.getElementById('pane-daily');
              const nextState = DailyGoals.getAll();
              if (pane) renderActiveViewMount(pane, nextState, getTodayISO());
              patchSummaryMount();
              const body = document.getElementById('dg-dialog-body');
              if (body) body.innerHTML = buildDialogBodyHtml(dateStr, DailyGoals.getDayView(dateStr, nextState), nextState, null);
              patchDialogHeaderInPlace(dateStr);
              showToastMessage(deleteAll ? (isMultiRev ? `Deleted "${revGroupMatch.label}" for all days.` : 'Task deleted for all days.') : `Deleted "${taskTitle}" for selected dates.`);
            }
          };

          if (typeof document !== 'undefined') {
            const existingDlg = document.getElementById('gate-dialog-backdrop');
            if (existingDlg) existingDlg.remove();

            const backdrop = document.createElement('div');
            backdrop.id = 'gate-dialog-backdrop';
            backdrop.className = 'gate-dialog-backdrop';
            backdrop.setAttribute('role', 'dialog');
            backdrop.setAttribute('aria-modal', 'true');

            const card = document.createElement('div');
            card.className = 'gate-dialog-card is-danger';

            let mode = 'range'; // 'range' | 'all'
            const baseDt = parseLocalDate(dateStr) || new Date();
            const next7Dt = new Date(baseDt.getFullYear(), baseDt.getMonth(), baseDt.getDate() + 6);
            const next7End = formatLocalDate(next7Dt);
            card.innerHTML = `
              <div class="gate-dialog-title">Delete Task</div>
              <div class="gate-dialog-message">Select the date range to delete <strong>${escapeHtml(taskTitle)}</strong> for:</div>
              ${isRepeating ? `
                <div class="gate-dialog-presets">
                  <button type="button" class="gate-dialog-preset-btn is-active" data-preset="day">This day</button>
                  <button type="button" class="gate-dialog-preset-btn" data-preset="week">Next 7 days</button>
                  <button type="button" class="gate-dialog-preset-btn" data-preset="all">All days</button>
                </div>
              ` : ''}
              <div class="gate-dialog-range-row" id="dg-del-range-row">
                <label class="gate-dialog-field">
                  <span>From</span>
                  <input type="date" id="dg-del-from" class="gate-dialog-date-input" value="${escapeHtml(dateStr)}">
                </label>
                <label class="gate-dialog-field">
                  <span>To</span>
                  <input type="date" id="dg-del-to" class="gate-dialog-date-input" value="${escapeHtml(dateStr)}">
                </label>
              </div>
              <div class="gate-dialog-actions">
                <button type="button" class="gate-dialog-btn gate-dialog-btn-cancel" id="dg-del-cancel">Cancel</button>
                <button type="button" class="gate-dialog-btn gate-dialog-btn-confirm is-danger" id="dg-del-confirm">Delete</button>
              </div>
            `;
            backdrop.appendChild(card);

            const fromInp = card.querySelector('#dg-del-from');
            const toInp = card.querySelector('#dg-del-to');
            const rangeRow = card.querySelector('#dg-del-range-row');
            const presetBtns = Array.from(card.querySelectorAll('.gate-dialog-preset-btn'));

            presetBtns.forEach(btn => {
              btn.addEventListener('click', () => {
                presetBtns.forEach(b => b.classList.remove('is-active'));
                btn.classList.add('is-active');
                const p = btn.getAttribute('data-preset');
                if (p === 'all') {
                  mode = 'all';
                  if (rangeRow) rangeRow.style.opacity = '0.45';
                  if (fromInp) fromInp.disabled = true;
                  if (toInp) toInp.disabled = true;
                } else {
                  mode = 'range';
                  if (rangeRow) rangeRow.style.opacity = '1';
                  if (fromInp) fromInp.disabled = false;
                  if (toInp) toInp.disabled = false;
                  if (p === 'day') {
                    if (fromInp) fromInp.value = dateStr;
                    if (toInp) toInp.value = dateStr;
                  } else if (p === 'week') {
                    if (fromInp) fromInp.value = dateStr;
                    if (toInp) toInp.value = next7End;
                  }
                }
              });
            });

            const closeDlg = () => {
              document.removeEventListener('keydown', onKey);
              backdrop.classList.add('is-closing');
              setTimeout(() => { if (backdrop.parentNode) backdrop.remove(); }, 140);
            };
            const onKey = (ev) => {
              if (ev.key === 'Escape') { ev.preventDefault(); closeDlg(); }
            };
            card.querySelector('#dg-del-cancel').addEventListener('click', closeDlg);
            card.querySelector('#dg-del-confirm').addEventListener('click', () => {
              const fVal = fromInp && fromInp.value ? fromInp.value : dateStr;
              const tVal = toInp && toInp.value ? toInp.value : fVal;
              closeDlg();
              applyDeleteRange(fVal, tVal, mode === 'all');
            });
            backdrop.addEventListener('click', (ev) => { if (ev.target === backdrop) closeDlg(); });
            document.addEventListener('keydown', onKey);
            document.body.appendChild(backdrop);
          } else {
            applyDeleteRange(dateStr, dateStr, false);
          }
          return;
        }

        if (action === 'remove-task-all') {
          const taskId = actionEl.getAttribute('data-dg-task-id');
          const dateStr = actionEl.getAttribute('data-dg-date') || curDate;
          const doRemoveAll = () => {
            uiState.suppressChangedRender = true;
            const removed = DailyGoals.removeTask(taskId);
            uiState.suppressChangedRender = false;
            if (removed) {
              resetComposerState(dateStr);
              patchComposerMount(dateStr);
              const pane = uiState.lastContainer || document.getElementById('pane-daily');
              const state = DailyGoals.getAll();
              if (pane) renderActiveViewMount(pane, state, getTodayISO());
              patchSummaryMount();
              const body = document.getElementById('dg-dialog-body');
              if (body) body.innerHTML = buildDialogBodyHtml(dateStr, DailyGoals.getDayView(dateStr, state), state, null);
              patchDialogHeaderInPlace(dateStr);
              showToastMessage('Task removed from all days.');
            }
          };
          if (root.GateDialog && typeof root.GateDialog.confirm === 'function') {
            root.GateDialog.confirm('Remove this task from all days?', { title: 'Remove From All Days', confirmText: 'Remove All', danger: true }).then((ok) => { if (ok) doRemoveAll(); });
          } else {
            doRemoveAll();
          }
          return;
        }
      }

      // Clicking a calendar cell opens Unified Day Dialog
      const cellEl = e.target && e.target.closest ? e.target.closest('#pane-daily .dg-cell[data-dg-date]') : null;
      if (cellEl) {
        const dateStr = cellEl.getAttribute('data-dg-date');
        if (dateStr) openDayDetail(dateStr, { returnFocusEl: cellEl });
      }
    });

    // Live updates inside Plan Modal & Inline Composer
    document.addEventListener('input', (e) => {
      if (e.target && e.target.closest && e.target.closest('#dg-plan-form') && uiState.planModal) {
        const pm = uiState.planModal;
        const id = e.target.id;
        if (id === 'dg-plan-start' || id === 'dg-plan-start-inline') {
          if (e.target.value) {
            pm.startDate = e.target.value;
            if (pm.durationPreset === '30' || pm.durationPreset === '60' || pm.durationPreset === '90') {
              pm.endDate = addLocalDaysISO(pm.startDate, Number(pm.durationPreset));
            }
          }
        } else if (id === 'dg-plan-end') {
          if (e.target.value) pm.endDate = e.target.value;
        } else if (id === 'dg-plan-pace-input') {
          const v = Number(e.target.value);
          if (Number.isFinite(v)) pm.perDay = Math.max(1, Math.min(12, Math.round(v)));
        }
        schedulePlanPreviewUpdate({});
        return;
      }
      if (e.target && e.target.id === 'dg-compose-input') {
        const hadText = Boolean((uiState.composerInputText || '').trim());
        uiState.composerInputText = e.target.value;
        uiState.composeError = '';
        const hasText = Boolean(e.target.value.trim());
        const curDate = uiState.activeModalDate || getTodayISO();

        // Update live summary text in-place without destroying input focus
        const sumEl = document.querySelector('#dg-composer-tray .dg-compose-summary-text');
        if (sumEl) sumEl.textContent = buildComposerSummaryText(curDate);

        // Toggle suggestion pills / smart-parse chip cleanly by patching footer
        const smartNow = !uiState.editingTaskId ? computeSmartParse(uiState.composerInputText, curDate) : null;
        const hadSmartEl = Boolean(document.querySelector('#dg-dialog-footer .dg-smart-chip'));
        if (hadText !== hasText || Boolean(smartNow) !== hadSmartEl) {
          patchComposerMount(curDate);
        }
        return;
      }
    });

    document.addEventListener('change', async (e) => {
      if (e.target && e.target.id === 'dg-import-file') {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const text = await file.text();
          const res = DailyGoals.importJSON(text);
          if (res) {
            showToastMessage('Daily goals imported.');
          } else {
            showToastMessage('Invalid Daily Goals JSON file.');
          }
        } catch (_) {
          showToastMessage('Failed to read JSON file.');
        }
        return;
      }
      if (e.target && e.target.closest && e.target.closest('#dg-plan-form') && uiState.planModal) {
        const pm = uiState.planModal;
        const id = e.target.id;
        if (id === 'dg-plan-start' || id === 'dg-plan-start-inline') {
          if (e.target.value) {
            pm.startDate = e.target.value;
            if (pm.durationPreset === '30' || pm.durationPreset === '60' || pm.durationPreset === '90') {
              pm.endDate = addLocalDaysISO(pm.startDate, Number(pm.durationPreset));
            }
            const endInp = document.getElementById('dg-plan-end');
            if (endInp) {
              endInp.min = pm.startDate;
              endInp.value = pm.endDate;
            }
          }
        } else if (id === 'dg-plan-end') {
          if (e.target.value) pm.endDate = e.target.value;
        } else if (id === 'dg-plan-pace-input') {
          if (pm.distBy === 'hours') {
            const v = Math.max(1, Math.min(12, Math.round((Number(e.target.value) || 4) * 2) / 2));
            pm.hoursPerDay = v;
            e.target.value = String(v);
          } else {
            const v = Math.max(1, Math.min(12, Math.round(Number(e.target.value) || 4)));
            pm.perDay = v;
            e.target.value = String(v);
          }
        }
        schedulePlanPreviewUpdate({});
        return;
      }
      if (e.target && (e.target.id === 'dg-compose-start' || e.target.id === 'dg-compose-end')) {
        if (e.target.id === 'dg-compose-start') uiState.composerCustomStart = e.target.value;
        if (e.target.id === 'dg-compose-end') uiState.composerCustomEnd = e.target.value;
        uiState.composeError = '';
        patchComposerMount(uiState.activeModalDate || getTodayISO());
        return;
      }
    });

    // Submit Plan Modal
    document.addEventListener('submit', (e) => {
      const planForm = e.target && e.target.id === 'dg-plan-form' ? e.target : null;
      if (!planForm) return;
      e.preventDefault();
      const pm = uiState.planModal;
      const subject = (pm && pm.subject) || uiState.planningSubject;
      if (!subject || !pm) return;
      const preview = getPlanPreviewFromState(pm);
      if (preview.error) {
        updatePlanModalSections({});
        return;
      }

      const existingPlan = pm.existingPlan || getPlanForSubject(subject.id);
      const subjectName = resolveSubjectCleanName(subject);
      const todayStr = getTodayISO();
      let itemsToSave = preview.items;
      let effectivePlanStartDate = preview.startDate;
      if (existingPlan) {
        const allPrevItems = DailyGoals.getAll().items || [];
        const prevPlanItems = allPrevItems.filter(it => it && it.planId === existingPlan.id);

        // Preserve completed past days' logs (< todayStr) untouched; reschedule incomplete ones
        const pastItems = prevPlanItems
          .filter(it => it.date && it.date < todayStr && it.done)
          .map(it => Object.assign({}, it));
        const pastLectureIds = new Set(pastItems.map(it => String(it.lectureId)));

        const prevFutureDoneByLec = new Map();
        prevPlanItems.forEach(it => {
          if (it.date && it.date >= todayStr && it.done) {
            prevFutureDoneByLec.set(String(it.lectureId), it.doneAt || true);
          }
        });

        // Only schedule lectures not already logged in past days, and only onto dates >= todayStr
        const baseCandidates = Array.isArray(preview.candidateLectures) && preview.candidateLectures.length > 0
          ? preview.candidateLectures
          : preview.items;
        const seenCand = new Set();
        const unscheduledCandidates = [];
        baseCandidates.forEach(it => {
          const lid = String(it.lectureId);
          if (pastLectureIds.has(lid) || seenCand.has(lid)) return;
          seenCand.add(lid);
          const doneAt = prevFutureDoneByLec.get(lid);
          unscheduledCandidates.push(doneAt
            ? Object.assign({}, it, { done: true, doneAt: typeof doneAt === 'string' ? doneAt : null })
            : Object.assign({}, it));
        });

        const futureStart = preview.startDate >= todayStr ? preview.startDate : todayStr;
        const futureDays = typeof DailyGoals.listStudyDays === 'function'
          ? DailyGoals.listStudyDays(futureStart, preview.endDate, Array.from(pm.skipWeekdays), Array.from(pm.skipDates))
          : [];
        let futureItems = unscheduledCandidates;
        if (futureDays.length > 0 && typeof DailyGoals.distributeLectures === 'function') {
          const weights = typeof DailyGoals.buildDayWeights === 'function'
            ? DailyGoals.buildDayWeights(futureDays, Boolean(pm.lighterWeekends))
            : null;
          const distributed = DailyGoals.distributeLectures(unscheduledCandidates, futureDays, weights, { by: pm.distBy });
          futureItems = distributed.map((pair, fIdx) => {
            const lec = pair.lecture;
            const effSecs = (pair.isSplit && pair.sliceSecs) ? pair.sliceSecs : (lec.durationSecs || 0);
            const effMins = (pair.isSplit && pair.sliceSecs)
              ? Math.max(1, Math.round(pair.sliceSecs / 60))
              : (lec.minutes != null ? lec.minutes : null);
            return Object.assign({}, lec, {
              id: `item_${subject.id}_${lec.lectureId}_f${fIdx}`,
              title: typeof DailyGoals.applySplitMetadata === 'function' ? DailyGoals.applySplitMetadata(lec.title) : lec.title,
              durationSecs: effSecs,
              minutes: effMins,
              sliceStartSecs: pair.isSplit ? (pair.sliceStartSecs || 0) : 0,
              sliceEndSecs: pair.isSplit ? (pair.sliceEndSecs || effSecs) : effSecs,
              fullDurationSecs: pair.fullSecs || effSecs,
              splitPart: pair.isSplit ? (pair.splitPart || 1) : 0,
              date: pair.date
            });
          });
        } else {
          futureItems = unscheduledCandidates.map(it => (it.date < todayStr ? Object.assign({}, it, { date: todayStr }) : it));
        }

        itemsToSave = pastItems.concat(futureItems);
        if (existingPlan.startDate && existingPlan.startDate < todayStr && pastItems.length > 0) {
          effectivePlanStartDate = existingPlan.startDate;
        }
        DailyGoals.removePlan(existingPlan.id);
      }

      const createdPlan = DailyGoals.addPlan({
        id: existingPlan ? existingPlan.id : undefined,
        subjectId: String(subject.id),
        subjectName: subjectName,
        startDate: effectivePlanStartDate,
        endDate: preview.endDate,
        skipWeekdays: Array.from(pm.skipWeekdays),
        skipDates: Array.from(pm.skipDates),
        mode: pm.mode,
        distBy: pm.distBy,
        perDay: pm.mode === 'pace' && pm.distBy === 'lectures' ? pm.perDay : null,
        hoursPerDay: pm.mode === 'pace' && pm.distBy === 'hours' ? pm.hoursPerDay : null,
        lighterWeekends: pm.lighterWeekends,
        items: itemsToSave
      });

      const peekEl = document.querySelector('.dg-plan-peek-critter');
      if (peekEl) peekEl.classList.add('is-hopping');

      const finishSubmit = () => {
        closeDailyModal();
        showToastMessage(
          existingPlan ? `Calendar updated for ${subjectName}` : `Calendar added for ${subjectName}`,
          subject.id,
          !existingPlan && createdPlan && createdPlan.id
            ? { kind: 'create-plan', planId: createdPlan.id, subjectId: subject.id }
            : null
        );
        navigateToDailyCalendar(preview.startDate, subject.id);
        requestAnimationFrame(() => {
          const heroCard = document.querySelector('#dg-summary .dg-hero-card');
          if (heroCard && DailyGoals.critters && typeof DailyGoals.critters.celebrateSummaryMilestone === 'function') {
            DailyGoals.critters.celebrateSummaryMilestone(heroCard);
          }
        });
      };

      if (peekEl && !prefersReducedMotion()) {
        setTimeout(finishSubmit, 220);
      } else {
        finishSubmit();
      }
    });

    // Hover/focus tooltip for load strip bars in Plan Modal
    const showPlanBarTip = (el) => {
      const text = el && el.getAttribute ? el.getAttribute('data-dg-plan-tip') : '';
      if (!text) return;
      let tip = document.getElementById('dg-plan-bar-tip');
      if (!tip) {
        tip = document.createElement('div');
        tip.id = 'dg-plan-bar-tip';
        tip.className = 'dg-plan-bar-tip';
        tip.setAttribute('role', 'tooltip');
        document.body.appendChild(tip);
      }
      tip.textContent = text;
      const r = el.getBoundingClientRect();
      tip.style.left = `${Math.max(10, Math.min(window.innerWidth - 220, r.left + r.width / 2 - 90))}px`;
      tip.style.top = `${Math.max(10, r.top - 34)}px`;
      tip.classList.add('is-visible');
    };
    const hidePlanBarTip = () => {
      const tip = document.getElementById('dg-plan-bar-tip');
      if (tip) tip.classList.remove('is-visible');
    };
    document.addEventListener('mouseover', (e) => {
      const bar = e.target && e.target.closest ? e.target.closest('[data-dg-plan-tip]') : null;
      if (bar) showPlanBarTip(bar);
    });
    document.addEventListener('mouseout', (e) => {
      const bar = e.target && e.target.closest ? e.target.closest('[data-dg-plan-tip]') : null;
      if (bar) hidePlanBarTip();
    });
    document.addEventListener('focusin', (e) => {
      const bar = e.target && e.target.closest ? e.target.closest('[data-dg-plan-tip]') : null;
      if (bar) showPlanBarTip(bar);
    });
    document.addEventListener('focusout', (e) => {
      const bar = e.target && e.target.closest ? e.target.closest('[data-dg-plan-tip]') : null;
      if (bar) hidePlanBarTip();
    });

    document.addEventListener('keydown', (e) => {
      // Ctrl/Cmd + Enter closes the unified dialog or saves the plan modal
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        if (uiState.activeModalMode === 'detail') {
          e.preventDefault();
          closeDailyModal();
          return;
        }
        if (uiState.activeModalMode === 'plan') {
          e.preventDefault();
          const form = document.getElementById('dg-plan-form');
          const btn = document.getElementById('dg-plan-confirm');
          if (form && btn && !btn.disabled) {
            form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
          }
          return;
        }
      }

      // Enter inside Plan Modal inputs submits if valid
      if (e.key === 'Enter' && uiState.activeModalMode === 'plan' && e.target && e.target.tagName === 'INPUT' && e.target.closest('#dg-plan-form')) {
        e.preventDefault();
        const form = document.getElementById('dg-plan-form');
        const btn = document.getElementById('dg-plan-confirm');
        if (form && btn && !btn.disabled) {
          form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
        }
        return;
      }

      // Enter in inline composer saves immediately
      if (e.key === 'Enter' && e.target && e.target.id === 'dg-compose-input' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        saveComposerTask(uiState.activeModalDate || getTodayISO());
        return;
      }

      // Escape closes open popovers first, then dialog
      if (e.key === 'Escape' && uiState.activeModalMode) {
        if (uiState.activeModalMode === 'plan' && uiState.planModal && (uiState.planModal.startMenuOpen || uiState.planModal.skipCalOpen)) {
          e.preventDefault();
          uiState.planModal.startMenuOpen = false;
          uiState.planModal.skipCalOpen = false;
          updatePlanModalSections({ refreshDuration: true, refreshRest: true });
          return;
        }
        if (uiState.iconPickerOpen || uiState.subjectMenuOpen) {
          e.preventDefault();
          uiState.iconPickerOpen = false;
          uiState.subjectMenuOpen = false;
          patchComposerMount(uiState.activeModalDate || getTodayISO());
          return;
        }
        e.preventDefault();
        closeDailyModal();
        return;
      }

      // Focus trap inside unified dialog or plan modal
      if (e.key === 'Tab' && (uiState.activeModalMode === 'detail' || uiState.activeModalMode === 'plan')) {
        const dialog = document.querySelector('#modal-container .dg-unified-dialog, #modal-container .dg-plan-modal');
        if (dialog) {
          const focusables = Array.from(dialog.querySelectorAll('button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'))
            .filter(el => el.offsetParent !== null);
          if (focusables.length > 0) {
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === first) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
              e.preventDefault();
              first.focus();
            }
          }
        }
        return;
      }

      // Keyboard arrow-key navigation between calendar cells in #pane-daily
      const activeCell = e.target && e.target.closest ? e.target.closest('#pane-daily .dg-cell[data-dg-date]') : null;
      if (!activeCell || uiState.activeModalMode) return;
      const grid = activeCell.closest('.dg-grid');
      if (!grid) return;
      const cells = Array.from(grid.querySelectorAll('.dg-cell[data-dg-date]'));
      const curIdx = cells.indexOf(activeCell);
      if (curIdx === -1) return;

      const stepCols = (typeof window !== 'undefined' && window.innerWidth <= 700) ? 2 : 7;
      let nextIdx = -1;
      if (e.key === 'ArrowRight') nextIdx = Math.min(cells.length - 1, curIdx + 1);
      else if (e.key === 'ArrowLeft') nextIdx = Math.max(0, curIdx - 1);
      else if (e.key === 'ArrowDown') nextIdx = Math.min(cells.length - 1, curIdx + stepCols);
      else if (e.key === 'ArrowUp') nextIdx = Math.max(0, curIdx - stepCols);
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = cells.length - 1;

      if (nextIdx !== -1 && cells[nextIdx]) {
        e.preventDefault();
        cells[nextIdx].focus();
      }
    });

    // Auto re-render/patch live on external store changes while keeping summary & scroll intact
    document.addEventListener('dailygoals:changed', (ev) => {
      if (uiState.mountedSubjectHost && uiState.mountedSubject && document.body.contains(uiState.mountedSubjectHost)) {
        mountSubjectButton(uiState.mountedSubjectHost, uiState.mountedSubject);
      }
      if (uiState.suppressChangedRender) return;

      const pane = uiState.lastContainer || document.getElementById('pane-daily');
      const detail = (ev && ev.detail) || {};
      const todayStr = getTodayISO();
      const state = DailyGoals.getAll();
      if (pane && pane.classList.contains('active')) {
        if (detail.action === 'toggleItem' && detail.id) {
          const it = (state.items || []).find(x => x && x.id === detail.id);
          if (it && it.date) patchDayCell(it.date);
          patchAllCockpitMounts(state, todayStr);
        } else if (detail.action === 'setTaskProgress' && detail.date) {
          patchDayCell(detail.date);
          patchAllCockpitMounts(state, todayStr);
        } else {
          renderActiveViewMount(pane, state, todayStr);
          patchAllCockpitMounts(state, todayStr);
        }
      }
      if (uiState.activeModalMode === 'detail' && uiState.activeModalDate) {
        patchDayModal(uiState.activeModalDate);
      }
    });

    // Day note autosave on blur + mood + settings + hero + view switcher + hover tooltip + shortcuts
    document.addEventListener('focusout', (e) => {
      if (e.target && e.target.id === 'dg-day-note-input') {
        const d = e.target.getAttribute('data-dg-date') || uiState.activeModalDate;
        if (d && typeof DailyGoals.saveNote === 'function') {
          uiState.suppressChangedRender = true;
          DailyGoals.saveNote(d, { text: e.target.value.trim() });
          uiState.suppressChangedRender = false;
          patchDayCell(d);
        }
      }
    });

    document.addEventListener('click', (e) => {
      const el = e.target && e.target.closest ? e.target.closest('[data-dg-action]') : null;
      if (!el) return;
      const act = el.getAttribute('data-dg-action');
      const todayStr = getTodayISO();
      const pane = uiState.lastContainer || document.getElementById('pane-daily');
      const state = DailyGoals.getAll();

      if (DailyGoals.insights && typeof DailyGoals.insights.handleCatchUpAction === 'function') {
        if (DailyGoals.insights.handleCatchUpAction(el, state, todayStr)) return;
      }

      if (act === 'toggle-plan-spark') {
        const pid = el.getAttribute('data-dg-plan-id');
        if (pid) {
          uiState.expandedPlanIds[pid] = !uiState.expandedPlanIds[pid];
          patchSummaryMount();
        }
        return;
      }

      if (act === 'toggle-show-all-plans') {
        uiState.showAllPlans = !uiState.showAllPlans;
        patchSummaryMount();
        return;
      }

      if (act === 'jump-to-subject' || act === 'summary-add-plan') {
        const sid = el.getAttribute('data-dg-subject-id');
        const btn = sid
          ? document.querySelector(`.nav-item[data-action="select-course"][data-course-id="${sid}"]`)
          : document.querySelector('#sidebar-course-list .nav-item[data-action="select-course"][data-subject]');
        if (btn) btn.click();
        return;
      }

      if (act === 'summary-rebalance-plan') {
        const pid = el.getAttribute('data-dg-plan-id');
        if (pid) {
          const doRebalance = () => {
            DailyGoals.rebalancePlan(pid, todayStr);
            showToastMessage('Plan rebalanced.');
          };
          if (root.GateDialog && typeof root.GateDialog.confirm === 'function') {
            root.GateDialog.confirm('Rebalance remaining lectures across your remaining study days?', { title: 'Rebalance Plan', confirmText: 'Rebalance' }).then((ok) => { if (ok) doRebalance(); });
          } else {
            doRebalance();
          }
        }
        return;
      }

      if (act === 'summary-jump-today') {
        const todayDt = parseLocalDate(todayStr) || new Date();
        uiState.viewYear = todayDt.getFullYear();
        uiState.viewMonth = todayDt.getMonth();
        if (typeof DailyGoals.saveSettings === 'function') DailyGoals.saveSettings({ view: 'month' });
        if (pane) renderPreservingScroll(uiState.lastStore, pane);
        const cell = document.querySelector(`#pane-daily .dg-cell[data-dg-date="${todayStr}"]`);
        if (cell) {
          cell.scrollIntoView({ behavior: 'smooth', block: 'center' });
          cell.focus({ preventScroll: true });
        }
        return;
      }

      if (act === 'toggle-bento-heatmap') {
        uiState.heatmapCollapsed = !uiState.heatmapCollapsed;
        const body = document.querySelector('#dg-summary .dg-hm-body');
        if (body) body.hidden = uiState.heatmapCollapsed;
        el.setAttribute('aria-expanded', uiState.heatmapCollapsed ? 'false' : 'true');
        return;
      }

      if (act === 'ticker-prev' || act === 'ticker-next') {
        const list = uiState.lastNuggets || [];
        if (list.length > 0) {
          uiState.tickerIdx = act === 'ticker-prev'
            ? (uiState.tickerIdx - 1 + list.length) % list.length
            : (uiState.tickerIdx + 1) % list.length;
          const txt = document.querySelector('#dg-summary [data-dg-ticker-txt]');
          if (txt) txt.textContent = list[uiState.tickerIdx];
        }
        return;
      }

      if (act === 'open-today-progress') {
        openDayDetail(todayStr, { returnFocusEl: el });
        return;
      }

      if (act === 'summary-catchup') {
        const catchEl = document.getElementById('dg-catchup-mount');
        if (catchEl && catchEl.children.length > 0) {
          catchEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          catchEl.classList.remove('is-catchup-pulse');
          void catchEl.offsetWidth;
          catchEl.classList.add('is-catchup-pulse');
          return;
        }
        // Fallback when overdue items are tasks (not lectures) or banner is collapsed:
        // find earliest overdue date across items + tasks and open its Day Detail!
        const allState = (typeof DailyGoals.getAll === 'function' ? DailyGoals.getAll() : state) || {};
        let earliest = '';
        (allState.items || []).forEach((it) => {
          if (it && it.date && it.date < todayStr && !it.done && (!earliest || it.date < earliest)) {
            earliest = it.date;
          }
        });
        if (!earliest && Array.isArray(allState.tasks)) {
          allState.tasks.forEach((t) => {
            if (!t || !t.startDate || t.startDate >= todayStr) return;
            const prog = t.progressByDate && t.progressByDate[t.startDate];
            const isDone = t.target ? Number(prog || 0) >= Number(t.target) : Boolean(prog);
            if (!isDone && (!earliest || t.startDate < earliest)) earliest = t.startDate;
          });
        }
        const sid = el.getAttribute('data-dg-subject-id');
        if (earliest) {
          openDayDetail(earliest, { returnFocusEl: el });
          if (typeof root.showToast === 'function') {
            root.showToast(`Opened overdue day: ${formatReadableDate(earliest)}`, 3500);
          }
        } else if (sid) {
          openPlanModal(sid);
        } else {
          openDayDetail(todayStr, { returnFocusEl: el });
        }
        return;
      }

      if (act === 'start-focus') {
        const focusBtn = document.querySelector('.nav-item[data-action="select-course"][data-course-id="focus"]');
        const subjId = el.getAttribute('data-dg-subject-id');
        if (subjId && root.AppFocus && typeof root.AppFocus.setSubject === 'function') {
          try { root.AppFocus.setSubject(subjId); } catch (_) {}
        }
        if (focusBtn) focusBtn.click();
        return;
      }

      if (act === 'toggle-exam-editor') {
        uiState.examEditorOpen = !uiState.examEditorOpen;
        patchHeroMount(state, todayStr);
        return;
      }

      if (act === 'save-exam-date') {
        const inp = document.getElementById('dg-exam-date-input');
        if (typeof DailyGoals.saveSettings === 'function') {
          DailyGoals.saveSettings({ examDate: inp ? inp.value : '' });
        }
        uiState.examEditorOpen = false;
        patchHeroMount(DailyGoals.getAll(), todayStr);
        return;
      }

      if (act === 'set-view') {
        const view = el.getAttribute('data-dg-view') || 'month';
        if (typeof DailyGoals.saveSettings === 'function') {
          DailyGoals.saveSettings({ view: view });
        }
        if (pane) renderPreservingScroll(uiState.lastStore, pane);
        return;
      }

      if (act === 'prev-week' || act === 'next-week') {
        const cur = uiState.weekAnchorDate || todayStr;
        uiState.weekAnchorDate = addLocalDaysISO(cur, act === 'prev-week' ? -7 : 7);
        if (pane) renderActiveViewMount(pane, state, todayStr);
        return;
      }

      if (act === 'open-day') {
        const d = el.getAttribute('data-dg-date') || todayStr;
        openDayDetail(d, { returnFocusEl: el });
        return;
      }

      if (act === 'plan-next-week') {
        const d = el.getAttribute('data-dg-date') || addLocalDaysISO(todayStr, 7);
        uiState.weekAnchorDate = d;
        if (typeof DailyGoals.saveSettings === 'function') {
          DailyGoals.saveSettings({ view: 'week' });
        }
        if (pane) renderPreservingScroll(uiState.lastStore, pane);
        return;
      }

      if (act === 'toggle-insights') {
        if (DailyGoals.insights && typeof DailyGoals.insights.toggleInsightsCollapsed === 'function') {
          DailyGoals.insights.toggleInsightsCollapsed();
          patchInsightsMount(state, todayStr);
        }
        return;
      }

      if (act === 'toggle-settings') {
        uiState.settingsOpen = !uiState.settingsOpen;
        uiState.helpOpen = false;
        uiState.monthPickerOpen = false;
        patchToolbarPopovers();
        return;
      }

      if (act === 'toggle-help') {
        uiState.helpOpen = !uiState.helpOpen;
        uiState.settingsOpen = false;
        uiState.monthPickerOpen = false;
        patchToolbarPopovers();
        return;
      }

      if (act === 'toggle-month-picker') {
        uiState.monthPickerOpen = !uiState.monthPickerOpen;
        uiState.settingsOpen = false;
        uiState.helpOpen = false;
        patchToolbarPopovers();
        return;
      }

      if (act === 'jump-month-year') {
        const m = Number(el.getAttribute('data-dg-month'));
        const yInp = document.getElementById('dg-picker-year');
        const y = yInp ? Number(yInp.value) : uiState.viewYear;
        if (!Number.isNaN(m)) uiState.viewMonth = m;
        if (!Number.isNaN(y) && y >= 2000 && y <= 2100) uiState.viewYear = y;
        uiState.monthPickerOpen = false;
        patchToolbarPopovers();
        if (pane) renderActiveViewMount(pane, state, todayStr);
        return;
      }

      if (act === 'reset-daily-data') {
        const doResetDaily = () => {
          if (typeof DailyGoals.resetAllDailyData === 'function') {
            DailyGoals.resetAllDailyData();
            uiState.settingsOpen = false;
            if (pane) renderPreservingScroll(uiState.lastStore, pane);
            showToastMessage('All daily data reset.');
          }
        };
        if (root.GateDialog && typeof root.GateDialog.confirm === 'function') {
          root.GateDialog.confirm('Reset ALL Daily Goals data (plans, tasks, notes, settings, garden, badges)? Main tracker progress is untouched.', { title: 'Reset Daily Goals Data', confirmText: 'Reset All', danger: true }).then((ok) => { if (ok) doResetDaily(); });
        } else {
          doResetDaily();
        }
        return;
      }

      if (act === 'toggle-note-box') {
        uiState.notesExpanded = !uiState.notesExpanded;
        const box = document.querySelector('#dg-dialog-body .dg-note-editor');
        if (box) box.hidden = !uiState.notesExpanded;
        el.setAttribute('aria-expanded', uiState.notesExpanded ? 'true' : 'false');
        return;
      }

      if (act === 'set-day-mood') {
        const d = el.getAttribute('data-dg-date') || uiState.activeModalDate;
        const moodVal = Number(el.getAttribute('data-dg-mood'));
        if (d && typeof DailyGoals.saveNote === 'function') {
          const cur = DailyGoals.getNote(d);
          const nextMood = cur.mood === moodVal ? null : moodVal;
          uiState.suppressChangedRender = true;
          DailyGoals.saveNote(d, { mood: nextMood });
          uiState.suppressChangedRender = false;
          document.querySelectorAll('#dg-dialog-body .dg-mood-btn').forEach(b => {
            const active = Number(b.getAttribute('data-dg-mood')) === nextMood;
            b.classList.toggle('is-selected', active);
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
          patchDayCell(d);
        }
        return;
      }
    });

    document.addEventListener('change', (e) => {
      if (e.target && e.target.id === 'dg-lec-subject') {
        uiState.lecPickSubjectId = e.target.value || '';
        uiState.lecPickChapterIdx = 0;
        uiState.lecPickVideoId = '';
        patchComposerMount(uiState.activeModalDate || getTodayISO());
        return;
      }
      if (e.target && e.target.id === 'dg-lec-chapter') {
        uiState.lecPickChapterIdx = Number(e.target.value) || 0;
        uiState.lecPickVideoId = '';
        patchComposerMount(uiState.activeModalDate || getTodayISO());
        return;
      }
      if (e.target && e.target.id === 'dg-lec-item') {
        uiState.lecPickVideoId = e.target.value || '';
        return;
      }
      if (e.target && e.target.closest && e.target.closest('#dg-settings-popover')) {
        if (typeof DailyGoals.saveSettings !== 'function') return;
        const patch = {};
        if (e.target.id === 'dg-set-exam') patch.examDate = e.target.value;
        if (e.target.id === 'dg-set-weekstart') patch.weekStart = Number(e.target.value);
        if (e.target.id === 'dg-set-calm') patch.calm = Boolean(e.target.checked);
        if (e.target.id === 'dg-set-view') patch.view = e.target.value;
        if (e.target.id === 'dg-set-garden') patch.showGarden = Boolean(e.target.checked);
        if (e.target.id === 'dg-set-insights') patch.showInsights = Boolean(e.target.checked);
        if (e.target.classList.contains('dg-set-skip')) {
          const checked = Array.from(document.querySelectorAll('#dg-settings-popover .dg-set-skip:checked')).map(c => Number(c.value));
          patch.defaultSkipWeekdays = checked;
        }
        DailyGoals.saveSettings(patch);
        const pane = uiState.lastContainer || document.getElementById('pane-daily');
        if (pane && pane.classList.contains('active')) renderPreservingScroll(uiState.lastStore, pane);
      }
    });

    // Pause summary ticker on hover & resume on leave
    document.addEventListener('mouseover', (e) => {
      if (e.target && e.target.closest && e.target.closest('#dg-summary .dg-sum-ticker')) {
        uiState.tickerPaused = true;
      }
      const cell = e.target && e.target.closest ? e.target.closest('#pane-daily .dg-cell[data-dg-date]') : null;
      if (!cell || uiState.activeModalMode) return;
      clearTimeout(uiState.hoverTipTimer);
      const dateStr = cell.getAttribute('data-dg-date');
      uiState.hoverTipTimer = setTimeout(() => {
        showCellTooltip(cell, dateStr);
      }, 600);
    });

    document.addEventListener('mouseout', (e) => {
      if (e.target && e.target.closest && e.target.closest('#dg-summary .dg-sum-ticker')) {
        uiState.tickerPaused = false;
      }
      const cell = e.target && e.target.closest ? e.target.closest('#pane-daily .dg-cell[data-dg-date]') : null;
      if (!cell) return;
      if (e.relatedTarget && cell.contains(e.relatedTarget)) return;
      clearTimeout(uiState.hoverTipTimer);
      hideCellTooltip();
    });

    // Global keyboard shortcuts when Daily pane is active and not typing
    document.addEventListener('keydown', (e) => {
      const pane = document.getElementById('pane-daily');
      if (!pane || !pane.classList.contains('active') || uiState.activeModalMode) return;
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      // Arrow keys inside summary segmented range switch
      const segBtn = document.activeElement && document.activeElement.closest ? document.activeElement.closest('#dg-summary .dg-seg-btn') : null;
      if (segBtn && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        const allSegs = Array.from(document.querySelectorAll('#dg-summary .dg-seg-btn'));
        const idx = allSegs.indexOf(segBtn);
        if (idx !== -1) {
          e.preventDefault();
          const next = e.key === 'ArrowRight'
            ? allSegs[(idx + 1) % allSegs.length]
            : allSegs[(idx - 1 + allSegs.length) % allSegs.length];
          if (next) {
            next.focus();
            next.click();
          }
          return;
        }
      }

      const todayStr = getTodayISO();
      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault();
        uiState.helpOpen = !uiState.helpOpen;
        patchToolbarPopovers();
      } else if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        const dt = parseLocalDate(todayStr) || new Date();
        uiState.viewYear = dt.getFullYear();
        uiState.viewMonth = dt.getMonth();
        uiState.weekAnchorDate = todayStr;
        renderPreservingScroll(uiState.lastStore, pane);
      } else if (e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        if (typeof DailyGoals.saveSettings === 'function') DailyGoals.saveSettings({ view: 'week' });
        renderPreservingScroll(uiState.lastStore, pane);
      } else if (e.key === 'm' || e.key === 'M') {
        if (!document.activeElement.closest('[data-dg-dnd-kind]')) {
          e.preventDefault();
          if (typeof DailyGoals.saveSettings === 'function') DailyGoals.saveSettings({ view: 'month' });
          renderPreservingScroll(uiState.lastStore, pane);
        }
      } else if (e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        if (typeof DailyGoals.saveSettings === 'function') DailyGoals.saveSettings({ view: 'agenda' });
        renderPreservingScroll(uiState.lastStore, pane);
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        const focusedCell = document.activeElement && document.activeElement.closest && document.activeElement.closest('.dg-cell[data-dg-date]');
        openDayDetail(focusedCell ? focusedCell.getAttribute('data-dg-date') : todayStr, { expandComposer: true });
      } else if (e.key === 'j' || e.key === 'k' || e.key === 'J' || e.key === 'K') {
        const cells = Array.from(pane.querySelectorAll('.dg-cell[data-dg-date]'));
        if (cells.length === 0) return;
        const cur = cells.indexOf(document.activeElement);
        const next = e.key.toLowerCase() === 'j'
          ? Math.min(cells.length - 1, cur === -1 ? 0 : cur + 1)
          : Math.max(0, cur === -1 ? 0 : cur - 1);
        cells[next].focus();
      }
    });

    // Debounced resize + cleanup when pane hides
    let resizeTimer = null;
    if (typeof root.addEventListener === 'function') {
      root.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          hideCellTooltip();
        }, 180);
      });
    }

    // Re-apply weekday palette colors automatically when Light/Dark theme toggles + cleanup on pane hide
    if (typeof MutationObserver === 'function' && document.documentElement) {
      const themeObs = new MutationObserver(() => {
        const pane = uiState.lastContainer || document.getElementById('pane-daily');
        if (pane && pane.classList.contains('active')) {
          renderPreservingScroll(uiState.lastStore, pane);
        }
        if (uiState.activeModalMode === 'detail' && uiState.activeModalDate) {
          patchDayModal(uiState.activeModalDate);
        }
      });
      themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

      const paneEl = document.getElementById('pane-daily');
      if (paneEl) {
        const paneObs = new MutationObserver(() => {
          if (!paneEl.classList.contains('active')) {
            clearTimeout(uiState.hoverTipTimer);
            hideCellTooltip();
            if (typeof DailyGoals.destroyAgendaObserver === 'function') DailyGoals.destroyAgendaObserver();
            if (DailyGoals.insights && typeof DailyGoals.insights.destroyInsightsObserver === 'function') {
              DailyGoals.insights.destroyInsightsObserver();
            }
          }
        });
        paneObs.observe(paneEl, { attributes: true, attributeFilter: ['class'] });
      }
    }
  }

  function showCellTooltip(cell, dateStr) {
    hideCellTooltip();
    if (!cell || !dateStr || typeof document === 'undefined') return;
    const dv = DailyGoals.getDayView(dateStr);
    if (!dv || dv.assigned === 0) return;
    const lines = [
      ...dv.lectureItems.map(it => it.title),
      ...dv.taskItems.map(t => t.title)
    ].slice(0, 5);
    if (lines.length === 0) return;

    const tip = document.createElement('div');
    tip.className = 'dg-hover-tooltip';
    tip.setAttribute('role', 'tooltip');
    tip.innerHTML = `<div class="dg-hover-tip-head">${escapeHtml(formatShortDayMonth(dateStr))} · ${dv.done}/${dv.assigned}</div>` +
      lines.map(l => `<div class="dg-hover-tip-line">${escapeHtml(l)}</div>`).join('');
    document.body.appendChild(tip);

    const rect = cell.getBoundingClientRect();
    tip.style.left = `${Math.min(root.innerWidth - 230, Math.max(8, rect.left))}px`;
    tip.style.top = `${Math.max(8, rect.top - tip.offsetHeight - 8)}px`;
    uiState.hoverTipEl = tip;
  }

  function hideCellTooltip() {
    if (uiState.hoverTipEl && uiState.hoverTipEl.parentNode) {
      uiState.hoverTipEl.parentNode.removeChild(uiState.hoverTipEl);
    }
    uiState.hoverTipEl = null;
  }

  function getTimeOfDayGreeting() {
    const hr = new Date().getHours();
    if (hr >= 5 && hr < 11) return { greeting: 'Good morning', sky: 'dawn' };
    if (hr >= 11 && hr < 17) return { greeting: 'Good afternoon', sky: 'noon' };
    if (hr >= 17 && hr < 20) return { greeting: 'Good evening', sky: 'dusk' };
    return { greeting: 'Late-night calm', sky: 'night' };
  }

  function buildTodayHeroHtml(state, todayStr) {
    const dv = DailyGoals.getDayView(todayStr, state);
    const settings = typeof DailyGoals.getSettings === 'function' ? DailyGoals.getSettings() : {};
    const { greeting, sky } = getTimeOfDayGreeting();

    // Top 3 "next up" items (incomplete first)
    const combined = [
      ...dv.lectureItems.map(it => ({ kind: 'lecture', id: it.id, title: it.title, done: Boolean(it.done), subjectId: it.subjectId, mins: Number(it.minutes || 0) || (it.durationSecs ? Math.round(it.durationSecs / 60) : 0) })),
      ...dv.taskItems.map(t => ({ kind: 'task', id: t.id, title: t.title, done: Boolean(t.done), icon: t.icon || 'check-circle', subjectId: t.subjectId, mins: Number(t.minutes || 0) }))
    ].sort((a, b) => Number(a.done) - Number(b.done));

    const nextUp = combined.slice(0, 3);
    const remMins = combined.filter(x => !x.done).reduce((s, x) => s + (x.mins || 0), 0);
    const remMinsStr = formatDurationMinutes(remMins);
    const firstSubj = nextUp.find(x => x.subjectId)?.subjectId || '';

    const pct = dv.assigned > 0 ? Math.round((dv.done / dv.assigned) * 100) : 0;
    const statusLine = dv.assigned === 0
      ? 'Nothing planned today — add a light goal or explore a subject.'
      : (dv.remaining === 0 ? 'All done, go rest' : `${dv.remaining} left, you’re on pace`);

    let examHtml = '';
    if (settings.examDate && parseLocalDate(settings.examDate)) {
      const diff = Math.ceil((parseLocalDate(settings.examDate) - parseLocalDate(todayStr)) / 86400000);
      if (diff >= 0) {
        examHtml = `<span class="dg-exam-chip">${iconHtml('target', 13)}<span>${diff} day${diff === 1 ? '' : 's'} to GATE</span></span>`;
      }
    }

    const r = 34;
    const circ = 2 * Math.PI * r;
    const offset = circ * (1 - pct / 100);

    return `
      <section class="dg-today-hero is-sky-${sky}" aria-label="Today focus cockpit">
        <div class="dg-hero-sky" aria-hidden="true">
          <span class="dg-sky-cloud c1"></span>
          <span class="dg-sky-cloud c2"></span>
        </div>
        <div class="dg-hero-inner">
          <div class="dg-hero-left">
            <div class="dg-hero-greet-row">
              <h2 class="dg-hero-greeting">${escapeHtml(greeting)}</h2>
              ${examHtml}
              <button type="button" class="dg-icon-btn dg-exam-gear" data-dg-action="toggle-exam-editor" title="Set exam countdown date" aria-label="Set exam countdown date">${iconHtml('settings', 15)}</button>
            </div>
            ${uiState.examEditorOpen ? `
              <div class="dg-exam-editor">
                <label for="dg-exam-date-input">Exam date:</label>
                <input type="date" id="dg-exam-date-input" class="dg-date-mini" value="${escapeHtml(settings.examDate || '')}">
                <button type="button" class="dg-btn dg-btn-primary" data-dg-action="save-exam-date">Save</button>
              </div>
            ` : ''}

            <div class="dg-hero-nextup">
              ${nextUp.length > 0 ? nextUp.map(item => `
                <div class="dg-hero-next-row${item.done ? ' is-done' : ''}">
                  <button
                    type="button"
                    role="checkbox"
                    class="dg-row-check${item.done ? ' is-checked' : ''}"
                    data-dg-action="${item.kind === 'lecture' ? 'toggle-item' : 'toggle-task'}"
                    ${item.kind === 'lecture' ? `data-dg-item-id="${escapeHtml(item.id)}"` : `data-dg-task-id="${escapeHtml(item.id)}"`}
                    data-dg-date="${escapeHtml(todayStr)}"
                    aria-checked="${item.done ? 'true' : 'false'}"
                  >${SVG_CHECK}</button>
                  <span class="dg-row-type-icon">${iconHtml(item.kind === 'lecture' ? 'play-circle' : item.icon, 15)}</span>
                  <span class="dg-hero-next-title">${renderSplitTitleHtml(item.title)}${item.kind === 'lecture' ? ` ${renderLectureDurationBadge(item, false, state).html}` : ''}</span>
                </div>
              `).join('') : `<div class="dg-hero-empty-line">Tap "+ Add Task" to set your focus for today.</div>`}
            </div>

            <div class="dg-hero-cta-row">
              <button type="button" class="dg-hero-focus-btn" data-dg-action="start-focus"${firstSubj ? ` data-dg-subject-id="${escapeHtml(firstSubj)}"` : ''}>
                ${iconHtml('play', 16)}<span>Start focus</span>
              </button>
              ${remMinsStr ? `<span class="dg-hero-est">${escapeHtml(remMinsStr)} remaining</span>` : ''}
            </div>
          </div>

          <div class="dg-hero-right">
            <div class="dg-hero-ring-wrap">
              <svg class="dg-ring-svg" width="84" height="84" viewBox="0 0 84 84" aria-hidden="true">
                <circle class="dg-ring-track" cx="42" cy="42" r="${r}" stroke-width="6"></circle>
                <circle class="dg-ring-prog" cx="42" cy="42" r="${r}" stroke-width="6" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"></circle>
              </svg>
              <span class="dg-hero-ring-pct">${pct}%</span>
            </div>
            <div class="dg-hero-status">${escapeHtml(statusLine)}</div>
          </div>
        </div>
      </section>
    `;
  }

  function buildSettingsPopoverHtml() {
    if (!uiState.settingsOpen) return '';
    const s = typeof DailyGoals.getSettings === 'function' ? DailyGoals.getSettings() : {};
    const skipSet = new Set(Array.isArray(s.defaultSkipWeekdays) ? s.defaultSkipWeekdays : [0]);
    const days = [
      { d: 1, l: 'M' }, { d: 2, l: 'T' }, { d: 3, l: 'W' }, { d: 4, l: 'T' }, { d: 5, l: 'F' }, { d: 6, l: 'S' }, { d: 0, l: 'S' }
    ];
    return `
      <div class="dg-popover-panel" id="dg-settings-popover" role="dialog" aria-label="Daily Log settings">
        <div class="dg-pop-title">Daily Log Settings</div>
        <label class="dg-pop-row"><span>Exam date</span><input type="date" id="dg-set-exam" class="dg-date-mini" value="${escapeHtml(s.examDate || '')}"></label>
        <label class="dg-pop-row"><span>Week starts</span>
          <select id="dg-set-weekstart" class="dg-date-mini">
            <option value="1"${s.weekStart !== 0 ? ' selected' : ''}>Monday</option>
            <option value="0"${s.weekStart === 0 ? ' selected' : ''}>Sunday</option>
          </select>
        </label>
        <label class="dg-pop-row"><span>Default view</span>
          <select id="dg-set-view" class="dg-date-mini">
            <option value="month"${s.view === 'month' ? ' selected' : ''}>Month</option>
            <option value="week"${s.view === 'week' ? ' selected' : ''}>Week</option>
            <option value="agenda"${s.view === 'agenda' ? ' selected' : ''}>Agenda</option>
          </select>
        </label>
        <div class="dg-pop-row"><span>Default skip days</span>
          <div class="dg-pop-skips">${days.map(x => `<label><input type="checkbox" class="dg-set-skip" value="${x.d}"${skipSet.has(x.d) ? ' checked' : ''}>${x.l}</label>`).join('')}</div>
        </div>
        <label class="dg-pop-row"><span>Calm mode (no confetti/critters)</span><input type="checkbox" id="dg-set-calm"${s.calm ? ' checked' : ''}></label>
        <label class="dg-pop-row"><span>Show Study Garden</span><input type="checkbox" id="dg-set-garden"${s.showGarden !== false ? ' checked' : ''}></label>
        <label class="dg-pop-row"><span>Show Insights</span><input type="checkbox" id="dg-set-insights"${s.showInsights !== false ? ' checked' : ''}></label>
        <div class="dg-pop-actions">
          <button type="button" class="dg-btn" data-dg-action="export-json">${iconHtml('download', 13)}<span>Export</span></button>
          <button type="button" class="dg-btn" data-dg-action="import-json">${iconHtml('upload', 13)}<span>Import</span></button>
          <button type="button" class="dg-btn dg-btn-danger" data-dg-action="reset-daily-data">Reset all daily data</button>
        </div>
      </div>
    `;
  }

  function buildHelpPopoverHtml() {
    if (!uiState.helpOpen) return '';
    return `
      <div class="dg-popover-panel dg-help-popover" role="dialog" aria-label="Keyboard shortcuts">
        <div class="dg-pop-title">Keyboard Shortcuts</div>
        <div class="dg-help-row"><kbd>T</kbd><span>Jump to Today</span></div>
        <div class="dg-help-row"><kbd>J</kbd> / <kbd>K</kbd> or Arrows<span>Move day focus</span></div>
        <div class="dg-help-row"><kbd>Enter</kbd><span>Open focused day</span></div>
        <div class="dg-help-row"><kbd>N</kbd><span>New task on focused day</span></div>
        <div class="dg-help-row"><kbd>M</kbd> / <kbd>W</kbd> / <kbd>A</kbd><span>Month / Week / Agenda</span></div>
        <div class="dg-help-row"><kbd>M</kbd> (on item)<span>Move item with arrows</span></div>
        <div class="dg-help-row"><kbd>?</kbd><span>Toggle this help</span></div>
      </div>
    `;
  }

  function buildMonthPickerHtml() {
    if (!uiState.monthPickerOpen) return '';
    return `
      <div class="dg-popover-panel dg-month-picker" role="dialog" aria-label="Jump to month and year">
        <div class="dg-pop-row">
          <span>Year</span>
          <input type="number" id="dg-picker-year" class="dg-date-mini" min="2020" max="2040" value="${uiState.viewYear}">
        </div>
        <div class="dg-month-picker-grid">
          ${MONTH_SHORT.map((m, idx) => `
            <button type="button" class="dg-btn${idx === uiState.viewMonth ? ' dg-btn-primary' : ''}" data-dg-action="jump-month-year" data-dg-month="${idx}">${m}</button>
          `).join('')}
        </div>
      </div>
    `;
  }

  function patchToolbarPopovers() {
    const slot = document.getElementById('dg-toolbar-popovers');
    if (slot) {
      slot.innerHTML = buildSettingsPopoverHtml() + buildHelpPopoverHtml() + buildMonthPickerHtml();
    }
  }

  function patchHeroMount(state, todayStr) {
    const el = document.getElementById('dg-today-hero');
    if (el) el.innerHTML = buildTodayHeroHtml(state, todayStr);
  }

  function patchInsightsMount(state, todayStr) {
    const el = document.getElementById('dg-insights-mount');
    if (el && DailyGoals.insights && typeof DailyGoals.insights.renderInsightsPanel === 'function') {
      DailyGoals.insights.renderInsightsPanel(el, state, todayStr);
    }
  }

  function patchAllCockpitMounts(state, todayStr) {
    patchHeroMount(state, todayStr);
    const gardenEl = document.getElementById('dg-garden-mount');
    if (gardenEl && DailyGoals.garden && typeof DailyGoals.garden.renderGardenStrip === 'function') {
      DailyGoals.garden.renderGardenStrip(gardenEl, state, todayStr);
    }
    const catchEl = document.getElementById('dg-catchup-mount');
    if (catchEl && DailyGoals.insights && typeof DailyGoals.insights.renderCatchUpBanner === 'function') {
      DailyGoals.insights.renderCatchUpBanner(catchEl, state, todayStr);
    }
    patchSummaryMount();
    patchInsightsMount(state, todayStr);
  }

  function renderActiveViewMount(container, state, todayStr) {
    const mount = (container || document).querySelector('#dg-view-mount');
    if (!mount) return;
    const settings = typeof DailyGoals.getSettings === 'function' ? DailyGoals.getSettings() : { view: 'month' };
    const view = settings.view || 'month';

    if (view === 'week' && typeof DailyGoals.renderWeekView === 'function') {
      DailyGoals.renderWeekView(mount, state, uiState.weekAnchorDate || todayStr, todayStr);
      return;
    }
    if (view === 'agenda' && typeof DailyGoals.renderAgendaView === 'function') {
      DailyGoals.renderAgendaView(mount, state, todayStr);
      return;
    }

    const dark = isDarkTheme(uiState.lastStore);
    const year = uiState.viewYear;
    const month = uiState.viewMonth;
    const cellsHtml = buildMonthCellsHtml(year, month, dark, state, todayStr);
    mount.innerHTML = `
      <div class="dg-calendar-card">
        <div class="dg-weekdays" aria-hidden="true">
          ${WEEKDAY_HEADERS.map(h => `<div class="dg-weekday-head">${h}</div>`).join('')}
        </div>
        <div class="dg-grid" role="grid" aria-label="${MONTH_NAMES[month]} ${year} daily schedule">
          ${cellsHtml}
        </div>
      </div>
    `;
  }

  function buildMonthCellsHtml(year, month, dark, state, todayStr) {
    const firstOfMonth = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const leadingSpacers = (firstOfMonth.getDay() + 6) % 7; // Mon=0 .. Sun=6

    const themeA = getTodayAppTheme(uiState.lastStore, dark);
    const themeB = getContrastingDailyTheme(themeA, dark);

    let cellsHtml = '';
    for (let s = 0; s < leadingSpacers; s++) {
      cellsHtml += '<div class="dg-cell-spacer" aria-hidden="true"></div>';
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(year, month, d);
      const dateStr = formatLocalDate(dt);
      const dow = dt.getDay();
      const isEvenDay = d % 2 === 0;
      const cellTheme = isEvenDay ? themeA : themeB;
      const altTheme = isEvenDay ? themeB : themeA;
      const dayState = getDayState(dateStr, todayStr);
      const dayView = DailyGoals.getDayView(dateStr, state);
      const cellClass = buildCellClasses(dateStr, dayView, todayStr);
      const pct = dayView.assigned > 0 ? Math.round((dayView.done / dayView.assigned) * 100) : 0;
      const c1 = cellTheme.accent;
      const c2 = altTheme.accent;
      const styleStr = `--day-c1:${c1};--day-c2:${c2};--day-grad:${cellTheme.grad};--dg-accent:${c1};--dg-accent-soft:color-mix(in srgb, ${c1} 14%, transparent);--dg-accent-line:color-mix(in srgb, ${c1} 42%, transparent);--dg-accent-ink:${c1};--dg-accent-on:${cellTheme.on};--dg-cell-pct:${pct}%;`;
      cellsHtml += `
        <button
          type="button"
          class="${cellClass}"
          data-dg-date="${dateStr}"
          data-dg-weekday="${dow}"
          data-state="${dayState}"
          style="${styleStr}"
          aria-label="${escapeHtml(formatCellAriaLabel(dt, dayView, dayState))}"
        >
          ${renderCellInnerHtml(dateStr, dt, dayView, state, todayStr)}
        </button>
      `;
    }
    return cellsHtml;
  }

  function applySlideClass(gridEl) {
    if (!gridEl || !uiState.slideDir || prefersReducedMotion()) {
      uiState.slideDir = null;
      return;
    }
    const cls = uiState.slideDir === 'prev' ? 'is-slide-prev' : 'is-slide-next';
    uiState.slideDir = null;
    gridEl.classList.remove('is-slide-prev', 'is-slide-next');
    void gridEl.offsetWidth;
    gridEl.classList.add(cls);
  }

  function patchCalendarGridInPlace(store, container) {
    if (!container) return;
    const gridEl = container.querySelector('.dg-grid');
    if (!gridEl) {
      renderPreservingScroll(store, container);
      return;
    }
    const todayStr = getTodayISO();
    const todayDt = parseLocalDate(todayStr) || new Date();
    if (uiState.viewYear === null || uiState.viewMonth === null) {
      uiState.viewYear = todayDt.getFullYear();
      uiState.viewMonth = todayDt.getMonth();
    }
    const dark = isDarkTheme(store);
    const state = DailyGoals.getAll();
    const year = uiState.viewYear;
    const month = uiState.viewMonth;

    const titleEl = container.querySelector('.dg-month-title');
    if (titleEl) titleEl.textContent = `${MONTH_NAMES[month]} ${year}`;
    gridEl.innerHTML = buildMonthCellsHtml(year, month, dark, state, todayStr);
    applySlideClass(gridEl);
  }

  function renderPreservingScroll(store, container) {
    const winY = typeof window !== 'undefined' ? window.scrollY : 0;
    const mainEl = typeof document !== 'undefined' ? document.getElementById('main-content') : null;
    const mainTop = mainEl ? mainEl.scrollTop : 0;
    render(store, container);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo(window.scrollX, winY);
    }
    if (mainEl) mainEl.scrollTop = mainTop;
  }

  function render(store, containerArg) {
    bindGlobalEventsOnce();

    const container = containerArg || (typeof document !== 'undefined' ? document.getElementById('pane-daily') : null);
    if (!container) return;

    if (store && typeof DailyGoals._setTrackerStoreRef === 'function') {
      DailyGoals._setTrackerStoreRef(store);
    }
    uiState.lastStore = store || uiState.lastStore || null;
    uiState.lastContainer = container;

    const todayStr = getTodayISO();
    const todayDt = parseLocalDate(todayStr) || new Date();
    if (uiState.viewYear === null || uiState.viewMonth === null) {
      uiState.viewYear = todayDt.getFullYear();
      uiState.viewMonth = todayDt.getMonth();
    }

    const dark = isDarkTheme(store);
    const todayTheme = getTodayAppTheme(store, dark);
    applyThemeVarsToEl(container, todayTheme);

    const year = uiState.viewYear;
    const month = uiState.viewMonth;
    const state = DailyGoals.getAll();
    const settings = typeof DailyGoals.getSettings === 'function' ? DailyGoals.getSettings() : { view: 'month' };
    const activeView = settings.view || 'month';

    uiState.summaryMode = null;
    container.innerHTML = `
      <div class="dg-shell">
        <div id="dg-summary" class="dg-summary-mount"></div>

        <div class="dg-calendar-box">
          <div class="dg-toolbar">
            <div class="dg-toolbar-left">
              <div class="dg-month-nav">
                <button type="button" class="dg-btn dg-btn-icon" data-dg-action="prev-month" aria-label="Previous month">${SVG_CHEVRON_LEFT}</button>
                <button type="button" class="dg-month-title dg-month-title-btn" data-dg-action="toggle-month-picker" title="Jump to month/year">${MONTH_NAMES[month]} ${year}</button>
                <button type="button" class="dg-btn dg-btn-icon" data-dg-action="next-month" aria-label="Next month">${SVG_CHEVRON_RIGHT}</button>
              </div>
              <button type="button" class="dg-btn" data-dg-action="go-today">Today</button>
              <button type="button" class="dg-btn dg-btn-primary" data-dg-action="open-add-task" data-dg-date="${todayStr}">
                ${SVG_PLUS}<span>Add Task</span>
              </button>
              <button type="button" class="dg-btn" data-dg-action="open-revision-plan">
                ${iconHtml('refresh-cw', 14)}<span>Plan revision</span>
              </button>
            </div>

            <div class="dg-toolbar-right">
              <div class="dg-seg" role="tablist" aria-label="Calendar view">
                <button type="button" role="tab" class="dg-seg-btn${activeView === 'month' ? ' is-active' : ''}" data-dg-action="set-view" data-dg-view="month" aria-selected="${activeView === 'month' ? 'true' : 'false'}">Month</button>
                <button type="button" role="tab" class="dg-seg-btn${activeView === 'week' ? ' is-active' : ''}" data-dg-action="set-view" data-dg-view="week" aria-selected="${activeView === 'week' ? 'true' : 'false'}">Week</button>
                <button type="button" role="tab" class="dg-seg-btn${activeView === 'agenda' ? ' is-active' : ''}" data-dg-action="set-view" data-dg-view="agenda" aria-selected="${activeView === 'agenda' ? 'true' : 'false'}">Agenda</button>
              </div>
              <input type="file" id="dg-import-file" accept=".json,application/json" hidden>
            </div>
            <div id="dg-toolbar-popovers" class="dg-toolbar-popovers"></div>
          </div>

          <div id="dg-view-mount"></div>
        </div>
        <div id="dg-catchup-mount"></div>
      </div>
    `;

    renderActiveViewMount(container, state, todayStr);
    lastRenderedTodayISO = todayStr;
    scheduleMidnightRollover();
    patchAllCockpitMounts(state, todayStr);
    patchToolbarPopovers();
    if (typeof DailyGoals.initDnd === 'function') {
      DailyGoals.initDnd();
    }
  }

  let lastRenderedTodayISO = null;
  let midnightTimerId = null;

  function checkMidnightRollover() {
    const nowIso = getTodayISO();
    if (lastRenderedTodayISO && lastRenderedTodayISO !== nowIso) {
      lastRenderedTodayISO = nowIso;
      if (uiState.lastContainer && uiState.lastContainer.isConnected) {
        patchCalendarGridInPlace(uiState.lastStore, uiState.lastContainer);
        patchSummaryMount();
      }
    }
    scheduleMidnightRollover();
  }

  function scheduleMidnightRollover() {
    if (midnightTimerId) clearTimeout(midnightTimerId);
    if (typeof setTimeout !== 'function') return;
    const now = new Date();
    const addDay = now.getHours() >= 6 ? 1 : 0;
    const nextRollover = new Date(now.getFullYear(), now.getMonth(), now.getDate() + addDay, 6, 0, 1);
    const ms = Math.max(1000, nextRollover.getTime() - now.getTime());
    midnightTimerId = setTimeout(checkMidnightRollover, Math.min(ms, 86400000));
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) checkMidnightRollover();
    });
  }

  function distributeCountAcrossDates(dates, total) {
    const n = dates.length;
    if (n <= 0 || total <= 0) return [];
    const base = Math.floor(total / n);
    let rem = total - base * n;
    return dates.map((d) => {
      const cnt = base + (rem > 0 ? 1 : 0);
      if (rem > 0) rem--;
      return { date: d, count: cnt };
    }).filter((entry) => entry.count > 0);
  }

  function collectExistingSkipInfo() {
    const skipDateSet = new Set();
    const skipWeekdaySet = new Set();
    try {
      const st = (typeof DailyGoals.getAll === 'function') ? DailyGoals.getAll() : null;
      const plans = (st && Array.isArray(st.plans)) ? st.plans : [];
      plans.forEach((p) => {
        if (!p) return;
        if (Array.isArray(p.skipDates)) {
          p.skipDates.forEach((d) => { if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) skipDateSet.add(d); });
        }
        if (Array.isArray(p.skipWeekdays)) {
          p.skipWeekdays.forEach((w) => {
            const n = Number(w);
            if (n >= 1 && n <= 6) skipWeekdaySet.add(n);
          });
        }
      });
    } catch (_) {}
    return { skipDateSet, skipWeekdaySet };
  }

  function listRevisionDates(startStr, endStr, skipSundays, skipMarkedDays) {
    const s = parseLocalDate(startStr);
    const e = parseLocalDate(endStr);
    if (!s || !e || e < s) return [];
    const { skipDateSet, skipWeekdaySet } = skipMarkedDays ? collectExistingSkipInfo() : { skipDateSet: new Set(), skipWeekdaySet: new Set() };
    const out = [];
    const cur = new Date(s.getFullYear(), s.getMonth(), s.getDate());
    let guard = 0;
    while (cur <= e && guard < 366) {
      const dStr = formatLocalDate(cur);
      const dow = cur.getDay();
      const skipSun = skipSundays && dow === 0;
      const skipMarked = skipMarkedDays && (skipDateSet.has(dStr) || skipWeekdaySet.has(dow));
      if (!skipSun && !skipMarked) {
        out.push(dStr);
      }
      cur.setDate(cur.getDate() + 1);
      guard++;
    }
    return out;
  }

  function listExistingRevisionGroups() {
    const st = (typeof DailyGoals.getAll === 'function') ? DailyGoals.getAll() : null;
    const tasks = (st && Array.isArray(st.tasks)) ? st.tasks : [];
    const map = new Map();
    const rx = /^(.+?):\s+(.+?)\s+\((\d+)\s+(Q|Qs|page|pages)\)$/i;

    tasks.forEach((t) => {
      if (!t || !t.id) return;
      let key = '';
      let meta = null;
      if (t.revGroup && t.revGroup.id) {
        key = `g:${t.revGroup.id}`;
        meta = Object.assign({}, t.revGroup);
      } else {
        const m = String(t.title || '').match(rx);
        if (!m) return;
        const unit = /page/i.test(m[4]) ? 'pages' : 'questions';
        const scope = m[2].trim();
        const parts = scope.split('·').map((s) => s.trim());
        key = `legacy:${m[1].trim()}|${t.subjectId || ''}|${scope}|${unit}`;
        meta = {
          id: key,
          label: m[1].trim(),
          subjectId: t.subjectId ? String(t.subjectId) : '',
          chapter: parts.length > 1 ? parts.slice(1).join(' · ') : '',
          scopeLabel: scope,
          unit,
          total: 0,
          startDate: t.startDate,
          endDate: t.endDate || t.startDate,
          skipSundays: false,
          skipMarkedDays: true
        };
      }
      if (!map.has(key)) {
        map.set(key, Object.assign({ key, taskIds: [], dates: [], sumTarget: 0 }, meta));
      }
      const g = map.get(key);
      g.taskIds.push(t.id);
      if (t.startDate) g.dates.push(t.startDate);
      g.sumTarget += Number(t.target) || 0;
    });

    return Array.from(map.values()).map((g) => {
      g.dates.sort();
      if (!g.startDate && g.dates.length) g.startDate = g.dates[0];
      if (!g.endDate && g.dates.length) g.endDate = g.dates[g.dates.length - 1];
      if (!g.total || g.total < g.sumTarget) g.total = g.sumTarget;
      return g;
    }).sort((a, b) => String(a.startDate).localeCompare(String(b.startDate)));
  }

  function openRevisionPlanModal(defaultSubjectId) {
    const courses = (root.COURSE_DATA && Array.isArray(root.COURSE_DATA.courses)) ? root.COURSE_DATA.courses : [];
    const todayStr = getTodayISO();
    const tDt = parseLocalDate(todayStr) || new Date();
    const defaultEndDt = new Date(tDt.getFullYear(), tDt.getMonth(), tDt.getDate() + 4);
    const defaultEndStr = formatLocalDate(defaultEndDt);

    const mc = document.getElementById('modal-container');
    if (!mc) return;

    const initialCourseId = defaultSubjectId
      ? String(defaultSubjectId)
      : (courses[0] ? String(courses[0].id) : '');

    const subjectOptionsHtml = courses.map((c) => {
      const name = c.cleanName || c.displayName || String(c.name || '').split('(')[0].trim();
      return `<option value="${escapeHtml(String(c.id))}"${String(c.id) === initialCourseId ? ' selected' : ''}>${escapeHtml(name)}</option>`;
    }).join('');

    mc.innerHTML = `
      <div class="modal-backdrop dg-modal-backdrop" data-dg-rev-backdrop="1">
        <div class="modal-card dg-modal-card dg-plan-modal dg-rev-modal" role="dialog" aria-modal="true" aria-label="Plan a revision">
          <div class="modal-header dg-plan-header">
            <span class="modal-title" id="dg-rev-modal-title">Plan a revision</span>
            <button type="button" class="modal-close-btn dg-plan-close" data-action="close-modal" data-dg-action="close-modal" aria-label="Close dialog">${SVG_CLOSE}</button>
          </div>
          <form id="dg-rev-form" class="dg-rev-form">
            <div class="dg-rev-field">
              <label for="dg-rev-label">Revision label</label>
              <input id="dg-rev-label" class="input-text dg-rev-input" type="text" placeholder="e.g. R1, R2, PYQ Round 1" value="Revision">
            </div>

            <div class="dg-rev-row-2">
              <div class="dg-rev-field">
                <label for="dg-rev-subject">Subject</label>
                <select id="dg-rev-subject" class="input-text dg-rev-input">${subjectOptionsHtml}</select>
              </div>
              <div class="dg-rev-field">
                <label for="dg-rev-chapter">Chapter</label>
                <select id="dg-rev-chapter" class="input-text dg-rev-input"></select>
              </div>
            </div>

            <div class="dg-rev-row-2">
              <div class="dg-rev-field">
                <label>Type</label>
                <div class="dg-rev-unit-seg" role="radiogroup" aria-label="Revision unit">
                  <button type="button" class="dg-rev-unit-btn is-active" data-unit="questions">Questions / PYQs</button>
                  <button type="button" class="dg-rev-unit-btn" data-unit="pages">Pages</button>
                </div>
              </div>
              <div class="dg-rev-field">
                <label for="dg-rev-total" id="dg-rev-total-lbl">Total questions</label>
                <input id="dg-rev-total" class="input-text dg-rev-input tabular" type="number" min="1" max="10000" value="100" required>
              </div>
            </div>

            <div class="dg-rev-row-2">
              <div class="dg-rev-field">
                <label for="dg-rev-start">From date</label>
                <input id="dg-rev-start" class="input-text dg-rev-input tabular" type="date" value="${todayStr}" required>
              </div>
              <div class="dg-rev-field">
                <label for="dg-rev-end">To date</label>
                <input id="dg-rev-end" class="input-text dg-rev-input tabular" type="date" value="${defaultEndStr}" required>
              </div>
            </div>

            <div class="dg-rev-checks-row">
              <label class="dg-rev-check">
                <input type="checkbox" id="dg-rev-skip-sun">
                <span>Skip Sundays</span>
              </label>
              <label class="dg-rev-check">
                <input type="checkbox" id="dg-rev-skip-marked" checked>
                <span>Skip on skip days</span>
              </label>
            </div>

            <div class="dg-rev-preview" id="dg-rev-preview" aria-live="polite"></div>

            <div class="dg-rev-actions">
              <button type="button" class="dg-plan-cancel-btn" id="dg-rev-cancel-edit" hidden>Cancel edit</button>
              <button type="button" class="dg-plan-cancel-btn" data-action="close-modal" data-dg-action="close-modal">Close</button>
              <button type="submit" class="dg-btn dg-btn-primary dg-rev-submit" id="dg-rev-submit">Schedule revision</button>
            </div>
          </form>

          <div class="dg-rev-existing" id="dg-rev-existing"></div>
        </div>
      </div>`;

    const titleEl = mc.querySelector('#dg-rev-modal-title');
    const labelEl = mc.querySelector('#dg-rev-label');
    const subjEl = mc.querySelector('#dg-rev-subject');
    const chapEl = mc.querySelector('#dg-rev-chapter');
    const totalEl = mc.querySelector('#dg-rev-total');
    const totalLblEl = mc.querySelector('#dg-rev-total-lbl');
    const startEl = mc.querySelector('#dg-rev-start');
    const endEl = mc.querySelector('#dg-rev-end');
    const skipSunEl = mc.querySelector('#dg-rev-skip-sun');
    const skipMarkedEl = mc.querySelector('#dg-rev-skip-marked');
    const previewEl = mc.querySelector('#dg-rev-preview');
    const submitBtn = mc.querySelector('#dg-rev-submit');
    const cancelEditBtn = mc.querySelector('#dg-rev-cancel-edit');
    const existingEl = mc.querySelector('#dg-rev-existing');
    const unitBtns = Array.from(mc.querySelectorAll('.dg-rev-unit-btn'));
    let unit = 'questions';
    let editingGroup = null;

    function populateChapters(preselect) {
      const cid = String(subjEl.value || '');
      const course = courses.find((c) => String(c.id) === cid);
      const chaps = (course && Array.isArray(course.chapters))
        ? course.chapters.filter((ch) => ch && !/syllabus/i.test(String(ch.name || '')))
        : [];
      chapEl.innerHTML = `<option value="">Whole subject</option>` + chaps.map((ch) => {
        const cn = String(ch.name || ch.originalName || '').trim();
        const sel = preselect && cn.toLowerCase() === String(preselect).toLowerCase() ? ' selected' : '';
        return `<option value="${escapeHtml(cn)}"${sel}>${escapeHtml(cn)}</option>`;
      }).join('');
    }

    function setUnit(u) {
      unit = u === 'pages' ? 'pages' : 'questions';
      unitBtns.forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-unit') === unit));
      totalLblEl.textContent = unit === 'pages' ? 'Total pages' : 'Total questions';
    }

    function resetEditMode() {
      editingGroup = null;
      titleEl.textContent = 'Plan a revision';
      submitBtn.textContent = 'Schedule revision';
      cancelEditBtn.hidden = true;
    }

    function updatePreview() {
      const total = Math.max(0, Math.floor(Number(totalEl.value) || 0));
      const allDates = listRevisionDates(startEl.value, endEl.value, false, false);
      const dates = listRevisionDates(startEl.value, endEl.value, skipSunEl.checked, skipMarkedEl.checked);
      const skippedCount = Math.max(0, allDates.length - dates.length);
      const unitWord = unit === 'pages' ? (total === 1 ? 'page' : 'pages') : (total === 1 ? 'question' : 'questions');

      if (!dates.length) {
        previewEl.innerHTML = `<span class="dg-rev-prev-warn">No active study days in this range (check your dates or skip toggles).</span>`;
        submitBtn.disabled = true;
        return;
      }
      if (total <= 0) {
        previewEl.innerHTML = `<span class="dg-rev-prev-warn">Enter a total count of at least 1 ${unitWord}.</span>`;
        submitBtn.disabled = true;
        return;
      }
      const dist = distributeCountAcrossDates(dates, total);
      submitBtn.disabled = dist.length === 0;
      const minC = Math.min(...dist.map((d) => d.count));
      const maxC = Math.max(...dist.map((d) => d.count));
      const perStr = minC === maxC ? `${minC}/day` : `${minC}–${maxC}/day`;
      const skipNote = skippedCount > 0 ? ` · ${skippedCount} skipped` : '';
      const chips = dist.slice(0, 10).map((d) => `<span class="dg-rev-day-chip tabular">${escapeHtml(formatShortDayMonth(d.date))}: <strong>${d.count}</strong></span>`).join('');
      const more = dist.length > 10 ? `<span class="dg-rev-day-chip">+${dist.length - 10} more</span>` : '';
      previewEl.innerHTML = `
        <div class="dg-rev-prev-head">
          <span><strong>${total} ${unitWord}</strong> across <strong>${dist.length} ${dist.length === 1 ? 'day' : 'days'}</strong>${skipNote}</span>
          <span class="dg-rev-prev-rate tabular">${perStr}</span>
        </div>
        <div class="dg-rev-day-chips">${chips}${more}</div>`;
    }

    function renderExistingList() {
      const groups = listExistingRevisionGroups();
      if (!groups.length) {
        existingEl.innerHTML = '';
        return;
      }
      existingEl.innerHTML = `
        <div class="dg-rev-existing-head">Planned revisions (${groups.length})</div>
        <div class="dg-rev-existing-list">
          ${groups.map((g, idx) => {
            const c = courses.find((x) => String(x.id) === String(g.subjectId));
            const sName = c ? (c.cleanName || c.displayName || String(c.name || '').split('(')[0].trim()) : '';
            const scope = g.scopeLabel || (g.chapter ? `${sName} · ${g.chapter}` : sName) || 'Revision';
            const uWord = g.unit === 'pages' ? 'pages' : 'Qs';
            return `<div class="dg-rev-existing-item" data-rev-idx="${idx}">
              <div class="dg-rev-ex-info">
                <div class="dg-rev-ex-title">${escapeHtml(g.label)}: ${escapeHtml(scope)}</div>
                <div class="dg-rev-ex-meta tabular">${g.total} ${uWord} · ${g.taskIds.length}d · ${escapeHtml(formatShortDayMonth(g.startDate))} – ${escapeHtml(formatShortDayMonth(g.endDate))}</div>
              </div>
              <div class="dg-rev-ex-btns">
                <button type="button" class="dg-rev-mini-btn" data-rev-edit="${idx}">Edit</button>
                <button type="button" class="dg-rev-mini-btn is-del" data-rev-del="${idx}">Delete</button>
              </div>
            </div>`;
          }).join('')}
        </div>`;

      existingEl.querySelectorAll('[data-rev-edit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const g = groups[Number(btn.getAttribute('data-rev-edit'))];
          if (!g) return;
          editingGroup = g;
          labelEl.value = g.label || 'Revision';
          if (g.subjectId) subjEl.value = String(g.subjectId);
          populateChapters(g.chapter || '');
          setUnit(g.unit);
          totalEl.value = String(g.total || 100);
          startEl.value = g.startDate || todayStr;
          endEl.value = g.endDate || defaultEndStr;
          skipSunEl.checked = Boolean(g.skipSundays);
          skipMarkedEl.checked = g.skipMarkedDays !== false;
          titleEl.textContent = 'Edit revision plan';
          submitBtn.textContent = 'Update revision';
          cancelEditBtn.hidden = false;
          updatePreview();
        });
      });

      existingEl.querySelectorAll('[data-rev-del]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const g = groups[Number(btn.getAttribute('data-rev-del'))];
          if (!g) return;
          g.taskIds.forEach((tid) => { DailyGoals.removeTask(tid); });
          if (editingGroup && editingGroup.key === g.key) resetEditMode();
          renderExistingList();
          if (typeof render === 'function') render();
          if (typeof root.showToast === 'function') {
            root.showToast(`Deleted "${g.label}" (${g.taskIds.length} day${g.taskIds.length === 1 ? '' : 's'}).`, 3000);
          }
        });
      });
    }

    unitBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        setUnit(btn.getAttribute('data-unit'));
        updatePreview();
      });
    });

    cancelEditBtn.addEventListener('click', resetEditMode);
    subjEl.addEventListener('change', () => { populateChapters(); updatePreview(); });
    [totalEl, startEl, endEl, skipSunEl, skipMarkedEl].forEach((el) => el.addEventListener('input', updatePreview));
    skipSunEl.addEventListener('change', updatePreview);
    skipMarkedEl.addEventListener('change', updatePreview);

    const backdrop = mc.querySelector('[data-dg-rev-backdrop]');
    if (backdrop) {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) mc.innerHTML = '';
      });
    }

    mc.querySelector('#dg-rev-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const total = Math.max(0, Math.floor(Number(totalEl.value) || 0));
      const dates = listRevisionDates(startEl.value, endEl.value, skipSunEl.checked, skipMarkedEl.checked);
      const dist = distributeCountAcrossDates(dates, total);
      if (!dist.length) return;

      const wasEditing = Boolean(editingGroup);
      if (editingGroup && Array.isArray(editingGroup.taskIds)) {
        editingGroup.taskIds.forEach((tid) => { DailyGoals.removeTask(tid); });
      }

      const cid = String(subjEl.value || '');
      const course = courses.find((c) => String(c.id) === cid);
      const subjName = course ? (course.cleanName || course.displayName || String(course.name || '').split('(')[0].trim()) : '';
      const chapName = String(chapEl.value || '').trim();
      const roundLabel = String(labelEl.value || '').trim() || 'Revision';
      const scopeLabel = chapName ? `${subjName} · ${chapName}` : subjName;
      const iconName = unit === 'pages' ? 'book-open' : 'refresh-cw';
      const groupId = `rev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      const revGroup = {
        id: groupId,
        label: roundLabel,
        subjectId: cid,
        chapter: chapName,
        unit,
        total,
        startDate: startEl.value,
        endDate: endEl.value,
        skipSundays: skipSunEl.checked,
        skipMarkedDays: skipMarkedEl.checked
      };

      dist.forEach((entry) => {
        const uWord = unit === 'pages'
          ? (entry.count === 1 ? 'page' : 'pages')
          : (entry.count === 1 ? 'Q' : 'Qs');
        DailyGoals.addTask({
          title: `${roundLabel}: ${scopeLabel} (${entry.count} ${uWord})`,
          icon: iconName,
          subjectId: cid || null,
          startDate: entry.date,
          endDate: entry.date,
          repeat: 'once',
          target: entry.count,
          revGroup
        });
      });

      mc.innerHTML = '';
      if (typeof render === 'function') render();
      const unitWord = unit === 'pages' ? (total === 1 ? 'page' : 'pages') : (total === 1 ? 'question' : 'questions');
      if (typeof root.showToast === 'function') {
        root.showToast(`${wasEditing ? 'Updated' : 'Scheduled'} ${total} ${unitWord} across ${dist.length} ${dist.length === 1 ? 'day' : 'days'}!`, 4000);
      }
    });

    populateChapters();
    updatePreview();
    renderExistingList();
  }

  Object.assign(DailyGoals, {
    render,
    renderSummary,
    getDayState,
    openDayDetail,
    openAddTaskModal,
    openEditTaskModal,
    openPlanModal,
    openRevisionPlanModal,
    mountSubjectButton
  });
})(typeof window !== 'undefined' ? window : globalThis);
