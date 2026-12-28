/**
 * state.js - Central State Management & Selectors
 * Single source of truth for lecture completion, chapter revisions, and stats.
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AppState = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {

  const STORAGE_KEY = 'gate_cse_amit_khurana_progress_v3';

  function getGlobalHost() {
    if (typeof window !== 'undefined') return window;
    if (typeof globalThis !== 'undefined') return globalThis;
    return null;
  }

  function getActiveUserId() {
    const g = getGlobalHost();
    return (g && g.GATE_ACTIVE_USER_ID) ? String(g.GATE_ACTIVE_USER_ID) : '';
  }

  function getActiveUserDisplayName() {
    const g = getGlobalHost();
    return (g && g.GATE_ACTIVE_USER_NAME) ? String(g.GATE_ACTIVE_USER_NAME) : '';
  }

  function getScopedKey(baseKey) {
    const uid = getActiveUserId();
    return uid ? `${baseKey}::${uid}` : baseKey;
  }

  function setUserNamespace(uid, displayName) {
    const g = getGlobalHost();
    if (g) {
      g.GATE_ACTIVE_USER_ID = uid ? String(uid) : null;
      if (typeof displayName === 'string') {
        g.GATE_ACTIVE_USER_NAME = displayName.trim();
      } else if (!uid) {
        g.GATE_ACTIVE_USER_NAME = '';
      }
    }
  }

  // Deterministic Clock & Date Simulation Helper (?now=YYYY-MM-DDTHH:mm override)
  function getNowDate() {
    if (typeof window !== 'undefined') {
      if (window.location && window.location.search) {
        const match = window.location.search.match(/[?&]now=([^&]+)/);
        if (match && match[1]) {
          const d = new Date(decodeURIComponent(match[1]));
          if (!isNaN(d.getTime())) return d;
        }
      }
      if (window.__DEBUG_NOW__) {
        const d = new Date(window.__DEBUG_NOW__);
        if (!isNaN(d.getTime())) return d;
      }
    }
    return new Date();
  }

  // Helper for Local Date String (YYYY-MM-DD) avoiding UTC midnight shift.
  // When called with no arguments, uses 5:00 AM study-day rollover (00:00–04:59 counts as previous day)
  // for Today's Summary and lecture ticks.
  function getStudyDateObj(dateInput) {
    let d = dateInput ? new Date(dateInput) : getNowDate();
    if (isNaN(d.getTime())) d = getNowDate();
    if (d.getHours() < 5) {
      d.setDate(d.getDate() - 1);
    }
    return d;
  }

  function getLocalDateString(dateInput) {
    const d = dateInput !== undefined ? new Date(dateInput) : getStudyDateObj();
    if (isNaN(d.getTime())) return '';
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // 6:00 AM rollover helper for all other next-day changes (theme, daily log, hero Day N, calendar).
  function getAppDayDateObj(dateInput) {
    let d = dateInput ? new Date(dateInput) : getNowDate();
    if (isNaN(d.getTime())) d = getNowDate();
    if (d.getHours() < 6) {
      d.setDate(d.getDate() - 1);
    }
    return d;
  }

  function getAppDayDateString(dateInput) {
    const d = dateInput !== undefined ? new Date(dateInput) : getAppDayDateObj();
    if (isNaN(d.getTime())) return '';
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // Helper to add days to a YYYY-MM-DD string
  function addDays(dateStr, days) {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + days);
    return getLocalDateString(dt);
  }

  // Single source of truth for exam & daily lecture target
  const EXAM_DATE = '2028-02-02';
  const DAILY_LECTURE_TARGET = 2.5;
  const LECTURE_TARGET_DATE = '2027-09-30';

  // Extract numerical lecture index from title
  function extractLectureNumber(title) {
    if (!title) return 9999;
    const match = title.match(/lecture\s*(\d+)/i) || title.match(/^(\d+)/);
    return match ? parseInt(match[1], 10) : 9999;
  }

  // Normalizes subject name to only the core subject title.
  // Strips "(DM)", "(TOC)", "(Pack of 3)", "for GATE 2027", "- GATE 2028", etc.
  // Works dynamically for all current and upcoming subjects.
  function getCleanSubjectName(name) {
    if (!name || typeof name !== 'string') return '';
    let clean = name;
    if (clean.toLowerCase().includes('discrete math')) return 'Discrete Maths';
    if (clean.toLowerCase().includes('operating system')) return 'Operating Systems';
    if (clean.toLowerCase().includes('database management system')) return 'Database Management Systems';
    if (clean.toLowerCase().includes('database') || clean.toLowerCase().includes('dbms')) return 'Databases (DBMS)';
    if (clean.toLowerCase().includes('architecture') || clean.toLowerCase().includes('cao')) return 'Computer Architecture (CAO)';
    if (/^\s*em\b/i.test(clean) || clean.toLowerCase().includes('engineering math')) return 'Engineering Mathematics';

    // 1. Remove parenthesized content: e.g. (DM), (TOC), (Pack of 3), (EM)
    clean = clean.replace(/\s*\([^)]*\)/g, '');
    // 2. Remove trailing GATE year tags: e.g. "for GATE 2027", "- GATE 2028", ": GATE 2029", "GATE 2028"
    clean = clean.replace(/\s*([:\-–—|]\s*)?(for\s+)?gate(\s+\d{4})?.*$/i, '');
    // 3. Trim trailing punctuation and extra whitespace
    clean = clean.replace(/[:\-–—\s]+$/, '').trim();
    return clean || name;
  }

  // Subject abbreviations map for compact trajectory, tags, and chips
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

  function getSubjectAbbreviation(courseId, name) {
    const id = String(courseId);
    if (SUBJECT_ABBR[id]) return SUBJECT_ABBR[id];
    if (!name || typeof name !== 'string') return id;
    const match = name.match(/\(([^)]+)\)/);
    if (match && match[1].length <= 5 && !match[1].toLowerCase().includes('pack')) {
      return match[1].trim();
    }
    const clean = getCleanSubjectName(name);
    if (clean.toLowerCase().includes('discrete')) return 'DM';
    if (clean.toLowerCase().includes('digital')) return 'DL';
    if (clean.toLowerCase().includes('network')) return 'CN';
    if (clean.toLowerCase().includes('operating')) return 'OS';
    if (clean.toLowerCase().includes('database') || clean.toLowerCase().includes('dbms')) return 'DBMS';
    if (clean.toLowerCase().includes('compiler')) return 'CD';
    if (clean.toLowerCase().includes('architecture') || clean.toLowerCase().includes('cao')) return 'CAO';
    if (clean.toLowerCase().includes('engineering math') || clean.toLowerCase().includes('em')) return 'EM';
    if (clean.toLowerCase().includes('aptitude')) return 'Apt';
    if (clean.toLowerCase().includes('computation')) return 'TOC';
    return clean;
  }

  class Store {
    constructor() {
      this.state = {
        completed_ids: {},
        completed_keys: {},
        chapter_progress: {},
        lecture_dates: {},
        activity_log: {},
        prep_start_date: '2026-11-01',
        userName: 'Nandini :)',
        weeklyTarget: null,
        celebrated_wins: [],
        mocks: [],
        targetMockScore: 70,
        last_updated: new Date().toISOString()
      };
      this.listeners = new Set();
      this.courses = [];
      this.videoMap = new Map();     // id -> video
      this.keyToIdMap = new Map();   // canonicalKey -> id
      this.debounceTimer = null;
      this.activeCourseId = 'home';  // Default: Home Overview
      this.calendarYear = 2026;      // Default: 2026 calendar view (2026 | 2027 | 2028)
      this.calendarMonth = (new Date()).getMonth(); // Default: Current Month (0-11)
      this.calendarFullYearOpen = false; // Collapsible full year grid
      this.mockLogOpen = false;      // Collapsible mock tests drawer
      this.activeTab = 'chapters';   // 'chapters'
      this.lectureFilter = 'all';    // 'all' | 'pending' | 'done'
      this.searchQuery = '';
      this.expandedChapters = new Set();
      this.activeRevIdx = 0;         // Currently visible revision card in carousel (0-5)
      this.theme = 'light';
    }

    // Initialize course data & registries
    initData(courseData) {
      if (!courseData || !courseData.courses) return;
      
      this.courses = courseData.courses.map(rawCourse => {
        const course = JSON.parse(JSON.stringify(rawCourse));
        course.cleanName = rawCourse.cleanName || getCleanSubjectName(rawCourse.name);
        course.displayName = course.cleanName;
        course.abbr = getSubjectAbbreviation(rawCourse.id, rawCourse.name);
        
        // Mark chapters and sort videos
        course.chapters = (course.chapters || []).map(ch => {
          const isSyllabus = ch.name.toLowerCase().includes('syllabus');
          const originalName = ch.name;
          let displayName = ch.name;
          
          // Rename Aptitude chapter display cleanly
          if (course.id === '74' && ch.name.includes('Logical Reasoning')) {
            displayName = 'Logical Reasoning';
          }

          // Get videos belonging to this chapter in their canonical video_ids order
          const videoById = new Map(course.videos.map(v => [v.id, v]));
          let chapterVideos = (ch.video_ids || []).map(id => videoById.get(id)).filter(Boolean);

          // Preserve explicit "lecture N" numbering when a chapter uses sequential lecture numbers
          // (protects batch-uploaded courses like DM/TOC); otherwise preserve canonical upload-time order.
          const hasExplicitLectureNums = chapterVideos.length > 1 && chapterVideos.every(v => /lecture\s*\d+/i.test(v.title || ''));
          if (hasExplicitLectureNums) {
            chapterVideos.sort((a, b) => {
              const numA = extractLectureNumber(a.title);
              const numB = extractLectureNumber(b.title);
              if (numA !== numB) return numA - numB;
              return a.title.localeCompare(b.title);
            });
          } else if (chapterVideos.some(v => Number(v.strtotime) > 0)) {
            chapterVideos.sort((a, b) => {
              const ta = Number(a.strtotime) || 0;
              const tb = Number(b.strtotime) || 0;
              if (ta > 0 && tb > 0 && ta !== tb) return ta - tb;
              if (ta > 0 && tb === 0) return -1;
              if (ta === 0 && tb > 0) return 1;
              return (parseInt(a.id, 10) || 0) - (parseInt(b.id, 10) || 0);
            });
          }

          // Tag videos
          chapterVideos.forEach(v => {
            v.chapterDisplayName = displayName;
            v.chapterOriginalName = originalName;
            v.isSyllabus = isSyllabus;
          });

          return {
            ...ch,
            name: displayName,
            originalName: originalName,
            isSyllabus: isSyllabus,
            videos: chapterVideos,
            lectures: chapterVideos
          };
        });

        // Register videos
        course.videos.forEach(v => {
          const isSyllabus = (course.chapters.some(c => c.isSyllabus && c.video_ids.includes(v.id))) ||
            /^syllabus(\s+(discussion|of\s+\w+))?$/i.test(v.title.trim());
          v.isSyllabus = isSyllabus;
          this.videoMap.set(v.id, v);

          const canonicalKey = `${course.name}:::${v.title}`.trim().toLowerCase();
          this.keyToIdMap.set(canonicalKey, v.id);
        });

        return course;
      });

      this.load();
    }

    // Load progress from localStorage or window.SAVED_PROGRESS (legacy unauthenticated only)
    load() {
      const uid = getActiveUserId();
      const activeKey = getScopedKey(STORAGE_KEY);
      let loaded = null;
      if (typeof localStorage !== 'undefined') {
        try {
          const raw = localStorage.getItem(activeKey);
          if (raw) loaded = JSON.parse(raw);
        } catch (e) {
          console.warn('Failed to parse localStorage progress:', e);
        }
      }

      if (!uid && typeof window !== 'undefined' && window.SAVED_PROGRESS) {
        if (!loaded) {
          loaded = JSON.parse(JSON.stringify(window.SAVED_PROGRESS));
        } else if (Object.keys(loaded.completed_ids || {}).length === 0 && Object.keys(window.SAVED_PROGRESS.completed_ids || {}).length > 0) {
          loaded = JSON.parse(JSON.stringify(window.SAVED_PROGRESS));
        } else if (window.SAVED_PROGRESS.last_updated && loaded.last_updated && window.SAVED_PROGRESS.last_updated > loaded.last_updated) {
          loaded = JSON.parse(JSON.stringify(window.SAVED_PROGRESS));
        }
      }

      if (loaded) {
        this.migrateAndSetState(loaded, false);
      }

      // Load theme preference
      if (typeof localStorage !== 'undefined') {
        const savedTheme = localStorage.getItem('gate_theme');
        if (savedTheme) this.theme = savedTheme;
      }
    }

    readLegacyLocalProgress() {
      if (typeof localStorage === 'undefined') return null;
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    }

    reloadForUser(uid, cloudData, displayName) {
      setUserNamespace(uid, displayName);
      clearTimeout(this.debounceTimer);

      const defaultName = uid
        ? (getActiveUserDisplayName() || 'Aspirant')
        : 'Nandini :)';

      this.state = {
        completed_ids: {},
        completed_keys: {},
        chapter_progress: {},
        lecture_dates: {},
        activity_log: {},
        prep_start_date: '2026-11-01',
        userName: defaultName,
        weeklyTarget: null,
        celebrated_wins: [],
        wins: {},
        selectedTitle: 'Novice Aspirant',
        winsSoundEnabled: false,
        lecture_timestamps: {},
        mocks: [],
        targetMockScore: 70,
        last_updated: new Date().toISOString()
      };

      const scopedKey = getScopedKey(STORAGE_KEY);
      let localScoped = null;
      if (typeof localStorage !== 'undefined') {
        try {
          const raw = localStorage.getItem(scopedKey);
          if (raw) localScoped = JSON.parse(raw);
        } catch (e) {}
      }

      const cloudHasData = cloudData && typeof cloudData === 'object' && Object.keys(cloudData).length > 0;
      const cloudTime = cloudHasData ? (Date.parse(cloudData.last_updated || '') || 0) : 0;
      const localTime = localScoped ? (Date.parse(localScoped.last_updated || '') || 0) : 0;

      let chosen = null;
      if (cloudHasData && (!localScoped || cloudTime >= localTime)) {
        chosen = cloudData;
      } else if (localScoped) {
        chosen = localScoped;
      }

      if (chosen) {
        this.migrateAndSetState(chosen, false);
        if (typeof localStorage !== 'undefined' && cloudHasData && chosen === cloudData) {
          try {
            localStorage.setItem(scopedKey, JSON.stringify(this.state));
          } catch (e) {}
        }
      } else {
        this.notify({ type: 'LOAD' });
      }
    }

    // Migrate old keys to canonical form
    migrateAndSetState(data, triggerSave = true) {
      const completed_ids = {};
      const chapter_progress = {};

      // Migrate completed IDs
      if (data.completed_ids) {
        for (const [id, val] of Object.entries(data.completed_ids)) {
          if (val) completed_ids[id] = true;
        }
      }

      // Migrate completed canonical keys if any ID is missing
      if (data.completed_keys) {
        for (const [key, val] of Object.entries(data.completed_keys)) {
          if (val) {
            const mappedId = this.keyToIdMap.get(key.trim().toLowerCase());
            if (mappedId) {
              completed_ids[mappedId] = true;
            }
          }
        }
      }

      // Migrate chapter progress
      if (data.chapter_progress) {
        for (const [chKey, val] of Object.entries(data.chapter_progress)) {
          if (val && typeof val === 'object') {
            chapter_progress[chKey] = { ...val };
          }
        }
      }

      const lecture_dates = (data.lecture_dates && typeof data.lecture_dates === 'object') ? { ...data.lecture_dates } : {};
      const activity_log = (data.activity_log && typeof data.activity_log === 'object') ? { ...data.activity_log } : {};
      const prep_start_date = data.prep_start_date || '2026-11-01';

      let userName = (typeof data.userName === 'string') ? data.userName.trim() : '';
      const activeUid = getActiveUserId();
      if (!userName && typeof window !== 'undefined' && window.localStorage) {
        try {
          userName = window.localStorage.getItem(getScopedKey('gate_user_name_v1')) || '';
        } catch (e) {}
      }
      if (!userName) {
        userName = activeUid
          ? (getActiveUserDisplayName() || 'Aspirant')
          : 'Nandini :)';
      } else if (!activeUid && userName === 'Nandini') {
        userName = 'Nandini :)';
      }

      const weeklyTarget = (typeof data.weeklyTarget === 'number' && data.weeklyTarget > 0)
        ? Math.round(data.weeklyTarget)
        : (data.weeklyTarget && parseInt(data.weeklyTarget, 10) > 0 ? parseInt(data.weeklyTarget, 10) : null);

      const celebrated_wins = Array.isArray(data.celebrated_wins) ? [...data.celebrated_wins] : [];

      const wins = (data.wins && typeof data.wins === 'object') ? { ...data.wins } : {};
      const selectedTitle = (typeof data.selectedTitle === 'string' && data.selectedTitle.trim()) ? data.selectedTitle.trim() : 'Novice Aspirant';
      const winsSoundEnabled = typeof data.winsSoundEnabled === 'boolean' ? data.winsSoundEnabled : false;
      const lecture_timestamps = (data.lecture_timestamps && typeof data.lecture_timestamps === 'object') ? { ...data.lecture_timestamps } : {};

      const mocks = Array.isArray(data.mocks)
        ? data.mocks.map((m, idx) => ({
            id: m.id || `mock_${idx}_${Date.now()}`,
            date: (typeof m.date === 'string' && m.date.trim()) ? m.date.trim() : getLocalDateString(),
            name: (typeof m.name === 'string') ? m.name.trim() : '',
            score: (typeof m.score === 'number' && !isNaN(m.score)) ? m.score : (parseFloat(m.score) || 0),
            total: (typeof m.total === 'number' && m.total > 0) ? m.total : (parseFloat(m.total) || 100)
          }))
        : [];

      const targetMockScore = (typeof data.targetMockScore === 'number' && data.targetMockScore > 0)
        ? Math.round(data.targetMockScore)
        : (data.targetMockScore && parseInt(data.targetMockScore, 10) > 0 ? parseInt(data.targetMockScore, 10) : 70);

      const rawApt = (data.aptitude_practice && typeof data.aptitude_practice === 'object') ? data.aptitude_practice : {};
      const aptDailyTarget = (typeof rawApt.dailyTarget === 'number' && rawApt.dailyTarget > 0)
        ? Math.round(rawApt.dailyTarget)
        : (parseInt(rawApt.dailyTarget, 10) > 0 ? parseInt(rawApt.dailyTarget, 10) : 15);
      const aptLogs = {};
      if (rawApt.logs && typeof rawApt.logs === 'object') {
        for (const [dKey, entry] of Object.entries(rawApt.logs)) {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(dKey) || !entry || typeof entry !== 'object') continue;
          const cnt = Math.max(0, Math.round(Number(entry.count) || 0));
          if (cnt > 0) {
            aptLogs[dKey] = {
              count: cnt,
              topic: (typeof entry.topic === 'string') ? entry.topic.trim().slice(0, 80) : '',
              updatedAt: (typeof entry.updatedAt === 'string' && entry.updatedAt) ? entry.updatedAt : new Date().toISOString()
            };
          }
        }
      }
      const aptitude_practice = { dailyTarget: aptDailyTarget, logs: aptLogs };

      this.state = {
        completed_ids,
        completed_keys: {}, // Deprecated duplicate, kept empty for canonical new writes
        chapter_progress,
        lecture_dates,
        activity_log,
        prep_start_date,
        userName,
        weeklyTarget,
        celebrated_wins,
        wins,
        selectedTitle,
        winsSoundEnabled,
        lecture_timestamps,
        mocks,
        targetMockScore,
        aptitude_practice,
        last_updated: data.last_updated || new Date().toISOString()
      };

      if (triggerSave) {
        this.save();
      }
      this.syncAllChapterCompletionDates();
      this.notify({ type: 'LOAD' });
    }

    syncAllChapterCompletionDates() {
      const todayStr = getLocalDateString();
      const lecDates = (this.state && this.state.lecture_dates) || {};
      if (!this.state.chapter_progress) this.state.chapter_progress = {};

      (this.courses || []).forEach(c => {
        (c.chapters || []).forEach(ch => {
          if (ch.isSyllabus) return;
          const chName = ch.originalName || ch.name;
          const st = this.chapterStats(c.id, chName);
          if (!st || st.totalVideos === 0) return;
          const chKey = `${c.id}:::${chName}`;
          const existing = this.state.chapter_progress[chKey];
          if (st.isLecturesDone) {
            if (!this.state.chapter_progress[chKey]) this.state.chapter_progress[chKey] = {};
            this.state.chapter_progress[chKey].isLecturesDone = true;
            if (!this.state.chapter_progress[chKey].completed_date) {
              let latestLecDate = '';
              (ch.videos || []).forEach(v => {
                const d = lecDates[v.id];
                if (d && (!latestLecDate || d > latestLecDate)) latestLecDate = d;
              });
              this.state.chapter_progress[chKey].completed_date = latestLecDate || todayStr;
            }
          } else if (existing && (existing.isLecturesDone || existing.completed_date)) {
            existing.isLecturesDone = false;
            existing.completed_date = null;
          }
        });
      });
    }

    // Debounced persist to localStorage
    save() {
      this.state.last_updated = new Date().toISOString();
      if (typeof localStorage !== 'undefined') {
        clearTimeout(this.debounceTimer);
        const targetKey = getScopedKey(STORAGE_KEY);
        this.debounceTimer = setTimeout(() => {
          try {
            localStorage.setItem(targetKey, JSON.stringify(this.state));
            this.notify({ type: 'PERSISTED' });
          } catch (e) {
            console.error('Failed to save to localStorage:', e);
          }
        }, 200);
      }
    }

    // Listeners for reactive updates
    subscribe(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }

    notify(event = {}) {
      for (const fn of this.listeners) {
        try { fn(event); } catch (e) { console.error('Listener error:', e); }
      }
    }

    // --- State Accessors & Mutators ---

    isDone(videoId) {
      return !!(this.state.completed_ids && this.state.completed_ids[videoId]);
    }

    isLectureCompleted(videoId) {
      return this.isDone(videoId);
    }

    toggleLecture(videoId) {
      const current = this.isDone(videoId);
      const todayStr = getLocalDateString();
      if (current) {
        delete this.state.completed_ids[videoId];
        if (this.state.lecture_dates) delete this.state.lecture_dates[videoId];
        if (this.state.lecture_timestamps) delete this.state.lecture_timestamps[videoId];
      } else {
        this.state.completed_ids[videoId] = true;
        if (!this.state.lecture_dates) this.state.lecture_dates = {};
        this.state.lecture_dates[videoId] = todayStr;
        if (!this.state.lecture_timestamps) this.state.lecture_timestamps = {};
        this.state.lecture_timestamps[videoId] = new Date().toISOString();
        if (!this.state.activity_log) this.state.activity_log = {};
        this.state.activity_log[todayStr] = true;
      }

      // Check if all lectures in the chapter are now complete
      const v = this.videoMap.get(videoId);
      if (v) {
        const courseId = v.course_id;
        const chapterName = v.chapterOriginalName || v.chapter;
        const chKey = `${courseId}:::${chapterName}`;
        const st = this.chapterStats(courseId, chapterName);

        if (!this.state.chapter_progress[chKey]) {
          this.state.chapter_progress[chKey] = {};
        }

        if (st && st.isLecturesDone) {
          // The last lecture was completed: automatically log completion & today's local date
          this.state.chapter_progress[chKey].isLecturesDone = true;
          if (!this.state.chapter_progress[chKey].completed_date) {
            this.state.chapter_progress[chKey].completed_date = todayStr;
          }
        } else if (st && !st.isLecturesDone) {
          // Chapter is no longer 100% complete: clear completion flag and date
          this.state.chapter_progress[chKey].isLecturesDone = false;
          this.state.chapter_progress[chKey].completed_date = null;
        }
      }

      this.save();
      this.notify({ type: 'LECTURE_TOGGLED', videoId, isDone: !current });

      if (typeof document !== 'undefined' && typeof CustomEvent === 'function') {
        const vObj = this.videoMap.get(videoId);
        const evtName = !current ? 'lecture:completed' : 'lecture:uncompleted';
        let chDone = false;
        if (vObj && !current) {
          const chName = vObj.chapterOriginalName || vObj.chapter;
          const st = this.chapterStats(vObj.course_id, chName);
          chDone = Boolean(st && st.isLecturesDone);
        }
        document.dispatchEvent(new CustomEvent(evtName, {
          detail: {
            lectureId: videoId,
            index: vObj && typeof vObj.order === 'number' ? vObj.order : -1,
            courseId: vObj ? vObj.course_id : null,
            chapterDone: chDone,
            title: vObj ? vObj.title : ''
          }
        }));
      }

      return !current;
    }

    setChapterLectures(courseId, chapterName, markAllDone) {
      const course = this.courses.find(c => c.id === courseId);
      if (!course) return;
      const chapter = course.chapters.find(ch => ch.name === chapterName || ch.originalName === chapterName);
      if (!chapter) return;

      const todayStr = getLocalDateString();
      if (!this.state.lecture_dates) this.state.lecture_dates = {};
      if (!this.state.activity_log) this.state.activity_log = {};

      (chapter.video_ids || []).forEach(id => {
        if (markAllDone) {
          this.state.completed_ids[id] = true;
          if (!this.state.lecture_dates[id]) {
            this.state.lecture_dates[id] = todayStr;
          }
        } else {
          delete this.state.completed_ids[id];
          delete this.state.lecture_dates[id];
        }
      });

      if (markAllDone && !chapter.isSyllabus) {
        this.state.activity_log[todayStr] = true;
      }

      // Automatically record or clear chapter completion date & flag
      const chKey = `${courseId}:::${chapter.originalName || chapter.name}`;
      if (!this.state.chapter_progress[chKey]) {
        this.state.chapter_progress[chKey] = {};
      }
      if (markAllDone) {
        this.state.chapter_progress[chKey].isLecturesDone = true;
        if (!this.state.chapter_progress[chKey].completed_date) {
          this.state.chapter_progress[chKey].completed_date = todayStr;
        }
      } else {
        this.state.chapter_progress[chKey].isLecturesDone = false;
        this.state.chapter_progress[chKey].completed_date = null;
      }

      this.save();
      this.notify({ type: 'CHAPTER_LECTURES_SET', courseId, chapterName, markAllDone });
    }

    getChapterData(courseId, chapterName) {
      const course = this.courses.find(c => c.id === courseId);
      const chapter = course ? course.chapters.find(ch => ch.name === chapterName || ch.originalName === chapterName) : null;
      const keyOriginal = chapter ? `${courseId}:::${chapter.originalName}` : `${courseId}:::${chapterName}`;
      const keyDirect = `${courseId}:::${chapterName}`;
      return this.state.chapter_progress[keyOriginal] || this.state.chapter_progress[keyDirect] || {};
    }

    setChapterDate(courseId, chapterName, dateStr) {
      const course = this.courses.find(c => c.id === courseId);
      const chapter = course ? course.chapters.find(ch => ch.name === chapterName || ch.originalName === chapterName) : null;
      const chKey = chapter ? `${courseId}:::${chapter.originalName}` : `${courseId}:::${chapterName}`;
      
      if (!this.state.chapter_progress[chKey]) {
        this.state.chapter_progress[chKey] = {};
      }
      const cleanDate = dateStr ? dateStr.trim() : null;
      this.state.chapter_progress[chKey].completed_date = cleanDate;
      if (cleanDate) {
        if (!this.state.activity_log) this.state.activity_log = {};
        this.state.activity_log[cleanDate] = true;
      }
      this.save();
      this.notify({ type: 'CHAPTER_DATE_CHANGED', courseId, chapterName, date: dateStr });
    }

    setRevision(courseId, chapterName, revisionKey, value) {
      const course = this.courses.find(c => c.id === courseId);
      const chapter = course ? course.chapters.find(ch => ch.name === chapterName || ch.originalName === chapterName) : null;
      const chKey = chapter ? `${courseId}:::${chapter.originalName}` : `${courseId}:::${chapterName}`;

      if (!this.state.chapter_progress[chKey]) {
        this.state.chapter_progress[chKey] = {};
      }

      const chData = this.state.chapter_progress[chKey];
      chData[revisionKey] = !!value;
      if (value) {
        const todayStr = getLocalDateString();
        chData[`${revisionKey}_date`] = todayStr;
        if (!this.state.activity_log) this.state.activity_log = {};
        this.state.activity_log[todayStr] = true;
      } else {
        delete chData[`${revisionKey}_date`];
      }

      this.save();
      this.notify({ type: 'REVISION_CHANGED', courseId, chapterName, revisionKey, value });
    }

    setRevisionDate(courseId, chapterName, revisionKey, dateStr) {
      const course = this.courses.find(c => c.id === courseId);
      const chapter = course ? course.chapters.find(ch => ch.name === chapterName || ch.originalName === chapterName) : null;
      const chKey = chapter ? `${courseId}:::${chapter.originalName}` : `${courseId}:::${chapterName}`;

      if (!this.state.chapter_progress[chKey]) {
        this.state.chapter_progress[chKey] = {};
      }

      const chData = this.state.chapter_progress[chKey];
      if (dateStr && dateStr.trim()) {
        const cleanDate = dateStr.trim();
        chData[revisionKey] = true;
        chData[`${revisionKey}_date`] = cleanDate;
        if (!this.state.activity_log) this.state.activity_log = {};
        this.state.activity_log[cleanDate] = true;
      } else {
        chData[revisionKey] = false;
        delete chData[`${revisionKey}_date`];
      }

      this.save();
      this.notify({ type: 'REVISION_DATE_CHANGED', courseId, chapterName, revisionKey, date: dateStr });
    }

    setLectureDate(videoId, dateStr) {
      if (!this.state.lecture_dates) this.state.lecture_dates = {};
      if (dateStr && dateStr.trim()) {
        const clean = dateStr.trim();
        this.state.lecture_dates[videoId] = clean;
        this.state.completed_ids[videoId] = true;
        if (!this.state.lecture_timestamps) this.state.lecture_timestamps = {};
        this.state.lecture_timestamps[videoId] = new Date().toISOString();
        if (!this.state.activity_log) this.state.activity_log = {};
        this.state.activity_log[clean] = true;
      } else {
        delete this.state.lecture_dates[videoId];
        if (this.state.lecture_timestamps) delete this.state.lecture_timestamps[videoId];
      }
      this.save();
      this.notify({ type: 'LECTURE_DATE_CHANGED', videoId, date: dateStr });
    }

    // --- Statistics & Computations ---

    chapterStats(courseId, chapterName) {
      const course = this.courses.find(c => c.id === courseId);
      if (!course) return null;
      const chapter = course.chapters.find(ch => ch.name === chapterName || ch.originalName === chapterName);
      if (!chapter) return null;

      const videos = chapter.videos || [];
      const totalVideos = videos.length;
      let completedVideos = 0;
      let totalSecs = 0;
      let completedSecs = 0;

      videos.forEach(v => {
        totalSecs += (v.duration_in_secs || 0);
        if (this.isDone(v.id)) {
          completedVideos++;
          completedSecs += (v.duration_in_secs || 0);
        }
      });

      const chData = this.getChapterData(courseId, chapter.originalName || chapter.name);
      const isLecturesDone = totalVideos > 0 && completedVideos === totalVideos;

      let status = 'not-started';
      let statusLabel = 'Not started';

      if (completedVideos > 0 && completedVideos < totalVideos) {
        status = 'started';
        statusLabel = 'Started';
      } else if (isLecturesDone) {
        const hasAllRevs = chData.r1 && chData.r2 && chData.r3 && chData.r4 && chData.pyq1 && chData.pyq2;
        const hasAnyRev = chData.r1 || chData.r2 || chData.r3 || chData.r4 || chData.pyq1 || chData.pyq2;
        if (hasAllRevs) {
          status = 'mastered';
          statusLabel = 'Mastered';
        } else if (hasAnyRev) {
          status = 'revising';
          statusLabel = 'Revision';
        } else {
          status = 'lectures-done';
          statusLabel = 'Lectures Done';
        }
      }

      return {
        chapter,
        totalVideos,
        completedVideos,
        totalSecs,
        completedSecs,
        totalHours: (totalSecs / 3600).toFixed(1),
        completedHours: (completedSecs / 3600).toFixed(1),
        isLecturesDone,
        chData,
        status,
        statusLabel
      };
    }

    courseStats(courseId) {
      const course = this.courses.find(c => c.id === courseId);
      if (!course) return null;

      let totalLectures = 0;
      let completedLectures = 0;
      let totalSecs = 0;
      let completedSecs = 0;
      let totalChapters = 0;
      let completedChapters = 0;
      let totalRevisionsDone = 0;

      // Exclude syllabus from core stats counts
      course.chapters.forEach(ch => {
        if (ch.isSyllabus) return;
        totalChapters++;

        const st = this.chapterStats(courseId, ch.originalName || ch.name);
        if (st.isLecturesDone) completedChapters++;

        const chData = st.chData;
        if (chData.r1) totalRevisionsDone++;
        if (chData.r2) totalRevisionsDone++;
        if (chData.r3) totalRevisionsDone++;
        if (chData.r4) totalRevisionsDone++;
        if (chData.pyq1) totalRevisionsDone++;
        if (chData.pyq2) totalRevisionsDone++;
      });

      course.videos.forEach(v => {
        if (v.isSyllabus) return;
        totalLectures++;
        totalSecs += (v.duration_in_secs || 0);
        if (this.isDone(v.id)) {
          completedLectures++;
          completedSecs += (v.duration_in_secs || 0);
        }
      });

      const percent = totalLectures > 0 ? Math.round((completedLectures / totalLectures) * 100) : 0;

      let latestDate = null;
      course.chapters.forEach(ch => {
        const st = this.chapterStats(courseId, ch.originalName || ch.name);
        const cd = st.chData;
        const dates = [cd.completed_date, cd.r1_date, cd.r2_date, cd.r3_date, cd.r4_date, cd.pyq1_date, cd.pyq2_date].filter(Boolean);
        dates.forEach(d => {
          if (!latestDate || d > latestDate) latestDate = d;
        });
      });

      return {
        course,
        totalLectures,
        completedLectures,
        totalHours: (totalSecs / 3600).toFixed(1),
        completedHours: (completedSecs / 3600).toFixed(1),
        totalChapters,
        completedChapters,
        totalRevisionsDone,
        revisionPasses: totalRevisionsDone,
        latestDate,
        percent
      };
    }

    overallStats() {
      let totalLectures = 0;
      let completedLectures = 0;
      let totalSecs = 0;
      let completedSecs = 0;
      let totalChapters = 0;
      let completedChapters = 0;
      let totalRevisionsDone = 0;

      this.courses.forEach(c => {
        const cStats = this.courseStats(c.id);
        if (!cStats) return;
        totalLectures += cStats.totalLectures;
        completedLectures += cStats.completedLectures;
        totalChapters += cStats.totalChapters;
        completedChapters += cStats.completedChapters;
        totalRevisionsDone += cStats.totalRevisionsDone;
      });

      this.courses.forEach(c => {
        c.videos.forEach(v => {
          if (v.isSyllabus) return;
          totalSecs += (v.duration_in_secs || 0);
          if (this.isDone(v.id)) {
            completedSecs += (v.duration_in_secs || 0);
          }
        });
      });

      const percent = totalLectures > 0 ? Math.round((completedLectures / totalLectures) * 100) : 0;

      return {
        totalLectures,
        completedLectures,
        totalHours: (totalSecs / 3600).toFixed(1),
        completedHours: (completedSecs / 3600).toFixed(1),
        totalChapters,
        completedChapters,
        totalRevisionsDone,
        percent
      };
    }

    // Find the next unwatched lecture in the current course
    getNextUnwatchedLecture(courseId) {
      const course = this.courses.find(c => c.id === courseId);
      if (!course) return null;

      for (const ch of course.chapters) {
        if (ch.isSyllabus) continue;
        for (const v of ch.videos) {
          if (!this.isDone(v.id)) {
            return { video: v, chapter: ch, course };
          }
        }
      }
      return null;
    }

    // Compute revision plan items: due today, overdue, upcoming
    getRevisionSchedule(courseId = null) {
      const today = getLocalDateString();
      const items = [];

      const targetCourses = courseId ? this.courses.filter(c => c.id === courseId) : this.courses;

      targetCourses.forEach(c => {
        c.chapters.forEach(ch => {
          if (ch.isSyllabus) return;
          const st = this.chapterStats(c.id, ch.originalName || ch.name);
          if (!st.isLecturesDone) return; // Only chapters with lectures completed

          const chData = st.chData;
          const baseDate = chData.completed_date || today;

          // Steps: [key, label, daysAfterPrevious]
          const stages = [
            { key: 'r1', label: 'Revision 1', days: 3, prevDate: baseDate },
            { key: 'r2', label: 'Revision 2', days: 14, prevDate: chData.r1_date || addDays(baseDate, 3) },
            { key: 'r3', label: 'Revision 3', days: 30, prevDate: chData.r2_date || addDays(baseDate, 17) },
            { key: 'r4', label: 'Revision 4', days: 60, prevDate: chData.r3_date || addDays(baseDate, 47) }
          ];

          for (let i = 0; i < stages.length; i++) {
            const stage = stages[i];
            // If already completed, check next
            if (chData[stage.key]) continue;

            // First uncompleted revision is due
            const dueDate = addDays(stage.prevDate, stage.days);
            let category = 'upcoming';
            if (dueDate < today) category = 'overdue';
            else if (dueDate === today) category = 'due-today';

            items.push({
              courseId: c.id,
              courseName: c.cleanName || c.name,
              chapterName: ch.name,
              originalChapterName: ch.originalName,
              revisionKey: stage.key,
              label: stage.label,
              dueDate,
              category
            });
            break; // Only next pending revision per chapter
          }
        });
      });

      return {
        overdue: items.filter(i => i.category === 'overdue'),
        dueToday: items.filter(i => i.category === 'due-today'),
        upcoming: items.filter(i => i.category === 'upcoming')
      };
    }

    // Generate compact plain text syllabus of all courses and lectures
    generateSyllabusText() {
      function formatCompactDuration(secs) {
        const h = Math.floor(secs / 3600);
        const m = Math.floor((secs % 3600) / 60);
        const s = secs % 60;
        if (h > 0) return `${h}h ${m > 0 ? m + 'm' : ''}`.trim();
        if (m > 0) return `${m}m ${s > 0 ? s + 's' : ''}`.trim();
        return `${s}s`;
      }

      let out = 'GATE CSE COMPLETE SYLLABUS & LECTURE LIST\n';
      out += '=========================================\n\n';

      let grandTotalSecs = 0;
      let grandTotalLectures = 0;

      this.courses.forEach((c, cIdx) => {
        let cSecs = 0;
        c.videos.forEach(v => cSecs += (v.duration_in_secs || 0));
        grandTotalSecs += cSecs;
        grandTotalLectures += c.videos.length;

        out += `${cIdx + 1}. ${(c.cleanName || c.name).toUpperCase()} (${c.videos.length} lectures, ${formatCompactDuration(cSecs)})\n`;
        out += '-'.repeat(60) + '\n';

        let subjLecSerial = 1;
        c.chapters.forEach(ch => {
          let chSecs = 0;
          ch.videos.forEach(v => chSecs += (v.duration_in_secs || 0));
          out += `  [${ch.name}] (${ch.videos.length} lec, ${formatCompactDuration(chSecs)})\n`;
          ch.videos.forEach(v => {
            out += `    ${subjLecSerial++}. ${v.title} (${formatCompactDuration(v.duration_in_secs || 0)})\n`;
          });
          out += '\n';
        });
        out += '\n';
      });

      out += '============================================================\n';
      out += 'GRAND TOTAL SUMMARY\n';
      out += `Total Subjects: ${this.courses.length}\n`;
      out += `Total Lectures: ${grandTotalLectures}\n`;
      out += `Total Duration: ${Math.floor(grandTotalSecs / 3600)}h ${Math.floor((grandTotalSecs % 3600) / 60)}m (${(grandTotalSecs / 3600).toFixed(1)} hours)\n`;
      out += '============================================================\n';

      return out;
    }

    // --- Activity & Exam Tracker Selectors ---

    getActivityMap() {
      const map = {};
      const notExplicitMissed = (d) => !this.state.activity_log || this.state.activity_log[d] !== false;
      if (this.state.activity_log) {
        for (const [d, v] of Object.entries(this.state.activity_log)) {
          if (v) map[d] = true;
        }
      }
      if (this.state.lecture_dates) {
        for (const d of Object.values(this.state.lecture_dates)) {
          if (d && typeof d === 'string' && notExplicitMissed(d)) map[d] = true;
        }
      }
      if (this.state.chapter_progress) {
        for (const ch of Object.values(this.state.chapter_progress)) {
          if (!ch) continue;
          ['completed_date', 'r1_date', 'r2_date', 'r3_date', 'r4_date', 'pyq1_date', 'pyq2_date'].forEach(k => {
            if (ch[k] && typeof ch[k] === 'string' && notExplicitMissed(ch[k])) map[ch[k]] = true;
          });
        }
      }
      // Daily Log: any ticked lecture item or task marks that date active
      try {
        const dgApi = (typeof window !== 'undefined' && window.DailyGoals) || (typeof root !== 'undefined' && root.DailyGoals) || null;
        if (dgApi && typeof dgApi.getAll === 'function') {
          const dg = dgApi.getAll();
          if (dg && Array.isArray(dg.items)) {
            dg.items.forEach(it => {
              if (it && it.done && typeof it.date === 'string' && it.date && notExplicitMissed(it.date)) {
                map[it.date] = true;
              }
            });
          }
          if (dg && Array.isArray(dg.tasks)) {
            dg.tasks.forEach(t => {
              if (!t || !t.progressByDate || typeof t.progressByDate !== 'object') return;
              for (const [d, val] of Object.entries(t.progressByDate)) {
                if (d && (val === true || (typeof val === 'number' && val > 0)) && notExplicitMissed(d)) {
                  map[d] = true;
                }
              }
            });
          }
        }
      } catch (_) {}
      // Study Timer (Focus): >= 30 minutes (1800s) studied on a day marks that date active
      try {
        const fe = (typeof window !== 'undefined' && window.AppFocusEngine) || (typeof root !== 'undefined' && root.AppFocusEngine) || null;
        if (fe && typeof fe.getAllSlices === 'function') {
          const daySecs = Object.create(null);
          const slices = fe.getAllSlices(true, null) || [];
          slices.forEach(sl => {
            if (sl && sl.dateKey && sl.secs > 0) {
              daySecs[sl.dateKey] = (daySecs[sl.dateKey] || 0) + sl.secs;
            }
          });
          for (const [d, secs] of Object.entries(daySecs)) {
            if (secs >= 1800 && notExplicitMissed(d)) {
              map[d] = true;
            }
          }
        }
      } catch (_) {}
      return map;
    }

    getDaysRemainingToExam() {
      const today = getAppDayDateString();
      const examDate = new Date(EXAM_DATE + 'T00:00:00');
      const todayDate = new Date(today + 'T00:00:00');
      return Math.max(0, Math.round((examDate - todayDate) / (1000 * 60 * 60 * 24)));
    }

    getLectureGoalDateIso() {
      return (this.state && this.state.lecture_target_date) || LECTURE_TARGET_DATE;
    }

    getDaysRemainingToLectureTarget() {
      const today = getAppDayDateString();
      const targetDate = new Date(this.getLectureGoalDateIso() + 'T00:00:00');
      const todayDate = new Date(today + 'T00:00:00');
      return Math.max(0, Math.round((targetDate - todayDate) / (1000 * 60 * 60 * 24)));
    }

    getStudyDaysRemainingToLectureTarget() {
      return this.getDaysRemainingToLectureTarget();
    }

    getDailyLectureTarget() {
      const overall = this.overallStats ? this.overallStats() : { totalLectures: 0, completedLectures: 0 };
      const remaining = Math.max(0, (overall.totalLectures || 0) - (overall.completedLectures || 0));
      if (remaining === 0) return 0;
      const daysLeft = this.getDaysRemainingToLectureTarget();
      if (daysLeft <= 0) return remaining;
      return remaining / daysLeft;
    }

    getLectureTargetDateStr() {
      const overall = this.overallStats ? this.overallStats() : { totalLectures: 0, completedLectures: 0 };
      const remaining = Math.max(0, (overall.totalLectures || 0) - (overall.completedLectures || 0));
      return remaining > 0 ? this.getLectureGoalDateIso() : getAppDayDateString();
    }

    getChaptersRemaining() {
      const overall = this.overallStats();
      return Math.max(0, overall.totalChapters - overall.completedChapters);
    }

    getRevisionGridStats() {
      let r1 = 0, r2 = 0, r3 = 0, r4 = 0, pyq1 = 0, pyq2 = 0;
      let total = 0;

      this.courses.forEach(c => {
        c.chapters.forEach(ch => {
          if (ch.isSyllabus) return;
          total++;
          const d = this.getChapterData(c.id, ch.originalName || ch.name);
          if (d.r1) r1++;
          if (d.r2) r2++;
          if (d.r3) r3++;
          if (d.r4) r4++;
          if (d.pyq1) pyq1++;
          if (d.pyq2) pyq2++;
        });
      });

      return {
        totalChapters: total || 29,
        r1: { count: r1, percent: total > 0 ? Math.round((r1 / total) * 100) : 0 },
        r2: { count: r2, percent: total > 0 ? Math.round((r2 / total) * 100) : 0 },
        r3: { count: r3, percent: total > 0 ? Math.round((r3 / total) * 100) : 0 },
        r4: { count: r4, percent: total > 0 ? Math.round((r4 / total) * 100) : 0 },
        pyq1: { count: pyq1, percent: total > 0 ? Math.round((pyq1 / total) * 100) : 0 },
        pyq2: { count: pyq2, percent: total > 0 ? Math.round((pyq2 / total) * 100) : 0 }
      };
    }

    setDateColor(dateStr, color) {
      if (!this.state.activity_log) this.state.activity_log = {};
      if (color === 'active') {
        this.state.activity_log[dateStr] = true;
      } else if (color === 'missed') {
        this.state.activity_log[dateStr] = false;
      } else if (color === 'default' || color === 'reset') {
        delete this.state.activity_log[dateStr];
      }
      this.save();
      this.notify({ type: 'DATE_COLOR_CHANGED', dateStr, color });
    }

    toggleDateColor(dateStr) {
      const current = this.getDateStatus(dateStr);
      const next = (current === 'active') ? 'missed' : 'active';
      this.setDateColor(dateStr, next);
      return next;
    }

    getDateStatus(dateStr) {
      if (dateStr === EXAM_DATE) return 'exam';
      const now = getNowDate();
      const today = getAppDayDateString();

      // Explicit red/missed day override from activity_log
      if (this.state.activity_log && this.state.activity_log[dateStr] === false) {
        return 'missed';
      }

      const activityMap = this.getActivityMap();

      if (activityMap[dateStr]) return 'active';
      if (dateStr > today) return 'future';
      const [sy, sm, sd] = dateStr.split('-').map(Number);
      if (new Date(sy, sm - 1, sd).getDay() === 0) return 'rest'; // Sundays are planned day off
      if (dateStr === today) return 'today';

      // dateStr < today
      const yesterday = addDays(today, -1);
      if (dateStr === yesterday && now.getHours() < 6) {
        return 'pending'; // Cutoff is 6 AM of following morning
      }

      const start = this.state.prep_start_date || '2026-09-01';
      if (dateStr >= start) {
        return 'missed'; // Soft rose: past 6 AM cutoff with no activity
      }
      return 'past';
    }

    // Read-only helper: month stats & current study streak
    getMonthStats(year, month) {
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      let activeDays = 0;
      let blankDays = 0;
      const today = getAppDayDateString();

      for (let d = 1; d <= daysInMonth; d++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const status = this.getDateStatus(dateStr);
        if (status === 'active') {
          activeDays++;
        } else if (status === 'missed') {
          blankDays++;
        }
      }

      // Calculate streak ending on today or yesterday (Sundays off don't break streaks)
      let streak = 0;
      let checkDate = today;
      while (checkDate && this.getDateStatus(checkDate) === 'rest') {
        checkDate = addDays(checkDate, -1);
      }
      if (this.getDateStatus(checkDate) !== 'active') {
        checkDate = addDays(checkDate, -1);
      }
      while (checkDate) {
        const st = this.getDateStatus(checkDate);
        if (st === 'active') { streak++; checkDate = addDays(checkDate, -1); }
        else if (st === 'rest') { checkDate = addDays(checkDate, -1); }
        else break;
      }

      return {
        activeDays,
        blankDays,
        currentStreak: streak
      };
    }

    // Read-only helper: overall study consistency and streaks across all days
    getOverallConsistencyStats() {
      const map = this.getActivityMap();
      const activeDates = Object.keys(map).sort();
      const totalActive = activeDates.length;
      let maxStreak = 0;
      let tempStreak = 0;
      let prevDate = null;
      for (const d of activeDates) {
        if (prevDate) {
          let expected = addDays(prevDate, 1);
          while (expected < d) {
            const [ey, em, ed] = expected.split('-').map(Number);
            if (new Date(ey, em - 1, ed).getDay() === 0) expected = addDays(expected, 1);
            else break;
          }
          if (d === expected) {
            tempStreak++;
          } else {
            tempStreak = 1;
          }
        } else {
          tempStreak = 1;
        }
        if (tempStreak > maxStreak) maxStreak = tempStreak;
        prevDate = d;
      }

      const appToday = getAppDayDateString();
      const studyToday = getLocalDateString();
      const today = (studyToday > appToday && map[studyToday]) ? studyToday : appToday;
      const isSun = (ds) => { const [y, m, day] = ds.split('-').map(Number); return new Date(y, m - 1, day).getDay() === 0; };
      let currentStreak = 0;
      let checkDate = today;
      while (checkDate && !map[checkDate] && isSun(checkDate)) checkDate = addDays(checkDate, -1);
      if (!map[checkDate]) {
        checkDate = addDays(checkDate, -1);
      }
      while (checkDate) {
        if (map[checkDate]) { currentStreak++; checkDate = addDays(checkDate, -1); }
        else if (isSun(checkDate)) { checkDate = addDays(checkDate, -1); }
        else break;
      }

      return {
        totalActive,
        longestStreak: maxStreak,
        currentStreak
      };
    }

    // Read-only helper: Get all activity and marks completed on a given date (defaults to today)
    getTodayActivity(customDate) {
      const todayStr = customDate || getLocalDateString();
      const lectures = [];
      const revisions = [];
      const pyqs = [];
      const chaptersCompleted = [];
      let totalDurationSecs = 0;

      // 1. Lectures watched on todayStr
      if (this.state.lecture_dates) {
        for (const [vidId, dStr] of Object.entries(this.state.lecture_dates)) {
          if (dStr === todayStr && this.isLectureCompleted(vidId)) {
            const vid = this.videoMap.get(String(vidId));
            if (vid) {
              totalDurationSecs += (vid.duration_in_secs || 0);
              const course = this.courses.find(c => c.id === vid.course_id);
              lectures.push({
                id: vid.id,
                title: vid.title,
                duration: vid.duration,
                durationSecs: vid.duration_in_secs || 0,
                courseId: vid.course_id,
                courseName: course ? (course.cleanName || course.displayName || course.name) : '',
                chapter: vid.chapter || ''
              });
            } else {
              lectures.push({
                id: vidId,
                title: `Lecture ${vidId}`,
                duration: '',
                durationSecs: 0,
                courseId: '',
                courseName: '',
                chapter: ''
              });
            }
          }
        }
      }

      // 2. Chapter progress: completed_date, revisions, pyqs on todayStr
      if (this.state.chapter_progress) {
        for (const [key, ch] of Object.entries(this.state.chapter_progress)) {
          if (!ch) continue;
          const [courseId, chName] = key.split(':::');
          const course = this.courses.find(c => c.id === courseId);
          const courseName = course ? (course.cleanName || course.displayName || course.name) : '';

          if (ch.completed_date === todayStr) {
            chaptersCompleted.push({
              courseId,
              courseName,
              chapterName: chName
            });
          }
          ['r1', 'r2', 'r3', 'r4'].forEach(rk => {
            if (ch[rk] && ch[rk + '_date'] === todayStr) {
              revisions.push({
                courseId,
                courseName,
                chapterName: chName,
                pass: rk.toUpperCase()
              });
            }
          });
          ['pyq1', 'pyq2'].forEach(pk => {
            if (ch[pk] && ch[pk + '_date'] === todayStr) {
              pyqs.push({
                courseId,
                courseName,
                chapterName: chName,
                pass: pk.toUpperCase()
              });
            }
          });
        }
      }

      // 3. Mocks taken on todayStr
      const mocks = (this.state.mocks || []).filter(m => m && m.date === todayStr);

      const hours = +(totalDurationSecs / 3600).toFixed(1);
      const totalItems = lectures.length + revisions.length + pyqs.length + chaptersCompleted.length + mocks.length;

      return {
        date: todayStr,
        lectures,
        revisions,
        pyqs,
        chaptersCompleted,
        mocks,
        totalDurationSecs,
        hours,
        totalItems
      };
    }

    // Read-only helper: Get most recent active study date
    getLatestActivityDate() {
      const map = this.getActivityMap();
      const dates = Object.keys(map).sort();
      return dates.length > 0 ? dates[dates.length - 1] : null;
    }

    setUserName(name) {
      const clean = (typeof name === 'string') ? name.trim() : '';
      this.state.userName = clean;
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem(getScopedKey('gate_user_name_v1'), clean);
        }
      } catch (e) {}
      this.save();
      this.notify({ type: 'USER_NAME_CHANGED', userName: clean });
    }

    getUserName() {
      const name = this.state.userName;
      const uid = getActiveUserId();
      if (!name) return uid ? (getActiveUserDisplayName() || 'Aspirant') : 'Nandini :)';
      if (!uid && name === 'Nandini') return 'Nandini :)';
      return name;
    }

    setWeeklyTarget(target) {
      const val = (typeof target === 'number' && target > 0)
        ? Math.round(target)
        : (target && parseInt(target, 10) > 0 ? parseInt(target, 10) : null);
      this.state.weeklyTarget = val;
      this.save();
      this.notify({ type: 'WEEKLY_TARGET_CHANGED', weeklyTarget: val });
    }

    getWeeklyTarget() {
      return this.state.weeklyTarget || null;
    }

    addCelebratedWin(winId) {
      if (!winId) return;
      if (!this.state.celebrated_wins) this.state.celebrated_wins = [];
      if (!this.state.celebrated_wins.includes(winId)) {
        this.state.celebrated_wins.push(winId);
        this.save();
      }
    }

    isWinCelebrated(winId) {
      return Array.isArray(this.state.celebrated_wins) && this.state.celebrated_wins.includes(winId);
    }

    getWeekProgress(nowDate) {
      return getWeekProgress(this, nowDate);
    }

    getNextMilestone(nowDate) {
      return getNextMilestone(this, nowDate);
    }

    getRecentWins(nowDate) {
      return getRecentWins(this, nowDate);
    }

    addMock({ date, name, score, total }) {
      if (!this.state.mocks) this.state.mocks = [];
      const cleanDate = (date && typeof date === 'string') ? date.trim() : getLocalDateString();
      const cleanName = (name && typeof name === 'string') ? name.trim() : '';
      const cleanScore = (typeof score === 'number' && !isNaN(score)) ? score : (parseFloat(score) || 0);
      const cleanTotal = (typeof total === 'number' && total > 0) ? total : (parseFloat(total) || 100);
      const id = `mock_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
      this.state.mocks.push({ id, date: cleanDate, name: cleanName, score: cleanScore, total: cleanTotal });
      this.state.mocks.sort((a, b) => (a.date || '').localeCompare(b.date || ''));
      this.save();
      this.notify({ type: 'MOCK_ADDED', mock: { id, date: cleanDate, name: cleanName, score: cleanScore, total: cleanTotal } });
    }

    deleteMock(mockId) {
      if (!this.state.mocks || !mockId) return;
      this.state.mocks = this.state.mocks.filter(m => m.id !== mockId);
      this.save();
      this.notify({ type: 'MOCK_DELETED', mockId });
    }

    setTargetMockScore(val) {
      const clean = (typeof val === 'number' && val > 0 && val <= 100)
        ? Math.round(val)
        : (parseInt(val, 10) || 70);
      this.state.targetMockScore = clean;
      this.save();
      this.notify({ type: 'TARGET_MOCK_SCORE_CHANGED', targetMockScore: clean });
    }

    getMocks() {
      return [...(this.state.mocks || [])];
    }

    getTargetMockScore() {
      return this.state.targetMockScore || 70;
    }

    getReadiness() {
      return getReadiness(this);
    }

    getWeakestArea() {
      return getWeakestArea(this);
    }

    getMockTrend() {
      return getMockTrend(this);
    }

    getReasonOfDay(reasons, nowDate) {
      return getReasonOfDay(reasons, nowDate);
    }

    getNowDate() {
      return getNowDate();
    }

    getNow() {
      return getNowDate();
    }

    getWins() {
      return this.state.wins || {};
    }

    unlockWin(id, dateStr) {
      if (!this.state.wins) this.state.wins = {};
      if (!this.state.wins[id]) {
        this.state.wins[id] = {
          unlockedAt: dateStr || new Date().toISOString(),
          seen: false
        };
        this.save();
        this.notify({ type: 'WIN_UNLOCKED', id });
        return true;
      }
      return false;
    }

    markWinSeen(id) {
      if (this.state.wins && this.state.wins[id] && !this.state.wins[id].seen) {
        this.state.wins[id].seen = true;
        this.save();
        this.notify({ type: 'WIN_SEEN', id });
      }
    }

    markAllWinsSeen() {
      if (!this.state.wins) return;
      let changed = false;
      Object.keys(this.state.wins).forEach(id => {
        if (!this.state.wins[id].seen) {
          this.state.wins[id].seen = true;
          changed = true;
        }
      });
      if (changed) {
        this.save();
        this.notify({ type: 'ALL_WINS_SEEN' });
      }
    }

    getSelectedTitle() {
      return this.state.selectedTitle || 'Novice Aspirant';
    }

    setSelectedTitle(title) {
      if (!title || typeof title !== 'string') return;
      this.state.selectedTitle = title.trim();
      this.save();
      this.notify({ type: 'TITLE_CHANGED', title: this.state.selectedTitle });
    }

    isWinsSoundEnabled() {
      return !!this.state.winsSoundEnabled;
    }

    setWinsSoundEnabled(flag) {
      this.state.winsSoundEnabled = !!flag;
      this.save();
      this.notify({ type: 'WINS_SOUND_TOGGLED', enabled: this.state.winsSoundEnabled });
    }

    setCalendarYear(year) {
      this.calendarYear = Math.max(2026, Math.min(2028, parseInt(year, 10) || 2026));
      this.notify({ type: 'CALENDAR_YEAR_CHANGED', year: this.calendarYear });
    }

    getAptitudePractice() {
      if (!this.state.aptitude_practice || typeof this.state.aptitude_practice !== 'object') {
        this.state.aptitude_practice = { dailyTarget: 15, logs: {} };
      }
      if (!this.state.aptitude_practice.logs || typeof this.state.aptitude_practice.logs !== 'object') {
        this.state.aptitude_practice.logs = {};
      }
      if (!this.state.aptitude_practice.dailyTarget || this.state.aptitude_practice.dailyTarget <= 0) {
        this.state.aptitude_practice.dailyTarget = 15;
      }
      return this.state.aptitude_practice;
    }

    setAptitudeDayCount(dateStr, count, topic = '') {
      if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return;
      const apt = this.getAptitudePractice();
      const parsedCount = Math.max(0, Math.round(Number(count) || 0));
      const cleanTopic = (typeof topic === 'string') ? topic.trim().slice(0, 80) : '';
      if (parsedCount > 0) {
        apt.logs[dateStr] = {
          count: parsedCount,
          topic: cleanTopic,
          updatedAt: new Date().toISOString()
        };
      } else {
        delete apt.logs[dateStr];
      }
      this.save();
      this.notify({ type: 'APTITUDE_PRACTICE_UPDATED', dateStr, count: parsedCount });
    }

    setAptitudeDailyTarget(target) {
      const apt = this.getAptitudePractice();
      const val = Math.max(1, Math.min(500, Math.round(Number(target) || 15)));
      apt.dailyTarget = val;
      this.save();
      this.notify({ type: 'APTITUDE_TARGET_UPDATED', dailyTarget: val });
    }

    getAptitudePracticeStats(nowDateStr) {
      const todayStr = nowDateStr || getAppDayDateString();
      const apt = this.getAptitudePractice();
      const logs = apt.logs || {};
      const dailyTarget = apt.dailyTarget || 15;

      const todayObj = new Date(todayStr + 'T00:00:00');
      const dayOfWeek = (todayObj.getDay() + 6) % 7;
      const monObj = new Date(todayObj);
      monObj.setDate(todayObj.getDate() - dayOfWeek);
      const sunObj = new Date(todayObj);
      sunObj.setDate(todayObj.getDate() + (6 - dayOfWeek));
      const weekStartStr = getLocalDateString(monObj);
      const weekEndStr = getLocalDateString(sunObj);
      const monthPrefix = todayStr.slice(0, 7);

      let totalSolved = 0;
      let weekSolved = 0;
      let monthSolved = 0;
      let activeDays = 0;
      let bestDay = null;
      const topicMap = new Map();
      const sortedDates = [];

      for (const [dKey, entry] of Object.entries(logs)) {
        const cnt = Math.max(0, Math.round(Number(entry && entry.count) || 0));
        if (cnt <= 0) continue;
        totalSolved += cnt;
        activeDays++;
        sortedDates.push(dKey);
        if (dKey >= weekStartStr && dKey <= weekEndStr) weekSolved += cnt;
        if (dKey.slice(0, 7) === monthPrefix) monthSolved += cnt;
        if (!bestDay || cnt > bestDay.count || (cnt === bestDay.count && dKey > bestDay.date)) {
          bestDay = { date: dKey, count: cnt, topic: (entry && entry.topic) || '' };
        }
        const tName = (entry && entry.topic && entry.topic.trim()) ? entry.topic.trim() : 'General Maths';
        topicMap.set(tName, (topicMap.get(tName) || 0) + cnt);
      }

      sortedDates.sort();
      let currentStreak = 0;
      let bestStreak = 0;
      let run = 0;
      let prevDate = null;

      for (const dKey of sortedDates) {
        if (prevDate && addDays(prevDate, 1) === dKey) {
          run++;
        } else {
          run = 1;
        }
        if (run > bestStreak) bestStreak = run;
        prevDate = dKey;
      }

      const yestStr = addDays(todayStr, -1);
      if (logs[todayStr] && logs[todayStr].count > 0) {
        let cur = todayStr;
        while (logs[cur] && logs[cur].count > 0) {
          currentStreak++;
          cur = addDays(cur, -1);
        }
      } else if (logs[yestStr] && logs[yestStr].count > 0) {
        let cur = yestStr;
        while (logs[cur] && logs[cur].count > 0) {
          currentStreak++;
          cur = addDays(cur, -1);
        }
      }

      const todaySolved = (logs[todayStr] && logs[todayStr].count) ? logs[todayStr].count : 0;
      const todayPct = Math.min(100, Math.round((todaySolved / dailyTarget) * 100));
      const avgPerActiveDay = activeDays > 0 ? +(totalSolved / activeDays).toFixed(1) : 0;
      const goalHitDays = sortedDates.filter(dKey => (logs[dKey]?.count || 0) >= dailyTarget).length;

      const topicBreakdown = Array.from(topicMap.entries())
        .map(([topic, count]) => ({
          topic,
          count,
          percent: totalSolved > 0 ? Math.round((count / totalSolved) * 100) : 0
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 6);

      const recentLogs = sortedDates
        .slice()
        .reverse()
        .slice(0, 8)
        .map(dKey => ({
          date: dKey,
          count: logs[dKey].count,
          topic: logs[dKey].topic || ''
        }));

      return {
        dailyTarget,
        totalSolved,
        todaySolved,
        todayPct,
        weekSolved,
        monthSolved,
        activeDays,
        goalHitDays,
        avgPerActiveDay,
        bestDay,
        currentStreak,
        bestStreak,
        topicBreakdown,
        recentLogs
      };
    }

    // Export progress as clean JSON
    exportState() {
      return {
        completed_ids: { ...this.state.completed_ids },
        completed_keys: {}, // Deprecated duplicate, kept for schema compatibility
        chapter_progress: JSON.parse(JSON.stringify(this.state.chapter_progress)),
        lecture_dates: { ...(this.state.lecture_dates || {}) },
        activity_log: { ...(this.state.activity_log || {}) },
        prep_start_date: this.state.prep_start_date || '2026-11-01',
        userName: this.state.userName || '',
        weeklyTarget: this.state.weeklyTarget || null,
        celebrated_wins: [...(this.state.celebrated_wins || [])],
        wins: JSON.parse(JSON.stringify(this.state.wins || {})),
        selectedTitle: this.state.selectedTitle || 'Novice Aspirant',
        winsSoundEnabled: !!this.state.winsSoundEnabled,
        lecture_timestamps: { ...(this.state.lecture_timestamps || {}) },
        mocks: JSON.parse(JSON.stringify(this.state.mocks || [])),
        targetMockScore: this.state.targetMockScore || 70,
        aptitude_practice: JSON.parse(JSON.stringify(this.getAptitudePractice())),
        last_updated: new Date().toISOString()
      };
    }

    // Diff preview before import
    previewImport(data) {
      if (!data || typeof data !== 'object') {
        throw new Error('Invalid data format. Expected a JSON object.');
      }

      let incomingLecturesCount = 0;
      if (data.completed_ids) {
        incomingLecturesCount += Object.values(data.completed_ids).filter(Boolean).length;
      }
      if (data.completed_keys) {
        for (const [k, v] of Object.entries(data.completed_keys)) {
          if (v && (!data.completed_ids || !this.keyToIdMap.get(k.trim().toLowerCase()))) {
            incomingLecturesCount++;
          }
        }
      }

      const incomingChaptersCount = data.chapter_progress ? Object.keys(data.chapter_progress).length : 0;
      const currentLecturesCount = Object.keys(this.state.completed_ids).length;
      const currentChaptersCount = Object.keys(this.state.chapter_progress).length;

      return {
        incomingLecturesCount,
        incomingChaptersCount,
        currentLecturesCount,
        currentChaptersCount,
        summary: `${incomingLecturesCount} lectures and ${incomingChaptersCount} chapters will be updated.`
      };
    }

    // Apply import
    importState(data) {
      this.migrateAndSetState(data, true);
    }

    // Reset progress
    resetState() {
      this.state = {
        completed_ids: {},
        completed_keys: {},
        chapter_progress: {},
        last_updated: new Date().toISOString()
      };
      this.save();
      this.notify({ type: 'RESET' });
    }
  }

  // --- Pure Helper Functions for Weekly Target, Milestones & Wins ---

  const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function formatShortDate(dateStr) {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length < 3) return dateStr;
    const monthIdx = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    return `${day} ${SHORT_MONTHS[monthIdx] || ''}`.trim();
  }

  function getEffectiveStudyDateObj(dateInput) {
    let d = dateInput ? new Date(dateInput) : getNowDate();
    if (isNaN(d.getTime())) d = getNowDate();
    if (d.getHours() < 6) {
      d.setDate(d.getDate() - 1);
    }
    return d;
  }

  function getWeekProgress(store, nowDateInput) {
    const effective = getEffectiveStudyDateObj(nowDateInput);
    const dayOfWeek = (effective.getDay() + 6) % 7; // 0=Mon ... 6=Sun
    const daysElapsed = dayOfWeek + 1; // 1 to 7 everyday (Mon-Sun)
    const daysRemaining = Math.max(1, 7 - dayOfWeek); // 7 (on Mon) down to 1 (on Sun)

    // Monday of this study week
    const mon = new Date(effective);
    mon.setDate(effective.getDate() - dayOfWeek);
    const monStr = getLocalDateString(mon);

    // Sunday of this study week
    const sun = new Date(effective);
    sun.setDate(effective.getDate() + (6 - dayOfWeek));
    const sunStr = getLocalDateString(sun);

    // Count lectures completed between Monday and Sunday
    const lectureDates = (store.state && store.state.lecture_dates) || {};
    let completedThisWeek = 0;
    for (const vid in lectureDates) {
      const dStr = lectureDates[vid];
      if (dStr && dStr >= monStr && dStr <= sunStr) {
        completedThisWeek++;
      }
    }

    // Default target derived from lecture completion goal date (30 Sep 2027)
    const overall = store.overallStats();
    const remainingLectures = Math.max(0, overall.totalLectures - overall.completedLectures);
    const dailyTarget = (store && typeof store.getDailyLectureTarget === 'function')
      ? store.getDailyLectureTarget()
      : DAILY_LECTURE_TARGET;
    const baseWeekly = remainingLectures > 0 ? Math.max(1, Math.ceil(dailyTarget * 7)) : Math.ceil(DAILY_LECTURE_TARGET * 7);
    const defaultTarget = remainingLectures > 0 ? Math.max(1, Math.min(remainingLectures, baseWeekly)) : baseWeekly;

    // Custom user target override
    const userTarget = (store.state && typeof store.state.weeklyTarget === 'number' && store.state.weeklyTarget > 0)
      ? store.state.weeklyTarget
      : (store.state && store.state.weeklyTarget && parseInt(store.state.weeklyTarget, 10) > 0
          ? parseInt(store.state.weeklyTarget, 10)
          : null);

    const target = userTarget !== null ? userTarget : defaultTarget;
    const isCustomTarget = userTarget !== null;

    const remainingThisWeek = Math.max(0, target - completedThisWeek);
    const percent = target > 0 ? Math.min(100, Math.round((completedThisWeek / target) * 100)) : 100;
    const isTargetReached = completedThisWeek >= target;
    const surplus = Math.max(0, completedThisWeek - target);

    const pacePerDay = daysRemaining > 0 ? +(remainingThisWeek / daysRemaining).toFixed(1) : 0;

    let status = 'on_track';
    let statusLabel = 'On track';
    if (isTargetReached) {
      status = 'target_reached';
      statusLabel = surplus > 0 ? `Target reached (+${surplus})` : 'Target reached';
    } else {
      const expectedSoFar = isCustomTarget ? ((target / 7) * daysElapsed) : (dailyTarget * daysElapsed);
      if (completedThisWeek > Math.ceil(expectedSoFar)) {
        status = 'ahead';
        statusLabel = 'Ahead';
      } else if (completedThisWeek >= Math.floor(expectedSoFar)) {
        status = 'on_track';
        statusLabel = 'On track';
      } else {
        status = 'behind';
        statusLabel = 'Behind';
      }
    }

    const targetFinishIso = store.getLectureTargetDateStr ? store.getLectureTargetDateStr() : LECTURE_TARGET_DATE;
    const targetFinishPretty = formatShortDate(targetFinishIso);
    const dailyTargetStr = Number(dailyTarget || 0).toFixed(2);
    const mathTooltip = isCustomTarget
      ? `User target: ${target} lectures/week (${daysRemaining} days left in cycle: ${monStr} to ${sunStr}). Completed: ${completedThisWeek}. Goal pace for ${targetFinishPretty} is ${defaultTarget}/wk (${dailyTargetStr}/day).`
      : `Everyday pace target: ${dailyTargetStr} lectures/day × 7 days = ${defaultTarget} lectures/week (goal finish ${targetFinishPretty}). Week runs ${monStr} to ${sunStr} (5 AM day rollover).`;

    return {
      monStr,
      sunStr,
      dayOfWeek,
      daysElapsed,
      daysRemaining,
      completedThisWeek,
      target,
      defaultTarget,
      isCustomTarget,
      remainingThisWeek,
      percent,
      isTargetReached,
      surplus,
      pacePerDay,
      status,
      statusLabel,
      mathTooltip
    };
  }

  function getNextMilestone(store, nowDateInput) {
    const effective = getEffectiveStudyDateObj(nowDateInput);
    const overall = store.overallStats();
    const consistency = store.getOverallConsistencyStats();
    const candidates = [];

    // 1. Next 10% syllabus milestone
    if (overall.percent < 100) {
      const nextPct = Math.min(100, (Math.floor(overall.percent / 10) + 1) * 10);
      const targetLec = Math.ceil((nextPct / 100) * overall.totalLectures);
      const remLec = Math.max(0, targetLec - overall.completedLectures);
      if (remLec > 0) {
        candidates.push({
          id: `syllabus_${nextPct}`,
          type: 'syllabus',
          title: `Next milestone: ${nextPct}% syllabus`,
          label: `${nextPct}% Syllabus`,
          current: overall.completedLectures,
          target: targetLec,
          remaining: remLec,
          unit: 'lectures',
          ratio: overall.completedLectures / targetLec,
          icon: 'target'
        });
      }
    }

    // 2. Next subject to reach 100%
    let bestSub = null;
    let highestRatio = -1;
    for (const c of store.courses) {
      const cStats = store.courseStats(c.id);
      if (cStats.percent < 100 && cStats.completedLectures > 0) {
        const ratio = cStats.completedLectures / cStats.totalLectures;
        if (ratio > highestRatio) {
          highestRatio = ratio;
          bestSub = { c, cStats, ratio };
        }
      }
    }
    if (bestSub) {
      const rem = bestSub.cStats.totalLectures - bestSub.cStats.completedLectures;
      candidates.push({
        id: `subject_${bestSub.c.id}`,
        type: 'subject',
        title: `Complete ${bestSub.c.name}`,
        label: `${bestSub.c.name} 100%`,
        current: bestSub.cStats.completedLectures,
        target: bestSub.cStats.totalLectures,
        remaining: rem,
        unit: 'lectures',
        ratio: bestSub.ratio,
        icon: 'book'
      });
    }

    // 3. Next streak tier (7, 14, 30, 60, 100 days)
    const currentStreak = consistency.currentStreak || 0;
    const streakTiers = [7, 14, 30, 60, 100];
    const nextStreakTier = streakTiers.find(t => t > currentStreak);
    if (nextStreakTier) {
      const remDays = nextStreakTier - currentStreak;
      candidates.push({
        id: `streak_${nextStreakTier}`,
        type: 'streak',
        title: `${nextStreakTier}-day study streak`,
        label: `${nextStreakTier}d streak tier`,
        current: currentStreak,
        target: nextStreakTier,
        remaining: remDays,
        unit: 'days',
        ratio: currentStreak / nextStreakTier,
        icon: 'flame'
      });
    }

    // 4. Next revision pass tier (25%, 50%, 100%)
    const revStats = store.getRevisionGridStats();
    const passOrder = ['r1', 'r2', 'r3', 'r4', 'pyq1', 'pyq2'];
    const passLabels = { r1: 'Rev 1', r2: 'Rev 2', r3: 'Rev 3', r4: 'Rev 4', pyq1: 'PYQ 1', pyq2: 'PYQ 2' };
    for (const pKey of passOrder) {
      const pSt = revStats[pKey];
      if (pSt && pSt.percent < 100) {
        const pTiers = [25, 50, 100];
        const nextRevTier = pTiers.find(t => t > pSt.percent) || 100;
        const targetCh = Math.ceil((nextRevTier / 100) * revStats.totalChapters);
        const remCh = Math.max(0, targetCh - pSt.count);
        if (remCh > 0) {
          candidates.push({
            id: `rev_${pKey}_${nextRevTier}`,
            type: 'revision',
            title: `${passLabels[pKey]} at ${nextRevTier}%`,
            label: `${passLabels[pKey]} ${nextRevTier}%`,
            current: pSt.count,
            target: targetCh,
            remaining: remCh,
            unit: 'chapters',
            ratio: pSt.count / targetCh,
            icon: 'rotate'
          });
          break; // check only earliest incomplete pass
        }
      }
    }

    if (candidates.length === 0) return null;

    // Pick closest to completion
    candidates.sort((a, b) => b.ratio - a.ratio);
    const chosen = candidates[0];

    let etaDate = null;
    let etaText = '';
    const totalActive = consistency.totalActive || 0;
    const completedLectures = overall.completedLectures || 0;

    if (chosen.unit === 'days') {
      const d = new Date(effective);
      d.setDate(d.getDate() + chosen.remaining);
      etaDate = d;
      etaText = `Projected: ${formatShortDate(getLocalDateString(d))} (maintaining daily study)`;
    } else if (totalActive >= 3 && completedLectures > 0) {
      const avgPerActiveDay = completedLectures / totalActive;
      const daysNeeded = Math.max(1, Math.ceil(chosen.remaining / avgPerActiveDay));
      const d = new Date(effective);
      d.setDate(d.getDate() + daysNeeded);
      etaDate = d;
      etaText = `Projected: ${formatShortDate(getLocalDateString(d))} (based on ${avgPerActiveDay.toFixed(1)} lec/active day)`;
    } else {
      etaText = 'Projected date: More study history needed';
    }

    return {
      ...chosen,
      percent: Math.min(100, Math.round(chosen.ratio * 100)),
      etaDate,
      etaText
    };
  }

  function getRecentWins(store, nowDateInput) {
    const effective = getEffectiveStudyDateObj(nowDateInput);
    const cutoffDate = new Date(effective);
    cutoffDate.setDate(cutoffDate.getDate() - 14);
    const cutoffStr = getLocalDateString(cutoffDate);

    const wins = [];

    // 1. Subject 100% completed in last 14 days
    for (const c of store.courses) {
      const cStats = store.courseStats(c.id);
      if (cStats.percent === 100 && cStats.latestDate && cStats.latestDate >= cutoffStr) {
        wins.push({
          id: `win_sub_100_${c.id}`,
          title: `${c.name} complete`,
          date: cStats.latestDate,
          icon: 'checkCircle'
        });
      }
    }

    // 2. Best streak tier (if >= 6)
    const consistency = store.getOverallConsistencyStats();
    if (consistency.longestStreak >= 6) {
      wins.push({
        id: `win_best_streak_${consistency.longestStreak}`,
        title: `Best streak: ${consistency.longestStreak} days`,
        date: getLocalDateString(effective),
        icon: 'flame'
      });
    }

    // 3. Active days milestones
    if (consistency.totalActive >= 60) {
      wins.push({
        id: 'win_active_60d',
        title: `${consistency.totalActive} active study days`,
        date: getLocalDateString(effective),
        icon: 'trophy'
      });
    } else if (consistency.totalActive >= 30) {
      wins.push({
        id: 'win_active_30d',
        title: `${consistency.totalActive} active days`,
        date: getLocalDateString(effective),
        icon: 'trophy'
      });
    }

    // 4. First 10 lectures milestone
    const overall = store.overallStats();
    if (overall.completedLectures >= 10 && wins.length < 3) {
      wins.push({
        id: 'win_first_10_lec',
        title: 'First 10 lectures complete',
        date: getLocalDateString(effective),
        icon: 'star'
      });
    }

    return wins.slice(0, 3);
  }

  // --- Pure Helper Functions for Goal Compass & Readiness ---

  const READINESS_WEIGHTS = {
    lectures: 30,
    revision: 30,
    pyqs: 20,
    mocks: 20
  };

  function getReadiness(store) {
    const overall = store.overallStats();
    const revStats = store.getRevisionGridStats();
    const mocks = (store.state && Array.isArray(store.state.mocks)) ? store.state.mocks : [];
    const targetMockScore = (store.state && store.state.targetMockScore) || 70;

    // 1. Lectures %
    const lecturesPct = overall.totalLectures > 0
      ? Math.round((overall.completedLectures / overall.totalLectures) * 100)
      : 0;

    // 2. Revision % across Rev 1-4
    const revAvg = Math.round((revStats.r1.percent + revStats.r2.percent + revStats.r3.percent + revStats.r4.percent) / 4);

    // 3. PYQs % across PYQ 1-2
    const pyqAvg = Math.round((revStats.pyq1.percent + revStats.pyq2.percent) / 2);

    // 4. Mocks %
    const hasMocks = mocks.length > 0;
    let latestMock = null;
    let mockScorePct = 0;
    let mockComponentPct = 0;

    if (hasMocks) {
      latestMock = mocks[mocks.length - 1];
      mockScorePct = latestMock.total > 0 ? Math.round((latestMock.score / latestMock.total) * 100) : 0;
      mockComponentPct = targetMockScore > 0
        ? Math.min(100, Math.round((mockScorePct / targetMockScore) * 100))
        : mockScorePct;
    }

    let readinessScore = 0;
    let formulaTooltip = '';

    if (hasMocks) {
      readinessScore = Math.round(
        (lecturesPct * (READINESS_WEIGHTS.lectures / 100)) +
        (revAvg * (READINESS_WEIGHTS.revision / 100)) +
        (pyqAvg * (READINESS_WEIGHTS.pyqs / 100)) +
        (mockComponentPct * (READINESS_WEIGHTS.mocks / 100))
      );
      formulaTooltip = `Readiness formula: 30% Lectures (${lecturesPct}%) + 30% Revisions (${revAvg}%) + 20% PYQs (${pyqAvg}%) + 20% Mocks (${mockComponentPct}% of ${targetMockScore}% target). Estimate only; does not predict GATE rank.`;
    } else {
      // Re-normalised weights without mocks:
      // Lectures: 30/80 = 37.5%, Revision: 30/80 = 37.5%, PYQs: 20/80 = 25%
      readinessScore = Math.round(
        (lecturesPct * (30 / 80)) +
        (revAvg * (30 / 80)) +
        (pyqAvg * (20 / 80))
      );
      formulaTooltip = `Readiness formula (no mocks logged): 37.5% Lectures (${lecturesPct}%) + 37.5% Revisions (${revAvg}%) + 25% PYQs (${pyqAvg}%). Estimate only; does not predict GATE rank.`;
    }

    readinessScore = Math.max(0, Math.min(100, readinessScore));

    return {
      score: readinessScore,
      hasMocks,
      targetMockScore,
      formulaTooltip,
      components: {
        lectures: {
          label: 'Lectures',
          percent: lecturesPct,
          valueStr: `${overall.completedLectures}/${overall.totalLectures}`,
          weight: hasMocks ? 30 : 37.5
        },
        revision: {
          label: 'Revision',
          percent: revAvg,
          valueStr: `${revAvg}% (Rev 1–4)`,
          weight: hasMocks ? 30 : 37.5
        },
        pyqs: {
          label: 'PYQs',
          percent: pyqAvg,
          valueStr: `${pyqAvg}% (PYQ 1–2)`,
          weight: hasMocks ? 20 : 25
        },
        mocks: hasMocks ? {
          label: 'Mocks',
          percent: mockComponentPct,
          scorePct: mockScorePct,
          valueStr: `${mockScorePct}% (target ${targetMockScore}%)`,
          weight: 20,
          latestMock
        } : null
      }
    };
  }

  function getWeakestArea(store) {
    const readiness = getReadiness(store);
    const c = readiness.components;

    const candidates = [
      { key: 'lectures', label: 'Lectures', percent: c.lectures.percent },
      { key: 'revision', label: 'Revisions', percent: c.revision.percent },
      { key: 'pyqs', label: 'PYQs', percent: c.pyqs.percent }
    ];
    if (c.mocks) {
      candidates.push({ key: 'mocks', label: 'Mocks', percent: c.mocks.percent });
    }

    const pcts = candidates.map(x => x.percent);
    const minPct = Math.min(...pcts);
    const maxPct = Math.max(...pcts);

    if (minPct > 0 && maxPct - minPct <= 5) {
      return {
        isBalanced: true,
        text: 'Balanced. Keep all four moving.',
        jumpTarget: null
      };
    }

    candidates.sort((a, b) => a.percent - b.percent);
    const weakest = candidates[0];

    let focusText = '';
    let jumpTarget = null;

    if (weakest.key === 'pyqs') {
      let targetCourse = store.courses[0];
      let targetChapterName = 'Logic';
      for (const course of store.courses) {
        for (const ch of course.chapters) {
          if (ch.isSyllabus) continue;
          const pKey = `${course.id}:::${ch.name}`;
          const pData = (store.state.chapter_progress && store.state.chapter_progress[pKey]) || {};
          if (!pData.pyq1) {
            targetCourse = course;
            targetChapterName = ch.name;
            break;
          }
        }
        if (targetCourse) break;
      }
      focusText = `Weakest area: PYQs at ${weakest.percent}%. Start PYQ 1 with ${targetCourse ? targetCourse.name : 'Discrete Maths'}.`;
      jumpTarget = {
        courseId: targetCourse ? targetCourse.id : '5',
        chapterName: targetChapterName
      };
    } else if (weakest.key === 'revision') {
      let targetCourse = store.courses[0];
      let targetChapterName = 'Logic';
      for (const course of store.courses) {
        for (const ch of course.chapters) {
          if (ch.isSyllabus) continue;
          const pKey = `${course.id}:::${ch.name}`;
          const pData = (store.state.chapter_progress && store.state.chapter_progress[pKey]) || {};
          if (!pData.r1) {
            targetCourse = course;
            targetChapterName = ch.name;
            break;
          }
        }
        if (targetCourse) break;
      }
      focusText = `Weakest area: Revisions at ${weakest.percent}%. Start Rev 1 with ${targetCourse ? targetCourse.name : 'Discrete Maths'}.`;
      jumpTarget = {
        courseId: targetCourse ? targetCourse.id : '5',
        chapterName: targetChapterName
      };
    } else if (weakest.key === 'lectures') {
      let targetCourse = store.courses[0];
      for (const course of store.courses) {
        const st = store.courseStats(course.id);
        if (st.percent < 100) {
          targetCourse = course;
          break;
        }
      }
      focusText = `Weakest area: Lectures at ${weakest.percent}%. Resume next pending lecture in ${targetCourse ? targetCourse.name : 'course'}.`;
      jumpTarget = {
        courseId: targetCourse ? targetCourse.id : '5'
      };
    } else if (weakest.key === 'mocks') {
      focusText = `Weakest area: Mocks at ${weakest.percent}% of target. Log your next full mock test to raise readiness.`;
      jumpTarget = { action: 'open-mock-modal' };
    }

    return {
      isBalanced: false,
      key: weakest.key,
      percent: weakest.percent,
      text: focusText,
      jumpTarget
    };
  }

  function getMockTrend(store) {
    const mocks = (store.state && Array.isArray(store.state.mocks)) ? [...store.state.mocks] : [];
    mocks.sort((a, b) => (a.date || '').localeCompare(b.date || ''));
    const targetScore = (store.state && store.state.targetMockScore) || 70;

    if (mocks.length === 0) {
      return {
        hasMocks: false,
        count: 0,
        targetScore,
        latestScorePct: 0,
        diffFromPrevious: null,
        sparklineSvg: '',
        mocksList: []
      };
    }

    const last8 = mocks.slice(-8);
    const latest = last8[last8.length - 1];
    const latestPct = latest.total > 0 ? Math.round((latest.score / latest.total) * 100) : 0;

    let diffFromPrevious = null;
    if (last8.length >= 2) {
      const prev = last8[last8.length - 2];
      const prevPct = prev.total > 0 ? Math.round((prev.score / prev.total) * 100) : 0;
      diffFromPrevious = latestPct - prevPct;
    }

    const w = 120;
    const h = 32;
    const pad = 4;
    const innerW = w - pad * 2;
    const innerH = h - pad * 2;

    const points = last8.map((m, idx) => {
      const pct = m.total > 0 ? (m.score / m.total) * 100 : 0;
      const x = last8.length === 1 ? pad + innerW / 2 : pad + (idx / (last8.length - 1)) * innerW;
      const y = (h - pad) - (Math.min(100, Math.max(0, pct)) / 100) * innerH;
      return { x: +x.toFixed(1), y: +y.toFixed(1), pct: Math.round(pct), date: m.date, name: m.name };
    });

    const polylinePoints = points.map(p => `${p.x},${p.y}`).join(' ');
    const targetY = +((h - pad) - (Math.min(100, Math.max(0, targetScore)) / 100) * innerH).toFixed(1);

    const sparklineSvg = `
      <svg class="mock-sparkline-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">
        <line x1="${pad}" y1="${targetY}" x2="${w - pad}" y2="${targetY}" stroke="var(--text-muted)" stroke-dasharray="2,2" stroke-width="1" opacity="0.5"></line>
        ${points.length > 1 ? `<polyline points="${polylinePoints}" fill="none" stroke="var(--home-pri)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></polyline>` : ''}
        ${points.map((p, i) => `
          <circle cx="${p.x}" cy="${p.y}" r="${i === points.length - 1 ? 3 : 2}" fill="${i === points.length - 1 ? 'var(--home-pri)' : 'var(--surface)'}" stroke="var(--home-pri)" stroke-width="1.5">
            <title>${escapeHtml(p.name ? `${p.name}: ` : '')}${p.pct}% on ${p.date}</title>
          </circle>
        `).join('')}
      </svg>
    `;

    return {
      hasMocks: true,
      count: mocks.length,
      targetScore,
      latestScorePct: latestPct,
      diffFromPrevious,
      sparklineSvg,
      mocksList: mocks
    };
  }

  function getReasonOfDay(reasons, nowDateInput) {
    let allReasons = (typeof window !== 'undefined' && Array.isArray(window.GATE_REASONS) && window.GATE_REASONS.length)
      ? window.GATE_REASONS
      : (Array.isArray(reasons) && reasons.length ? reasons : ['Proof to myself that consistency works']);

    const refDate = nowDateInput ? new Date(nowDateInput) : new Date();
    const today = getLocalDateString(refDate);
    const examDate = new Date(EXAM_DATE + 'T00:00:00');
    const todayDate = new Date(today + 'T00:00:00');
    const daysRemaining = Math.max(0, Math.round((examDate - todayDate) / (1000 * 60 * 60 * 24)));

    // Index from 0 (436 days left) to 435 (1 day left)
    let dayIndex = 436 - daysRemaining;
    if (dayIndex < 0) dayIndex = 0;
    dayIndex = dayIndex % allReasons.length;

    return {
      reason: allReasons[dayIndex],
      index: dayIndex,
      total: allReasons.length
    };
  }

  Store.EXAM_DATE = EXAM_DATE;

  // =========================================================================
  // Themed Dialog Helper (replaces native browser alert / confirm)
  // =========================================================================
  const GateDialog = {
    _open({ mode = 'alert', title, message, confirmText = 'OK', cancelText = 'Cancel', danger = false, subjectId = null }) {
      return new Promise((resolve) => {
        if (typeof document === 'undefined') {
          resolve(mode === 'confirm' ? false : undefined);
          return;
        }
        const existing = document.getElementById('gate-dialog-backdrop');
        if (existing) existing.remove();

        const backdrop = document.createElement('div');
        backdrop.id = 'gate-dialog-backdrop';
        backdrop.className = 'gate-dialog-backdrop';
        backdrop.setAttribute('role', 'dialog');
        backdrop.setAttribute('aria-modal', 'true');
        if (subjectId) {
          backdrop.setAttribute('data-subject', subjectId);
        }

        const heading = title || (mode === 'confirm' ? 'Confirm Action' : 'Notice');
        const card = document.createElement('div');
        card.className = 'gate-dialog-card' + (danger ? ' is-danger' : '');

        const titleEl = document.createElement('div');
        titleEl.className = 'gate-dialog-title';
        titleEl.textContent = heading;

        const msgEl = document.createElement('div');
        msgEl.className = 'gate-dialog-message';
        msgEl.textContent = String(message || '');

        const actionsEl = document.createElement('div');
        actionsEl.className = 'gate-dialog-actions';

        let done = false;
        const finish = (val) => {
          if (done) return;
          done = true;
          document.removeEventListener('keydown', onKey);
          backdrop.classList.add('is-closing');
          setTimeout(() => {
            if (backdrop.parentNode) backdrop.remove();
          }, 140);
          resolve(val);
        };

        const onKey = (ev) => {
          if (ev.key === 'Escape') {
            ev.preventDefault();
            finish(mode === 'confirm' ? false : undefined);
          } else if (ev.key === 'Enter') {
            ev.preventDefault();
            finish(mode === 'confirm' ? true : undefined);
          }
        };

        if (mode === 'confirm') {
          const cancelBtn = document.createElement('button');
          cancelBtn.type = 'button';
          cancelBtn.className = 'gate-dialog-btn gate-dialog-btn-cancel';
          cancelBtn.textContent = cancelText;
          cancelBtn.addEventListener('click', () => finish(false));
          actionsEl.appendChild(cancelBtn);
        }

        const okBtn = document.createElement('button');
        okBtn.type = 'button';
        okBtn.className = 'gate-dialog-btn gate-dialog-btn-confirm' + (danger ? ' is-danger' : '');
        okBtn.textContent = confirmText;
        okBtn.addEventListener('click', () => finish(mode === 'confirm' ? true : undefined));
        actionsEl.appendChild(okBtn);

        card.appendChild(titleEl);
        card.appendChild(msgEl);
        card.appendChild(actionsEl);
        backdrop.appendChild(card);

        backdrop.addEventListener('click', (ev) => {
          if (ev.target === backdrop) finish(mode === 'confirm' ? false : undefined);
        });
        document.addEventListener('keydown', onKey);
        document.body.appendChild(backdrop);
        setTimeout(() => okBtn.focus(), 10);
      });
    },
    alert(message, opts = {}) {
      return this._open({ ...opts, mode: 'alert', message });
    },
    confirm(message, opts = {}) {
      return this._open({ ...opts, mode: 'confirm', confirmText: opts.confirmText || 'Confirm', message });
    }
  };

  if (typeof window !== 'undefined') {
    window.GateDialog = GateDialog;
  }

  return {
    Store,
    GateDialog,
    getLocalDateString,
    getAppDayDateString,
    getAppDayDateObj,
    getNowDate,
    getWeekProgress,
    getNextMilestone,
    getRecentWins,
    getReadiness,
    getWeakestArea,
    getMockTrend,
    getReasonOfDay,
    READINESS_WEIGHTS,
    formatShortDate,
    addDays,
    extractLectureNumber,
    getCleanSubjectName,
    getSubjectAbbreviation,
    getScopedKey,
    setUserNamespace,
    STORAGE_KEY,
    EXAM_DATE
  };
}));
