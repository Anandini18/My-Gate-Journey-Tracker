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
  if (typeof window !== 'undefined') window.__appStore = store;
  let currentWinsTab = 'all';
  let currentWinsCat = 'all';
  let currentWinsSort = 'default';
  let currentWinsSearch = '';
  if (window.COURSE_DATA) {
    store.initData(window.COURSE_DATA);
  }
  if (window.AppFocusEngine && typeof window.AppFocusEngine.load === 'function') {
    window.AppFocusEngine.setStoreRef(store);
    window.AppFocusEngine.load();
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
    const paramCollapsed = urlParams.get('collapsed');
    if (paramCollapsed === '1') {
      document.body.classList.add('sidebar-collapsed');
    }
    const paramExpandAll = urlParams.get('expand_all');
    if (paramExpandAll === '1' && paramCourse) {
      const c = store.courses.find(x => x.id === paramCourse);
      if (c && c.chapters) {
        c.chapters.forEach(ch => store.expandedChapters.add(`${c.id}:::${ch.originalName || ch.name}`));
      }
    }
  }

  // DOM Container references
  const sidebarContainer = document.getElementById('sidebar');
  const headerContainer = document.getElementById('page-header');
  const paneHome = document.getElementById('pane-home');
  const paneChapters = document.getElementById('pane-chapters');
  const paneAptitude = document.getElementById('pane-aptitude');
  const modalContainer = document.getElementById('modal-container');
  const toastContainer = document.getElementById('toast-container');

  // Apply initial theme
  document.documentElement.setAttribute('data-theme', store.theme);

  // Restore sidebar collapsed preference
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      if (window.localStorage.getItem('gate_sidebar_collapsed_v1') === '1') {
        document.body.classList.add('sidebar-collapsed');
      }
    }
  } catch (e) {}

  // Initial Full Render
  function renderAll() {
    Render.renderSidebar(store, sidebarContainer);
    Render.renderHeader(store, headerContainer);
    renderActiveTab();
  }

  function renderActiveTab() {
    const paneFocus = document.getElementById('pane-focus');
    const aptPane = paneAptitude || document.getElementById('pane-aptitude');
    const paneDaily = document.getElementById('pane-daily');
    const paneGrowth = document.getElementById('pane-growth');
    const paneLetters = document.getElementById('pane-letters');
    [paneHome, paneChapters, paneFocus, aptPane, paneDaily, paneGrowth, paneLetters].forEach(pane => pane && pane.classList.remove('active'));

    if (window.LettersUI && typeof window.LettersUI.setStore === 'function') {
      window.LettersUI.setStore(store);
    }

    if (store.activeCourseId === 'letters') {
      if (window.PageCritters && typeof window.PageCritters.destroyPageCritters === 'function') {
        window.PageCritters.destroyPageCritters();
      }
      if (headerContainer) headerContainer.style.display = 'none';
      if (paneLetters) {
        paneLetters.classList.add('active');
        if (window.LettersUI && typeof window.LettersUI.renderPane === 'function') {
          window.LettersUI.renderPane(store, paneLetters);
        }
      }
      return;
    }

    if (store.activeCourseId === 'growth') {
      if (window.PageCritters && typeof window.PageCritters.destroyPageCritters === 'function') {
        window.PageCritters.destroyPageCritters();
      }
      if (headerContainer) headerContainer.style.display = 'none';
      if (paneGrowth) {
        paneGrowth.classList.add('active');
        if (window.Growth && typeof window.Growth.render === 'function') {
          window.Growth.render(store, paneGrowth);
        }
      }
      return;
    }

    if (store.activeCourseId === 'daily') {
      if (window.PageCritters && typeof window.PageCritters.destroyPageCritters === 'function') {
        window.PageCritters.destroyPageCritters();
      }
      if (headerContainer) headerContainer.style.display = 'none';
      if (paneDaily) {
        paneDaily.classList.add('active');
        if (window.DailyGoals && typeof window.DailyGoals.render === 'function') {
          window.DailyGoals.render(store, paneDaily);
        }
      }
      return;
    }

    if (store.activeCourseId === 'focus') {
      if (window.PageCritters && typeof window.PageCritters.destroyPageCritters === 'function') {
        window.PageCritters.destroyPageCritters();
      }
      if (headerContainer) headerContainer.style.display = 'none';
      if (paneFocus) {
        paneFocus.classList.add('active');
        if (window.AppFocus && typeof window.AppFocus.renderPage === 'function') {
          window.AppFocus.renderPage(store, paneFocus);
        }
      }
      return;
    }

    if (store.activeCourseId === 'aptitude-practice') {
      if (window.PageCritters && typeof window.PageCritters.destroyPageCritters === 'function') {
        window.PageCritters.destroyPageCritters();
      }
      if (headerContainer) headerContainer.style.display = 'none';
      if (aptPane) {
        aptPane.classList.add('active');
        if (typeof Render.renderAptitudePracticeView === 'function') {
          Render.renderAptitudePracticeView(store, aptPane);
        }
      }
      return;
    }

    if (headerContainer) headerContainer.style.display = '';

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

  // Show Toast with Subject & Tier Theming Support
  function showToast(message, duration = 60000, opts = {}) {
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = 'toast';

    // Support subject theming (User rule: notifications and alerts must be as per subject theme)
    const subjectId = (opts && opts.subjectId) || (store && store.activeCourseId !== 'home' ? store.activeCourseId : null);
    if (subjectId) {
      toast.setAttribute('data-subject', subjectId);
    }

    // Support tier theming for win celebration toasts
    if (opts && opts.tier) {
      toast.classList.add(`toast-tier-${opts.tier}`);
    }
    if (opts && opts.type) {
      toast.classList.add(`toast-${opts.type}`);
    }

    if (opts && opts.html) {
      toast.innerHTML = opts.html;
    } else {
      toast.textContent = message;
    }

    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 160);
    }, duration);
  }

  // Play achievement sound chime via Web Audio API
  function playWinChime() {
    if (!store || !store.isWinsSoundEnabled || !store.isWinsSoundEnabled()) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);
        gain.gain.setValueAtTime(0.12, ctx.currentTime + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.08);
        osc.stop(ctx.currentTime + idx * 0.08 + 0.35);
      });
    } catch (e) {
      // AudioContext may require user gesture on first load, fail silently
    }
  }

  // Check and celebrate wins (100 Wins System)
  function checkAndCelebrateWins(isInitialLoad = false) {
    if (typeof window === 'undefined' || !window.GATE_WINS_ENGINE || !window.GATE_WINS) return;
    const winsEngine = window.GATE_WINS_ENGINE;
    const now = store.getNow ? store.getNow() : new Date();
    const evalResult = winsEngine.evaluateWins(store, now);
    const newlyUnlockedIds = Array.isArray(evalResult)
      ? evalResult
      : (evalResult && Array.isArray(evalResult.newlyUnlocked) ? evalResult.newlyUnlocked : []);

    if (!newlyUnlockedIds || newlyUnlockedIds.length === 0) return;

    const newlyUnlocked = newlyUnlockedIds
      .map(item => (typeof item === 'string' ? window.GATE_WINS.find(w => w.id === item) : item))
      .filter(Boolean);

    if (newlyUnlocked.length === 0) return;

    const oldTotalXp = winsEngine.computeTotalXp(store.getWins());
    const nowIso = new Date().toISOString();

    const syncTitleWithLevel = (xpVal) => {
      const lvl = winsEngine.getLevel(xpVal);
      if (lvl && lvl.title && store.setSelectedTitle && store.getSelectedTitle && store.getSelectedTitle() !== lvl.title) {
        store.setSelectedTitle(lvl.title);
      }
    };

    // If initial load backfill (or bulk unlock > 3) : record with 'retroactive' and show ONE combined Catch-Up summary
    if ((isInitialLoad && newlyUnlocked.length > 1) || newlyUnlocked.length > 3) {
      newlyUnlocked.forEach(w => {
        store.unlockWin(w.id, isInitialLoad ? 'retroactive' : nowIso);
        if (store.addCelebratedWin) store.addCelebratedWin(w.id);
      });
      const newTotalXp = winsEngine.computeTotalXp(store.getWins());
      syncTitleWithLevel(newTotalXp);
      if (paneHome && paneHome.classList.contains('active')) {
        Render.renderHomeView(store, paneHome);
      }
      const sidebar = document.getElementById('sidebar');
      if (sidebar) {
        Render.renderSidebar(store, sidebar);
      }
      if (window.GateCelebrations && typeof window.GateCelebrations.showCatchUpSummaryOverlay === 'function') {
        const theme = window.GateCelebrations.getTodayTheme(now);
        window.GateCelebrations.showCatchUpSummaryOverlay({
          newWins: newlyUnlocked,
          oldXp: oldTotalXp,
          newXp: newTotalXp,
          theme,
          store
        });
      } else {
        showToast(`🏆 ${newlyUnlocked.length} achievements unlocked from your progress so far!`, 60000);
      }
      return;
    }

    // Normal unlock celebration flow
    newlyUnlocked.forEach(w => {
      store.unlockWin(w.id, nowIso);
    });
    const newTotalXp = winsEngine.computeTotalXp(store.getWins());
    syncTitleWithLevel(newTotalXp);

    if (window.GateCelebrations && typeof window.GateCelebrations.queueCelebrations === 'function') {
      window.GateCelebrations.queueCelebrations(newlyUnlocked, {
        store,
        oldXp: oldTotalXp,
        newXp: newTotalXp
      });
    } else {
      playWinChime();
      newlyUnlocked.forEach((w, idx) => {
        setTimeout(() => {
          showToast(`🎉 Win Unlocked: ${w.title} (+${w.xp} XP)`, 60000, { tier: w.tier });
        }, idx * 500);
      });
    }

    // Refresh views if open
    if (paneHome && paneHome.classList.contains('active')) {
      Render.renderHomeView(store, paneHome);
    }
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
      Render.renderSidebar(store, sidebar);
    }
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
    // Backdrop click closes any active modal cleanly without blocking buttons inside .modal-card
    if (e.target && e.target.classList && e.target.classList.contains('modal-backdrop')) {
      closeModal();
      return;
    }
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
      if (courseId === 'focus' && window.AppFocus && typeof window.AppFocus.showTimerTab === 'function') {
        window.AppFocus.showTimerTab();
      }
      if (courseId && (courseId !== store.activeCourseId || courseId === 'focus')) {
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

    if (action === 'open-motivations-drawer') {
      if (window.Motivation && typeof window.Motivation.openDrawer === 'function') {
        window.Motivation.openDrawer();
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
          if (isDone) rowItem.classList.add('completed');
          else rowItem.classList.remove('completed');

          const titleLabel = rowItem.querySelector('.lecture-num-title, .lecture-item-title');
          if (titleLabel) {
            if (isDone) titleLabel.classList.add('done');
            else titleLabel.classList.remove('done');
          }

          // Update watched date button in theme UI
          const dateBtn = rowItem.querySelector('.lecture-date-btn');
          const watchedDate = isDone && store.state.lecture_dates ? store.state.lecture_dates[videoId] : null;

          if (dateBtn) {
            const dateSpan = dateBtn.querySelector('span');
            if (watchedDate) {
              dateBtn.classList.add('has-date');
              dateBtn.title = `Watched on ${watchedDate}`;
              if (dateSpan) dateSpan.textContent = Render.formatShortDate(watchedDate);
            } else {
              dateBtn.classList.remove('has-date');
              dateBtn.title = 'Set watch date';
              if (dateSpan) dateSpan.textContent = '—';
            }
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
      checkAndCelebrateWins(false);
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

    // 5. Toggle Revision / PYQ Chip (R1..R4, P1..P2)
    if (action === 'toggle-revision') {
      const chKey = actionEl.getAttribute('data-chapter-key');
      let courseId = actionEl.getAttribute('data-course-id');
      let chapterName = actionEl.getAttribute('data-chapter-name');
      if (chKey && (!courseId || !chapterName)) {
        const parts = chKey.split(':::');
        courseId = parts[0];
        chapterName = parts[1];
      }
      const revKey = actionEl.getAttribute('data-rev') || actionEl.getAttribute('data-rev-key');
      if (!courseId || !chapterName || !revKey) return;

      const chData = store.getChapterData(courseId, chapterName);
      const newVal = !chData[revKey];

      store.setRevision(courseId, chapterName, revKey, newVal);

      // Re-render chapters view and sync header stats
      Render.renderChaptersView(store, paneChapters);
      Render.updateTargetedState(store);
      checkAndCelebrateWins(false);

      const revLabels = { r1: 'R1', r2: 'R2', r3: 'R3', r4: 'R4', pyq1: 'P1', pyq2: 'P2' };
      const label = revLabels[revKey] || revKey.toUpperCase();
      showToast(newVal ? `${label} marked complete for "${chapterName}"` : `${label} unmarked for "${chapterName}"`);
      return;
    }

    // 6. Date Picker for Chapters, Revisions (R1-R4), and PYQs (P1-P2)
    if (action === 'open-date-picker' || action === 'pick-chapter-date' || action === 'pick-revision-date') {
      const chKey = actionEl.getAttribute('data-chapter-key');
      let courseId = actionEl.getAttribute('data-course-id');
      let chapterName = actionEl.getAttribute('data-chapter-name');
      if (chKey && (!courseId || !chapterName)) {
        const parts = chKey.split(':::');
        courseId = parts[0];
        chapterName = parts[1];
      }
      const stage = actionEl.getAttribute('data-stage') || actionEl.getAttribute('data-rev-key') || 'completed_date';
      if (!courseId || !chapterName) return;

      const chData = store.getChapterData(courseId, chapterName);
      const stageKey = stage.endsWith('_date') ? stage : `${stage}_date`;
      const currentDate = chData[stageKey] || chData[stage] || getLocalDateString();

      const stageLabels = {
        completed_date: 'Completion',
        r1: 'Revision 1 (R1)',
        r1_date: 'Revision 1 (R1)',
        r2: 'Revision 2 (R2)',
        r2_date: 'Revision 2 (R2)',
        r3: 'Revision 3 (R3)',
        r3_date: 'Revision 3 (R3)',
        r4: 'Revision 4 (R4)',
        r4_date: 'Revision 4 (R4)',
        pyq1: 'PYQ 1 (P1)',
        pyq1_date: 'PYQ 1 (P1)',
        pyq2: 'PYQ 2 (P2)',
        pyq2_date: 'PYQ 2 (P2)'
      };
      const stageTitle = stageLabels[stage] || stageLabels[stageKey] || 'Completion';

      openDatePickerModal({
        title: `${stageTitle} date: ${chapterName}`,
        currentDate: currentDate,
        courseId: courseId,
        onSelect: (selectedDate) => {
          if (stage === 'completed_date' || stageKey === 'completed_date') {
            store.setChapterDate(courseId, chapterName, selectedDate);
          } else {
            const revKey = stage.replace('_date', '');
            store.setRevisionDate(courseId, chapterName, revKey, selectedDate);
          }
          Render.renderChaptersView(store, paneChapters);
          Render.updateTargetedState(store);
          checkAndCelebrateWins(false);
          showToast(selectedDate ? `${stageTitle} date set to ${selectedDate}` : `${stageTitle} date cleared`);
        }
      });
      return;
    }

    // 6b. Date Picker for Individual Lectures
    if (action === 'open-lecture-date-picker') {
      const videoId = actionEl.getAttribute('data-video-id');
      if (!videoId) return;
      const video = store.videoMap.get(videoId);
      const currentDate = (store.state.lecture_dates && store.state.lecture_dates[videoId]) || getLocalDateString();
      const courseId = video ? video.course_id : store.activeCourseId;

      openDatePickerModal({
        title: `Watched date: ${video ? video.title : 'Lecture'}`,
        currentDate: currentDate,
        courseId: courseId,
        onSelect: (selectedDate) => {
          store.setLectureDate(videoId, selectedDate);
          Render.renderChaptersView(store, paneChapters);
          Render.updateTargetedState(store);
          checkAndCelebrateWins(false);
          showToast(selectedDate ? `Watched date set to ${selectedDate}` : 'Watched date cleared');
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

      if (await window.GateDialog.confirm(msg, { title: willMarkDone ? 'Mark Chapter Complete' : 'Unmark Chapter', subjectId: courseId })) {
        store.setChapterLectures(courseId, chapterName, willMarkDone);
        Render.renderChaptersView(store, paneChapters);
        Render.updateTargetedState(store);
        checkAndCelebrateWins(false);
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
        window.GateDialog.alert('Failed to download lecture list: ' + err.message, { title: 'Download Failed', danger: true, subjectId: courseId });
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
        window.GateDialog.alert('Failed to download syllabus: ' + err.message, { title: 'Download Failed', danger: true });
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
        window.GateDialog.alert('Export failed: ' + err.message, { title: 'Export Failed', danger: true });
      }
      return;
    }

    // 11. Backup JSON (exports progress + study timer + goal together)
    if (action === 'open-backup-modal') {
      const stateObj = store.exportState();
      if (window.AppFocusEngine && typeof window.AppFocusEngine.exportCloudSnapshot === 'function') {
        stateObj._focus = window.AppFocusEngine.exportCloudSnapshot();
      }
      if (Render && typeof Render.getStoredGoal === 'function') {
        stateObj._goal = Render.getStoredGoal();
      }
      if (window.GrowthStore && typeof window.GrowthStore.exportData === 'function') {
        stateObj._growth = window.GrowthStore.exportData();
      }
      const blob = new Blob([JSON.stringify(stateObj, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gate_tracker_backup_${getLocalDateString()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Full backup downloaded (progress + study timer + goal).');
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
      if (store.activeCourseId === 'home') {
        Render.renderHeader(store, headerContainer);
        const paneHome = document.getElementById('pane-home');
        if (paneHome) Render.renderHomeView(store, paneHome);
      } else if (store.activeCourseId === 'growth') {
        const paneGrowth = document.getElementById('pane-growth');
        if (paneGrowth && window.Growth && typeof window.Growth.render === 'function') {
          window.Growth.render(store, paneGrowth);
        }
      }
      return;
    }

    if (action === 'toggle-critters') {
      if (window.PageCritters) {
        const next = !window.PageCritters.isEnabled();
        window.PageCritters.setEnabled(next);
        Render.renderSidebar(store, sidebarContainer);
        if (next && store.activeCourseId && store.activeCourseId !== 'home' && store.activeCourseId !== 'focus') {
          window.PageCritters.initPageCritters(store.activeCourseId);
        }
      }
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
      const targetMockInput = document.getElementById('goal-target-mock-input');
      const campusInput = document.getElementById('goal-campus-input');
      const courseInput = document.getElementById('goal-course-input');
      const perksInput = document.getElementById('goal-perks-input');

      const airVal = airInput ? parseInt(airInput.value, 10) : 100;
      const air = Math.max(1, Math.min(9999, isNaN(airVal) ? 100 : airVal));
      const campus = campusInput ? (campusInput.value.trim() || 'IIT Bombay') : 'IIT Bombay';
      const course = courseInput ? (courseInput.value.trim() || 'M.Tech in CSE') : 'M.Tech in CSE';

      if (targetMockInput) {
        const tVal = parseInt(targetMockInput.value, 10);
        if (tVal && tVal >= 10 && tVal <= 100) {
          store.setTargetMockScore(tVal);
        }
      }

      let perks = [];
      if (perksInput) {
        perks = perksInput.value
          .split('\n')
          .map(l => l.trim().slice(0, 80))
          .filter(Boolean)
          .slice(0, 6);
      }
      if (perks.length === 0) {
        perks = (Render.DEFAULT_GOAL && Render.DEFAULT_GOAL.perks) ? [...Render.DEFAULT_GOAL.perks] : ['Proof to myself that consistency works'];
      }

      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          const uid = window.GATE_ACTIVE_USER_ID ? String(window.GATE_ACTIVE_USER_ID) : '';
          const goalKey = uid ? `gate_goal_v1::${uid}` : 'gate_goal_v1';
          window.localStorage.setItem(goalKey, JSON.stringify({ air, campus, course, perks }));
        }
      } catch (err) {
        console.warn('Could not save goal to localStorage', err);
      }

      if (window.AppCloudSync && typeof window.AppCloudSync.scheduleSave === 'function') {
        window.AppCloudSync.scheduleSave('goal');
      }

      closeModal();
      showToast('Goal updated successfully.');
      Render.renderHeader(store, headerContainer);
      if (paneHome) Render.renderHomeView(store, paneHome);
      return;
    }

    // 13b. Goal Compass: Next Why Reason
    if (action === 'next-why-reason') {
      const goal = Render.getStoredGoal ? Render.getStoredGoal() : Render.DEFAULT_GOAL;
      const reasons = (Array.isArray(goal.perks) && goal.perks.length > 0) ? goal.perks : Render.DEFAULT_GOAL.perks;
      if (typeof store.currentWhyReasonIndex !== 'number') {
        const rod = store.getReasonOfDay(reasons);
        store.currentWhyReasonIndex = rod.index;
      }
      store.currentWhyReasonIndex = (store.currentWhyReasonIndex + 1) % reasons.length;
      const textEl = document.getElementById('goal-why-text');
      if (textEl) {
        textEl.style.opacity = '0';
        textEl.style.transform = 'translateY(2px)';
        textEl.style.transition = 'opacity 150ms ease, transform 150ms ease';
        setTimeout(() => {
          textEl.textContent = `“${reasons[store.currentWhyReasonIndex]}”`;
          textEl.style.opacity = '1';
          textEl.style.transform = 'translateY(0)';
        }, 150);
      }
      return;
    }

    // 13c. Goal Compass: Mock Tests Collapsible & Logging
    if (action === 'toggle-mock-log') {
      store.mockLogOpen = !store.mockLogOpen;
      if (paneHome) Render.renderHomeView(store, paneHome);
      return;
    }

    if (action === 'open-mock-modal') {
      closeColorPopover();
      Render.renderMockModal(store, modalContainer);
      return;
    }

    if (action === 'save-mock') {
      const dateInput = document.getElementById('mock-date-input');
      const nameInput = document.getElementById('mock-name-input');
      const scoreInput = document.getElementById('mock-score-input');
      const totalInput = document.getElementById('mock-total-input');

      const date = dateInput ? dateInput.value.trim() : getLocalDateString();
      const name = nameInput ? nameInput.value.trim() : '';
      const score = scoreInput ? parseFloat(scoreInput.value) : NaN;
      const total = totalInput ? parseFloat(totalInput.value) : 100;

      if (isNaN(score) || score < 0) {
        showToast('Please enter a valid mock test score.');
        return;
      }
      if (isNaN(total) || total <= 0) {
        showToast('Total marks must be greater than zero.');
        return;
      }

      store.addMock({ date, name, score, total });
      closeModal();
      const pct = Math.round((score / total) * 100);
      showToast(`Mock logged: ${score}/${total} (${pct}%)`);
      if (paneHome) Render.renderHomeView(store, paneHome);
      checkAndCelebrateWins(false);
      return;
    }

    if (action === 'delete-mock') {
      const mockId = actionEl.getAttribute('data-mock-id');
      if (!mockId) return;
      if (await window.GateDialog.confirm('Delete this mock test record?', { title: 'Delete Mock Test', confirmText: 'Delete', danger: true })) {
        store.deleteMock(mockId);
        showToast('Mock test record deleted.');
        if (paneHome) Render.renderHomeView(store, paneHome);
        checkAndCelebrateWins(false);
      }
      return;
    }

    // 13d. Wins & Achievements Handlers
    if (action === 'open-wins-gallery') {
      currentWinsTab = 'all';
      currentWinsCat = 'all';
      currentWinsSort = 'default';
      currentWinsSearch = '';
      Render.renderWinsGalleryModal(store, modalContainer, currentWinsTab, currentWinsCat, currentWinsSort, currentWinsSearch);
      return;
    }

    if (action === 'filter-wins-tab') {
      const tab = actionEl.getAttribute('data-tab');
      if (tab) {
        currentWinsTab = tab;
        Render.renderWinsGalleryModal(store, modalContainer, currentWinsTab, currentWinsCat, currentWinsSort, currentWinsSearch);
      }
      return;
    }

    if (action === 'filter-wins-category') {
      const cat = actionEl.getAttribute('data-cat');
      if (cat) {
        currentWinsCat = cat;
        Render.renderWinsGalleryModal(store, modalContainer, currentWinsTab, currentWinsCat, currentWinsSort, currentWinsSearch);
      }
      return;
    }

    if (action === 'toggle-ach-section') {
      const sec = actionEl.closest('.ach-cat-section');
      if (sec) {
        const collapsed = sec.classList.toggle('is-collapsed');
        actionEl.setAttribute('aria-expanded', String(!collapsed));
      }
      return;
    }

    if (action === 'scroll-ach-cats') {
      const dir = Number(actionEl.getAttribute('data-dir')) || 1;
      const scroller = modalContainer.querySelector('.ach-cat-scroll');
      if (scroller) scroller.scrollBy({ left: dir * 180, behavior: 'smooth' });
      return;
    }

    if (action === 'scroll-home-wins-batch') {
      const dir = Number(actionEl.getAttribute('data-dir')) || 1;
      const scroller = document.getElementById('home-wins-batches-scroll');
      if (scroller) scroller.scrollBy({ left: dir * scroller.clientWidth, behavior: 'smooth' });
      return;
    }

    if (action === 'inspect-home-win') {
      const winId = actionEl.getAttribute('data-win-id');
      const detailEl = document.getElementById('home-win-detail');
      if (!detailEl || !winId) return;
      const alreadySelected = actionEl.classList.contains('is-selected') && !detailEl.hidden;
      document.querySelectorAll('.prep-win-dot.is-selected').forEach(el => el.classList.remove('is-selected'));
      if (alreadySelected) {
        detailEl.hidden = true;
        detailEl.innerHTML = '';
        return;
      }
      const winsList = Array.isArray(window.GATE_WINS) ? window.GATE_WINS : [];
      const winDef = winsList.find(w => w && w.id === winId);
      if (!winDef) return;
      const winsMap = (store.getWins ? store.getWins() : (store.state && store.state.wins)) || {};
      const entry = winsMap[winId];
      const unlocked = Boolean(entry);
      const dateStr = unlocked
        ? ((!entry.unlockedAt || entry.unlockedAt === 'retroactive') ? 'Earned' : Render.formatShortDate(entry.unlockedAt))
        : 'Locked';
      const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      actionEl.classList.add('is-selected');
      detailEl.hidden = false;
      detailEl.className = `prep-win-detail tier-${esc(winDef.tier || 'common')}${unlocked ? ' is-unlocked' : ' is-locked'}`;
      detailEl.innerHTML = `
        <div class="prep-win-detail-top">
          <div class="prep-win-detail-badges">
            <span class="prep-win-detail-tier">${esc((winDef.tier || 'common').toUpperCase())}</span>
            <span class="prep-win-detail-xp">+${Number(winDef.xp) || 0} XP</span>
            <span class="prep-win-detail-status">${unlocked ? `Unlocked · ${esc(dateStr)}` : 'Locked'}</span>
          </div>
          <button type="button" class="prep-win-detail-close" data-action="close-home-win-detail" aria-label="Close win details">×</button>
        </div>
        <div class="prep-win-detail-title">${esc(winDef.title)}</div>
        <div class="prep-win-detail-desc">${esc(winDef.desc || 'Complete this milestone to unlock.')}</div>
      `;
      return;
    }

    if (action === 'close-home-win-detail') {
      const detailEl = document.getElementById('home-win-detail');
      if (detailEl) {
        detailEl.hidden = true;
        detailEl.innerHTML = '';
      }
      document.querySelectorAll('.prep-win-dot.is-selected').forEach(el => el.classList.remove('is-selected'));
      return;
    }

    if (action === 'scroll-to-win') {
      const winId = actionEl.getAttribute('data-win-id');
      const target = winId ? document.getElementById('ach-card-' + winId) : null;
      if (target) {
        const sec = target.closest('.ach-cat-section');
        if (sec && sec.classList.contains('is-collapsed')) {
          sec.classList.remove('is-collapsed');
        }
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    if (action === 'preview-win-celebration') {
      const winId = actionEl.getAttribute('data-win-id');
      if (winId && window.GateCelebrations && typeof window.GateCelebrations.previewWin === 'function') {
        window.GateCelebrations.previewWin(winId, store);
      }
      return;
    }

    if (action === 'toggle-wins-sound') {
      const isCurrentlyOn = store.isWinsSoundEnabled();
      store.setWinsSoundEnabled(!isCurrentlyOn);
      if (!isCurrentlyOn) {
        playWinChime();
        showToast('Achievement chime sound enabled.');
      } else {
        showToast('Achievement chime muted.');
      }
      const galleryTitle = document.getElementById('wins-gallery-title');
      if (galleryTitle) {
        Render.renderWinsGalleryModal(store, modalContainer, currentWinsTab, currentWinsCat, currentWinsSort, currentWinsSearch);
      }
      return;
    }

    if (action === 'open-legendary-win') {
      const winId = actionEl.getAttribute('data-win-id');
      const win = (window.GATE_WINS || []).find(w => w.id === winId);
      if (win) {
        Render.renderLegendaryWinModal(win, store, modalContainer);
      }
      return;
    }

    if (action === 'copy-brag-text') {
      const bragText = actionEl.getAttribute('data-brag');
      if (bragText) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(bragText).then(() => {
            showToast('Brag text copied to clipboard!');
          }).catch(() => {
            showToast('Failed to copy brag text.');
          });
        } else {
          showToast('Clipboard not supported.');
        }
      }
      return;
    }

    if (action === 'open-title-selector') {
      Render.renderTitleSelectorModal(store, modalContainer);
      return;
    }

    if (action === 'select-title') {
      const title = actionEl.getAttribute('data-title');
      if (title) {
        store.setSelectedTitle(title);
        showToast(`Aspirant title updated to "${title}".`);
        const heroGreeting = document.getElementById('hero-greeting-container');
        if (heroGreeting) {
          Render.updateGreetingOnly(store, heroGreeting);
        }
        Render.renderTitleSelectorModal(store, modalContainer);
      }
      return;
    }

    // 14. Copy Daily Quote
    if (action === 'copy-quote') {
      const quoteText = actionEl.getAttribute('data-quote-text') || '';
      if (quoteText) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(quoteText).then(() => {
            showToast('Quote copied to clipboard.');
          }).catch(() => {
            showToast('Failed to copy quote.');
          });
        } else {
          const ta = document.createElement('textarea');
          ta.value = quoteText;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          showToast('Quote copied to clipboard.');
        }
      }
      return;
    }

    // Toggle Quote Expansion (Mission Control Quote Ribbon)
    if (action === 'toggle-quote-expand') {
      const quoteText = document.getElementById('hero-quote-text');
      if (quoteText) {
        const isExpanded = quoteText.classList.toggle('is-expanded');
        actionEl.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
        const span = actionEl.querySelector('span') || actionEl;
        span.textContent = isExpanded ? 'Show less' : 'Read more';
      }
      return;
    }

    // 15. User Name Editor (gate_user_name_v1)
    if (action === 'edit-user-name' || action === 'open-name-modal') {
      closeColorPopover();
      Render.renderUserNameModal(store, modalContainer);
      return;
    }

    if (action === 'save-user-name') {
      const input = document.getElementById('user-name-input');
      const name = input ? input.value.trim() : '';
      store.setUserName(name);
      closeModal();
      showToast(name ? `Welcome, ${name}!` : 'Name cleared.');
      Render.renderHeader(store, headerContainer);
      return;
    }

    // 16. Weekly Target Editor Modal
    if (action === 'edit-weekly-target') {
      closeColorPopover();
      Render.renderWeeklyTargetModal(store, modalContainer);
      return;
    }

    if (action === 'save-weekly-target') {
      const input = document.getElementById('weekly-target-input');
      const val = input ? parseInt(input.value, 10) : null;
      if (val && val > 0 && val <= 500) {
        store.setWeeklyTarget(val);
        closeModal();
        showToast(`Weekly target updated to ${val} lectures/week.`);
        if (paneHome) Render.renderHomeView(store, paneHome);
      } else {
        showToast('Please enter a valid target (1–500 lectures).');
      }
      return;
    }

    if (action === 'reset-weekly-target') {
      store.setWeeklyTarget(null);
      closeModal();
      showToast('Weekly target reset to automatic pace calculation.');
      if (paneHome) Render.renderHomeView(store, paneHome);
      return;
    }

    // 16b. Aptitude Practice Calendar & Question Logging
    if (action === 'apt-prev-month' || action === 'apt-next-month' || action === 'apt-today-month') {
      const todayParts = getLocalDateString().split('-').map(Number);
      let y = (typeof store.aptCalendarYear === 'number') ? store.aptCalendarYear : todayParts[0];
      let m = (typeof store.aptCalendarMonth === 'number') ? store.aptCalendarMonth : (todayParts[1] - 1);
      if (action === 'apt-today-month') {
        y = todayParts[0];
        m = todayParts[1] - 1;
      } else if (action === 'apt-prev-month') {
        m -= 1;
        if (m < 0) { m = 11; y = Math.max(2025, y - 1); }
      } else {
        m += 1;
        if (m > 11) { m = 0; y = Math.min(2029, y + 1); }
      }
      store.aptCalendarYear = y;
      store.aptCalendarMonth = m;
      const aptPane = paneAptitude || document.getElementById('pane-aptitude');
      if (aptPane && Render.renderAptitudePracticeView) Render.renderAptitudePracticeView(store, aptPane);
      return;
    }

    if (action === 'apt-open-day-modal') {
      const dateStr = actionEl.getAttribute('data-date');
      if (!dateStr || !modalContainer || typeof Render.renderAptitudeLogModalHtml !== 'function') return;
      modalContainer.innerHTML = Render.renderAptitudeLogModalHtml(store, dateStr);
      const inp = document.getElementById('apt-q-count-input');
      if (inp) { inp.focus(); inp.select(); }
      return;
    }

    if (action === 'apt-bump-input') {
      const delta = parseInt(actionEl.getAttribute('data-delta'), 10) || 0;
      const inp = document.getElementById('apt-q-count-input');
      if (inp) {
        const cur = Math.max(0, parseInt(inp.value, 10) || 0);
        inp.value = String(Math.min(500, cur + delta));
      }
      return;
    }

    if (action === 'apt-pick-topic') {
      const topic = actionEl.getAttribute('data-topic') || '';
      const inp = document.getElementById('apt-q-topic-input');
      if (inp) inp.value = topic;
      document.querySelectorAll('.apt-topic-chip').forEach(ch => ch.classList.toggle('is-selected', ch === actionEl));
      return;
    }

    if (action === 'apt-save-day' || action === 'apt-clear-day') {
      const dateStr = actionEl.getAttribute('data-date');
      if (!dateStr) return;
      let count = 0;
      let topic = '';
      if (action === 'apt-save-day') {
        const inp = document.getElementById('apt-q-count-input');
        const tInp = document.getElementById('apt-q-topic-input');
        count = inp ? Math.max(0, Math.min(500, parseInt(inp.value, 10) || 0)) : 0;
        topic = tInp ? tInp.value : '';
      }
      store.setAptitudeDayCount(dateStr, count, topic);
      closeModal();
      const aptPane = paneAptitude || document.getElementById('pane-aptitude');
      if (aptPane && Render.renderAptitudePracticeView) Render.renderAptitudePracticeView(store, aptPane);
      if (sidebarContainer) Render.renderSidebar(store, sidebarContainer);
      showToast(count > 0 ? `Saved ${count} question${count === 1 ? '' : 's'} for ${Render.formatShortDate(dateStr)}.` : `Cleared entry for ${Render.formatShortDate(dateStr)}.`);
      return;
    }

    if (action === 'apt-quick-add') {
      const dateStr = actionEl.getAttribute('data-date') || getLocalDateString();
      const delta = parseInt(actionEl.getAttribute('data-delta'), 10) || 5;
      const apt = store.getAptitudePractice();
      const prev = (apt.logs && apt.logs[dateStr]) || { count: 0, topic: '' };
      const nextCount = Math.min(500, (prev.count || 0) + delta);
      store.setAptitudeDayCount(dateStr, nextCount, prev.topic || '');
      const aptPane = paneAptitude || document.getElementById('pane-aptitude');
      if (aptPane && Render.renderAptitudePracticeView) Render.renderAptitudePracticeView(store, aptPane);
      if (sidebarContainer) Render.renderSidebar(store, sidebarContainer);
      showToast(`Added +${delta} questions (${nextCount} today).`);
      return;
    }

    if (action === 'apt-open-goal-modal') {
      if (!modalContainer || typeof Render.renderAptitudeGoalModalHtml !== 'function') return;
      modalContainer.innerHTML = Render.renderAptitudeGoalModalHtml(store);
      const inp = document.getElementById('apt-daily-goal-input');
      if (inp) { inp.focus(); inp.select(); }
      return;
    }

    if (action === 'apt-save-goal') {
      const inp = document.getElementById('apt-daily-goal-input');
      const val = inp ? parseInt(inp.value, 10) : null;
      if (!val || val < 1 || val > 500) {
        showToast('Enter a daily goal between 1 and 500 questions.');
        return;
      }
      store.setAptitudeDailyTarget(val);
      closeModal();
      const aptPane = paneAptitude || document.getElementById('pane-aptitude');
      if (aptPane && Render.renderAptitudePracticeView) Render.renderAptitudePracticeView(store, aptPane);
      showToast(`Daily question goal set to ${val}/day.`);
      return;
    }

    // 17. Toggle Sidebar Collapsed State (68px Icon Rail)
    if (action === 'toggle-sidebar-collapse') {
      document.body.classList.toggle('sidebar-collapsed');
      const isCollapsed = document.body.classList.contains('sidebar-collapsed');
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem('gate_sidebar_collapsed_v1', isCollapsed ? '1' : '0');
        }
      } catch (e) {}
      return;
    }

    // 17b. Multi-user Auth & Cloud Sync Actions
    if (action === 'auth-google') {
      if (window.AppCloudSync) window.AppCloudSync.signInWithGoogle();
      return;
    }

    if (action === 'auth-open-modal') {
      if (window.AppCloudSync) window.AppCloudSync.openAuthModal();
      return;
    }

    if (action === 'auth-signout') {
      if (window.AppCloudSync) window.AppCloudSync.signOut();
      return;
    }

    // 18. Close Modal
    if (action === 'close-modal' || action === 'close-goal-modal') {
      closeModal();
      return;
    }
  });

  // Prevent Spacebar from accidentally toggling lecture or Daily Log checkboxes
  const LECTURE_OR_DAILY_TICK_SELECTOR = '.lecture-check-input, [data-action="toggle-lecture"], [data-action="toggle-stage"], .dg-row-check, .dg-next-tick, [data-dg-action="toggle-item"], [data-dg-action="toggle-task"], .gr-tick';
  const blockSpacebarOnTicks = (e) => {
    if (e.key !== ' ' && e.code !== 'Space') return;
    const t = e.target;
    if (!t || typeof t.closest !== 'function') return;
    if (t.closest(LECTURE_OR_DAILY_TICK_SELECTOR)) {
      e.preventDefault();
      e.stopPropagation();
    }
  };
  document.addEventListener('keydown', blockSpacebarOnTicks, true);
  document.addEventListener('keyup', blockSpacebarOnTicks, true);

  window.addEventListener('growth:changed', () => {
    if (Render && sidebarContainer) {
      Render.renderSidebar(store, sidebarContainer);
    }
  });

  // Global Keyboard Shortcuts
  document.addEventListener('keydown', (e) => {
    // Escape closes any open modal or popover
    if (e.key === 'Escape') {
      closeModal();
      closeColorPopover();
      return;
    }

    // '/' focuses the sidebar course search when not typing in an input/textarea
    if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
      const searchInput = document.getElementById('sidebar-course-search');
      if (searchInput) {
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
      }
    }
  });

  // Course Search Real-time Filter
  document.addEventListener('input', (e) => {
    if (e.target && e.target.id === 'sidebar-course-search') {
      const q = e.target.value.toLowerCase().trim();
      const courseButtons = document.querySelectorAll('#sidebar-course-list .nav-item[data-subject]');
      courseButtons.forEach(btn => {
        const titleText = btn.querySelector('.course-title-text')?.textContent?.toLowerCase() || '';
        const abbr = btn.getAttribute('data-subject')?.toLowerCase() || '';
        if (!q || titleText.includes(q) || abbr.includes(q)) {
          btn.style.display = 'flex';
        } else {
          btn.style.display = 'none';
        }
      });
    }
  });

  // ----------------------------------------------------
  // Modals Implementation
  // ----------------------------------------------------
  function closeModal() {
    modalContainer.innerHTML = '';
    document.body.style.overflow = '';
  }

  document.addEventListener('change', (e) => {
    if (e.target && e.target.id === 'wins-sort-select') {
      currentWinsSort = e.target.value || 'default';
      Render.renderWinsGalleryModal(store, modalContainer, currentWinsTab, currentWinsCat, currentWinsSort, currentWinsSearch);
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target && e.target.id === 'wins-search-input') {
      currentWinsSearch = e.target.value || '';
      const pos = e.target.selectionStart || currentWinsSearch.length;
      Render.renderWinsGalleryModal(store, modalContainer, currentWinsTab, currentWinsCat, currentWinsSort, currentWinsSearch);
      const nextInp = document.getElementById('wins-search-input');
      if (nextInp) {
        nextInp.focus();
        try { nextInp.setSelectionRange(pos, pos); } catch (err) {}
      }
    }
  });

  if (modalContainer) {
    modalContainer.addEventListener('click', (e) => {
      if (e.target && e.target.classList && (e.target.classList.contains('win-modal-backdrop') || e.target.classList.contains('ach-modal-backdrop'))) {
        closeModal();
      }
    });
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
      <div class="modal-backdrop">
        <div class="date-picker-card" data-subject="${courseId || '5'}">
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
      <div class="modal-backdrop">
        <div class="modal-card">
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
          const focusCount = (parsed && parsed._focus && Array.isArray(parsed._focus.compactSessions))
            ? parsed._focus.compactSessions.length
            : ((parsed && parsed._focus && Array.isArray(parsed._focus.sessions)) ? parsed._focus.sessions.length : 0);
          pendingState = parsed;
          diffBox.style.display = 'block';
          diffBox.innerHTML = `
            <strong>File: ${file.name}</strong><br>
            <span>${preview.summary}${focusCount > 0 ? ` Study timer: ${focusCount} sessions.` : ''}</span>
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
          window.GateDialog.alert('Unsupported file format. Please upload a .json or .xlsx file.', { title: 'Unsupported File', danger: true });
        }
      } catch (err) {
        console.error('Failed to parse file:', err);
        diffBox.style.display = 'block';
        diffBox.innerHTML = `<span style="color: var(--rose-ink, #C2523A);">Error parsing file: ${err.message}</span>`;
        applyBtn.disabled = true;
      }
    });

    applyBtn.addEventListener('click', async () => {
      if (!pendingState) return;
      store.importState(pendingState);

      if (pendingState._goal && typeof pendingState._goal === 'object') {
        try {
          const uid = window.GATE_ACTIVE_USER_ID ? String(window.GATE_ACTIVE_USER_ID) : '';
          const goalKey = uid ? `gate_goal_v1::${uid}` : 'gate_goal_v1';
          window.localStorage.setItem(goalKey, JSON.stringify(pendingState._goal));
        } catch (err) {}
      }

      if (pendingState._focus && window.AppFocusEngine && typeof window.AppFocusEngine.switchUser === 'function') {
        const uid = window.GATE_ACTIVE_USER_ID ? String(window.GATE_ACTIVE_USER_ID) : null;
        window.AppFocusEngine.switchUser(uid, pendingState._focus, () => renderAll());
        if (window.AppFocus && typeof window.AppFocus.reloadUserPrefs === 'function') {
          window.AppFocus.reloadUserPrefs();
        }
      }
      if (pendingState._growth && window.GrowthStore && typeof window.GrowthStore.importAndMerge === 'function') {
        window.GrowthStore.importAndMerge(pendingState._growth);
      }

      closeModal();
      renderAll();

      if (window.AppCloudSync && typeof window.AppCloudSync.syncNow === 'function' && window.AppCloudSync.getUser()) {
        await window.AppCloudSync.syncNow();
      } else {
        showToast('Progress imported successfully.');
      }
    });
  }

  // Check for newly achieved wins and celebrate with a one-time toast
  function checkNewWinsAndCelebrate(s) {
    if (!s || typeof s.getRecentWins !== 'function') return;
    const wins = s.getRecentWins();
    if (!wins || wins.length === 0) return;
    for (const w of wins) {
      if (!s.isWinCelebrated(w.id)) {
        s.addCelebratedWin(w.id);
        setTimeout(() => {
          showToast(`🏆 Milestone reached: ${w.title}`);
        }, 800);
        break; // Toast one win at a time
      }
    }
  }

  // Initial Run (Wait for Cloud Auth gate when running on http/https with Cloud Sync enabled)
  if (window.AppCloudSync && typeof window.AppCloudSync.init === 'function') {
    window.AppCloudSync.init({
      store,
      renderAll: () => {
        renderAll();
        checkAndCelebrateWins(true);
      },
      renderSidebar: () => Render.renderSidebar(store, sidebarContainer),
      showToast,
      renderModal: (html) => { modalContainer.innerHTML = html; },
      closeModal
    });
  } else {
    renderAll();
    checkAndCelebrateWins(true);
  }

  if (window.Motivation && typeof window.Motivation.init === 'function') {
    window.Motivation.init(store);
  }

  store.subscribe((ev) => {
    if (!ev || ev.type === 'PERSISTED' || ev.type === 'USER_NAME_CHANGED') {
      if (window.AppCloudSync && typeof window.AppCloudSync.scheduleSave === 'function') {
        window.AppCloudSync.scheduleSave('progress');
      }
    }
  });

  // Handle URL query parameters for modal and sample test previews
  if (typeof window !== 'undefined' && window.location && window.location.search) {
    const params = new URLSearchParams(window.location.search);
    if (params.get('sample_mocks') === '1') {
      if (store.getMocks().length === 0) {
        store.addMock({ date: '2026-11-10', name: 'Mock Test 1', score: 48, total: 100 });
        store.addMock({ date: '2026-11-14', name: 'Mock Test 2', score: 54, total: 100 });
        store.addMock({ date: '2026-11-18', name: 'Mock Test 3', score: 52, total: 100 });
        store.addMock({ date: '2026-11-22', name: 'FLT 4', score: 61, total: 100 });
      }
      store.mockLogOpen = true;
      renderAll();
    }
    if (params.get('modal') === 'goal') {
      Render.renderGoalModal(store, modalContainer);
    } else if (params.get('modal') === 'mock') {
      Render.renderMockModal(store, modalContainer);
    } else if (params.get('modal') === 'wins') {
      Render.renderWinsGalleryModal(store, modalContainer, 'all', 'all');
    } else if (params.get('modal') === 'legendary') {
      const legWin = (window.GATE_WINS || []).find(w => w.tier === 'legendary');
      if (legWin) Render.renderLegendaryWinModal(legWin, store, modalContainer);
    } else if (params.get('modal') === 'titles') {
      Render.renderTitleSelectorModal(store, modalContainer);
    }
  }

  // 60-second periodic greeting update ticker (keeps greeting and atmospheric tint fresh without full re-render)
  setInterval(() => {
    const greetingEl = document.getElementById('hero-greeting-container');
    if (greetingEl && Render && typeof Render.updateGreetingOnly === 'function') {
      Render.updateGreetingOnly(store, greetingEl);
    }
  }, 60000);

  // 1-second live clock update for the Hero Mission Clock (Targeted node updates)
  let clockIntervalId = null;
  const getRolloverKey = () => {
    const studyKey = getLocalDateString();
    const appKey = (window.AppState && typeof window.AppState.getAppDayDateString === 'function')
      ? window.AppState.getAppDayDateString()
      : studyKey;
    return `${studyKey}|${appKey}`;
  };
  let lastRenderedDateKey = getRolloverKey();

  function tickLiveClock() {
    const hEl = document.getElementById('hero-timer-hours');
    const mEl = document.getElementById('hero-timer-minutes');
    const sEl = document.getElementById('hero-timer-seconds');
    const dEl = document.getElementById('hero-ist-date');
    if (Render && typeof Render.getISTDateTime === 'function') {
      const ist = Render.getISTDateTime();
      const studyDateKey = getRolloverKey();
      // Roll over Today's Summary at 5:00 AM and Theme/Daily Log/Calendar/Hero at 6:00 AM
      if (lastRenderedDateKey && lastRenderedDateKey !== studyDateKey) {
        lastRenderedDateKey = studyDateKey;
        if (typeof renderApp === 'function') {
          renderApp();
        } else {
          Render.renderHeader(store, headerContainer);
        }
        return;
      }
      if (!lastRenderedDateKey) lastRenderedDateKey = studyDateKey;

      if (hEl && mEl && sEl) {
        if (hEl.textContent !== ist.hours) hEl.textContent = ist.hours;
        if (mEl.textContent !== ist.minutes) mEl.textContent = ist.minutes;
        if (sEl.textContent !== ist.seconds) sEl.textContent = ist.seconds;
        if (dEl && dEl.textContent !== ist.date) dEl.textContent = ist.date;
      }
    }
  }

  function startLiveClock() {
    if (clockIntervalId) clearInterval(clockIntervalId);
    tickLiveClock();
    clockIntervalId = setInterval(tickLiveClock, 1000);
  }

  function stopLiveClock() {
    if (clockIntervalId) {
      clearInterval(clockIntervalId);
      clockIntervalId = null;
    }
  }

  startLiveClock();

  // Pause live clock tick when tab is hidden and immediately resync on return
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopLiveClock();
    } else {
      startLiveClock();
    }
  });

})();
