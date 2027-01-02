/**
 * daily_store.js - LocalStorage persistence & state mutations for Daily Goals
 * Exposes store API on window.DailyGoals under localStorage key "gt_daily_v1".
 */
(function (root) {
  'use strict';

  const STORAGE_KEY = 'gt_daily_v1';
  const SCHEMA_VERSION = 1;
  const VALID_REPEATS = ['once', 'daily', 'weekdays'];

  const DailyGoals = root.DailyGoals = root.DailyGoals || {};

  function formatLocalDate(dateInput) {
    const dt = dateInput instanceof Date ? dateInput : new Date();
    if (isNaN(dt.getTime())) return '';
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatLocalDateTime(dateInput) {
    const dt = dateInput instanceof Date ? dateInput : new Date();
    if (isNaN(dt.getTime())) return '';
    const datePart = formatLocalDate(dt);
    const hh = String(dt.getHours()).padStart(2, '0');
    const mm = String(dt.getMinutes()).padStart(2, '0');
    const ss = String(dt.getSeconds()).padStart(2, '0');
    const offsetMins = -dt.getTimezoneOffset();
    const sign = offsetMins >= 0 ? '+' : '-';
    const absMins = Math.abs(offsetMins);
    const oh = String(Math.floor(absMins / 60)).padStart(2, '0');
    const om = String(absMins % 60).padStart(2, '0');
    return `${datePart}T${hh}:${mm}:${ss}${sign}${oh}:${om}`;
  }

  function getTodayISO() {
    try {
      if (root.AppState && typeof root.AppState.getAppDayDateString === 'function') {
        const s = root.AppState.getAppDayDateString();
        if (s) return s;
      }
      if (root.AppState && typeof root.AppState.getLocalDateString === 'function') {
        const s = root.AppState.getLocalDateString();
        if (s) return s;
      }
    } catch (_) {
      // Fallback to local clock
    }
    const d = new Date();
    if (d.getHours() < 6) d.setDate(d.getDate() - 1);
    return formatLocalDate(d);
  }

  function genId(prefix) {
    const rand = Math.random().toString(36).slice(2, 8);
    return `${prefix}_${Date.now().toString(36)}_${rand}`;
  }

  function createEmptyState() {
    return {
      version: SCHEMA_VERSION,
      updatedAt: '',
      plans: [],
      items: [],
      tasks: []
    };
  }

  function normalizeSkipWeekdays(skipWeekdays) {
    if (!Array.isArray(skipWeekdays)) return [0];
    const seen = new Set();
    const out = [];
    for (let i = 0; i < skipWeekdays.length; i++) {
      const n = Number(skipWeekdays[i]);
      if (Number.isInteger(n) && n >= 0 && n <= 6 && !seen.has(n)) {
        seen.add(n);
        out.push(n);
      }
    }
    return out;
  }

  function normalizePlan(raw) {
    const p = raw && typeof raw === 'object' ? raw : {};
    const out = {
      id: String(p.id || genId('plan')),
      subjectId: p.subjectId != null ? String(p.subjectId) : '',
      subjectName: typeof p.subjectName === 'string' ? p.subjectName : '',
      startDate: typeof p.startDate === 'string' ? p.startDate : '',
      endDate: typeof p.endDate === 'string' ? p.endDate : '',
      skipWeekdays: normalizeSkipWeekdays(p.skipWeekdays),
      createdAt: typeof p.createdAt === 'string' && p.createdAt ? p.createdAt : formatLocalDateTime(new Date())
    };
    if (Array.isArray(p.skipDates)) {
      const seen = new Set();
      const cleaned = [];
      p.skipDates.forEach(d => {
        if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !seen.has(d)) {
          seen.add(d);
          cleaned.push(d);
        }
      });
      if (cleaned.length > 0) out.skipDates = cleaned.sort();
    }
    if (p.mode === 'pace' || p.mode === 'dates') {
      out.mode = p.mode;
    }
    if (p.distBy === 'hours' || p.distBy === 'lectures') {
      out.distBy = p.distBy;
    }
    if (p.perDay !== undefined && p.perDay !== null) {
      const n = Number(p.perDay);
      if (Number.isFinite(n) && n >= 1) out.perDay = Math.round(n);
    }
    if (p.hoursPerDay !== undefined && p.hoursPerDay !== null) {
      const h = Number(p.hoursPerDay);
      if (Number.isFinite(h) && h > 0) out.hoursPerDay = Math.round(h * 10) / 10;
    }
    if (p.lighterWeekends) {
      out.lighterWeekends = true;
    }
    return out;
  }

  function normalizeItem(raw) {
    const it = raw && typeof raw === 'object' ? raw : {};
    const done = Boolean(it.done);
    const num = Number(it.lectureNumber);
    const durSecs = Number(it.durationSecs);
    const validDurSecs = Number.isFinite(durSecs) && durSecs > 0 ? Math.round(durSecs) : 0;
    const rawMin = it.minutes !== null && it.minutes !== undefined && it.minutes !== '' ? Number(it.minutes) : NaN;
    const validMin = Number.isFinite(rawMin) && rawMin > 0
      ? Math.round(rawMin)
      : (validDurSecs > 0 ? Math.max(1, Math.round(validDurSecs / 60)) : null);
    const normalized = {
      id: String(it.id || genId('item')),
      planId: String(it.planId || ''),
      subjectId: it.subjectId != null ? String(it.subjectId) : '',
      lectureId: it.lectureId != null ? String(it.lectureId) : '',
      lectureNumber: Number.isFinite(num) && num > 0 ? num : null,
      title: typeof it.title === 'string' ? it.title : '',
      moduleName: typeof it.moduleName === 'string' ? it.moduleName : '',
      durationSecs: validDurSecs,
      minutes: validMin,
      date: typeof it.date === 'string' ? it.date : '',
      done: done,
      doneAt: done ? (typeof it.doneAt === 'string' && it.doneAt ? it.doneAt : formatLocalDateTime(new Date())) : null
    };
    if (Number.isFinite(Number(it.splitPart)) && Number(it.splitPart) > 0) {
      normalized.splitPart = Math.round(Number(it.splitPart));
      normalized.sliceStartSecs = Math.max(0, Math.round(Number(it.sliceStartSecs) || 0));
      normalized.sliceEndSecs = Math.max(0, Math.round(Number(it.sliceEndSecs) || validDurSecs));
      normalized.fullDurationSecs = Math.max(0, Math.round(Number(it.fullDurationSecs) || validDurSecs));
    }
    if (it.isShiftCopy) normalized.isShiftCopy = true;
    return normalized;
  }

  function normalizeProgressMap(rawMap) {
    if (!rawMap || typeof rawMap !== 'object' || Array.isArray(rawMap)) return {};
    const clean = {};
    const keys = Object.keys(rawMap);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) continue;
      const val = rawMap[k];
      if (typeof val === 'boolean') {
        clean[k] = val;
      } else if (typeof val === 'number' && Number.isFinite(val)) {
        clean[k] = Math.max(0, val);
      } else if (val !== null && val !== undefined && Number.isFinite(Number(val))) {
        clean[k] = Math.max(0, Number(val));
      }
    }
    return clean;
  }

  function normalizeTask(raw) {
    const t = raw && typeof raw === 'object' ? raw : {};
    const repeat = VALID_REPEATS.indexOf(t.repeat) !== -1 ? t.repeat : 'once';
    const rawTarget = t.target;
    const targetNum = (rawTarget !== null && rawTarget !== undefined && rawTarget !== '')
      ? Number(rawTarget)
      : NaN;
    const target = Number.isFinite(targetNum) && targetNum > 0 ? targetNum : null;
    const startDate = typeof t.startDate === 'string' ? t.startDate : '';
    const endDate = typeof t.endDate === 'string'
      ? t.endDate
      : (repeat === 'once' ? startDate : '');
    const rawMin = t.minutes !== null && t.minutes !== undefined && t.minutes !== '' ? Number(t.minutes) : NaN;
    const minutes = Number.isFinite(rawMin) && rawMin > 0 ? Math.round(rawMin) : null;
    const skippedDates = Array.isArray(t.skippedDates)
      ? Array.from(new Set(t.skippedDates.filter(d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d))))
      : [];
    const out = {
      id: String(t.id || genId('task')),
      title: typeof t.title === 'string' ? t.title : '',
      emoji: typeof t.emoji === 'string' ? t.emoji : '',
      icon: typeof t.icon === 'string' ? t.icon.trim() : '',
      subjectId: (t.subjectId !== null && t.subjectId !== undefined && String(t.subjectId).trim() !== '')
        ? String(t.subjectId)
        : null,
      minutes: minutes,
      skipSundays: Boolean(t.skipSundays),
      startDate: startDate,
      endDate: endDate,
      repeat: repeat,
      target: target,
      progressByDate: normalizeProgressMap(t.progressByDate),
      createdAt: typeof t.createdAt === 'string' && t.createdAt ? t.createdAt : formatLocalDateTime(new Date())
    };
    if (skippedDates.length > 0) out.skippedDates = skippedDates;
    if (t.revGroup && typeof t.revGroup === 'object' && t.revGroup.id) {
      out.revGroup = {
        id: String(t.revGroup.id),
        label: String(t.revGroup.label || 'Revision'),
        subjectId: t.revGroup.subjectId ? String(t.revGroup.subjectId) : '',
        chapter: String(t.revGroup.chapter || ''),
        unit: t.revGroup.unit === 'pages' ? 'pages' : 'questions',
        total: Math.max(1, Number(t.revGroup.total) || 1),
        startDate: String(t.revGroup.startDate || startDate),
        endDate: String(t.revGroup.endDate || endDate),
        skipSundays: Boolean(t.revGroup.skipSundays),
        skipMarkedDays: t.revGroup.skipMarkedDays !== false
      };
    }
    if (t.overrides && typeof t.overrides === 'object' && !Array.isArray(t.overrides)) {
      const ov = {};
      Object.keys(t.overrides).forEach(k => {
        if (/^\d{4}-\d{2}-\d{2}$/.test(k) && t.overrides[k] && typeof t.overrides[k] === 'object') {
          const mt = t.overrides[k].movedTo;
          if (typeof mt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(mt)) {
            ov[k] = { movedTo: mt };
          }
        }
      });
      if (Object.keys(ov).length > 0) out.overrides = ov;
    }
    return out;
  }

  // Safe versioned migration stub
  function migrateState(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return createEmptyState();
    }
    const version = Number(raw.version || 0);
    // v0/v1 normalization; future schema upgrades can branch on version < SCHEMA_VERSION
    if (version > SCHEMA_VERSION) {
      // Preserve compatible fields safely rather than discarding user data
    }
    return {
      version: SCHEMA_VERSION,
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : '',
      plans: Array.isArray(raw.plans) ? raw.plans.filter(Boolean).map(normalizePlan) : [],
      items: Array.isArray(raw.items) ? raw.items.filter(Boolean).map(normalizeItem) : [],
      tasks: Array.isArray(raw.tasks) ? raw.tasks.filter(Boolean).map(normalizeTask) : []
    };
  }

  function getStorage() {
    try {
      if (root && root.localStorage) return root.localStorage;
    } catch (_) {
      return null;
    }
    return null;
  }

  function readState() {
    try {
      const ls = getStorage();
      if (!ls) return createEmptyState();
      const rawText = ls.getItem(STORAGE_KEY);
      if (!rawText) return createEmptyState();
      const parsed = JSON.parse(rawText);
      return migrateState(parsed);
    } catch (_) {
      return createEmptyState();
    }
  }

  function dispatchChanged(detail) {
    try {
      if (typeof CustomEvent !== 'function') return;
      const evt = new CustomEvent('dailygoals:changed', {
        bubbles: true,
        detail: detail || {}
      });
      if (typeof document !== 'undefined' && typeof document.dispatchEvent === 'function') {
        document.dispatchEvent(evt);
      } else if (root && typeof root.dispatchEvent === 'function') {
        root.dispatchEvent(evt);
      }
    } catch (_) {
      // Ignore dispatch failures in non-DOM test contexts
    }
  }

  function notifyCloudSync() {
    try {
      if (root.AppCloudSync && typeof root.AppCloudSync.scheduleSave === 'function') {
        root.AppCloudSync.scheduleSave('dailyGoals');
      }
    } catch (_) {}
  }

  function writeState(nextState, detail) {
    const clean = migrateState(nextState);
    clean.updatedAt = formatLocalDateTime(new Date());
    try {
      const ls = getStorage();
      if (ls) {
        ls.setItem(STORAGE_KEY, JSON.stringify(clean));
      }
    } catch (err) {
      if (typeof console !== 'undefined' && console.error) {
        console.error('DailyGoals: failed to persist state', err);
      }
    }
    notifyCloudSync();
    dispatchChanged(detail);
    return clean;
  }

  function resolveCourse(subjectOrId) {
    if (subjectOrId && typeof subjectOrId === 'object') return subjectOrId;
    const targetId = String(subjectOrId != null ? subjectOrId : '');
    if (!targetId) return null;
    try {
      const courses = root.COURSE_DATA && Array.isArray(root.COURSE_DATA.courses)
        ? root.COURSE_DATA.courses
        : [];
      for (let i = 0; i < courses.length; i++) {
        if (String(courses[i].id) === targetId) return courses[i];
      }
    } catch (_) {
      // Ignore lookup errors
    }
    return null;
  }

  function resolveSubjectName(course, explicitName) {
    if (typeof explicitName === 'string' && explicitName.trim()) return explicitName.trim();
    if (!course) return '';
    if (typeof course.cleanName === 'string' && course.cleanName.trim()) return course.cleanName.trim();
    if (root.AppState && typeof root.AppState.getCleanSubjectName === 'function' && course.name) {
      return root.AppState.getCleanSubjectName(course.name);
    }
    return String(course.displayName || course.name || '');
  }

  function getAll() {
    return readState();
  }

  function addPlan(planInput) {
    const input = planInput && typeof planInput === 'object' ? planInput : {};
    const course = resolveCourse(input.subject || input.subjectId);
    const subjectId = String(
      input.subjectId != null ? input.subjectId : (course && course.id != null ? course.id : '')
    );
    const subjectName = resolveSubjectName(course, input.subjectName);
    const startDate = String(input.startDate || getTodayISO());
    const endDate = String(input.endDate || startDate);
    const skipWeekdays = normalizeSkipWeekdays(input.skipWeekdays);
    const planId = String(input.id || genId('plan'));

    const plan = normalizePlan({
      id: planId,
      subjectId: subjectId,
      subjectName: subjectName,
      startDate: startDate,
      endDate: endDate,
      skipWeekdays: skipWeekdays,
      skipDates: input.skipDates,
      mode: input.mode,
      distBy: input.distBy,
      perDay: input.perDay,
      hoursPerDay: input.hoursPerDay,
      lighterWeekends: input.lighterWeekends,
      createdAt: formatLocalDateTime(new Date())
    });

    let builtItems = [];
    if (Array.isArray(input.items)) {
      builtItems = input.items.map(it => normalizeItem(Object.assign({}, it, {
        planId: plan.id,
        subjectId: it.subjectId != null ? it.subjectId : plan.subjectId
      })));
    } else if (typeof DailyGoals.buildPlanItems === 'function') {
      const subjectArg = course || { id: subjectId, name: subjectName };
      const studyDays = typeof DailyGoals.listStudyDays === 'function'
        ? DailyGoals.listStudyDays(plan.startDate, plan.endDate, plan.skipWeekdays, plan.skipDates)
        : [];
      const weights = typeof DailyGoals.buildDayWeights === 'function'
        ? DailyGoals.buildDayWeights(studyDays, Boolean(plan.lighterWeekends))
        : null;
      builtItems = DailyGoals.buildPlanItems(subjectArg, plan.startDate, plan.endDate, plan.skipWeekdays, plan.skipDates, weights)
        .map(it => normalizeItem(Object.assign({}, it, {
          planId: plan.id,
          subjectId: it.subjectId || plan.subjectId
        })));
    }

    const state = readState();
    state.plans.push(plan);
    for (let i = 0; i < builtItems.length; i++) {
      state.items.push(builtItems[i]);
    }
    writeShiftLocks({});
    writeState(state, { action: 'addPlan', planId: plan.id, itemCount: builtItems.length });
    return Object.assign({}, plan, { itemsCount: builtItems.length });
  }

  function removePlan(planId) {
    const idStr = String(planId || '');
    if (!idStr) return false;
    const state = readState();
    const prevPlans = state.plans.length;
    const prevItems = state.items.length;
    state.plans = state.plans.filter(p => p.id !== idStr);
    state.items = state.items.filter(it => it.planId !== idStr);
    if (state.plans.length === prevPlans && state.items.length === prevItems) {
      return false;
    }
    writeState(state, { action: 'removePlan', planId: idStr });
    return true;
  }

  function rebalancePlan(planId, fromDate, opts) {
    const idStr = String(planId || '');
    if (!idStr) return [];
    const state = readState();
    const plan = state.plans.find(p => p.id === idStr);
    if (!plan) return [];

    if (typeof DailyGoals.rebalance !== 'function') {
      return state.items.filter(it => it.planId === idStr);
    }

    const effectiveFrom = fromDate || getTodayISO();
    const options = opts && typeof opts === 'object' ? opts : null;
    const rebalanced = DailyGoals.rebalance(idStr, effectiveFrom, state, options);
    if (!Array.isArray(rebalanced)) return [];

    if (options) {
      if (options.endDate && /^\d{4}-\d{2}-\d{2}$/.test(String(options.endDate))) {
        plan.endDate = String(options.endDate);
      }
      if (typeof options.includeSundays === 'boolean') {
        const skips = Array.isArray(plan.skipWeekdays) ? plan.skipWeekdays.slice() : [];
        plan.skipWeekdays = options.includeSundays
          ? skips.filter(d => Number(d) !== 0)
          : (skips.indexOf(0) === -1 ? skips.concat([0]) : skips);
      }
      if (options.paceMode === 'lighter-weekends') {
        plan.lighterWeekends = true;
      } else if (options.paceMode === 'even' || options.paceMode === 'frontload') {
        plan.lighterWeekends = false;
      }
    }

    const normalizedRebalanced = rebalanced.map(it => normalizeItem(Object.assign({}, it, { planId: idStr })));
    const otherItems = state.items.filter(it => it.planId !== idStr);
    state.items = otherItems.concat(normalizedRebalanced);
    writeShiftLocks({});
    writeState(state, { action: 'rebalancePlan', planId: idStr, fromDate: effectiveFrom, opts: options });
    return normalizedRebalanced;
  }

  function toggleItem(id) {
    const idStr = String(id || '');
    if (!idStr) return null;
    const state = readState();
    const idx = state.items.findIndex(it => it.id === idStr);
    if (idx === -1) return null;

    const current = state.items[idx];
    const nextDone = !current.done;
    const updated = normalizeItem(Object.assign({}, current, {
      done: nextDone,
      doneAt: nextDone ? formatLocalDateTime(new Date()) : null
    }));
    state.items[idx] = updated;
    writeState(state, { action: 'toggleItem', id: idStr, done: nextDone });
    return updated;
  }

  function removeItem(id) {
    const idStr = String(id || '');
    if (!idStr) return false;
    const state = readState();
    const prevLen = state.items.length;
    state.items = state.items.filter(it => it.id !== idStr);
    if (state.items.length === prevLen) return false;
    writeState(state, { action: 'removeItem', id: idStr });
    return true;
  }

  function addTask(taskInput) {
    const input = taskInput && typeof taskInput === 'object' ? taskInput : {};
    const repeat = VALID_REPEATS.indexOf(input.repeat) !== -1 ? input.repeat : 'once';
    const startDate = String(input.startDate || getTodayISO());
    const endDate = input.endDate != null
      ? String(input.endDate)
      : (repeat === 'once' ? startDate : '');
    const task = normalizeTask({
      id: input.id || genId('task'),
      title: String(input.title || '').trim(),
      emoji: String(input.emoji || '').trim(),
      icon: typeof input.icon === 'string' ? input.icon.trim() : '',
      subjectId: input.subjectId !== undefined ? input.subjectId : null,
      minutes: input.minutes !== undefined ? input.minutes : null,
      startDate: startDate,
      endDate: endDate,
      repeat: repeat,
      skipSundays: Boolean(input.skipSundays),
      target: input.target !== undefined ? input.target : null,
      progressByDate: input.progressByDate || {},
      skippedDates: input.skippedDates,
      revGroup: input.revGroup,
      createdAt: formatLocalDateTime(new Date())
    });

    const state = readState();
    state.tasks.push(task);
    writeState(state, { action: 'addTask', taskId: task.id });
    return task;
  }

  function updateTask(taskId, patch) {
    const idStr = String(taskId || '');
    if (!idStr || !patch || typeof patch !== 'object') return null;
    const state = readState();
    const idx = state.tasks.findIndex(t => t.id === idStr);
    if (idx === -1) return null;

    const prev = state.tasks[idx];
    const merged = Object.assign({}, prev, patch, {
      id: prev.id,
      createdAt: prev.createdAt
    });
    if (patch.progressByDate && typeof patch.progressByDate === 'object') {
      merged.progressByDate = Object.assign({}, prev.progressByDate, patch.progressByDate);
    }
    const updated = normalizeTask(merged);
    state.tasks[idx] = updated;
    writeState(state, { action: 'updateTask', taskId: idStr });
    return updated;
  }

  function removeTask(taskId) {
    const idStr = String(taskId || '');
    if (!idStr) return false;
    const state = readState();
    const prevLen = state.tasks.length;
    state.tasks = state.tasks.filter(t => t.id !== idStr);
    if (state.tasks.length === prevLen) return false;
    writeState(state, { action: 'removeTask', taskId: idStr });
    return true;
  }

  function removeTaskForDateRange(taskId, fromDate, toDate) {
    const idStr = String(taskId || '');
    if (!idStr) return false;
    let fromStr = String(fromDate || '');
    let toStr = String(toDate || fromStr);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fromStr) || !/^\d{4}-\d{2}-\d{2}$/.test(toStr)) return false;
    if (fromStr > toStr) {
      const tmp = fromStr;
      fromStr = toStr;
      toStr = tmp;
    }

    const state = readState();
    const idx = state.tasks.findIndex(t => t && t.id === idStr);
    if (idx === -1) return false;

    const task = state.tasks[idx];
    if ((task.repeat || 'once') === 'once') {
      const targetDate = task.startDate || task.endDate || '';
      if (targetDate && targetDate >= fromStr && targetDate <= toStr) {
        state.tasks.splice(idx, 1);
        writeState(state, { action: 'removeTask', taskId: idStr });
        return true;
      }
      return false;
    }

    // Clamp to task's active endDate if present so we don't enumerate unnecessarily
    const effectiveFrom = (task.startDate && task.startDate > fromStr) ? task.startDate : fromStr;
    const effectiveTo = (task.endDate && task.endDate < toStr) ? task.endDate : toStr;
    if (effectiveFrom > effectiveTo) return false;

    const skippedSet = new Set(Array.isArray(task.skippedDates) ? task.skippedDates : []);
    const parts = effectiveFrom.split('-').map(Number);
    const cur = new Date(parts[0], parts[1] - 1, parts[2]);
    const endParts = effectiveTo.split('-').map(Number);
    const endDt = new Date(endParts[0], endParts[1] - 1, endParts[2]);
    let guard = 0;
    while (cur <= endDt && guard < 731) {
      const iso = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}-${String(cur.getDate()).padStart(2, '0')}`;
      skippedSet.add(iso);
      cur.setDate(cur.getDate() + 1);
      guard++;
    }

    const updated = normalizeTask(Object.assign({}, task, {
      skippedDates: Array.from(skippedSet)
    }));
    state.tasks[idx] = updated;
    writeState(state, { action: 'removeTaskForDateRange', taskId: idStr, fromDate: fromStr, toDate: toStr });
    return true;
  }

  function setTaskProgress(taskId, date, value) {
    const idStr = String(taskId || '');
    if (!idStr) return null;
    const dateStr = String(date || getTodayISO());
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;

    const state = readState();
    const idx = state.tasks.findIndex(t => t.id === idStr);
    if (idx === -1) return null;

    const task = state.tasks[idx];
    const nextProgress = Object.assign({}, task.progressByDate);
    if (task.target !== null && task.target !== undefined) {
      if (typeof value === 'boolean') {
        nextProgress[dateStr] = value ? task.target : 0;
      } else if (value === null || value === undefined || value === '') {
        nextProgress[dateStr] = 0;
      } else {
        const num = Number(value);
        nextProgress[dateStr] = Number.isFinite(num) ? Math.max(0, num) : 0;
      }
    } else {
      nextProgress[dateStr] = Boolean(value);
    }

    const updated = normalizeTask(Object.assign({}, task, { progressByDate: nextProgress }));
    state.tasks[idx] = updated;
    writeState(state, { action: 'setTaskProgress', taskId: idStr, date: dateStr, value: updated.progressByDate[dateStr] });
    return updated;
  }

  function moveItem(itemId, nextDate) {
    const idStr = String(itemId || '');
    const dateStr = String(nextDate || '');
    if (!idStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
    const state = readState();
    const idx = state.items.findIndex(it => it.id === idStr);
    if (idx === -1) return null;

    const current = state.items[idx];
    const prevDate = current.date;
    const updated = normalizeItem(Object.assign({}, current, { date: dateStr }));
    state.items[idx] = updated;
    writeState(state, { action: 'moveItem', id: idStr, date: dateStr, prevDate: prevDate });
    return { item: updated, prevDate: prevDate };
  }

  function rescheduleTaskOccurrence(taskId, fromDate, toDate) {
    const idStr = String(taskId || '');
    const fromStr = String(fromDate || '');
    const toStr = String(toDate || '');
    if (!idStr || !/^\d{4}-\d{2}-\d{2}$/.test(fromStr) || !/^\d{4}-\d{2}-\d{2}$/.test(toStr)) return null;
    const state = readState();
    const idx = state.tasks.findIndex(t => t.id === idStr);
    if (idx === -1) return null;

    const prev = state.tasks[idx];
    let updated;
    if (prev.repeat === 'once') {
      updated = normalizeTask(Object.assign({}, prev, { startDate: toStr, endDate: toStr }));
    } else {
      const nextOv = Object.assign({}, prev.overrides || {});
      nextOv[fromStr] = { movedTo: toStr };
      updated = normalizeTask(Object.assign({}, prev, { overrides: nextOv }));
    }
    state.tasks[idx] = updated;
    writeState(state, { action: 'rescheduleTask', id: idStr, fromDate: fromStr, toDate: toStr });
    return { task: updated, prevTask: prev };
  }

  const SETTINGS_KEY = 'gt_daily_settings';
  const NOTES_KEY = 'gt_daily_notes';
  const DEFAULT_SETTINGS = {
    examDate: '',
    weekStart: 1,
    defaultSkipWeekdays: [0],
    calm: false,
    view: 'month',
    showGarden: true,
    showInsights: true
  };

  function getSettings() {
    const storage = getStorage();
    if (!storage) return Object.assign({}, DEFAULT_SETTINGS);
    try {
      const raw = storage.getItem(SETTINGS_KEY);
      if (!raw) return Object.assign({}, DEFAULT_SETTINGS);
      const parsed = JSON.parse(raw);
      return Object.assign({}, DEFAULT_SETTINGS, parsed && typeof parsed === 'object' ? parsed : {});
    } catch (_) {
      return Object.assign({}, DEFAULT_SETTINGS);
    }
  }

  function saveSettings(patch) {
    const next = Object.assign({}, getSettings(), patch && typeof patch === 'object' ? patch : {});
    const storage = getStorage();
    if (storage) {
      try {
        storage.setItem(SETTINGS_KEY, JSON.stringify(next));
        notifyCloudSync();
      } catch (_) {
        // Ignore quota errors
      }
    }
    dispatchChanged({ action: 'settings', settings: next });
    return next;
  }

  function getAllNotes() {
    const storage = getStorage();
    if (!storage) return {};
    try {
      const raw = storage.getItem(NOTES_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function getNote(dateStr) {
    if (!dateStr) return { text: '', mood: null };
    const all = getAllNotes();
    const entry = all[String(dateStr)];
    if (!entry || typeof entry !== 'object') return { text: '', mood: null };
    return {
      text: typeof entry.text === 'string' ? entry.text : '',
      mood: entry.mood != null ? Number(entry.mood) : null
    };
  }

  function saveNote(dateStr, patch) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || ''))) return null;
    const all = getAllNotes();
    const prev = getNote(dateStr);
    const nextEntry = {
      text: patch && typeof patch.text === 'string' ? patch.text.slice(0, 280) : prev.text,
      mood: patch && patch.mood !== undefined ? patch.mood : prev.mood,
      updatedAt: formatLocalDateTime(new Date())
    };
    if (!nextEntry.text && (nextEntry.mood === null || nextEntry.mood === undefined)) {
      delete all[dateStr];
    } else {
      all[dateStr] = nextEntry;
    }
    const storage = getStorage();
    if (storage) {
      try {
        storage.setItem(NOTES_KEY, JSON.stringify(all));
        notifyCloudSync();
      } catch (_) {
        // Ignore quota errors
      }
    }
    dispatchChanged({ action: 'note', date: dateStr });
    return nextEntry;
  }

  function resetAllDailyData() {
    const storage = getStorage();
    if (storage) {
      try {
        [
          STORAGE_KEY,
          SETTINGS_KEY,
          NOTES_KEY,
          'gt_daily_badges',
          'gt_daily_garden',
          'gt_daily_recent_titles',
          SHIFT_LOCK_KEY
        ].forEach(k => storage.removeItem(k));
      } catch (_) {
        // Ignore
      }
    }
    const empty = createEmptyState();
    dispatchChanged({ action: 'resetAll' });
    return empty;
  }

  function exportJSON() {
    try {
      const payload = Object.assign({}, readState(), { shiftLocks: readShiftLocks() });
      return JSON.stringify(payload, null, 2);
    } catch (_) {
      return JSON.stringify(createEmptyState(), null, 2);
    }
  }

  function addDaysISO(dateStr, delta) {
    const parts = String(dateStr || '').split('-').map(Number);
    if (parts.length !== 3) return dateStr;
    const dt = new Date(parts[0], parts[1] - 1, parts[2] + delta);
    return formatLocalDate(dt);
  }

  function isSkipOrFunDate(dateStr, state, planId) {
    const parts = String(dateStr || '').split('-').map(Number);
    if (parts.length !== 3) return false;
    const dow = new Date(parts[0], parts[1] - 1, parts[2]).getDay();
    const plans = state && Array.isArray(state.plans) ? state.plans : [];
    if (planId) {
      const targetPlan = plans.find(p => p && p.id === planId);
      if (targetPlan) {
        if (Array.isArray(targetPlan.skipDates) && targetPlan.skipDates.indexOf(dateStr) !== -1) return true;
        if (Array.isArray(targetPlan.skipWeekdays) && targetPlan.skipWeekdays.indexOf(dow) !== -1) return true;
        return false;
      }
    }
    const activePlans = plans.filter(p => {
      if (!p) return false;
      if (p.startDate && dateStr < p.startDate) return false;
      if (p.endDate && dateStr > p.endDate) return false;
      return true;
    });
    const checkList = activePlans.length > 0 ? activePlans : plans;
    for (let i = 0; i < checkList.length; i++) {
      const p = checkList[i];
      if (!p) continue;
      if (Array.isArray(p.skipDates) && p.skipDates.indexOf(dateStr) !== -1) return true;
      if (Array.isArray(p.skipWeekdays) && p.skipWeekdays.indexOf(dow) !== -1) return true;
    }
    if (plans.length === 0 && dow === 0) return true;
    return false;
  }

  function stepActiveStudyDate(dateStr, dir, state, planId) {
    let cur = addDaysISO(dateStr, dir);
    for (let guard = 0; guard < 60; guard++) {
      if (!isSkipOrFunDate(cur, state, planId)) return cur;
      cur = addDaysISO(cur, dir);
    }
    return cur;
  }

  const SHIFT_LOCK_KEY = 'dg_shift_locks_v1';

  function readShiftLocks() {
    try {
      const s = getStorage();
      if (!s) return {};
      const raw = s.getItem(SHIFT_LOCK_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function writeShiftLocks(locks) {
    try {
      const s = getStorage();
      if (s) s.setItem(SHIFT_LOCK_KEY, JSON.stringify(locks || {}));
    } catch (_) {}
  }

  function shiftPlanFromDate(fromDate, direction) {
    const dir = direction < 0 ? -1 : 1;
    const baseDate = /^\d{4}-\d{2}-\d{2}$/.test(String(fromDate || '')) ? String(fromDate) : getTodayISO();
    const state = readState();
    const locks = readShiftLocks();
    const lockTag = dir > 0 ? 'ahead' : 'back';
    if (locks[baseDate] === lockTag) {
      return { fromDate: baseDate, direction: dir, targetDate: stepActiveStudyDate(baseDate, dir, state, null), blocked: true, snapshot: null };
    }
    const snapshot = {
      plans: JSON.parse(JSON.stringify(state.plans || [])),
      items: JSON.parse(JSON.stringify(state.items || [])),
      tasks: JSON.parse(JSON.stringify(state.tasks || [])),
      shiftLocks: Object.assign({}, locks)
    };

    const nextFrom = stepActiveStudyDate(baseDate, dir, state, null);
    const maxDateByPlan = {};
    const minDateByPlan = {};
    const recordPlanBounds = (pid, d) => {
      if (!pid || !d) return;
      if (!maxDateByPlan[pid] || d > maxDateByPlan[pid]) maxDateByPlan[pid] = d;
      if (!minDateByPlan[pid] || d < minDateByPlan[pid]) minDateByPlan[pid] = d;
    };

    if (dir > 0) {
      // Guard: if nextFrom already has baseDate's shifted items/tasks, do not shift a second time
      const baseKeys = [];
      for (let i = 0; i < state.items.length; i++) {
        const it = state.items[i];
        if (it && it.date === baseDate) {
          baseKeys.push(`item|${it.planId || ''}|${it.lectureId || ''}|${it.splitPart || ''}|${it.title || ''}`);
        }
      }
      for (let i = 0; i < state.tasks.length; i++) {
        const t = state.tasks[i];
        if (t && t.repeat === 'once' && t.startDate === baseDate) {
          baseKeys.push(`task|${t.subjectId || ''}|${t.title}`);
        }
      }
      if (baseKeys.length > 0) {
        const nextKeys = new Set();
        for (let i = 0; i < state.items.length; i++) {
          const it = state.items[i];
          if (it && it.date === nextFrom) {
            nextKeys.add(`item|${it.planId || ''}|${it.lectureId || ''}|${it.splitPart || ''}|${it.title || ''}`);
          }
        }
        for (let i = 0; i < state.tasks.length; i++) {
          const t = state.tasks[i];
          if (t && t.repeat === 'once' && t.startDate === nextFrom) {
            nextKeys.add(`task|${t.subjectId || ''}|${t.title}`);
          }
        }
        if (baseKeys.every(k => nextKeys.has(k))) {
          return { fromDate: baseDate, direction: dir, targetDate: nextFrom, blocked: true, snapshot: null };
        }
      }

      const copiedItems = [];
      for (let i = 0; i < state.items.length; i++) {
        const it = state.items[i];
        if (!it || !it.date) continue;
        if (it.date > baseDate) {
          it.date = stepActiveStudyDate(it.date, 1, state, it.planId);
          recordPlanBounds(it.planId, it.date);
        } else if (it.date === baseDate) {
          const targetD = stepActiveStudyDate(baseDate, 1, state, it.planId);
          copiedItems.push(normalizeItem(Object.assign({}, it, {
            id: genId('item'),
            date: targetD,
            done: false,
            doneAt: null,
            isShiftCopy: true
          })));
          recordPlanBounds(it.planId, targetD);
        }
      }
      state.items = state.items.concat(copiedItems);

      const newTasks = [];
      for (let i = 0; i < state.tasks.length; i++) {
        const t = state.tasks[i];
        if (!t || t.repeat !== 'once' || !t.startDate) continue;
        if (t.startDate > baseDate) {
          const oldD = t.startDate;
          const newD = stepActiveStudyDate(oldD, 1, state, null);
          t.startDate = newD;
          t.endDate = newD;
          if (t.progressByDate && t.progressByDate[oldD] !== undefined) {
            t.progressByDate[newD] = t.progressByDate[oldD];
            delete t.progressByDate[oldD];
          }
        } else if (t.startDate === baseDate) {
          newTasks.push(normalizeTask(Object.assign({}, t, {
            id: genId('task'),
            startDate: nextFrom,
            endDate: nextFrom,
            progressByDate: {}
          })));
        }
      }
      state.tasks = state.tasks.concat(newTasks);
      if (locks[nextFrom] === 'back') delete locks[nextFrom];
    } else {
      // Track which dates < baseDate will receive shifted items so stale isShiftCopy items on those dates are replaced cleanly
      const incomingDates = new Set();
      for (let i = 0; i < state.items.length; i++) {
        const it = state.items[i];
        if (it && it.date && it.date >= baseDate) {
          incomingDates.add(stepActiveStudyDate(it.date, -1, state, it.planId));
        }
      }
      const itemKey = (it, d) => `${d}|${it.planId || ''}|${it.lectureId || ''}|${it.splitPart || ''}|${it.title || ''}`;
      const keptItemKeys = new Set();
      const filteredPreItems = [];
      for (let i = 0; i < state.items.length; i++) {
        const it = state.items[i];
        if (!it || !it.date) continue;
        if (it.date < baseDate) {
          if (it.isShiftCopy && incomingDates.has(it.date)) continue;
          keptItemKeys.add(itemKey(it, it.date));
          filteredPreItems.push(it);
        }
      }
      const nextItems = filteredPreItems;
      for (let i = 0; i < state.items.length; i++) {
        const it = state.items[i];
        if (!it || !it.date) continue;
        if (it.date >= baseDate) {
          const newD = stepActiveStudyDate(it.date, -1, state, it.planId);
          const k = itemKey(it, newD);
          if (keptItemKeys.has(k)) continue;
          keptItemKeys.add(k);
          it.date = newD;
          recordPlanBounds(it.planId, it.date);
          nextItems.push(it);
        }
      }
      state.items = nextItems;

      const taskKey = (t, d) => `${d}|${t.subjectId || ''}|${t.title || ''}`;
      const keptTaskKeys = new Set();
      for (let i = 0; i < state.tasks.length; i++) {
        const t = state.tasks[i];
        if (t && t.repeat === 'once' && t.startDate && t.startDate < baseDate) {
          keptTaskKeys.add(taskKey(t, t.startDate));
        }
      }
      const nextTasks = [];
      for (let i = 0; i < state.tasks.length; i++) {
        const t = state.tasks[i];
        if (!t) continue;
        if (t.repeat === 'once' && t.startDate && t.startDate >= baseDate) {
          const oldD = t.startDate;
          const newD = stepActiveStudyDate(oldD, -1, state, null);
          const k = taskKey(t, newD);
          if (keptTaskKeys.has(k)) continue;
          keptTaskKeys.add(k);
          t.startDate = newD;
          t.endDate = newD;
          if (t.progressByDate && t.progressByDate[oldD] !== undefined) {
            t.progressByDate[newD] = t.progressByDate[oldD];
            delete t.progressByDate[oldD];
          }
        }
        nextTasks.push(t);
      }
      state.tasks = nextTasks;
      if (locks[nextFrom] === 'ahead') delete locks[nextFrom];
    }

    state.plans.forEach(p => {
      if (!p || !p.id) return;
      if (maxDateByPlan[p.id] && p.endDate && maxDateByPlan[p.id] > p.endDate) {
        p.endDate = maxDateByPlan[p.id];
      }
      if (minDateByPlan[p.id] && p.startDate && minDateByPlan[p.id] < p.startDate) {
        p.startDate = minDateByPlan[p.id];
      }
    });

    locks[baseDate] = lockTag;
    writeShiftLocks(locks);
    writeState(state, { action: 'shiftPlanFromDate', fromDate: baseDate, direction: dir });
    return { fromDate: baseDate, direction: dir, targetDate: nextFrom, snapshot };
  }

  function getShiftPreview(fromDate, direction) {
    const dir = direction < 0 ? -1 : 1;
    const baseDate = /^\d{4}-\d{2}-\d{2}$/.test(String(fromDate || '')) ? String(fromDate) : getTodayISO();
    const state = readState();
    const targetDate = stepActiveStudyDate(baseDate, dir, state, null);
    const skipped = [];
    let cur = addDaysISO(baseDate, dir);
    for (let g = 0; g < 60 && cur !== targetDate; g++) {
      skipped.push(cur);
      cur = addDaysISO(cur, dir);
    }
    return { targetDate, skipped };
  }

  function clearShiftLocks() {
    writeShiftLocks({});
    dispatchChanged({ action: 'clearShiftLocks' });
    return true;
  }

  function restorePlanSnapshot(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') return false;
    const state = readState();
    if (Array.isArray(snapshot.plans)) state.plans = snapshot.plans.map(normalizePlan);
    if (Array.isArray(snapshot.items)) state.items = snapshot.items.map(normalizeItem);
    if (Array.isArray(snapshot.tasks)) state.tasks = snapshot.tasks.map(normalizeTask);
    if (snapshot.shiftLocks && typeof snapshot.shiftLocks === 'object') {
      writeShiftLocks(snapshot.shiftLocks);
    }
    writeState(state, { action: 'restorePlanSnapshot' });
    return true;
  }

  function importJSON(input) {
    try {
      const parsed = typeof input === 'string' ? JSON.parse(input) : input;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return null;
      }
      const hasKnownShape = Array.isArray(parsed.plans)
        || Array.isArray(parsed.items)
        || Array.isArray(parsed.tasks);
      if (!hasKnownShape) {
        return null;
      }
      const migrated = migrateState(parsed);
      writeShiftLocks(parsed.shiftLocks && typeof parsed.shiftLocks === 'object' ? parsed.shiftLocks : {});
      return writeState(migrated, { action: 'importJSON' });
    } catch (_) {
      return null;
    }
  }

  Object.assign(DailyGoals, {
    STORAGE_KEY,
    getAll,
    addPlan,
    removePlan,
    rebalancePlan,
    shiftPlanFromDate,
    restorePlanSnapshot,
    getShiftLocks: readShiftLocks,
    getShiftPreview,
    clearShiftLocks,
    toggleItem,
    removeItem,
    moveItem,
    rescheduleTaskOccurrence,
    addTask,
    updateTask,
    removeTask,
    removeTaskForDateRange,
    setTaskProgress,
    getSettings,
    saveSettings,
    getAllNotes,
    getNote,
    saveNote,
    resetAllDailyData,
    exportJSON,
    importJSON
  });
})(typeof window !== 'undefined' ? window : globalThis);
