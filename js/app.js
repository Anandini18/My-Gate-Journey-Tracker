/**
 * app.js - Clean, Compact Application Bootstrap & Event Delegation
 * Zero emojis. Tabular numbers. Targeted DOM updates. Sentence case.
 */

(function () {
  const { Store, getLocalDateString } = window.AppState;
  const Render = window.AppRender;
  const ExcelHelper = window.ExcelHelper;

  // Initialize Store with COURSE_DATA
  const store = new Store();
  if (window.COURSE_DATA) {
    store.initData(window.COURSE_DATA);
  }

  // URL Deep-linking for active course and calendar year
  if (typeof window !== 'undefined' && window.location && window.location.search) {
    const urlParams = new URLSearchParams(window.location.search);
    const paramCourse = urlParams.get('course');
    if (paramCourse) {
      store.activeCourseId = paramCourse;
    }
    const paramYear = urlParams.get('year');
    if (paramYear) {
      store.calendarYear = Math.max(2026, Math.min(2028, parseInt(paramYear, 10) || 2026));
    }
    const paramTheme = urlParams.get('theme');
    if (paramTheme && (paramTheme === 'dark' || paramTheme === 'light')) {
      store.theme = paramTheme;
    }
  }

  // DOM Container references
  const sidebarContainer = document.getElementById('sidebar');
  const headerContainer = document.getElementById('page-header');
  const paneHome = document.getElementById('pane-home');
  const paneChapters = document.getElementById('pane-chapters');
  const modalContainer = document.getElementById('modal-container');
  const toastContainer = document.getElementById('toast-container');

  // Apply initial theme
  document.documentElement.setAttribute('data-theme', store.theme);

  // Initial Full Render
  function renderAll() {
    Render.renderSidebar(store, sidebarContainer);
    Render.renderHeader(store, headerContainer);
    renderActiveTab();
  }

  function renderActiveTab() {
    [paneHome, paneChapters].forEach(pane => pane && pane.classList.remove('active'));

    if (store.activeCourseId === 'home') {
      if (paneHome) {
        paneHome.classList.add('active');
        Render.renderHomeView(store, paneHome);
      }
      return;
    }

    if (paneChapters) {
      paneChapters.classList.add('active');
      Render.renderChaptersView(store, paneChapters);
    }
  }

  // Show Toast
  function showToast(message, duration = 2500) {
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 160);
    }, duration);
  }

  // Store subscription for reactive updates
  store.subscribe(event => {
    if (event.type === 'PERSISTED') {
      const savedStatus = document.getElementById('sidebar-saved-status');
      if (savedStatus) {
        savedStatus.style.opacity = '1';
        setTimeout(() => { savedStatus.style.opacity = '0.7'; }, 1200);
      }
    } else if (event.type === 'LOAD' || event.type === 'RESET') {
      renderAll();
    }
  });

  // Calendar Date Color Popover Instance
  let activeColorPopover = null;

  function closeColorPopover() {
    if (activeColorPopover) {
      activeColorPopover.remove();
      activeColorPopover = null;
    }
  }

  function openDateColorPopover(targetEl, dateStr) {
    if (activeColorPopover && activeColorPopover._dateStr === dateStr) {
      closeColorPopover();
      return;
    }
    closeColorPopover();

    const currentStatus = store.getDateStatus(dateStr);
    const hasOverride = Boolean(store.state.activity_log && Object.prototype.hasOwnProperty.call(store.state.activity_log, dateStr));
    const overrideVal = hasOverride ? store.state.activity_log[dateStr] : null;

    let statusLabel = 'Default';
    let badgeClass = 'status-default';
    if (currentStatus === 'active') {
      statusLabel = 'Active (Green)';
      badgeClass = 'status-active';
    } else if (currentStatus === 'missed') {
      statusLabel = 'Missed (Red)';
      badgeClass = 'status-missed';
    } else if (currentStatus === 'exam') {
      statusLabel = 'GATE 2028 Exam';
      badgeClass = 'status-default';
    }

    const popover = document.createElement('div');
    popover.className = 'cal-color-picker-popover';
    popover.id = 'active-cal-color-popover';
    popover._dateStr = dateStr;
    popover.innerHTML = `
      <div class="cal-pop-header">
        <span class="cal-pop-title">${Render.formatShortDate ? Render.formatShortDate(dateStr) : dateStr}</span>
        <button class="cal-pop-close" data-action="close-cal-popover" aria-label="Close dialog">&times;</button>
      </div>
      <div class="cal-pop-current">
        <span>Current:</span>
        <span class="cal-pop-status-badge ${badgeClass}">${statusLabel}</span>
      </div>
      <div class="cal-pop-options">
        <button class="cal-pop-btn ${overrideVal === true || (currentStatus === 'active' && !hasOverride) ? 'selected' : ''}" data-action="set-date-color" data-date="${dateStr}" data-color="active">
          <span class="cal-pop-dot dot-active"></span>
          <span>Green (Active)</span>
        </button>
        <button class="cal-pop-btn ${overrideVal === false || (currentStatus === 'missed' && !hasOverride) ? 'selected' : ''}" data-action="set-date-color" data-date="${dateStr}" data-color="missed">
          <span class="cal-pop-dot dot-missed"></span>
          <span>Red (Missed)</span>
        </button>
        <button class="cal-pop-btn ${!hasOverride ? 'selected' : ''}" data-action="set-date-color" data-date="${dateStr}" data-color="default">
          <span class="cal-pop-dot dot-reset"></span>
          <span>Reset to default</span>
        </button>
      </div>
    `;

    document.body.appendChild(popover);
    activeColorPopover = popover;

    // Position relative to target element
    const rect = targetEl.getBoundingClientRect();
    const popWidth = 220;
    let left = rect.left + window.scrollX - (popWidth / 2) + (rect.width / 2);
    if (left < 10) left = 10;
    if (left + popWidth > window.innerWidth - 10) {
      left = window.innerWidth - popWidth - 10;
    }
    let top = rect.bottom + window.scrollY + 6;
    if (top + 170 > window.innerHeight + window.scrollY) {
      top = Math.max(10, rect.top + window.scrollY - 170);
    }

    popover.style.left = `${Math.round(left)}px`;
    popover.style.top = `${Math.round(top)}px`;
  }

  // ----------------------------------------------------
  // Event Delegation on Document
  // ----------------------------------------------------
  document.addEventListener('click', async (e) => {
    // Close active date popover if clicking outside
    if (activeColorPopover && !e.target.closest('#active-cal-color-popover') && !e.target.closest('[data-action="open-date-color-picker"]')) {
      closeColorPopover();
    }
    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;

    const action = actionEl.getAttribute('data-action');

    // 1. Select Course / Home
    if (action === 'select-course') {
      const courseId = actionEl.getAttribute('data-course-id');
      if (courseId && courseId !== store.activeCourseId) {
        store.activeCourseId = courseId;
        renderAll();
      }
      return;
    }

    // 2. Calendar Month & Year Navigation
    if (action === 'prev-calendar-month') {
      closeColorPopover();
      const curMonth = (typeof store.calendarMonth === 'number') ? store.calendarMonth : (new Date()).getMonth();
      const curYear = store.calendarYear || 2026;
      if (curMonth > 0) {
        store.calendarMonth = curMonth - 1;
      } else if (curYear > 2026) {
        store.calendarMonth = 11;
        store.setCalendarYear(curYear - 1);
      }
      if (paneHome && paneHome.classList.contains('active')) {
        Render.renderHomeView(store, paneHome);
      }
      return;
    }

    if (action === 'next-calendar-month') {
      closeColorPopover();
      const curMonth = (typeof store.calendarMonth === 'number') ? store.calendarMonth : (new Date()).getMonth();
      const curYear = store.calendarYear || 2026;
      if (curMonth < 11) {
        store.calendarMonth = curMonth + 1;
      } else if (curYear < 2028) {
        store.calendarMonth = 0;
        store.setCalendarYear(curYear + 1);
      }
      if (paneHome && paneHome.classList.contains('active')) {
        Render.renderHomeView(store, paneHome);
      }
      return;
    }

    if (action === 'prev-calendar-year') {
      closeColorPopover();
      const curYear = store.calendarYear || 2026;
      if (curYear > 2026) {
        store.setCalendarYear(curYear - 1);
        if (paneHome && paneHome.classList.contains('active')) {
          Render.renderHomeView(store, paneHome);
        }
      }
      return;
    }

    if (action === 'next-calendar-year') {
      closeColorPopover();
      const curYear = store.calendarYear || 2026;
      if (curYear < 2028) {
        store.setCalendarYear(curYear + 1);
        if (paneHome && paneHome.classList.contains('active')) {
          Render.renderHomeView(store, paneHome);
        }
      }
      return;
    }

    if (action === 'select-calendar-year') {
      closeColorPopover();
      const year = parseInt(actionEl.getAttribute('data-year'), 10);
      if (year && year !== store.calendarYear) {
        store.setCalendarYear(year);
        if (paneHome && paneHome.classList.contains('active')) {
          Render.renderHomeView(store, paneHome);
        }
      }
      return;
    }

    if (action === 'toggle-full-year-calendar') {
      closeColorPopover();
      store.calendarFullYearOpen = !store.calendarFullYearOpen;
      const grid = document.querySelector('.full-year-months-grid');
      if (grid) {
        grid.classList.toggle('expanded', store.calendarFullYearOpen);
      }
      actionEl.innerHTML = `
        <span>${store.calendarFullYearOpen ? 'Hide full year' : 'Show full year'}</span>
        <span class="icon-toggle">${store.calendarFullYearOpen ? Render.ICONS.chevronDown : Render.ICONS.chevronRight}</span>
      `;
      return;
    }

    // 2b. Calendar Date Color Picker & Quick Set
    if (action === 'open-date-color-picker') {
      const dateStr = actionEl.getAttribute('data-date');
      if (!dateStr) return;
      openDateColorPopover(actionEl, dateStr);
      return;
    }

    if (action === 'set-date-color') {
      const dateStr = actionEl.getAttribute('data-date');
      const color = actionEl.getAttribute('data-color');
      if (!dateStr || !color) return;

      store.setDateColor(dateStr, color);
      closeColorPopover();

      let msg = `${dateStr} set to Green`;
      if (color === 'missed') msg = `${dateStr} set to Red`;
      else if (color === 'default') msg = `${dateStr} reset to default`;
      showToast(msg);

      if (paneHome && paneHome.classList.contains('active')) {
        Render.renderHomeView(store, paneHome);
      }
      return;
    }

    if (action === 'close-cal-popover') {
      closeColorPopover();
      return;
    }

    // 2b. Revisions & PYQs Carousel Navigation (1 Visible at a time with Side Buttons)
    if (action === 'prev-rev-tile') {
      const cur = typeof store.activeRevIdx === 'number' ? store.activeRevIdx : 0;
      store.activeRevIdx = (cur - 1 + 6) % 6;
      if (paneHome && paneHome.classList.contains('active')) {
        Render.renderHomeView(store, paneHome);
      }
      return;
    }

    if (action === 'next-rev-tile') {
      const cur = typeof store.activeRevIdx === 'number' ? store.activeRevIdx : 0;
      store.activeRevIdx = (cur + 1) % 6;
      if (paneHome && paneHome.classList.contains('active')) {
        Render.renderHomeView(store, paneHome);
      }
      return;
    }

    if (action === 'select-rev-tile') {
      const idx = parseInt(actionEl.getAttribute('data-rev-idx'), 10);
      if (!isNaN(idx) && idx >= 0 && idx < 6) {
        store.activeRevIdx = idx;
        if (paneHome && paneHome.classList.contains('active')) {
          Render.renderHomeView(store, paneHome);
        }
      }
      return;
    }

    // 3. Toggle Lecture Checkbox (Targeted DOM Update ONLY - Preserves Scroll & Focus)
    if (action === 'toggle-lecture') {
      const videoId = actionEl.getAttribute('data-video-id');
      if (!videoId) return;

      const isDone = store.toggleLecture(videoId);

      // Targeted DOM synchronization across views
      document.querySelectorAll(`[data-video-id="${videoId}"]`).forEach(el => {
        if (el.tagName === 'INPUT' && el.type === 'checkbox') {
          el.checked = isDone;
        }
        const rowItem = el.closest('.lecture-row-item');
        if (rowItem) {
          const titleLabel = rowItem.querySelector('.lecture-item-title');
          if (titleLabel) {
            if (isDone) titleLabel.classList.add('done');
            else titleLabel.classList.remove('done');
          }

          // Update watched date pill
          let datePill = rowItem.querySelector('.lecture-item-date');
          const watchedDate = isDone && store.state.lecture_dates ? store.state.lecture_dates[videoId] : null;

          if (watchedDate) {
            if (!datePill) {
              datePill = document.createElement('span');
              datePill.className = 'lecture-item-date';
              const durationEl = rowItem.querySelector('.lecture-item-duration');
              rowItem.insertBefore(datePill, durationEl);
            }
            datePill.textContent = `Watched ${Render.formatShortDate(watchedDate)}`;
          } else if (datePill) {
            datePill.remove();
          }
        }
      });

      // Targeted update for Chapter Row in Table
      const videoObj = store.videoMap.get(videoId);
      if (videoObj) {
        const chapterKey = `${videoObj.course_id}:::${videoObj.chapterOriginalName || videoObj.chapter}`;
        const chapterRow = document.querySelector(`tr[data-chapter-key="${chapterKey}"]`);
        if (chapterRow) {
          const st = store.chapterStats(videoObj.course_id, videoObj.chapterOriginalName || videoObj.chapter);
          if (st) {
            const progressText = chapterRow.querySelector('.lecture-progress-text');
            if (progressText) progressText.textContent = `${st.completedVideos} of ${st.totalVideos}`;

            const pct = st.totalVideos > 0 ? Math.round((st.completedVideos / st.totalVideos) * 100) : 0;
            const pctText = chapterRow.querySelector('.lectures-cell-top span:last-child');
            if (pctText) pctText.textContent = `${pct}%`;

            const progressFill = chapterRow.querySelector('.lectures-cell-fill');
            if (progressFill) progressFill.style.width = `${pct}%`;

            const hoursText = chapterRow.querySelector('.lectures-cell-hours');
            if (hoursText) hoursText.textContent = `${st.completedHours} of ${st.totalHours} hrs`;

            const statusPill = chapterRow.querySelector('.status-pill');
            if (statusPill) {
              statusPill.className = `status-pill status-${st.status}`;
              statusPill.textContent = st.statusLabel;
            }

            // Mastered row highlighting
            if (st.status === 'mastered') {
              chapterRow.classList.add('mastered');
            } else {
              chapterRow.classList.remove('mastered');
            }
          }
        }
      }

      // Targeted updates for sidebar & top metrics
      Render.updateTargetedState(store);
      return;
    }

    // 4. Toggle Accordion
    if (action === 'toggle-accordion') {
      const chKey = actionEl.getAttribute('data-chapter-key');
      if (store.expandedChapters.has(chKey)) {
        store.expandedChapters.delete(chKey);
      } else {
        store.expandedChapters.add(chKey);
      }
      Render.renderChaptersView(store, paneChapters);
      return;
    }

    // 5. Toggle Revision / PYQ Chip
    if (action === 'toggle-revision') {
      const courseId = actionEl.getAttribute('data-course-id');
      const chapterName = actionEl.getAttribute('data-chapter-name');
      const revKey = actionEl.getAttribute('data-rev-key');
      if (!courseId || !chapterName || !revKey) return;

      const chData = store.getChapterData(courseId, chapterName);
      const newVal = !chData[revKey];

      store.setRevision(courseId, chapterName, revKey, newVal);

      // Re-render chapters view ONCE
      Render.renderChaptersView(store, paneChapters);
      Render.updateTargetedState(store);
      return;
    }

    // 6. Pick Chapter Completed Date
    if (action === 'pick-chapter-date') {
      const courseId = actionEl.getAttribute('data-course-id');
      const chapterName = actionEl.getAttribute('data-chapter-name');
      const chData = store.getChapterData(courseId, chapterName);
      const currentDate = chData.completed_date || getLocalDateString();

      openDatePickerModal({
        title: `Completion date: ${chapterName}`,
        currentDate: currentDate,
        courseId: courseId,
        onSelect: (selectedDate) => {
          store.setChapterDate(courseId, chapterName, selectedDate);
          Render.renderChaptersView(store, paneChapters);
          Render.updateTargetedState(store);
          showToast(selectedDate ? `Date set to ${selectedDate}` : 'Date cleared');
        }
      });
      return;
    }

    // 6b. Pick Revision Date (R1-R4, PYQ1-2)
    if (action === 'pick-revision-date') {
      const courseId = actionEl.getAttribute('data-course-id');
      const chapterName = actionEl.getAttribute('data-chapter-name');
      const revKey = actionEl.getAttribute('data-rev-key');
      const chData = store.getChapterData(courseId, chapterName);
      const currentDate = chData[`${revKey}_date`] || getLocalDateString();

      const revLabels = {
        r1: 'Revision 1',
        r2: 'Revision 2',
        r3: 'Revision 3',
        r4: 'Revision 4',
        pyq1: 'PYQ 1',
        pyq2: 'PYQ 2'
      };
      const label = revLabels[revKey] || revKey.toUpperCase();

      openDatePickerModal({
        title: `${label} date: ${chapterName}`,
        currentDate: currentDate,
        courseId: courseId,
        onSelect: (selectedDate) => {
          store.setRevisionDate(courseId, chapterName, revKey, selectedDate);
          Render.renderChaptersView(store, paneChapters);
          Render.updateTargetedState(store);
          showToast(selectedDate ? `${label} date set to ${selectedDate}` : `${label} date cleared`);
        }
      });
      return;
    }

    // 7. Mark Chapter Done / Undone
    if (action === 'mark-chapter-done') {
      const courseId = actionEl.getAttribute('data-course-id');
      const chapterName = actionEl.getAttribute('data-chapter-name');
      const st = store.chapterStats(courseId, chapterName);
      if (!st) return;

      const willMarkDone = !st.isLecturesDone;
      const msg = willMarkDone 
        ? `Mark all ${st.totalVideos} lectures in "${chapterName}" as completed?`
        : `Unmark all lectures in "${chapterName}"?`;

      if (confirm(msg)) {
        store.setChapterLectures(courseId, chapterName, willMarkDone);
        Render.renderChaptersView(store, paneChapters);
        Render.updateTargetedState(store);
        showToast(willMarkDone ? `Marked "${chapterName}" complete` : `Unmarked "${chapterName}"`);
      }
      return;
    }

    // 8. Download Subject Lecture List (.xlsx)
    if (action === 'download-course-lectures') {
      const courseId = actionEl.getAttribute('data-course-id') || store.activeCourseId;
      const course = store.courses.find(c => c.id === courseId);
      if (!course) return;

      try {
        const cleanSubject = course.cleanName || (window.AppState && window.AppState.getCleanSubjectName ? window.AppState.getCleanSubjectName(course.name) : course.name.split('(')[0].trim());
        showToast(`Preparing lecture list for ${cleanSubject}...`);
        const wb = await ExcelHelper.createCourseLectureListWorkbook(course);
        const buffer = await wb.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const baseName = cleanSubject.replace(/[^a-zA-Z0-9]/g, '_');
        a.download = `${baseName}_Lecture_List.xlsx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast(`Downloaded lecture list for ${cleanSubject}.`);
      } catch (err) {
        console.error('Failed to download lecture list:', err);
        alert('Failed to download lecture list: ' + err.message);
      }
      return;
    }

    // 9. Download Full Syllabus (.txt)
    if (action === 'download-full-syllabus-txt') {
      try {
        showToast('Generating compact full syllabus...');
        const txt = store.generateSyllabusText();
        const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'GATE_CSE_Complete_Syllabus.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('Full syllabus downloaded (.txt).');
      } catch (err) {
        console.error('Failed to download syllabus:', err);
        alert('Failed to download syllabus: ' + err.message);
      }
      return;
    }

    // 10. Export Overall Excel
    if (action === 'export-overall-excel' || action === 'export-excel') {
      try {
        showToast('Generating overall Excel workbook...');
        const wb = await ExcelHelper.createWorkbook(store.courses, store.state);
        const buffer = await wb.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `GATE_CSE_Overall_Progress_${getLocalDateString()}.xlsx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('Overall progress exported with separate sheets for each subject.');
      } catch (err) {
        console.error('Export failed:', err);
        alert('Export failed: ' + err.message);
      }
      return;
    }

    // 11. Backup JSON
    if (action === 'open-backup-modal') {
      const stateObj = store.exportState();
      const blob = new Blob([JSON.stringify(stateObj, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gate_tracker_backup_${getLocalDateString()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Progress backup downloaded.');
      return;
    }

    // 12. Import Modal
    if (action === 'open-import-modal') {
      openImportModal();
      return;
    }

    // 13. Toggle Theme
    if (action === 'toggle-theme') {
      const newTheme = store.theme === 'light' ? 'dark' : 'light';
      store.theme = newTheme;
      document.documentElement.setAttribute('data-theme', newTheme);
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('gate_theme', newTheme);
      }
      Render.renderSidebar(store, sidebarContainer);
      return;
    }

    // 13b. Goal Editor Actions (Stored in localStorage['gate_goal_v1'] only)
    if (action === 'open-goal-editor') {
      closeColorPopover();
      const currentGoal = Render.getStoredGoal ? Render.getStoredGoal() : Render.DEFAULT_GOAL;
      Render.renderGoalModal(currentGoal, modalContainer);
      return;
    }

    if (action === 'save-goal') {
      const airInput = document.getElementById('goal-air-input');
      const campusInput = document.getElementById('goal-campus-input');
      const courseInput = document.getElementById('goal-course-input');
      const perksInput = document.getElementById('goal-perks-input');

      const airVal = airInput ? parseInt(airInput.value, 10) : 100;
      const air = Math.max(1, Math.min(9999, isNaN(airVal) ? 100 : airVal));
      const campus = campusInput ? (campusInput.value.trim() || 'IIT Bombay') : 'IIT Bombay';
      const course = courseInput ? (courseInput.value.trim() || 'M.Tech in CSE') : 'M.Tech in CSE';

      let perks = [];
      if (perksInput) {
        perks = perksInput.value
          .split('\n')
          .map(l => l.trim().slice(0, 60))
          .filter(Boolean)
          .slice(0, 5);
      }
      if (perks.length === 0) {
        perks = (Render.DEFAULT_GOAL && Render.DEFAULT_GOAL.perks) ? [...Render.DEFAULT_GOAL.perks] : ['Proof to myself that consistency works'];
      }

      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem('gate_goal_v1', JSON.stringify({ air, campus, course, perks }));
        }
      } catch (err) {
        console.warn('Could not save goal to localStorage', err);
      }

      closeModal();
      showToast('Goal updated successfully.');
      Render.renderHeader(store, headerContainer);
      renderActiveTab();
      return;
    }

    // 14. Close Modal
    if (action === 'close-modal' || action === 'close-goal-modal') {
      closeModal();
      return;
    }
  });

  // Global Keyboard Shortcuts
  document.addEventListener('keydown', (e) => {
    // Escape closes any open modal or popover
    if (e.key === 'Escape') {
      closeModal();
      closeColorPopover();
    }
  });

  // ----------------------------------------------------
  // Modals Implementation
  // ----------------------------------------------------
  function closeModal() {
    modalContainer.innerHTML = '';
  }

  function openDatePickerModal({ title, currentDate, courseId, onSelect }) {
    let selectedDate = currentDate || '';
    let viewYear, viewMonth;

    if (selectedDate && /^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) {
      const parts = selectedDate.split('-').map(Number);
      viewYear = parts[0];
      viewMonth = parts[1] - 1; // 0-based
    } else {
      const now = new Date();
      viewYear = now.getFullYear();
      viewMonth = now.getMonth();
    }

    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    function renderCalendar() {
      const firstDayIndex = new Date(viewYear, viewMonth, 1).getDay(); // 0 = Sun
      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
      const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

      const todayStr = getLocalDateString();
      let daysHtml = '';

      // Trailing days from previous month
      for (let i = firstDayIndex - 1; i >= 0; i--) {
        const d = daysInPrevMonth - i;
        const prevMonth = viewMonth === 0 ? 11 : viewMonth - 1;
        const prevYear = viewMonth === 0 ? viewYear - 1 : viewYear;
        const dateStr = `${prevYear}-${String(prevMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        daysHtml += `<button class="date-picker-day other-month" data-date="${dateStr}">${d}</button>`;
      }

      // Days of current month
      for (let d = 1; d <= daysInMonth; d++) {
        const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const isToday = dateStr === todayStr;
        const isSelected = dateStr === selectedDate;
        daysHtml += `
          <button class="date-picker-day ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''}" data-date="${dateStr}">
            ${d}
          </button>
        `;
      }

      // Leading days of next month
      const totalCellsSoFar = firstDayIndex + daysInMonth;
      const rem = (7 - (totalCellsSoFar % 7)) % 7;
      for (let d = 1; d <= rem; d++) {
        const nextMonth = viewMonth === 11 ? 0 : viewMonth + 1;
        const nextYear = viewMonth === 11 ? viewYear + 1 : viewYear;
        const dateStr = `${nextYear}-${String(nextMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        daysHtml += `<button class="date-picker-day other-month" data-date="${dateStr}">${d}</button>`;
      }

      const grid = document.getElementById('dp-days-grid');
      const label = document.getElementById('dp-month-title');
      if (grid && label) {
        grid.innerHTML = daysHtml;
        label.textContent = `${monthNames[viewMonth]} ${viewYear}`;
      }
    }

    modalContainer.innerHTML = `
      <div class="modal-backdrop" data-action="close-modal">
        <div class="date-picker-card" data-subject="${courseId || '5'}" onclick="event.stopPropagation()">
          <div class="date-picker-header">
            ${title || 'Select date'}
          </div>

          <div class="date-picker-top">
            <button class="date-picker-nav-btn" id="dp-prev-month" aria-label="Previous month">
              ${Render.ICONS.chevronLeft}
            </button>
            <span class="date-picker-month-label" id="dp-month-title">${monthNames[viewMonth]} ${viewYear}</span>
            <button class="date-picker-nav-btn" id="dp-next-month" aria-label="Next month">
              ${Render.ICONS.chevronRight}
            </button>
          </div>

          <div class="date-picker-weekdays">
            <span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
          </div>

          <div class="date-picker-grid" id="dp-days-grid"></div>

          <div class="date-picker-footer">
            <button class="btn btn-sm btn-sub-primary" id="dp-btn-today">Today</button>
            <button class="btn btn-sm" id="dp-btn-clear">Clear date</button>
            <button class="btn btn-sm" data-action="close-modal">Cancel</button>
          </div>
        </div>
      </div>
    `;

    renderCalendar();

    // Attach local controls
    const prevBtn = document.getElementById('dp-prev-month');
    const nextBtn = document.getElementById('dp-next-month');
    const grid = document.getElementById('dp-days-grid');
    const todayBtn = document.getElementById('dp-btn-today');
    const clearBtn = document.getElementById('dp-btn-clear');

    prevBtn.addEventListener('click', () => {
      viewMonth--;
      if (viewMonth < 0) {
        viewMonth = 11;
        viewYear--;
      }
      renderCalendar();
    });

    nextBtn.addEventListener('click', () => {
      viewMonth++;
      if (viewMonth > 11) {
        viewMonth = 0;
        viewYear++;
      }
      renderCalendar();
    });

    grid.addEventListener('click', (e) => {
      const dayBtn = e.target.closest('[data-date]');
      if (!dayBtn) return;
      const chosen = dayBtn.getAttribute('data-date');
      onSelect(chosen);
      closeModal();
    });

    todayBtn.addEventListener('click', () => {
      onSelect(getLocalDateString());
      closeModal();
    });

    clearBtn.addEventListener('click', () => {
      onSelect(null);
      closeModal();
    });
  }

  function openImportModal() {
    modalContainer.innerHTML = `
      <div class="modal-backdrop" data-action="close-modal">
        <div class="modal-card" onclick="event.stopPropagation()">
          <div class="modal-header">
            <span class="modal-title">Import progress</span>
            <button class="modal-close-btn" data-action="close-modal" aria-label="Close dialog">
              ${Render.ICONS.close}
            </button>
          </div>
          <div class="modal-body" style="display: flex; flex-direction: column; gap: var(--space-12);">
            <p class="text-sm text-muted">
              Import a previously exported JSON backup or Excel workbook (.xlsx). Existing progress will be updated safely.
            </p>
            <div>
              <label for="import-file-input" class="text-sm font-semibold" style="display: block; margin-bottom: 6px;">
                Choose file (.json or .xlsx):
              </label>
              <input type="file" id="import-file-input" accept=".json,.xlsx" class="input-text" style="width: 100%;">
            </div>
            <div id="import-diff-preview" style="display: none; padding: var(--space-12); background-color: var(--surface-soft); border-radius: var(--radius-control); border: 1px solid var(--border); font-size: 13px;"></div>
          </div>
          <div class="modal-footer" style="display: flex; justify-content: flex-end; gap: var(--space-8); border-top: 1px solid var(--border); padding-top: var(--space-12);">
            <button class="btn" data-action="close-modal">Cancel</button>
            <button class="btn btn-primary" id="btn-apply-import" disabled>Apply import</button>
          </div>
        </div>
      </div>
    `;

    const fileInput = document.getElementById('import-file-input');
    const diffBox = document.getElementById('import-diff-preview');
    const applyBtn = document.getElementById('btn-apply-import');
    let pendingState = null;

    fileInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      try {
        if (file.name.endsWith('.json')) {
          const text = await file.text();
          const parsed = JSON.parse(text);
          const preview = store.previewImport(parsed);
          pendingState = parsed;
          diffBox.style.display = 'block';
          diffBox.innerHTML = `
            <strong>File: ${file.name}</strong><br>
            <span>${preview.summary}</span>
          `;
          applyBtn.disabled = false;
        } else if (file.name.endsWith('.xlsx')) {
          const buffer = await file.arrayBuffer();
          const parsed = await ExcelHelper.parseWorkbook(buffer, store.courses);
          const preview = store.previewImport(parsed);
          pendingState = parsed;
          diffBox.style.display = 'block';
          diffBox.innerHTML = `
            <strong>File: ${file.name}</strong><br>
            <span>${preview.summary}</span>
          `;
          applyBtn.disabled = false;
        } else {
          alert('Unsupported file format. Please upload a .json or .xlsx file.');
        }
      } catch (err) {
        console.error('Failed to parse file:', err);
        diffBox.style.display = 'block';
        diffBox.innerHTML = `<span style="color: var(--rose-ink, #C2523A);">Error parsing file: ${err.message}</span>`;
        applyBtn.disabled = true;
      }
    });

    applyBtn.addEventListener('click', () => {
      if (!pendingState) return;
      store.importState(pendingState);
      closeModal();
      showToast('Progress imported successfully.');
    });
  }

  // Initial Run
  renderAll();

})();
