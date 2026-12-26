/**
 * motivation_ui.js - Motivation Card Modal, Queue, Persistence & Sidebar Grid Drawer
 * Exposes window.Motivation. Listens for 'lecture:completed' and 'lecture:uncompleted'.
 */
(function (root, factory) {
  const mod = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else root.Motivation = mod;
}(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  const STORAGE_KEY = 'gt_motivations_v1';
  const PAGE_SIZE = 60;

  let storeRef = null;
  let rootEl = null;
  let drawerEl = null;
  let activeCard = null;
  let lastTriggerEl = null;
  const cardQueue = [];
  const pendingDebounceTimers = new Map();

  const drawerState = {
    open: false,
    filter: 'all', // 'all' | 'unlocked' | courseId
    query: '',
    limit: PAGE_SIZE
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function readState() {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            return {
              lectures: parsed.lectures && typeof parsed.lectures === 'object' ? parsed.lectures : {},
              bonus: parsed.bonus && typeof parsed.bonus === 'object' ? parsed.bonus : {},
              dailyCounts: parsed.dailyCounts && typeof parsed.dailyCounts === 'object' ? parsed.dailyCounts : {}
            };
          }
        }
      }
    } catch (_) {}
    return { lectures: {}, bonus: {}, dailyCounts: {} };
  }

  function writeState(st) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
      }
      if (root.AppCloudSync && typeof root.AppCloudSync.scheduleSave === 'function') {
        root.AppCloudSync.scheduleSave('goal');
      }
    } catch (_) {}
  }

  function exportSyncState() {
    const data = readState();
    const bag = root.MotivationAnim && typeof root.MotivationAnim.readBagState === 'function'
      ? root.MotivationAnim.readBagState()
      : null;
    const deck = root.MotivationBank && typeof root.MotivationBank.readDeckState === 'function'
      ? root.MotivationBank.readDeckState()
      : null;
    return { data, bag, deck };
  }

  function importSyncState(cloudObj) {
    if (!cloudObj || typeof cloudObj !== 'object') return;
    if (cloudObj.data && typeof cloudObj.data === 'object') {
      const local = readState();
      const merged = {
        lectures: Object.assign({}, local.lectures, cloudObj.data.lectures || {}),
        bonus: Object.assign({}, local.bonus, cloudObj.data.bonus || {}),
        dailyCounts: Object.assign({}, local.dailyCounts, cloudObj.data.dailyCounts || {})
      };
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        }
      } catch (_) {}
    }
    if (cloudObj.bag && root.MotivationAnim && typeof root.MotivationAnim.saveBagState === 'function') {
      root.MotivationAnim.saveBagState(cloudObj.bag);
    }
    if (cloudObj.deck && root.MotivationBank && typeof root.MotivationBank.writeDeckState === 'function') {
      const localDeck = root.MotivationBank.readDeckState();
      const mergedDeck = {
        shownIds: Array.from(new Set([...(localDeck.shownIds || []), ...(cloudObj.deck.shownIds || [])])),
        recentSources: (cloudObj.deck.recentSources && cloudObj.deck.recentSources.length) ? cloudObj.deck.recentSources : (localDeck.recentSources || []),
        lectureCards: Object.assign({}, localDeck.lectureCards || {}, cloudObj.deck.lectureCards || {})
      };
      root.MotivationBank.writeDeckState(mergedDeck);
    }
  }

  function getStore() {
    return storeRef || root.__appStore || null;
  }

  function getStatsSnapshot() {
    const st = getStore();
    const overall = (st && typeof st.overallStats === 'function')
      ? st.overallStats()
      : { totalLectures: 657, completedLectures: 0, percent: 0 };
    const streak = (st && typeof st.getOverallConsistencyStats === 'function')
      ? (st.getOverallConsistencyStats().currentStreak || 0)
      : 0;
    return { overall, streak };
  }

  function detectBonusKey(detail, mtvState) {
    const bank = root.MotivationBank ? root.MotivationBank.getBank() : null;
    if (!bank) return null;
    const st = getStore();
    const { overall, streak } = getStatsSnapshot();
    const completed = overall.completedLectures || 0;
    const total = overall.totalLectures || bank.n || 1;
    const completedHours = Number(overall.completedHours || 0);
    const completedChapters = Number(overall.completedChapters || 0);
    const totalChapters = Number(overall.totalChapters || 0);
    const pct = total > 0 ? Math.floor((completed / total) * 100) : 0;
    const unlockedBonus = mtvState.bonus || {};
    const now = new Date();
    const hr = now.getHours();
    const dow = now.getDay();
    const todayKey = (root.AppState && typeof root.AppState.getAppDayDateString === 'function')
      ? root.AppState.getAppDayDateString()
      : now.toISOString().slice(0, 10);
    const dailyCounts = mtvState.dailyCounts || {};
    const todayCount = dailyCounts[todayKey] || 0;

    const shiftDateKey = (daysBack) => {
      const d = new Date(now.getTime() - daysBack * 86400000);
      return d.toISOString().slice(0, 10);
    };
    const yesterdayKey = shiftDateKey(1);
    const twoDaysAgoKey = shiftDateKey(2);
    const activeDaysList = Object.keys(dailyCounts).filter(k => dailyCounts[k] > 0).sort();
    const activeDaysCount = activeDaysList.length;
    let weekLecs = 0;
    for (let d = 0; d < 7; d++) weekLecs += (dailyCounts[shiftDateKey(d)] || 0);

    const nowIso = now.toISOString();
    const checkTieredMilestone = (thresholds, currentVal, keyFn) => {
      for (let i = 0; i < thresholds.length; i++) {
        const t = thresholds[i];
        if (currentVal >= t) {
          for (let j = i + 1; j < thresholds.length; j++) {
            const lk = keyFn(thresholds[j]);
            if (!unlockedBonus[lk]) {
              unlockedBonus[lk] = { entryIndex: -1, animId: 0, seenAt: nowIso, backfilled: true };
            }
          }
          const k = keyFn(t);
          if (!unlockedBonus[k]) candidates.push(k);
          break;
        }
      }
    };

    const candidates = [];
    if (completed === 1 && !unlockedBonus.first_ever) candidates.push('first_ever');

    // Subject completion, breadth & progress (scoped to the ticked course)
    if (st && Array.isArray(st.courses) && typeof st.courseStats === 'function') {
      let doneSubjects = 0;
      let startedSubjects = 0;
      let curCourseObj = null;
      st.courses.forEach(c => {
        if (detail && detail.courseId && String(c.id) === String(detail.courseId)) curCourseObj = c;
        const cs = st.courseStats(c.id);
        if (!cs) return;
        if ((cs.completedLectures || 0) > 0) startedSubjects++;
        if (cs.percent === 100) doneSubjects++;
      });
      if (detail && detail.courseId) {
        const curCs = st.courseStats(detail.courseId);
        const isAptitude = String(detail.courseId) === 'aptitude'
          || (curCourseObj && /aptitude/i.test(curCourseObj.name || curCourseObj.cleanName || ''));
        if (curCs && curCs.percent === 100) {
          if (isAptitude && !unlockedBonus.aptitude_done) candidates.push('aptitude_done');
          if (!unlockedBonus.course_done) candidates.push('course_done');
          checkTieredMilestone([11, 10, 9, 8, 7, 6, 5, 4, 3, 2], doneSubjects, sc => `subject_${sc}_done`);
        }
        if (curCs) {
          if (curCs.percent >= 75) {
            if (!unlockedBonus.subj_three_quarter) candidates.push('subj_three_quarter');
          } else if (curCs.percent >= 50) {
            if (!unlockedBonus.subj_half) candidates.push('subj_half');
          } else if (curCs.percent >= 25) {
            if (!unlockedBonus.subj_quarter) candidates.push('subj_quarter');
          }
        }
        if (curCs && curCs.completedLectures === 1) {
          checkTieredMilestone([10, 8, 5, 3, 1], startedSubjects, bc => `breadth_${bc}`);
        }
      }
    }

    // Chapter / module completion milestones (scoped to actual chapter completion)
    if (st && detail && detail.chapterDone) {
      if (!unlockedBonus.module_done) candidates.push('module_done');
      if (totalChapters > 0 && completedChapters >= totalChapters && !unlockedBonus.module_all_done) candidates.push('module_all_done');
      checkTieredMilestone([60, 50, 45, 40, 35, 30, 25, 20, 15, 10, 5, 3, 2], completedChapters, mc => `module_${mc}_done`);
    }

    // Percentage checkpoints (sorted highest first)
    const pctPoints = [100, 99, 98, 96, 95, 92, 90, 88, 85, 82, 80, 78, 75, 72, 70, 66, 65, 60, 58, 55, 52, 50, 48, 45, 42, 40, 38, 35, 33, 32, 30, 28, 25, 24, 22, 20, 18, 16, 15, 14, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
    checkTieredMilestone(pctPoints, pct, p => `pct_${p}`);

    // Lecture count milestones
    const lecMilestones = [650, 625, 600, 550, 500, 450, 400, 350, 300, 275, 250, 225, 200, 175, 150, 125, 100, 90, 75, 60, 50, 40, 35, 25, 20, 15, 10, 5, 3, 2];
    checkTieredMilestone(lecMilestones, completed, m => `milestone_${m}`);
    if (total - completed <= 10 && total - completed > 0 && !unlockedBonus.final_10) candidates.push('final_10');
    if (total - completed <= 25 && total - completed > 10 && !unlockedBonus.final_25) candidates.push('final_25');
    if (total - completed <= 50 && total - completed > 25 && !unlockedBonus.final_50) candidates.push('final_50');
    if (pct >= 50 && !unlockedBonus.halfway) candidates.push('halfway');

    // Study hours watched milestones
    checkTieredMilestone([900, 800, 650, 500, 400, 300, 200, 150, 100, 75, 50, 35, 20, 10, 5, 1], completedHours, h => `hours_${h}`);

    // Streak & active days milestones
    checkTieredMilestone([200, 180, 150, 120, 100, 75, 50, 45, 30, 21, 14, 10, 7, 5, 3, 2], streak, s => `streak_${s}`);
    checkTieredMilestone([150, 120, 90, 60, 45, 30, 21, 14, 7, 3], activeDaysCount, ad => `active_days_${ad}`);

    // Daily, rolling weekly, comeback & weekend volume
    checkTieredMilestone([12, 10, 8, 6, 5, 4, 3, 2], todayCount, dc => `day_${dc}`);
    checkTieredMilestone([25, 20, 15, 10], weekLecs, wc => `week_${wc}_lecs`);
    if (todayCount >= 2 && (dailyCounts[yesterdayKey] || 0) >= 2) {
      if ((dailyCounts[twoDaysAgoKey] || 0) >= 2 && !unlockedBonus.three_days_2plus) candidates.push('three_days_2plus');
      if (!unlockedBonus.two_days_2plus) candidates.push('two_days_2plus');
    }
    if (todayCount === 1 && activeDaysList.length >= 2) {
      const prevDay = activeDaysList[activeDaysList.length - 2];
      const gapDays = Math.round((new Date(todayKey) - new Date(prevDay)) / 86400000);
      if (gapDays >= 2) {
        if (unlockedBonus.comeback_strong && !unlockedBonus.comeback_3) candidates.push('comeback_3');
        if (unlockedBonus.comeback && !unlockedBonus.comeback_strong) candidates.push('comeback_strong');
        if (!unlockedBonus.comeback) candidates.push('comeback');
      }
    }
    if (todayCount === 1 && !unlockedBonus.first_today) candidates.push('first_today');

    // Time-of-day & day-of-week
    if ((hr >= 22 || hr < 4) && !unlockedBonus.late_night) candidates.push('late_night');
    if ((hr >= 22 || hr < 2) && !unlockedBonus.night_owl_2) candidates.push('night_owl_2');
    if (hr >= 5 && hr <= 7 && !unlockedBonus.early_morning) candidates.push('early_morning');
    if (hr >= 5 && hr < 7 && !unlockedBonus.time_dawn_6) candidates.push('time_dawn_6');
    if (hr >= 6 && hr <= 8 && !unlockedBonus.morning_focus_2) candidates.push('morning_focus_2');
    if (hr >= 8 && hr < 11 && !unlockedBonus.time_morning_8) candidates.push('time_morning_8');
    if (hr >= 11 && hr < 14 && !unlockedBonus.time_midday_12) candidates.push('time_midday_12');
    if (hr >= 14 && hr < 17 && !unlockedBonus.time_afternoon_15) candidates.push('time_afternoon_15');
    if (hr >= 17 && hr < 20 && !unlockedBonus.time_evening_18) candidates.push('time_evening_18');
    if (hr >= 20 && hr < 22 && !unlockedBonus.time_prime_20) candidates.push('time_prime_20');
    if (dow === 0 && (dailyCounts[yesterdayKey] || 0) > 0 && !unlockedBonus.weekend_both) candidates.push('weekend_both');
    if ((dow === 0 || dow === 6) && !unlockedBonus.weekend) candidates.push('weekend');
    const dowKeys = ['dow_sun', 'dow_mon', 'dow_tue', 'dow_wed', 'dow_thu', 'dow_fri', null];
    if (dowKeys[dow] && !unlockedBonus[dowKeys[dow]]) candidates.push(dowKeys[dow]);

    return candidates.length > 0 ? candidates[0] : null;
  }

  function ensureRoots() {
    if (typeof document === 'undefined') return;
    if (!rootEl) {
      rootEl = document.getElementById('motivation-root');
      if (!rootEl) {
        rootEl = document.createElement('div');
        rootEl.id = 'motivation-root';
        document.body.appendChild(rootEl);
      }
    }
    if (!drawerEl) {
      drawerEl = document.getElementById('motivation-drawer-root');
      if (!drawerEl) {
        drawerEl = document.createElement('div');
        drawerEl.id = 'motivation-drawer-root';
        document.body.appendChild(drawerEl);
      }
    }
  }

  function buildConfettiDotsHtml() {
    const coords = [
      [-48, -42], [46, -44], [-58, 6], [56, -8], [-42, 46], [48, 42], [0, -58], [-22, -52], [24, -50]
    ];
    return coords.map((pt, i) => (
      `<span class="mtv-confetti-dot" style="left:50%;top:50%;--tx:${pt[0]}px;--ty:${pt[1]}px;animation-delay:${i * 25}ms"></span>`
    )).join('');
  }

  function getChapterProgressForPayload(payload) {
    const st = getStore();
    if (!st || typeof st.chapterStats !== 'function') return null;
    const entry = payload && payload.entry;
    const lid = (payload && payload.lectureId) || (entry && entry.lectureId) || null;
    let courseId = (entry && entry.courseId) || null;
    let chapName = (entry && entry.moduleName) || '';
    if (lid && st.videoMap && typeof st.videoMap.get === 'function') {
      const v = st.videoMap.get(String(lid));
      if (v) {
        courseId = v.course_id || courseId;
        chapName = v.chapterOriginalName || v.chapter || chapName;
      }
    }
    if (!courseId || !chapName) return null;
    const cs = st.chapterStats(courseId, chapName);
    if (!cs || !cs.totalVideos) return null;
    const done = cs.completedVideos || 0;
    const total = cs.totalVideos || 0;
    const rem = Math.max(0, total - done);
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { name: chapName, done, total, rem, pct };
  }

  let cardCloseTimer = null;
  let prevBodyOverflow = null;
  let activeCleanupFns = [];

  function runCardCleanups() {
    while (activeCleanupFns.length > 0) {
      const fn = activeCleanupFns.pop();
      try { if (typeof fn === 'function') fn(); } catch (_) {}
    }
  }

  function wrapDiagramLabel(text, maxChars) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = '';
    words.forEach(w => {
      if (!cur) { cur = w; }
      else if ((cur + ' ' + w).length <= maxChars) { cur += ' ' + w; }
      else { lines.push(cur); cur = w; }
    });
    if (cur) lines.push(cur);
    return lines.length > 0 ? lines : [''];
  }

  function svgTextLines(lines, cx, startY, lineH, extraAttrs) {
    return `<text x="${cx}" y="${startY}" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="500" ${extraAttrs || ''}>${
      lines.map((ln, idx) => `<tspan x="${cx}" dy="${idx === 0 ? 0 : lineH}">${esc(ln)}</tspan>`).join('')
    }</text>`;
  }

  function renderDiagram(data) {
    if (!data || !data.type) return '';
    const alt = esc(data.alt || 'Diagram');
    const W = 360;
    const lineH = 14;
    let body = '';
    let H = 90;

    if (data.type === 'flow') {
      const nodes = (data.nodes || []).slice(0, 5);
      const n = nodes.length;
      if (n === 0) return '';
      const cols = n <= 3 ? n : 2;
      const gapX = 18;
      const gapY = 22;
      const padX = 10;
      const boxW = Math.floor((W - padX * 2 - gapX * (cols - 1)) / cols);
      const maxChars = Math.max(10, Math.floor(boxW / 7.2));
      const wrapped = nodes.map(t => wrapDiagramLabel(t, maxChars));
      const rows = Math.ceil(n / cols);
      const rowHeights = [];
      for (let r = 0; r < rows; r++) {
        let maxL = 1;
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          if (idx < n) maxL = Math.max(maxL, wrapped[idx].length);
        }
        rowHeights.push(18 + maxL * lineH);
      }
      let curY = 10;
      const coords = [];
      for (let r = 0; r < rows; r++) {
        const bh = rowHeights[r];
        const itemsInRow = (r === rows - 1 && n % cols !== 0) ? (n % cols) : cols;
        const rowW = itemsInRow * boxW + (itemsInRow - 1) * gapX;
        const startX = Math.floor((W - rowW) / 2);
        for (let c = 0; c < itemsInRow; c++) {
          const idx = r * cols + c;
          const bx = startX + c * (boxW + gapX);
          coords.push({ x: bx, y: curY, w: boxW, h: bh, lines: wrapped[idx] });
        }
        curY += bh + gapY;
      }
      H = curY - gapY + 10;
      coords.forEach((b, idx) => {
        body += `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="10" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
        const textH = b.lines.length * lineH;
        const ty = b.y + (b.h - textH) / 2 + 11;
        body += svgTextLines(b.lines, b.x + b.w / 2, ty, lineH);
        if (idx < coords.length - 1) {
          const next = coords[idx + 1];
          if (Math.abs(b.y - next.y) < 4) {
            const x1 = b.x + b.w + 2, x2 = next.x - 3, cy = b.y + b.h / 2;
            body += `<path d="M${x1} ${cy} L${x2} ${cy} M${x2 - 5} ${cy - 4} L${x2} ${cy} L${x2 - 5} ${cy + 4}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
          } else {
            const cx1 = b.x + b.w / 2, y1 = b.y + b.h + 2, cx2 = next.x + next.w / 2, y2 = next.y - 3;
            const midY = (y1 + y2) / 2;
            body += `<path d="M${cx1} ${y1} L${cx1} ${midY} L${cx2} ${midY} L${cx2} ${y2} M${cx2 - 4} ${y2 - 5} L${cx2} ${y2} L${cx2 + 4} ${y2 - 5}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
          }
        }
      });
    } else if (data.type === 'compare') {
      const leftLines = (data.left || []).slice(0, 3).map(s => wrapDiagramLabel(s, 20));
      const rightLines = (data.right || []).slice(0, 3).map(s => wrapDiagramLabel(s, 20));
      const boxW = 162;
      const calcH = arr => 18 + arr.reduce((sum, ls) => sum + ls.length * lineH + 4, 0);
      const bh = Math.max(calcH(leftLines), calcH(rightLines), 56);
      H = bh + 20;
      const drawCol = (x, groups) => {
        body += `<rect x="${x}" y="10" width="${boxW}" height="${bh}" rx="10" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
        let y = 26;
        groups.forEach((ls, gi) => {
          body += svgTextLines(ls, x + boxW / 2, y, lineH, gi === 0 ? 'font-weight="700"' : 'opacity="0.86"');
          y += ls.length * lineH + 4;
        });
      };
      drawCol(10, leftLines);
      body += `<path d="M175 ${10 + bh / 2} L184 ${10 + bh / 2} M180 ${6 + bh / 2} L185 ${10 + bh / 2} L180 ${14 + bh / 2}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
      drawCol(188, rightLines);
    } else if (data.type === 'cycle') {
      const nodes = (data.nodes || []).slice(0, 4);
      const n = nodes.length;
      if (n === 0) return '';
      const boxW = 132;
      const wrapped = nodes.map(t => wrapDiagramLabel(t, 17));
      const heights = wrapped.map(ls => 16 + ls.length * lineH);
      const topH = heights[0];
      const midH = n >= 3 ? Math.max(heights[1], heights[2]) : (heights[1] || 34);
      H = 12 + topH + 26 + midH + (n === 4 ? 26 + heights[3] : 22) + 12;
      const positions = [];
      positions.push({ x: (W - boxW) / 2, y: 12, w: boxW, h: topH, lines: wrapped[0] });
      if (n === 2) {
        positions.push({ x: (W - boxW) / 2, y: 12 + topH + 26, w: boxW, h: heights[1], lines: wrapped[1] });
      } else {
        const y2 = 12 + topH + 26;
        positions.push({ x: 188 + 20, y: y2, w: boxW, h: heights[1], lines: wrapped[1] });
        positions.push({ x: 20, y: y2, w: boxW, h: heights[2], lines: wrapped[2] });
        if (n === 4) {
          positions.push({ x: (W - boxW) / 2, y: y2 + midH + 26, w: boxW, h: heights[3], lines: wrapped[3] });
        }
      }
      positions.forEach(b => {
        body += `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="10" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
        const ty = b.y + (b.h - b.lines.length * lineH) / 2 + 11;
        body += svgTextLines(b.lines, b.x + b.w / 2, ty, lineH);
      });
      if (n === 3) {
        const [a, b, c] = positions;
        body += `<path d="M${a.x + a.w} ${a.y + a.h / 2} Q${b.x + b.w / 2} ${a.y + a.h / 2} ${b.x + b.w / 2} ${b.y - 3}" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
        body += `<path d="M${b.x - 2} ${b.y + b.h / 2} L${c.x + c.w + 3} ${c.y + c.h / 2} M${c.x + c.w + 8} ${c.y + c.h / 2 - 4} L${c.x + c.w + 3} ${c.y + c.h / 2} L${c.x + c.w + 8} ${c.y + c.h / 2 + 4}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
        body += `<path d="M${c.x + c.w / 2} ${c.y - 2} Q${c.x + c.w / 2} ${a.y + a.h / 2} ${a.x - 3} ${a.y + a.h / 2} M${a.x - 8} ${a.y + a.h / 2 - 4} L${a.x - 3} ${a.y + a.h / 2} L${a.x - 8} ${a.y + a.h / 2 + 4}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
      } else if (n === 4) {
        const [a, b, c, d] = positions;
        body += `<path d="M${a.x + a.w} ${a.y + a.h / 2} Q${b.x + b.w / 2} ${a.y + a.h / 2} ${b.x + b.w / 2} ${b.y - 3}" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
        body += `<path d="M${b.x + b.w / 2} ${b.y + b.h} Q${b.x + b.w / 2} ${d.y + d.h / 2} ${d.x + d.w + 3} ${d.y + d.h / 2}" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
        body += `<path d="M${d.x} ${d.y + d.h / 2} Q${c.x + c.w / 2} ${d.y + d.h / 2} ${c.x + c.w / 2} ${c.y + c.h + 3}" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
        body += `<path d="M${c.x + c.w / 2} ${c.y} Q${c.x + c.w / 2} ${a.y + a.h / 2} ${a.x - 3} ${a.y + a.h / 2} M${a.x - 8} ${a.y + a.h / 2 - 4} L${a.x - 3} ${a.y + a.h / 2} L${a.x - 8} ${a.y + a.h / 2 + 4}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
    } else if (data.type === 'buckets') {
      const groups = (data.groups || []).slice(0, 3);
      const n = groups.length;
      if (n === 0) return '';
      const gap = 10;
      const boxW = Math.floor((W - 20 - gap * (n - 1)) / n);
      const maxC = Math.max(9, Math.floor(boxW / 7.2));
      const parsed = groups.map(g => ({
        title: wrapDiagramLabel(g.label || '', maxC),
        items: (g.items || []).slice(0, 2).map(it => wrapDiagramLabel(it, maxC))
      }));
      const maxH = Math.max(...parsed.map(p => 20 + p.title.length * lineH + p.items.reduce((s, it) => s + it.length * lineH + 4, 0)), 62);
      H = maxH + 20;
      parsed.forEach((p, idx) => {
        const x = 10 + idx * (boxW + gap);
        body += `<rect x="${x}" y="10" width="${boxW}" height="${maxH}" rx="10" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
        let y = 26;
        body += svgTextLines(p.title, x + boxW / 2, y, lineH, 'font-weight="700"');
        y += p.title.length * lineH;
        body += `<line x1="${x + 10}" y1="${y - 6}" x2="${x + boxW - 10}" y2="${y - 6}" stroke="currentColor" stroke-width="1" opacity="0.45"/>`;
        y += 6;
        p.items.forEach(it => {
          body += svgTextLines(it, x + boxW / 2, y, lineH, 'opacity="0.88"');
          y += it.length * lineH + 4;
        });
      });
    } else if (data.type === 'timeline') {
      const steps = (data.steps || []).slice(0, 4);
      const n = steps.length;
      if (n === 0) return '';
      const gap = 10;
      const boxW = Math.floor((W - 20 - gap * (n - 1)) / n);
      const maxC = Math.max(8, Math.floor(boxW / 7.2));
      const parsed = steps.map(s => ({
        day: wrapDiagramLabel(s.day || '', maxC),
        lbl: wrapDiagramLabel(s.label || '', maxC)
      }));
      const maxH = Math.max(...parsed.map(p => 18 + (p.day.length + p.lbl.length) * lineH), 56);
      H = maxH + 34;
      body += `<line x1="24" y1="16" x2="${W - 24}" y2="16" stroke="currentColor" stroke-width="1.5" opacity="0.5"/>`;
      parsed.forEach((p, idx) => {
        const x = 10 + idx * (boxW + gap);
        const cx = x + boxW / 2;
        body += `<circle cx="${cx}" cy="16" r="4" fill="var(--surface, #111)" stroke="currentColor" stroke-width="1.5"/>`;
        body += `<rect x="${x}" y="26" width="${boxW}" height="${maxH}" rx="10" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
        let y = 42;
        body += svgTextLines(p.day, cx, y, lineH, 'font-weight="700"');
        y += p.day.length * lineH + 4;
        body += svgTextLines(p.lbl, cx, y, lineH, 'opacity="0.88"');
      });
    } else if (data.type === 'linkedList') {
      const nodes = (data.nodes || []).slice(0, 4);
      const n = nodes.length;
      if (n === 0) return '';
      const ptrText = data.pointer ? String(data.pointer) : '';
      const startX = ptrText ? 58 : 14;
      const gap = 18;
      const boxW = Math.floor((W - startX - 14 - gap * (n - 1)) / n);
      const maxC = Math.max(7, Math.floor(boxW / 7.5));
      const wrapped = nodes.map(t => wrapDiagramLabel(t, maxC));
      const bh = Math.max(...wrapped.map(ls => 18 + ls.length * lineH), 42);
      H = bh + 24;
      const cy = 12 + bh / 2;
      if (ptrText) {
        body += `<text x="8" y="${cy + 4}" fill="var(--text)" font-size="11" font-weight="600">${esc(ptrText)}</text>`;
        body += `<path d="M42 ${cy} L${startX - 3} ${cy} M${startX - 8} ${cy - 4} L${startX - 3} ${cy} L${startX - 8} ${cy + 4}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
      wrapped.forEach((ls, idx) => {
        const x = startX + idx * (boxW + gap);
        body += `<rect x="${x}" y="12" width="${boxW}" height="${bh}" rx="8" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
        const ty = 12 + (bh - ls.length * lineH) / 2 + 11;
        body += svgTextLines(ls, x + boxW / 2, ty, lineH);
        if (idx < n - 1) {
          const x1 = x + boxW + 1, x2 = x + boxW + gap - 3;
          body += `<path d="M${x1} ${cy} L${x2} ${cy} M${x2 - 5} ${cy - 4} L${x2} ${cy} L${x2 - 5} ${cy + 4}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
        }
      });
    } else {
      return '';
    }

    return `<div class="mtv-diagram-wrap"><svg class="mtv-diagram-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${alt}">${body}</svg></div>`;
  }
  function formatBodyParagraphHtml(p) {
    let html = esc(p);
    html = html.replace(/==([^=]{3,140})==/g, '<mark class="mtv-accent-hi">$1</mark>');
    html = html.replace(/&quot;([^&]{3,48})&quot;|“([^”]{3,48})”/g, (full, a, b) => {
      const inner = a || b;
      return `<span class="mtv-emph">“${inner}”</span>`;
    });
    return html;
  }

  function computeRingPercent(entry, cp, overall, streak) {
    if (entry && entry.isBonus) {
      const k = String(entry.bonusKey || '');
      if (k === 'module_done' || k === 'course_done' || k === 'pct_100' || k === 'milestone_650') return 100;
      if (k.startsWith('pct_')) {
        const p = parseFloat(k.slice(4));
        if (Number.isFinite(p)) return Math.max(0, Math.min(100, p));
      }
      if (k.startsWith('streak_')) {
        const targets = [3, 7, 14, 21, 30, 45, 50, 75, 100, 120, 150, 180, 200];
        const nextT = targets.find(t => t > streak) || Math.max(streak, 1);
        return Math.min(100, Math.round((streak / nextT) * 100));
      }
      if (cp && cp.total > 0) return cp.pct;
      return overall.totalLectures > 0 ? Math.min(100, (overall.completedLectures / overall.totalLectures) * 100) : 100;
    }
    if (cp && cp.total > 0) return cp.pct;
    return overall.totalLectures > 0 ? Math.min(100, (overall.completedLectures / overall.totalLectures) * 100) : 0;
  }

  function getDialogVariant(entry) {
    if (!entry || !entry.isBonus) return 'lecture';
    const k = String(entry.bonusKey || '');
    if (k.startsWith('streak_')) return 'streak';
    if (k === 'module_done' || k === 'course_done' || k === 'pct_100' || k.startsWith('subject_')) return 'completion';
    return 'milestone';
  }

  function isReducedMotion() {
    return typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function spawnSparkleBurst(container, count) {
    if (!container || !container.isConnected || isReducedMotion()) return;
    const burst = document.createElement('div');
    burst.className = 'mtv-sparkle-burst';
    burst.setAttribute('aria-hidden', 'true');
    const starSvg = '<svg viewBox="0 0 12 12" fill="currentColor"><path d="M6 0L7.4 4.6L12 6L7.4 7.4L6 12L4.6 7.4L0 6L4.6 4.6Z"/></svg>';
    for (let i = 0; i < count; i++) {
      const sp = document.createElement('span');
      const isStar = i % 3 === 0;
      sp.className = `mtv-sparkle${isStar ? ' is-star' : ''}`;
      if (isStar) sp.innerHTML = starSvg;
      const angle = (Math.PI * 2 * i) / count + ((i % 2 === 0 ? 1 : -1) * 0.18);
      const dist = 70 + ((i * 19) % 50);
      sp.style.setProperty('--sx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
      sp.style.setProperty('--sy', `${(Math.sin(angle) * dist).toFixed(1)}px`);
      sp.style.setProperty('--srot', `${(i % 2 === 0 ? 140 : -140)}deg`);
      sp.style.setProperty('--sdelay', `${(i % 4) * 35}ms`);
      burst.appendChild(sp);
    }
    container.appendChild(burst);
    const cleanupTimer = setTimeout(() => {
      if (burst.parentNode) burst.parentNode.removeChild(burst);
    }, 1050);
    activeCleanupFns.push(() => {
      clearTimeout(cleanupTimer);
      if (burst.parentNode) burst.parentNode.removeChild(burst);
    });
  }

  function tweenNumberEl(el, fromVal, toVal, durationMs) {
    if (!el || !el.isConnected) return;
    if (isReducedMotion() || fromVal === toVal || typeof requestAnimationFrame !== 'function') {
      el.textContent = String(toVal);
      return;
    }
    let rafId = 0;
    const start = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    const tick = (now) => {
      if (!el.isConnected) return;
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(fromVal + (toVal - fromVal) * eased);
      el.textContent = String(val);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        el.textContent = String(toVal);
      }
    };
    rafId = requestAnimationFrame(tick);
    activeCleanupFns.push(() => {
      if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId);
    });
  }

  function renderCardModal(payload) {
    ensureRoots();
    if (!rootEl || !payload || !payload.entry) return;
    if (cardCloseTimer) {
      clearTimeout(cardCloseTimer);
      cardCloseTimer = null;
    }
    runCardCleanups();
    if (prevBodyOverflow === null && typeof document !== 'undefined' && document.body) {
      prevBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    activeCard = payload;
    const entry = payload.entry;
    const variant = getDialogVariant(entry);
    const reduced = isReducedMotion();
    const anim = root.MotivationAnim
      ? root.MotivationAnim.getAnimationById(payload.animId)
      : { name: 'Study', svg: () => '' };
    const { overall, streak } = getStatsSnapshot();
    const cp = getChapterProgressForPayload(payload);
    const pctNum = overall.totalLectures > 0
      ? Math.min(100, (overall.completedLectures / overall.totalLectures) * 100)
      : 0;
    const pct = pctNum.toFixed(1);

    const r = 104;
    const circ = 2 * Math.PI * r;
    const initFrac = 0;
    const initOffset = circ;
    const lecName = (!entry.isBonus && entry.title) ? entry.title : 'this lecture';
    const chapName = (cp && cp.name) ? cp.name : (entry.moduleName || 'this chapter');
    const subjName = entry.subjectName || 'this subject';
    const resolvePlaceholders = (s) => String(s || '')
      .replace(/\{lectureName\}/g, lecName)
      .replace(/\{chapterName\}/g, chapName)
      .replace(/\{subject\}/g, subjName)
      .replace(/\{[^}]+\}/g, '');

    const cardObj = !entry.isBonus ? (payload.card || entry.card || null) : null;
    const lecNumDisplay = entry.isBonus
      ? `${entry.title}`
      : `${lecName} · ${cp ? `${cp.done}/${cp.total} in ${chapName}` : chapName}`;

    const tipSparkSvg = '<svg class="mtv-tip-ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 12h4M6.5 14h3M5.5 9.5C4.5 8.6 4 7.5 4 6.2a4 4 0 1 1 8 0c0 1.3-.5 2.4-1.5 3.3-.4.4-.7 1-.8 1.5H6.3c-.1-.5-.4-1.1-.8-1.5z"/></svg>';

    let bodySectionsHtml = '';
    if (cardObj) {
      const takeawaysHtml = Array.isArray(cardObj.takeaways) && cardObj.takeaways.length
        ? `<ul class="mtv-takeaways">${cardObj.takeaways.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`
        : '';
      const resolvedTip = resolvePlaceholders(cardObj.tip);
      bodySectionsHtml = `
        <div class="mtv-sec-block"><span class="mtv-sec-lbl">Core Lesson</span><p class="mtv-body">${formatBodyParagraphHtml(cardObj.idea)}</p>${cardObj.ideaDiagram ? renderDiagram(cardObj.ideaDiagram) : ''}</div>
        <div class="mtv-sec-block"><span class="mtv-sec-lbl">GATE Application</span><p class="mtv-body">${formatBodyParagraphHtml(cardObj.gateApply)}</p>${cardObj.gateDiagram ? renderDiagram(cardObj.gateDiagram) : ''}</div>
        <div class="mtv-sec-block"><span class="mtv-sec-lbl">Real Talk</span><p class="mtv-body">${formatBodyParagraphHtml(cardObj.seniorTalk)}</p>${cardObj.seniorDiagram ? renderDiagram(cardObj.seniorDiagram) : ''}</div>
        ${cardObj.highlight ? `<p class="mtv-body mtv-body-pull">${formatBodyParagraphHtml(cardObj.highlight)}</p>` : ''}
        ${cardObj.quote ? `<blockquote class="mtv-quote-line"><p class="mtv-quote-text">${esc(cardObj.quote)}</p></blockquote>` : ''}
        ${takeawaysHtml ? `<div class="mtv-sec-block"><span class="mtv-sec-lbl">Key Takeaways</span>${takeawaysHtml}</div>` : ''}
        ${resolvedTip ? `<div class="mtv-body-action"><span class="mtv-tip-label">${tipSparkSvg}TIP</span><p class="mtv-body">${formatBodyParagraphHtml(resolvedTip)}</p></div>` : ''}
      `;
    } else {
      const paras = String(entry.text || '').split(/\n{2,}/).map(s => s.trim()).filter(Boolean);
      const pullPara = paras[0] || '';
      const restParas = paras.slice(1);
      const milestoneStatsHtml = entry.isBonus ? `
        <div class="mtv-milestone-stats">
          <div class="mtv-ms-stat"><span class="mtv-ms-val tabular">${overall.completedLectures}</span><span class="mtv-ms-lbl">Lectures done</span></div>
          <div class="mtv-ms-stat"><span class="mtv-ms-val tabular">${pct}%</span><span class="mtv-ms-lbl">Syllabus</span></div>
          <div class="mtv-ms-stat"><span class="mtv-ms-val tabular">${streak}d</span><span class="mtv-ms-lbl">Streak</span></div>
        </div>` : '';
      bodySectionsHtml = `
        ${pullPara ? `<p class="mtv-body mtv-body-pull">${formatBodyParagraphHtml(pullPara)}</p>` : ''}
        ${restParas.map(p => `<p class="mtv-body">${formatBodyParagraphHtml(p)}</p>`).join('')}
        ${milestoneStatsHtml}
      `;
    }

    const chip1 = cardObj ? cardObj.ideaName : entry.concept;
    const chip2 = cardObj ? cardObj.situation : entry.collection;
    const sourceBadgeText = cardObj
      ? (cardObj.author && cardObj.source && !cardObj.source.includes(cardObj.author)
          ? `${cardObj.source} · ${cardObj.author}`
          : cardObj.source)
      : (entry.sourceTitle || '');

    let titleHtml = esc(entry.title);
    let streakTargetNum = null;
    if (variant === 'streak') {
      const mStreak = String(entry.title || '').match(/^(\d+)([\s\S]*)$/);
      if (mStreak) {
        streakTargetNum = parseInt(mStreak[1], 10);
        titleHtml = `<span class="mtv-title-num">${reduced ? streakTargetNum : 0}</span>${esc(mStreak[2])}`;
      }
    }

    const ambientStarsHtml = variant === 'completion'
      ? `<div class="mtv-ambient-stars" aria-hidden="true">
          <span class="mtv-ambient-star s1">✦</span>
          <span class="mtv-ambient-star s2">✦</span>
          <span class="mtv-ambient-star s3">✦</span>
        </div>`
      : '';

    const fillTargetFrac = cp
      ? Math.max(0, Math.min(1, cp.pct / 100))
      : Math.max(0, Math.min(1, pctNum / 100));
    const fillFromFrac = cp
      ? Math.max(0, Math.min(fillTargetFrac, (Math.max(0, cp.done - 1) / Math.max(1, cp.total))))
      : Math.max(0, Math.min(fillTargetFrac, ((Math.max(0, overall.completedLectures - 1)) / Math.max(1, overall.totalLectures || 1))));

    rootEl.innerHTML = `
      <div class="mtv-modal-backdrop" data-mtv-action="backdrop">
        <div class="mtv-card is-variant-${variant}${entry.isBonus ? ' is-bonus-card' : ''}" role="dialog" aria-modal="true" aria-labelledby="mtv-card-title">
          <div class="mtv-grab-handle" aria-hidden="true"></div>
          <header class="mtv-card-top">
            <div class="mtv-chips">
              <span class="mtv-concept-chip">${esc(chip1)}</span>
              ${chip2 ? `<span class="mtv-collection-chip">${esc(chip2)}</span>` : ''}
              ${streak >= 2 ? `<span class="mtv-streak-chip"><span class="mtv-streak-flame" aria-hidden="true">🔥</span>${streak}d</span>` : ''}
            </div>
            <button type="button" class="mtv-close-btn" data-mtv-action="close" aria-label="Close motivation card">×</button>
          </header>

          <div class="mtv-card-body">
            <aside class="mtv-left-panel mtv-dotted-bg">
              <div class="mtv-stage-wrap">
                <div class="mtv-stage">
                  <svg class="mtv-ring-svg" viewBox="0 0 228 228" aria-hidden="true">
                    <circle class="mtv-ring-track" cx="114" cy="114" r="${r}"></circle>
                    <circle class="mtv-ring-fill" cx="114" cy="114" r="${r}" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${initOffset.toFixed(2)}"></circle>
                  </svg>
                  ${ambientStarsHtml}
                  <div class="mtv-anim-float">${anim.svg()}</div>
                </div>
                <div class="mtv-read-pct tabular" aria-hidden="true">0%</div>
                <span class="mtv-sr-only" aria-live="polite" id="mtv-sr-progress">Reading progress 0%</span>
              </div>
              <div class="mtv-hero-head">
                <h3 class="mtv-title" id="mtv-card-title">${titleHtml}</h3>
                ${sourceBadgeText ? `<div class="mtv-source-pill"><span class="mtv-source-dot" aria-hidden="true"></span>${esc(sourceBadgeText)}</div>` : ''}
              </div>
            </aside>

            <div class="mtv-card-scroll">
              <div class="mtv-body-wrap">
                ${bodySectionsHtml}
              </div>
            </div>
          </div>

          <footer class="mtv-card-footer">
            ${cp ? `
              <div class="mtv-chap-strip">
                <div class="mtv-chap-row">
                  <span class="mtv-chap-name">${esc(cp.name)}</span>
                  <span class="mtv-chap-nums tabular"><span class="mtv-chap-done-num">${reduced ? cp.done : Math.max(0, cp.done - 1)}</span> / ${cp.total} done · ${cp.rem === 0 ? 'Chapter complete!' : `${cp.rem} left`}</span>
                </div>
                <div class="mtv-chap-track" role="progressbar" aria-valuenow="${cp.pct}" aria-valuemin="0" aria-valuemax="100">
                  <div class="mtv-chap-fill" style="--mtv-fill-from:${fillFromFrac.toFixed(4)};--mtv-fill-to:${fillTargetFrac.toFixed(4)};"></div>
                </div>
                <div class="mtv-chap-meta tabular">${esc(lecNumDisplay)} · ${pct}% overall</div>
              </div>
            ` : `
              <div class="mtv-chap-strip">
                <div class="mtv-chap-row">
                  <span class="mtv-chap-name">${esc(lecNumDisplay)}</span>
                  <span class="mtv-chap-nums tabular">${pct}% overall</span>
                </div>
                <div class="mtv-chap-track" role="progressbar" aria-valuenow="${Math.round(pctNum)}" aria-valuemin="0" aria-valuemax="100">
                  <div class="mtv-chap-fill" style="--mtv-fill-from:${fillFromFrac.toFixed(4)};--mtv-fill-to:${fillTargetFrac.toFixed(4)};"></div>
                </div>
              </div>
            `}

            <div class="mtv-actions">
              <button type="button" class="mtv-btn-primary" data-mtv-action="close">Keep going</button>
              <button type="button" class="mtv-btn-ghost" data-mtv-action="open-all">Open all</button>
              ${cardQueue.length > 0 ? `<button type="button" class="mtv-btn-ghost" data-mtv-action="skip-all">Skip all (${cardQueue.length})</button>` : ''}
            </div>
          </footer>
        </div>
      </div>
    `;

    const scrollEl = rootEl.querySelector('.mtv-card-scroll');
    const topEl = rootEl.querySelector('.mtv-card-top');
    const ringFill = rootEl.querySelector('.mtv-ring-fill');
    const stageEl = rootEl.querySelector('.mtv-stage');
    const stageWrapEl = rootEl.querySelector('.mtv-stage-wrap');
    const pctEl = rootEl.querySelector('.mtv-read-pct');
    const srPctEl = rootEl.querySelector('#mtv-sr-progress');
    const bodyWrapEl = rootEl.querySelector('.mtv-body-wrap');
    const doneNumEl = rootEl.querySelector('.mtv-chap-done-num');
    const titleNumEl = rootEl.querySelector('.mtv-title-num');

    if (cp && doneNumEl) {
      tweenNumberEl(doneNumEl, Math.max(0, cp.done - 1), cp.done, 500);
    }
    if (streakTargetNum !== null && titleNumEl) {
      tweenNumberEl(titleNumEl, 0, streakTargetNum, 500);
    }
    if (variant === 'completion' && stageEl && !reduced) {
      const mobileSparkles = typeof window !== 'undefined' && window.innerWidth < 600;
      const openSparkTimer = setTimeout(() => {
        if (stageEl.isConnected) spawnSparkleBurst(stageEl, mobileSparkles ? 6 : 12);
      }, 280);
      activeCleanupFns.push(() => clearTimeout(openSparkTimer));
    }

    if (scrollEl) {
      scrollEl.scrollTop = 0;
      let rafId = 0;
      let pulseFired = false;
      let lastSrStep = 0;
      let lastMilestone = 0;
      let bumpTimer = null;

      const updateReadingRing = () => {
        rafId = 0;
        if (!scrollEl.isConnected) return;
        const maxScroll = Math.max(0, scrollEl.scrollHeight - scrollEl.clientHeight);
        if (topEl) topEl.classList.toggle('is-scrolled', scrollEl.scrollTop > 4);
        let frac = 0;
        if (maxScroll <= 2) {
          frac = 1;
        } else {
          const raw = Math.max(0, Math.min(1, scrollEl.scrollTop / maxScroll));
          frac = raw >= 0.985 ? 1 : raw;
        }
        if (ringFill) {
          ringFill.style.strokeDashoffset = (circ * (1 - frac)).toFixed(2);
        }
        if (stageEl) {
          stageEl.style.setProperty('--mtv-ring-glow-alpha', (0.20 + frac * 0.25).toFixed(2));
        }
        const dispPct = Math.round(frac * 100);
        if (pctEl) {
          pctEl.style.display = maxScroll <= 2 ? 'none' : '';
          pctEl.textContent = `${dispPct}%`;
        }

        const milestone = dispPct >= 75 ? 75 : (dispPct >= 50 ? 50 : (dispPct >= 25 ? 25 : 0));
        if (milestone > lastMilestone && dispPct < 100) {
          lastMilestone = milestone;
          if (stageWrapEl && !reduced) {
            stageWrapEl.classList.remove('is-milestone-bump');
            void stageWrapEl.offsetWidth;
            stageWrapEl.classList.add('is-milestone-bump');
            if (bumpTimer) clearTimeout(bumpTimer);
            bumpTimer = setTimeout(() => {
              if (stageWrapEl.isConnected) stageWrapEl.classList.remove('is-milestone-bump');
            }, 340);
          }
        }

        const srStep = Math.floor(dispPct / 25) * 25;
        if (srPctEl && srStep !== lastSrStep) {
          lastSrStep = srStep;
          srPctEl.textContent = `Reading progress ${srStep}%`;
        }
        if (frac >= 1 && !pulseFired) {
          pulseFired = true;
          if (stageEl && !reduced) {
            stageEl.classList.remove('is-complete-pulse');
            void stageEl.offsetWidth;
            stageEl.classList.add('is-complete-pulse');
            const isMob = typeof window !== 'undefined' && window.innerWidth < 600;
            spawnSparkleBurst(stageEl, isMob ? 6 : 12);
          }
        }
      };

      const scheduleRingUpdate = () => {
        if (rafId) return;
        if (typeof requestAnimationFrame === 'function') {
          rafId = requestAnimationFrame(updateReadingRing);
        } else {
          updateReadingRing();
        }
      };

      scrollEl.addEventListener('scroll', scheduleRingUpdate, { passive: true });
      activeCleanupFns.push(() => {
        scrollEl.removeEventListener('scroll', scheduleRingUpdate);
        if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId);
        if (bumpTimer) clearTimeout(bumpTimer);
      });

      if (typeof ResizeObserver === 'function' && bodyWrapEl) {
        const ro = new ResizeObserver(() => scheduleRingUpdate());
        ro.observe(bodyWrapEl);
        activeCleanupFns.push(() => ro.disconnect());
      }

      if (typeof setTimeout === 'function') {
        const shortTimer = setTimeout(() => {
          if (scrollEl.isConnected && (scrollEl.scrollHeight - scrollEl.clientHeight) <= 2) {
            updateReadingRing();
          }
        }, 420);
        activeCleanupFns.push(() => clearTimeout(shortTimer));
      }
    }

    const primaryBtn = rootEl.querySelector('.mtv-btn-primary');
    if (primaryBtn && typeof primaryBtn.focus === 'function') {
      requestAnimationFrame(() => primaryBtn.focus({ preventScroll: true }));
    }
  }

  function finishCloseCardModal() {
    runCardCleanups();
    activeCard = null;
    if (rootEl) rootEl.innerHTML = '';
    if (prevBodyOverflow !== null && typeof document !== 'undefined' && document.body) {
      document.body.style.overflow = prevBodyOverflow;
      prevBodyOverflow = null;
    }
    if (lastTriggerEl && lastTriggerEl.isConnected && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus({ preventScroll: true });
    }
    lastTriggerEl = null;
  }

  function closeCardModal(skipQueue) {
    if (skipQueue) cardQueue.length = 0;
    if (cardQueue.length > 0) {
      const next = cardQueue.shift();
      renderCardModal(next);
      return;
    }
    const backdrop = rootEl && rootEl.querySelector('.mtv-modal-backdrop');
    const cardEl = rootEl && rootEl.querySelector('.mtv-card');
    if (backdrop && !isReducedMotion() && typeof setTimeout === 'function') {
      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        if (cardCloseTimer) {
          clearTimeout(cardCloseTimer);
          cardCloseTimer = null;
        }
        finishCloseCardModal();
      };
      backdrop.classList.add('is-closing');
      if (cardEl) cardEl.addEventListener('animationend', done, { once: true });
      if (cardCloseTimer) clearTimeout(cardCloseTimer);
      cardCloseTimer = setTimeout(done, 300);
      return;
    }
    finishCloseCardModal();
  }

  function enqueueOrShow(payload) {
    if (activeCard) {
      cardQueue.push(payload);
      const actionsEl = rootEl && rootEl.querySelector('.mtv-actions');
      if (actionsEl && !actionsEl.querySelector('[data-mtv-action="skip-all"]')) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mtv-btn-ghost';
        btn.setAttribute('data-mtv-action', 'skip-all');
        btn.textContent = `Skip all (${cardQueue.length})`;
        actionsEl.appendChild(btn);
      } else if (actionsEl) {
        const skipBtn = actionsEl.querySelector('[data-mtv-action="skip-all"]');
        if (skipBtn) skipBtn.textContent = `Skip all (${cardQueue.length})`;
      }
      return;
    }
    renderCardModal(payload);
  }

  function handleLectureCompleted(detail) {
    if (!detail || !detail.lectureId || !root.MotivationBank || !root.MotivationAnim) return;
    const vid = String(detail.lectureId);

    if (pendingDebounceTimers.has(vid)) {
      clearTimeout(pendingDebounceTimers.get(vid));
      pendingDebounceTimers.delete(vid);
    }

    const timer = setTimeout(() => {
      pendingDebounceTimers.delete(vid);
      const st = getStore();
      if (st && typeof st.isDone === 'function' && !st.isDone(vid)) {
        return; // Unticked within debounce window
      }

      const mtvState = readState();
      const todayKey = (root.AppState && typeof root.AppState.getAppDayDateString === 'function')
        ? root.AppState.getAppDayDateString()
        : new Date().toISOString().slice(0, 10);
      mtvState.dailyCounts[todayKey] = (mtvState.dailyCounts[todayKey] || 0) + 1;

      const lecEntry = root.MotivationBank.getEntryForLecture(vid);
      if (!lecEntry) return;

      let lecRecord = mtvState.lectures[vid];
      let drawnCard = null;
      if (lecRecord && lecRecord.cardId && root.MotivationBank.getCardById) {
        const prev = root.MotivationBank.getCardById(lecRecord.cardId);
        const cIds = prev && Array.isArray(prev.courseIds) ? prev.courseIds : ['all'];
        if (prev && !prev.needsCheck && (cIds.includes('all') || cIds.includes(String(lecEntry.courseId)))) {
          drawnCard = prev;
        }
      }
      if (!drawnCard && root.MotivationBank.drawNextCardForLecture) {
        drawnCard = root.MotivationBank.drawNextCardForLecture(vid, lecEntry.courseId);
      }
      if (!lecRecord) {
        const animId = root.MotivationAnim.drawNextAnimationId();
        lecRecord = {
          entryIndex: lecEntry.index,
          cardId: drawnCard ? drawnCard.id : null,
          animId,
          seenAt: new Date().toISOString()
        };
        mtvState.lectures[vid] = lecRecord;
      } else if (!lecRecord.cardId && drawnCard) {
        lecRecord.cardId = drawnCard.id;
      }

      const bonusKey = detectBonusKey(detail, mtvState);
      let bonusPayload = null;
      if (bonusKey) {
        const bonusEntry = root.MotivationBank.getBonusEntry(bonusKey);
        if (bonusEntry) {
          let bRec = mtvState.bonus[bonusKey];
          if (!bRec) {
            bRec = {
              entryIndex: bonusEntry.index,
              animId: root.MotivationAnim.drawNextAnimationId(),
              seenAt: new Date().toISOString()
            };
            mtvState.bonus[bonusKey] = bRec;
          }
          bonusPayload = { entry: bonusEntry, animId: bRec.animId, lectureId: vid };
        }
      }

      writeState(mtvState);
      if (drawerState.open) renderDrawer();
      if (bonusPayload) {
        enqueueOrShow(bonusPayload);
      }
      enqueueOrShow({ entry: lecEntry, card: drawnCard || lecEntry.card, animId: lecRecord.animId, lectureId: vid });
    }, 260);

    pendingDebounceTimers.set(vid, timer);
  }

  function handleLectureUncompleted(detail) {
    if (!detail || !detail.lectureId) return;
    const vid = String(detail.lectureId);
    if (pendingDebounceTimers.has(vid)) {
      clearTimeout(pendingDebounceTimers.get(vid));
      pendingDebounceTimers.delete(vid);
    }
  }

  function renderDrawer() {
    ensureRoots();
    if (!drawerEl) return;
    if (!drawerState.open) {
      drawerEl.innerHTML = '';
      return;
    }

    const bank = root.MotivationBank ? root.MotivationBank.getBank() : { n: 0, entries: [], bonus: [] };
    const mtvState = readState();
    const st = getStore();
    const courses = (st && Array.isArray(st.courses)) ? st.courses : [];
    const unlockedCount = Object.keys(mtvState.lectures).length;

    const q = drawerState.query.trim().toLowerCase();
    const filtered = bank.entries.filter(e => {
      const isUnl = Boolean(mtvState.lectures[e.lectureId]);
      if (drawerState.filter === 'unlocked' && !isUnl) return false;
      if (drawerState.filter !== 'all' && drawerState.filter !== 'unlocked' && e.courseId !== drawerState.filter) {
        return false;
      }
      if (q) {
        const hay = `${e.title} ${e.concept} ${e.subjectName} ${e.collection}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const visibleEntries = filtered.slice(0, drawerState.limit);
    const hasMore = filtered.length > visibleEntries.length;

    const courseChips = courses.map(c => {
      const label = (c.cleanName || c.displayName || c.name || '').split('(')[0].trim();
      return `<button type="button" class="mtv-filter-chip${drawerState.filter === String(c.id) ? ' is-active' : ''}" data-mtv-filter="${esc(c.id)}">${esc(label)}</button>`;
    }).join('');

    const tilesHtml = visibleEntries.map(e => {
      const rec = mtvState.lectures[e.lectureId];
      const unlocked = Boolean(rec);
      const previewAnimId = unlocked ? rec.animId : (e.index % 50);
      const anim = root.MotivationAnim ? root.MotivationAnim.getAnimationById(previewAnimId) : null;
      return `
        <button
          type="button"
          class="mtv-tile ${unlocked ? 'is-unlocked' : 'is-locked'}"
          ${unlocked ? `data-mtv-open-lec="${esc(e.lectureId)}"` : 'disabled aria-disabled="true"'}
          title="${esc(`${e.title} · ${e.concept}${unlocked ? '' : ' (Locked)'}`)}"
        >
          <span class="mtv-tile-thumb">${anim ? anim.svg() : ''}</span>
          <span class="mtv-tile-num">#${e.index + 1}</span>
          <span class="mtv-tile-tag">${unlocked ? esc(e.concept) : esc(e.title)}</span>
        </button>
      `;
    }).join('');

    const bonusHtml = bank.bonus.map((b, bIdx) => {
      const rec = mtvState.bonus[b.bonusKey];
      const unlocked = Boolean(rec);
      const previewAnimId = unlocked ? rec.animId : (bIdx % 50);
      const anim = root.MotivationAnim ? root.MotivationAnim.getAnimationById(previewAnimId) : null;
      return `
        <button
          type="button"
          class="mtv-tile ${unlocked ? 'is-unlocked' : 'is-locked'}"
          ${unlocked ? `data-mtv-open-bonus="${esc(b.bonusKey)}"` : 'disabled aria-disabled="true"'}
          title="${esc(`${b.title}${unlocked ? '' : ' (Locked)'}`)}"
        >
          <span class="mtv-tile-thumb">${anim ? anim.svg() : ''}</span>
          <span class="mtv-tile-num">${esc(b.title)}</span>
          <span class="mtv-tile-tag">${esc(b.concept)}</span>
        </button>
      `;
    }).join('');

    drawerEl.innerHTML = `
      <div class="mtv-drawer-backdrop" data-mtv-action="close-drawer">
        <aside class="mtv-drawer mtv-dotted-bg" role="dialog" aria-modal="true" aria-label="Motivations gallery">
          <div class="mtv-drawer-head">
            <div class="mtv-drawer-top">
              <div>
                <h2 class="mtv-drawer-title">Motivations</h2>
                <div class="mtv-drawer-counter tabular">${unlockedCount} / ${bank.n} unlocked</div>
              </div>
              <button type="button" class="mtv-close-btn" data-mtv-action="close-drawer-btn" aria-label="Close motivations gallery">×</button>
            </div>
            <div class="mtv-drawer-controls">
              <input type="search" class="mtv-search-input" id="mtv-search-input" placeholder="Search concept or lecture..." value="${esc(drawerState.query)}" aria-label="Search unlocked motivations">
              <button type="button" class="mtv-surprise-btn" data-mtv-action="surprise">Surprise me</button>
            </div>
            <div class="mtv-filter-row" role="tablist" aria-label="Filter motivations">
              <button type="button" class="mtv-filter-chip${drawerState.filter === 'all' ? ' is-active' : ''}" data-mtv-filter="all">All</button>
              <button type="button" class="mtv-filter-chip${drawerState.filter === 'unlocked' ? ' is-active' : ''}" data-mtv-filter="unlocked">Unlocked</button>
              ${courseChips}
            </div>
          </div>

          <div class="mtv-drawer-scroll">
            <section>
              <h3 class="mtv-sec-title">Lectures (${filtered.length})</h3>
              <div class="mtv-grid" role="grid" aria-label="Lecture motivations grid">
                ${tilesHtml || '<p style="grid-column:1/-1;color:var(--text-muted);font-size:13px;">No matching motivations yet.</p>'}
              </div>
              ${hasMore ? `<button type="button" class="mtv-load-more" data-mtv-action="load-more">Load more (${filtered.length - visibleEntries.length} remaining)</button>` : ''}
            </section>

            <section>
              <h3 class="mtv-sec-title">Milestones (${bank.bonus.length})</h3>
              <div class="mtv-grid" role="grid" aria-label="Milestone motivations grid">
                ${bonusHtml}
              </div>
            </section>
          </div>
        </aside>
      </div>
    `;
  }

  function openSidebarDrawer() {
    drawerState.open = true;
    drawerState.limit = PAGE_SIZE;
    renderDrawer();
    const srch = document.getElementById('mtv-search-input');
    if (srch && typeof srch.focus === 'function') {
      requestAnimationFrame(() => srch.focus({ preventScroll: true }));
    }
  }

  function closeSidebarDrawer() {
    drawerState.open = false;
    renderDrawer();
  }

  function bindGlobalEvents() {
    if (typeof document === 'undefined' || root.__mtvBound) return;
    root.__mtvBound = true;

    document.addEventListener('lecture:completed', (ev) => {
      const detail = ev && ev.detail ? ev.detail : {};
      const activeEl = document.activeElement;
      if (activeEl && activeEl.getAttribute && activeEl.getAttribute('data-video-id') === String(detail.lectureId)) {
        lastTriggerEl = activeEl;
        activeEl.classList.remove('mtv-tick-pop');
        void activeEl.offsetWidth;
        activeEl.classList.add('mtv-tick-pop');
      }
      handleLectureCompleted(detail);
    });

    document.addEventListener('lecture:uncompleted', (ev) => {
      handleLectureUncompleted(ev && ev.detail ? ev.detail : {});
    });

    document.addEventListener('click', (ev) => {
      const target = ev.target;
      if (!target || !target.closest) return;

      const filterEl = target.closest('[data-mtv-filter]');
      if (filterEl) {
        drawerState.filter = filterEl.getAttribute('data-mtv-filter') || 'all';
        drawerState.limit = PAGE_SIZE;
        renderDrawer();
        return;
      }

      const lecBtn = target.closest('[data-mtv-open-lec]');
      if (lecBtn) {
        const lid = lecBtn.getAttribute('data-mtv-open-lec');
        const mtvState = readState();
        const rec = mtvState.lectures[lid];
        const entry = root.MotivationBank && root.MotivationBank.getEntryForLecture(lid);
        const card = (rec && rec.cardId && root.MotivationBank.getCardById) ? root.MotivationBank.getCardById(rec.cardId) : (entry && entry.card);
        if (entry && rec) renderCardModal({ entry, card, animId: rec.animId, lectureId: lid });
        return;
      }

      const bonusBtn = target.closest('[data-mtv-open-bonus]');
      if (bonusBtn) {
        const bk = bonusBtn.getAttribute('data-mtv-open-bonus');
        const mtvState = readState();
        const rec = mtvState.bonus[bk];
        const entry = root.MotivationBank && root.MotivationBank.getBonusEntry(bk);
        if (entry && rec) renderCardModal({ entry, animId: rec.animId });
        return;
      }

      const mtvActionEl = target.closest('[data-mtv-action]');
      if (mtvActionEl) {
        const act = mtvActionEl.getAttribute('data-mtv-action');
        if (act === 'backdrop' && target !== mtvActionEl) return;
        if (act === 'close-drawer' && target !== mtvActionEl) return;
        if (act === 'close' || act === 'backdrop') closeCardModal(false);
        else if (act === 'toggle-more') {
          const panel = document.getElementById('mtv-more-panel');
          if (panel) {
            const isOpen = panel.classList.toggle('is-open');
            mtvActionEl.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            panel.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
            const lbl = mtvActionEl.querySelector('.mtv-more-label');
            if (lbl) lbl.textContent = isOpen ? 'Show less' : 'Read the full insight';
          }
        } else if (act === 'skip-all') closeCardModal(true);
        else if (act === 'open-all') {
          closeCardModal(true);
          openSidebarDrawer();
        } else if (act === 'close-drawer' || act === 'close-drawer-btn') {
          closeSidebarDrawer();
        } else if (act === 'load-more') {
          drawerState.limit += PAGE_SIZE;
          renderDrawer();
        } else if (act === 'surprise') {
          const mtvState = readState();
          const ids = Object.keys(mtvState.lectures);
          if (ids.length === 0) return;
          const pickId = ids[Math.floor(Math.random() * ids.length)];
          const rec = mtvState.lectures[pickId];
          const entry = root.MotivationBank && root.MotivationBank.getEntryForLecture(pickId);
          const card = (rec && rec.cardId && root.MotivationBank.getCardById) ? root.MotivationBank.getCardById(rec.cardId) : (entry && entry.card);
          if (entry && rec) renderCardModal({ entry, card, animId: rec.animId, lectureId: pickId });
        }
      }
    });

    document.addEventListener('input', (ev) => {
      if (ev.target && ev.target.id === 'mtv-search-input') {
        drawerState.query = ev.target.value || '';
        drawerState.limit = PAGE_SIZE;
        renderDrawer();
        const inp = document.getElementById('mtv-search-input');
        if (inp) {
          inp.focus();
          inp.setSelectionRange(inp.value.length, inp.value.length);
        }
      }
    });

    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        if (activeCard) {
          closeCardModal(false);
          return;
        }
        if (drawerState.open) {
          closeSidebarDrawer();
          return;
        }
      }

      // Focus trap inside active modal card
      if (ev.key === 'Tab' && activeCard && rootEl) {
        const focusables = Array.from(rootEl.querySelectorAll('button:not([disabled])'));
        if (focusables.length > 0) {
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (ev.shiftKey && document.activeElement === first) {
            ev.preventDefault();
            last.focus();
          } else if (!ev.shiftKey && document.activeElement === last) {
            ev.preventDefault();
            first.focus();
          }
        }
      }

      // Arrow-key navigation inside Motivation Grid
      if (drawerState.open && ev.target && ev.target.classList && ev.target.classList.contains('mtv-tile')) {
        const grid = ev.target.closest('.mtv-grid');
        if (!grid) return;
        const tiles = Array.from(grid.querySelectorAll('.mtv-tile:not([disabled])'));
        const idx = tiles.indexOf(ev.target);
        if (idx === -1) return;
        const cols = Math.max(1, Math.floor(grid.clientWidth / 96));
        let nextIdx = -1;
        if (ev.key === 'ArrowRight') nextIdx = Math.min(tiles.length - 1, idx + 1);
        else if (ev.key === 'ArrowLeft') nextIdx = Math.max(0, idx - 1);
        else if (ev.key === 'ArrowDown') nextIdx = Math.min(tiles.length - 1, idx + cols);
        else if (ev.key === 'ArrowUp') nextIdx = Math.max(0, idx - cols);
        if (nextIdx !== -1 && tiles[nextIdx]) {
          ev.preventDefault();
          tiles[nextIdx].focus();
        }
      }
    });
  }

  function init(store) {
    storeRef = store || storeRef;
    bindGlobalEvents();
    if (root.MotivationBank) root.MotivationBank.getBank();
  }

  bindGlobalEvents();

  return {
    init,
    openDrawer: openSidebarDrawer,
    closeDrawer: closeSidebarDrawer,
    closeCard: closeCardModal,
    showForLecture: handleLectureCompleted,
    readState,
    exportSyncState,
    importSyncState
  };
}));
