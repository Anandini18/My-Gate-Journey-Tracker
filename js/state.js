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

  // Helper for Local Date String (YYYY-MM-DD) avoiding UTC midnight shift
  function getLocalDateString(dateInput) {
    const d = dateInput ? new Date(dateInput) : new Date();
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

  // Single source of truth for the exam date
  const EXAM_DATE = '2028-02-02';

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

          // Get videos belonging to this chapter
          let chapterVideos = course.videos.filter(v => (ch.video_ids || []).includes(v.id));
          
          // Sort videos by lecture number
          chapterVideos.sort((a, b) => {
            const numA = extractLectureNumber(a.title);
            const numB = extractLectureNumber(b.title);
            if (numA !== numB) return numA - numB;
            return a.title.localeCompare(b.title);
          });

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
            videos: chapterVideos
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

    // Load progress from localStorage or window.SAVED_PROGRESS
    load() {
      let loaded = null;
      if (typeof localStorage !== 'undefined') {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) loaded = JSON.parse(raw);
        } catch (e) {
          console.warn('Failed to parse localStorage progress:', e);
        }
      }

      if (typeof window !== 'undefined' && window.SAVED_PROGRESS) {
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

      this.state = {
        completed_ids,
        completed_keys: {}, // Deprecated duplicate, kept empty for canonical new writes
        chapter_progress,
        lecture_dates,
        activity_log,
        prep_start_date,
        last_updated: data.last_updated || new Date().toISOString()
      };

      if (triggerSave) {
        this.save();
      }
      this.notify({ type: 'LOAD' });
    }

    // Debounced persist to localStorage
    save() {
      this.state.last_updated = new Date().toISOString();
      if (typeof localStorage !== 'undefined') {
        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(() => {
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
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

    toggleLecture(videoId) {
      const current = this.isDone(videoId);
      const todayStr = getLocalDateString();
      if (current) {
        delete this.state.completed_ids[videoId];
        if (this.state.lecture_dates) delete this.state.lecture_dates[videoId];
      } else {
        this.state.completed_ids[videoId] = true;
        if (!this.state.lecture_dates) this.state.lecture_dates = {};
        this.state.lecture_dates[videoId] = todayStr;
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
          // The last lecture was completed: automatically set today's local date
          if (!this.state.chapter_progress[chKey].completed_date) {
            this.state.chapter_progress[chKey].completed_date = getLocalDateString();
          }
        } else if (st && !st.isLecturesDone) {
          // Chapter is no longer 100% complete: clear completion date
          this.state.chapter_progress[chKey].completed_date = null;
        }
      }

      this.save();
      this.notify({ type: 'LECTURE_TOGGLED', videoId, isDone: !current });
      return !current;
    }

    setChapterLectures(courseId, chapterName, markAllDone) {
      const course = this.courses.find(c => c.id === courseId);
      if (!course) return;
      const chapter = course.chapters.find(ch => ch.name === chapterName || ch.originalName === chapterName);
      if (!chapter) return;

      (chapter.video_ids || []).forEach(id => {
        if (markAllDone) {
          this.state.completed_ids[id] = true;
        } else {
          delete this.state.completed_ids[id];
        }
      });

      // If marking all done, and no completed_date exists, record today's local date
      const chKey = `${courseId}:::${chapter.originalName || chapter.name}`;
      if (!this.state.chapter_progress[chKey]) {
        this.state.chapter_progress[chKey] = {};
      }
      if (markAllDone && !this.state.chapter_progress[chKey].completed_date) {
        this.state.chapter_progress[chKey].completed_date = getLocalDateString();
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
        status = 'in-progress';
        statusLabel = 'In progress';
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
          statusLabel = 'Lectures done';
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

        c.chapters.forEach(ch => {
          let chSecs = 0;
          ch.videos.forEach(v => chSecs += (v.duration_in_secs || 0));
          out += `  [${ch.name}] (${ch.videos.length} lec, ${formatCompactDuration(chSecs)})\n`;
          ch.videos.forEach((v, vIdx) => {
            out += `    ${vIdx + 1}. ${v.title} (${formatCompactDuration(v.duration_in_secs || 0)})\n`;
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
      if (this.state.activity_log) {
        for (const [d, v] of Object.entries(this.state.activity_log)) {
          if (v) map[d] = true;
        }
      }
      if (this.state.lecture_dates) {
        for (const d of Object.values(this.state.lecture_dates)) {
          if (d && typeof d === 'string' && (!this.state.activity_log || this.state.activity_log[d] !== false)) map[d] = true;
        }
      }
      if (this.state.chapter_progress) {
        for (const ch of Object.values(this.state.chapter_progress)) {
          if (!ch) continue;
          ['completed_date', 'r1_date', 'r2_date', 'r3_date', 'r4_date', 'pyq1_date', 'pyq2_date'].forEach(k => {
            if (ch[k] && typeof ch[k] === 'string' && (!this.state.activity_log || this.state.activity_log[ch[k]] !== false)) map[ch[k]] = true;
          });
        }
      }
      return map;
    }

    getDaysRemainingToExam() {
      const today = getLocalDateString();
      const examDate = new Date(EXAM_DATE + 'T00:00:00');
      const todayDate = new Date(today + 'T00:00:00');
      return Math.max(0, Math.round((examDate - todayDate) / (1000 * 60 * 60 * 24)));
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
      const now = new Date();
      const today = getLocalDateString(now);

      // Explicit red/missed day override from activity_log
      if (this.state.activity_log && this.state.activity_log[dateStr] === false) {
        return 'missed';
      }

      const activityMap = this.getActivityMap();

      if (activityMap[dateStr]) return 'active';
      if (dateStr > today) return 'future';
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
      const today = getLocalDateString();

      for (let d = 1; d <= daysInMonth; d++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const status = this.getDateStatus(dateStr);
        if (status === 'active') {
          activeDays++;
        } else if (status === 'missed') {
          blankDays++;
        }
      }

      // Calculate streak ending on today or yesterday
      let streak = 0;
      let checkDate = today;
      if (this.getDateStatus(today) !== 'active') {
        checkDate = addDays(today, -1);
      }
      while (checkDate && this.getDateStatus(checkDate) === 'active') {
        streak++;
        checkDate = addDays(checkDate, -1);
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
          const expected = addDays(prevDate, 1);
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

      const today = getLocalDateString();
      let currentStreak = 0;
      let checkDate = today;
      if (!map[today]) {
        checkDate = addDays(today, -1);
      }
      while (checkDate && map[checkDate]) {
        currentStreak++;
        checkDate = addDays(checkDate, -1);
      }

      return {
        totalActive,
        longestStreak: maxStreak,
        currentStreak
      };
    }

    setCalendarYear(year) {
      this.calendarYear = Math.max(2026, Math.min(2028, parseInt(year, 10) || 2026));
      this.notify({ type: 'CALENDAR_YEAR_CHANGED', year: this.calendarYear });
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

  Store.EXAM_DATE = EXAM_DATE;

  return {
    Store,
    getLocalDateString,
    addDays,
    extractLectureNumber,
    getCleanSubjectName,
    getSubjectAbbreviation,
    STORAGE_KEY,
    EXAM_DATE
  };
}));
